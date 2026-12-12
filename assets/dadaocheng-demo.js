/* A normalized timeline drives the simulated scenery and optional local video. */
'use strict';
const stops = [
  {
    id: 'yongle', kind: 'market', source: 'https://www.travel.taipei/en/attraction/details/1697/',
    image: 'assets/yongle-market.png',
    zh: ['永樂市場', '迪化街一段21號', '從布料市場開始認識大稻埕。先看市場的正面招牌，經過時就能找到這座街區地標。', '市場集中了布料與服裝材料，周邊巷弄也有傳統小吃。', '可收藏市場周邊的米食與傳統麵食，留待下車後探索。', '試著把市場正面與周圍街屋一起收入畫面。', '這裡適合看什麼？', '從布料、服裝材料到街區小吃，可以看見市場和居民生活的連結。'],
    en: ['Yongle Market', '21, Dihua St., Sec. 1', 'Begin with Dadaocheng’s fabric market. Look for the sign on the front of the building.', 'Fabric and clothing materials fill the market; traditional food is found in nearby lanes.', 'Save the nearby traditional noodle and rice snacks for your walk.', 'Frame the market together with the neighboring shophouses.', 'What can I explore here?', 'Look at fabrics, clothing materials and the everyday life around the market.'],
    ja: ['永楽市場', '迪化街一段21号', '布地市場から出発します。建物正面の看板を覚えておきましょう。', '布地や服飾材料が集まり、周辺には昔ながらの飲食店もあります。', '周辺の麺料理や米のおやつを保存して、下車後に探しましょう。', '市場の正面と周りの街屋を一緒に写してみましょう。', '何が見られますか？', '布地や服飾材料、そして市場に集まる人々の日常が見られます。']
  },
  {
    id: 'xiahai', kind: 'temple', source: 'https://www.travel.taipei/zh-tw/attraction/details/69',
    image: 'assets/xiahai-temple.png',
    zh: ['霞海城隍廟', '迪化街一段61號', '接下來留意彎曲屋脊和紅色廟額。這座廟以城隍及月老信仰聞名，是迪化街的重要地標。', '廟宇與沿街商家相鄰，信仰活動融入街區日常。', '可把迪化街沿途的小吃留在收藏，參觀完再安排停留。', '從屋脊與廟額取景，拍攝時請留出參拜動線。', '參觀時要注意什麼？', '保持參拜通道暢通，拍攝前觀察現場告示，也尊重正在祈願的人。'],
    en: ['Xiahai City God Temple', '61, Dihua St., Sec. 1', 'Look for the curved roof and red temple sign. The temple is known for the City God and Yue Lao.', 'The temple stands among local shops and remains part of neighborhood life.', 'Save nearby Dihua Street snacks for a later stop.', 'Frame the roof and temple sign while keeping worship paths clear.', 'How should I visit?', 'Keep worship paths open and follow the signs and photography guidance on site.'],
    ja: ['霞海城隍廟', '迪化街一段61号', '反りのある屋根と赤い扁額に注目。城隍爺と月老で知られる廟です。', '商店と並ぶ廟では、地域の暮らしの中に信仰が息づいています。', '迪化街のおやつを保存し、参拝後の散策に役立てましょう。', '屋根と扁額を撮影し、参拝の通路を空けましょう。', '参観の注意点は？', '通路を空け、現地の案内や撮影ルールを確認してください。']
  },
  {
    id: 'dihua', kind: 'shops', source: 'https://www.travel.taipei/zh-tw/attraction/details/105',
    zh: ['迪化街店屋', '迪化街一段', '把目光移向連續街屋。乾貨、中藥與布料商家，讓這條老街保留了商業生活的層次。', '沿街可觀察不同立面、騎樓和店家招牌。', '看看南北貨、茶和乾貨，選擇想下車探索的內容。', '用連續騎樓和立面線條構圖，拍攝時避開出入口。', '為什麼要看街屋？', '建築立面、騎樓和招牌呈現了街區的商業特色，也連結今日店家的生活。'],
    en: ['Dihua Street shophouses', 'Dihua Street, Section 1', 'Watch the continuous shophouses. Dry goods, herbs and fabrics keep the trading street lively.', 'Notice the facades, covered walkways and shop signs.', 'Look for tea and dry goods to explore after the ride.', 'Use the covered walkways and repeating facades in your composition.', 'Why look at the shophouses?', 'Facades, walkways and signs reveal how commerce and everyday life share this street.'],
    ja: ['迪化街の街屋', '迪化街一段', '連なる街屋に注目。乾物、漢方薬、布地の店が街の商業を支えています。', '建物の正面、騎楼、看板の違いを観察しましょう。', '茶や乾物など、下車後に探したいものを保存しましょう。', '連続する騎楼と建物の線を生かして撮影しましょう。', '街屋の見どころは？', '建物の正面、騎楼、看板から商業と暮らしの関わりを感じられます。']
  },
  {
    id: 'tea', kind: 'tea', source: 'https://www.travel.taipei/zh-tw/attraction/details/2261',
    zh: ['新芳春茶行', '民生西路309號', '接下來認識茶業的故事。新芳春茶行建於1934年，保留住商混合洋樓的樣貌。', '這座歷史建築呈現大稻埕茶商與茶葉貿易的記憶。', '可收藏茶文化景點，安排下車後的慢遊行程。', '觀察洋樓窗格與招牌；室內拍攝依館方現場規定。', '這棟建築有什麼特色？', '建築融合中西特色，曾結合居住與商業用途，現作茶文化展示空間。'],
    en: ['Sin Hong Choon Tea Museum', '309, Minsheng W. Road', 'Meet the story of tea. Built in 1934, this building combined a home with a tea business.', 'The historic building recalls Dadaocheng’s tea merchants and trade.', 'Save this tea-culture stop for a slower visit after the ride.', 'Look at the windows and signs; follow the museum’s indoor photography rules.', 'What makes this building special?', 'It combines Chinese and Western influences and once housed both a family and its business.'],
    ja: ['新芳春茶行', '民生西路309号', '茶業の歴史へ。1934年に建てられ、住居と商業を兼ねた洋館です。', '大稲埕の茶商と茶貿易の記憶を伝える歴史建築です。', '茶文化のスポットを保存して、下車後ゆっくり訪れましょう。', '窓や看板を観察し、館内では現地の撮影ルールに従いましょう。', '建物の特徴は？', '中西の様式を融合し、家族の暮らしと商いを一つの建物に収めていました。']
  },
  {
    id: 'cisheng', kind: 'temple', source: 'https://www.travel.taipei/zh-tw/attraction/details/418',
    zh: ['大稻埕慈聖宮', '保安街49巷17號', '這一段帶你認識慈聖宮與廟埕。廟內供奉媽祖，廟前小吃也連結在地人的日常。', '慈聖宮又稱大稻埕媽祖宮，現址於1914年重建完成。', '收藏保安街49巷的廟前小吃區，下車後再慢慢選擇。', '留意廟埕、樹蔭與攤位的層次，拍攝前尊重店家意願。', '慈聖宮供奉哪位神明？', '主要供奉媽祖，也稱天上聖母，與早年的航海與商業生活有關。'],
    en: ['Dadaocheng Cisheng Temple', '17, Lane 49, Bao’an Street', 'Meet Cisheng Temple and its plaza. Mazu worship and food stalls connect this place to local life.', 'Also called Dadaocheng’s Mazu Temple, it was rebuilt at its present site in 1914.', 'Save the food-stall area on Lane 49 for a later visit.', 'Notice the plaza, shade and stalls. Ask before photographing vendors.', 'Who is worshipped here?', 'The temple is dedicated to Mazu, a guardian associated with seafaring.'],
    ja: ['大稲埕慈聖宮', '保安街49巷17号', '慈聖宮と廟前の広場へ。媽祖信仰と屋台が地域の暮らしにつながっています。', '大稲埕媽祖宮とも呼ばれ、現在地では1914年に再建されました。', '保安街49巷の屋台街を保存し、下車後に訪れましょう。', '広場、木陰、屋台の重なりを観察し、撮影は店の方に配慮しましょう。', '誰を祀っていますか？', '航海の守護神として知られる媽祖を主に祀っています。']
  },
  {
    id: 'wharf', kind: 'river', source: 'https://www.travel.taipei/zh-tw/attraction/details/1',
    zh: ['大稻埕碼頭', '淡水河畔・大稻埕碼頭', '最後抵達河岸。從街屋轉向開闊的淡水河景，把這趟旅程停在大稻埕碼頭。', '碼頭與河濱空間提供散步與觀景的停留點，附近也有貨櫃市集。', '可以收藏碼頭周邊的餐飲區，下車後依現場店家營業情況選擇。', '以河岸和天空留白構圖；夕陽拍攝仍須配合當日天候。', '下車後可以怎麼走？', '可沿河濱散步、觀看河景，或回到街區探索剛才收藏的景點。'],
    en: ['Dadaocheng Wharf', 'Tamsui River waterfront', 'The final stop opens onto the river. Leave the shophouses behind and enjoy the waterfront.', 'The wharf and riverside offer places to walk and enjoy the view, with a nearby container market.', 'Save the waterfront food area and check the stalls when you arrive.', 'Frame the river and sky; sunset conditions depend on the weather.', 'What can I do after arrival?', 'Walk beside the river or return to the neighborhood to visit your saved places.'],
    ja: ['大稲埕埠頭', '淡水河沿い', '最後は河岸へ。街屋から開けた川の風景へと視線を移しましょう。', '河岸で散策や眺望を楽しめ、近くにはコンテナ市場もあります。', '河岸の飲食エリアを保存し、現地の営業状況を確認しましょう。', '川と空の余白を生かしましょう。夕日は当日の天候によります。', '到着後は何ができますか？', '河岸を歩いたり、保存した場所を探して街区へ戻ったりできます。']
  }
];

