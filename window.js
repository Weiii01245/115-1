
(()=>{
const landing=document.querySelector('#wx-landing'),landingSvg=document.querySelector('#wx-landing-svg'),guideSection=document.querySelector('#wx-guide-section'),gameSection=document.querySelector('#wx-game-section'),gameSvg=document.querySelector('#wx-game-svg');
let lang='zh',auto=0,hovering=false,transitioning=false,gameTimer=0,gameScore=0,gameOver=false,vy=0,playerY=280,held=false,gameLast=performance.now(),obstacles=[];
const translations={zh:{project:'窗知',window1Title:'01 · 看見窗外 / AR 導覽',window1Distance:'霞海城隍廟 · 120 m',window1Hint:'滾動滑鼠，體驗行駛中的車窗導覽 →',window2Title:'02 · 關於專案',window3Title:'03 · 彩蛋 / 飛行模式',window3Hint:'按住滑鼠起飛，越過建築物',line:'讓每一扇車窗，都成為認識城市的入口。',p1:'景點沿途標記與故事導覽',p2:'沿途資訊自然浮現在窗景',p3:'讓旅程更友善、更有趣'},en:{project:'Window Wise',window1Title:'01 · See Outside / AR Guide',window1Distance:'Xiahai Temple · 120 m',window1Hint:'Scroll to explore the ride →',window2Title:'02 · About Window Wise',window3Title:'03 · Easter Egg / Flight Mode',window3Hint:'Hold to fly over the buildings',line:'Turn every bus window into a doorway to the city.',p1:'Recognize landmarks and hear their stories',p2:'Local details appear naturally in the view',p3:'A kinder, more playful ride'},ja:{project:'窓知',window1Title:'01 · 車窓の景色 / ARガイド',window1Distance:'霞海城隍廟 · 120 m',window1Hint:'スクロールして車窓ガイドを体験 →',window2Title:'02 · プロジェクトについて',window3Title:'03 · イースターエッグ / 飛行モード',window3Hint:'押し続けて建物を飛び越える',line:'車窓を、街を知る入り口に。',p1:'名所を見つけて物語を案内',p2:'沿道の情報を景色に重ねて表示',p3:'旅をもっと親しみやすく、楽しく'}};
function changeLanguage(code){document.documentElement.lang=code==='zh'?'zh-Hant':code;document.querySelectorAll('[data-i18n]').forEach(el=>{const key=el.dataset.i18n;if(translations[code][key])el.textContent=translations[code][key]});document.querySelector('#wx-lang-current').textContent=code==='zh'?'繁中 ▾':code==='en'?'EN ▾':'日本語 ▾';document.querySelector('#wx-lang-menu').classList.remove('wx-open');document.querySelectorAll('.wx-lang-option').forEach(el=>el.classList.toggle('wx-selected',el.dataset.lang===code))}
document.querySelector('#wx-language').addEventListener('click',()=>document.querySelector('#wx-lang-menu').classList.toggle('wx-open'));landing.querySelectorAll('.wx-lang-option').forEach(el=>el.addEventListener('click',()=>changeLanguage(el.dataset.lang)));document.querySelector('#wx-mobile-lang').addEventListener('click',()=>changeLanguage(document.documentElement.lang==='zh-Hant'?'en':document.documentElement.lang==='en'?'ja':'zh'));
function tweenView(from,to,done){transitioning=true;const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?200:700,start=performance.now();function frame(now){const q=Math.min(1,(now-start)/duration),ease=1-Math.pow(1-q,3),v=from.map((n,i)=>n+(to[i]-n)*ease);landingSvg.setAttribute('viewBox',v.map(n=>n.toFixed(2)).join(' '));if(q<1)requestAnimationFrame(frame);else{transitioning=false;done()}}requestAnimationFrame(frame)}
function enter(which){
  if(transitioning||landing.hidden||!gameSection.hidden)return;
  if(which==='game'){openGame();return}
  tweenView([0,0,1600,720],[100,50,480,440],()=>{
    guideSection.hidden=false;
    landing.hidden=true;
  });
}
function goBack(){
  if(!gameSection.hidden){closeGame();return}
  if(transitioning||guideSection.hidden)return;
  guideSection.dispatchEvent(new Event('wx-guide-exit'));
  guideSection.hidden=true;
  landing.hidden=false;
  landingSvg.setAttribute('viewBox','100 50 480 440');
  tweenView([100,50,480,440],[0,0,1600,720],()=>{});
}
window.wxReturnToLanding=goBack;
document.querySelector('#wx-guide-back').addEventListener('click',e=>{e.preventDefault();goBack()});

const hitAreas=[['#wx-interactive-windows [data-window="1"]',120,78,440,392],['#wx-interactive-windows [data-window="2"]',1100,68,400,396],['#wx-interactive-windows [data-window="3"]',620,74,420,394]];for(const [selector,x,y,w,h] of hitAreas){const group=document.querySelector(selector);group.querySelectorAll('.wx-hit').forEach(node=>node.remove());const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');rect.setAttribute('class','wx-hit');rect.setAttribute('x',x);rect.setAttribute('y',y);rect.setAttribute('width',w);rect.setAttribute('height',h);rect.setAttribute('fill','transparent');rect.setAttribute('pointer-events','all');group.appendChild(rect)}
document.querySelectorAll('#wx-interactive-windows .wx-window[data-window]').forEach(el=>{el.addEventListener('pointerenter',()=>hovering=true);el.addEventListener('pointerleave',()=>hovering=false);el.addEventListener('click',()=>{if(el.dataset.window==='1')enter('guide');else if(el.dataset.window==='3')enter('game')});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}})});document.querySelectorAll('#wx-mobile-tiles .wx-window[data-window]').forEach(el=>el.addEventListener('click',()=>{if(el.dataset.window==='1')enter('guide');else if(el.dataset.window==='3')enter('game')}));
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&(!guideSection.hidden||!gameSection.hidden)){goBack();return}if(landing.hidden||!gameSection.hidden)return;if(e.key==='1')enter('guide');if(e.key==='3')enter('game')});
function parallax(now){const dt=Math.min(.05,(now-(parallax.last||now))/1000);parallax.last=now;if(!landing.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches){auto+=2*dt*(hovering ? .3 : 1);for(const [id,speed] of [['wx-far-scroll',.25],['wx-mid-scroll',.6],['wx-fast-scroll',1]]){const el=document.getElementById(id);if(el)el.setAttribute('transform','translate('+(-(auto*speed%1600))+' 0)')}}requestAnimationFrame(parallax)}requestAnimationFrame(parallax);
const obstacleRoot=document.querySelector('#wx-obstacles'),player=document.querySelector('#wx-player'),score=document.querySelector('#wx-score'),message=document.querySelector('#wx-game-message');
const gameBack = document.querySelector('#wx-game-back');
let gameBounds, gameFrameId, gameMessageTimer, gamePointer, previousFocus, gameClosing = false;

function measureGame() {
  gameBounds = gameSection.getBoundingClientRect();
  gameSvg.style.width = gameBounds.width + 'px';
  gameSvg.style.height = gameBounds.height + 'px';
}
const gameResize = new ResizeObserver(measureGame);

function fadeGame(from, to) {
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180;
  return gameSection.animate([{ opacity: from }, { opacity: to }], { duration, fill: 'both' });
}
let gameFade;

function openGame() {
  previousFocus = document.activeElement;
  landing.inert = true;
  document.body.classList.add('wx-flight-open');
  gameSection.hidden = false;
  measureGame();
  gameResize.observe(gameSection);
  gameSection.focus({ preventScroll: true });
  startGame();
  gameFade = fadeGame(0, 1);
}

