/* =========================================================
   문제 만들기
   모든 문제는 같은 모양의 객체:
     {u, lv, kind, key, title, html, input:'num'|'choice'|'cmp'|'ox', answer, empty,
      opts?, labels?, hint(틀렸을 때 보여 줄 도움), explain(정답 설명), label(보호자용 짧은 설명)}
   ========================================================= */
const SLOT = ch => `<span class="slot" id="slot">${ch}</span>`;
const tip = s => `<div class="hint-tip">${s}</div>`;
const exp = s => `<div class="explain">${s}</div>`;
const ieyo = w => w + (hasBatchim(String(w).replace(/<[^>]+>/g,'')) ? '이에요' : '예요');
const wa = w => w + (hasBatchim(w) ? '과' : '와');
const P = o => Object.assign({input:'num', empty:'?'}, o);
const cmpSym = (x, y) => x > y ? '>' : x < y ? '<' : '=';
function pickKind(w){
  let t = Math.random() * Object.values(w).reduce((x,y) => x+y, 0);
  for(const [k, v] of Object.entries(w)){ t -= v; if(t < 0) return k; }
  return Object.keys(w)[0];
}
// 정답 + 다른 보기 3개 (중복 없이 섞어서)
function withOpts(ans, cands, filler){
  const s = new Set();
  shuffle(cands.slice()).forEach(c => { if(c !== ans && s.size < 3) s.add(c); });
  for(let k = 0; s.size < 3 && k < 50; k++){ const c = filler(k); if(c !== ans) s.add(c); }
  return shuffle([ans, ...s]);
}

/* =========================================================
   덧셈 · 뺄셈 · 곱셈 · 나눗셈  ("a op b = c")
   ========================================================= */
function pair(op, lv){
  let a, b;
  if(op === '+'){
    if(lv===1){ a=rnd(1,9); b=rnd(1,10-a); }
    else if(lv===2){ a=rnd(2,9); b=rnd(Math.max(2,11-a),9); }
    else if(lv===3){ const t1=rnd(1,8), o1=rnd(0,8), t2=rnd(1,9-t1), o2=rnd(0,9-o1); a=t1*10+o1; b=t2*10+o2; }
    else if(lv===4){ const o1=rnd(1,9), o2=rnd(10-o1,9), t1=rnd(1,7), t2=rnd(1,8-t1); a=t1*10+o1; b=t2*10+o2; }
    else { a=rnd(100,599); b=rnd(100,999-a); }
    return {a, b, c:a+b};
  }
  if(lv===1){ a=rnd(2,10); b=rnd(1,a-1); }
  else if(lv===2){ a=rnd(11,18); b=rnd(a-9,9); }
  else if(lv===3){ const t1=rnd(2,9), o1=rnd(0,9), t2=rnd(1,t1-1), o2=rnd(0,o1); a=t1*10+o1; b=t2*10+o2; }
  else if(lv===4){ const t1=rnd(2,9), o1=rnd(0,8), o2=rnd(o1+1,9), t2=rnd(1,t1-1); a=t1*10+o1; b=t2*10+o2; }
  else { a=rnd(200,999); b=rnd(100,a-50); }
  return {a, b, c:a-b};
}

const GEN = {
  add: lv => ({...pair('+', lv), op:'+'}),
  sub: lv => ({...pair('-', lv), op:'−'}),
  mul: lv => {                       // a단 × b  (a개씩 b묶음)
    if(lv >= 8){ let a; do { a = rnd(11,49); } while(a % 10 === 0); const b = rnd(2,5); return {a, b, c:a*b, op:'×'}; }
    const a = pick([[2,5],[3,4],[2,3,4,5],[6,7],[8,9],[6,7,8,9],[2,3,4,5,6,7,8,9]][lv-1]), b = rnd(2,9);
    return {a, b, c:a*b, op:'×'};
  },
  div: lv => {                       // a ÷ b = c
    const b = pick([[2,3,4],[2,5],[3,4],[6,7],[8,9],[2,3,4,5,6,7,8,9]][lv-1]);
    const c = lv === 1 ? rnd(2,5) : rnd(2,9);
    return {a:b*c, b, c, op:'÷'};
  },
};

// 문제 형식별 비율 (단원·레벨마다 다르게). 이야기 문제(서술형)는 기본 비율보다 WORD_BOOST만큼 더 자주
const WORD_BOOST = 0.20;
function kindWeights(u, lv){
  const w = baseWeights(u, lv), word = w.word || 0, rest = Object.values(w).reduce((a,b) => a+b, 0) - word;
  const target = Math.min(0.8, word / (rest + word) + WORD_BOOST);
  w.word = rest * target / (1 - target);
  return w;
}
function baseWeights(u, lv){
  if(u === 'add') return {calc:24, blank:16, compare:10, ox:10, word:16, choice:12, count: lv <= 4 ? 12 : 0};
  if(u === 'sub') return {calc:24, blank:16, compare:10, ox:10, word:16, choice:12, count: lv <= 2 ? 12 : 0};
  if(u === 'mul') return {calc:22, blank:14, compare:6, ox:12, word:14, choice:16, array: lv <= 7 ? 16 : 0};
  if(lv === 1)    return {share:70, word:30};                    // 나눗셈 처음엔 그림으로
  return {calc:22, blank:14, ox:12, word:16, choice:18, share: lv <= 3 ? 18 : 0};
}

