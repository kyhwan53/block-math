/* =========================================================
   문제 풀기: 한 판(10문제) / 스피드 퀴즈(60초) / 결과 + 보물 상자
   ========================================================= */
const ROUND = 10;
const SPEED_SEC = 60;
let R = null, speedTimer = null;

/* ---------- 다시 도전 상자 (처음에 틀린 문제) ---------- */
const sameQ = (x, p) => x.u === p.u && x.key === p.key;
function addRetry(p){
  if(S.retryBox.some(x => sameQ(x, p))) return;
  const {retry, ...q} = p;
  S.retryBox.push(q);
  if(S.retryBox.length > RETRY_MAX) S.retryBox.shift();
}
function removeRetry(p){ S.retryBox = S.retryBox.filter(x => !sameQ(x, p)); }

/* ---------- 한 판 ---------- */
function startRound(u = S.lastUnit){
  if(timeUp()) return showTimeUp();
  if(!UNIT[u] || !isOpen(u)) u = (UNITS.find(x => isOpen(x.id)) || UNITS[0]).id;
  S.lastUnit = u; save();
  // 다시 도전 문제를 최대 3개, 첫 문제가 아닌 자리에 섞어 넣기
  const plan = Array(ROUND).fill(null);
  const box = shuffle(S.retryBox.filter(x => x.u === u)).slice(0, 3);
  shuffle([1,2,3,4,5,6,7,8,9]).slice(0, box.length).forEach((at, i) => plan[at] = box[i]);
  R = {u, plan, startLv:S.units[u].lv, i:0, firstCorrect:0, blocks:0, combo:0, maxCombo:0, results:[], seen:new Set(box.map(x => x.key)), input:'', locked:false};
  enterQuiz(false);
  nextProblem();
}
function enterQuiz(speed){
  clearInterval(speedTimer);
  shownBlocks = S.blocks; updateCounter();
  $('#quiz').classList.toggle('speed', speed);
  $('#quizBot').innerHTML = botSVG();
  show('quiz'); renderCombo();
}
function nextProblem(){
  if(R.i >= ROUND) return endRound();
  let p = R.plan[R.i];
  if(p) p = Object.assign({}, p, {retry:true});
  else {
    let tries = 0;
    do { p = makeProblem(R.u, S.units[R.u].lv); } while(R.seen.has(p.key) && ++tries < 15);
    R.seen.add(p.key);
  }
  showProblem(p, p.retry ? `📦 다시 도전! · ${p.title}` : p.title);
  renderProgress();
  say('#quizBubble', p.retry ? '지난번에 어려웠던 문제야. 이번엔 할 수 있어!'
    : pick(['천천히 생각해 봐!', '할 수 있어!', '이번 문제도 풀어 보자!', '블록이 기다리고 있어!']));
}
function showProblem(p, title){
  R.cur = p; R.attempt = 0; R.input = ''; R.locked = false;
  $('#card').classList.remove('correct','shake');
  const qt = $('#qType');
  qt.textContent = title;
  qt.classList.toggle('retry', !!p.retry);
  $('#qBody').innerHTML = p.html;
  const h = $('#hint'); h.classList.remove('on'); h.innerHTML = '';
  renderInput();
}
function renderProgress(){
  let h = '';
  for(let i=0;i<ROUND;i++){
    const r = R.results[i];
    if(r === 'ok')         h += `<div class="pslot ok brk" style="--c:${COLORS[i%6]}"></div>`;
    else if(r === 'retry') h += `<div class="pslot retry brk" style="--c:${COLORS[i%6]}"></div>`;
    else if(r === 'miss')  h += `<div class="pslot miss brk"></div>`;
    else h += `<div class="pslot${i===R.i ? ' cur' : ''}"></div>`;
  }
  $('#progress').innerHTML = h;
}
function renderCombo(){
  const c = $('#combo');
  c.textContent = R.combo >= 2 ? `🔥×${R.combo}` : '';
  c.classList.remove('hot'); void c.offsetWidth; if(R.combo >= 2) c.classList.add('hot');
}
const optLabel = (p, v) => (p.labels && p.labels[v]) || esc(v);
function renderInput(){
  const p = R.cur, area = $('#inputArea');
  if(p.input === 'num'){
    area.innerHTML = `<div class="numpad">
      ${[1,2,3,4,5,6,7,8,9].map(d=>`<button class="key" data-k="${d}">${d}</button>`).join('')}
      <button class="key del" data-k="del">⌫</button>
      <button class="key" data-k="0">0</button>
      <button class="key ok" data-k="ok">✔</button></div>`;
  } else if(p.input === 'choice'){
    const cs = ['var(--blue)','var(--orange)','var(--purple)','var(--green)'];
    const long = p.kind === 'shapes' ? ' emo' : p.opts.some(o => String(o).length > 4) ? ' txt' : '';
    area.innerHTML = `<div class="choices four${long}">${p.opts.map((o,i) =>
      `<button class="choice" style="--c:${cs[i]}" data-k="${esc(o)}">${optLabel(p, o)}</button>`).join('')}</div>`;
  } else if(p.input === 'cmp'){
    area.innerHTML = `<div class="choices cmp">
      <button class="choice" style="--c:var(--blue)" data-k="&gt;">&gt;</button>
      <button class="choice" style="--c:var(--orange)" data-k="&lt;">&lt;</button>
      <button class="choice" style="--c:var(--purple)" data-k="=">=</button></div>`;
  } else {
    area.innerHTML = `<div class="choices ox">
      <button class="choice" style="--c:var(--blue)" data-k="O">O</button>
      <button class="choice" style="--c:var(--red)" data-k="X">X</button></div>`;
  }
}
function setSlot(html){ const s = $('#slot'); if(s) s.innerHTML = html; }
function updateSlot(){ setSlot(esc(R.input || R.cur.empty)); }
const keyBtn = k => $$('#inputArea [data-k]').find(b => b.dataset.k === k);

