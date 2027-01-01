// 레시피 공유 링크: /r/<코드> → 이 함수.
// 카카오톡·인스타 같은 미리보기 봇에는 그 레시피 썸네일을 OG 이미지로 주고,
// 사람은 바로 /?r=<코드> 레시피 화면으로 넘어간다.
const { head, get } = require('@vercel/blob');
const { query, ready } = require('./_db');
const { pathFor, imageId, keyFor, CODE_RE, SHORT_RE } = require('./recipe');

// 짧은 주소 → [원래 코드, 예전 저장소에서 찾았는지]. 공유 직후엔 아직 저장 중일 수 있어 잠깐씩 다시 확인
async function longCode(s) {
  for (let i = 0; i < 4; i++) {
    const [row] = ready() ? await query('select code from yj_recipe where short = $1', [s]).catch(() => []) : [];
    if (row) return [row.code, false];
    if (!i) {
      const r = await get('recipes/s/' + s + '.txt', { access: 'private' }).catch(() => null);
      if (r && r.statusCode === 200) return [(await new Response(r.stream).text()).trim(), true];
    }
    if (!ready()) break;
    if (i < 3) await new Promise((ok) => setTimeout(ok, 800));
  }
  return ['', false];
}
// 그 레시피의 [기본 그림, X 그림]이 있는지
async function images(code, old) {
  const ids = [imageId(code), imageId(code, true)];
  const rows = ready() ? await query('select id from yj_image where id = any($1)', [ids]).catch(() => []) : [];
  const has = ids.map((id) => rows.some((x) => x.id === id));
  if (!old || has[0]) return has;
  return Promise.all([false, true].map((wide) => head(pathFor(code, wide)).then(() => true, () => false)));
}

const SITE = 'https://yoajung-ten.vercel.app';
// 보낸 사람의 언어로 미리보기 글을 쓴다 (코드의 l, 없으면 한국어)
const TEXT = {
  ko: ['요거트 아이스크림 만들기', '나만의 아이스크림 레시피를 만들어보세요', '내가 만든 아이스크림 레시피 조합은 이거야', '레시피 보기'],
  en: ['Make Your Own Frozen Yogurt', 'Create your own frozen yogurt recipe', 'Here’s the frozen yogurt recipe I made', 'See the recipe'],
  ja: ['ヨーグルトアイスを作ろう', '自分だけのアイスレシピを作ってみよう', '私が作ったアイスのレシピはこれ', 'レシピを見る'],
};

module.exports = async (req, res) => {
  let code = String((req.query && req.query.c) || '');
  let old = true;   // 예전 Blob 저장소에 그림이 있을 수 있는 링크인지
  if (SHORT_RE.test(code)) [code, old] = await longCode(code);
  if (!CODE_RE.test(code)) { res.statusCode = 302; res.setHeader('Location', SITE + '/'); return res.end(); }
  let image = null, wide = null;
  const [found, foundX] = await images(code, old);
  if (found) image = SITE + '/og/' + keyFor(code);
  if (foundX) wide = SITE + '/og/' + keyFor(code) + '-x';   // X에는 시럽이 크게 보이는 가로 그림
  // 원래 어디서 눌렀는지(카톡·X 등)를 잃지 않게 이전 주소를 ref로 넘긴다
  const referer = String(req.headers.referer || req.headers.referrer || '');
  const fromElsewhere = referer && !/^https?:\/\/(www\.)?yoajung-ten\.vercel\.app/i.test(referer);
  const target = '/?r=' + code + (fromElsewhere ? '&ref=' + encodeURIComponent(referer.slice(0, 300)) : '');
  const og = image || SITE + '/og.png?v=2';
  // 미리보기 제목 = 결과 이름, 설명 = 고정 한 줄
  let lang = 'ko', title = TEXT.ko[0], desc = TEXT.ko[1];
  try { const d = JSON.parse(Buffer.from(code.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')); if (d.l === 'en' || d.l === 'ja') { lang = d.l; title = TEXT[lang][0]; desc = TEXT[lang][1]; } if (d.nm) { title = String(d.nm).slice(0, 40).replace(/&/g, '&amp;').replace(/[<>"]/g, ''); desc = TEXT[lang][2]; } } catch (e) {}
  const html = '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + title + '</title>' +
    '<meta name="description" content="' + desc + '">' +
    '<meta property="og:type" content="website">' +
    '<meta property="og:title" content="' + title + '">' +
    '<meta property="og:description" content="' + desc + '">' +
    '<meta property="og:url" content="' + SITE + '/r/' + String(req.query.c) + '">' +
    '<meta property="og:image" content="' + og + '">' +
    '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="' + (wide || og) + '">' +
    '<meta http-equiv="refresh" content="0;url=' + target + '">' +
    '<script>location.replace(' + JSON.stringify(target) + ')</script>' +
    '</head><body><a href="' + target + '">' + TEXT[lang][3] + '</a></body></html>';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // 기본 그림과 X 그림이 둘 다 있을 때만 캐시한다. 하나라도 늦게 올라오면 다시 긁을 때 바로 반영되게
  res.setHeader('Cache-Control', image && wide ? 'public, s-maxage=86400' : 'no-store');
  res.statusCode = 200;
  res.end(html);
};