const WORD = {
  '+': [
    (a,b)=>[`${nameSubj()} 블록을 ${a}개 가지고 있어요. 친구가 ${b}개를 더 주었어요. 블록은 모두 몇 개일까요?`,'개'],
    (a,b)=>[`빨간 블록 ${a}개와 파란 블록 ${b}개로 탑을 쌓았어요. 탑에 쓴 블록은 모두 몇 개일까요?`,'개'],
    (a,b)=>[`블록봇이 아침에 블록을 ${a}개, 저녁에 ${b}개 모았어요. 오늘 모은 블록은 모두 몇 개일까요?`,'개'],
    (a,b)=>[`놀이터에 어린이가 ${a}명 있었어요. ${b}명이 더 왔어요. 놀이터에 있는 어린이는 모두 몇 명일까요?`,'명'],
    (a,b)=>[`${nameSubj()} 스티커를 ${a}장 모았고, 오늘 ${b}장을 더 받았어요. 스티커는 모두 몇 장일까요?`,'장'],
    (a,b)=>[`${villageName()}에 나무가 ${a}그루 있었어요. 오늘 ${b}그루를 더 심었어요. 나무는 모두 몇 그루일까요?`,'그루'],
    (a,b)=>[`어항에 빨간 물고기 ${a}마리와 노란 물고기 ${b}마리가 있어요. 물고기는 모두 몇 마리일까요?`,'마리'],
    (a,b)=>[`줄넘기를 어제 ${a}번, 오늘 ${b}번 했어요. 이틀 동안 모두 몇 번 했을까요?`,'번'],
  ],
  '−': [
    (a,b)=>[`${nameSubj()} 블록을 ${a}개 가지고 있어요. 동생에게 ${b}개를 주었어요. 남은 블록은 몇 개일까요?`,'개'],
    (a,b)=>[`블록 ${a}개로 성을 만들었는데 ${b}개가 떨어졌어요. 성에 남은 블록은 몇 개일까요?`,'개'],
    (a,b)=>[`버스에 ${a}명이 타고 있었어요. 정류장에서 ${b}명이 내렸어요. 버스에 남은 사람은 몇 명일까요?`,'명'],
    (a,b)=>[`사과가 ${a}개 있었어요. 블록봇이 ${b}개를 먹었어요. 남은 사과는 몇 개일까요?`,'개'],
    (a,b)=>[`${nameSubj()} ${a}쪽짜리 동화책을 ${b}쪽까지 읽었어요. 앞으로 몇 쪽을 더 읽어야 할까요?`,'쪽'],
    (a,b)=>[`${villageName()}에 사는 사람은 ${a}명이에요. 그중 ${b}명이 여행을 떠났어요. 마을에 남은 사람은 몇 명일까요?`,'명'],
    (a,b)=>[`색종이가 ${a}장 있었어요. 종이접기에 ${b}장을 썼어요. 남은 색종이는 몇 장일까요?`,'장'],
    (a,b)=>[`풍선 ${a}개 중에서 ${b}개가 날아갔어요. 남은 풍선은 몇 개일까요?`,'개'],
  ],
  '×': [
    (a,b)=>[`상자 ${b}개에 블록이 ${a}개씩 들어 있어요. 블록은 모두 몇 개일까요?`,'개'],
    (a,b)=>[`한 줄에 의자가 ${a}개씩 ${b}줄 있어요. 의자는 모두 몇 개일까요?`,'개'],
    (a,b)=>[`블록봇 ${b}대가 있어요. 한 대에 바퀴가 ${a}개씩 있으면 바퀴는 모두 몇 개일까요?`,'개'],
    (a,b)=>[`사탕을 한 봉지에 ${a}개씩, ${b}봉지 샀어요. 사탕은 모두 몇 개일까요?`,'개'],
    (a,b)=>[`${nameSubj()} 하루에 문제를 ${a}개씩 풀어요. ${b}일 동안 풀면 모두 몇 문제일까요?`,'문제'],
    (a,b)=>[`${villageName()}에 있는 집 ${b}채에 창문이 ${a}개씩 있어요. 창문은 모두 몇 개일까요?`,'개'],
    (a,b)=>[`꽃 한 송이에 꽃잎이 ${a}장씩 있어요. 꽃 ${b}송이의 꽃잎은 모두 몇 장일까요?`,'장'],
    (a,b)=>[`한 모둠에 어린이가 ${a}명씩, ${b}모둠이 있어요. 어린이는 모두 몇 명일까요?`,'명'],
  ],
  '÷': [
    (a,b)=>[`블록 ${a}개를 친구 ${b}명에게 똑같이 나누어 주면, 한 명에게 몇 개씩 줄 수 있을까요?`,'개'],
    (a,b)=>[`쿠키 ${a}개를 한 접시에 ${b}개씩 담으면 접시가 몇 개 필요할까요?`,'개'],
    (a,b)=>[`${nameSubj()} 스티커 ${a}장을 ${b}장씩 묶었어요. 모두 몇 묶음이 될까요?`,'묶음'],
    (a,b)=>[`블록 ${a}개로 똑같은 탑 ${b}개를 쌓으려면, 탑 하나에 블록을 몇 개씩 쓸까요?`,'개'],
    (a,b)=>[`연필 ${a}자루를 필통 ${b}개에 똑같이 나누어 넣으면, 필통 하나에 몇 자루씩 들어갈까요?`,'자루'],
    (a,b)=>[`꽃 ${a}송이를 ${villageName()} 꽃밭 ${b}곳에 똑같이 나누어 심으려고 해요. 꽃밭 한 곳에 몇 송이씩 심을까요?`,'송이'],
    (a,b)=>[`어린이 ${a}명이 한 줄에 ${b}명씩 서면 모두 몇 줄이 될까요?`,'줄'],
    (a,b)=>[`사과 ${a}개를 바구니 ${b}개에 똑같이 나누어 담으면, 바구니 하나에 몇 개씩 담을까요?`,'개'],
  ],
};

function arithOpts(a, b, c, op){
  const cand = op === '×' ? [c+a, c-a, c+b, c-b, c+1, c-1, c+10]
             : op === '÷' ? [c+1, c-1, c+2, c-2, c+3]
             : [c+1, c-1, c+2, c-2, c+10, c-10, c+11, c-9];
  return withOpts(String(c), cand.filter(n => n >= 0).map(String), k => String(c + k + 3));
}

function makeArith(u, lv, force){
  const {a, b, c, op} = GEN[u](lv);
  const p = P({u, lv, a, b, c, op, key:`${a}${op}${b}`, answer:String(c), label:`${a} ${op} ${b} = ${c}`});
  const kind = p.kind = force || pickKind(kindWeights(u, lv));
  let extra = '';

  if(kind === 'calc'){
    p.title = '계산해 봐요';
    p.html = `${a} ${op} ${b} = ${SLOT('?')}`;
  } else if(kind === 'blank'){
    p.title = '□에 알맞은 수는?'; p.empty = '□';
    if(Math.random() < .5){ p.answer = String(a); p.html = `${SLOT('□')} ${op} ${b} = ${c}`; }
    else                  { p.answer = String(b); p.html = `${a} ${op} ${SLOT('□')} = ${c}`; }
  } else if(kind === 'compare'){
    p.title = '알맞은 기호를 골라요'; p.input = 'cmp'; p.empty = '○';
    let n = c;
    if(Math.random() > .25){
      const span = c < 20 ? 2 : c < 100 ? 6 : 30;
      n = c + rnd(1,span) * (Math.random()<.5 ? -1 : 1);
      if(n < 0) n = c + (c - n);
    }
    p.n = n; p.answer = cmpSym(c, n);
    p.html = `${a} ${op} ${b} ${SLOT('○')} ${n}`;
    extra = tip(p.answer === '=' ? `${c}와(과) ${n}은(는) 같아요!` : `${c} ${p.answer} ${n}`);
  } else if(kind === 'ox'){
    p.title = '맞을까, 틀릴까?'; p.input = 'ox';
    let shown = c;
    if(Math.random() < .5){
      const deltas = op === '×' ? [a,-a,b,-b,1,-1] : op === '÷' ? [1,-1,2] : lv <= 2 ? [1,-1,2,-2] : [1,-1,2,-2,10,-10];
      shown = c + pick(deltas); if(shown < 0 || shown === c) shown = c + 1;
    }
    p.shown = shown; p.answer = shown === c ? 'O' : 'X';
    p.html = `${a} ${op} ${b} = ${shown}<div class="ox-ask">이 식이 맞으면 O, 틀리면 X!</div>`;
    extra = tip(`정답은 ${c}이니까 ${p.answer === 'O' ? '맞는 식이에요 → O' : '틀린 식이에요 → X'}`);
  } else if(kind === 'choice'){
    p.title = '알맞은 답을 골라요'; p.input = 'choice'; p.opts = arithOpts(a, b, c, op);
    p.html = `${a} ${op} ${b} = ${SLOT('?')}`;
  } else if(kind === 'count'){
    p.title = '블록을 세어 봐요';
    const vis = lv <= 2
      ? (op === '+' ? `${cubes(a,COLORS[0])}<span class="hop">+</span>${cubes(b,COLORS[1])}` : cubes(a,COLORS[0],b))
      : `${tens(a,COLORS[0])}<span class="hop">+</span>${tens(b,COLORS[1])}`;
    p.html = `<div class="vis">${vis}</div><div class="ans-line">${op === '+' ? '블록은 모두' : '남은 블록은'} ${SLOT('?')}개</div>`;
  } else if(kind === 'array'){
    p.title = '블록을 세어 봐요';
    p.html = `<div class="vis">${arrayHTML(a,b)}</div><div class="ans-line">${a}개씩 ${b}줄 → ${SLOT('?')}개</div>`;
  } else if(kind === 'share'){
    p.title = '똑같이 나누어요';
    p.html = `<div class="vis">${cubes(a,COLORS[1])}<span class="hop">➜</span><span class="kids">${'🧒'.repeat(b)}</span></div>
      <p class="story">블록 ${a}개를 ${b}명에게 똑같이 나누면</p><div class="ans-line">한 명에게 ${SLOT('?')}개씩</div>`;
  } else {
    const [text, unit] = pick(WORD[op])(a, b);
    p.title = '이야기 문제'; p.unit = unit;
    p.html = `<p class="story">${esc(text)}</p><div class="ans-line">답: ${SLOT('?')} ${unit}</div>`;
  }
  p.hint = hintHTML(p);
  p.explain = exp(`${a} ${op} ${b} = ${c}`) + extra;
  return p;
}