const labels = {
  zh: {
    back:'← 回到車廂',title:'大稻埕・車窗旅程',route:'大稻埕主題旅程',saved:'我的收藏',previous:'上一段',next:'下一段',import:'匯入實拍影片',simulation:'返回模擬街景',
    dial:'模擬旋鈕',progress:'轉動旋鈕，探索每一段街景',controls:'滑桿與旋鈕連動。方向鍵微調，Home／End 跳至起點／終點。',destination:'本趟終點',
    autoVoice:'自動播放每段介紹',info:'資訊',food:'美食',photo:'拍照',questions:'景點問答',source:'景點資料・臺北旅遊網 ↗',close:'關閉',clear:'清除收藏',
    local:'收藏保存在本機，可在這裡回到喜歡的段落。',arrived:'本趟旅程已抵達終點',again:'再搭一次',
    play:'自動展示',pause:'暫停',speak:'播放介紹',stop:'停止語音',save:'收藏這一站',isSaved:'已收藏',empty:'還沒有收藏。沿途按下「收藏這一站」即可留下景點。',visit:'回到這一段',
    simulated:'模擬街景・非營運路線',video:'已匯入實拍',intro:'即將經過・先聽介紹',passing:'正在經過・看看窗外',after:'已經過・可回看',end:'已抵達終點',nextStop:'接下來',lastStop:'下一段抵達終點',remaining:'展示剩餘',
    note:'六段景點為主題展示順序，非觀光巴士營運路線；畫面為模擬街景，段落時間待實拍影片校正。',
    videoNote:'影片由本機匯入，六段暫按影片長度等分；景點與秒數需依拍攝內容校正，重新整理後需重新匯入。',
    savedMessage:'已加入這台裝置的收藏。',memoryOnly:'本次頁面已收藏，瀏覽器未允許長期儲存。',voiceError:'語音無法播放，請確認這台電腦的語音設定。',noVoice:'此瀏覽器未提供語音合成。',fileError:'影片無法讀取，已返回模擬街景。',loaded:'實拍影片已匯入，可用旋鈕控制進度。',storageCleared:'收藏已清除。',manual:'手動控制',playing:'正在播放介紹',look:'先了解介紹，再留意窗外建築。'
  },
  en: {
    back:'← Back to the bus',title:'Dadaocheng window journey',route:'Explore Dadaocheng',saved:'Saved places',previous:'Previous',next:'Next',import:'Import footage',simulation:'Simulated scenery',
    dial:'Demo dial',progress:'Turn the dial to explore each scene',controls:'Dial and slider stay in sync. Arrow keys adjust; Home / End move to the beginning / end.',destination:'Destination',
    autoVoice:'Narrate each stop automatically',info:'Info',food:'Food',photo:'Photo',questions:'Questions',source:'Place information · Taipei Travel ↗',close:'Close',clear:'Clear saved places',
    local:'Saved on this device. Revisit a scene from here.',arrived:'You have reached the destination',again:'Ride again',
    play:'Auto demo',pause:'Pause',speak:'Play guide',stop:'Stop audio',save:'Save this stop',isSaved:'Saved',empty:'No saved places yet. Save a stop along the way.',visit:'Visit this scene',
    simulated:'Simulated scenery',video:'Local footage',intro:'Coming up · Listen first',passing:'Passing now · Look outside',after:'Passed · Read again',end:'Destination reached',nextStop:'Coming next',lastStop:'Final approach',remaining:'Demo remaining',
    note:'Six themed scenes, not an operating bus route. Scenery is simulated; timings will be aligned with the recorded footage.',
    videoNote:'Local video uses six equal demo segments. Match the stops and timings to your footage later. Reimport after refreshing.',
    savedMessage:'Saved on this device.',memoryOnly:'Saved for this page only; browser storage is unavailable.',voiceError:'Audio is unavailable. Check this computer’s speech settings.',noVoice:'Speech synthesis is unavailable.',fileError:'Cannot read this video. Returned to simulated scenery.',loaded:'Video imported. Turn the dial to seek.',storageCleared:'Saved places cleared.',manual:'Manual control',playing:'Playing introduction',look:'Learn first, then look for the buildings outside.'
  },
  ja: {
    back:'← 車内に戻る',title:'大稲埕・車窓の旅',route:'大稲埕テーマの旅',saved:'保存した場所',previous:'前の場面',next:'次の場面',import:'実写を読み込む',simulation:'模擬風景に戻る',
    dial:'模擬ダイヤル',progress:'ダイヤルを回して街の風景を探す',controls:'ダイヤルとスライダーは連動します。矢印キーで調整、Home／Endで最初／最後へ。',destination:'終点',
    autoVoice:'各場面を自動で音声案内',info:'情報',food:'グルメ',photo:'撮影',questions:'名所の質問',source:'名所の情報・台北観光サイト ↗',close:'閉じる',clear:'保存を消去',
    local:'この端末に保存します。ここから場面を振り返れます。',arrived:'終点に到着しました',again:'もう一度乗る',
    play:'自動デモ',pause:'一時停止',speak:'紹介を再生',stop:'音声を停止',save:'この場所を保存',isSaved:'保存済み',empty:'まだ保存した場所はありません。',visit:'この場面を見る',
    simulated:'模擬の街並み',video:'実写映像',intro:'まもなく通過・先に聞く',passing:'通過中・車窓を見る',after:'通過済み・振り返る',end:'終点に到着',nextStop:'次の場所',lastStop:'まもなく終点',remaining:'デモの残り',
    note:'6つのテーマ場面によるデモです。実際のバス路線ではありません。映像の秒数は撮影後に調整します。',
    videoNote:'端末の映像を6等分しています。名所と秒数は撮影内容に合わせて調整してください。再読み込み後は再選択が必要です。',
    savedMessage:'この端末に保存しました。',memoryOnly:'今回はページ内のみ保存します。',voiceError:'音声を再生できません。端末の音声設定をご確認ください。',noVoice:'音声合成に対応していません。',fileError:'動画を読み込めないため模擬風景に戻りました。',loaded:'映像を読み込みました。ダイヤルで操作できます。',storageCleared:'保存を消去しました。',manual:'手動操作',playing:'紹介を再生中',look:'紹介を聞いてから、窓の外の建物に注目しましょう。'
  }
};

