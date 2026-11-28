/* =========================================================
   화면: 홈 / 월드 맵 / 마을 짓기 / 도감 / 블록봇 꾸미기 / 보호자 / 학습 기록 / 사용 시간 / 시작
   ========================================================= */
function show(id){ $$('.screen').forEach(e => e.classList.toggle('active', e.id === id)); }
function openModal(html){ $('#modalBox').innerHTML = html; $('#modal').hidden = false; $('#modalBox').scrollTop = 0; }
function closeModal(){ $('#modal').hidden = true; }
$('#modal').addEventListener('click', e => { if(e.target.id === 'modal') closeModal(); });

/* =========================================================
   홈
   ========================================================= */
function goHome(){
  show('home'); renderHome();
  const rk = checkRank();
  if(rk) setTimeout(()=>{ banner(`${rk.e} ${rk.n} 등급!`, 'var(--purple)'); SFX.levelup(); confetti(70); }, 400);
  checkBadges();
  setBot('#homeBot', 'wave', 1800);
  if(timeUp()) setTimeout(showTimeUp, 600);
}
function renderHome(){
  const D = ensureDaily(), rk = rankInfo();
  $('#homeBlocks b').textContent = S.blocks;
  $('#homeStars').textContent = totalStars();
  $('#homeBadges').textContent = S.badges.length;
  $('#hello').textContent = `${callName()}, 안녕!`;
  $('#homeBot').innerHTML = botSVG();
  $('#rankName').textContent = `${rk.cur.e} ${rk.cur.n}`;
  $('#xpFill').style.width = Math.round(rk.prog*100) + '%';
  $('#xpText').textContent = rk.next ? `${rk.next.e} ${rk.next.n}까지 ${rk.next.xp - S.xp}` : '최고 등급!';

  $('#missionCard').innerHTML = `<div class="card-title">🎯 오늘의 미션</div>` +
    D.missions.map(m => `<div class="mission${m.done ? ' done' : ''}"><span class="mck">${m.done ? '✅' : '⬜'}</span>
      <span class="mt">${missionText(m)}</span><span class="mp">${m.prog}/${m.target}</span></div>`).join('') +
    (D.chest && !D.opened ? `<button class="btn mchest" style="--c:var(--orange)" id="mChestBtn">🎁 미션 상자 열기!</button>`
      : D.opened ? '<div class="note">오늘 미션 끝! 내일 또 만나요 🎉</div>' : '<div class="note">3개를 모두 하면 🎁 특별 상자!</div>');
  const mc = $('#mChestBtn'); if(mc) mc.onclick = () => { SFX.tap(); openMissionChest(); };

  $('#attCard').innerHTML = `<div class="card-title">📅 출석 도장판 ${S.att.boards ? `<small>(${S.att.boards}판 완성)</small>` : ''}</div>
    <div class="stamps">${Array.from({length:7}, (_,i) => `<div class="stamp${i < S.att.board ? ' on' : ''}">${i < S.att.board ? '🐾' : i === 6 ? '🎁' : i+1}</div>`).join('')}</div>
    <div class="note">하루에 한 판 하면 도장 쾅! 7칸을 채우면 특별 부품</div>`;

  const g = nextGoal(), can = S.blocks >= g.cost;
  $('#villageCard').innerHTML = `<div class="card-title">🏘 ${esc(villageName())} <small>건물 ${S.village.length}채</small></div>
    <div class="board mini">${boardHTML(true)}</div>
    <div class="goal-line">다음 목표: <b>${g.e} ${g.n}</b> <small>(블록 ${g.cost}개)</small></div>
    <div class="goal-bar"><div style="width:${Math.min(100, Math.round(S.blocks / g.cost * 100))}%"></div></div>
    <div class="goal-text">${can ? '지금 지을 수 있어! 🏗 마을 짓기를 눌러 봐!' : `블록 ${g.cost - S.blocks}개만 더 모으면 지을 수 있어!`}</div>`;
  $('#buildBtn').classList.toggle('pulse', can);

  const todo = D.missions.find(m => !m.done);
  say('#homeBubble', pick([
    '문제를 풀면 블록을 받아!',
    can ? `${g.n}${hasBatchim(g.n) ? '을' : '를'} 지을 수 있어!` : `${g.n}까지 블록 ${g.cost - S.blocks}개!`,
    todo ? `오늘의 미션: ${missionText(todo)}` : '오늘 미션을 다 했어! 최고야!',
    '지도에서 가고 싶은 섬을 골라 봐!',
    ...(S.retryBox.length ? [`다시 도전 상자에 문제가 ${S.retryBox.length}개 있어!`] : []),
  ]));
}
$('#playBtn').onclick = () => { SFX.tap(); openMap(); };
$('#buildBtn').onclick = () => { SFX.tap(); openBuild(); };
$('#bookBtn').onclick = () => { SFX.tap(); openBook(); };
$('#botBtn').onclick = () => { SFX.tap(); openBotShop(); };

