import wixData from 'wix-data';
import { response } from 'wix-http-functions';

const writesEnabled = false;
const gameOrigin = 'https://localkonbini-wixsite-com.filesusr.com';
const collection = 'TaiyakiRushScores';
const readOptions = { suppressAuth: true, consistentRead: true };

function reply(status, body) {
  return response({
    status,
    headers: {
      'Access-Control-Allow-Origin': gameOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json',
      Vary: 'Origin',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

async function leaders() {
  const result = await wixData.query(collection).eq('hidden', false)
    .descending('score').ascending('_createdDate', '_id').limit(10).find(readOptions);
  return result.items;
}

function board(rows, id) {
  return reply(200, {
    game: 'taiyaki-rush', writesEnabled,
    rows: rows.map(({ name, score }) => ({ name, score })),
    selected: rows.findIndex(row => row._id === id),
  });
}

async function submit(request) {
  if (!writesEnabled) return reply(403, { error: 'Read only' });
  let data;
  try { data = await request.body.json(); } catch { return reply(400); }
  const { id, name, score } = data || {};
  if (typeof id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)
    || typeof name !== 'string' || !/^[A-Z]{3}$/.test(name)
    || !Number.isSafeInteger(score) || score < 1 || score > 12000) return reply(400);

  const rows = await leaders();
  if (rows.length === 10 && score <= rows[9].score) return board(rows, id);
  // Insert only. Retrying the same run must never overwrite a moderated row.
  try {
    await wixData.insert(collection, { _id: id, name, score, hidden: false }, { suppressAuth: true });
  } catch (error) {
    const existing = await wixData.query(collection).eq('_id', id).limit(1).find(readOptions);
    if (!existing.items.length) throw error;
  }
  return board(await leaders(), id);
}

export async function handleRush(request, method) {
  if (request.headers.origin !== gameOrigin) return response({ status: 403 });
  try {
    if (method === 'OPTIONS') return reply(204);
    if (method === 'GET') return board(await leaders());
    return await submit(request);
  } catch {
    return reply(503, { error: 'Rush leaderboard unavailable' });
  }
}