Object.assign(labels.zh, {
  phone:'手機推播預覽', sendPhone:'示範推播目前內容', phoneNote:'本機模擬通知畫面，尚未連線到實體手機。',
  notifications:'旅程通知', phoneEmpty:'還沒有通知。選擇資訊、美食或拍照，再按「示範推播目前內容」。',
  phoneSent:'已加入手機通知預覽（本機模擬）。', phoneImage:'景點圖片', phoneIllustration:'類型示意圖'
});
Object.assign(labels.en, {
  phone:'Phone preview', sendPhone:'Demo notification', phoneNote:'Local notification preview. No physical phone is connected.',
  notifications:'Trip notifications', phoneEmpty:'Choose Info, Food or Photo, then send a demo notification.',
  phoneSent:'Added to the local phone notification preview.', phoneImage:'Place image', phoneIllustration:'Category illustration'
});
Object.assign(labels.ja, {
  phone:'スマホ通知プレビュー', sendPhone:'通知をデモ表示', phoneNote:'端末内の模擬通知です。実際のスマートフォンには接続していません。',
  notifications:'旅の通知', phoneEmpty:'情報・グルメ・撮影を選んで、通知をデモ表示してください。',
  phoneSent:'端末内の通知プレビューに追加しました。', phoneImage:'名所の画像', phoneIllustration:'カテゴリのイメージ'
});

