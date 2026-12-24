const buffers = {};
let context, master;
function unlock() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!context && Context) {
    try { context = new Context({ latencyHint: 'interactive' }); }
    catch { return; }
    master = context.createGain();
    master.connect(context.destination);
    for (const [name, url] of Object.entries(media)) {
      if (!url.startsWith('data:audio/wav')) continue;
      const bytes = Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0));
      context.decodeAudioData(bytes.buffer).then(b => buffers[name] = b).catch(() => {});
    }
  }
  context?.resume().catch(() => {});
}
function play(name) {
  if (!buffers[name] || muted) return;
  const source = context.createBufferSource(), gain = context.createGain();
  source.buffer = buffers[name];
  gain.gain.value = { tick: 0.15, catch: 0.32, boost: 0.85, finish: 0.65 }[name] ?? 0.5;
  source.connect(gain).connect(master);
  source.start();
}
let musicOff = !!read('musicOff', false);
const musicVolume = 0.32;
const track = media.music ? new Audio(media.music) : null;
function syncMusic() {
  $('mute').classList.toggle('off', muted);
  $('mute').setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound');
  $('music').disabled = !track;
  $('music').title = !track ? 'Music track pending' : musicOff ? 'Enable music' : 'Mute music';
  $('music').setAttribute('aria-label', $('music').title);
  $('music').classList.toggle('off', musicOff || !track);
  if (master) master.gain.value = muted ? 0 : 1;
  if (!track) return;
  if (state === 'play' && !muted && !musicOff) track.play().catch(() => {});
  else track.pause();
}
document.getElementById('mute').onclick = () => { save('mute', muted = !muted); syncMusic(); };
document.getElementById('music').onclick = () => { save('musicOff', musicOff = !musicOff); syncMusic(); };