function openMissionChest(){
  const D = ensureDaily(); if(!D.chest || D.opened) return;
  openModal(`<h2>🎁 미션 상자</h2>
    <div class="chest-area"><button class="chest" id="mChest" aria-label="미션 상자">${chestSVG(true)}</button><div class="reward" id="mReward"></div></div>
    <p class="note" id="mChestMsg" style="font-size:22px">상자를 눌러서 열어 봐!</p>
    <div class="modal-actions" id="mChestAct" style="visibility:hidden"><button class="btn" style="--c:var(--green)" id="mClose">좋아!</button></div>`);
  $('#mChest').onclick = () => {
    if(D.opened) return; D.opened = true;
    $('#mChest').classList.add('open'); SFX.open(); confetti(60);
    const r = rollReward(true); r.blocks = (r.blocks || 0) + 10;
    const h = applyReward(r); save();
    setTimeout(()=>{ $('#mReward').innerHTML = h; $('#mChestMsg').textContent = ''; $('#mChestAct').style.visibility = 'visible'; checkBadges(); }, 300);
  };
  $('#mClose').onclick = () => { closeModal(); renderHome(); };
}

/* =========================================================
   월드 맵
   ========================================================= */
function openMap(){
  show('map');
  $('#mapStars').textContent = totalStars();
  $('#mapBlocks').textContent = S.blocks;
  let h = speedOpen()
    ? `<button class="island speed" data-speed="1"><span class="ico">⚡</span><span class="nm">스피드 퀴즈</span>
        <span class="lv">60초 동안 최대한 많이!</span><span class="st">🏆 ${S.bestSpeed}</span></button>`
    : `<div class="island speed locked"><span class="ico">⚡</span><span class="lockico">🔒</span><span class="nm">스피드 퀴즈</span>
        <span class="lock-msg">아무 섬에서나<br>2판 하면 열려요<br><b>${S.rounds} / 2</b></span></div>`;
  UNITS.filter(u => !S.off.includes(u.id)).forEach(u => {
    const st = S.units[u.id];
    if(isOpen(u.id)){
      const box = S.retryBox.filter(x => x.u === u.id).length;
      h += `<button class="island" style="--c:${u.color}" data-u="${u.id}">
        ${box ? `<span class="badge">📦 ${box}</span>` : ''}${st.medal ? '<span class="medal">🥇</span>' : ''}
        <span class="ico">${u.icon}</span>
        <span class="nm">${u.name}</span>
        <span class="lv">레벨 ${st.lv}<span class="dots">${'●'.repeat(st.lv)}${'○'.repeat(u.levels.length - st.lv)}</span></span>
        <span class="st">⭐ ${st.stars}</span></button>`;
    } else {
      const prev = prevOn(u.id), ps = Math.min(S.units[prev.id].stars, UNLOCK_STARS);
      h += `<div class="island locked" style="--c:${u.color}">
        <span class="ico">${u.icon}</span><span class="lockico">🔒</span>
        <span class="nm">${u.name}</span>
        <span class="lock-msg">${prev.name}에서<br>별 ${UNLOCK_STARS}개 모으면 열려요<br><b>⭐ ${ps} / ${UNLOCK_STARS}</b></span></div>`;
    }
  });
  $('#mapGrid').innerHTML = h;
}
$('#mapGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-u],[data-speed]'); if(!b) return;
  SFX.tap();
  if(b.dataset.speed) startSpeed(); else startRound(b.dataset.u);
});
$('#mapHome').onclick = () => { SFX.tap(); goHome(); };