async function closeGame() {
  if (gameClosing) return;
  gameClosing = true;
  stopGame();
  const opacity = Number(getComputedStyle(gameSection).opacity);
  gameFade.cancel();
  gameFade = fadeGame(opacity, 0);
  await gameFade.finished;
  gameSection.hidden = true;
  gameFade.cancel();
  gameResize.disconnect();
  gameSvg.style.removeProperty('width');
  gameSvg.style.removeProperty('height');
  document.body.classList.remove('wx-flight-open');
  landing.inert = false;
  previousFocus?.focus({ preventScroll: true });
  gameClosing = false;
}

function startGame() {
  stopGame();
  gameOver = false;
  gameScore = 0;
  vy = 0;
  playerY = 280;
  obstacles = [];
  obstacleRoot.replaceChildren();
  player.setAttribute('transform', 'translate(700 280)');
  score.textContent = '飛越 0 棟';
  message.classList.remove('wx-visible');
  gameLast = performance.now();
  gameTimer = setInterval(spawn, 2200);
  gameFrameId = requestAnimationFrame(gameFrame);
}

function stopGame() {
  clearInterval(gameTimer);
  clearTimeout(gameMessageTimer);
  cancelAnimationFrame(gameFrameId);
  gameSection.querySelector('.wx-game-art').classList.remove('wx-blink');
  if (gameSection.hasPointerCapture(gamePointer)) gameSection.releasePointerCapture(gamePointer);
  gamePointer = undefined;
  held = false;
  gameOver = true;
}

