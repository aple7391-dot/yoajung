// 레시피 썸네일 내보내기: /og/<키> → 데이터베이스의 그림. 없으면 예전 Blob 저장소의 recipes/<키>.png
// 카카오톡·X 같은 미리보기 봇이 공개 주소로 이미지를 가져갈 수 있게 한다.
const { get } = require('@vercel/blob');
const { query, ready } = require('./_db');

module.exports = async (req, res) => {
  const key = String((req.query && req.query.k) || '').replace(/\.png$/, '');
  if (!/^[0-9a-f]{24}(-x)?$/.test(key)) { res.statusCode = 404; return res.end(); }
  let buf = null, type = 'image/png';
  const [row] = ready() ? await query('select type, body from yj_image where id = $1', [key]).catch(() => []) : [];
  if (row) { buf = row.body; type = row.type; } else {
    const r = await get('recipes/' + key + '.png', { access: 'private' }).catch(() => null);
    if (r && r.statusCode === 200) buf = Buffer.from(await new Response(r.stream).arrayBuffer());
  }
  if (!buf) { res.statusCode = 302; res.setHeader('Location', '/og.png'); res.setHeader('Cache-Control', 'no-store'); return res.end(); }
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
  res.statusCode = 200;
  res.end(buf);
};
