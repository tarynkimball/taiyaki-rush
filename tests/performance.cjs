const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 1280, height: 720 },
    ]) {
      const p = await b.newPage({ viewport, deviceScaleFactor: 2 });
      await p.goto(pathToFileURL(path.resolve(__dirname, '../dist/taiyaki-rush.html')).href);
      await p.click('#start');
      const result = await p.evaluate(async () => {
        round.ticks = 83 * HZ;
        round.next = round.ticks;
        round.until = round.ticks + boostSeconds * HZ;
        round.stack = 7;
        const times = [];
        for (let i = 0; i < 151; i++) times.push(await new Promise(requestAnimationFrame));
        const frames = times
          .slice(1)
          .map((n, i) => n - times[i])
          .sort((a, b) => a - b);
        return {
          fps: Math.round(150000 / (times.at(-1) - times[0])),
          p95: Math.round(frames[142]),
          pixels: canvas.width * canvas.height,
        };
      });
      console.log(viewport, result);
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
