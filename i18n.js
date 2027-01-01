// 화면 글자 번역. 한국어 원문이 열쇠이고, 없는 글자는 한국어 그대로 나온다.
// 새 글자를 넣을 때: 아래 표에 [한국어, 영어, 일본어] 한 줄을 더한다. 통계와 의견 메일은 언제나 한국어 이름으로 남긴다.
(function () {
  var ROWS = [
    // 토핑
    ['딸기', 'Strawberry', 'いちご'], ['블루베리', 'Blueberry', 'ブルーベリー'], ['바나나', 'Banana', 'バナナ'], ['망고', 'Mango', 'マンゴー'], ['골드키위', 'Gold Kiwi', 'ゴールドキウイ'],
    ['자몽', 'Grapefruit', 'グレープフルーツ'], ['오렌지', 'Orange', 'オレンジ'], ['멜론', 'Melon', 'メロン'], ['파인애플', 'Pineapple', 'パイナップル'], ['애플망고', 'Apple Mango', 'アップルマンゴー'],
    ['키위', 'Kiwi', 'キウイ'], ['체리', 'Cherry', 'チェリー'], ['샤인머스캣', 'Shine Muscat', 'マスカット'],
    ['후르트링', 'Fruit Loops', 'フルーツリング'], ['오레오', 'Oreo O’s', 'オレオシリアル'], ['콘푸로스트', 'Corn Flakes', 'コーンフレーク'],
    ['쿠키 크럼블', 'Cookie Crumble', 'クッキークランブル'], ['비요뜨 초코링', 'Choco Rings', 'チョコリング'], ['로투스 크럼블', 'Lotus Crumble', 'ロータスクランブル'], ['초코칩', 'Choco Chips', 'チョコチップ'],
    ['팝팝톡톡 초코', 'Choco Pops', 'パチパチチョコ'], ['팝팝톡톡 민트', 'Mint Pops', 'パチパチミント'], ['팝팝톡톡 딸기', 'Berry Pops', 'パチパチいちご'], ['몰티져스', 'Maltesers', 'モルティーザーズ'],
    ['코코넛칩', 'Coconut Chips', 'ココナッツチップ'], ['황치즈미쯔', 'Cheddar Bites', 'チェダークッキー'], ['아몬드분태', 'Almond Bits', '刻みアーモンド'], ['그래놀라', 'Granola', 'グラノーラ'],
    ['초코그래놀라', 'Choco Granola', 'チョコグラノーラ'], ['돼지바 크럼블', 'Choco Crunch', 'チョコクランチ'], ['레몬 크럼블', 'Lemon Crumble', 'レモンクランブル'], ['그래놀라 다이제', 'Oat Digestives', 'ダイジェスティブ'],
    ['벌집꿀', 'Honeycomb', 'コムハニー'], ['치즈큐브', 'Cheese Cubes', 'チーズキューブ'], ['레인보우마시멜로', 'Marshmallows', 'マシュマロ'], ['피스타치오 카다이프', 'Pistachio Kadaif', 'ピスタチオ'],
    ['누텔라 카다이프', 'Nutella Kadaif', 'ヌテラ'], ['브라우니', 'Brownie', 'ブラウニー'], ['팝핑보바 딸기', 'Berry Boba', 'いちごボバ'], ['팝핑보바 망고', 'Mango Boba', 'マンゴーボバ'], ['오레오쿠키', 'Oreo', 'オレオ'],
    // 컵, 쉘, 시럽
    ['1인 150g', 'For 1, 150g', '1人前 150g'], ['2인 300g', 'For 2, 300g', '2人前 300g'], ['3인 450g', 'For 3, 450g', '3人前 450g'], ['4인 600g', 'For 4, 600g', '4人前 600g'],
    ['초코쉘', 'Choco Shell', 'チョコ'], ['딸기우유쉘', 'Berry Milk', 'いちごミルク'], ['망고쉘', 'Mango Shell', 'マンゴー'], ['민트초코쉘', 'Mint Choco', 'チョコミント'],
    ['허쉬초코', 'Hershey’s', 'ハーシーチョコ'], ['연유', 'Milk Syrup', '練乳'], ['카라멜', 'Caramel', 'キャラメル'], ['피치', 'Peach', 'ピーチ'],
    // 배경, 깔개
    ['분홍 타일', 'Pink tile', 'ピンクのタイル'], ['크림 타일', 'Cream tile', 'クリーム色のタイル'], ['분홍 상판', 'Pink counter', 'ピンクの天板'], ['민트 상판', 'Mint counter', 'ミントの天板'], ['대리석 상판', 'Marble', '大理石'], ['검은 대리석', 'Black marble', '黒い大理石'],
    ['레이스', 'Lace', 'レース'], ['리본 레이스', 'Ribbon lace', 'リボンレース'], ['도트 망사', 'Dotted tulle', 'ドットチュール'], ['분홍 체크', 'Pink gingham', 'ピンクのチェック'], ['깔개 없이', 'No mat', 'マットなし'],
    // 단계, 분류
    ['사이즈', 'Size', 'サイズ'], ['쉘', 'Shell', 'シェル'], ['토핑', 'Toppings', 'トッピング'], ['시럽', 'Syrup', 'シロップ'], ['포장', 'Pack', '包装'], ['컵', 'Cup', 'カップ'], ['빈 컵', 'Empty cup', '空のカップ'],
    ['과일', 'Fruit', 'フルーツ'], ['시리얼', 'Cereal', 'シリアル'], ['스낵', 'Snacks', 'スナック'], ['디저트', 'Desserts', 'デザート'], ['깔개', 'Mat', 'マット'], ['배경', 'Scene', '背景'],
    // 제목
    ['몇인분으로 할까요?', 'How many people?', '何人分にする？'], ['쉘을 부어요', 'Pour the shell', 'シェルをかけよう'], ['토핑을 올려요', 'Add toppings', 'トッピングをのせよう'], ['시럽을 뿌려요', 'Drizzle syrup', 'シロップをかけよう'], ['포장해요', 'Pack it up', '包んで完成'],
    // 버튼
    ['취소', 'Cancel', 'やめる'], ['이전', 'Back', '戻る'], ['사이즈 선택 완료', 'Choose this size', 'サイズを決定'], ['쉘 선택 완료', 'Choose this shell', 'シェルを決定'], ['토핑 선택 완료', 'Done with toppings', 'トッピングを決定'], ['시럽 선택 완료', 'Done with syrup', 'シロップを決定'], ['포장하기', 'Pack it up', '包んで完成'],
    ['메뉴 보기', 'View order', '注文を見る'], ['조합 공유하기', 'Share my recipe', 'レシピを共有'], ['나도 만들어보기', 'Make my own', '自分も作ってみる'], ['다른 조합 만들기', 'Make another one', '別のレシピを作る'], ['모두 비우기', 'Clear all', 'すべて消す'],
    ['이미지 저장', 'Save image', '画像を保存'], ['이미지 공유하기', 'Share image', '画像を共有'], ['다시 만들기', 'Try again', 'もう一度作る'], ['X에 공유하기', 'Share on X', 'Xで共有'],
    ['보내기', 'Send', '送信'], ['도움됐어요', 'Helpful', '役に立った'], ['아쉬워요', 'Not really', 'いまいち'], ['한 줄 더 남기기', 'Add a comment', 'ひとこと送る'],
    // 안내
    ['눌러서', 'Tap to swirl', 'タップして'], ['아이스크림 짜기', 'the ice cream', 'アイスをしぼる'], ['이 조합에 잘 어울려요', 'Goes well with this', 'このレシピに合うトッピング'], ['주문서', 'Order', '注文書'], ['합계', 'Total', '合計'],
    ['시럽을 먼저\n골라주세요', 'Pick a syrup\nfirst', '先にシロップを\n選んでね'], ['미안해요\n담을 수 있는건 여기까지!', 'Sorry,\nthe cup is full!', 'ごめんなさい\nこれ以上は入りません！'], ['여기서부터는\n따로 포장할게요', 'The rest goes\nin a side cup', 'ここからは\n別のカップに入れますね'], ['컵 위에 시럽으로\n그림을 그려보세요', 'Draw on the cup\nwith syrup', 'カップの上に\nシロップで絵を描こう'],
    ['컵이 가득 찼어요', 'The cup is full', 'カップがいっぱいです'], ['이미지 만드는 중', 'Making your image', '画像を作成中'], ['이미지를 길게 눌러 저장해주세요', 'Press and hold the image to save it', '画像を長押しして保存してください'], ['이미지를 길게 눌러\n저장해주세요', 'Press and hold\nthe image to save it', '画像を長押しして\n保存してください'],
    ['다운로드했어요', 'Downloaded', 'ダウンロードしました'], ['이미지를\n다운로드했어요', 'Image\ndownloaded', '画像を\nダウンロードしました'], ['공유했어요', 'Shared', '共有しました'], ['완료했어요', 'Done', '完了しました'], ['이미지를 만들지 못했어요', 'We couldn’t make the image', '画像を作成できませんでした'],
    ['링크를\n복사했어요', 'Link\ncopied', 'リンクを\nコピーしました'], ['링크를 복사하지\n못했어요', 'Couldn’t copy\nthe link', 'リンクを\nコピーできませんでした'],
    ['아직 아무도 안 만든 레시피예요', 'No one has made this recipe yet', 'まだ誰も作っていないレシピです'], ['같은 레시피를 만든 사람이 적을수록 높아요', 'The fewer people who made the same recipe, the higher the score', '同じレシピを作った人が少ないほど高くなります'],
    ['메뉴 고르는 데 도움이 됐나요?', 'Did this help you choose?', 'メニュー選びの役に立ちましたか？'], ['좋게 봐주셔서 고마워요', 'Thank you, glad you liked it', 'ありがとうございます！'], ['고마워요, 잘 전달했어요', 'Thanks, your comment was sent', 'ありがとうございます。送信しました'], ['보내지 못했어요. 다시 보내주세요', 'Couldn’t send it. Please try again', '送信できませんでした。もう一度お試しください'], ['알려주시면 바로 수정할게요', 'Tell us and we’ll fix it', '教えていただければすぐ直します'], ['하고 싶은 말이 있으면 적어주세요', 'Anything you’d like to tell us?', 'ご意見があれば教えてください'],
    ['소리 켜기', 'Turn sound on', '音をオンにする'], ['소리 끄기', 'Turn sound off', '音をオフにする'],
    // 조합 이름과 설명
    ['요거트 한 컵', 'Plain Yogurt', 'プレーンヨーグルト'], ['과일 조합', 'Fruit Mix', 'フルーツミックス'], ['상큼한 과일', 'Tangy fruit', '甘酸っぱいフルーツ'], ['달콤한 과일', 'Sweet fruit', '甘いフルーツ'], ['바삭한 식감', 'Crunchy bite', 'サクサク食感'], ['꾸덕함', 'Rich and creamy', '濃厚'], ['진한 초코', 'Deep chocolate', '濃いチョコ'], ['꿀 한 스푼', 'A spoon of honey', 'はちみつひとさじ'], ['부드러운 요거트 그대로', 'Just smooth yogurt', 'なめらかなヨーグルトそのまま'],
    ['내가 만든 아이스크림 레시피 조합은 이거야\n', 'Here’s the frozen yogurt recipe I made\n', '私が作ったアイスのレシピはこれ\n'], ['요거트 아이스크림 ', 'Frozen yogurt ', 'ヨーグルトアイス '], ['아이스크림_레시피', 'FrozenYogurt', 'ヨーグルトアイス'],
    // 첫 화면
    ['요거트 아이스크림 만들기', 'Make Your Own Frozen Yogurt', 'ヨーグルトアイスを作ろう'], ['나만의 아이스크림 레시피를 만들어보세요', 'Create your own frozen yogurt recipe', '自分だけのアイスレシピを作ってみよう'], ['요거트 아이스크림 레시피', 'Frozen Yogurt Recipe', 'ヨーグルトアイスのレシピ'], ['눌러서 주문 시작', 'Tap to start', 'タップしてスタート'], ['비공식 가상 주문 서비스', 'Unofficial. This is not a real order.', '非公式の仮想注文サービス'],
    // 화면 읽기 프로그램용
    ['닫힌 컵 뚜껑', 'Closed lid', '閉じたふた'], ['아이스크림 스티커', 'Ice cream sticker', 'アイスのシール'], ['옆에 둔 컵 뚜껑', 'Lid beside the cup', '横に置いたふた'], ['견본', 'Choices', '見本'], ['결과 평가', 'Rate this', '評価'], ['그림 고치기', 'Edit drawing', '絵を直す'], ['그림 모두 지우기', 'Clear drawing', '絵をすべて消す'], ['깔개 바꾸기', 'Change mat', 'マットを変える'], ['배경 바꾸기', 'Change background', '背景を変える'], ['꾸미고 공유하기', 'Decorate and share', '飾って共有'], ['꾸밀 곳', 'Decorate', '飾る場所'], ['닫기', 'Close', '閉じる'], ['담은 재료', 'Your ingredients', '入れた材料'], ['사이즈, 쉘, 과일, 시리얼', 'Size, shell, fruit, cereal', 'サイズ、シェル、フルーツ、シリアル'], ['스낵, 디저트', 'Snacks, desserts', 'スナック、デザート'], ['아래 내용 보기', 'See more below', '下を見る'], ['아이스크림 한 덩이 짜기', 'Add one swirl of ice cream', 'アイスをひとしぼり'], ['의견', 'Feedback', 'ご意見'], ['의견 닫기', 'Close feedback', 'ご意見を閉じる'], ['이 단계 다시 고르기', 'Start this step over', 'この手順を選び直す'], ['저장할 이미지', 'Image to save', '保存する画像'], ['저장할 조합 이미지', 'Recipe image to save', '保存するレシピ画像'], ['조합 이름 (8자 이내)', 'Recipe name', 'レシピ名'], ['조합 이름 바꾸기', 'Rename recipe', 'レシピ名を変える'], ['조합 추천 결과', 'Your recipe', 'できあがったレシピ'], ['주문 내용', 'Your order', '注文内容'], ['주문 단계', 'Steps', '手順'], ['주문서 닫기', 'Close order', '注文書を閉じる'], ['주문서 접기', 'Fold order', '注文書をたたむ'], ['컵 사이즈', 'Cup size', 'カップサイズ'], ['토핑 분류', 'Topping types', 'トッピングの種類'], ['한 줄 설명 (24자 이내)', 'Short description', 'ひとこと説明'], ['한 줄 설명 바꾸기', 'Edit description', '説明を変える'], ['한 획 되돌리기', 'Undo last stroke', 'ひとつ戻す'], ['지금 단계', 'current step', '今の手順']
  ];
  // 고르는 순서: 주소의 ?lang= → 첫 화면에서 고른 말 → 휴대폰 언어(한국어가 목록에 있거나 한국에 있으면 한국어) → 영어
  var NAMES = ['ko', 'en', 'ja'], lang = '', m = /[?&]lang=(ko|en|ja)\b/.exec(location.search), saved = '';
  try { saved = localStorage.getItem('yj_lang') || ''; } catch (e) {}
  if (m) { lang = m[1]; try { localStorage.setItem('yj_lang', lang); } catch (e) {} }
  else if (NAMES.indexOf(saved) >= 0) lang = saved;
  else {
    var nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'ko']).map(function (x) { return String(x).slice(0, 2).toLowerCase(); }), tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    lang = nav.indexOf('ko') >= 0 ? 'ko' : nav[0] === 'ja' ? 'ja' : nav[0] === 'en' && tz === 'Asia/Seoul' ? 'ko' : nav.filter(function (x) { return x === 'ja' || x === 'en'; })[0] || 'en';
  }
  var K = lang === 'en' ? 1 : 2, D = {}; if (lang !== 'ko') ROWS.forEach(function (r) { D[r[0]] = r[K]; });
  function L(s) { return lang !== 'ko' && Object.prototype.hasOwnProperty.call(D, s) ? D[s] : s; }
  function pick(ko, en, ja) { return lang === 'ko' ? ko : lang === 'en' ? en : ja; }
  // 글자 폭: 한글과 일본어는 한 칸, 영어는 반 칸 남짓
  function wide(t) { t = String(t); if (lang === 'ko' && !/[a-z\u3040-\u30ff]/i.test(t)) return t.length; var n = 0; for (var i = 0; i < t.length; i++) n += t.charCodeAt(i) < 0x2e80 ? 0.56 : 1; return n; }
  window.YJL = {
    lang: lang, L: L, wide: wide, nameMax: pick(8, 24, 14), descMax: pick(24, 48, 28),
    FONT: '"Pretendard Variable", Pretendard, ' + (lang === 'ja' ? '"YJ JP", "Hiragino Sans", "Noto Sans JP", "Yu Gothic UI", ' : '') + 'sans-serif',
    won: function (n) { return lang === 'ko' ? n + '원' : '₩' + n; },
    more: function (n) { return pick('외 ' + n + '개', '+' + n + ' more', 'ほか' + n + '品'); },
    serv: function (n) { return pick(n + '인분', 'For ' + n, n + '人分'); },
    left: function (d, n) { return pick((d > 1 ? '두' : '한') + ' 덩이 더 짜면 ' + n + '인분', (d > 1 ? '2 more swirls' : '1 more swirl') + ' for ' + n + ' people', 'あと' + d + '回しぼると' + n + '人分'); },
    score: function (n) { return pick('창의점수 ' + n + '점', 'Originality ' + n, 'オリジナル度 ' + n + '点'); },
    remove: function (x) { return pick(x + ' 빼기', 'Remove ' + x, x + 'を外す'); },
    cup: function (x) { return pick(x + ' 컵', x + ' cup', x + 'のカップ'); }, coat: function (x) { return pick(x + ' 코팅', x + ' coating', x + 'のコーティング'); }, syrup: function (x) { return pick(x + ' 시럽', x + ' syrup', x + 'のシロップ'); },
    side: function (x) { return pick('미니컵에 따로 담은 토핑: ', 'Side cup: ', '別のカップ：') + x; }, open: function (x) { return pick('주문서 펼치기, 합계 ', 'Open order, total ', '注文書を開く、合計 ') + x; },
    tip: function (x, done) { return done ? pick(x + ' 다시 고르기', 'Change ' + x.toLowerCase(), x + 'を選び直す') : pick('완료하고 ' + x + '으로', 'Finish and go to ' + x.toLowerCase(), '決定して' + x + 'へ'); },
    one: function (a, fruit) { return pick(a + (fruit ? ' 한 컵' : ' 조합'), a + (fruit ? ' Cup' : ' Mix'), a + (fruit ? 'カップ' : 'ミックス')); },
    two: function (a, b) { return pick(a + '·' + b + ' 조합', a + ' & ' + b, a + '×' + b); },
    tweet: function (name, drawn) { return pick((drawn ? '시럽으로 직접 그린 ' : '내가 만든 ') + name, (drawn ? 'I drew this with syrup: ' : 'I made this: ') + name, (drawn ? 'シロップで描いた「' : '私が作った「') + name + '」'); },
    // 템플릿에 적힌 글자와 제목 그림을 지금 언어로 바꾼다
    frag: function (root) {
      if (lang === 'ko') return root;
      var w = document.createTreeWalker(root, 5), n, H = [];
      while ((n = w.nextNode())) {
        if (n.nodeType === 3) { var t = n.nodeValue.trim(); if (t && D[t]) n.nodeValue = n.nodeValue.replace(t, D[t]); continue; }
        ['aria-label', 'alt', 'title'].forEach(function (a) { var v = n.getAttribute(a); if (v && D[v]) n.setAttribute(a, D[v]); });
        if (n.getAttribute('maxlength') === '8') n.setAttribute('maxlength', window.YJL.nameMax); if (n.getAttribute('maxlength') === '24') n.setAttribute('maxlength', window.YJL.descMax);
        if (n.nodeName.toLowerCase() === 'h1' && n.querySelector('svg')) H.push(n);
      }
      H.forEach(function (h) {
        var s = h.querySelector('svg'), t = h.textContent.trim(), g = function (f, k, x) { return '<text x="5" y="35"' + (x || '') + ' fill="' + f + '"' + (k ? ' stroke="' + f + '" stroke-width="' + k + '" stroke-linejoin="round"' : '') + '>' + t.replace(/&/g, '&amp;') + '</text>'; };
        var b = document.createElement('div'); b.innerHTML = '<svg class="yj-tt" viewBox="0 0 350 49" width="350" height="49" aria-hidden="true" style="overflow: visible; display: block;">' + g('#B0306E', 11, ' transform="translate(2,3)"') + g('#B0306E', 11) + g('#FFFFFF', 6) + g('#E5007A', 0) + '</svg>';
        s.parentNode.replaceChild(b.firstChild, s);
      });
      return root;
    }
  };
  document.documentElement.lang = lang;
  if (lang === (navigator.language || '').slice(0, 2).toLowerCase()) document.documentElement.setAttribute('translate', 'no');   // 이미 제 말로 나올 때 브라우저가 또 번역해 어색해지지 않게
  if (lang !== 'ko') document.title = L('요거트 아이스크림 만들기');
})();
