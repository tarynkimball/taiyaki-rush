const online = null;
function standings() { return rank(read('top10.v1', [])); }
function submitScore(name, score) {
  const rows = standings();
  if (!allowed(name) || !qualifies(rows, score)) return -1;
  const entry = { name, score };
  const memory = rank([...rows, entry]);
  save('top10.v1', memory);
  return memory.indexOf(entry);
}
