// 레시피 썸네일 올리기: 브라우저가 그린 1200×630 그림(JPEG, 예전 화면은 PNG)을 데이터베이스에 저장한다.
// POST /api/recipe?c=<레시피 코드>  (본문: 그림 바이너리), X 카드용 가로 그림은 &v=x
// 저장 위치는 코드의 해시로 정해져서, /r/<코드> 페이지가 같은 이미지를 OG로 쓴다.
const crypto = require('crypto');
const { query, ready } = require('./_db');

// 직접 그린 시럽 모양까지 담기도록 2400자까지 받는다
const CODE_RE = /^[A-Za-z0-9_-]{8,2400}$/;
const MAX = 2 * 1024 * 1024;
// 무료 용량은 1GB. 그림이 다 채우면 주문 번호까지 멈추므로 800MB부터는 그림을 더 받지 않는다
const FULL = 800 * 1024 * 1024;

function readBody(req) {
  return new Promise((ok, no) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > MAX) { no(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => ok(Buffer.concat(chunks)));
    req.on('error', no);
  });
}
// 썸네일은 /og/<키> (api/og.js)로 내보낸다
function keyFor(code) { return crypto.createHash('sha256').update(code).digest('hex').slice(0, 24); }
function shortFor(code) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (var i = 0; i < code.length; i++) { var ch = code.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); var n = 4294967296 * (2097151 & h2) + (h1 >>> 0), A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', s = ''; do { s = A[n % 62] + s; n = Math.floor(n / 62); } while (n > 0); return s; }
// 그림 이름. wide: X(트위터) 카드용 가로 2:1 그림
function imageId(code, wide) { return keyFor(code) + (wide ? '-x' : ''); }
// 예전 Blob 저장소에서의 위치 (옛 공유 링크를 읽을 때만 쓴다)
function pathFor(code, wide) { return 'recipes/' + keyFor(code) + (wide ? '-x' : '') + '.png'; }

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!ready()) return res.status(503).json({ ok: false, reason: 'no-db' });
  const code = String((req.query && req.query.c) || '');
  if (!CODE_RE.test(code)) return res.status(400).json({ ok: false });
  const wide = req.query.v === 'x', id = imageId(code, wide);
  try {
    // 짧은 주소용: 해시 → 원래 코드. 두 그림이 동시에 오므로 겹치지 않게 기본 그림 쪽에서만 저장한다
    if (!wide) await query('insert into yj_recipe (short, code) values ($1, $2) on conflict do nothing', [shortFor(code), code]);
    const [cur] = await query('select exists (select 1 from yj_image where id = $1) as found, pg_database_size(current_database())::float8 as size', [id]);
    if (cur.found) return res.status(200).json({ ok: true, cached: true });
    if (cur.size > FULL) return res.status(507).json({ ok: false, reason: 'full' });
    const buf = await readBody(req);
    const png = buf.length > 8 && buf.readUInt32BE(0) === 0x89504e47, jpg = buf.length > 8 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    if (!png && !jpg) return res.status(400).json({ ok: false });
    await query('insert into yj_image (id, type, body) values ($1, $2, $3) on conflict do nothing', [id, png ? 'image/png' : 'image/jpeg', buf]);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('recipe db error', e && e.message);
    return res.status(500).json({ ok: false });
  }
};
module.exports.imageId = imageId;
module.exports.pathFor = pathFor;
module.exports.keyFor = keyFor;
module.exports.CODE_RE = CODE_RE;
module.exports.shortFor = shortFor;
module.exports.SHORT_RE = /^[0-9A-Za-z]{3,9}$/;
