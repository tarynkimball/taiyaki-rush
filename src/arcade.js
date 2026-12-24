const boardTitle = online ? 'Global Top 10' : 'Local Top 10';
const trophy =
  `<button id="trophy" aria-label="${boardTitle}" title="${boardTitle}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 5H3q0 12 10 11M24 5h5q0 12-10 11M16 18v8M10 27h12" fill="none"/><path d="M8 3h16q0 16-8 16T8 3Z" fill="#ffb81d"/></svg></button>${online ? '<div class="hint" id="connection" role="status"></div>' : ''}`;
function results() {
  const {score, caught, sodas, spills} = round;
  screen('over', `<h2>Time’s up!</h2><h1>${score}</h1>
    <p>${caught} fish · ${sodas} sodas · ${spills} spills</p>
    <button class="primary" id="again">Play Again</button> ${trophy}
    <div><button class="link" id="home">Choose cat</button></div>`);
  $('again').onclick = start;
  $('home').onclick = home;
  $('trophy').onclick = () => board(results);
}
function board(back, selected = -1) {
  const entries = standings().map(({name, score}, i) =>
    `<li class="${i === selected ? 'new' : ''}"><b>${i+1}</b>
      <span>${name}</span><span>${score.toLocaleString('en-US')}</span></li>`);
  screen('board', `<h2>${boardTitle}</h2><ol>${entries.join('')}</ol>
    ${entries.length ? '' : '<p>Catch a fish to set the first score!</p>'}
    <button class="primary" id="again">${back === home ? 'Play' : 'Play Again'}</button>
    <button id="close">Back</button>`);
  $('again').onclick = start;
  $('close').onclick = back;
  if (selected >= 0) menu.querySelector('.new')?.scrollIntoView({ block: 'nearest' });
}
async function over() {
  if (online) {
    results();
    const current = $('again');
    if (!await online.refresh() || current !== $('again') || !online.writable) return;
  }
  if (!qualifies(standings(), round.score)) return results();
  screen('initials', `<h2>Top 10 · ${round.score}</h2><div id="slots"></div>
    <p id="note">Type or swipe your initials</p>
    <button class="primary" id="save">Save Score</button> <button id="close">Skip</button>`);
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const slots = Array.from({length: 3}, (_, i) => {
    const col = document.createElement('div');
    col.innerHTML = `<button aria-label="Previous letter ${i+1}">▲</button>
      <strong>A</strong><button aria-label="Next letter ${i+1}">▼</button>`;
    $('slots').append(col);
    col.firstChild.onclick = () => change(i, -1);
    col.lastChild.onclick = () => change(i, 1);
    const slot = col.children[1];
    let y;
    slot.onpointerdown = e => {
      slot.setPointerCapture(e.pointerId);
      y = e.clientY;
      change(i);
    };
    slot.onpointerup = e => change(i, Math.abs(e.clientY-y)>8 ? Math.sign(e.clientY-y) : 0);
    return slot;
  });
  let pos = 0;
  function change(i, delta = 0) {
    slots[pos].parentNode.classList.remove('active');
    pos = (i + 3) % 3;
    const slot = slots[pos];
    slot.parentNode.classList.add('active');
    slot.textContent = alphabet[(alphabet.indexOf(slot.textContent)+delta+26)%26];
  }
  change(0);
  menu.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[a-z]$/i.test(e.key)) {
      slots[pos].textContent = e.key.toUpperCase();
      change(Math.min(2, pos + 1), 0);
    } else if (e.key === 'ArrowUp') change(pos, -1);
    else if (e.key === 'ArrowDown') change(pos, 1);
    else if (e.key === 'ArrowLeft') change(pos-1);
    else if (e.key === 'ArrowRight') change(pos+1);
    else return;
    e.preventDefault();
  };
  $('close').onclick = results;
  $('save').onclick = async () => {
    $('save').disabled = $('close').disabled = true;
    const name = slots.map(slot => slot.textContent).join(''), score = round.score;
    const commit = () => submitScore(name, score);
    let index;
    if (online) index = await commit();
    else try { index = navigator.locks ? await navigator.locks.request('rush.top10.v1', commit) : commit(); }
    catch { index = commit(); }
    if (state !== 'initials') return;
    if (index === null) return results();
    if (index >= 0) play('best');
    board(results, index);
  };
}