const $ = id => document.getElementById(id);
let language = new URLSearchParams(location.search).get('lang') || 'zh';
if (!labels[language]) language = 'zh';
let progress = 0, activeIndex = -1, topic = 'info', playing = false;
let raf = 0, lastFrame = 0, speechVersion = 0, speechActive = false;
let videoUrl = '', videoReady = false, saved = [], dragging = false;
let notifications = [];
const visited = new Set();
let pairedSession = null;
let connectionTimer = 0;
let sending = false;
let sendAgain = false;
const notificationKey = 'clearcue-dadaocheng-notifications-v1';
const video = $('route-video');
const storageKey = 'clearcue-dadaocheng-saved-v1';
const t = () => labels[language];
try {
  const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(value)) saved = stops.filter(stop => value.includes(stop.id)).map(stop => stop.id);
} catch {}
try {
  const value = JSON.parse(localStorage.getItem(notificationKey) || '[]');
  if (Array.isArray(value)) {
    notifications = value.filter(item => item && stops.some(stop => stop.id === item.id) && ['info','food','photo'].includes(item.topic)).slice(0, 30);
  }
} catch {}
const clamp = value => Math.max(0, Math.min(1, value));
const DEMO_DURATION = 360;
const duration = () => videoReady ? video.duration : DEMO_DURATION;
const timeText = value => Math.floor(value / 60).toString().padStart(2, '0') + ':' + Math.floor(value % 60).toString().padStart(2, '0');

function sceneBuilding(stop, index) {
  const x = index * 1200;
  let art = '';
  if (stop.image) {
    art = '<image href="' + stop.image + '" x="320" y="150" width="570" height="350" preserveAspectRatio="xMidYMax meet"/>';
  } else if (stop.kind === 'river') {
    art = '<rect x="0" y="310" width="1200" height="192" fill="url(#river)"/><path d="M0 360H1200M0 390H1200M0 440H1200" stroke="#b4d4af" stroke-dasharray="65 25" opacity=".35"/><path d="M450 380h240l-38 50H490Z" fill="#132e21"/><path d="M565 265v115h90Z" fill="#cbe5ba"/><rect x="875" y="375" width="220" height="125" fill="#34553c"/><path d="M885 390H1080M885 410H1080M885 430H1080" stroke="#729675"/>';
  } else if (stop.kind === 'temple') {
    art = '<path d="M285 245Q600 340 915 245L865 335H335Z" fill="#809647"/><rect x="350" y="335" width="500" height="165" fill="#4a3e28"/><rect x="470" y="370" width="260" height="130" fill="#101b12"/><path d="M300 235q-35-15-45-60M900 235q35-15 45-60" fill="none" stroke="#b5c884" stroke-width="10"/><rect x="500" y="322" width="200" height="44" fill="#294b31"/>';
  } else {
    const sign = stop.kind === 'tea' ? '新芳春茶行' : '迪化街';
    for (let j = 0; j < 5; j++) {
      const bx = 55 + j * 225;
      art += '<g transform="translate(' + bx + ' 0)"><rect y="225" width="210" height="277" fill="' + (j % 2 ? '#d6b398' : '#c1b8a5') + '"/><path d="M0 225l105-65 105 65" fill="#aa8872"/><rect x="20" y="252" width="45" height="66" rx="18" fill="#4b6470"/><rect x="83" y="252" width="45" height="66" rx="18" fill="#4b6470"/><rect x="146" y="252" width="45" height="66" rx="18" fill="#4b6470"/><rect x="10" y="335" width="190" height="36" fill="#183c28"/><text x="105" y="360" fill="#e5efd7" font-size="20" text-anchor="middle">' + sign + '</text><rect x="18" y="390" width="173" height="112" fill="#364b52"/><rect x="32" y="410" width="30" height="92" fill="#37583c"/><rect x="149" y="410" width="30" height="92" fill="#37583c"/></g>';
    }
  }
  return '<g transform="translate(' + x + ' 0)">' + art + '</g>';
}
$('street-scenes').innerHTML = stops.map(sceneBuilding).join('');
for (let i = 0; i < 12; i++) {
  $('far-buildings').insertAdjacentHTML('beforeend', '<rect x="' + i * 110 + '" y="' + (245 + i % 3 * 22) + '" width="95" height="260" fill="#9cb4c1" opacity=".65"/>');
}
for (let i = 0; i < 7; i++) {
  $('street-lamps').insertAdjacentHTML('beforeend', '<path d="M' + (i * 235 + 30) + ' 500v-160h30v7h-24v153Z"/>');
}

function stopSpeech() {
  speechVersion++;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  speechActive = false;
  $('voice').textContent = t().speak;
  $('voice').setAttribute('aria-pressed', 'false');
  $('voice-status').textContent = '';
}

function speak() {
  if (!('speechSynthesis' in window)) {
    $('voice-status').textContent = t().noVoice;
    return;
  }
  stopSpeech();
  const version = speechVersion;
  const stop = stops[Math.min(5, Math.floor(progress * 6))];
  const text = stop[language];
  const utterance = new SpeechSynthesisUtterance(text[0] + '。' + text[2]);
  utterance.lang = { zh:'zh-TW', en:'en-US', ja:'ja-JP' }[language];
  utterance.rate = .95;
  utterance.onend = () => { if (version === speechVersion) stopSpeech(); };
  utterance.onerror = event => {
    if (version === speechVersion && !['canceled', 'interrupted'].includes(event.error)) {
      stopSpeech();
      $('voice-status').textContent = t().voiceError;
    }
  };
  speechActive = true;
  $('voice').textContent = t().stop;
  $('voice').setAttribute('aria-pressed', 'true');
  $('voice-status').textContent = t().playing;
  speechSynthesis.speak(utterance);
}