/* =========================================================
   마을 짓기 (블록을 써서 건물을 세움)
   ========================================================= */
const COLS = 6;
let buildSel = null, moveFrom = null;
function nextGoal(){
  const owned = new Set(S.village.map(v => v.b));
  return BUILDINGS.find(b => !owned.has(b.id)) || BUILDINGS.find(b => b.cost > S.blocks) || BUILDINGS[BUILDINGS.length-1];
}
function boardSize(){
  const maxI = S.village.reduce((m, v) => Math.max(m, v.i), -1);
  return Math.max(24, (Math.ceil((maxI + 1) / COLS) + 1) * COLS, Math.ceil((S.village.length + 6) / COLS) * COLS);
}
function boardHTML(mini){
  const at = {}; S.village.forEach(v => at[v.i] = v.b);
  const n = mini ? Math.min(boardSize(), 30) : boardSize();
  return Array.from({length:n}, (_, i) => {
    const e = at[i] ? BLD[at[i]].e : '', cls = `tile${at[i] ? ' has' : ''}${(Math.floor(i/COLS) + i) % 2 ? ' alt' : ''}${moveFrom === i && !mini ? ' moving' : ''}`;
    return mini ? `<div class="${cls}">${e}</div>` : `<button class="${cls}" data-i="${i}">${e}</button>`;
  }).join('');
}
function openBuild(){ buildSel = null; moveFrom = null; show('build'); renderBuild('지을 건물을 아래에서 골라 봐! 건물을 누르면 옮길 수도 있어.'); }
function renderBuild(msg){
  $('#buildBlocks').textContent = S.blocks;
  $('#buildTitle').textContent = villageName();
  $('#board').innerHTML = boardHTML(false);
  $('#board').classList.toggle('placing', !!buildSel || moveFrom !== null);
  $('#shop').innerHTML = BUILDINGS.map(b => `<button class="shop-item${S.blocks < b.cost ? ' cant' : ''}${buildSel === b.id ? ' sel' : ''}" data-b="${b.id}">
    <span class="e">${b.e}</span><span class="n">${b.n}</span><span class="c"><span class="mini-block brk"></span>${b.cost}</span></button>`).join('');
  if(msg) $('#buildMsg').textContent = msg;
}
$('#shop').addEventListener('click', e => {
  const t = e.target.closest('[data-b]'); if(!t) return;
  const b = BLD[t.dataset.b]; moveFrom = null;
  if(buildSel === b.id){ buildSel = null; SFX.tap(); return renderBuild('취소했어. 다른 건물을 골라 봐!'); }
  if(S.blocks < b.cost){ SFX.wrong(); buildSel = null; return renderBuild(`${b.e} ${b.n}: 블록 ${b.cost - S.blocks}개가 더 필요해! 문제를 풀어서 모아 보자!`); }
  buildSel = b.id; SFX.tap();
  renderBuild(`${b.e} ${eulreul(b.n)} 어디에 지을까? 빈 땅을 눌러 줘!`);
});
$('#board').addEventListener('click', e => {
  const t = e.target.closest('[data-i]'); if(!t) return;
  const i = Number(t.dataset.i), here = S.village.find(v => v.i === i);
  if(buildSel){
    if(here){ SFX.wrong(); return renderBuild('여기는 이미 건물이 있어. 빈 땅을 골라 줘!'); }
    const b = BLD[buildSel];
    if(S.blocks < b.cost){ buildSel = null; return renderBuild('블록이 모자라!'); }
    S.blocks -= b.cost; S.village.push({b:b.id, i});
    missionEvent('build'); save();
    SFX.place(); confetti(30); banner(`${b.e} ${b.n} 완성!`, 'var(--green)');
    if(S.blocks < b.cost) buildSel = null;
    renderBuild(buildSel ? `${b.n} 하나 더 지을 수 있어! 또 놓거나, 다른 건물을 골라 봐.` : `${b.e} ${b.n}${hasBatchim(b.n) ? '을' : '를'} 지었어! 멋진 마을이야!`);
    const tile = $(`#board [data-i="${i}"]`); if(tile) tile.classList.add('pop');
    checkBadges();
    return;
  }
  if(moveFrom !== null){
    if(i === moveFrom){ moveFrom = null; SFX.tap(); return renderBuild('옮기기를 취소했어.'); }
    if(here){ SFX.wrong(); return renderBuild('여기는 이미 건물이 있어. 빈 땅을 골라 줘!'); }
    S.village.find(v => v.i === moveFrom).i = i; moveFrom = null; save(); SFX.place();
    renderBuild('옮겼어!');
    const tile = $(`#board [data-i="${i}"]`); if(tile) tile.classList.add('pop');
    return;
  }
  if(here){ moveFrom = i; SFX.tap(); return renderBuild(`${BLD[here.b].e} ${BLD[here.b].n} — 옮길 빈 땅을 눌러 줘! (같은 곳을 누르면 취소)`); }
  renderBuild('먼저 아래에서 지을 건물을 골라 줘!');
});
$('#buildHome').onclick = () => { SFX.tap(); goHome(); };
$('#renameBtn').onclick = () => { SFX.tap(); openRename(); };

