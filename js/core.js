/* =========================================================
   블록 수학 왕국 — 공통: 데이터 / 저장 / 도우미 / 효과음
   (스크립트 순서: core → art → problems → rewards → quiz → screens)
   ========================================================= */
const KEY = 'blockMathKingdom.v1';

/* ---------- 섬(단원) ---------- */
// 순서대로 열린다: 앞 섬에서 별 UNLOCK_STARS개를 모으면 다음 섬이 열림 (2~3학년 교육과정 순서)
const UNITS = [
  {id:'add',     name:'덧셈 섬',   short:'덧셈',   icon:'🏝️', color:'#1e88e5',
   levels:['10 이하','받아올림 있는 한 자리','두 자리 (받아올림 없음)','두 자리 (받아올림 있음)','세 자리']},
  {id:'sub',     name:'뺄셈 섬',   short:'뺄셈',   icon:'🌋', color:'#ef4136',
   levels:['10 이하','받아내림 있는 십몇 빼기','두 자리 (받아내림 없음)','두 자리 (받아내림 있음)','세 자리']},
  {id:'clock',   name:'시계 탑',   short:'시계',   icon:'🕰️', color:'#13a89e',
   levels:['몇 시 (정각)','몇 시 30분','5분 단위','1분 단위','몇 시간 후 · 걸린 시간']},
  {id:'shape',   name:'도형 광장', short:'도형',   icon:'🔷', color:'#5865f2',
   levels:['도형 이름','꼭짓점 · 변 세기','직각 · 정사각형 · 직사각형','변과 꼭짓점 계산']},
  {id:'mul',     name:'곱셈 산',   short:'곱셈',   icon:'⛰️', color:'#ff8a1f',
   levels:['2단·5단','3단·4단','2~5단 섞기','6단·7단','8단·9단','6~9단 섞기','2~9단 모두','두 자리 × 한 자리']},
  {id:'money',   name:'시장 거리', short:'돈',     icon:'🏪', color:'#d4930a',
   levels:['10원 · 100원 세기','동전 섞어 세기','1000원 지폐까지','물건값 더하기','거스름돈']},
  {id:'pattern', name:'규칙 동굴', short:'규칙',   icon:'🧩', color:'#8e5bd6',
   levels:['모양 규칙','수 규칙 (커지기)','수 규칙 (작아지기 · 빈칸)','큰 수 · 두 배 규칙','번갈아 바뀌는 규칙']},
  {id:'measure', name:'측정 공방', short:'측정',   icon:'📏', color:'#b86b2c',
   levels:['자로 길이 재기','자 중간부터 재기','m와 cm','길이 더하기 · 빼기','무게(kg·g) · 들이(L·mL)']},
  {id:'div',     name:'나눗셈 숲', short:'나눗셈', icon:'🌳', color:'#3cb44b',
   levels:['똑같이 나누기 (그림)','÷2, ÷5','÷3, ÷4','÷6, ÷7','÷8, ÷9','모두 섞기']},
  {id:'frac',    name:'분수 빵집', short:'분수',   icon:'🍕', color:'#ef5da8',
   levels:['그림 보고 분수 읽기','분모 · 분자','분모가 같은 분수 비교','단위분수 비교']},
];
const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
const ARITH = ['add','sub','mul','div'];
const UNLOCK_STARS = 6;
const RETRY_MAX = 30;
const DAN_GOAL = 10;            // 곱셈구구 한 단을 한 번에 10번 맞히면 정복

/* ---------- 마을 건물 ---------- */
const BUILDINGS = [
  {id:'flower',   e:'🌷', n:'꽃밭',      cost:5},
  {id:'tree',     e:'🌳', n:'나무',      cost:10},
  {id:'dog',      e:'🐕', n:'강아지',    cost:15},
  {id:'house',    e:'🏠', n:'집',        cost:20},
  {id:'fountain', e:'⛲', n:'분수',      cost:30},
  {id:'shop',     e:'🏪', n:'가게',      cost:40},
  {id:'bridge',   e:'🌉', n:'다리',      cost:50},
  {id:'school',   e:'🏫', n:'학교',      cost:80},
  {id:'tower',    e:'🗼', n:'탑',        cost:100},
  {id:'wheel',    e:'🎡', n:'관람차',    cost:150},
  {id:'stadium',  e:'🏟️', n:'경기장',    cost:200},
  {id:'castle',   e:'🏰', n:'성',        cost:300},
  {id:'rocket',   e:'🚀', n:'로켓',      cost:500},
  {id:'city',     e:'🏙️', n:'블록 도시', cost:800},
];
const BLD = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));