function renderTopic() {
  const stop = stops[activeIndex];
  const data = stop[language];
  $('topic-copy').textContent = data[{ info:3, food:4, photo:5 }[topic]];
  $('send-phone').textContent = t().sendPhone + ' · ' + t()[topic];
  $('topic-panel').setAttribute('aria-labelledby', 'tab-' + topic);
  document.querySelectorAll('[data-topic]').forEach(button => {
    const selected = button.dataset.topic === topic;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
}

function renderStop() {
  const stop = stops[activeIndex], data = stop[language];
  visited.add(stop.id);
  $('scene-title').textContent = data[0];
  $('scene-marker').textContent = data[0];
  $('scene-note').textContent = data[1];
  $('intro-name').textContent = data[0];
  $('intro-copy').textContent = data[2];
  $('save').textContent = saved.includes(stop.id) ? t().isSaved : t().save;
  $('save').disabled = saved.includes(stop.id);
  $('source').href = stop.source;
  $('questions').replaceChildren();
  const question = document.createElement('details');
  const heading = document.createElement('summary');
  const answer = document.createElement('p');
  heading.textContent = data[6];
  answer.textContent = data[7];
  question.append(heading, answer);
  $('questions').append(question);
  document.querySelectorAll('[data-stop]').forEach(button => {
    button.setAttribute('aria-current', String(Number(button.dataset.stop) === activeIndex));
  });
  renderTopic();
}

function render() {
  const index = Math.min(5, Math.floor(progress * 6));
  if (index !== activeIndex) {
    stopSpeech();
    activeIndex = index;
    renderStop();
    if ($('auto-voice').checked && playing) speak();
  }
  const local = progress >= 1 ? 1 : progress * 6 - index;
  const phase = progress >= 1 ? 'end' : local < .33 ? 'intro' : local < .8 ? 'passing' : 'after';
  $('phase').textContent = t()[phase];
  $('intro-phase').textContent = t()[phase];
  $('arrived').hidden = progress < 1;
  const currentTime = progress * duration();
  $('clock').textContent = timeText(currentTime) + ' / ' + timeText(duration());
  $('percentage').textContent = Math.round(progress * 100) + '%';
  $('progress').value = String(Math.round(progress * 1023));
  $('dial').setAttribute('aria-valuenow', String(Math.round(progress * 1023)));
  $('dial').setAttribute('aria-valuetext', Math.round(progress * 100) + '% · ' + stops[index][language][0]);
  $('dial').firstElementChild.style.transform = 'rotate(' + (-135 + progress * 270) + 'deg)';
  $('meter-fill').style.width = progress * 100 + '%';
  $('remaining').textContent = t().remaining + ' ' + timeText((1 - progress) * duration());
  $('next-stop').textContent = index < 5 ? t().nextStop + ' · ' + stops[index + 1][language][0] : t().lastStop;
  if (progress >= 1) $('next-stop').textContent = t().end;
  $('previous').disabled = index === 0 && local === 0;
  $('next').disabled = index === 5;
  // Introduce the landmark before it enters from the right side of the window.
  const crossing = clamp((local - .33) / .47);
  const sceneOffset = 900 - crossing * 1200;
  $('street-scenes').setAttribute('transform', 'translate(' + (-index * 1200 + sceneOffset) + ' 0)');
  $('street-lamps').setAttribute('transform', 'translate(' + (-progress * 235 * 12 % 235) + ' 0)');
  $('sun').setAttribute('cy', String(205 + progress * 100));
  renderMap();
}

function pause() {
  playing = false;
  cancelAnimationFrame(raf);
  video.pause();
  $('play').textContent = t().play;
  $('play').setAttribute('aria-pressed', 'false');
}

function seek(value, manual = true) {
  const normalized = Number(value);
  if (!Number.isFinite(normalized)) return;
  if (manual) {
    pause();
    stopSpeech();
  }
  progress = clamp(normalized);
  if (videoReady) {
    const target = progress * video.duration;
    if (Math.abs(video.currentTime - target) > .02) video.currentTime = target;
  }
  render();
}

function frame(now) {
  if (!playing) return;
  const dt = Math.min(.1, (now - lastFrame) / 1000);
  lastFrame = now;
  progress = videoReady ? clamp(video.currentTime / video.duration) : clamp(progress + dt / DEMO_DURATION);
  render();
  if (progress >= 1) { pause(); stopSpeech(); return; }
  raf = requestAnimationFrame(frame);
}

function play() {
  if (playing) { pause(); return; }
  if (progress >= 1) seek(0);
  playing = true;
  $('play').textContent = t().pause;
  $('play').setAttribute('aria-pressed', 'true');
  if ($('auto-voice').checked) speak();
  lastFrame = performance.now();
  raf = requestAnimationFrame(frame);
  if (videoReady) video.play().catch(() => { pause(); $('notice').textContent = t().fileError; });
}

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); return true; }
  catch { return false; }
}

function renderSaved() {
  $('saved-count').textContent = String(saved.length);
  $('saved-list').replaceChildren();
  if (!saved.length) {
    const empty = document.createElement('p');
    empty.textContent = t().empty;
    $('saved-list').append(empty);
  }
  for (const stop of stops.filter(stop => saved.includes(stop.id))) {
    const item = document.createElement('div');
    item.className = 'saved-item';
    const text = document.createElement('div');
    const name = document.createElement('strong');
    const address = document.createElement('p');
    name.textContent = stop[language][0];
    address.textContent = stop[language][1];
    text.append(name, address);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = t().visit;
    button.addEventListener('click', () => {
      seek(stops.indexOf(stop) / 6);
      $('saved-dialog').close();
    });
    item.append(text, button);
    $('saved-list').append(item);
  }
  $('clear-saved').disabled = saved.length === 0;
}

