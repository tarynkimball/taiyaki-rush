const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const images = {};
const ready = Promise.all(Object.entries(media).map(([key, src]) => {
  if (!src.startsWith('data:image')) return;
  images[key] = Object.assign(new Image(), {src});
  return images[key].decode();
}));
// Cache the crossfade at quarter-second intervals. Simulation never reads pixels.
const backdrop = document.createElement('canvas'), scenery = backdrop.getContext('2d', { alpha: false });
// Only scenery extends outside the fixed 600 × 900 arena.
const W = 600, H = 900;
let scale, originX, originY, cabinet, shade = -1;
function paintScenery(image) {
  const {width:w, height:h} = backdrop, width = Math.max(w, 2*h);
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
  ctx.resetTransform();
  ctx.drawImage(backdrop, 0, 0);
  ctx.setTransform(scale, 0, 0, scale, originX, originY);
  if (fade > 100) {
    ctx.save();
    ctx.globalAlpha = (0.6 * fade) / 320;
    for (let i = 0; i < 10; i++) {
      const y = H * (0.17 + 0.14 * Math.sin(i * 12.3)), x = W * ((i * 0.733 + 0.025) % 1);
      const radius = (0.006 + 0.003 * Math.sin(t * 2 + i)) * H;
      sprite(5, x, y, radius * 2);
    }
    ctx.restore();
  }
}
const size = 192;
const margin = size * .71 - W * .055, range = W - 2 * margin;
const fish = size * .228, item = Math.min(H * .125, W * .118);
let fx = [], bounce = 0;
function resize() {
  cabinet = innerWidth >= 768 && innerHeight >= 480 && innerWidth >= innerHeight && matchMedia('(pointer: fine)').matches;
  main.classList.toggle('cabinet', cabinet);
  document.body.classList.toggle('arcade', cabinet);
  const width = cabinet ? (innerHeight * W) / H : innerWidth;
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
function px(x) { return margin + x * range; }
function sprite(kind, x, y, s, angle = 0) {
  const img = images['item' + kind], factor = s / Math.max(img.width, img.height);
  const w = img.width * factor, h = img.height * factor;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(img, -w/2, -h/2, w, h);
  ctx.restore();
}
function effect(type, label, count) {
  play(type);
  if (label) fx.push({ label, x: round.x, y: round.top - 0.08, start: round.time });
  if (type === 'catch' || type === 'full') bounce = round.time + 0.18;
  if (type !== 'spill' && type !== 'empty') return;
  const empty = type === 'empty';
  for (let i = 0; i < (empty ? 1 : count); i++) {
    fx.push({
      kind: empty ? count : 0, start: round.time, x: round.x, y: plateY - i * layer,
      vx: (i % 2 ? -1 : 1) * (.22 + Math.random() * .4), vy: -.44 - Math.random() * .55
    });
  }
}
function draw() {
  const r = round, t = r.time, x = px(r.x), y = H * plateY;
  background(t);
  if (state === 'home' || (state === 'board' && !r.ticks)) return;
  if (r.boost) {
    ctx.fillStyle = '#68ff7438';
    ctx.fillRect(-originX / scale, -originY / scale, canvas.width / scale, canvas.height / scale);
    ctx.strokeStyle = '#ffffffa3';
    ctx.lineWidth = H * 0.002;
    ctx.beginPath();
    for (let i = 1; i <= 32; i++) {
      const bx = ((i * 1.618) % 1) * W, by = (1 - ((i * 0.34 + t * (0.2 + (i % 5) * 0.04)) % 1)) * H;
      const radius = H * .005 * (1 + i % 4);
      ctx.moveTo(bx + radius, by);
      ctx.arc(bx, by, radius, 0, Math.PI * 2);
      if (i % 2) {
        ctx.moveTo(bx, by + H * .03);
        ctx.lineTo(bx, by + H * .11);
      }
    }
    ctx.stroke();
  }
  const frame = 2 - Math.abs(2 - Math.floor(r.steps * 24) % 4);
  ctx.save();
  ctx.transform(r.dir, 0, 0, 1, x, y);
  ctx.fillStyle = '#53251755';
  ctx.beginPath();
  ctx.ellipse(-size * 0.22, size * 0.46, size * 0.32, size * 0.04, 0, 0, 7);
  ctx.fill();
  // Keep the plate fixed across stride poses and alternate which paw leads.
  const bob = Math.sin(r.steps * Math.PI * 12) * .007, plateAnchor = .78 - frame * .014;
  ctx.drawImage(images.cats, frame*320, cat*320, 320, 320,
    -size * plateAnchor, size * (bob - .467), size, size);
  ctx.restore();

  // Koi award bonus points on contact. The plate only needs a count.
  const base = y - fish * (.28 + Math.max(0, bounce - t) * .42);
  for (let i = 0; i < r.stack; i++) {
    sprite(0, x + Math.sin(i*3) * fish * .04, base - H*i*layer, fish, .18);
  }
  for (const d of r.drops) {
    ctx.globalAlpha = d.passed ? 0.45 : 1;
    if (d.kind === KOI && !d.passed) {
      const x = px(d.x), y = d.y * H - item * 0.34;
      sprite(5, x - item * 0.47, y - item * 0.25, item * (0.22 + 0.055 * Math.sin(t * 9)));
      sprite(5, x + item * 0.49, y + 0.06 * item, item * 0.14);
    }
    const offset = d.kind === 0 || d.kind === KOI ? .34 : .47;
    sprite(d.kind, px(d.x), d.y*H - item*offset, item, Math.sin(t*4 + d.spin)*.16);
    ctx.globalAlpha = 1;
  }
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i], age = t - f.start;
    if (age > 1) fx.splice(i, 1);
    else if (f.label) {
      ctx.globalAlpha = Math.min(1, (1 - age) * 2);
      ctx.font = '35px Fredoka';
      ctx.textAlign = 'center';
      ctx.lineWidth = Math.max(3, H * 0.009);
      ctx.strokeStyle = '#52220e';
      ctx.fillStyle = f.label.startsWith('−') ? '#ff846b' : '#fff494';
      const x = px(f.x), y = (f.y - age * 0.18) * H;
      ctx.strokeText(f.label, x, y);
      ctx.fillText(f.label, x, y);
      ctx.globalAlpha = 1;
    } else {
      const height = f.y + age * (f.vy + age * 1.6);
      sprite(f.kind, px(f.x + f.vx * age), H * height, fish, age * f.vx * 22);
    }
  }
}