// 마을 이름 바꾸기 (아이도 직접 바꿀 수 있음)
function openRename(){
  openModal(`<h2>✏️ 마을 이름 짓기</h2>
    <div class="field"><input type="text" id="vName" maxlength="12" placeholder="${esc(S.name)}의 마을" value="${esc(S.villageName)}"></div>
    <div class="vname-ideas">${['햇살 마을','블록 왕국','무지개 마을','꿈나무 마을','별빛 도시'].map(n => `<button class="pill" data-idea="${n}">${n}</button>`).join('')}</div>
    <p class="note">비워 두면 "${esc(S.name)}의 마을"이 돼요. (12글자까지)</p>
    <div class="modal-actions">
      <button class="btn" style="--c:var(--muted)" id="mClose">취소</button>
      <button class="btn" style="--c:var(--green)" id="vSave">이 이름으로!</button></div>`);
  $$('[data-idea]').forEach(b => b.onclick = () => { SFX.tap(); $('#vName').value = b.dataset.idea; });
  const saveName = () => {
    S.villageName = $('#vName').value.trim().slice(0, 12); save(); closeModal(); SFX.place();
    if($('#build').classList.contains('active')) renderBuild(`우리 마을 이름은 "${villageName()}"! 멋지다!`); else renderHome();
  };
  $('#vSave').onclick = saveName;
  $('#vName').addEventListener('keydown', e => { if(e.key === 'Enter') saveName(); });
  $('#mClose').onclick = closeModal;
  setTimeout(()=>$('#vName').focus(), 50);
}

/* =========================================================
   도감: 배지 / 스티커 / 곱셈구구 정복표 / 섬 메달
   ========================================================= */