function renderPhone() {
  $('phone-count').textContent = String(notifications.length);
  $('phone-list').replaceChildren();
  if (!notifications.length) {
    const empty = document.createElement('p');
    empty.textContent = t().phoneEmpty;
    $('phone-list').append(empty);
  }
  for (const notification of notifications) {
    const stop = stops.find(item => item.id === notification.id);
    const card = document.createElement('article');
    card.className = 'phone-notification';
    const category = document.createElement('small');
    category.textContent = 'ClearCue · ' + t()[notification.topic];
    const heading = document.createElement('h3');
    heading.textContent = stop[language][0];
    const content = document.createElement('p');
    content.textContent = stop[language][{info:3, food:4, photo:5}[notification.topic]];
    const address = document.createElement('small');
    address.textContent = stop[language][1];
    card.append(category, heading);
    if (notification.topic === 'photo') {
      const figure = document.createElement('figure');
      const image = document.createElement('img');
      image.src = stop.image || 'assets/classmate-ui/photo.png';
      image.alt = stop[language][0];
      if (!stop.image) image.className = 'category-image';
      const caption = document.createElement('figcaption');
      caption.textContent = stop.image ? t().phoneImage : t().phoneIllustration;
      figure.append(image, caption);
      card.append(figure);
    }
    const revisit = document.createElement('button');
    revisit.type = 'button';
    revisit.textContent = t().visit;
    revisit.addEventListener('click', () => {
      seek(stops.indexOf(stop) / 6);
      $('phone-dialog').close();
    });
    card.append(content, address, revisit);
    $('phone-list').append(card);
  }
}

function translate() {
  stopSpeech();
  document.documentElement.lang = {zh:'zh-Hant', en:'en', ja:'ja'}[language];
  $('language').value = language;
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t()[node.dataset.i18n]; });
  $('dial').setAttribute('aria-label', t().dial);
  $('destination-name').textContent = stops[5][language][0];
  $('mode-label').textContent = videoReady ? t().video : t().simulated;
  $('route-note').textContent = videoReady ? t().videoNote : t().note;
  $('play').textContent = playing ? t().pause : t().play;
  $('stop-buttons').replaceChildren();
  stops.forEach((stop, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.stop = String(index);
    const clock = document.createElement('small');
    clock.textContent = timeText(index / 6 * duration());
    button.append(document.createTextNode(stop[language][0]), clock);
    button.addEventListener('click', () => seek(index / 6));
    $('stop-buttons').append(button);
  });
  activeIndex = Math.min(5, Math.floor(progress * 6));
  renderStop();
  renderSaved();
  renderPhone();
  renderReview();
  if (pairedSession) updatePairText();
  render();
}

function resetVideo() {
  pause();
  stopSpeech();
  videoReady = false;
  video.hidden = true;
  $('scenery').toggleAttribute('hidden', false);
  video.removeAttribute('src');
  video.load();
  if (videoUrl) URL.revokeObjectURL(videoUrl);
  videoUrl = '';
  $('simulation').hidden = true;
  $('video-file').value = '';
  progress = 0;
  translate();
}

$('video-file').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  resetVideo();
  videoUrl = URL.createObjectURL(file);
  video.src = videoUrl;
  video.load();
});
video.addEventListener('loadedmetadata', () => {
  if (!Number.isFinite(video.duration) || video.duration <= 0) {
    resetVideo();
    $('notice').textContent = t().fileError;
    return;
  }
  videoReady = true;
  video.hidden = false;
  $('scenery').toggleAttribute('hidden', true);
  $('simulation').hidden = false;
  translate();
  $('notice').textContent = t().loaded;
});
video.addEventListener('error', () => {
  if (!videoUrl) return;
  resetVideo();
  $('notice').textContent = t().fileError;
});
video.addEventListener('ended', () => { progress = 1; pause(); stopSpeech(); render(); });
video.addEventListener('seeked', () => { if (videoReady && !playing) render(); });
$('simulation').addEventListener('click', () => { resetVideo(); $('notice').textContent = ''; });
$('play').addEventListener('click', play);
$('progress').addEventListener('input', event => seek(Number(event.target.value) / 1023));
$('previous').addEventListener('click', () => seek(Math.max(0, activeIndex - 1) / 6));
$('next').addEventListener('click', () => seek(Math.min(5, activeIndex + 1) / 6));
$('again').addEventListener('click', () => seek(0));
$('voice').addEventListener('click', () => speechActive ? stopSpeech() : speak());
$('auto-voice').addEventListener('change', event => {
  if (event.target.checked && playing) speak();
  else if (!event.target.checked) stopSpeech();
});
$('save').addEventListener('click', () => {
  const stop = stops[activeIndex];
  if (!saved.includes(stop.id)) saved.push(stop.id);
  $('notice').textContent = persist() ? t().savedMessage : t().memoryOnly;
  renderStop();
  renderSaved();
});
$('clear-saved').addEventListener('click', () => {
  saved = [];
  persist();
  renderSaved();
  renderStop();
  $('notice').textContent = t().storageCleared;
});
$('open-saved').addEventListener('click', () => { pause(); renderSaved(); $('saved-dialog').showModal(); });
$('open-phone').addEventListener('click', () => {
  pause();
  stopSpeech();
  renderPhone();
  $('phone-dialog').showModal();
});
$('send-phone').addEventListener('click', () => {
  const stop = stops[activeIndex];
  notifications = [{id:stop.id, topic}, ...notifications.filter(item => item.id !== stop.id || item.topic !== topic)].slice(0, 30);
  try { localStorage.setItem(notificationKey, JSON.stringify(notifications)); } catch {}
  renderPhone();
  $('notice').textContent = t().phoneSent;
});
$('language').addEventListener('change', event => {
  language = event.target.value;
  translate();
  if (window.parent !== window) {
    window.parent.postMessage({type:'clearcue-route-language', language}, '*');
  }
});
$('back').addEventListener('click', () => {
  pause();
  stopSpeech();
  if (window.parent !== window) window.parent.postMessage({type:'clearcue-route-exit'}, '*');
  else location.href = 'index.html';
});
document.querySelectorAll('[data-topic]').forEach(button => {
  button.addEventListener('click', () => { topic = button.dataset.topic; renderTopic(); });
  button.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const topics = ['info', 'food', 'photo'];
    topic = topics[(topics.indexOf(topic) + (event.key === 'ArrowRight' ? 1 : 2)) % 3];
    renderTopic();
    $('tab-' + topic).focus();
  });
});

