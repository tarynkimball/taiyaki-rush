// Optional Playwright suite. No network or real user storage.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url'),
  path = require('node:path');
const local = (f) => pathToFileURL(path.resolve(__dirname, '../dist', f)).href;
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const p = await browser.newPage({ viewport: { width: 960, height: 480 }, hasTouch: true });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('request', (r) => {
      if (r.url().startsWith('http')) errors.push(r.url());
    });
    p.setDefaultTimeout(3000);
    const value = (s) => p.evaluate(s);
    await p.goto(local('taiyaki-rush.html'));
    for (const [width, height] of [
      [1088, 1499],
      [544, 750],
      [344, 172],
      [320, 568],
      [960, 480],
    ]) {
      await p.setViewportSize({ width, height });
      for (const id of ['nextCat', 'prevCat']) {
        await p.tap('#' + id);
        assert.equal(await p.innerText('#catName'), id === 'nextCat' ? 'Orange Tabby' : 'Tuxedo');
        assert(
          await value(`(()=>{
          const panel=menu.firstElementChild.getBoundingClientRect();
          return menu.scrollHeight<=menu.clientHeight+1 && menu.scrollWidth<=menu.clientWidth+1 &&
            [...document.querySelectorAll('.cats > *')].every(el=>{
              const rect=el.getBoundingClientRect();
              return rect.left>=panel.left && rect.right<=panel.right && rect.width>0
            })
        })()`),
          'carousel fit ' + width,
        );
      }
    }
    // Touch viewports keep the scenery, and scale movement and artwork together.
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [960, 480],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForFunction(
        ([w, h]) => Math.abs(canvas.width - w) < 2 && Math.abs(canvas.height - h) < 2,
        [width, height],
      );
      assert(
        await value(
          '!cabinet && W===600 && H===900 && Math.abs(scale-Math.min(innerWidth/W,innerHeight/H))<.001',
        ),
      );
    }
    await p.focus('#start');
    await p.keyboard.press('ArrowLeft');
    assert.equal(await value('cat'), 1);
    await p.keyboard.press('ArrowRight');
    assert.equal(await value('cat'), 0);
    await p.click('#nextCat');
    await p.click('#start');
    await p.waitForFunction(() => Object.keys(buffers).length === 9);
    assert.equal(await value('cat'), 1);
    await p.waitForFunction(() => !track.loop && track.currentTime > 0);
    assert.equal(await p.innerText('#timer'), '2:00');
    await p.click('#pause');
    assert(await value('track.paused'));
    await p.click('#music');
    assert(await value('musicOff&&!muted'));
    await p.click('#resume');
    assert(await value('track.paused'));
    await p.click('#pause');
    await p.click('#music');
    await p.click('#resume');
    await p.waitForFunction(() => !track.paused);
    await p.keyboard.press('a');
    assert.equal(await value('round.dir'), -1);
    await p.mouse.click(100, 200);
    assert.equal(await value('round.dir'), 1);
    await p.click('#pause');
    await p.click('#mute');
    await p.click('#resume');
    assert(await value('track.paused&&muted&&round.dir===1'));
    await p.keyboard.press('ArrowLeft');
    assert.equal(await value('round.dir'), -1);
    const session = await p.context().newCDPSession(p);
    for (const [type, x] of [
      ['touchStart', 100],
      ['touchMove', 200],
      ['touchEnd', 0],
    ])
      await session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: x ? [{ x, y: 270 }] : [],
      });
    assert.equal(await value('round.dir'), 1);
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForSelector('#resume');
    const before = await value('round.ticks');
    await p.waitForTimeout(90);
    assert.equal(await value('round.ticks'), before);
    await p.click('#resume');
    await value(
      `cancelAnimationFrame(raf);round.catch(0);while(round.time<118.5)round.step();update()`,
    );
    assert(await value('Math.abs(track.volume - musicVolume/2) < .001'));
    await value('while(!round.done)round.step();update();over()');
    assert(await value('track.paused && round.time===120'));
    await p.keyboard.type('ass');
    await p.keyboard.press('Enter');
    assert.match(await p.innerText('li.new'), /ASS/);
    await p.click('#again');
    assert(await value('track.volume===musicVolume && track.currentTime<1'));
    assert(await value('round.score===0&&state==="play"'));
    await value('round.catch(1);update()');
    assert(await value("document.querySelector('meter').max===20 && round.boost>19"));
    await p.reload();
    await p.click('#trophy');
    assert.match(await p.innerText('ol'), /ASS/);
    assert(await value('muted&&cat===1'));
    await p.setViewportSize({ width: 344, height: 172 });
    for (const command of [
      'home()',
      'start()',
      'pause()',
      'round.score=5000;over()',
      'results()',
      'for(let n=0;n<12;n++)submitScore("ABC",n+1);board(home)',
    ]) {
      await value(command);
      assert(await value('menu.scrollHeight<=menu.clientHeight+1'), command);
    }
    await p.goto(local('demo.html'));
    const frame = p.frameLocator('iframe');
    await frame.locator('#start').tap();
    await frame.locator('#pause').tap();
    await frame.locator('#resume').tap();
    await p.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw Error('denied');
        },
      }),
    );
    await p.goto(local('taiyaki-rush.html'));
    await p.click('#start');
    await value('submitScore("DOG",500);board(home)');
    assert.match(await p.innerText('ol'), /DOG/);
    const desktop = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await desktop.goto(local('taiyaki-rush.html'));
    await desktop.waitForSelector('#start', { timeout: 3000 });
    assert(
      await desktop.evaluate(
        () => cabinet && canvas.clientWidth === 480 && canvas.clientHeight === 720,
      ),
    );
    await desktop.click('#start');
    await desktop.evaluate(() => round.catch(1));
    await desktop.waitForSelector('#boost');
    assert(
      await desktop.evaluate(() => {
        const box = (id) => document.getElementById(id).getBoundingClientRect();
        const area = canvas.getBoundingClientRect(),
          time = box('timer'),
          score = box('points'),
          pause = box('pause'),
          bar = box('boost');
        return (
          time.left >= area.left &&
          time.right < score.left &&
          Math.abs(score.x + score.width / 2 - innerWidth / 2) < 1 &&
          score.right < pause.left &&
          pause.right <= area.right &&
          bar.top > pause.bottom &&
          bar.right <= area.right
        );
      }),
    );
    const artwork = await desktop.evaluate(() => {
      cancelAnimationFrame(raf);
      round.drops = [];
      round.stack = 0;
      fx.length = 0;
      round.catch(3);
      const original = ctx.drawImage;
      const sprites = [];
      ctx.drawImage = function (img, ...args) {
        if (img === images.item0) sprites.push('regular');
        if (img === images.item3) sprites.push('koi');
        original.call(this, img, ...args);
      };
      draw();
      round.catch(2);
      draw();
      ctx.drawImage = original;
      return sprites;
    });
    assert.deepEqual(artwork, ['regular', 'regular']);
    await desktop.close();
    assert.deepEqual(errors, []);
    console.log(
      'Offline, controls, audio decoding, rotation, full round, initials, persistence, small menus, iframe and blocked storage passed.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