/* ---------- 덧셈·뺄셈·곱셈·나눗셈 힌트 ---------- */
function hintHTML(p){
  const {a, b, c, op, lv, kind} = p;
  if(op === '×'){
    if(a >= 10){
      const t = a - a%10, o = a%10;
      return tip(`${a} = ${t} + ${o} 로 나누어서 곱해 봐!<br>${t} × ${b} = ${t*b}, ${o} × ${b} = ${o*b} → 둘을 더하면?`);
    }
    const skip = Array.from({length:b-1}, (_,i) => a*(i+1)).join(', ');
    return (kind === 'array' ? '' : `<div class="hint-row">${arrayHTML(a,b)}</div>`) + tip(`${a}씩 ${b}번 뛰어 세어 봐!<br>${skip}, ?`);
  }
  if(op === '÷'){
    return `<div class="hint-row">${groupsHTML(b,c)}</div>` + tip(`블록 ${a}개를 ${b}묶음으로 똑같이 나누었어!<br>${b}단을 떠올려 봐: ${b} × ? = ${a}`);
  }
  if(kind === 'count') return tip(lv <= 2 ? '블록을 하나씩 손가락으로 짚으면서 세어 봐!' : '막대 1개 = 블록 10개!<br>막대를 10, 20, 30… 세고 낱개를 더해 봐!');
  if(lv <= 2){
    if(op === '+') return `<div class="hint-row">${cubes(a,COLORS[0])}<span class="hop">+</span>${cubes(b,COLORS[1])}</div>` + tip('빨간 블록과 파란 블록을 모두 세어 봐!');
    return `<div class="hint-row">${cubes(a,COLORS[0],b)}</div>` + tip(`블록 ${a}개 중에서 ✕표 한 ${b}개를 빼면 몇 개 남을까?`);
  }
  if(lv <= 4){
    const oa = a%10, ob = b%10;
    const t = op === '+'
      ? `일의 자리끼리 먼저: ${oa} + ${ob}${oa+ob >= 10 ? ' → 10이 넘으면 십의 자리로 1을 올려 줘!' : ''}`
      : (oa < ob ? `일의 자리 ${oa}에서 ${ob}를 뺄 수 없으면, 십의 자리에서 10을 빌려 와!` : `일의 자리끼리 먼저: ${oa} − ${ob}`);
    return `<div class="hint-row">${tens(a,COLORS[0])}<span class="hop">${op}</span>${tens(b,COLORS[1])}</div>` + tip(`막대 1개 = 블록 10개!<br>${t}`);
  }
  return tip('세로로 써서 일의 자리 → 십의 자리 → 백의 자리 순서로!') +
    `<div class="vert"><div>${a}</div><div>${op} ${b}</div><div class="ln"></div></div>`;
}

const MAKERS = {};

/* =========================================================
   🕰 시계 탑
   ========================================================= */
const fmtT = (h, m) => m === 0 ? `${h}시` : `${h}시 ${m}분`;
const wrapH = h => ((h - 1) % 12 + 12) % 12 + 1;
const tmT = t => { t = ((t % 720) + 720) % 720; return fmtT(Math.floor(t/60) || 12, t % 60); };
function timeOpts(h, m, lv){
  const c = [[wrapH(h+1),m], [wrapH(h-1),m]];
  if(m >= 5 && m % 5 === 0) c.push([m/5, (h%12)*5]);         // 두 바늘을 바꿔 읽는 실수
  if(m >= 30) c.push([wrapH(h+1), m]);                        // 짧은바늘이 다음 숫자에 가까울 때
  if(lv <= 2) c.push([h, m === 0 ? 30 : 0], [wrapH(h+6), m]);
  if(lv >= 3) c.push([h,(m+5)%60], [h,(m+55)%60]);
  if(lv >= 4) c.push([h,(m+1)%60], [h,(m+59)%60]);
  return withOpts(fmtT(h,m), c.map(([a,b]) => fmtT(a,b)), () => fmtT(rnd(1,12), m));
}
MAKERS.clock = lv => {
  const h = rnd(1,12), m = lv === 1 ? 0 : lv === 2 ? pick([0,30,30]) : lv === 3 ? rnd(0,11)*5 : lv === 4 ? rnd(0,59) : rnd(0,11)*5;
  const kind = pickKind(lv === 5 ? {after:45, duration:25, read:30}
    : lv === 1 ? {read:60, ox:20, hand:20} : {read:50, ox:20, hand:15, minute: lv >= 3 ? 15 : 0});
  const T = fmtT(h, m), vis = `<div class="vis">${clockSVG(h,m)}</div>`;
  const hintRead = tip(lv <= 2
    ? '짧은바늘(빨강)은 몇 시, 긴바늘(파랑)은 몇 분!<br>긴바늘이 12에 있으면 "정각", 6에 있으면 "30분"이야.'
    : lv === 3 ? '긴바늘이 숫자 한 칸 갈 때마다 5분!<br>1 → 5분, 2 → 10분, 3 → 15분 … 뛰어 세어 봐.'
    : '숫자 한 칸 = 5분, 작은 눈금 한 칸 = 1분!<br>5분씩 세고 남은 눈금을 더해 봐.');
  const base = {u:'clock', lv, kind, key:`c${kind}${h}:${m}`};

  if(kind === 'read') return P({...base, title:'몇 시 몇 분일까요?', input:'choice', answer:T, opts:timeOpts(h,m,lv),
    html: vis + `<div class="ans-line">${SLOT('?')}</div>`, hint:hintRead, explain:exp(`정답은 ${T}`), label:`시계 읽기 (${T})`});
  if(kind === 'ox'){
    const show = Math.random() < .5 ? T : pick(timeOpts(h,m,lv).filter(t => t !== T));
    return P({...base, title:'맞을까, 틀릴까?', input:'ox', answer: show === T ? 'O' : 'X',
      html: vis + `<div class="ox-ask big">이 시계는 <b>${ieyo(show)}</b></div>`, hint:hintRead, explain:exp(`이 시계는 ${ieyo(T)}`), label:`시계 OX (${T})`});
  }
  if(kind === 'hand'){
    if(lv === 1) return P({...base, title:'짧은바늘을 봐요', answer:String(h),
      html: vis + `<div class="ans-line">짧은바늘이 가리키는 수: ${SLOT('?')}</div>`,
      hint:tip('짧은바늘은 빨간색 짧은 바늘이야!'), explain:exp(`짧은바늘이 ${h}에 있어요 → ${h}시`), label:`짧은바늘 읽기 (${h}시)`});
    const mm = (Math.round(m/5)*5) % 60, ans = mm === 0 ? 12 : mm/5;
    return P({...base, key:`chand${mm}`, title:'긴바늘은 어디에?', answer:String(ans),
      html: `<div class="vis">${clockSVG(h,mm,{noMin:1})}</div><div class="ans-line">${fmtT(h,mm)}일 때 긴바늘은 ${SLOT('?')}</div>`,
      hint:tip('긴바늘이 12에 있으면 0분, 한 칸 갈 때마다 5분씩!<br>5분 → 1, 10분 → 2, 15분 → 3 …'),
      explain:exp(`${mm}분 → 긴바늘은 ${ans}`), label:`긴바늘 위치 (${fmtT(h,mm)})`});
  }
  if(kind === 'minute') return P({...base, title:'몇 분일까요?', answer:String(m),
    html: vis + `<div class="ans-line">긴바늘을 보면 ${SLOT('?')}분</div>`, hint:hintRead, explain:exp(`${T} → ${m}분`), label:`분 읽기 (${T})`});
  if(kind === 'after'){
    const add = pick([60,120,180,30,90,-60,-120]);
    const phrase = add === 30 ? '30분 후' : add === 90 ? '1시간 30분 후' : add > 0 ? `${add/60}시간 후` : `${-add/60}시간 전`;
    const now = (h%12)*60 + m, ans = tmT(now + add);
    return P({...base, title:'시간 계산', input:'choice', answer:ans,
      opts: withOpts(ans, [tmT(now - add), tmT(now + add + 60), tmT(now + add - 60), tmT(now + add + 30)], k => tmT(now + add + (k+2)*60)),
      html: vis + `<p class="story">지금 시각에서 <b>${phrase}</b>는 몇 시 몇 분일까요?</p><div class="ans-line">${SLOT('?')}</div>`,
      hint:tip('시계 바늘을 머릿속으로 돌려 봐!<br>1시간 = 짧은바늘이 숫자 한 칸, 30분 = 긴바늘 반 바퀴'),
      explain:exp(`${T}에서 ${phrase} → ${ans}`), label:`${T}에서 ${phrase}`});
  }
  const a = rnd(1,8), d = rnd(1,4), b = a + d;                 // duration
  return P({...base, key:`cdur${a}-${b}`, title:'걸린 시간', answer:String(d),
    html:`<div class="vis">${clockSVG(a,0,{small:1})}<span class="hop">➜</span>${clockSVG(b,0,{small:1})}</div>
      <p class="story">${a}시에 시작해서 ${b}시에 끝났어요. 몇 시간 걸렸을까요?</p><div class="ans-line">${SLOT('?')}시간</div>`,
    hint:tip(`${a}시 → ${a+1}시 → … 짧은바늘이 몇 칸 움직였는지 세어 봐!`), explain:exp(`${b} − ${a} = ${d}시간`), label:`${a}시~${b}시 걸린 시간`});
};

