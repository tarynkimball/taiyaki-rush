// Equal scores stay in insertion order.
const allowed = (name) => typeof name === 'string' && /^[A-Z]{3}$/.test(name);
function rank(rows) {
  if (!Array.isArray(rows)) return [];
  const valid = rows.filter(r => allowed(r?.name) && Number.isSafeInteger(r.score) && r.score > 0);
  return valid.sort((a,b) => b.score - a.score).slice(0,10);
}
function qualifies(rows, score) {
  return Number.isSafeInteger(score) && score > 0 && (rows.length < 10 || score > rows[9].score);
}
if (typeof module !== 'undefined') module.exports = { rank, allowed, qualifies };