function dialPointer(event) {
  const bounds = $('dial').getBoundingClientRect();
  const x = event.clientX - bounds.left - bounds.width / 2;
  const y = event.clientY - bounds.top - bounds.height / 2;
  if (Math.hypot(x, y) < 8) return;
  let angle = Math.atan2(y, x) * 180 / Math.PI + 90;
  if (angle > 180) angle -= 360;
  seek((Math.max(-135, Math.min(135, angle)) + 135) / 270);
}
$('dial').addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  event.preventDefault();
  dragging = true;
  $('dial').focus();
  $('dial').setPointerCapture(event.pointerId);
  dialPointer(event);
});
$('dial').addEventListener('pointermove', event => { if (dragging) dialPointer(event); });
for (const type of ['pointerup','pointercancel','lostpointercapture']) $('dial').addEventListener(type, () => { dragging = false; });
$('dial').addEventListener('keydown', event => {
  const steps = {ArrowLeft:-1, ArrowDown:-1, ArrowRight:1, ArrowUp:1};
  if (event.key in steps) {
    event.preventDefault();
    seek(progress + steps[event.key] * (event.shiftKey ? .05 : .005));
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    seek(event.key === 'Home' ? 0 : 1);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
    $('back').click();
    return;
  }
  if (event.code === 'Space' && event.target === document.body) {
    event.preventDefault();
    play();
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); stopSpeech(); } });
window.addEventListener('pagehide', () => {
  pause();
  stopSpeech();
  if (videoUrl) URL.revokeObjectURL(videoUrl);
  clearInterval(connectionTimer);
});
window.addEventListener('message', event => {
  if (event.source !== window.parent) return;
  if (event.data?.type === 'clearcue-route-pause') { pause(); stopSpeech(); }
  if (event.data?.type === 'clearcue-route-progress') {
    window.setDadaochengProgress(event.data.value, event.data.maximum);
  }
});
// A later USB/serial adapter can pass ADC values through this single entry point.
window.setDadaochengProgress = (value, maximum = 1023) => {
  const number = Number(value), max = Number(maximum);
  if (!Number.isFinite(number) || !Number.isFinite(max) || max <= 0) return false;
  seek(number / max);
  return true;
};
Object.assign(labels.zh, {
  map:'旅程示意圖',mapNote:'依展示順序排列，點景點跳轉。',review:'旅程回顧',pair:'配對手機',
  explored:'本趟已查看',places:'個景點',reviewSaved:'已收藏',reviewSent:'已加入手機通知',
  serverNeeded:'請雙擊「啟動展示.cmd」，並從 http://localhost:4173 開啟車窗，才能配對手機。',
  pairingCode:'配對碼',waitingPhone:'等待手機加入；手機與展示電腦需在同一網路。',phoneConnected:'手機已連線，保持手機頁面開啟即可接收。',
  phoneOffline:'手機尚未連線；通知會保留，加入後可接收。',sentPhone:'已送至旅程接收頁。',pairError:'無法建立配對，請確認展示服務仍在執行。',
  phone:'手機接收與預覽',sendPhone:'傳送目前內容',phoneNote:'未配對時為本機預覽；配對後可在手機頁面接收。'
});
Object.assign(labels.en, {
  map:'Journey diagram',mapNote:'Demo sequence. Select a stop to seek.',review:'Trip recap',pair:'Pair a phone',
  explored:'Places explored',places:'',reviewSaved:'Saved',reviewSent:'In phone notifications',
  serverNeeded:'Run the demo launcher and open http://localhost:4173 to pair a phone.',
  pairingCode:'Pairing code',waitingPhone:'Waiting for a phone on the same network.',phoneConnected:'Phone connected. Keep its receiver page open.',
  phoneOffline:'Phone not connected. Notifications will wait for it.',sentPhone:'Sent to the trip receiver.',pairError:'Cannot pair. Check that the demo server is running.',
  phone:'Phone and preview',sendPhone:'Send this content',phoneNote:'Local preview until paired. A paired phone can receive content in its open page.'
});
Object.assign(labels.ja, {
  map:'旅程の模式図',mapNote:'デモの順序です。名所を選ぶと移動します。',review:'旅の振り返り',pair:'スマホを接続',
  explored:'見た名所',places:'件',reviewSaved:'保存済み',reviewSent:'スマホ通知に追加',
  serverNeeded:'展示の起動ファイルを実行し、http://localhost:4173 から開いてください。',
  pairingCode:'接続コード',waitingPhone:'同じネットワークのスマホを待っています。',phoneConnected:'接続しました。スマホの受信ページを開いたままにしてください。',
  phoneOffline:'未接続です。通知は接続後に受信できます。',sentPhone:'旅の受信ページに送りました。',pairError:'接続できません。展示サーバーをご確認ください。',
  phone:'スマホ受信とプレビュー',sendPhone:'この内容を送る',phoneNote:'未接続時は端末内のプレビューです。接続後はスマホの受信ページに届きます。'
});

