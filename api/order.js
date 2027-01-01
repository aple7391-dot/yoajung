// 주문 번호: 결제하기까지 눌러 결과를 본 사람 순서대로 1, 2, 3 …
// POST /api/order  (본문: { s: 쉘, p: [토핑], y: 시럽, again, test }) → { ok: true, n: 123, score: 100 }
// 창의점수: 쉘, 토핑, 시럽이 모두 같으면 같은 레시피로 보고(인분, 토핑 순서는 무관), 먼저 만든 사람이 많을수록 낮아진다.
//   again: 이 기기에서 이미 만든 레시피. 번호는 주되 레시피 횟수는 늘리지 않고, 점수에서 자기 자신을 뺀다.
//   test: 테스트 모드. 점수만 읽어 주고 번호와 횟수는 그대로 둔다.
// 번호와 횟수를 데이터베이스의 질의 하나로 함께 올려서, 동시에 눌러도 번호가 겹치지 않는다.
const crypto = require('crypto');
const { query, ready } = require('./_db');

const HITS = new Map();               // 같은 IP 연타 막기 (함수 인스턴스 단위, 분당 20회)

function limited(ip) {
  const now = Date.now(), list = (HITS.get(ip) || []).filter((t) => now - t < 60000);
  list.push(now); HITS.set(ip, list);
  return list.length > 20;
}
const COUNT = `with o as (
  insert into yj_counter as c (id, n) values ('orders', 1) on conflict (id) do update set n = c.n + 1 returning n
), r as (
  insert into yj_made as m (k, n) select $1::text, 1 where $1::text <> ''
  on conflict (k) do update set n = m.n + case when $2::boolean then 0 else 1 end returning n
) select (select n from o)::int as n, (select n from r) as made`;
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
  if (!ready()) return res.status(503).json({ ok: false, reason: 'no-db' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } } b = b && typeof b === 'object' ? b : {};
  const key = recipeKey(b), again = b.again === true;
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (b.test === true) {
      const [cur] = await query('select n from yj_made where k = $1', [key]);
      return res.status(200).json({ ok: true, n: 0, score: key ? scoreOf(cur ? cur.n : 0) : null });
    }
    // made에는 방금 만든 사람이 들어 있으므로(again이면 예전의 자기 자신) 하나를 뺀 것이 먼저 만든 사람 수
    const [row] = await query(COUNT, [key, again]);
    return res.status(200).json({ ok: true, n: row.n, score: key ? scoreOf(row.made - 1) : null });
  } catch (e) {
    console.error('order db error', e && e.message);
    return res.status(500).json({ ok: false });
  }
};
module.exports.recipeKey = recipeKey;
module.exports.scoreOf = scoreOf;