function openBook(tab = 'badge'){
  const tabs = [['badge','🏅 배지'], ['sticker','📒 스티커'], ['dan','✖️ 구구단'], ['medal','🥇 메달']];
  openModal(`<h2>📒 ${esc(S.name)}의 도감</h2>
    <div class="tabs">${tabs.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>
    <div class="book-body">${bookBody(tab)}</div>
    <div class="modal-actions"><button class="btn" style="--c:var(--blue)" id="mClose">닫기</button></div>`);
  $$('.tabs [data-tab]').forEach(b => b.onclick = () => { SFX.tap(); openBook(b.dataset.tab); });
  $('#mClose').onclick = closeModal;
}
function bookBody(tab){
  if(tab === 'sticker') return `<p class="note">${S.stickers.length} / ${STICKERS.length}장 · 보물 상자를 열면 나와요. ✨는 황금 상자에서 잘 나오는 희귀 스티커!</p>
    <div class="sticker-grid">${STICKERS.map(s => { const own = S.stickers.includes(s.id);
      return `<div class="sticker${own ? '' : ' no'}">${s.r ? '<span class="rare">✨</span>' : ''}<span class="e">${s.e}</span><span class="n">${own ? s.n : '???'}</span></div>`; }).join('')}</div>`;
  if(tab === 'dan') return `<p class="note">곱셈 산에서 한 단을 한 번에 ${DAN_GOAL}번 맞히면 금도장! (${danDone()}/8)</p>
    <div class="dan-grid">${[2,3,4,5,6,7,8,9].map(d => { const n = Math.min(S.dan[d] || 0, DAN_GOAL), done = n >= DAN_GOAL;
      return `<div class="dan${done ? ' done' : ''}"><b>${d}단</b><span class="seal">${done ? '🥇' : '✖️'}</span>
        <div class="mini-bar"><div style="width:${n / DAN_GOAL * 100}%"></div></div><small>${n}/${DAN_GOAL}</small></div>`; }).join('')}</div>`;
  if(tab === 'medal') return `<p class="note">섬의 마지막 레벨에서 별 2개 이상을 받으면 메달! (${medals()}/${UNITS.length})</p>
    <div class="sticker-grid">${UNITS.map(u => { const st = S.units[u.id];
      return `<div class="sticker${st.medal ? '' : ' half'}"><span class="e">${st.medal ? '🥇' : u.icon}</span><span class="n">${u.name}</span>
        <span class="d">${st.medal ? '정복!' : `레벨 ${st.lv} / ${u.levels.length}`}</span></div>`; }).join('')}</div>`;
  return `<p class="note">${S.badges.length} / ${BADGES.length}개 · 회색 배지는 아직 못 받은 배지예요.</p>
    <div class="sticker-grid">${BADGES.map(b => { const own = S.badges.includes(b.id);
      return `<div class="sticker badge${own ? '' : ' no'}"><span class="e">${b.e}</span><span class="n">${b.n}</span><span class="d">${b.d}</span></div>`; }).join('')}</div>`;
}

/* =========================================================
   블록봇 꾸미기
   ========================================================= */
function openBotShop(){
  const groups = [['skin','🎨 색깔'], ['hat','🎩 모자'], ['extra','🎀 소품']];
  openModal(`<h2>🤖 블록봇 꾸미기</h2>
    <div class="bot-stage">${botSVG()}</div>
    ${groups.map(([k, title]) => `<div class="part-title">${title}</div><div class="part-row">${PARTS.filter(p => p.id.startsWith(k + ':')).map(p => {
      const own = S.parts.includes(p.id), v = p.id.split(':')[1], on = S.bot[k] === v;
      return `<button class="part${own ? '' : ' locked'}${on ? ' on' : ''}" data-part="${p.id}">${botSVG({...S.bot, [k]: v})}
        <span>${own ? p.n : '???'}</span>${p.r ? '<i class="rare">✨</i>' : ''}${own ? '' : '<i class="lk">🔒</i>'}</button>`; }).join('')}</div>`).join('')}
    <p class="note">새 부품은 보물 상자, 출석 도장판, 건축가 등급이 오를 때 받을 수 있어요!</p>
    <div class="modal-actions"><button class="btn" style="--c:var(--green)" id="mClose">완성!</button></div>`);
  $$('[data-part]').forEach(b => b.onclick = () => {
    const id = b.dataset.part, [k, v] = id.split(':');
    if(!S.parts.includes(id)){ SFX.wrong(); toast('🔒 아직 없는 부품이야! 보물 상자를 열어 봐!', 'var(--muted)'); return; }
    const top = $('#modalBox').scrollTop;
    S.bot[k] = v; save(); SFX.tap(); openBotShop(); $('#modalBox').scrollTop = top;
  });
  $('#mClose').onclick = () => { closeModal(); renderHome(); setBot('#homeBot', 'happy', 1500); checkBadges(); };
}

/* =========================================================
   그만하기 / 보호자 확인
   ========================================================= */
