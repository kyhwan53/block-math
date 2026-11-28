/* =========================================================
   보상: 블록·경험치·건축가 등급 / 배지 / 곱셈구구 정복표 / 섬 메달
         오늘의 미션 / 출석 도장판 / 블록봇 부품 / 보물 상자 / 학습 통계 / 사용 시간
   ========================================================= */
const RANKS = [
  {xp:0,    n:'견습 건축가',   e:'🔨'},
  {xp:100,  n:'꼬마 건축가',   e:'🧱'},
  {xp:300,  n:'건축가',        e:'🏗️'},
  {xp:700,  n:'마스터 건축가', e:'🏆'},
  {xp:1500, n:'전설의 건축가', e:'👑'},
];
const RANK_GIFTS  = [null, 'hat:helmet', 'extra:scarf', 'extra:cape', 'hat:crown'];
const ATT_GIFTS   = ['skin:gold', 'hat:party', 'extra:glasses', 'hat:flower', 'skin:night'];
const CHEST_PARTS = ['skin:ocean', 'skin:forest', 'skin:grape', 'hat:cap', 'hat:beanie', 'extra:bowtie'];
const RARE_PARTS  = ['skin:gold', 'hat:crown', 'extra:cape'];

/* ---------- 블록 · 경험치 · 등급 ---------- */
// 블록은 마을을 지을 때 쓰는 돈, 경험치는 지금까지 모은 블록 전체 (줄지 않음)
function gain(n){ if(n > 0){ S.blocks += n; S.xp += n; } }
const rankIdx = (xp = S.xp) => RANKS.reduce((r, k, i) => xp >= k.xp ? i : r, 0);
function rankInfo(){
  const i = rankIdx(), cur = RANKS[i], next = RANKS[i+1];
  return {i, cur, next, prog: next ? (S.xp - cur.xp) / (next.xp - cur.xp) : 1};
}
// 등급이 올랐으면 선물을 주고 새 등급을 돌려줌 (축하는 부른 쪽에서)
function checkRank(){
  const i = rankIdx();
  if(i <= S.rankSeen) return null;
  for(let k = S.rankSeen + 1; k <= i; k++) if(RANK_GIFTS[k]) givePart(RANK_GIFTS[k], 1200);
  S.rankSeen = i; save();
  return RANKS[i];
}

/* ---------- 블록봇 부품 ---------- */
const lookWith = id => { const [k, v] = id.split(':'); return {...S.bot, [k]: v}; };
const botMini = id => `<span class="mini-bot">${botSVG(lookWith(id))}</span>`;
function givePart(id, delay = 0){
  if(S.parts.includes(id)){ gain(15); setTimeout(()=>toast('🧱 블록 +15!', 'var(--orange)'), delay); return false; }
  S.parts.push(id);
  setTimeout(()=>{ toast(`${botMini(id)} 블록봇 새 부품: <b>${PART[id].n}</b>!`, 'var(--blue)'); SFX.badge(); }, delay);
  return true;
}