/* ---------- 블록봇 부품 ---------- */
const PARTS = [
  {id:'skin:classic', n:'기본'},   {id:'skin:ocean', n:'바다'},  {id:'skin:forest', n:'숲'},
  {id:'skin:grape', n:'포도'},     {id:'skin:night', n:'밤하늘'}, {id:'skin:gold', n:'황금', r:1},
  {id:'hat:none', n:'없음'},       {id:'hat:cap', n:'야구 모자'}, {id:'hat:beanie', n:'털모자'},
  {id:'hat:party', n:'고깔모자'},  {id:'hat:helmet', n:'안전모'}, {id:'hat:flower', n:'꽃'},
  {id:'hat:crown', n:'왕관', r:1},
  {id:'extra:none', n:'없음'},     {id:'extra:bowtie', n:'나비넥타이'}, {id:'extra:scarf', n:'목도리'},
  {id:'extra:glasses', n:'안경'},  {id:'extra:cape', n:'망토', r:1},
];
const PART = Object.fromEntries(PARTS.map(p => [p.id, p]));

const STICKERS = [
  {id:'rocket',e:'🚀',n:'로켓'},{id:'dino',e:'🦕',n:'공룡'},{id:'castle',e:'🏰',n:'성'},{id:'octo',e:'🐙',n:'문어'},
  {id:'rainbow',e:'🌈',n:'무지개'},{id:'donut',e:'🍩',n:'도넛'},{id:'ball',e:'⚽',n:'축구공'},{id:'guitar',e:'🎸',n:'기타'},
  {id:'whale',e:'🐳',n:'고래'},{id:'lion',e:'🦁',n:'사자'},{id:'train',e:'🚂',n:'기차'},{id:'icecream',e:'🍦',n:'아이스크림'},
  {id:'balloon',e:'🎈',n:'풍선'},{id:'cactus',e:'🌵',n:'선인장'},{id:'turtle',e:'🐢',n:'거북이'},{id:'penguin',e:'🐧',n:'펭귄'},
  {id:'melon',e:'🍉',n:'수박'},{id:'volcano',e:'🌋',n:'화산'},{id:'robot',e:'🤖',n:'로봇'},{id:'trex',e:'🦖',n:'티라노'},
  {id:'unicorn',e:'🦄',n:'유니콘',r:1},{id:'ufo',e:'🛸',n:'비행접시',r:1},{id:'crown',e:'👑',n:'왕관',r:1},{id:'gem',e:'💎',n:'보석',r:1},
];
const COLORS = ['#ef4136','#1e88e5','#ffc93c','#3cb44b','#ff8a1f','#8e5bd6'];

/* ---------- 저장 데이터 ---------- */
const DEFAULT = {
  name:'민수', villageName:'', blocks:0, xp:0, stickers:[], bestRound:0, bestCombo:0,
  totalSolved:0, totalCorrect:0, rounds:0, sound:true, history:[],
  units:{}, retryBox:[], allOpen:false, lastUnit:'add',
  village:[], bot:{skin:'classic', hat:'none', extra:'none'}, parts:['skin:classic','hat:none','extra:none'],
  badges:[], dan:{}, kindStats:{}, retryWins:0, perfectRounds:0, missionsDone:0, allMissionDays:0,
  daily:null, att:{days:[], board:0, boards:0},
  bestSpeed:0, speedPlays:0, off:[], limitMin:0, rankSeen:0,
};
const starsOf = c => c >= 9 ? 3 : c >= 6 ? 2 : 1;