const mapPoints = [[40,42],[150,42],[260,42],[260,132],[150,132],[40,132]];
function renderMap() {
  const map = $('route-map');
  const ns = 'http://www.w3.org/2000/svg';
  if (map.dataset.language !== language) {
  map.dataset.language = language;
  map.replaceChildren();
  const line = document.createElementNS(ns,'polyline');
  line.setAttribute('points',mapPoints.map(point=>point.join(',')).join(' '));
  line.setAttribute('fill','none');
  line.setAttribute('stroke','#698c70');
  line.setAttribute('stroke-width','3');
  map.append(line);
  stops.forEach((stop,index)=>{
    const group = document.createElementNS(ns,'g');
    group.setAttribute('role','button');
    group.setAttribute('data-map-stop',String(index));
    group.setAttribute('tabindex','0');
    group.setAttribute('aria-label',stop[language][0]);
    group.setAttribute('aria-current',String(index===activeIndex));
    const circle = document.createElementNS(ns,'circle');
    circle.setAttribute('cx',mapPoints[index][0]);
    circle.setAttribute('cy',mapPoints[index][1]);
    circle.setAttribute('r','10');
    circle.setAttribute('fill',visited.has(stop.id)?'#557b49':'#16321e');
    circle.setAttribute('stroke','#b6ff00');
    const text = document.createElementNS(ns,'text');
    text.setAttribute('x',mapPoints[index][0]);
    text.setAttribute('y',mapPoints[index][1]+28);
    text.setAttribute('text-anchor','middle');
    text.setAttribute('fill','#eaf6ea');
    text.setAttribute('font-size','10');
    text.textContent=stop[language][0];
    group.append(circle,text);
    group.addEventListener('click',()=>seek(index/6));
    group.addEventListener('keydown',event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();seek(index/6);}
    });
    map.append(group);
  });
  }
  for (const [index,stop] of stops.entries()) {
    const group = map.querySelector('[data-map-stop="' + index + '"]');
    group.setAttribute('aria-current',String(index===activeIndex));
    group.querySelector('circle').setAttribute('fill',visited.has(stop.id)?'#557b49':'#16321e');
  }
  const location = Math.min(5,progress*6);
  const segment = Math.min(4,Math.floor(location));
  const fraction = location-segment;
  const current = map.querySelector('[data-map-position]') || document.createElementNS(ns,'circle');
  current.setAttribute('data-map-position','');
  current.setAttribute('cx',mapPoints[segment][0]+(mapPoints[segment+1][0]-mapPoints[segment][0])*fraction);
  current.setAttribute('cy',mapPoints[segment][1]+(mapPoints[segment+1][1]-mapPoints[segment][1])*fraction);
  current.setAttribute('r','4');
  current.setAttribute('fill','#fff');
  current.setAttribute('pointer-events','none');
  map.append(current);
}

function renderReview() {
  $('review-count').textContent=t().explored+' '+visited.size+' '+t().places+' · '+t().saved+' '+saved.length;
  $('review-list').replaceChildren();
  for(const [index,stop] of stops.entries()){
    if(!visited.has(stop.id)&&!saved.includes(stop.id))continue;
    const item=document.createElement('article');
    item.className='review-item';
    const title=document.createElement('h3');
    title.textContent=stop[language][0];
    const description=document.createElement('p');
    description.textContent=stop[language][3];
    const state=document.createElement('p');
    state.textContent=[
      saved.includes(stop.id)?t().reviewSaved:'',
      notifications.some(message=>message.id===stop.id)?t().reviewSent:''
    ].filter(Boolean).join(' · ');
    const button=document.createElement('button');
    button.type='button';button.textContent=t().visit;
    button.addEventListener('click',()=>{seek(index/6);$('review-dialog').close();});
    item.append(title,description,state,button);
    $('review-list').append(item);
  }
}
function openReview(){
  pause();stopSpeech();renderReview();$('review-dialog').showModal();
}
$('open-review').addEventListener('click',openReview);
$('arrival-review').addEventListener('click',openReview);

function updatePairText(){
  $('pair-status').textContent=t().pairingCode+' '+pairedSession.code+' · '+(pairedSession.connected?t().phoneConnected:t().waitingPhone);
}
function phonePayload(){
  return notifications.map(item=>{
    const stop=stops.find(stop=>stop.id===item.id);
    return {
      id:item.id,topic:item.topic,title:stop[language][0],address:stop[language][1],
      text:stop[language][{info:3,food:4,photo:5}[item.topic]],
      image:item.topic==='photo'?(stop.image||''):''
    };
  });
}
async function sendToPhone(){
  if(!pairedSession)return;
  if(sending){sendAgain=true;return;}
  sending=true;
  try{
    const response=await fetch('/api/messages',{
      method:'POST',headers:{'Content-Type':'application/json','X-Owner-Token':pairedSession.owner},
      body:JSON.stringify({code:pairedSession.code,items:phonePayload()})
    });
    if(!response.ok)throw Error('Send failed');
    const data=await response.json();
    pairedSession.connected=data.connected;
    updatePairText();
    $('notice').textContent=data.connected?t().sentPhone:t().phoneOffline;
  }catch{$('notice').textContent=t().pairError;}
  finally{
    sending=false;
    if(sendAgain){sendAgain=false;sendToPhone();}
  }
}
async function checkPhone(){
  if(!pairedSession)return;
  try{
    const response=await fetch('/api/status?code='+pairedSession.code,{headers:{'X-Owner-Token':pairedSession.owner}});
    if(!response.ok)throw Error('Session ended');
    const data=await response.json();pairedSession.connected=data.connected;updatePairText();
  }catch{pairedSession.connected=false;$('pair-status').textContent=t().pairError;}
}
$('pair-phone').addEventListener('click',async()=>{
  if(location.protocol==='file:'){$('pair-status').textContent=t().serverNeeded;return;}
  if(pairedSession){updatePairText();return;}
  $('pair-phone').disabled=true;
  try{
    const response=await fetch('/api/session',{method:'POST'});
    if(!response.ok)throw Error('Pair failed');
    pairedSession=await response.json();pairedSession.connected=false;updatePairText();
    $('pair-links').replaceChildren();
    const links=pairedSession.links.filter(link=>!link.includes('127.0.0.1'));
    for(const url of links.length?links:pairedSession.links){
      const link=document.createElement('a');link.href=url;link.textContent=url;link.target='_blank';link.rel='noopener';$('pair-links').append(link);
    }
    await sendToPhone();
    clearInterval(connectionTimer);connectionTimer=setInterval(checkPhone,3000);
  }catch{$('pair-status').textContent=t().pairError;}
  finally{$('pair-phone').disabled=false;}
});
$('send-phone').addEventListener('click',sendToPhone);
$('clear-saved').addEventListener('click',renderReview);
translate();
