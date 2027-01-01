// 최신 캔버스 내보내기 파일에 공통 개선을 다시 적용한다.
const fs = require('node:fs');
const path = require('node:path');
const file = path.resolve(__dirname, '..', 'index.html');
let html = fs.readFileSync(file, 'utf8');
const oldLoader = 'function img(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }';
const loader = `function img(src) {
  // 화면과 저장 이미지에서 같은 이미지를 다시 읽지 않도록 공유한다.
  var cache = globalThis.yjImageCache || (globalThis.yjImageCache = new Map());
  if (cache.has(src)) return cache.get(src);
  var pending = new Promise(function (resolve) {
    var image = new Image();
    image.onload = function () { resolve(image); };
    image.onerror = function () { cache.delete(src); resolve(null); };
    image.src = src;
  });
  cache.set(src, pending);
  if (cache.size > 128) cache.delete(cache.keys().next().value);
  return pending;
}`;
if (!html.includes(oldLoader) && !html.includes(loader)) throw new Error('이미지 로더 형식이 바뀌었습니다. 내보내기 결과를 확인하세요.');
html = html.split(oldLoader).join(loader);
const oldMat = '(0.6825 * hm[2]).toFixed(3)';
const newMat = '(0.87 * (this.big() ? ZOOM : c.f * hm[2])).toFixed(3)';
if (!html.includes(oldMat) && !html.includes(newMat)) throw new Error('깔개 배율 형식이 바뀌었습니다. 내보내기 결과를 확인하세요.');
html = html.split(oldMat).join(newMat).replaceAll('at[2] / BR * 0.735', 'at[2] / BR * 0.87').replaceAll('MATS * 0.6825 * K * 1.03', 'MATS * 0.87 * c.f * K * 1.03');
fs.writeFileSync(file, html);
console.log('이미지 캐시와 깔개 배율 반영 완료');