$('#quitBtn').onclick = () => {
  openModal(`<h2>그만할까?</h2><p class="note" style="font-size:24px">지금까지 모은 블록은 저장돼!</p>
    <div class="modal-actions">
      <button class="btn" style="--c:var(--green)" id="mStay">계속하기</button>
      <button class="btn" style="--c:var(--muted)" id="mQuit">내 마을로</button></div>`);
  $('#mStay').onclick = closeModal;
  $('#mQuit').onclick = () => { closeModal(); clearInterval(speedTimer); R = null; goHome(); };
};

function parentGate(onOk){
  const a = rnd(12,19), b = rnd(3,8);
  openModal(`<h2>🔒 보호자 확인</h2>
    <div class="gate-q">${a} × ${b} = ?</div>
    <div class="field"><input type="number" inputmode="numeric" id="gateIn" autocomplete="off"></div>
    <div class="err" id="gateErr"></div>
    <div class="modal-actions">
      <button class="btn" style="--c:var(--muted)" id="mClose">취소</button>
      <button class="btn" style="--c:var(--blue)" id="gateOk">확인</button></div>`);
  $('#mClose').onclick = closeModal;
  const ok = () => {
    if(Number($('#gateIn').value) === a*b){ closeModal(); onOk(); }
    else { $('#gateErr').textContent = '다시 확인해 주세요.'; $('#gateIn').value = ''; }
  };
  $('#gateOk').onclick = ok;
  $('#gateIn').addEventListener('keydown', e => { if(e.key === 'Enter') ok(); });
  setTimeout(()=>$('#gateIn').focus(), 50);
}
$('#gearBtn').onclick = () => parentGate(openSettings);

/* =========================================================
   보호자 설정
   ========================================================= */
function openSettings(){
  const D = ensureDaily();
  openModal(`<h2>⚙ 보호자 설정</h2>
    <label class="field">아이 이름<input type="text" id="setName" maxlength="8" value="${esc(S.name)}"></label>
    <label class="field">마을 이름 <small>(비워 두면 "아이 이름의 마을")</small><input type="text" id="setVName" maxlength="12" value="${esc(S.villageName)}"></label>
    <div class="field">섬 켜기 · 레벨 <small>(끈 섬은 지도에 안 나와요)</small></div>
    <div class="unit-table">${UNITS.map(u => `<div class="unit-row">
      <label class="uon"><input type="checkbox" data-on="${u.id}"${S.off.includes(u.id) ? '' : ' checked'}> ${u.icon} ${u.name}</label>
      <select data-lv="${u.id}">${u.levels.map((d,i) => `<option value="${i+1}"${i+1 === S.units[u.id].lv ? ' selected' : ''}>${i+1}. ${d}</option>`).join('')}</select></div>`).join('')}</div>
    <label class="field row">모든 섬 바로 열기 <small>(별을 안 모아도 됨)</small><input type="checkbox" id="setAllOpen"${S.allOpen ? ' checked' : ''}></label>
    <label class="field">하루 사용 시간 <small>(오늘 ${Math.floor(D.sec/60)}분 사용)</small>
      <select id="setLimit">${[0,15,20,30,45,60,90].map(m => `<option value="${m}"${m === S.limitMin ? ' selected' : ''}>${m ? m + '분' : '제한 없음'}</option>`).join('')}</select></label>
    <label class="field row">효과음<input type="checkbox" id="setSound"${S.sound ? ' checked' : ''}></label>
    <div class="modal-actions"><button class="btn" style="--c:var(--purple)" id="setRecords">📊 학습 기록 보기</button></div>
    <div class="stats-box" style="margin-top:12px">📲 ${installInfo()}</div>
    <div class="modal-actions">
      <button class="btn" style="--c:var(--orange)" id="setBackup">기록 백업</button>
      <button class="btn" style="--c:var(--orange)" id="setRestore">기록 가져오기</button></div>
    <p class="note">다른 기기로 옮길 때: 이 기기에서 '기록 백업' → 코드를 카톡 등으로 보내기 → 새 기기에서 '기록 가져오기'</p>
    <div class="modal-actions">
      <button class="btn" style="--c:var(--red)" id="setReset">기록 초기화</button>
      <button class="btn" style="--c:var(--green)" id="setSave">저장</button></div>`);
  const ib = $('#installBtn');
  if(ib) ib.onclick = async () => {
    installEvt.prompt();
    try{ await installEvt.userChoice; }catch(e){}
    installEvt = null; closeModal();
  };
  $('#setRecords').onclick = openRecords;
  $('#setBackup').onclick = async () => {
    const code = 'BMK1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    try{ await navigator.clipboard.writeText(code); $('#setBackup').textContent = '복사됨! 붙여넣어 보내세요'; }
    catch(e){ prompt('아래 코드를 길게 눌러 전체 복사하세요', code); }
  };
  $('#setRestore').onclick = () => {
    const code = (prompt('백업 코드를 붙여넣으세요 (지금 이 기기의 기록은 덮어써집니다)') || '').trim();
    if(!code) return;
    try{
      if(!code.startsWith('BMK1:')) throw 0;
      const data = JSON.parse(decodeURIComponent(escape(atob(code.slice(5)))));
      if(typeof data !== 'object' || typeof data.blocks !== 'number') throw 0;
      const s = Object.assign(fresh(), data);
      if(data.xp === undefined) s.xp = s.blocks;
      S = normalize(s); save();
      alert('기록을 가져왔어요!'); closeModal(); goHome();
    }catch(e){ alert('코드가 올바르지 않아요. 처음부터 끝까지 전부 복사했는지 확인해 주세요.'); }
  };
  let resetArm = false;
  $('#setReset').onclick = () => {
    if(!resetArm){ resetArm = true; $('#setReset').textContent = '정말요? 한 번 더 누르면 삭제'; return; }
    const name = S.name; S = fresh(); S.name = name; save(); closeModal(); goHome();
  };
  $('#setSave').onclick = () => {
    const n = $('#setName').value.trim();
    if(n) S.name = n;
    S.villageName = $('#setVName').value.trim().slice(0, 12);
    $$('[data-lv]').forEach(sel => {
      const st = S.units[sel.dataset.lv], lv = Number(sel.value);
      if(lv !== st.lv){ st.lv = lv; st.recent = []; }
    });
    const off = $$('[data-on]').filter(c => !c.checked).map(c => c.dataset.on);
    S.off = off.length === UNITS.length ? [] : off;            // 전부 끄면 아무것도 못 하니 무시
    S.allOpen = $('#setAllOpen').checked;
    S.limitMin = Number($('#setLimit').value);
    S.sound = $('#setSound').checked;
    save(); closeModal(); renderHome();
  };
}