function handleKey(k){
  if(!R || R.locked) return;
  const p = R.cur;
  if(p.input === 'num'){
    SFX.tap();
    if(k === 'del'){ R.input = R.input.slice(0,-1); updateSlot(); }
    else if(k === 'ok'){
      if(!R.input){ say('#quizBubble', '숫자를 먼저 눌러 줘!'); return; }
      submit(String(Number(R.input)));
    }
    else if(/^\d$/.test(k) && R.input.length < 4){ R.input = (R.input === '0' ? '' : R.input) + k; updateSlot(); }
  } else if(p.input === 'choice' && p.opts.includes(k)){
    const btn = keyBtn(k); if(btn && btn.disabled) return;
    SFX.tap(); setSlot(optLabel(p, k)); submit(k);
  } else if(p.input === 'cmp' && ['>','<','='].includes(k)){
    SFX.tap(); setSlot(esc(k)); submit(k);
  } else if(p.input === 'ox' && ['O','X'].includes(k)){
    SFX.tap(); submit(k);
  }
}
$('#inputArea').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if(b && !b.disabled) handleKey(b.dataset.k);
});
document.addEventListener('keydown', e => {
  if(!$('#quiz').classList.contains('active') || !$('#modal').hidden) return;
  const k = e.key;
  if(/^\d$/.test(k)) handleKey(k);
  else if(k === 'Backspace') handleKey('del');
  else if(k === 'Enter'){ if(R && R.locked && $('#nextBtn')) $('#nextBtn').click(); else handleKey('ok'); }
  else if(['>','<','='].includes(k)) handleKey(k);
  else if(k.toUpperCase() === 'O' || k.toUpperCase() === 'X') handleKey(k.toUpperCase());
});

function submit(val){
  if(R.locked) return;
  const ok = val === R.cur.answer;
  if(R.speed) return speedAnswer(ok);
  if(R.attempt === 0) recordKind(R.cur, !ok);
  if(ok) onCorrect(); else onWrong(val);
}