/* ---------- 보물 상자 ---------- */
function rollReward(gold){
  const missing = STICKERS.filter(s => !S.stickers.includes(s.id));
  const parts = CHEST_PARTS.filter(p => !S.parts.includes(p)), rare = RARE_PARTS.filter(p => !S.parts.includes(p));
  const pickSticker = () => {
    const w = missing.map(s => s.r ? (gold ? 2.5 : .5) : 1);
    let t = Math.random() * w.reduce((x,y)=>x+y,0);
    for(let i=0;i<missing.length;i++){ t -= w[i]; if(t <= 0) return missing[i]; }
    return missing[missing.length-1];
  };
  const r = Math.random();
  if(gold){
    if(rare.length && r < .12) return {part:pick(rare), blocks:rnd(3,6)};
    if(parts.length && r < .35) return {part:pick(parts), blocks:rnd(3,6)};
    return {sticker: missing.length ? pickSticker() : null, blocks: rnd(5,10) + (missing.length ? 0 : 10)};
  }
  if(parts.length && r < .18) return {part:pick(parts), blocks:0};
  if(missing.length && r < .55) return {sticker:pickSticker(), blocks:0};
  return {blocks:rnd(3,8)};
}
function applyReward(r){
  let h = '';
  if(r.sticker){ S.stickers.push(r.sticker.id); h += `<div class="big">${r.sticker.e}</div><div>새 스티커! <b>${r.sticker.n}</b>${r.sticker.r ? ' ✨희귀✨' : ''}</div>`; }
  if(r.part){ S.parts.push(r.part); h += `<div class="big">${botMini(r.part)}</div><div>블록봇 새 부품! <b>${PART[r.part].n}</b></div>`; }
  if(r.blocks){
    gain(r.blocks);
    h += (r.sticker || r.part) ? `<div>블록도 +${r.blocks}개!</div>` : `<div class="big">🧱</div><div>블록 <b>+${r.blocks}</b>개!</div>`;
  }
  return h;
}

/* ---------- 곱셈구구 정복표 / 섬 메달 ---------- */
const danDone = () => [2,3,4,5,6,7,8,9].filter(d => (S.dan[d]||0) >= DAN_GOAL).length;
const medals = () => UNITS.filter(u => S.units[u.id].medal).length;
function recordDan(p){
  if(p.u !== 'mul' || p.op !== '×' || p.a > 9) return;
  S.dan[p.a] = (S.dan[p.a] || 0) + 1;
  if(S.dan[p.a] === DAN_GOAL) setTimeout(()=>{ toast(`✖️ <b>${p.a}단 정복!</b> 구구단표에 금도장 🥇`, 'var(--orange)'); SFX.badge(); }, 900);
}