/* =========================================================
   🔷 도형 광장
   ========================================================= */
const SHP = {tri:['삼각형',3], rtri:['직각삼각형',3], square:['정사각형',4], rect:['직사각형',4], circle:['원',0], pent:['오각형',5], hex:['육각형',6]};
const basicName = t => ({tri:'삼각형', rtri:'삼각형', square:'사각형', rect:'사각형', circle:'원', pent:'오각형', hex:'육각형'})[t];
const SHAPE_FACTS = [
  ['정사각형은 네 변의 길이가 모두 같아요.','O'], ['직사각형은 네 각이 모두 직각이에요.','O'],
  ['원에는 꼭짓점이 1개 있어요.','X'], ['삼각형은 변이 3개, 꼭짓점이 3개예요.','O'],
  ['오각형의 꼭짓점은 6개예요.','X'], ['육각형의 변은 6개예요.','O'],
  ['직각삼각형에는 직각이 2개 있어요.','X'], ['사각형의 꼭짓점은 4개예요.','O'],
  ['정사각형은 직사각형이라고도 할 수 있어요.','O'], ['모든 직사각형은 정사각형이에요.','X'],
  ['원은 곧은 선(변)이 없어요.','O'], ['삼각형에는 꼭짓점이 4개 있어요.','X'],
];
MAKERS.shape = lv => {
  const col = pick(COLORS.slice(0,5)), tilt = rnd(-20,20);
  const draw = t => `<div class="vis">${shapeSVG(t, col, t === 'circle' ? 0 : tilt)}</div>`;
  if(lv === 1){
    const t = pick(['tri','rtri','square','rect','circle','pent','hex']), ans = basicName(t);
    const hint = tip('뾰족한 곳(꼭짓점)을 세어 봐!<br>3개 → 삼각형, 4개 → 사각형, 5개 → 오각형, 6개 → 육각형, 없으면 → 원');
    if(Math.random() < .7) return P({u:'shape', lv, kind:'name', key:`s1${t}${tilt}`, title:'이 도형의 이름은?', input:'choice', answer:ans,
      opts: withOpts(ans, ['삼각형','사각형','원','오각형','육각형'], () => '삼각형'),
      html: draw(t) + `<div class="ans-line">${SLOT('?')}</div>`, hint, explain:exp(`이 도형은 ${ieyo(ans)}`), label:`도형 이름 (${ans})`});
    const show = Math.random() < .5 ? ans : pick(['삼각형','사각형','원','오각형','육각형'].filter(n => n !== ans));
    return P({u:'shape', lv, kind:'ox', key:`s1o${t}${show}`, title:'맞을까, 틀릴까?', input:'ox', answer: show === ans ? 'O' : 'X',
      html: draw(t) + `<div class="ox-ask big">이 도형은 <b>${ieyo(show)}</b></div>`, hint, explain:exp(`이 도형은 ${ieyo(ans)}`), label:`도형 OX (${ans})`});
  }
  if(lv === 2){
    const t = Math.random() < .1 ? 'circle' : pick(['tri','rtri','square','rect','pent','hex']);
    const what = pick(['꼭짓점','변']), ans = SHP[t][1];
    const hint = tip('손가락으로 하나씩 짚으면서 세어 봐!<br>꼭짓점 = 뾰족한 곳, 변 = 곧은 선');
    const ex = exp(t === 'circle' ? '원은 꼭짓점도 변도 없어요 → 0개' : `${basicName(t)}의 ${what}: ${ans}개`);
    if(Math.random() < .7) return P({u:'shape', lv, kind:'count', key:`s2${t}${what}`, title:`${what}을 세어 봐요`, answer:String(ans),
      html: draw(t) + `<div class="ans-line">${what}은 ${SLOT('?')}개</div>`, hint, explain:ex, label:`${basicName(t)} ${what} 세기`});
    const n = Math.random() < .5 ? ans : Math.max(0, ans + pick([-1,1,2]));
    return P({u:'shape', lv, kind:'ox', key:`s2o${t}${what}${n}`, title:'맞을까, 틀릴까?', input:'ox', answer: n === ans ? 'O' : 'X',
      html: draw(t) + `<div class="ox-ask big">이 도형의 ${what}은 <b>${n}개</b>예요.</div>`, hint, explain:ex, label:`${basicName(t)} ${what} OX`});
  }
  if(lv === 3){
    if(Math.random() < .5){
      const [s, a] = pick(SHAPE_FACTS);
      return P({u:'shape', lv, kind:'fact', key:`s3f${s}`, title:'맞을까, 틀릴까?', input:'ox', answer:a,
        html:`<div class="vis">${shapeSVG('square','#ffc93c')}${shapeSVG('rect','#1e88e5')}${shapeSVG('rtri','#3cb44b')}</div><div class="ox-ask big">${s}</div>`,
        hint:tip('직각 = ㄴ자처럼 반듯한 모서리!'), explain:exp(`${s} → ${a}`), label:`도형 OX: ${s}`});
    }
    const t = pick(['rtri','square','rect','circle','tri']), ans = SHP[t][0];
    const no = {rtri:['삼각형'], square:['직사각형']}[t] || [];
    return P({u:'shape', lv, kind:'name3', key:`s3${t}${tilt}`, title:'이 도형의 이름은?', input:'choice', answer:ans,
      opts: withOpts(ans, ['직각삼각형','정사각형','직사각형','원','삼각형','오각형'].filter(n => !no.includes(n)), () => '육각형'),
      html: draw(t) + `<div class="ans-line">${SLOT('?')}</div>`,
      hint:tip('직각 = ㄴ자처럼 반듯한 모서리!<br>정사각형: 네 변의 길이가 모두 같아요. 직사각형: 네 각이 모두 직각이에요.'),
      explain:exp(`이 도형은 ${ieyo(ans)}`), label:`도형 이름 (${ans})`});
  }
  const [x, y] = shuffle(['tri','square','pent','hex']).slice(0,2);
  const a = rnd(1,4), b = rnd(1,3), what = pick(['변','꼭짓점']), vx = SHP[x][1], vy = SHP[y][1], ans = a*vx + b*vy;
  const mini = t => shapeSVG(t, t === x ? '#ffc93c' : '#1e88e5');
  return P({u:'shape', lv, kind:'sum', key:`s4${x}${a}${y}${b}${what}`, title:'모두 몇 개일까요?', answer:String(ans),
    html:`<div class="vis shapes">${mini(x).repeat(a)}<span class="hop">+</span>${mini(y).repeat(b)}</div>
      <p class="story">${basicName(x)} ${a}개와 ${basicName(y)} ${b}개의 ${what}은 모두 몇 개일까요?</p><div class="ans-line">${SLOT('?')}개</div>`,
    hint:tip(`${basicName(x)} 한 개의 ${what}: ${vx}개, ${basicName(y)} 한 개의 ${what}: ${vy}개<br>${vx}씩 ${a}번, ${vy}씩 ${b}번을 더해 봐!`),
    explain:exp(`${vx} × ${a} + ${vy} × ${b} = ${ans}`), label:`${basicName(x)} ${a}개 + ${basicName(y)} ${b}개의 ${what}`});
};

