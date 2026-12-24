const $ = (id) => document.getElementById(id),
  main = document.querySelector('main'),
  menu = $('menu');
let raf,
  initialized = false;
let cat = read('cat', 0) === 1 ? 1 : 0,
  muted = !!read('mute', false),
  round = new Round(),
  state = 'home',
  last,
  elapsed = 0;
const clock = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
function screen(mode, html = '') {
  $('fallback').hidden = true;
  state = mode;
  main.dataset.screen = mode;
  menu.onkeydown = null;
  menu.scrollTop = 0;
  touch = null;
  syncMusic();
  const live = mode === 'play';
  main.classList.toggle('live', live);
  menu.hidden = live;
  $('pause').hidden = !live;
  $('hud').hidden = !live;
  menu.innerHTML = live ? '' : '<div class="panel">' + html + '</div>';
  (menu.querySelector('.primary') || main).focus({ preventScroll: true });
}
function home() {
  round = new Round();
  state = 'home';
  fx = [];
  bounce = 0;
  screen(
    'home',
    '<h1>Taiyaki <i>Rush</i></h1><div>Choose your cat</div><div class="cats"><button><img alt="" src="' +
      media.tux +
      '">Tuxedo</button><button><img alt="" src="' +
      media.tabby +
      '">Orange Tabby</button></div><p class="hint">Catch fish · Dodge cans · Soda doubles points</p><p class="hint">Swipe, A/D or ← → · Click to turn</p><button class="primary" id="start">Start</button> ' +
      trophy,
  );
  $('trophy').onclick = () => board(home);
  const buttons = menu.querySelectorAll('.cats button');
  function select(n) {
    cat = n;
    save('cat', cat);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === cat));
    draw();
  }
  buttons.forEach((b, i) => (b.onclick = () => select(i)));
  select(cat);
  $('start').onclick = start;
}
function start() {
  round = new Round(Math.random, effect);
  fx = [];
  bounce = elapsed = 0;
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
  screen(
    'pause',
    '<h2>Paused</h2><p>' +
      clock(Math.ceil(180 - round.time)) +
      ' left · ' +
      round.score +
      ' points</p><button class="primary" id="resume">Resume</button><div><button id="exit" class="link">End round</button></div>',
  );
  $('resume').onclick = resume;
  $('exit').onclick = home;
}
function update() {
  draw();
  if ($('points').dataset.score != round.score) {
    $('points').dataset.score = round.score;
    $('points').textContent = round.score.toLocaleString('en-US');
  }
  const left = Math.ceil(180 - round.time);
  if ($('timer').dataset.left != left) {
    $('timer').dataset.left = left;
    $('timer').textContent = clock(left);
  }
  if ($('boost').hidden === !!round.boost) $('boost').hidden = !round.boost;
  if (round.boost) $('boost').querySelector('meter').value = round.boost;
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
let touch;
main.onpointerdown = (e) => {
  if (state !== 'play' || e.target.closest('button,a') || !e.isPrimary || e.button) return;
  if (e.pointerType === 'mouse') {
    main.focus({ preventScroll: true });
    round.dir *= -1;
    return;
  }
  touch = e.clientX;
  main.setPointerCapture(e.pointerId);
};
main.onpointermove = (e) => {
  if (state !== 'play' || !e.isPrimary || touch == null || !main.hasPointerCapture(e.pointerId))
    return;
  const dx = e.clientX - touch;
  if (Math.abs(dx) >= 12) {
    round.dir = Math.sign(dx);
    touch = e.clientX;
  }
};
main.onpointerup = (e) => {
  if (e.isPrimary) {
    main.onpointermove(e);
    touch = null;
  }
};
main.onpointercancel = () => (touch = null);
window.onkeydown = (e) => {
  if (e.key === 'Escape' && !e.repeat && state !== 'play') {
    ($('close') || $('resume'))?.click();
    return;
  }
  if (state === 'play' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const key = e.key.toLowerCase();
    if (['a', 'd', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
      round.dir = ['a', 'arrowleft'].includes(key) ? -1 : 1;
    }
    if ((key === 'escape' || key === 'p') && !e.repeat) pause();
  }
};
$('pause').onclick = pause;
$('mute').onclick = () => {
  muted = !muted;
  save('mute', muted);
  muteIcon();
};
function muteIcon() {
  $('mute').classList.toggle('off', muted);
  syncMusic();
  $('mute').setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound');
}
$('expand').onclick = async () => {
  if (document.fullscreenElement) return document.exitFullscreen();
  try {
    await document.documentElement.requestFullscreen();
  } catch {
    if (state === 'play') pause();
    const tab = window.open(location.href, '_blank');
    if (tab) {
      try {
        tab.opener = null;
      } catch {}
    } else {
      $('fallback').href = location.href;
      $('fallback').hidden = false;
    }
  }
};
let landscape = innerWidth > innerHeight;
window.onresize = () => {
  if (!initialized) return;
  if (landscape !== innerWidth > innerHeight) pause();
  landscape = innerWidth > innerHeight;
  resize();
  draw();
};
window.addEventListener('orientationchange', pause);
window.screen.orientation?.addEventListener('change', pause);
document.addEventListener('fullscreenchange', () => {
  const button = $('expand');
  button.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen');
});
document.onvisibilitychange = () => {
  if (document.hidden) pause();
};
ready.then(() => {
  initialized = true;
  resize();
  muteIcon();
  $('boost').querySelector('img').src = media.item1;
  home();
});