/* ---------- 배지 (업적) ---------- */
const BADGES = [
  {id:'first',    e:'🎯', n:'첫 정답',       d:'처음으로 문제를 맞혔어요',            t:()=>S.totalCorrect >= 1},
  {id:'solve100', e:'💯', n:'문제 100개',    d:'문제를 100개 풀었어요',              t:()=>S.totalSolved >= 100},
  {id:'solve500', e:'🧠', n:'문제 500개',    d:'문제를 500개 풀었어요',              t:()=>S.totalSolved >= 500},
  {id:'solve1000',e:'🚀', n:'문제 1000개',   d:'문제를 1000개 풀었어요',             t:()=>S.totalSolved >= 1000},
  {id:'combo5',   e:'🔥', n:'5콤보',         d:'5문제를 연속으로 맞혔어요',          t:()=>S.bestCombo >= 5},
  {id:'combo10',  e:'☄️', n:'10콤보',        d:'10문제를 연속으로 맞혔어요',         t:()=>S.bestCombo >= 10},
  {id:'perfect',  e:'🌟', n:'완벽한 한 판',   d:'한 판 10문제를 모두 한 번에 맞혔어요', t:()=>S.perfectRounds >= 1},
  {id:'rounds10', e:'🎮', n:'10판 완주',     d:'10판을 끝까지 했어요',                t:()=>S.rounds >= 10},
  {id:'rounds50', e:'🏃', n:'50판 완주',     d:'50판을 끝까지 했어요',                t:()=>S.rounds >= 50},
  {id:'retry10',  e:'💪', n:'포기는 없다',    d:'다시 도전 문제를 10번 맞혔어요',      t:()=>S.retryWins >= 10},
  {id:'islands',  e:'🗺️', n:'탐험가',         d:'섬 5곳에서 문제를 풀었어요',          t:()=>UNITS.filter(u => S.units[u.id].rounds > 0).length >= 5},
  {id:'dan1',     e:'✖️', n:'구구단 첫 정복', d:'곱셈구구 한 단을 정복했어요',         t:()=>danDone() >= 1},
  {id:'dan8',     e:'🏅', n:'구구단 박사',    d:'곱셈구구 2~9단을 모두 정복했어요',    t:()=>danDone() >= 8},
  {id:'clock',    e:'🕰️', n:'시계 박사',      d:'시계 탑 메달을 받았어요',             t:()=>S.units.clock.medal},
  {id:'money',    e:'💰', n:'시장 대장',      d:'시장 거리 메달을 받았어요',           t:()=>S.units.money.medal},
  {id:'medal1',   e:'🥇', n:'첫 메달',        d:'섬 메달을 처음 받았어요',             t:()=>medals() >= 1},
  {id:'medal5',   e:'🎖️', n:'메달 5개',       d:'섬 메달을 5개 모았어요',              t:()=>medals() >= 5},
  {id:'medalAll', e:'👑', n:'왕국 정복',      d:'모든 섬의 메달을 모았어요',           t:()=>medals() >= UNITS.length},
  {id:'att7',     e:'📅', n:'7일 출석',       d:'7일 동안 공부했어요',                 t:()=>S.att.days.length >= 7},
  {id:'att30',    e:'🗓️', n:'30일 출석',      d:'30일 동안 공부했어요',                t:()=>S.att.days.length >= 30},
  {id:'mission',  e:'✅', n:'미션 완료',      d:'오늘의 미션 3개를 모두 끝냈어요',     t:()=>S.allMissionDays >= 1},
  {id:'mission7', e:'🎁', n:'미션 7일',       d:'미션을 모두 끝낸 날이 7일',           t:()=>S.allMissionDays >= 7},
  {id:'build1',   e:'🏠', n:'첫 건물',        d:'마을에 첫 건물을 지었어요',           t:()=>S.village.length >= 1},
  {id:'build10',  e:'🏘️', n:'작은 마을',      d:'건물을 10채 지었어요',                t:()=>S.village.length >= 10},
  {id:'castle',   e:'🏰', n:'성 주인',        d:'마을에 성을 지었어요',                t:()=>S.village.some(v => v.b === 'castle')},
  {id:'rank2',    e:'🏗️', n:'건축가',         d:'건축가 등급이 되었어요',              t:()=>rankIdx() >= 2},
  {id:'rank4',    e:'👷', n:'전설의 건축가',  d:'최고 등급이 되었어요',                t:()=>rankIdx() >= 4},
  {id:'speed15',  e:'⚡', n:'번개 손',        d:'스피드 퀴즈에서 15문제를 맞혔어요',   t:()=>S.bestSpeed >= 15},
  {id:'speed25',  e:'🌩️', n:'천둥 손',        d:'스피드 퀴즈에서 25문제를 맞혔어요',   t:()=>S.bestSpeed >= 25},
  {id:'stickers', e:'📒', n:'스티커 수집가',   d:'스티커를 모두 모았어요',              t:()=>S.stickers.length >= STICKERS.length},
  {id:'dress',    e:'🤖', n:'멋쟁이 블록봇',   d:'블록봇 부품을 10개 더 모았어요',      t:()=>S.parts.length >= 13},
];
function checkBadges(){
  const got = BADGES.filter(b => !S.badges.includes(b.id) && b.t());
  got.forEach((b, k) => {
    S.badges.push(b.id);
    setTimeout(()=>{ toast(`<span class="tb">${b.e}</span> 새 배지! <b>${b.n}</b>`, 'var(--purple)'); SFX.badge(); }, 400 + k*900);
  });
  if(got.length) save();
  return got;
}

