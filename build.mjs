import { readFileSync as read, writeFileSync as write, mkdirSync, readdirSync } from 'node:fs';
const file = (p) => read(p, 'utf8');
const data = (p, m) => 'data:' + m + ';base64,' + read('assets/' + p).toString('base64');
const assets = {};
for (const f of readdirSync('assets'))
  if (f.endsWith('.webp')) assets[f.slice(0, -5)] = data(f, 'image/webp');
for (const f of readdirSync('assets/audio'))
  if (f.endsWith('.wav')) assets[f.slice(0, -4)] = data('audio/' + f, 'audio/wav');
if (readdirSync('assets/audio').includes('music.mp3'))
  assets.music = data('audio/music.mp3', 'audio/mpeg');
const css = file('src/style.css').replace('Fredoka.ttf', data('Fredoka.ttf', 'font/ttf'));
const js = ['engine', 'storage', 'audio', 'renderer', 'scores', 'arcade', 'game']
  .map((n) => file('src/' + n + '.js'))
  .join('\n');
mkdirSync('dist', { recursive: true });
write(
  'dist/taiyaki-rush.html',
  file('index.html')
    .replace('/*styles*/', () => css)
    .replace(
      '/*scripts*/',
      () => "'use strict';const media=" + JSON.stringify(assets) + ';\n' + js,
    ) +
    '\n<!--' +
    file('assets/OFL.txt') +
    '-->',
);
write('dist/demo.html', file('demo.html'));