function onCorrect(){
  R.locked = true;
  const p = R.cur, first = R.attempt === 0, u = R.u;
  const retryWin = first && p.retry;
  let total = first ? earnFor(u, p.lv) : 1, lvChange = null, comboBonus = 0;
  if(first){
    R.combo++; R.maxCombo = Math.max(R.maxCombo, R.combo); R.firstCorrect++;
    S.totalCorrect++;
    if(!p.retry) lvChange = pushRecent(u, true);     // 복습 문제는 레벨에 넣지 않음
    comboBonus = {3:2, 5:3, 7:4, 10:5}[R.combo] || 0;
    recordDan(p);
  }
  if(retryWin){ removeRetry(p); S.retryWins++; }
  S.totalSolved++;
  R.results[R.i] = first ? 'ok' : 'retry';

  const slot = $('#slot');
  setSlot(optLabel(p, p.answer)); if(slot) slot.classList.add('good');
  $('#card').classList.add('correct');
  SFX.correct();
  setBot('#quizBot', 'happy', 1500);
  say('#quizBubble', retryWin ? `이제 완벽해, ${callName()}!`
    : first ? pick([`${nameHo()} 최고!`, '천재 건축가!', '블록 장인이다!', '정답! 멋져!', '우와, 대단해!', `${callName()}, 완벽해!`, '척척박사!'])
    : pick(['다시 해서 맞혔어! 멋져!', '포기하지 않았구나! 최고!']));
  renderProgress(); renderCombo();

  flyBlocks(total, slot || $('#qBody'));
  // 보너스 연출은 차례대로 하나씩
  const extras = [];
  if(comboBonus) extras.push({t:`🔥 ${R.combo}콤보! +${comboBonus}`, n:comboBonus, c:'var(--orange)', s:SFX.combo, f:30});
  if(retryWin)   extras.push({t:'💪 이제 완벽해! +2', n:2, c:'var(--green)', s:SFX.combo, f:30});
  if(lvChange === 'up') extras.push({t:`⬆ ${UNIT[u].short} 레벨 ${S.units[u].lv} 달성! +3`, n:3, c:'var(--purple)', s:SFX.levelup, f:50});
  extras.forEach((x, k) => {
    total += x.n;
    setTimeout(()=>{ banner(x.t, x.c); x.s(); confetti(x.f); flyBlocks(x.n, $('#card')); }, 650 + k*950);
  });
  R.blocks += total; gain(total);
  missionEvent('solve', 1, u);
  if(first) missionEvent('combo', R.combo);
  if(retryWin) missionEvent('retry');
  save();
  setTimeout(()=>{ if(R && !R.speed){ R.i++; nextProblem(); } }, extras.length ? 1300 + extras.length*950 : 1300);
}