function normalize(s){
  s.units = s.units || {};
  UNITS.forEach(u => {
    const st = s.units[u.id] = Object.assign({lv:1, recent:[], stars:0, rounds:0, medal:false}, s.units[u.id]);
    st.lv = Math.min(Math.max(1, st.lv|0), u.levels.length);
  });
  // 1단계 데이터: 덧셈·뺄셈이 레벨 하나를 같이 썼음
  if(s.level !== undefined){
    s.units.add.lv = s.units.sub.lv = Math.min(Math.max(1, s.level|0), 5);
    s.units.add.stars = (s.history || []).reduce((t, h) => t + starsOf(h.c), 0);
    s.units.add.rounds = (s.history || []).length;
    delete s.level; delete s.recent;
  }
  // 1~2단계 데이터: 블록이 모이면 저절로 지어지던 건물 → 마을에 그대로 세워 줌
  if(s.builtCount > 0){
    ['house','tree','bridge','tower','castle','rocket','city'].slice(0, s.builtCount)
      .forEach((b, i) => s.village.push({b, i: i*2 + 7}));
  }
  delete s.builtCount;
  ['retryBox','village','badges','stickers','parts','off','history'].forEach(k => { if(!Array.isArray(s[k])) s[k] = []; });
  ['skin:classic','hat:none','extra:none'].forEach(p => { if(!s.parts.includes(p)) s.parts.push(p); });
  s.bot = Object.assign({skin:'classic', hat:'none', extra:'none'}, s.bot);
  s.att = Object.assign({days:[], board:0, boards:0}, s.att);
  if(!UNIT[s.lastUnit]) s.lastUnit = 'add';
  return s;
}
const fresh = () => normalize(JSON.parse(JSON.stringify(DEFAULT)));
function load(){
  try{
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    const s = Object.assign(fresh(), raw);
    if(raw.xp === undefined) s.xp = s.blocks || 0;          // 경험치가 생기기 전 기록
    return normalize(s);
  }catch(e){ return fresh(); }
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
let S = load();

// 섬이 열렸는가: 첫 섬 / '모든 섬 열기' / 이미 해 본 섬 / 바로 앞 '켜진' 섬에서 별 6개
function prevOn(id){
  for(let j = UNITS.findIndex(u => u.id === id) - 1; j >= 0; j--) if(!S.off.includes(UNITS[j].id)) return UNITS[j];
  return null;
}
function isOpen(id){
  if(S.off.includes(id)) return false;
  if(S.allOpen || S.units[id].rounds > 0) return true;
  const p = prevOn(id);
  return !p || S.units[p.id].stars >= UNLOCK_STARS;
}
const totalStars = () => UNITS.reduce((t, u) => t + S.units[u.id].stars, 0);

/* =========================================================
   도우미
   ========================================================= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const shuffle = arr => { for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; };
const todayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function hasBatchim(w){ const c = String(w).charCodeAt(String(w).length-1) - 0xAC00; return c>=0 && c<11172 && c%28!==0; }
const iga = w => w + (hasBatchim(w) ? '이' : '가');
const eulreul = w => w + (hasBatchim(w) ? '을' : '를');
const callName = () => S.name + (hasBatchim(S.name) ? '아' : '야');     // 민수야 / 준혁아
const nameSubj = () => S.name + (hasBatchim(S.name) ? '이는' : '는');   // 민수는 / 준혁이는
const nameHo   = () => S.name + (hasBatchim(S.name) ? '이' : '');       // 민수 / 준혁이
const villageName = () => S.villageName || `${S.name}의 마을`;              // 이름을 안 정하면 '민수의 마을'
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* =========================================================
   효과음 (Web Audio로 합성)
   ========================================================= */
let actx = null;
function tone(freq, dur, type='sine', when=0, vol=.18){
  if(!S.sound) return;
  try{
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if(actx.state === 'suspended') actx.resume();
    const t = actx.currentTime + when;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t+.01);
    g.gain.exponentialRampToValueAtTime(.0001, t+dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t+dur+.03);
  }catch(e){}
}
const SFX = {
  tap:     () => tone(620,.05,'square',0,.04),
  correct: () => { tone(784,.12,'triangle'); tone(1047,.2,'triangle',.1); },
  block:   i  => tone(880 + (i%8)*70,.07,'square',0,.05),
  wrong:   () => { tone(330,.16,'sine',0,.14); tone(262,.22,'sine',.13,.14); },
  combo:   () => [523,659,784,1047,1319].forEach((f,i)=>tone(f,.16,'triangle',i*.07)),
  levelup: () => [392,523,659,784,1047].forEach((f,i)=>tone(f,.22,'square',i*.09,.08)),
  star:    i  => tone(880 + i*220,.3,'triangle'),
  knock:   () => tone(170,.09,'square',0,.12),
  open:    () => [659,784,988,1319,1568].forEach((f,i)=>tone(f,.25,'triangle',i*.06)),
  badge:   () => [784,988,1175,1568].forEach((f,i)=>tone(f,.18,'triangle',i*.08,.12)),
  place:   () => { tone(220,.08,'square',0,.1); tone(440,.12,'triangle',.07); },
  tick:    () => tone(1200,.03,'square',0,.03),
};