/* ---------- 학습 기록 ---------- */
function openRecords(){
  const days = [];
  for(let k = 13; k >= 0; k--){ const d = new Date(); d.setDate(d.getDate() - k); days.push(todayStr(d)); }
  const per = days.map(d => S.history.filter(h => h.d === d).reduce((t, h) => t + h.t, 0));
  const max = Math.max(10, ...per);
  const bars = days.map((d, i) => `<div class="bar-col"><div class="bar" style="height:${per[i] / max * 100}%">${per[i] ? `<span>${per[i]}</span>` : ''}</div><small>${Number(d.slice(8))}</small></div>`).join('');
  const unitRows = UNITS.map(u => {
    const st = S.units[u.id]; let t = 0, w = 0;
    Object.entries(S.kindStats).forEach(([k, v]) => { if(k.startsWith(u.id + '|')){ t += v.t; w += v.w; } });
    return `<tr${S.off.includes(u.id) ? ' class="off"' : ''}><td>${u.icon} ${u.short}</td><td>${st.lv} / ${u.levels.length}</td><td>${st.rounds}</td>
      <td>${t ? Math.round((t - w) / t * 100) + '%' : '-'}</td><td>${st.medal ? '🥇' : ''}</td></tr>`;
  }).join('');
  const weak = Object.entries(S.kindStats).filter(([, v]) => v.t >= 4 && v.w > 0)
    .map(([k, v]) => ({k, ...v, r: v.w / v.t})).sort((a, b) => b.r - a.r).slice(0, 5);
  const weakHTML = weak.length ? weak.map(x => { const [u, kind] = x.k.split('|');
    return `<li>${UNIT[u] ? UNIT[u].icon + ' ' + UNIT[u].short : u} · ${KIND_NAMES[kind] || kind} — ${x.t}문제 중 ${x.w}번 틀림 (${Math.round(x.r * 100)}%)</li>`; }).join('')
    : '<li>아직 기록이 충분하지 않아요. (유형별로 4문제 이상 풀면 나와요)</li>';
  const box = S.retryBox.slice(-12).reverse().map(p => `<li>${UNIT[p.u] ? UNIT[p.u].icon : ''} ${esc(p.label || p.key)}</li>`).join('') || '<li>비어 있어요 👍</li>';
  openModal(`<h2>📊 학습 기록</h2>
    <div class="rec-title">최근 2주 푼 문제 수</div><div class="bars">${bars}</div>
    <div class="rec-title">섬별 기록</div>
    <table class="rec-table"><tr><th>섬</th><th>레벨</th><th>판</th><th>한 번에 정답</th><th>메달</th></tr>${unitRows}</table>
    <div class="rec-title">자주 틀리는 유형</div><ul class="rec-list">${weakHTML}</ul>
    <div class="rec-title">다시 도전 상자 (${S.retryBox.length}문제, 최근 순)</div><ul class="rec-list">${box}</ul>
    <div class="stats-box">전체 ${S.rounds}판 · ${S.totalSolved}문제 · 최고 콤보 ${S.bestCombo} · 스피드 퀴즈 최고 ${S.bestSpeed}<br>
      출석 ${S.att.days.length}일 · 배지 ${S.badges.length}/${BADGES.length} · 건물 ${S.village.length}채 · 경험치 ${S.xp}</div>
    <div class="modal-actions"><button class="btn" style="--c:var(--muted)" id="mBack">← 설정</button><button class="btn" style="--c:var(--blue)" id="mClose">닫기</button></div>`);
  $('#mBack').onclick = openSettings;
  $('#mClose').onclick = closeModal;
}

