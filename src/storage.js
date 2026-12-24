// Use temporary per-page state for blocked storage and quota failures.
const fallbackStorage = new Map();
function read(key, fallback) {
  if (fallbackStorage.has(key)) return fallbackStorage.get(key);
  try {
    return JSON.parse(localStorage.getItem('rush.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, val) {
  try {
    localStorage.setItem('rush.' + key, JSON.stringify(val));
    fallbackStorage.delete(key);
  } catch {
    fallbackStorage.set(key, val);
  }
}