function onWrong(val){
  const p = R.cur;
  R.combo = 0; renderCombo();
  if(R.attempt === 0){
    if(!p.retry) pushRecent(R.u, false);   // 레벨 다운은 조용히
    addRetry(p);                           // 다음 판에 다시 도전
  }
  SFX.wrong();
  const card = $('#card'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  setBot('#quizBot', 'think', 0);

  // 숫자 입력·객관식은 힌트를 보고 한 번 더
  if((p.input === 'num' || p.input === 'choice') && R.attempt === 0){
    R.attempt = 1; R.input = ''; updateSlot();
    if(p.input === 'choice'){ const btn = keyBtn(val); if(btn){ btn.disabled = true; btn.classList.add('off'); } }
    say('#quizBubble', '괜찮아! 힌트를 보고 다시 해 보자!');
    const h = $('#hint'); h.innerHTML = p.hint || ''; h.classList.add('on');
    save(); return;
  }
  // 두 번째 오답(또는 기호/OX 오답) → 정답 알려주고 다음으로
  R.locked = true; R.results[R.i] = 'miss'; S.totalSolved++;
  missionEvent('solve', 1, R.u); save();
  setSlot(optLabel(p, p.answer)); const slot = $('#slot'); if(slot) slot.classList.add('reveal');
  const h = $('#hint'); h.innerHTML = p.explain || ''; h.classList.add('on');
  say('#quizBubble', `정답을 확인하고, 다음 문제는 꼭 맞혀 보자!`);
  renderProgress();
  $('#inputArea').innerHTML = `<div class="next-wrap"><button class="btn big" style="--c:var(--blue)" id="nextBtn">다음 문제 ▶</button></div>`;
  $('#nextBtn').onclick = () => { setBot('#quizBot', null); R.i++; nextProblem(); };
}

/* ---------- 스피드 퀴즈: 60초 동안 계산 문제 최대한 많이 ---------- */
const speedOpen = () => S.allOpen || S.rounds >= 2;
function startSpeed(){
  if(timeUp()) return showTimeUp();
  const us = ARITH.filter(id => isOpen(id));
  R = {speed:true, us: us.length ? us : ['add'], score:0, tried:0, combo:0, maxCombo:0, seen:new Set(), input:'', locked:false, end: Date.now() + SPEED_SEC*1000};
  enterQuiz(true);
  nextSpeed(); renderTimer();
  speedTimer = setInterval(() => {
    if(!R || !R.speed){ clearInterval(speedTimer); return; }
    renderTimer();
    if(Date.now() >= R.end) endSpeed();
  }, 250);
}
function renderTimer(){
  const left = Math.max(0, R.end - Date.now());
  $('#progress').innerHTML = `<div class="timer"><div class="timer-fill" style="width:${left/(SPEED_SEC*10)}%"></div><span>⚡ ${Math.ceil(left/1000)}초 · ${R.score}문제</span></div>`;
}
function nextSpeed(){
  let p, tries = 0;
  do { const u = pick(R.us); p = makeProblem(u, Math.max(1, S.units[u].lv - 1), 'calc'); } while(R.seen.has(p.key) && ++tries < 15);
  R.seen.add(p.key);
  showProblem(p, '⚡ 스피드 퀴즈');
}
function speedAnswer(ok){
  R.locked = true; R.tried++; S.totalSolved++;
  const p = R.cur, slot = $('#slot');
  missionEvent('solve', 1, p.u);
  if(ok){
    R.score++; R.combo++; R.maxCombo = Math.max(R.maxCombo, R.combo); S.totalCorrect++;
    missionEvent('combo', R.combo);
    if(slot) slot.classList.add('good');
    SFX.correct(); flyBlocks(1, slot || $('#qBody'));
    say('#quizBubble', pick(['좋아!', '빠르다!', '번개 같아!', '계속 가자!']));
  } else {
    R.combo = 0;
    setSlot(esc(p.answer)); if(slot) slot.classList.add('reveal');
    SFX.wrong();
    const card = $('#card'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  }
  renderCombo(); renderTimer();
  setTimeout(() => { if(R && R.speed && Date.now() < R.end) nextSpeed(); }, ok ? 350 : 900);
}
function endSpeed(){
  clearInterval(speedTimer);
  if(!R || !R.speed) return;
  const score = R.score, stars = score >= 20 ? 3 : score >= 12 ? 2 : 1;
  const newRecord = S.speedPlays > 0 && score > S.bestSpeed;
  S.bestSpeed = Math.max(S.bestSpeed, score); S.speedPlays++;
  S.bestCombo = Math.max(S.bestCombo, R.maxCombo);
  gain(score);
  S.history.push({d:todayStr(), u:'speed', c:score, t:R.tried, lv:0});
  if(S.history.length > 500) S.history.shift();
  missionEvent('speed'); stampToday(); save();
  R.locked = true;
  showResult({
    title: score ? `⚡ ${score}문제 성공, ${callName()}!` : `다음엔 더 빠르게, ${callName()}!`, stars, gold: stars === 3,
    pills: [`⚡ 맞힌 문제 <b>${score}</b>`, `<span class="mini-block brk"></span> 받은 블록 <b>+${score}</b>`, `🏆 최고 기록 <b>${S.bestSpeed}</b>`],
    lines: [newRecord ? '🏆 새 기록! 스피드 퀴즈 최고 기록이야!' : ''], banners: [], again: startSpeed,
  });
  R = null;
}

/* =========================================================
   결과 + 보물상자
   ========================================================= */
let chestTaps = 0, chestGold = false, againFn = null;
function endRound(){
  S.rounds++;
  const stars = starsOf(R.firstCorrect), u = UNIT[R.u], st = S.units[R.u];
  const openBefore = UNITS.filter(x => isOpen(x.id)).map(x => x.id);
  st.stars += stars; st.rounds++;
  const opened = UNITS.filter(x => isOpen(x.id) && !openBefore.includes(x.id));
  const medal = !st.medal && R.startLv === u.levels.length && stars >= 2;   // 최고 레벨에서 시작한 판이어야 메달
  if(medal) st.medal = true;
  if(R.firstCorrect === ROUND) S.perfectRounds++;
  const newRecord = S.rounds > 1 && R.blocks > S.bestRound;
  S.bestRound = Math.max(S.bestRound, R.blocks);
  S.bestCombo = Math.max(S.bestCombo, R.maxCombo);
  S.history.push({d:todayStr(), u:R.u, c:R.firstCorrect, t:ROUND, lv:st.lv});
  if(S.history.length > 500) S.history.shift();
  if(stars >= 2) missionEvent('stars');
  stampToday();
  save();
  showResult({
    title: stars === 3 ? `완벽해, ${callName()}! 🎉` : stars === 2 ? `정말 잘했어, ${callName()}!` : `끝까지 해냈어, ${callName()}!`,
    stars, gold: stars === 3,
    pills: [`✅ 맞힌 문제 <b>${R.firstCorrect}/${ROUND}</b>`, `<span class="mini-block brk"></span> 받은 블록 <b>+${R.blocks}</b>`,
            `🔥 최고 콤보 <b>${R.maxCombo}</b>`, `${u.icon} ${u.short} 레벨 <b>${st.lv}</b>`],
    lines: [newRecord ? '🏆 새 기록! 한 판에 블록을 제일 많이 모았어!' : '',
            medal ? `🥇 <b>${u.name}</b> 메달을 받았어! 최고 레벨 정복!` : '',
            ...opened.map(x => `${x.icon} <b>${iga(x.name)}</b> 열렸어! 지도에서 가 봐!`)],
    banners: [...(medal ? [[`🥇 ${u.short} 메달!`, 'var(--orange)']] : []), ...opened.map(x => [`${x.icon} ${x.name} 열림!`, x.color])],
    again: () => startRound(S.lastUnit),
  });
}

function showResult(o){
  $('#resTitle').textContent = o.title;
  $('#resStats').innerHTML = o.pills.map(x => `<div class="pill">${x}</div>`).join('');
  const rec = $('#record'), lines = o.lines.filter(Boolean);
  rec.classList.remove('on'); rec.innerHTML = lines.join('<br>');
  if(lines.length) rec.classList.add('on');
  $$('.star').forEach(s => s.classList.remove('on'));
  chestTaps = 0; chestGold = o.gold; againFn = o.again;
  const chest = $('#chest'); chest.className = 'chest'; chest.innerHTML = chestSVG(chestGold);
  $('#chestMsg').textContent = chestGold ? '✨ 황금 상자! 3번 두드려 봐!' : '톡톡톡! 상자를 3번 두드려 봐!';
  $('#reward').innerHTML = '';
  $('#resActions').style.visibility = 'hidden';
  show('result');
  for(let i=0;i<o.stars;i++) setTimeout(()=>{ $$('.star')[i].classList.add('on'); SFX.star(i); }, 500 + i*450);
  if(o.stars === 3) setTimeout(()=>confetti(70), 500 + 3*450);
  const rk = checkRank();
  const banners = [...o.banners, ...(rk ? [[`${rk.e} ${rk.n} 등급!`, 'var(--purple)']] : [])];
  banners.forEach(([t, c], k) => setTimeout(()=>{ banner(t, c); SFX.levelup(); confetti(60); }, 2200 + k*1700));
  checkBadges();
}

$('#chest').addEventListener('click', () => {
  if(chestTaps >= 3) return;
  chestTaps++; SFX.knock();
  const c = $('#chest'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
  $('#chestMsg').textContent = chestTaps < 3 ? `${3-chestTaps}번 더!` : '';
  if(chestTaps === 3) setTimeout(openChest, 380);
});
function openChest(){
  $('#chest').classList.add('open'); SFX.open(); confetti(50);
  const h = applyReward(rollReward(chestGold));
  save();
  setTimeout(()=>{ $('#reward').innerHTML = h; }, 300);
  setTimeout(()=>{ $('#resActions').style.visibility = 'visible'; checkBadges(); }, 900);
}
$('#againBtn').onclick = () => againFn && againFn();
$('#mapBtn').onclick = () => openMap();
$('#homeBtn').onclick = () => goHome();
