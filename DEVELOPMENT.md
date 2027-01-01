# 개발 기준

현재 사이트는 정적 HTML/CSS/JavaScript와 Canvas, Vercel Functions, Vercel Blob으로 구성됩니다. 모바일과 PC 보드는 각각 `index.html`에 포함되어 있습니다.

## 공식 문서

- [MDN Canvas 최적화](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) — 반복해서 사용하는 이미지는 재사용하고 반복 그리기를 줄입니다.
- [MDN 이미지 decode](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode) — 표시 전에 이미지 디코딩이 필요한 경우 사용합니다.
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js) — `api`의 Node.js 함수 실행 방식과 요청·응답 규약을 따릅니다.
- [Vercel Blob SDK](https://vercel.com/docs/vercel-blob/using-blob-sdk) — 설치된 SDK 버전의 `get`, `put`, `head` 옵션을 확인합니다.

## 이미지 로딩

화면과 저장 이미지의 `img(src)`는 진행 중인 요청과 완료된 이미지를 같은 페이지에서 공유합니다. 실패한 요청은 캐시에서 제거해 다음 요청에서 다시 시도합니다. 캐시는 최대 128개 항목을 유지합니다. 이미지가 적거나 브라우저 캐시가 이미 유효하면 체감 개선은 작을 수 있습니다.

## 변경 위치

`index.html`은 캔버스 보드에서 내보낸 파일입니다. 새 보드를 내보내면 직접 수정한 이미지 로딩과 깔개 배율 변경이 덮일 수 있습니다. 내보낸 뒤 해당 변경을 다시 반영하거나 최신 보드 원본에 같은 변경을 적용하세요. 기존 `tools/pc-concept` 생성기는 이전 화면용입니다.
