const trophy =
  '<button id="trophy" aria-label="Local Top 10" title="Local Top 10"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 5H3q0 12 10 11M24 5h5q0 12-10 11M16 18v8M10 27h12" fill="none"/><path d="M8 3h16q0 16-8 16T8 3Z" fill="#ffb81d"/></svg></button>';
function results() {
  screen(
    'over',
    '<h2>Time’s up!</h2><h1>' +
      round.score +
      '</h1><p>' +
      round.caught +
      ' fish · ' +
      round.sodas +
      ' sodas · ' +
      round.spills +
      ' spills</p><button class="primary" id="again">Play Again</button> ' +
      trophy +
      '<div><button class="link" id="home">Choose cat</button></div>',
  );
  $('again').onclick = start;
  $('home').onclick = home;
  $('trophy').onclick = () => board(results);
}
function board(back, selected = -1) {
  const rows = standings();
  screen(
    'board',
    '<h2>Local Top 10</h2><ol>' +
      rows
        .map(
          (r, i) =>
            '<li class="' +
            (i === selected ? 'new' : '') +
            '"><b>' +
            (i + 1) +
            '</b><span>' +
            r.name +
            '</span><span>' +
            r.score.toLocaleString('en-US') +
            '</span></li>',
        )
        .join('') +
      '</ol>' +
      (!rows.length ? '<p>Catch a fish to set the first score!</p>' : '') +
      '<button class="primary" id="again">' +
      (back === home ? 'Play' : 'Play Again') +
      '</button> <button id="close">Back</button>',
  );
  $('again').onclick = start;
  $('close').onclick = back;
  if (selected >= 0) menu.querySelector('.new')?.scrollIntoView({ block: 'nearest' });
}
function over() {
  if (!qualifies(standings(), round.score)) return results();
  screen(
    'initials',
    '<h2>Top 10 · ' +
      round.score +
      '</h2><div id="slots"></div><p role="status" id="note">Type or swipe your initials</p><button class="primary" id="save">Save Score</button> <button id="close">Skip</button>',
  );
  const chars = ['A', 'A', 'A'];
  let pos = 0,
    busy = false;
  function change(i, delta) {
    pos = i;
    chars[i] = String.fromCharCode(65 + ((chars[i].charCodeAt(0) - 65 + delta + 26) % 26));
    Array.from($('slots').children).forEach((el, n) => {
      el.children[1].textContent = chars[n];
      el.classList.toggle('active', n === i);
    });
  }
  chars.forEach((_, i) => {
    const col = document.createElement('div');
    $('slots').append(col);
    col.innerHTML =
      '<button aria-label="Previous letter ' +
      (i + 1) +
      '">▲</button><strong></strong><button aria-label="Next letter ' +
      (i + 1) +
      '">▼</button>';
    col.firstChild.onclick = () => change(i, -1);
    col.lastChild.onclick = () => change(i, 1);
    const slot = col.children[1];
    let y;
    slot.onpointerdown = (e) => {
      slot.setPointerCapture(e.pointerId);
      y = e.clientY;
      change(i, 0);
    };
    slot.onpointerup = (e) => {
      if (Math.abs(e.clientY - y) > 8) change(i, Math.sign(e.clientY - y));
    };
  });
  change(0, 0);
  menu.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[a-z]$/i.test(e.key)) {
      chars[pos] = e.key.toUpperCase();
      change(Math.min(2, pos + 1), 0);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
      change(pos, e.key === 'ArrowUp' ? -1 : 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      change((pos + (e.key === 'ArrowLeft' ? 2 : 1)) % 3, 0);
    else if (e.key === 'Enter' && e.target === $('save')) $('save').click();
    else return;
    e.preventDefault();
  };
  $('close').onclick = results;
  $('save').onclick = async () => {
    if (busy) return;
    const name = chars.join('');
    if (!allowed(name)) {
      $('note').textContent = 'Please choose different initials';
      return;
    }
    busy = true;
    const score = round.score;
    $('close').disabled = true;
    const commit = () => submitScore(name, score);
    let index;
    try {
      index = navigator.locks ? await navigator.locks.request('rush.top10.v1', commit) : commit();
    } catch {
      index = commit();
    }
    if (state !== 'initials') return;
    if (index >= 0) play('best');
    board(results, index);
  };
}
