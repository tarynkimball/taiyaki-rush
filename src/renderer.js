const canvas = document.querySelector('canvas'),
  ctx = canvas.getContext('2d'),
  images = {};
const ready = Promise.all(
  Object.entries(media)
    .filter(([, url]) => url.startsWith('data:image'))
    .map(([name, url]) => {
      const img = (images[name] = new Image());
      img.src = url;
      return img.decode();
    }),
);
// Cache the crossfade at quarter-second intervals. Simulation never reads pixels.
const backdrop = document.createElement('canvas'),
  scenery = backdrop.getContext('2d', { alpha: false });
let shade = -1;
// The logical 600 × 900 arena never changes shape. Only the artwork
// extends beyond it, so the travel and catch windows match in every embed.
const arenaWidth = 600,
  arenaHeight = 900;
let scale, originX, originY, cabinet;
function paintScenery(image) {
  const w = backdrop.width,
    h = backdrop.height;
  const width = Math.max(w, 2 * h);
  scenery.drawImage(image, (w - width) / 2, 0, width, h);
}
function background(t) {
  const fade = Math.floor(320 * Math.min(1, Math.max(0, (t - 25) / 80)));
  if (shade !== fade) {
    shade = fade;
    paintScenery(images.day);
    scenery.globalAlpha = fade / 320;
    paintScenery(images.dusk);
    scenery.globalAlpha = 1;
    if (!cabinet && originX > 0) {
      // On small landscape screens keep the festival visible outside the lane.
      scenery.fillStyle = 'rgba(49,26,47,.23)';
      scenery.fillRect(0, 0, originX, backdrop.height);
      scenery.fillRect(backdrop.width - originX, 0, originX, backdrop.height);
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(backdrop, 0, 0);
  ctx.setTransform(scale, 0, 0, scale, originX, originY);
  if (fade > 100) {
    ctx.save();
    ctx.globalAlpha = (0.6 * fade) / 320;
    for (let i = 0; i < 10; i++) {
      const y = H * (0.17 + 0.14 * Math.sin(i * 12.3)),
        x = W * ((i * 0.733 + 0.025) % 1);
      const radius = (0.006 + 0.003 * Math.sin(t * 2 + i)) * H;
      sprite(5, x, y, radius * 2);
    }
    ctx.restore();
  }
}
const W = arenaWidth,
  H = arenaHeight,
  size = 192,
  margin = size * 0.71 - W * 0.055,
  range = W - 2 * margin;
let fx = [],
  bounce = 0;
function resize() {
  cabinet = matchMedia(
    '(min-width: 768px) and (min-height: 480px) and (min-aspect-ratio: 1/1) and (pointer: fine)',
  ).matches;
  main.classList.toggle('cabinet', cabinet);
  document.body.classList.toggle('arcade', cabinet);
  const width = cabinet ? (innerHeight * W) / H : innerWidth;
  canvas.style.width = width + 'px';
  main.style.width = width + 'px';
  const density = Math.min(devicePixelRatio, 2, Math.sqrt(1500000 / (width * innerHeight)));
  backdrop.width = canvas.width = Math.max(1, Math.round(width * density));
  backdrop.height = canvas.height = Math.max(1, Math.round(innerHeight * density));
  scale = Math.min(canvas.width / W, canvas.height / H);
  originX = (canvas.width - W * scale) / 2;
  // Keep paws near the street on tall displays, with extra sky above.
  originY = (canvas.height - H * scale) * 0.84;
  shade = -1;
}
function px(x) {
  return margin + x * range;
}
function sprite(kind, x, y, s, angle = 0) {
  const img = images['item' + kind],
    scale = s / Math.max(img.width, img.height);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(
    img,
    (-img.width * scale) / 2,
    (-img.height * scale) / 2,
    img.width * scale,
    img.height * scale,
  );
  ctx.restore();
}
function effect(type, label, count) {
  play(type);
  if (label) fx.push({ label, x: round.x, y: round.top - 0.08, start: round.time });
  if (type === 'catch' || type === 'full') bounce = round.time + 0.18;
  if (type === 'spill' || type === 'empty') {
    const empty = type === 'empty';
    for (let i = 0; i < (empty ? 1 : count); i++)
      fx.push({
        kind: empty ? count : round.layers[i],
        x: round.x,
        y: plateY - i * layer,
        start: round.time,
        vx: (i % 2 ? -1 : 1) * (0.22 + Math.random() * 0.4),
        vy: -0.44 - Math.random() * 0.55,
      });
  }
}
function draw() {
  const r = round,
    t = r.time,
    x = px(r.x),
    y = H * plateY;
  background(t);
  if (state === 'home' || (state === 'board' && !r.ticks)) return;
  if (r.boost) {
    ctx.fillStyle = '#68ff7438';
    ctx.fillRect(-originX / scale, -originY / scale, canvas.width / scale, canvas.height / scale);
    ctx.strokeStyle = '#ffffffa3';
    ctx.lineWidth = H * 0.002;
    for (let i = 1; i <= 32; i++) {
      const bx = ((i * 1.618) % 1) * W,
        by = (1 - ((i * 0.34 + t * (0.2 + (i % 5) * 0.04)) % 1)) * H;
      ctx.beginPath();
      ctx.arc(bx, by, H * (0.005 + (i % 4) * 0.005), 0, 7);
      ctx.stroke();
      if (i % 2) {
        ctx.beginPath();
        ctx.moveTo(bx, by + H * 0.03);
        ctx.lineTo(bx, by + H * 0.11);
        ctx.stroke();
      }
    }
  }
  const step = Math.floor(r.steps * 24) % 4;
  const frame = step === 3 ? 1 : step;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r.dir, 1);
  ctx.fillStyle = '#53251755';
  ctx.beginPath();
  ctx.ellipse(-size * 0.22, size * 0.46, size * 0.32, size * 0.04, 0, 0, 7);
  ctx.fill();
  // Keep the plate fixed across stride poses and alternate which paw leads.
  const bob = Math.sin(r.steps * Math.PI * 12) * 0.007;
  const plateAnchor = 0.78 - frame * 0.014;
  ctx.drawImage(
    images.cats,
    frame * 320,
    cat * 320,
    320,
    320,
    -size * plateAnchor,
    size * (-0.467 + bob),
    size,
    size,
  );

  ctx.restore();
  const fish = size * 0.228;
  for (let i = 0; i < r.stack; i++) {
    sprite(
      r.layers[i],
      x + Math.sin(i * 3) * fish * 0.04,
      y - H * i * layer - fish * 0.28 - Math.max(0, bounce - t) * fish * 0.42,
      fish,
      r.layers[i] === KOI ? -0.09 : 0.18,
    );
  }
  const item = Math.min(H * 0.125, W * 0.118);
  for (const d of r.drops) {
    ctx.globalAlpha = d.passed ? 0.45 : 1;
    if (d.kind === KOI && !d.passed) {
      const x = px(d.x),
        y = d.y * H - item * 0.34;
      sprite(5, x - item * 0.47, y - item * 0.25, item * (0.22 + 0.055 * Math.sin(t * 9)));
      sprite(5, x + item * 0.49, y + 0.06 * item, item * 0.14);
    }
    sprite(
      d.kind,
      px(d.x),
      d.y * H - item * (d.kind === 0 || d.kind === KOI ? 0.34 : 0.47),
      item,
      Math.sin(t * 4 + d.spin) * 0.16,
    );
    ctx.globalAlpha = 1;
  }
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i],
      age = t - f.start;
    if (age > 1) {
      fx.splice(i, 1);
      continue;
    }
    if (f.label) {
      ctx.globalAlpha = Math.min(1, (1 - age) * 2);
      ctx.font = Math.round(Math.min(W, H) * 0.059) + 'px Fredoka';
      ctx.textAlign = 'center';
      ctx.lineWidth = Math.max(3, H * 0.009);
      ctx.strokeStyle = '#52220e';
      ctx.fillStyle = f.label.startsWith('−') ? '#ff846b' : '#fff494';
      const x = px(f.x),
        y = (f.y - age * 0.18) * H;
      ctx.strokeText(f.label, x, y);
      ctx.fillText(f.label, x, y);
      ctx.globalAlpha = 1;
    } else
      sprite(
        f.kind,
        px(f.x + f.vx * age),
        H * (f.y + age * f.vy + age * age * 1.6),
        fish,
        age * f.vx * 22,
      );
  }
}