/* =========================================================
   🏪 시장 거리 (돈)
   ========================================================= */
const ITEMS = [['🍭','사탕'],['🍪','과자'],['🧃','주스'],['✏️','연필'],['📒','공책'],['🍦','아이스크림'],['🧸','곰 인형'],['🎈','풍선'],['🍩','도넛'],['⚽','공']];
const sumL = l => l.reduce((a,b) => a+b, 0);
function coinsFor(lv){
  const list = [], add = (v, n) => { for(let i=0;i<n;i++) list.push(v); };
  if(lv === 1){ add(100, rnd(0,4)); add(10, rnd(1,6)); }
  else if(lv === 2){ add(500, rnd(0,1)); add(100, rnd(0,4)); add(50, rnd(0,2)); add(10, rnd(1,5)); }
  else { add(1000, rnd(1,3)); add(500, rnd(0,1)); add(100, rnd(0,4)); add(50, rnd(0,1)); add(10, rnd(0,4)); }
  return list.sort((a,b) => b-a);
}
function moneyExplain(list){
  const g = {}; list.forEach(v => g[v] = (g[v]||0) + 1);
  return Object.keys(g).sort((a,b) => b-a).map(v => `${v}원 ${g[v]}${v >= 1000 ? '장' : '개'}`).join(' + ') + ` = ${sumL(list)}원`;
}
const tag = ([e, n], p) => `<span class="tag"><span class="e">${e}</span><span>${n}</span><b>${p}원</b></span>`;
MAKERS.money = lv => {
  const kind = pickKind(lv <= 3 ? {count:60, choice:25, ox:15} : lv === 4 ? {buy:55, count:25, ox:20} : {change:55, buy:25, ox:20});
  const hintCount = tip('큰 돈부터 세어 봐!<br>1000원 → 500원 → 100원 → 50원 → 10원 순서로 더하면 쉬워.');
  if(kind === 'count' || kind === 'choice' || kind === 'ox'){
    const list = coinsFor(Math.min(lv,3)), total = sumL(list), key = `m${kind}${list.join('.')}`;
    if(kind === 'count') return P({u:'money', lv, kind, key, title:'돈은 모두 얼마일까요?', answer:String(total),
      html: moneyHTML(list) + `<div class="ans-line">모두 ${SLOT('?')}원</div>`, hint:hintCount, explain:exp(moneyExplain(list)), label:`돈 세기 (${total}원)`});
    if(kind === 'choice') return P({u:'money', lv, kind, key, title:'돈은 모두 얼마일까요?', input:'choice', answer:`${total}원`,
      opts: withOpts(`${total}원`, [total+10, total-10, total+50, total+100, total-100].filter(n => n > 0).map(n => `${n}원`), k => `${total + (k+2)*10}원`),
      html: moneyHTML(list) + `<div class="ans-line">${SLOT('?')}</div>`, hint:hintCount, explain:exp(moneyExplain(list)), label:`돈 세기 (${total}원)`});
    const it = pick(ITEMS), price = Math.max(10, total + pick([-1,1,1,0]) * rnd(1,10) * 10);
    return P({u:'money', lv, kind, key:key + price, title:'살 수 있을까요?', input:'ox', answer: total >= price ? 'O' : 'X',
      html: moneyHTML(list) + `<div class="ox-ask big">이 돈으로 ${price}원짜리 ${it[0]} ${eulreul(it[1])} 살 수 있어요.</div>`,
      hint:hintCount, explain:exp(`가진 돈 ${total}원 ${total >= price ? '≥' : '<'} ${price}원 → ${total >= price ? 'O' : 'X'}`), label:`${price}원짜리 살 수 있을까`});
  }
  if(kind === 'buy'){
    const [i1, i2] = shuffle(ITEMS.slice()).slice(0,2), p1 = rnd(10,90)*10, p2 = rnd(10,90)*10;
    return P({u:'money', lv, kind, key:`mb${p1}+${p2}`, title:'모두 얼마일까요?', answer:String(p1+p2),
      html:`<div class="vis items">${tag(i1,p1)}<span class="hop">+</span>${tag(i2,p2)}</div>
        <p class="story">${wa(i1[1])} ${eulreul(i2[1])} 사면 모두 얼마일까요?</p><div class="ans-line">${SLOT('?')}원</div>`,
      hint:tip(`${p1} + ${p2}<br>백의 자리끼리, 십의 자리끼리 더해 봐!`), explain:exp(`${p1}원 + ${p2}원 = ${p1+p2}원`), label:`${p1}원 + ${p2}원`});
  }
  const pay = pick([1000,1000,5000]), price = pay === 1000 ? rnd(10,95)*10 : rnd(100,490)*10, it = pick(ITEMS);
  return P({u:'money', lv, kind:'change', key:`mc${pay}-${price}`, title:'거스름돈은 얼마일까요?', answer:String(pay-price),
    html:`<div class="vis items">${tag(it,price)}<span class="hop">⬅</span>${moneyHTML([pay])}</div>
      <p class="story">${pay}원을 내고 ${eulreul(it[1])} 샀어요. 거스름돈은 얼마일까요?</p><div class="ans-line">${SLOT('?')}원</div>`,
    hint:tip(`거스름돈 = 낸 돈 − 물건값<br>${pay} − ${price}`), explain:exp(`${pay}원 − ${price}원 = ${pay-price}원`), label:`${pay}원 내고 ${price}원 거스름돈`});
};