/* ---------- 오늘의 미션 ---------- */
function ensureDaily(){
  const d = todayStr();
  if(S.daily && S.daily.date === d) return S.daily;
  const open = UNITS.filter(u => isOpen(u.id));
  const main = pick([{type:'solve', target:pick([10,15,20])}, {type:'unit', u:pick(open.length ? open : UNITS).id, target:pick([5,8])}]);
  const pool = [{type:'combo', target:pick([3,5])}, {type:'stars', target:1}, {type:'build', target:1}];
  if(S.rounds >= 2) pool.push({type:'speed', target:1});
  if(S.retryBox.length) pool.push({type:'retry', target:1});
  S.daily = {date:d, missions:[main, ...shuffle(pool).slice(0,2)].map(m => ({...m, prog:0, done:false})),
             sec:(S.daily && S.daily.date === d) ? S.daily.sec : 0, extraMin:0, chest:false, opened:false};
  save();
  return S.daily;
}
function missionText(m){
  return {
    solve: `문제 ${m.target}개 풀기`,
    unit:  `${UNIT[m.u] ? UNIT[m.u].icon + ' ' + UNIT[m.u].short : ''} 문제 ${m.target}개 풀기`,
    combo: `${m.target}콤보 하기`,
    stars: '한 판에서 별 2개 이상 받기',
    build: '🏗 마을에 건물 하나 짓기',
    speed: '⚡ 스피드 퀴즈 한 번 하기',
    retry: '📦 다시 도전 문제 맞히기',
  }[m.type];
}
function missionEvent(type, n = 1, u){
  const D = ensureDaily();
  let changed = false;
  D.missions.forEach(m => {
    if(m.done) return;
    let hit = false;
    if(type === 'solve' && (m.type === 'solve' || (m.type === 'unit' && m.u === u))){ m.prog += n; hit = true; }
    else if(type === 'combo' && m.type === 'combo'){ if(n > m.prog){ m.prog = n; hit = true; } }
    else if(type !== 'solve' && type !== 'combo' && type === m.type){ m.prog += n; hit = true; }
    if(!hit) return;
    changed = true;
    if(m.prog >= m.target){
      m.prog = m.target; m.done = true; gain(5); S.missionsDone++;
      toast(`✅ 미션 완료! ${missionText(m)} <b>+5</b>`, 'var(--green)');
    }
  });
  if(changed && !D.chest && D.missions.every(m => m.done)){
    D.chest = true; S.allMissionDays++;
    setTimeout(()=>toast('🎁 오늘의 미션 끝! 홈에서 <b>미션 상자</b>를 열어 봐!', 'var(--orange)'), 1000);
  }
}

/* ---------- 출석 도장판 (하루 빠져도 초기화되지 않음) ---------- */
function stampToday(){
  const d = todayStr();
  if(S.att.days.includes(d)) return;
  S.att.days.push(d); if(S.att.days.length > 400) S.att.days.shift();
  S.att.board++;
  setTimeout(()=>toast(`📅 출석 도장 쾅! <b>${S.att.board}/7</b>`, 'var(--blue)'), 600);
  if(S.att.board >= 7){
    S.att.board = 0; S.att.boards++;
    const g = ATT_GIFTS.find(p => !S.parts.includes(p));
    setTimeout(()=>{ banner('📅 도장판 완성!', 'var(--blue)'); confetti(60); }, 1500);
    if(g) givePart(g, 2200); else { gain(30); setTimeout(()=>toast('🧱 블록 +30!', 'var(--orange)'), 2200); }
  }
}

/* ---------- 보호자용 학습 통계 ---------- */
// 문제 유형별로, 처음 시도에서 틀린 횟수를 모음
function recordKind(p, wrongFirst){
  const k = `${p.u}|${p.kind}`, v = S.kindStats[k] || (S.kindStats[k] = {t:0, w:0});
  v.t++; if(wrongFirst) v.w++;
}

/* ---------- 하루 사용 시간 ---------- */
function startTimeTracking(){
  setInterval(() => {
    if(document.visibilityState !== 'visible') return;
    const D = ensureDaily(); D.sec += 10;
    if(D.sec % 60 === 0) save();
  }, 10000);
}
const timeUp = () => { const D = ensureDaily(); return S.limitMin > 0 && D.sec >= (S.limitMin + D.extraMin) * 60; };
