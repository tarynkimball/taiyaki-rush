// Exercise the real handler with an in-memory Wix Data stand-in. Intercept all browser traffic.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const origin = 'https://localkonbini-wixsite-com.filesusr.com';
const records = [];
const db = {
  query(collection) {
    assert.equal(collection, 'TaiyakiRushScores');
    return {
      eq(key, value) { this.filtered = records.filter(r => r[key] === value); return this; },
      descending(key) { this.filtered.sort((a,b) => b[key]-a[key]); return this; },
      ascending() { return this; },
      limit(n) { this.items = this.filtered.slice(0,n); return this; },
      find() { return this; },
    };
  },
  insert(collection, row) {
    assert.equal(collection, 'TaiyakiRushScores');
    if (records.some(r => r._id === row._id)) throw Error('Duplicate');
    records.push(row);
  },
};
const source = fs.readFileSync('wix/backend/taiyakiRush.js','utf8')
  .replace(/^import .*$/gm, '').replace('export async','async');
const handler = code => Function('wixData','response',code+'\nreturn handleRush;')(db,r=>r);
let api = handler(source);
const call = (method, data, from = origin) => api({headers:{origin:from}, body:{json:()=>data}},method);
(async () => {
  const entry = {id:crypto.randomUUID(),name:'ABC',score:100};
  assert.equal((await call('POST',entry)).status,403);
  assert.equal((await call('OPTIONS')).status,204);
  assert.equal((await call('GET',null,'https://example.org')).status,403);
  api = handler(source.replace('writesEnabled = false','writesEnabled = true'));
  for (const invalid of [{score:1.1},{score:0},{score:12001},{name:'<x>'},{id:'bad'}])
    assert.equal((await call('POST',{...entry,...invalid})).status,400);
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
  try {
    const page = await browser.newPage({viewport:{width:390,height:800}});
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror',e => errors.push(e.message));
    let lost = false;
    await page.route('**/*',async route => {
      const req = route.request();
      if (req.url() === origin+'/rush') return route.fulfill({path:'dist/taiyaki-rush-wix.html', contentType:'text/html'});
      if (req.url() !== 'https://localkonbini.wixsite.com/localkonbini/_functions/taiyakiRush') {
        errors.push(req.url()); return route.abort();
      }
      const result = await call(req.method(),req.postDataJSON());
      if (lost) return route.abort();
      await route.fulfill(result);
    });
    await page.goto(origin+'/rush');
    await page.click('#trophy');
    assert.match(await page.innerText('h2'), /Global/);
    await page.click('#again');
    await page.evaluate('cancelAnimationFrame(raf);round.score=500;over()');
    await page.keyboard.type('ass');
    await page.click('#save');
    assert.match(await page.innerText('li.new'),/ASS/);
    await page.click('#again');
    await page.evaluate('cancelAnimationFrame(raf);round.score=600;over()');
    lost = true;
    await page.click('#save');
    await page.waitForSelector('#connection');
    assert.equal(records.length,2);
    records[1].hidden = true;
    lost = false;
    await page.reload();
    await page.click('#trophy');
    assert.equal(await page.locator('li').count(),1);
    assert.equal(records.length,2);
    assert.equal(await page.evaluate('pending.size'),0);
    assert.deepEqual(errors,[]);
    for (let i=0;i<9;i++) await call('POST',{...entry,id:crypto.randomUUID()});
    await call('POST',entry);
    assert.equal(records.length,11);
    console.log('Rush Wix isolation, read-only, validation, tie cutoff, save, reload, retries and moderation passed');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