/* =========================================================
   🧩 규칙 동굴
   ========================================================= */
const PSETS = [['🔴','🔵'],['🟥','🟨'],['🍎','🍌'],['⭐','🌙'],['🐶','🐱'],['🔺','🟦','🟢'],['🌸','🍀','🌼'],['🚗','🚌']];
MAKERS.pattern = lv => {
  if(lv === 1){
    const set = pick(PSETS), type = set.length === 3 ? pick(['ABC','AAB','ABB','AB']) : pick(['AB','AAB','ABB']);
    const unit = {AB:[0,1], AAB:[0,0,1], ABB:[0,1,1], ABC:[0,1,2]}[type].map(i => set[i]);
    const L = unit.length*2 + rnd(0, unit.length-1), seq = Array.from({length:L+1}, (_,i) => unit[i % unit.length]);
    const ans = seq[L], others = PSETS.flat().filter(x => !set.includes(x));
    return P({u:'pattern', lv, kind:'shapes', key:`p1${unit.join('')}${L}`, title:'다음에 올 것은?', input:'choice', answer:ans,
      opts: withOpts(ans, [...set, ...shuffle(others).slice(0,2)], () => pick(others)),
      html:`<div class="seq emo">${seq.slice(0,L).map(x => `<span class="sq">${x}</span>`).join('')}<span class="sq">${SLOT('?')}</span></div>`,
      hint:tip(`되풀이되는 묶음을 찾아봐!<br>${unit.join('')} | ${unit.join('')} | …`), explain:exp(seq.join(' ')), label:`모양 규칙 ${unit.join('')}`});
  }
  let t = [], rule;
  if(lv === 2){ const s = pick([2,3,5,10]), a = rnd(1,20); t = [0,1,2,3,4,5].map(i => a + s*i); rule = `${s}씩 커져요`; }
  else if(lv === 3){
    if(Math.random() < .5){ const s = pick([2,3,5,10]), a = rnd(6,12)*s; t = [0,1,2,3,4,5].map(i => a - s*i); rule = `${s}씩 작아져요`; }
    else { const s = pick([3,4,6,7,9]), a = rnd(1,15); t = [0,1,2,3,4,5].map(i => a + s*i); rule = `${s}씩 커져요`; }
  } else if(lv === 4){
    const k = pick(['h','x2','grow']);
    if(k === 'h'){ const a = rnd(1,4)*100 + pick([0,10,20,50]); t = [0,1,2,3,4,5].map(i => a + 100*i); rule = '100씩 커져요'; }
    else if(k === 'x2'){ const a = rnd(1,5); t = [0,1,2,3,4,5].map(i => a * 2**i); rule = '2배씩 커져요'; }
    else { let a = rnd(1,10); t = [a]; for(let i=1;i<6;i++){ a += i; t.push(a); } rule = '+1, +2, +3, … 더하는 수가 1씩 커져요'; }
  } else {
    const k = pick(['alt','x3','alt']);
    if(k === 'x3'){ const a = rnd(1,3); t = [0,1,2,3,4,5].map(i => a * 3**i); rule = '3배씩 커져요'; }
    else { const up = rnd(3,6), dn = rnd(1,2); let a = rnd(1,10); t = [a]; for(let i=1;i<6;i++){ a += i % 2 ? up : -dn; t.push(a); } rule = `+${up}, −${dn}이 번갈아 나와요`; }
  }
  const bi = lv >= 3 && Math.random() < .4 ? rnd(1,4) : 5;
  const known = [0,1,2].find(i => i !== bi && i+1 !== bi);
  return P({u:'pattern', lv, kind: bi === 5 ? 'next' : 'middle', key:`p${t.join(',')}@${bi}`, title: bi === 5 ? '다음에 올 수는?' : '빈칸에 알맞은 수는?',
    answer:String(t[bi]),
    html:`<div class="seq">${t.map((x,i) => `<span class="sq num">${i === bi ? SLOT('?') : x}</span>`).join('')}</div>`,
    hint:tip(`옆에 있는 수끼리 비교해 봐!<br>${t[known]} → ${t[known+1]} : 얼마나 변했을까?`),
    explain:exp(`규칙: ${rule}<br>${t.join(', ')}`), label:`수 규칙 (${rule})`});
};

/* =========================================================
   📏 측정 공방
   ========================================================= */
const MEASURE_FACTS = [['1kg은 1000g이에요.','O'],['1L는 100mL예요.','X'],['1m는 100cm예요.','O'],['1kg은 100g이에요.','X'],
  ['1L는 1000mL예요.','O'],['1cm는 10mm예요.','O'],['100cm는 10m예요.','X'],['2kg은 2000g이에요.','O']];