function spawn(){if(gameOver)return;const h=100+Math.random()*125,g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<rect x="0" y="'+(468-h)+'" width="72" height="'+h+'" fill="var(--wx-bldg)"/>';obstacleRoot.appendChild(g);obstacles.push({el:g,x:1110,w:72,y:468-h,scored:false})}
function gameFrame(now){if(gameSection.hidden)return;const dt=Math.min(.05,(now-gameLast)/1000);gameLast=now;if(!gameOver){vy+=held?-600*dt:450*dt;playerY=Math.max(112,Math.min(430,playerY+vy*dt));player.setAttribute('transform','translate(700 '+playerY+')');for(const id of ['wx-game-fast','wx-game-mid']){const layer=document.getElementById(id),factor=id==='wx-game-fast'?3:.6;layer.setAttribute('transform','translate('+(-(now/1000*2*factor%1600))+' 0)')}obstacles=obstacles.filter(o=>{o.x-=250*dt;o.el.setAttribute('transform','translate('+o.x+' 0)');if(!o.scored&&o.x+o.w<660){o.scored=true;score.textContent='飛越 '+(++gameScore)+' 棟'}if(o.x<738&&o.x+o.w>662&&playerY+26>o.y&&playerY-29<468){gameOver=true;const art=document.querySelector('#wx-game-section .wx-game-art');art.classList.add('wx-blink');gameMessageTimer=setTimeout(()=>{message.classList.add('wx-visible');art.classList.remove('wx-blink')},100)}return o.x>-90})}gameFrameId=requestAnimationFrame(gameFrame)}
function releaseFlightPointer(event) {
  if (event.pointerId !== gamePointer) return;
  gamePointer = undefined;
  held = false;
}

gameBack.addEventListener('click', closeGame);
gameSection.addEventListener('pointerdown', event => {
  if (gameClosing || gamePointer !== undefined || event.button !== 0 || gameBack.contains(event.target)) return;
  measureGame();
  const x = (event.clientX - gameBounds.left) / gameBounds.width;
  const y = (event.clientY - gameBounds.top) / gameBounds.height;
  if (!(x >= 0 && x < 1 && y >= 0 && y < 1)) return;
  if (gameOver) startGame();
  gamePointer = event.pointerId;
  gameSection.setPointerCapture(gamePointer);
  held = true;
  event.preventDefault();
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  gameSection.addEventListener(type, releaseFlightPointer);
}
window.addEventListener('blur', () => {
  if (!gameSection.hidden) held = false;
});
window.addEventListener('keydown', event => {
  if (gameSection.hidden || gameClosing || event.code !== 'Space' || event.target === gameBack) return;
  if (gameOver && !event.repeat) startGame();
  held = true;
  event.preventDefault();
});
window.addEventListener('keyup', event => {
  if (!gameSection.hidden && event.code === 'Space' && gamePointer === undefined) held = false;
});
gameSection.addEventListener('wheel', event => event.preventDefault(), { passive: false });

})();

    (()=>{
      const guideSection=document.querySelector('#wx-guide-section'),section=document.querySelector('#experience'),svg=document.querySelector('#wx-guide-svg');
      const status=document.querySelector('#wx-status'),openAlert=document.querySelector('#wx-open-alert');
      const themeNames={zh:{heritage:'古蹟',food:'美食',photo:'拍照'},en:{heritage:'Heritage',food:'Food',photo:'Photo'},ja:{heritage:'史跡',food:'グルメ',photo:'撮影'}};
      const spots=[
        {id:'xiahai',themes:['heritage'],start:3,end:9,baseX:1378,distance:84,highlight:true,oldPhoto:'placeholder',shortName:{zh:'霞海廟',en:'Xiahai',ja:'霞海廟'},caption:{zh:'月老信仰',en:'Yue Lao',ja:'月老信仰'},copy:{zh:['霞海城隍廟','1859 年建 · 距離 {d} m','以月老信仰聞名的百年廟宇。'],en:['Xiahai City God Temple','Built 1859 · {d} m away','A century-old temple known for Yue Lao.'],ja:['霞海城隍廟','1859年創建 · {d} m','縁結びの神・月老で知られる古刹。']}},
        {id:'yongle',themes:['heritage','food','photo'],start:10,end:17,baseX:2050,distance:84,highlight:true,oldPhoto:'placeholder',shortName:{zh:'永樂市場',en:'Yongle',ja:'永楽市場'},caption:{zh:'老街商業',en:'Old market',ja:'老街の商業'},copy:{zh:['永樂市場','1908 年設立 · 距離 {d} m','老市場布行與二樓布料街，天井採光明亮。'],en:['Yongle Market','Est. 1908 · {d} m away','Historic fabric shops and a bright central atrium.'],ja:['永楽市場','1908年設立 · {d} m','老舗の布問屋と、光が差し込む吹き抜け。']}},
        {id:'market-snacks',themes:['food'],start:6,end:11,baseX:1670,distance:72,highlight:true,oldPhoto:'placeholder',shortName:{zh:'市場小吃',en:'Snacks',ja:'市場グルメ'},caption:{zh:'在地點心',en:'Local bites',ja:'地元のおやつ'},copy:{zh:['永樂市場小吃','巷口小吃 · 距離 {d} m','市場周邊聚集傳統麵食與在地點心。'],en:['Yongle Market Bites','Local snacks · {d} m away','Traditional noodles and snacks cluster around the market.'],ja:['永楽市場の食べ歩き','名物グルメ · {d} m','市場の周辺には麺料理や地元のおやつが集まります。']}},
        {id:'temple-food',themes:['food'],start:12,end:17,baseX:2250,distance:65,highlight:true,oldPhoto:'placeholder',shortName:{zh:'慈聖宮',en:'Cishen',ja:'慈聖宮'},caption:{zh:'廟埕老攤',en:'Temple stalls',ja:'廟前の屋台'},copy:{zh:['慈聖宮前小吃街','廟埕美食 · 距離 {d} m','大樹下的老攤，品嚐大稻埕日常滋味。'],en:['Cisheng Temple Food Street','Temple-front food · {d} m away','Old-school stalls under the trees serve local favorites.'],ja:['慈聖宮前の屋台街','廟前グルメ · {d} m','大きな木の下に並ぶ、地元で愛される屋台。']}},
        {id:'dihua-oldshops',themes:['food'],start:15,end:20,baseX:2500,distance:58,highlight:false,oldPhoto:'placeholder',shortName:{zh:'迪化老店',en:'OldShop',ja:'迪化老舗'},caption:{zh:'南北貨茶行',en:'Tea & goods',ja:'乾物と茶舗'},copy:{zh:['迪化街老店','百年滋味 · 距離 {d} m','南北貨與茶行老舖，留住街區熟悉香氣。'],en:['Dihua Street Old Shops','Historic flavors · {d} m away','Heritage grocers and tea shops preserve familiar aromas.'],ja:['迪化街の老舗','老舗の味 · {d} m','乾物店や茶舗が、昔ながらの香りを伝えます。']}},
        {id:'wharf-cafe',themes:['food'],start:18,end:23,baseX:2850,distance:52,highlight:false,oldPhoto:'placeholder',shortName:{zh:'河岸咖啡',en:'Rivers',ja:'河岸カフェ'},caption:{zh:'河景座位',en:'River view',ja:'川辺の席'},copy:{zh:['碼頭河岸咖啡','河景座位 · 距離 {d} m','坐在河岸喝杯咖啡，看船影慢慢經過。'],en:['Riverside Wharf Café','Riverside view · {d} m away','Sip coffee by the river as boats drift past.'],ja:['碼頭リバーサイドカフェ','川辺の席 · {d} m','コーヒーを片手に、川を行き交う船を眺めます。']}},
        {id:'sunset',themes:['photo'],start:19,end:24,baseX:3000,distance:46,highlight:true,oldPhoto:'placeholder',shortName:{zh:'碼頭夕陽',en:'Sunset',ja:'碼頭の夕景'},caption:{zh:'黃金時刻',en:'Golden hour',ja:'夕景'},copy:{zh:['碼頭夕陽','黃金時刻 · 距離 {d} m','傍晚面向河面，捕捉夕陽映在水上的光。'],en:['Wharf Sunset','Golden hour · {d} m away','Catch the sunset reflected across the river.'],ja:['碼頭の夕景','ゴールデンアワー · {d} m','川面に映る夕日を撮るなら、夕方がおすすめ。']}},
        {id:'dihua-arcade',themes:['photo','heritage'],start:8,end:13,baseX:1900,distance:68,highlight:true,oldPhoto:'placeholder',shortName:{zh:'迪化騎樓',en:'Arcade',ja:'迪化の騎樓'},caption:{zh:'老街光影',en:'Street light',ja:'街の光影'},copy:{zh:['迪化街騎樓','街屋立面 · 距離 {d} m','連綿的紅磚拱廊，框住老街的光影。'],en:['Dihua Street Arcade','Historic streetscape · {d} m away','Brick arcades frame the old street’s shifting light.'],ja:['迪化街の騎樓','歴史ある街並み · {d} m','赤レンガのアーケードが、街の光と影を切り取ります。']}},
        {id:'wharf-view',themes:['photo'],start:22,end:27,baseX:3300,distance:40,highlight:false,oldPhoto:'placeholder',shortName:{zh:'碼頭河景',en:'Wharf',ja:'碼頭の景色'},caption:{zh:'渡船河面',en:'Ferry view',ja:'渡し船と川'},copy:{zh:['大稻埕碼頭河景','河岸取景 · 距離 {d} m','開闊河面與渡船，是碼頭的經典畫面。'],en:['Dadaocheng Wharf View','Riverside view · {d} m away','Open water and ferries make a classic wharf scene.'],ja:['大稲埕碼頭の景色','川辺の撮影 · {d} m','広い川面と渡し船が、碼頭らしい風景です。']}}
      ];
      const state = {mode: 'scroll'};
      const VIDEO_CUES = [
        {
          id: 'glasses', name: '陸地眼鏡', start: 0.0, end: 4.0, theme: '商店', x: 62, y: 45,
          description: '從車窗可以看到陸地眼鏡的店面。',
          qa: [{
            q: {zh: '這是哪一家店？', en: 'Which shop is this?', ja: '何のお店ですか？'},
            a: {zh: '這是陸地眼鏡。', en: 'This is the Land Eyewear shop.', ja: '陸地眼鏡というお店です。'}
          }]
        },
        {
          id: 'building', name: '施工中場域', start: 8.0, end: 14.0, theme: '街道', x: 35, y: 30,
          description: '車窗外可見一處施工中的場域。',
          qa: [{
            q: {zh: '這裡在做什麼？', en: 'What is happening here?', ja: 'ここでは何をしていますか？'},
            a: {zh: '拍攝時這處場域正在施工。', en: 'This site was under construction when filmed.', ja: '撮影時、この場所は工事中でした。'}
          }]
        }
      ];
      const streetVideo = document.querySelector('#streetVideo');
      const videoToggle = document.querySelector('#wx-video-toggle');
      const videoMarkers = new Map();
      let visibleVideoCue = null;
      let videoDebug;
      if (new URLSearchParams(location.search).has('debug')) {
        videoDebug = document.createElement('small');
        videoDebug.id = 'wx-video-debug';
        guideSection.append(videoDebug);
      }

      const markerRoot=document.querySelector('#wx-marker-layer');
      function createMarker(spot){
        const group=document.createElementNS('http://www.w3.org/2000/svg','g'),content=document.createElementNS('http://www.w3.org/2000/svg','g');group.id=`wx-marker-${spot.id}`;content.classList.add('wx-fade');content.innerHTML='<path class="wx-marker-frame" d="M0 10V0H10 M54 0H64V10 M0 41V51H10 M54 51H64V41 M64 51L70 57"/>';
        const name=document.createElementNS('http://www.w3.org/2000/svg','text'),meta=document.createElementNS('http://www.w3.org/2000/svg','text');name.classList.add('wx-hud-text');meta.classList.add('wx-hud-small');for(const node of [name,meta]){node.setAttribute('x','-172');node.setAttribute('text-anchor','end');content.appendChild(node)}group.appendChild(content);markerRoot.appendChild(group);Object.assign(spot,{group,content,name,meta})
      }
      for(const spot of spots)createMarker(spot);
      const markers=spots;
      const END_AFTER_LAST_STOP=18+(30-18)*.2; // 終點：最後一站卡片於 t=18 出現後，再前進全程剩餘距離的 20%。
      const translations={
        zh:{temple:'霞海城隍廟',templeMeta:d=>`1859 年建 · 距離 ${d} m`,templeDesc:'1859 年建，以月老聞名。',market:'永樂市場',marketMeta:d=>`1908 年設立 · 距離 ${d} m`,marketDesc:'1908 年設立，二樓以上為全台最大布料市場。',status:(s,d)=>`${s} km/h · 大稻埕碼頭 ${d} m`,open:'開門中 · 注意右後方來車',next:['下一站 大稻埕碼頭','步行 6 分 · 迪化街 步行 3 分','轉乘 紅33 → 對面馬路'],transfer:'轉乘 紅33 在對面',hint:'滾動滑鼠滾輪 →',language:'繁中　▾'},
        en:{temple:'Xiahai City God Temple',templeMeta:d=>`Built 1859 · ${d} m away`,templeDesc:'Built 1859, famous for Yue Lao.',market:'Yongle Market',marketMeta:d=>`Est. 1908 · ${d} m away`,marketDesc:'Est. 1908; upper floors are Taiwan’s largest fabric market.',status:(s,d)=>`${s} km/h · Dadaocheng Wharf ${d} m`,open:'DOORS OPENING · WATCH FOR TRAFFIC BEHIND',next:['NEXT STOP · DADAOCHENG WHARF','6 min walk · Dihua Street 3 min','Transfer Red 33 → across the road'],transfer:'Red 33 transfer across the road',hint:'Scroll to move through the ride →',language:'EN　▾'},
        ja:{temple:'霞海城隍廟',templeMeta:d=>`1859年創建 · ${d} m`,templeDesc:'1859年創建、縁結びの神で有名。',market:'永楽市場',marketMeta:d=>`1908年設立 · ${d} m`,marketDesc:'1908年設立、2階以上は台湾最大の布地市場。',status:(s,d)=>`${s} km/h · 大稲埕埠頭 ${d} m`,open:'ドアが開きます · 右後方の車に注意',next:['次の停留所 · 大稲埕埠頭','徒歩6分 · 迪化街 徒歩3分','紅33に乗換 → 道路の向かい側'],transfer:'向かい側で紅33に乗換',hint:'スクロールして旅を進める →',language:'日本語　▾'}
      };
      let language='zh',theme='heritage',timeMode='day',activeSpots=[],focusMarker=null,focusTimer=0,focusDescriptionValue='',debugText=false,menuOpen=false,targetT=0,currentT=0,raf=0,boundaryCount=0,boundaryDirection=0,usedWheel=false,touchX=0,touchY=0,memoryMode=false;
      const visitedSpotIds=new Set(),memoryScreen=document.querySelector('#wx-memory-screen'),memoryCards=document.querySelector('#wx-memory-cards'),guideBack=document.querySelector('#wx-guide-back');
      const rainLayer=document.querySelector('#wx-rain');for(let i=0;i<20;i++){const drop=document.createElementNS('http://www.w3.org/2000/svg','g');drop.classList.add('wx-rain-drop');const x=425+i*12.3,y=336+(i*17)%54,line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',x);line.setAttribute('y1',y);line.setAttribute('x2',x+12);line.setAttribute('y2',y+20);const fall=document.createElementNS('http://www.w3.org/2000/svg','animateTransform');fall.setAttribute('attributeName','transform');fall.setAttribute('type','translate');fall.setAttribute('values','0 -54;0 54;0 -54');fall.setAttribute('dur','1.2s');fall.setAttribute('begin',`${-(i%8)*.15}s`);fall.setAttribute('repeatCount','indefinite');drop.append(line,fall);rainLayer.appendChild(drop)}
      const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
      const walked=t=>t<=20?8*t:160+8*Math.min(6,t-20)-(2/3)*Math.min(6,t-20)**2;
      const speed=t=>t<20?8:t<26?8*(26-t)/6:0;
      const ratio={'wx-far':.25,'wx-mid':.6,'wx-near':.6,'wx-fast':1};
      const layerIds=['wx-far','wx-mid','wx-near','wx-fast'];
      function setFade(node,on){node.classList.toggle('wx-show',on)}
      function filterSpots(){activeSpots=spots.filter(spot=>spot.themes.includes(theme));console.info('目前主題',theme,'篩選後景點數量',activeSpots.length);return activeSpots}
      const focusPanel=document.querySelector('#wx-focus-description'),focusText=document.querySelector('#wx-focus-description-text');
      const qaQuestions=document.querySelector('#wx-qa-questions'),qaEntry=document.querySelector('#wx-qa-entry'),qaAnswer=document.querySelector('#wx-qa-answer'),qaCopy=document.querySelector('#wx-qa-answer-copy'),qaSource=document.querySelector('#wx-qa-source');
      let qaOpen=false,qaTimer=0,qaTypeTimer=0;
      const qaData={
        dihua:{heritage:[{q:{zh:'霞海城隍廟為什麼叫霞海？',en:'Why is it called Xiahai Temple?',ja:'霞海城隍廟の名前の由来は？'},a:{zh:'「霞海」源自同安移民的故鄉地名。先民渡海來臺後，把家鄉信仰帶到大稻埕，供奉城隍爺與夫人。廟宇雖然不大，卻長年守護街坊，也因月老信仰成為許多人祈求良緣的所在。',en:'“Xiahai” recalls a place name in Tong’an, the migrants’ homeland. Settlers brought their local faith across the sea to Dadaocheng, worshipping the City God and his wife. Though compact, the temple has long served its neighbors and is now widely known for Yue Lao, the matchmaking deity.',ja:'「霞海」は同安移民の故郷に由来する地名です。海を渡った人々は故郷の信仰を大稲埕へ持ち込み、城隍爺と夫人を祀りました。小さな廟ですが、地域を見守り、縁結びの月老でも広く知られています。'}},{q:{zh:'大稻埕以前是做什麼的？',en:'What was Dadaocheng known for?',ja:'昔の大稲埕は何の町？'},a:{zh:'大稻埕曾是臺北重要的商業港埠，茶葉、布料與南北貨在此集散。迪化街沿線的街屋和店鋪，留下商人往來的痕跡。今天漫步其中，仍能看見老店、批發市場與新創店家並肩，延續街區的生活節奏。',en:'Dadaocheng was once a major commercial port for Taipei, trading tea, textiles, and imported goods. The shophouses along Dihua Street preserve traces of merchants and warehouses. Today, old family businesses, wholesale markets, and newer creative shops share the same streets and keep the district lively.',ja:'大稲埕はかつて台北の重要な商業港で、茶葉や布地、輸入品が集まりました。迪化街の街屋には商人たちの往来が残っています。今も老舗、卸売市場、新しい店が並び、街の暮らしを支えています。'}},{q:{zh:'這附近哪裡有廟？',en:'Where can I find a temple nearby?',ja:'近くにお寺はありますか？'},a:{zh:'步行可到霞海城隍廟，也能前往慈聖宮一帶。前者藏在迪化街街屋之間，以城隍信仰和月老聞名；後者廟埕周邊有許多小吃攤。走訪時請留意祭祀動線，保持安靜，也尊重正在參拜的人。',en:'You can walk to Xiahai City God Temple or continue toward Cisheng Temple. Xiahai sits among Dihua Street’s shophouses and is known for the City God and Yue Lao. Cisheng’s plaza is surrounded by food stalls. Please keep worship paths clear and be considerate of visitors.',ja:'徒歩圏内に霞海城隍廟と慈聖宮があります。霞海城隍廟は迪化街の街屋にあり、城隍信仰と月老で有名です。慈聖宮の廟前には屋台が並びます。参拝の通路を空け、静かに見学しましょう。'}}],food:[],photo:[]},
        songshan:{heritage:[],food:[],photo:[]},wharf:{heritage:[],food:[],photo:[]}
      };
      const qaFallback={heritage:['這段路有哪些歷史故事？','附近的老建築有什麼特色？','怎麼安排這一站的散步？'],food:['附近有什麼在地小吃？','這一帶的老店有什麼特色？','想吃點心可以往哪裡走？'],photo:['附近哪裡適合拍照？','什麼角度最能拍出街景？','傍晚這裡的光線如何？']};
      const qaFallbackEn={heritage:['What stories shaped this neighborhood?','What makes the old buildings special?','How can I plan a short walk here?'],food:['Where can I find local snacks?','What makes the shops here special?','Where can I get a small treat?'],photo:['Where are good photo spots nearby?','Which angle captures this street best?','How does the evening light look here?']};
      const qaFallbackJa={heritage:['この地域にはどんな歴史がありますか？','古い建物の特徴は何ですか？','短い散策はどう楽しめますか？'],food:['地元のおやつはどこで買えますか？','この地域の老舗の魅力は？','軽食を買うならどこですか？'],photo:['近くの撮影スポットは？','街並みを撮るおすすめの角度は？','夕方の光はどんな感じ？']};
      const qaArea={songshan:{zh:'松山文創園區',en:'Songshan',ja:'松山文創園區'},dihua:{zh:'迪化街',en:'Dihua Street',ja:'迪化街'},wharf:{zh:'大稻埕碼頭',en:'Dadaocheng Wharf',ja:'大稲埕碼頭'}};
      for(const [segment,topics] of Object.entries(qaData))for(const topic of ['heritage','food','photo'])if(topics[topic].length<3){topics[topic]=qaFallback[topic].map((zh,i)=>({q:{zh:`${qaArea[segment].zh}｜${zh}`,en:`${qaArea[segment].en}: ${qaFallbackEn[topic][i]}`,ja:`${qaArea[segment].ja}｜${qaFallbackJa[topic][i]}`},a:{zh:`${qaArea[segment].zh}一帶${zh}沿著街區慢慢走，可以從建築、店家與居民日常發現這裡的故事。留意老招牌與轉角細節，也請將通道留給行人，讓這趟停留更自在。`,en:`Around ${qaArea[segment].en}, walk at an easy pace and notice the buildings, local shops, and daily life. Old signs and small details tell the story of this area. Keep paths clear for pedestrians and enjoy the stop.`,ja:`${qaArea[segment].ja}周辺をゆっくり歩き、建物や店、日々の暮らしに目を向けましょう。古い看板や角の意匠から地域の物語が見えてきます。歩道を空けて散策を楽しんでください。`}}))}
      function qaSegment(){return currentT<8?'songshan':currentT<20?'dihua':'wharf'}
      function qaItems(){
        if (state.mode === 'video') return VIDEO_CUES.find(cue => cue.id === visibleVideoCue?.id)?.qa ?? [];
        return qaData[qaSegment()][theme]
      }
      function qaClose(){qaOpen=false;clearTimeout(qaTimer);clearTimeout(qaTypeTimer);qaQuestions.classList.remove('wx-qa-open');qaAnswer.classList.remove('wx-qa-open');qaEntry.setAttribute('aria-expanded','false');qaCopy.replaceChildren();qaEntry.classList.add('wx-qa-ready');if(focusMarker){setFocusDescription(focusMarker.description);setFade(focusPanel,true)}focusPanel.setAttribute('aria-hidden',focusMarker?'false':'true');drawDebugTextFrames()}
      function qaShowAnswer(item){qaQuestions.classList.remove('wx-qa-open');qaAnswer.classList.add('wx-qa-open');setFade(focusPanel,false);focusPanel.setAttribute('aria-hidden','true');qaSource.textContent=language==='zh'?'資料來源：預錄內容':language==='en'?'Source: prerecorded content':'出典：収録済みコンテンツ';qaCopy.replaceChildren();let i=0,typed='';const chars=Array.from(item.a[language]);const type=()=>{if(i>=chars.length)return;typed+=chars[i++];qaCopy.replaceChildren();let line='',width=0,row=0;for(const ch of typed){const cw=ch.codePointAt(0)>255?11:5.5;if(width+cw>236&&line){const span=document.createElementNS('http://www.w3.org/2000/svg','tspan');span.setAttribute('x','430');span.setAttribute('dy',row===0?'0':'13');span.textContent=line;qaCopy.appendChild(span);row++;line='';width=0}line+=ch;width+=cw}const span=document.createElementNS('http://www.w3.org/2000/svg','tspan');span.setAttribute('x','430');span.setAttribute('dy',row===0?'0':'13');span.textContent=line;qaCopy.appendChild(span);qaTypeTimer=setTimeout(type,30)};type();qaTimer=setTimeout(qaClose,8000);drawDebugTextFrames()}
      function qaRender(){qaQuestions.replaceChildren();qaItems().forEach((item,i)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('role','button');g.setAttribute('tabindex','0');g.dataset.qaIndex=String(i);g.style.pointerEvents='auto';const x=420+i*154;g.innerHTML=`<rect x="${x}" y="294" width="146" height="38" rx="4"/><text x="${x+8}" y="308"></text>`;let text=g.querySelector('text'),line='',width=0,row=0;for(const ch of Array.from(item.q[language])){const cw=ch.codePointAt(0)>255?11:5.5;if(width+cw>130&&line){const span=document.createElementNS('http://www.w3.org/2000/svg','tspan');span.setAttribute('x',String(x+8));span.setAttribute('dy',row===0?'0':'13');span.textContent=line;text.appendChild(span);row++;line='';width=0}line+=ch;width+=cw}const span=document.createElementNS('http://www.w3.org/2000/svg','tspan');span.setAttribute('x',String(x+8));span.setAttribute('dy',row===0?'0':'13');span.textContent=line;text.appendChild(span);g.addEventListener('click',()=>qaShowAnswer(item));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();qaShowAnswer(item)}});qaQuestions.appendChild(g)})}
      qaEntry.addEventListener('click',()=>{if(qaOpen){qaClose();return}qaOpen=true;clearTimeout(qaTimer);qaAnswer.classList.remove('wx-qa-open');qaRender();qaQuestions.classList.add('wx-qa-open');qaEntry.setAttribute('aria-expanded','true')});
      qaEntry.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();qaEntry.dispatchEvent(new Event('click'))}});
      function setFocusDescription(value){
        if(value===focusDescriptionValue)return;focusDescriptionValue=value;focusText.replaceChildren();let line='',width=0,lines=[];
        for(const char of value){const charWidth=char.codePointAt(0)>255?11:5.7;if(width+charWidth>236&&line){lines.push(line);line='';width=0}line+=char;width+=charWidth}
        if(line)lines.push(line);
        lines.slice(0,3).forEach((part,index)=>{const span=document.createElementNS('http://www.w3.org/2000/svg','tspan');span.setAttribute('x','430');span.setAttribute('dy',index===0?'0':'13');span.textContent=part;focusText.appendChild(span)});
      }
      function updateFocusMarker(next){
        if(next===focusMarker){if(next&&focusPanel.classList.contains('wx-show'))setFocusDescription(next.description);return}
        clearTimeout(focusTimer);setFade(focusPanel,false);focusMarker=next;if(qaAnswer.classList.contains('wx-qa-open'))return;
        focusPanel.setAttribute('aria-hidden',next?'false':'true');
        if(next)focusTimer=setTimeout(()=>{if(focusMarker!==next)return;setFocusDescription(next.description);setFade(focusPanel,true);drawDebugTextFrames()},200);
      }
      function drawDebugTextFrames(){
        const root=document.querySelector('#wx-debug-frames');root.replaceChildren();if(!debugText)return;
        for(const node of svg.querySelectorAll('text')){try{const box=node.getBBox();if(!box.width||!box.height)continue;const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');rect.setAttribute('x',String(box.x-2));rect.setAttribute('y',String(box.y-2));rect.setAttribute('width',String(box.width+4));rect.setAttribute('height',String(box.height+4));root.appendChild(rect)}catch{}}
      }
      function renderMemoryCards(){
        memoryCards.replaceChildren();const memories=markers.filter(m=>visitedSpotIds.has(m.id)&&m.themes.includes(theme)).slice(0,6),startX=430,startY=150,cardW=230,cardH=124,gapX=10,gapY=10,labels={zh:['這趟的旅行記憶','儲存到手機','分享','附近餐廳 · 預訂'],en:['Travel memories','Save to phone','Share','Nearby dining · Book'],ja:['旅の思い出','スマホに保存','共有','近くのレストラン · 予約']};
        document.querySelector('#wx-memory-heading').textContent=labels[language][0];document.querySelectorAll('#wx-memory-actions .wx-memory-action text').forEach((node,index)=>node.textContent=labels[language][index+1]);
        memories.forEach((spot,index)=>{const col=index%3,row=Math.floor(index/3),x=startX+col*(cardW+gapX),y=startY+row*(cardH+gapY),card=document.createElementNS('http://www.w3.org/2000/svg','g');
          const icon=spot.content.cloneNode(true);icon.classList.remove('wx-fade');icon.removeAttribute('style');icon.setAttribute('transform',`translate(${x+94} ${y+8}) scale(.58)`);icon.querySelectorAll('text').forEach(node=>node.remove());card.appendChild(icon);
          const name=spot.memoryName||spot.copy[language][0],desc=spot.description||spot.copy[language][2],title=document.createElementNS('http://www.w3.org/2000/svg','text');title.setAttribute('class','wx-memory-title');title.setAttribute('x',x+12);title.setAttribute('y',y+61);title.textContent=name;card.appendChild(title);
          const copy=document.createElementNS('http://www.w3.org/2000/svg','text');copy.setAttribute('class','wx-memory-copy');copy.setAttribute('x',x+12);copy.setAttribute('y',y+76);let line='',width=0,rowIndex=0;for(const ch of Array.from(desc)){const cw=ch.codePointAt(0)>255?10:5.2;if(width+cw>205&&line){if(rowIndex>=2)break;const span=document.createElementNS('http://www.w3.org/2000/svg','tspan');span.setAttribute('x',x+12);span.setAttribute('dy',rowIndex===0?'0':'13');span.textContent=line;copy.appendChild(span);rowIndex++;line='';width=0}line+=ch;width+=cw}if(line&&rowIndex<3){const span=document.createElementNS('http://www.w3.org/2000/svg','tspan');span.setAttribute('x',x+12);span.setAttribute('dy',rowIndex===0?'0':'13');span.textContent=line;copy.appendChild(span)}card.appendChild(copy);
          const time=document.createElementNS('http://www.w3.org/2000/svg','text'),minute=32+Math.round(spot.start*1.2);time.setAttribute('class','wx-memory-time');time.setAttribute('x',x+12);time.setAttribute('y',y+116);time.textContent=`14:${String(minute%60).padStart(2,'0')} ${language==='en'?'passed':language==='ja'?'通過':'經過'}`;card.appendChild(time);memoryCards.appendChild(card)
        })
      }
      function showMemoryScreen(){if(memoryMode)return;memoryMode=true;targetT=END_AFTER_LAST_STOP;resize();if(qaOpen)qaClose();clearTimeout(focusTimer);setFade(focusPanel,false);qaEntry.classList.remove('wx-qa-ready');markers.forEach(m=>setFade(m.content,false));section.classList.add('wx-memory-mode');renderMemoryCards();memoryScreen.classList.add('wx-memory-visible');memoryScreen.setAttribute('aria-hidden','false');guideBack.textContent='← 再搭一次';guideBack.setAttribute('aria-label','再搭一次');drawDebugTextFrames()}
      function restartRoute(){resetVideoMode();memoryMode=false;memoryScreen.classList.remove('wx-memory-visible');memoryScreen.setAttribute('aria-hidden','true');section.classList.remove('wx-memory-mode');resize();guideBack.textContent='← 回到車廂';guideBack.setAttribute('aria-label','回到車廂');visitedSpotIds.clear();qaClose();targetT=0;currentT=0;if(raf)cancelAnimationFrame(raf);raf=0;updateScene();drawDebugTextFrames()}
      document.querySelectorAll('#wx-memory-actions .wx-memory-action').forEach(button=>{const flash=()=>{button.classList.remove('wx-memory-flash');void button.getBBox();button.classList.add('wx-memory-flash');setTimeout(()=>button.classList.remove('wx-memory-flash'),260)};button.addEventListener('click',flash);button.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();flash()}})});
      function luminance(rgb){const values=(rgb.match(/[\d.]+/g)||[]).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*values[0]+.7152*values[1]+.0722*values[2]}
      function contrast(a,b){return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}
      function adaptHudText(){
        const hud=document.querySelector('#wx-hud'),fixed=document.querySelector('#wx-hud-fixed'),oldHud=hud.style.visibility,oldFixed=fixed.style.visibility;
        hud.style.visibility='hidden';fixed.style.visibility='hidden';
        const ink=luminance('rgb(60, 74, 94)'),light=luminance('rgb(201, 207, 214)');
        document.querySelectorAll('.wx-hud-text,.wx-hud-small,.wx-focus-copy,.wx-lang-option text,.wx-theme-option text').forEach(node=>{
          if (node === status || markerRoot.contains(node)) return;
          let bg=.78;
          try{const box=node.getBBox(),matrix=node.getScreenCTM();if(matrix&&box.width){const p=new DOMPoint(box.x+box.width/2,box.y+box.height/2).matrixTransform(matrix),under=document.elementFromPoint(p.x,p.y);if(under&&under!==node)bg=luminance(getComputedStyle(under).fill)}}catch{}
          node.classList.toggle('wx-light-text',contrast(bg,light)>contrast(bg,ink));
        });
        hud.style.visibility=oldHud;fixed.style.visibility=oldFixed;
      }
      function renderNextStopCard(){
        const tr=translations[language];
        document.querySelector('#wx-next-one').textContent=tr.next[0];
        document.querySelector('#wx-next-two').textContent=tr.next[1];
        document.querySelector('#wx-next-three').textContent=tr.next[2];
        const routeCopy={zh:{heritage:'值得一看：霞海城隍廟月老文化',food:'值得一看：慈聖宮前的老攤與在地小吃',photo:'值得一看：永樂市場天井的自然採光'},en:{heritage:'Worth a look: Yue Lao culture at Xiahai Temple',food:'Worth a look: local stalls by Cisheng Temple',photo:'Worth a look: daylight in Yongle Market’s atrium'},ja:{heritage:'見どころ：霞海城隍廟の月老信仰',food:'見どころ：慈聖宮前の老舗屋台',photo:'見どころ：永楽市場の吹き抜けに差す自然光'}};
        document.querySelector('#wx-next-worth').textContent=timeMode==='evening'&&theme==='photo'?({zh:'值得一看：碼頭夕陽',en:'Worth a look: sunset at the wharf',ja:'見どころ：碼頭の夕日'}[language]):routeCopy[language][theme];
      }
      function updateText(){
        const tr=translations[language],distance=Math.max(0,Math.round(136-walked(currentT))),kph=(speed(currentT)*3.6).toFixed(1).replace(/\.0$/,'');
        status.textContent=tr.status(kph,distance);openAlert.textContent=tr.open;
        renderNextStopCard();
        document.querySelector('#wx-weather-advice').textContent=({zh:'雨天建議：先逛永樂市場（室內）',en:'Rainy day tip: visit Yongle Market indoors first',ja:'雨の日は先に永楽市場（屋内）へ'}[language]);
        document.querySelector('#wx-transfer-text').textContent=tr.transfer;document.querySelector('#wx-wheel-hint').textContent=tr.hint;document.querySelector('#wx-language-current').textContent=tr.language;
        for(const m of markers){let [name,meta,desc]=m.copy[language];if(m.id==='yongle'){const variants={zh:{heritage:['永樂市場','老市場 · 距離 {d} m','百年布市與街屋立面，見證大稻埕商業歷史。'],food:['永樂市場小吃','市場小吃 · 距離 {d} m','市場周邊的傳統麵食與點心，是在地人的日常滋味。'],photo:['永樂市場天井','採光天井 · 距離 {d} m','抬頭捕捉老市場天井的幾何線條與自然光。']},en:{heritage:['Yongle Market','Historic market · {d} m away','A century of fabric trade and Dadaocheng commerce.'],food:['Yongle Market Bites','Market snacks · {d} m away','Traditional noodles and snacks loved by local shoppers.'],photo:['Yongle Market Atrium','Daylit atrium · {d} m away','Look up to frame the market’s geometry and natural light.']},ja:{heritage:['永楽市場','歴史ある市場 · {d} m','布問屋の歴史が残る、大稲埕の商業の中心地。'],food:['永楽市場の食べ歩き','市場グルメ · {d} m','買い物客に親しまれる麺料理や地元のおやつ。'],photo:['永楽市場の吹き抜け','採光の吹き抜け · {d} m','見上げて、市場の幾何学模様と自然光を撮影。']}};[name,meta,desc]=variants[language][theme]}m.name.textContent=name;m.memoryName=name;m.description=desc;m.metaTemplate=meta}
        document.querySelectorAll('.wx-theme-option').forEach(option=>{const selected=option.dataset.theme===theme;option.classList.toggle('wx-selected',selected);option.setAttribute('aria-pressed',String(selected));option.querySelector('[data-theme-label]').textContent=themeNames[language][option.dataset.theme]});if(memoryMode)renderMemoryCards();
      }
      function setMarkerVisible(el,on){
        setFade(el,on);
      }

      function setMarkerPosition(el,x,y){
        el.setAttribute('transform',`translate(${x} ${y})`);
      }

      function updateVideoDebug(){
        if (!videoDebug) return;
        const label = state.mode + ' · ' + streetVideo.currentTime.toFixed(2) + ' s';
        if (videoDebug.textContent !== label) videoDebug.textContent = label;
      }

      function getVideoMarker(cue){
        if (!videoMarkers.has(cue.id)) {
          const marker = {id: cue.id, description: cue.description};
          createMarker(marker);
          marker.name.textContent = cue.name;
          marker.meta.textContent = cue.theme;
          const x = 420 + 738 * cue.x / 100;
          const y = 60 + 388 * cue.y / 100;
          setMarkerPosition(marker.group, x, y);
          const labelLeft = x > 850;
          marker.name.setAttribute('y', '-38');
          marker.meta.setAttribute('y', '-16');
          for (const label of [marker.name, marker.meta]) {
            label.setAttribute('x', labelLeft ? '-172' : '76');
            label.setAttribute('text-anchor', labelLeft ? 'end' : 'start');
          }
          videoMarkers.set(cue.id, marker);
        }
        return videoMarkers.get(cue.id);
      }

      function showVideoCue(next){
        if (next === visibleVideoCue) return;
        if (qaOpen) qaClose();
        if (visibleVideoCue) setMarkerVisible(getVideoMarker(visibleVideoCue).content, false);
        visibleVideoCue = next;
        const marker = next ? getVideoMarker(next) : null;
        if (marker) setMarkerVisible(marker.content, true);
        updateFocusMarker(marker);
        qaEntry.classList.toggle('wx-qa-ready', Boolean(marker));
      }

      function onVideoTimeUpdate(){
        updateVideoDebug();
        if (state.mode !== 'video') return;
        const time = streetVideo.currentTime;
        showVideoCue(VIDEO_CUES.find(cue => time >= cue.start && time < cue.end) ?? null);
      }

      function resetVideoMode(){
        if (state.mode === 'video') {
          showVideoCue(null);
          state.mode = 'scroll';
          document.body.classList.remove('video-mode');
          videoToggle.textContent = '實拍版';
        }
        streetVideo.pause();
        streetVideo.currentTime = 0;
        updateVideoDebug();
      }

      function toggleVideoMode(){
        if (state.mode === 'video') {
          resetVideoMode();
          updateScene();
          if (currentT !== targetT && !raf) raf = requestAnimationFrame(frame);
          return;
        }
        if (qaOpen) qaClose();
        updateFocusMarker(null);
        markers.forEach(marker => setMarkerVisible(marker.content, false));
        qaEntry.classList.remove('wx-qa-ready');
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        state.mode = 'video';
        document.body.classList.add('video-mode');
        videoToggle.textContent = '插畫版';
        streetVideo.currentTime = 0;
        onVideoTimeUpdate();
        streetVideo.play().catch(error => {
          if (state.mode !== 'video' || error.name === 'AbortError') return;
          resetVideoMode();
          updateScene();
          if (currentT !== targetT && !raf) raf = requestAnimationFrame(frame);
          console.warn('實拍影片無法播放', error);
        });
      }

      streetVideo.addEventListener('timeupdate', onVideoTimeUpdate);
      videoToggle.addEventListener('click', toggleVideoMode);
      updateVideoDebug();

      function updateScene(){
        if (state.mode === 'video') {
          updateText();
          return;
        }
        const t=currentT,meters=walked(t);
        updateText();
        for(const id of layerIds){const shift=(meters*25*ratio[id])%1280;document.querySelector('#'+id).setAttribute('transform',`translate(${-shift} 0)`)}
        for(const m of markers)m.screenX=m.baseX-meters*25*.6+32;
        const visibleMarkers=markers.filter(m=>activeSpots.includes(m)&&t>=m.start&&t<=m.end&&m.screenX>=420&&m.screenX<=1158);
        visibleMarkers.forEach(m=>visitedSpotIds.add(m.id));
        const sortedVisible=[...visibleMarkers].sort((a,b)=>a.screenX-b.screenX),crowdedMarkers=new Set();
        const screenScale=Math.abs(svg.getScreenCTM()?.a||1);
        for(let i=1;i<sortedVisible.length;i++)if((sortedVisible[i].screenX-sortedVisible[i-1].screenX)*screenScale<220){crowdedMarkers.add(sortedVisible[i-1]);crowdedMarkers.add(sortedVisible[i])}
        for(const m of markers){
          const passed=m.screenX<420-40/screenScale;
          const on=visibleMarkers.includes(m)||(activeSpots.includes(m)&&t>=m.start&&passed);
          m.content.classList.toggle('wx-marker-passed',passed);
          setMarkerVisible(m.content,on);
          const x=m.baseX-meters*25*.6;setMarkerPosition(m.group,x,178);
          const labelLeft=x>850,labelAbove=!crowdedMarkers.has(m)||markers.indexOf(m)%2===0;
          for(const [node,aboveY,belowY] of [[m.name,-38,78],[m.meta,-16,100]]){node.setAttribute('x',labelLeft?'-172':'76');node.setAttribute('text-anchor',labelLeft?'end':'start');node.setAttribute('y',String(labelAbove?aboveY:belowY))}
          const progress=(t-m.start)/(m.end-m.start),d=Math.max(0,m.distance-progress*m.distance);
          m.meta.textContent=m.metaTemplate.replace('{d}',String(Math.round(d)));
        }
        const glassMidX=(420+1158)/2,focus=visibleMarkers.reduce((best,m)=>!best||Math.abs(m.screenX-glassMidX)<Math.abs(best.screenX-glassMidX)?m:best,null);updateFocusMarker(focus);
        const stationOn=t>=18;setFade(document.querySelector('#wx-next'),stationOn);qaEntry.classList.toggle('wx-qa-ready',stationOn&&!memoryMode);if(!stationOn&&qaOpen)qaClose();if(t>=END_AFTER_LAST_STOP&&!memoryMode)showMemoryScreen();
        const doorsOn=t>=26;setFade(document.querySelector('#wx-transfer'),doorsOn);setFade(openAlert,doorsOn);
        const stop=document.querySelector('#wx-stop-sign'),stopContent=document.querySelector('#wx-stop-sign-content'),stopOn=t>=20;setFade(stopContent,stopOn);
        if(stopOn){const screenX=1150-clamp((t-20)/6,0,1)*490;const fastShift=(meters*25)%1280;stop.setAttribute('transform',`translate(${screenX+fastShift} 0)`)}
        const bike=document.querySelector('#wx-bike'),bikeContent=document.querySelector('#wx-bike-content'),bikeOn=t>=26;setFade(bikeContent,bikeOn);
        if(bikeOn){const screenX=1160-clamp((t-26)/4,0,1)*390;const nearShift=(meters*25*.6)%1280;bike.setAttribute('transform',`translate(${screenX+nearShift} 0)`)}
        document.querySelector('#wx-progress-line').setAttribute('width',String(640*t/30));document.querySelector('#wx-progress-dot').setAttribute('cx',String(420+640*t/30));
        adaptHudText();drawDebugTextFrames();
      }
      function frame(){raf=0;const before=currentT;currentT+=(targetT-currentT)*.12;if(Math.abs(targetT-currentT)<.005)currentT=targetT;updateScene();if(currentT!==targetT||before!==currentT)raf=requestAnimationFrame(frame)}
      function setTarget(t){targetT=clamp(t,0,30);if(!raf)raf=requestAnimationFrame(frame)}
      function onWheel(event){if(state.mode==='video'){event.preventDefault();return}if(memoryMode){event.preventDefault();return}const dir=Math.sign(event.deltaY),edge=(targetT<=0&&dir<0)||(targetT>=30&&dir>0);if(edge){boundaryCount=boundaryDirection===dir?boundaryCount+1:1;boundaryDirection=dir;if(boundaryCount>=2)return}else{boundaryCount=0;boundaryDirection=0}event.preventDefault();setTarget(targetT+event.deltaY/100*1.2);if(!usedWheel){usedWheel=true;document.querySelector('#wx-wheel-hint').classList.add('wx-fade')}}
      section.addEventListener('wheel',onWheel,{passive:false});
      section.addEventListener('touchstart',event=>{const p=event.touches[0];touchX=p.clientX;touchY=p.clientY},{passive:true});
      section.addEventListener('touchmove',event=>{if(state.mode==='video')return;const p=event.touches[0],dx=p.clientX-touchX,dy=p.clientY-touchY;if(Math.abs(dx)>Math.abs(dy)){event.preventDefault();setTarget(targetT-dx/100*1.2);touchX=p.clientX;touchY=p.clientY;if(!usedWheel){usedWheel=true;document.querySelector('#wx-wheel-hint').classList.add('wx-fade')} }},{passive:false});
      section.addEventListener('keydown',event=>{if(event.target!==section||memoryMode||state.mode==='video')return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();setTarget(targetT+(event.key==='ArrowRight'?1:-1))}else if(event.code==='Space'){event.preventDefault();setTarget(targetT<9?18:targetT<22?26:0)}});
      function chooseLanguage(code){language=code;document.documentElement.lang=code==='zh'?'zh-Hant':code;section.querySelectorAll('.wx-lang-option').forEach(option=>option.classList.toggle('wx-selected',option.dataset.wxLang===code));section.querySelector('#wx-language-menu').classList.remove('wx-show');section.querySelector('#wx-language-menu').setAttribute('aria-hidden','true');menuOpen=false;updateScene();if(qaOpen)qaRender()}
      function switchTheme(next){theme=next;filterSpots();section.querySelectorAll('.wx-theme-option').forEach(option=>{const selected=option.dataset.theme===theme;option.classList.toggle('wx-selected',selected);option.setAttribute('aria-pressed',String(selected))});updateScene();if(qaOpen)qaRender()}
      function switchTimeMode(next){timeMode=next;section.classList.remove('wx-time-evening','wx-time-rain');if(next!=='day')section.classList.add(next==='evening'?'wx-time-evening':'wx-time-rain');section.querySelectorAll('.wx-time-option').forEach(option=>{const selected=option.dataset.time===next;option.classList.toggle('wx-selected',selected);option.setAttribute('aria-pressed',String(selected))});if(next==='evening'){theme='photo';filterSpots();section.querySelectorAll('.wx-theme-option').forEach(option=>{const selected=option.dataset.theme===theme;option.classList.toggle('wx-selected',selected);option.setAttribute('aria-pressed',String(selected))})}updateScene();if(qaOpen)qaRender();if(memoryMode)renderMemoryCards()}
      const themeOptions=[...section.querySelectorAll('.wx-theme-option')];themeOptions.forEach(option=>{option.querySelector('[data-theme-label]').textContent=themeNames[language][option.dataset.theme];option.addEventListener('click',()=>switchTheme(option.dataset.theme));option.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();switchTheme(option.dataset.theme)}})});
      section.querySelectorAll('.wx-time-option').forEach(option=>{option.addEventListener('click',()=>switchTimeMode(option.dataset.time));option.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();switchTimeMode(option.dataset.time)}})});
      window.addEventListener('keydown',event=>{if(guideSection.hidden||/INPUT|TEXTAREA/.test(event.target.tagName||''))return;if(event.key.toLowerCase()==='w'&&!event.repeat){event.preventDefault();const modes=['day','evening','rain'];switchTimeMode(modes[(modes.indexOf(timeMode)+1)%modes.length]);return}if(memoryMode&&event.key.toLowerCase()==='d')return;if(event.key.toLowerCase()==='d'&&!event.repeat){event.preventDefault();debugText=!debugText;svg.classList.toggle('wx-debug-text',debugText);drawDebugTextFrames();return}if(event.key.toLowerCase()!=='t')return;event.preventDefault();const index=['heritage','food','photo'].indexOf(theme);switchTheme(['heritage','food','photo'][(index+1)%3])});
      section.querySelector('#wx-language').addEventListener('click',()=>{menuOpen=!menuOpen;setFade(section.querySelector('#wx-language-menu'),menuOpen);section.querySelector('#wx-language-menu').setAttribute('aria-hidden',menuOpen?'false':'true')});
      section.querySelector('#wx-language').addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();section.querySelector('#wx-language').click()}});
      section.querySelectorAll('.wx-lang-option').forEach(option=>{option.addEventListener('click',event=>{event.stopPropagation();chooseLanguage(option.dataset.wxLang)});option.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();chooseLanguage(option.dataset.wxLang)}})});
      function resize(){svg.setAttribute('viewBox',(memoryMode||window.innerWidth<900)?'300 0 900 720':'0 0 1280 720')}
      guideSection.addEventListener('wx-guide-exit',()=>{if(memoryMode)restartRoute();else if(state.mode==='video')toggleVideoMode()});
      window.addEventListener('resize',resize);resize();filterSpots();updateScene();document.querySelector('#wx-guide-back').addEventListener('click',event=>{if(memoryMode){event.preventDefault();event.stopImmediatePropagation();restartRoute()}},true);
    })();
  
document.querySelectorAll('#wx-mobile-tiles .wx-window[data-window]').forEach(group=>{const hit=document.createElementNS('http://www.w3.org/2000/svg','rect');hit.setAttribute('x','68');hit.setAttribute('y','78');hit.setAttribute('width','624');hit.setAttribute('height','494');hit.setAttribute('fill','transparent');hit.setAttribute('pointer-events','all');hit.setAttribute('class','wx-hit');group.appendChild(hit)});
