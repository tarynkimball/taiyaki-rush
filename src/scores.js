// Local only. Equal scores stay in insertion order.
const blocked = new Set(
  'ASS FUK FCK FUC FUX CUM SEX XXX TIT DIC DIK FGT FAG KKK NIG NGR KYS WTF CNT SHT PUS FKU FKS'.split(
    ' ',
  ),
);
const allowed = (name) => typeof name === 'string' && /^[A-Z]{3}$/.test(name) && !blocked.has(name);
function rank(rows) {
  return Array.isArray(rows)
    ? rows
        .filter((r) => allowed(r?.name) && Number.isSafeInteger(r.score) && r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
    : [];
}
function qualifies(rows, score) {
  return Number.isSafeInteger(score) && score > 0 && (rows.length < 10 || score > rows[9].score);
}
function standings() {
  return rank(read('top10.v1', []));
}
function submitScore(name, score) {
  const rows = standings();
  if (!allowed(name) || !qualifies(rows, score)) return -1;
  const entry = { name, score };
  const memory = rank([...rows, entry]);
  save('top10.v1', memory);
  return memory.indexOf(entry);
}
if (typeof module !== 'undefined') module.exports = { rank, allowed, qualifies };