const mcm = (m, c) => c ? `${m}m ${c}cm` : `${m}m`;
MAKERS.measure = lv => {
  if(lv <= 2){
    const from = lv === 1 ? 0 : rnd(1,5), len = lv === 1 ? rnd(2,12) : rnd(2, Math.min(9, 15-from));
    return P({u:'measure', lv, kind:'ruler', key:`r${from}+${len}`, title:'길이는 몇 cm일까요?', answer:String(len),
      html:`<div class="vis">${rulerSVG(from, len, pick(COLORS))}</div><div class="ans-line">막대의 길이는 ${SLOT('?')}cm</div>`,
      hint:tip(lv === 1 ? '막대 왼쪽 끝이 0에 맞춰져 있어!<br>오른쪽 끝 눈금의 숫자를 읽어 봐.' : `왼쪽 끝은 ${from}, 오른쪽 끝은 몇일까?<br>끝 눈금 − 시작 눈금 = 길이!`),
      explain:exp(lv === 1 ? `오른쪽 끝 눈금이 ${len} → ${len}cm` : `${from+len} − ${from} = ${len}cm`), label:`자로 재기 (${len}cm)`});
  }
  if(lv === 3){
    const k = pickKind({toCm:40, toM:30, cmp:30}), hint = tip('1m = 100cm 야!<br>2m 35cm = 200cm + 35cm = 235cm');
    if(k === 'toCm'){ const m = rnd(1,5), c = rnd(1,99);
      return P({u:'measure', lv, kind:k, key:`mc${m}.${c}`, title:'cm로 바꿔 봐요', answer:String(m*100+c),
        html:`${mcm(m,c)} = ${SLOT('?')}cm`, hint, explain:exp(`${m*100}cm + ${c}cm = ${m*100+c}cm`), label:`${mcm(m,c)} → cm`}); }
    if(k === 'toM'){ const tot = rnd(101,599), m = Math.floor(tot/100), c = tot % 100, ans = mcm(m,c);
      return P({u:'measure', lv, kind:k, key:`cm${tot}`, title:'m와 cm로 바꿔 봐요', input:'choice', answer:ans,
        opts: withOpts(ans, [mcm(m+1,c), mcm(m,(c+10)%100), mcm(Math.floor(tot/10), tot%10), mcm(m-1 || m+2, c)], k2 => mcm(m+k2+2, c)),
        html:`${tot}cm = ${SLOT('?')}`, hint, explain:exp(`${tot}cm = ${m*100}cm + ${c}cm = ${ans}`), label:`${tot}cm → m, cm`}); }
    const m = rnd(1,4), c = rnd(0,9)*10 + rnd(0,9), L = m*100 + c, N = L + pick([0, rnd(1,9), -rnd(1,9), 10, -10, 100*pick([1,-1])]);
    return P({u:'measure', lv, kind:k, key:`cmp${L}?${N}`, title:'알맞은 기호를 골라요', input:'cmp', empty:'○', answer:cmpSym(L, N),
      html:`${mcm(m,c)} ${SLOT('○')} ${N}cm`, hint, explain:exp(`${mcm(m,c)} = ${L}cm 이니까 ${L}cm ${cmpSym(L,N)} ${N}cm`), label:`${mcm(m,c)}와 ${N}cm 비교`});
  }
  if(lv === 4){
    const k = pickKind({addcm:40, subcm:30, addm:30}), hint = tip('cm끼리 계산해 봐!<br>m가 있으면 먼저 cm로 바꿔: 1m = 100cm');
    if(k === 'addcm'){ const a = rnd(12,60), b = rnd(12,60);
      return P({u:'measure', lv, kind:k, key:`a${a}+${b}`, title:'길이를 더해요', answer:String(a+b), html:`${a}cm + ${b}cm = ${SLOT('?')}cm`, hint, explain:exp(`${a} + ${b} = ${a+b}cm`), label:`${a}cm + ${b}cm`}); }
    if(k === 'subcm'){ const a = rnd(40,99), b = rnd(11,a-5);
      return P({u:'measure', lv, kind:k, key:`s${a}-${b}`, title:'길이를 빼요', answer:String(a-b), html:`${a}cm − ${b}cm = ${SLOT('?')}cm`, hint, explain:exp(`${a} − ${b} = ${a-b}cm`), label:`${a}cm − ${b}cm`}); }
    const m = rnd(1,3), c1 = rnd(10,70), c2 = rnd(10,29), ans = m*100 + c1 + c2;
    return P({u:'measure', lv, kind:k, key:`am${m}.${c1}+${c2}`, title:'길이를 더해요', answer:String(ans),
      html:`${mcm(m,c1)} + ${c2}cm = ${SLOT('?')}cm`, hint, explain:exp(`${m*100+c1}cm + ${c2}cm = ${ans}cm`), label:`${mcm(m,c1)} + ${c2}cm`});
  }
  const k = pickKind({kg:35, L:30, cmpW:20, fact:15}), hint = tip('1kg = 1000g, 1L = 1000mL!');
  if(k === 'fact'){ const [s, a] = pick(MEASURE_FACTS);
    return P({u:'measure', lv, kind:k, key:`f${s}`, title:'맞을까, 틀릴까?', input:'ox', answer:a, html:`<div class="ox-ask big">${s}</div>`, hint, explain:exp(`${s} → ${a}`), label:`단위 OX: ${s}`}); }
  const big = rnd(1,5), small = Math.random() < .5 ? rnd(1,9)*100 : rnd(10,99)*10, tot = big*1000 + small;
  if(k === 'cmpW'){ const N = tot + pick([0, 100, -100, 10, -10, 1000]);
    return P({u:'measure', lv, kind:k, key:`w${tot}?${N}`, title:'알맞은 기호를 골라요', input:'cmp', empty:'○', answer:cmpSym(tot, N),
      html:`${big}kg ${small}g ${SLOT('○')} ${N}g`, hint, explain:exp(`${big}kg ${small}g = ${tot}g 이니까 ${tot}g ${cmpSym(tot,N)} ${N}g`), label:`${big}kg ${small}g와 ${N}g 비교`}); }
  const [U, u2] = k === 'kg' ? ['kg','g'] : ['L','mL'];
  return P({u:'measure', lv, kind:k, key:`${U}${tot}`, title:`${u2}로 바꿔 봐요`, answer:String(tot),
    html:`${big}${U} ${small}${u2} = ${SLOT('?')}${u2}`, hint, explain:exp(`${big*1000}${u2} + ${small}${u2} = ${tot}${u2}`), label:`${big}${U} ${small}${u2} → ${u2}`});
};

/* =========================================================
   🍕 분수 빵집
   ========================================================= */