/* ---------- 하루 사용 시간이 끝났을 때 ---------- */
function showTimeUp(){
  $('#timeupBot').innerHTML = botSVG();
  $('#timeupTitle').textContent = `오늘도 멋졌어, ${callName()}!`;
  $('#timeup').hidden = false;
  setBot('#timeupBot', 'wave', 2000);
}
$('#timeupHome').onclick = () => { $('#timeup').hidden = true; show('home'); renderHome(); };
$('#timeupMore').onclick = () => parentGate(() => { ensureDaily().extraMin += 10; save(); $('#timeup').hidden = true; toast('⏰ 10분 더 할 수 있어요!', 'var(--blue)'); });

/* =========================================================
   휴대폰/태블릿 설치 (PWA)
   ========================================================= */
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
window.addEventListener('appinstalled', () => { installEvt = null; });
const isInstalled = () => ['fullscreen','standalone'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installInfo(){
  if(isInstalled()) return '홈 화면 앱으로 실행 중이에요. 인터넷이 없어도 열려요.';
  if(installEvt) return `<button class="btn" style="--c:var(--blue); font-size:22px; padding:10px 20px; margin-top:6px" id="installBtn">📲 홈 화면에 앱으로 설치</button>`;
  if(isIOS()) return 'Safari 아래쪽 <b>공유 버튼(□↑)</b> → <b>홈 화면에 추가</b>를 누르면 앱처럼 설치돼요.';
  return '크롬 오른쪽 위 <b>⋮ 메뉴</b> → <b>홈 화면에 추가</b>(또는 <b>앱 설치</b>)를 누르면 앱처럼 설치돼요.';
}
function setupPWA(){
  if('serviceWorker' in navigator && window.isSecureContext){
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(()=>{}));
  }
  // 브라우저가 저장 공간을 정리할 때 기록이 지워지지 않도록 요청
  try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(e){}
}

/* =========================================================
   시작
   ========================================================= */
function init(){
  setupPWA();
  ensureDaily();
  startTimeTracking();
  goHome();
  const go = {'#quiz':() => startRound('add'), '#map':openMap, '#build':openBuild, '#speed':startSpeed}[location.hash];
  if(go) go();
}
init();
