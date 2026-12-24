const $ = id => document.getElementById(id);
const main = document.querySelector('main'), menu = $('menu');
const meter = $('boost').querySelector('meter');
let cat = read('cat', 0) === 1 ? 1 : 0, muted = !!read('mute', false);
let round, raf, last, elapsed, touch, state = 'home';
const clock = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
function screen(mode, html = '') {
  $('fallback').hidden = true;
  state = main.dataset.screen = mode;
  menu.onkeydown = null;
  menu.scrollTop = 0;
  touch = null;
  syncMusic();
  const live = main.classList.toggle('live', mode === 'play');
  menu.hidden = live;
  $('pause').hidden = $('hud').hidden = !live;
  menu.innerHTML = live ? '' : '<div class="panel">' + html + '</div>';
  online?.screen(mode);
  (menu.querySelector('.primary') || main).focus({ preventScroll: true });
}
function home() {
  round = new Round();
  const cats = [['Tuxedo', media.tux], ['Orange Tabby', media.tabby]];
  screen('home', `
    <h1>Taiyaki <i>Rush</i></h1>
    <div>Choose your cat</div>
    <div class="cats">
      <button id="prevCat" aria-label="Previous cat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none"/></svg></button>
      <img id="portrait" alt="" draggable="false">
      <button id="nextCat" aria-label="Next cat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none"/></svg></button>
    </div>
    <div id="catName" aria-live="polite"></div>
    <p class="hint">Fish +10 · Koi +30 · Soda 2× · Dodge cans</p>
    <p class="hint">Swipe, A/D or ← → · Click to turn</p>
    <button class="primary" id="start">Start</button> ` + trophy);
  $('trophy').onclick = () => board(home);
  function select(delta) {
    cat = (cat + delta + cats.length) % cats.length;
    $('portrait').src = cats[cat][1];
    $('portrait').classList.toggle('tux', cat === 0);
    $('catName').textContent = cats[cat][0];
    if (delta) save('cat', cat);
  }
  $('prevCat').onclick = () => select(-1);
  $('nextCat').onclick = () => select(1);
  menu.onkeydown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    select(e.key === 'ArrowLeft' ? -1 : 1);
  };
  select(0);
  draw();
  $('start').onclick = start;
}
function start() {
  if (track) Object.assign(track, {volume: musicVolume, currentTime: 0});
  round = new Round(Math.random, effect);
  fx.length = bounce = elapsed = 0;
  resume();
}
function resume() {
  unlock();
  screen('play');
  last = performance.now();
  update();
  raf = requestAnimationFrame(frame);
}
function pause() {
  if (state !== 'play') return;
  cancelAnimationFrame(raf);
  screen('pause', `<h2>Paused</h2>
    <p>${clock(Math.ceil(duration-round.time))} left · ${round.score} points</p>
    <button class="primary" id="resume">Resume</button>
    <div><button id="exit" class="link">End round</button></div>`);
  $('resume').onclick = resume;
  $('exit').onclick = home;
}
function update() {
  draw();
  const left = duration - round.time;
  if (track && left <= 3) track.volume = musicVolume * left / 3;
  display($('points'), round.score, n => n.toLocaleString('en-US'));
  display($('timer'), Math.ceil(left), clock);
  if ($('boost').hidden === !!round.boost) $('boost').hidden = !round.boost;
  if (round.boost) meter.value = round.boost;
}
function display(el, value, format) {
  if (el.dataset.value == value) return;
  el.dataset.value = value;
  el.textContent = format(value);
}
function frame(now) {
  if (state !== 'play') return;
  elapsed += Math.max(0, Math.min(0.25, (now - last) / 1000));
  last = now;
  while (elapsed >= 1 / HZ) {
    round.step();
    elapsed -= 1 / HZ;
  }
  update();
  if (round.done) over();
  else raf = requestAnimationFrame(frame);
}
// Touch browsers may send the last movement with pointerup.
main.onpointerdown = (e) => {
  if (state !== 'play' || e.target.closest('button,a') || !e.isPrimary || e.button) return;
  if (e.pointerType === 'mouse') {
    main.focus({ preventScroll: true });
    round.dir *= -1;
  } else {
    touch = e.clientX;
    main.setPointerCapture(e.pointerId);
  }
};
main.onpointermove = main.onpointerup = e => {
  if (!e.isPrimary || touch == null || !main.hasPointerCapture(e.pointerId)) return;
  const dx = e.clientX - touch;
  if (Math.abs(dx) >= 12) { round.dir = Math.sign(dx); touch = e.clientX; }
  if (e.type === 'pointerup') touch = null;
};
main.onpointercancel = () => (touch = null);
const direction = { a: -1, d: 1, arrowleft: -1, arrowright: 1 };
window.onkeydown = e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key === 'escape' && !e.repeat) return ($('close') || $('resume') || $('pause')).click();
  if (state !== 'play') return;
  if (key === 'p' && !e.repeat) return pause();
  if (!Object.hasOwn(direction, key)) return;
  e.preventDefault();
  round.dir = direction[key];
};
$('pause').onclick = pause;
$('expand').onclick = async () => {
  if (document.fullscreenElement) return document.exitFullscreen();
  try { await document.documentElement.requestFullscreen(); }
  catch {
    pause();
    const tab = window.open(location.href, '_blank');
    if (tab) { try { tab.opener = null; } catch {} }
    else Object.assign($('fallback'), {href: location.href, hidden: false});
  }
};
matchMedia('(orientation: landscape)').addEventListener('change', pause);
window.onresize = () => { if (round) { resize(); draw(); } };
window.addEventListener('orientationchange', pause);
window.screen.orientation?.addEventListener('change', pause);
document.addEventListener('fullscreenchange', () => {
  $('expand').setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen');
});
document.onvisibilitychange = () => { if (document.hidden) pause(); };
ready.then(() => {
  resize();
  meter.max = boostSeconds;
  $('boost').querySelector('img').src = media.item1;
  home();
});