MAKERS.frac = lv => {
  const col = pick(['#ef5da8','#ffc93c','#ff8a1f','#3cb44b','#1e88e5']);
  const pic = (n, k) => Math.random() < .6 ? pieSVG(n, k, col) : barSVG(n, k, col);
  const hintRead = tip('아래 수(분모) = 똑같이 나눈 전체 조각 수<br>위 수(분자) = 색칠한 조각 수');
  const fopts = (n, k) => {
    const ans = `${k}/${n}`, c = [`${n-k}/${n}`, `${k}/${n+1}`, `${Math.min(k+1,n-1)}/${n}`, `${k}/${Math.max(n-1,k+1)}`, `${Math.max(k-1,1)}/${n}`];
    const opts = withOpts(ans, c.filter(v => { const [a,b] = v.split('/').map(Number); return a < b; }), j => `${k}/${n+j+2}`);
    return {opts, labels: Object.fromEntries(opts.map(v => { const [a,b] = v.split('/'); return [v, fracHTML(a,b)]; }))};
  };
  if(lv <= 2){
    const n = rnd(2,8), k = rnd(1,n-1), vis = `<div class="vis">${pic(n,k)}</div>`;
    const ex = exp(`전체 ${n}조각 중 ${k}조각 → ${fracHTML(k,n)} (${n}분의 ${k})`);
    const kind = pickKind(lv === 1 ? {read:65, parts:35} : {num:40, den:30, ox:30});
    if(kind === 'read'){ const o = fopts(n, k);
      return P({u:'frac', lv, kind, key:`f${k}/${n}`, title:'색칠한 부분을 분수로', input:'choice', answer:`${k}/${n}`, ...o,
        html: vis + `<div class="ans-line">색칠한 부분은 ${SLOT('?')}</div>`, hint:hintRead, explain:ex, label:`분수 읽기 (${k}/${n})`}); }
    if(kind === 'parts'){ const askN = Math.random() < .5;
      return P({u:'frac', lv, kind, key:`fp${k}/${n}${askN}`, title:'조각을 세어 봐요', answer:String(askN ? n : k),
        html: vis + `<div class="ans-line">${askN ? '똑같이 나눈 조각은 모두' : '색칠한 조각은'} ${SLOT('?')}개</div>`,
        hint:tip('조각을 하나씩 손가락으로 짚으면서 세어 봐!'), explain:ex, label:`분수 조각 세기`}); }
    if(kind === 'num') return P({u:'frac', lv, kind, key:`fn${k}/${n}`, title:'□에 알맞은 수는?', answer:String(k), empty:'□',
      html: vis + `<div class="ans-line">색칠한 부분은 ${fracHTML(SLOT('□'), n)}</div>`, hint:hintRead, explain:ex, label:`분자 쓰기 (${k}/${n})`});
    if(kind === 'den'){ const askDen = Math.random() < .5;
      return P({u:'frac', lv, kind, key:`fd${k}/${n}${askDen}`, title: askDen ? '분모는 얼마일까요?' : '분자는 얼마일까요?', answer:String(askDen ? n : k),
        html:`<div class="vis">${fracHTML(k,n)}</div><div class="ans-line">${n}분의 ${k}에서 ${askDen ? '분모' : '분자'}는 ${SLOT('?')}</div>`,
        hint:tip('분수에서 아래에 있는 수가 분모, 위에 있는 수가 분자!'), explain:exp(`${fracHTML(k,n)} → 분모 ${n}, 분자 ${k}`), label:`분모·분자 (${k}/${n})`}); }
    const [sa, sb] = Math.random() < .5 ? [k, n] : pick([[n-k, n], [k, n+1]]);
    const ok = sa === k && sb === n;
    return P({u:'frac', lv, kind:'ox', key:`fo${k}/${n}=${sa}/${sb}`, title:'맞을까, 틀릴까?', input:'ox', answer: ok ? 'O' : 'X',
      html: vis + `<div class="ox-ask big">색칠한 부분은 전체의 ${fracHTML(sa,sb)} 예요.</div>`, hint:hintRead, explain:ex, label:`분수 OX (${k}/${n})`});
  }
  if(lv === 3 && Math.random() < .75 || lv === 4 && Math.random() < .3){
    const n = rnd(3,9), k1 = rnd(1,n-1), k2 = Math.random() < .1 ? k1 : rnd(1,n-1), s = cmpSym(k1, k2);
    return P({u:'frac', lv, kind:'cmpSame', key:`fc${k1}/${n}?${k2}`, title:'더 큰 분수는?', input:'cmp', empty:'○', answer:s,
      html:`<div class="vis">${pieSVG(n,k1,col)}${pieSVG(n,k2,'#1e88e5')}</div><div class="ans-line">${fracHTML(k1,n)} ${SLOT('○')} ${fracHTML(k2,n)}</div>`,
      hint:tip('분모가 같으면 분자가 큰 쪽이 더 커!<br>색칠한 조각 수를 비교해 봐.'), explain:exp(`${k1} ${s} ${k2} 이니까 ${fracHTML(k1,n)} ${s} ${fracHTML(k2,n)}`), label:`${k1}/${n}와 ${k2}/${n} 비교`});
  }
  if(lv === 3){
    const n = rnd(2,8), k = rnd(1,n-1), o = fopts(n, k);
    return P({u:'frac', lv, kind:'read', key:`f${k}/${n}`, title:'색칠한 부분을 분수로', input:'choice', answer:`${k}/${n}`, ...o,
      html:`<div class="vis">${pic(n,k)}</div><div class="ans-line">색칠한 부분은 ${SLOT('?')}</div>`, hint:hintRead,
      explain:exp(`전체 ${n}조각 중 ${k}조각 → ${fracHTML(k,n)}`), label:`분수 읽기 (${k}/${n})`});
  }
  if(Math.random() < .55){
    const a = rnd(2,9), b = Math.random() < .1 ? a : rnd(2,9), s = cmpSym(b, a);   // 1/a vs 1/b: 분모가 작을수록 큼
    return P({u:'frac', lv, kind:'cmpUnit', key:`fu${a}?${b}`, title:'더 큰 분수는?', input:'cmp', empty:'○', answer:s,
      html:`<div class="vis">${pieSVG(a,1,col)}${pieSVG(b,1,'#1e88e5')}</div><div class="ans-line">${fracHTML(1,a)} ${SLOT('○')} ${fracHTML(1,b)}</div>`,
      hint:tip('똑같은 피자를 더 많이 나눌수록 한 조각은 더 작아져!<br>단위분수는 분모가 작을수록 커요.'),
      explain:exp(`${fracHTML(1,a)} ${s} ${fracHTML(1,b)} (분모가 ${a === b ? '같아요' : (a < b ? a : b) + '인 쪽이 더 커요'})`), label:`1/${a}와 1/${b} 비교`});
  }
  const n = rnd(2,9);
  return P({u:'frac', lv, kind:'whole', key:`fw${n}`, title:'몇 개가 모이면 1일까요?', answer:String(n),
    html:`<div class="vis">${pieSVG(n,1,col)}</div><div class="ans-line">${fracHTML(1,n)}이 ${SLOT('?')}개 모이면 1</div>`,
    hint:tip(`${n}조각으로 나눈 피자를 모두 모으면 피자 한 판!`), explain:exp(`${fracHTML(1,n)}이 ${n}개 → ${fracHTML(n,n)} = 1`), label:`1/${n}이 몇 개면 1`});
};

/* =========================================================
   공통 입구
   ========================================================= */
function makeProblem(u, lv, force){
  const p = ARITH.includes(u) ? makeArith(u, lv, force) : MAKERS[u](lv);
  p.u = u; p.lv = lv;
  return p;
}

const KIND_NAMES = {
  calc:'계산', blank:'빈칸 채우기', compare:'크기 비교', ox:'O/X', word:'이야기 문제', choice:'객관식', count:'세기',
  array:'블록 배열', share:'똑같이 나누기', read:'읽기', hand:'바늘 위치', minute:'분 읽기', after:'몇 시간 후', duration:'걸린 시간',
  name:'도형 이름', name3:'도형 이름', fact:'개념 O/X', sum:'변·꼭짓점 계산', buy:'물건값 더하기', change:'거스름돈',
  shapes:'모양 규칙', next:'다음 수', middle:'빈칸 수', ruler:'자로 재기', toCm:'cm로 바꾸기', toM:'m로 바꾸기', cmp:'길이 비교',
  addcm:'길이 더하기', subcm:'길이 빼기', addm:'m·cm 더하기', kg:'무게 단위', L:'들이 단위', cmpW:'무게 비교',
  parts:'조각 세기', num:'분자 쓰기', den:'분모·분자', cmpSame:'분수 비교', cmpUnit:'단위분수 비교', whole:'1 만들기',
};

/* =========================================================
   난이도 자동 조절 (섬마다 따로): 최근 5문제 중 4개 이상 → 레벨 업, 2개 이하 → 레벨 다운
   ========================================================= */
function pushRecent(u, ok){
  const st = S.units[u], max = UNIT[u].levels.length;
  st.recent.push(ok);
  if(st.recent.length > 5) st.recent.shift();
  if(st.recent.length === 5){
    const k = st.recent.filter(Boolean).length;
    if(k >= 4 && st.lv < max){ st.lv++; st.recent = []; return 'up'; }
    if(k <= 2 && st.lv > 1){ st.lv--; st.recent = []; return 'down'; }
  }
  return null;
}
// 자기 섬에서 높은 레벨일수록 블록을 더 줌
function earnFor(u, lv){ const r = lv / UNIT[u].levels.length; return r >= .95 ? 3 : r >= .7 ? 2 : 1; }
