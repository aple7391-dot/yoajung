// 주문 번호: 결제하기까지 눌러 결과를 본 사람 순서대로 1, 2, 3 …
// POST /api/order  (본문: { s: 쉘, p: [토핑], y: 시럽, again, test }) → { ok: true, n: 123, score: 100 }
// 창의점수: 쉘, 토핑, 시럽이 모두 같으면 같은 레시피로 보고(인분, 토핑 순서는 무관), 먼저 만든 사람이 많을수록 낮아진다.
//   again: 이 기기에서 이미 만든 레시피. 번호는 주되 레시피 횟수는 늘리지 않고, 점수에서 자기 자신을 뺀다.
//   test: 테스트 모드. 점수만 읽어 주고 번호와 횟수는 그대로 둔다.
// Vercel Blob의 counters/orders.json 하나를 ETag 조건부 쓰기(ifMatch)로 올려서, 동시에 눌러도 번호가 겹치지 않게 한다.
const crypto = require('crypto');
const { get, put, BlobPreconditionFailedError } = require('@vercel/blob');

const PATH = 'counters/orders.json';
const HITS = new Map();               // 같은 IP 연타 막기 (함수 인스턴스 단위, 분당 20회)

function limited(ip) {
  const now = Date.now(), list = (HITS.get(ip) || []).filter((t) => now - t < 60000);
  list.push(now); HITS.set(ip, list);
  return list.length > 20;
}
async function readCount() {
  const r = await get(PATH, { access: 'private', useCache: false }).catch(() => null);
  if (!r || r.statusCode !== 200) return { n: 0, r: {}, etag: null };
  const text = await new Response(r.stream).text();
  let n = 0, made = {}; try { const d = JSON.parse(text); n = Math.max(0, parseInt(d.n, 10) || 0); if (d.r && typeof d.r === 'object') made = d.r; } catch (e) {}
  return { n, r: made, etag: r.blob.etag || null };
}
// 레시피 → 짧은 열쇠. 형식이 이상하면 '' (번호만 주고 점수는 매기지 않는다)
const ID = /^[a-z0-9]{1,24}$/;
function recipeKey(b) {
  const one = (v) => (v == null ? '-' : typeof v === 'string' && ID.test(v) ? v : ''), s = one(b.s), y = one(b.y), p = b.p;
  if (!s || !y || !Array.isArray(p) || p.length > 40 || !p.every((x) => typeof x === 'string' && ID.test(x))) return '';
  return 'k' + crypto.createHash('sha256').update(s + '|' + [...new Set(p)].sort().join(',') + '|' + y).digest('base64url').slice(0, 9);
}
// 먼저 만든 사람 수 → 점수: 0명 100, 1명 91, 5명 67, 10명 50, 30명 25
function scoreOf(before) { return Math.max(1, Math.round(100 / (1 + before / 10))); }

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)) return res.status(503).json({ ok: false, reason: 'no-blob' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } } b = b && typeof b === 'object' ? b : {};
  const key = recipeKey(b), again = b.again === true;
  res.setHeader('Cache-Control', 'no-store');
  if (b.test === true) { const cur = await readCount(); return res.status(200).json({ ok: true, n: 0, score: key ? scoreOf(cur.r[key] || 0) : null }); }
  for (let i = 0; i < 8; i++) {
    try {
      const cur = await readCount();
      const next = cur.n + 1, count = key ? cur.r[key] || 0 : 0, before = again ? Math.max(0, count - 1) : count;
      if (key && !(again && count)) cur.r[key] = count + 1;
      const opts = { access: 'private', contentType: 'application/json', addRandomSuffix: false, cacheControlMaxAge: 60 };
      if (cur.etag) { opts.allowOverwrite = true; opts.ifMatch = cur.etag; } else { opts.allowOverwrite = false; }
      await put(PATH, JSON.stringify({ n: next, r: cur.r }), opts);
      return res.status(200).json({ ok: true, n: next, score: key ? scoreOf(before) : null });
    } catch (e) {
      // 다른 사람이 먼저 올렸으면(ETag 불일치·이미 있음) 잠깐 쉬고 다시
      const conflict = e instanceof BlobPreconditionFailedError || /exist|precondition|412|409/i.test(String(e && e.message));
      if (!conflict) return res.status(500).json({ ok: false });
      await new Promise((ok) => setTimeout(ok, 40 + Math.random() * 120));
    }
  }
  return res.status(503).json({ ok: false, reason: 'busy' });
};
module.exports.recipeKey = recipeKey;
module.exports.scoreOf = scoreOf;
