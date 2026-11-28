/* =========================================================
   그림: 블록봇(꾸미기) / 보물상자 / 시계 / 돈 / 자 / 분수 / 도형 / 블록
   ========================================================= */
const SKINS = {
  classic:{head:'#ef4136', stud:'#c92f26', body:'#1e88e5', body2:'#1667b5', limb:'#ffc93c', feet:'#3cb44b'},
  ocean:  {head:'#1e88e5', stud:'#1667b5', body:'#13a89e', body2:'#0e8077', limb:'#bfe0ff', feet:'#5865f2'},
  forest: {head:'#3cb44b', stud:'#2a8a37', body:'#ffc93c', body2:'#e0a800', limb:'#ff8a1f', feet:'#b86b2c'},
  grape:  {head:'#8e5bd6', stud:'#6c3fb5', body:'#ef5da8', body2:'#c93f87', limb:'#ffc93c', feet:'#5865f2'},
  night:  {head:'#3d4a7a', stud:'#2c365c', body:'#8e5bd6', body2:'#6c3fb5', limb:'#bfe0ff', feet:'#ffc93c'},
  gold:   {head:'#ffc93c', stud:'#e0a800', body:'#ff8a1f', body2:'#d96d0c', limb:'#fff2a8', feet:'#ef4136'},
};
const HATS = {
  none:'',
  cap:`<path d="M22 28 Q22 2 60 2 Q98 2 98 28 Z" fill="#1e88e5"/><rect x="74" y="22" width="44" height="8" rx="4" fill="#1667b5"/><circle cx="60" cy="4" r="4" fill="#1667b5"/>`,
  beanie:`<path d="M20 30 Q20 0 60 0 Q100 0 100 30 Z" fill="#ef5da8"/><rect x="18" y="22" width="84" height="10" rx="5" fill="#fff"/><circle cx="60" cy="-3" r="9" fill="#fff"/>`,
  party:`<path d="M38 28 L60 -26 L82 28 Z" fill="#8e5bd6"/><path d="M45 12 L75 12 M51 -2 L69 -2" stroke="#ffc93c" stroke-width="5"/><circle cx="60" cy="-28" r="7" fill="#ffc93c"/>`,
  helmet:`<path d="M16 30 Q16 -4 60 -4 Q104 -4 104 30 Z" fill="#ffc93c"/><rect x="10" y="25" width="100" height="8" rx="4" fill="#e0a800"/><rect x="54" y="-2" width="12" height="28" rx="4" fill="#ffe27a"/>`,
  flower:`<g transform="translate(96 22)"><circle cx="0" cy="-9" r="7" fill="#ef5da8"/><circle cx="9" cy="-2" r="7" fill="#ef5da8"/><circle cx="5" cy="8" r="7" fill="#ef5da8"/><circle cx="-6" cy="8" r="7" fill="#ef5da8"/><circle cx="-9" cy="-2" r="7" fill="#ef5da8"/><circle r="5" fill="#ffc93c"/></g>`,
  crown:`<path d="M28 28 L28 4 L44 16 L60 -6 L76 16 L92 4 L92 28 Z" fill="#ffcf3d" stroke="#e0a800" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="18" r="5" fill="#ef4136"/><circle cx="42" cy="22" r="3.5" fill="#1e88e5"/><circle cx="78" cy="22" r="3.5" fill="#3cb44b"/>`,
};
const EXTRAS_FRONT = {
  none:'', cape:'',
  bowtie:`<path d="M60 90 L45 82 L45 98 Z M60 90 L75 82 L75 98 Z" fill="#ef4136"/><circle cx="60" cy="90" r="4" fill="#c92f26"/>`,
  scarf:`<rect x="28" y="83" width="64" height="12" rx="6" fill="#ef5da8"/><rect x="68" y="90" width="13" height="28" rx="4" fill="#ef5da8"/><path d="M70 112 L79 112" stroke="#fff" stroke-width="3"/>`,
  glasses:`<g fill="none" stroke="#ffc93c" stroke-width="3"><circle cx="45" cy="53" r="11"/><circle cx="75" cy="53" r="11"/><path d="M56 53 L64 53"/></g>`,
};

function botSVG(look){
  look = look || S.bot;
  const k = SKINS[look.skin] || SKINS.classic, hat = look.hat || 'none', ex = look.extra || 'none';
  const antenna = (hat === 'none' || hat === 'flower')
    ? `<line x1="60" y1="6" x2="60" y2="22" stroke="#5b5470" stroke-width="4" stroke-linecap="round"/><circle class="bot-light" cx="60" cy="7" r="6" fill="#ffc93c"/>` : '';
  return `
<svg class="bot" viewBox="0 0 120 160" aria-hidden="true">
 <g class="bot-all">
  ${ex === 'cape' ? `<path d="M30 88 L90 88 L106 150 L14 150 Z" fill="#ef4136"/><path d="M30 88 L90 88 L94 100 L26 100 Z" fill="#c92f26"/>` : ''}
  ${antenna}
  <rect x="30" y="18" width="20" height="10" rx="3" fill="${k.stud}"/>
  <rect x="70" y="18" width="20" height="10" rx="3" fill="${k.stud}"/>
  <rect x="16" y="25" width="88" height="60" rx="10" fill="${k.head}"/>
  <rect x="26" y="35" width="68" height="40" rx="8" fill="#2b2350"/>
  <g class="eyes-normal">
    <circle cx="45" cy="52" r="7" fill="#fff"/><circle cx="75" cy="52" r="7" fill="#fff"/>
    <circle cx="46" cy="53" r="3.5" fill="#2b2350"/><circle cx="76" cy="53" r="3.5" fill="#2b2350"/>
  </g>
  <g class="eyes-happy" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round">
    <path d="M38 55 Q45 45 52 55"/><path d="M68 55 Q75 45 82 55"/>
  </g>
  <g class="eyes-think">
    <circle cx="45" cy="54" r="6" fill="#fff"/><circle cx="75" cy="54" r="6" fill="#fff"/>
    <circle cx="47" cy="52" r="3" fill="#2b2350"/><circle cx="77" cy="52" r="3" fill="#2b2350"/>
    <path d="M37 42 L52 46" stroke="#ffc93c" stroke-width="3" stroke-linecap="round"/>
  </g>
  <path class="mouth-normal" d="M50 66 Q60 72 70 66" fill="none" stroke="#ffc93c" stroke-width="3" stroke-linecap="round"/>
  <path class="mouth-happy" d="M48 63 Q60 77 72 63 Z" fill="#ffc93c"/>
  ${HATS[hat] || ''}
  <rect x="50" y="84" width="20" height="8" fill="#5b5470"/>
  <rect x="36" y="86" width="14" height="8" rx="2" fill="${k.body2}"/>
  <rect x="70" y="86" width="14" height="8" rx="2" fill="${k.body2}"/>
  <rect x="28" y="90" width="64" height="44" rx="8" fill="${k.body}"/>
  <circle cx="60" cy="108" r="8" fill="${k.limb}"/>
  <circle cx="42" cy="122" r="3" fill="#ffffffaa"/><circle cx="78" cy="122" r="3" fill="#ffffffaa"/>
  <g class="arm-l"><rect x="10" y="94" width="16" height="32" rx="7" fill="${k.limb}"/></g>
  <g class="arm-r"><rect x="94" y="94" width="16" height="32" rx="7" fill="${k.limb}"/></g>
  <rect x="36" y="134" width="20" height="20" rx="4" fill="${k.feet}"/>
  <rect x="64" y="134" width="20" height="20" rx="4" fill="${k.feet}"/>
  ${EXTRAS_FRONT[ex] || ''}
 </g>
</svg>`;
}

function chestSVG(gold){
  const wood = gold ? '#ffcf3d' : '#b86b2c', wood2 = gold ? '#f4b400' : '#9a5521', band = gold ? '#fff2a8' : '#ffc93c';
  return `
<svg viewBox="0 0 160 140">
  <g class="glow"><circle cx="80" cy="60" r="70" fill="${gold?'#fff3a0':'#fff0c8'}" opacity=".8"/></g>
  <rect x="20" y="62" width="120" height="66" rx="8" fill="${wood2}"/>
  <rect x="20" y="62" width="120" height="66" rx="8" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="4"/>
  <rect x="72" y="62" width="16" height="66" fill="${band}"/>
  <rect x="66" y="66" width="28" height="24" rx="5" fill="#ffe680" stroke="#8a5a00" stroke-width="3"/>
  <circle cx="80" cy="77" r="3.5" fill="#8a5a00"/>
  <g class="lid">
    <path d="M20 64 Q20 26 80 26 Q140 26 140 64 Z" fill="${wood}"/>
    <path d="M20 64 Q20 26 80 26 Q140 26 140 64 Z" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="4"/>
    <rect x="72" y="26" width="16" height="38" fill="${band}"/>
  </g>
  ${gold ? '<text x="80" y="20" text-anchor="middle" font-size="22">✨</text>' : ''}
</svg>`;
}

/* ---------- 시계 ---------- */
const f1 = n => Math.round(n*10)/10;
function clockSVG(h, m, opt = {}){
  const hourA = ((h % 12) + m/60) * 30, minA = m * 6;
  let nums = '', ticks = '';
  for(let i=1;i<=12;i++){
    const a = i*30*Math.PI/180;
    nums += `<text x="${f1(100+70*Math.sin(a))}" y="${f1(100-70*Math.cos(a)+8)}" text-anchor="middle" font-size="23" fill="#2b2350">${i}</text>`;
  }
  for(let i=0;i<60;i++){
    const a = i*6*Math.PI/180, r1 = i%5 ? 87 : 82;
    ticks += `<line x1="${f1(100+r1*Math.sin(a))}" y1="${f1(100-r1*Math.cos(a))}" x2="${f1(100+92*Math.sin(a))}" y2="${f1(100-92*Math.cos(a))}" stroke="${i%5?'#b9b1c6':'#5b5470'}" stroke-width="${i%5?1.5:3}"/>`;
  }
  return `<svg class="clock${opt.small?' small':''}" viewBox="0 0 200 200" aria-label="시계">
    <circle cx="100" cy="100" r="96" fill="#fff" stroke="#13a89e" stroke-width="8"/>${ticks}${nums}
    <line x1="100" y1="100" x2="100" y2="54" stroke="#ef4136" stroke-width="9" stroke-linecap="round" transform="rotate(${f1(hourA)} 100 100)"/>
    ${opt.noMin ? '' : `<line x1="100" y1="100" x2="100" y2="22" stroke="#1e88e5" stroke-width="5" stroke-linecap="round" transform="rotate(${minA} 100 100)"/>`}
    <circle cx="100" cy="100" r="7" fill="#2b2350"/></svg>`;
}

/* ---------- 돈 ---------- */
function moneyHTML(list){
  return `<div class="money">${list.map(v => v >= 1000
    ? `<span class="bill">${v}<small>원</small></span>`
    : `<span class="coin c${v}">${v}</span>`).join('')}</div>`;
}

/* ---------- 자 ---------- */
function rulerSVG(from, len, color='#ef4136'){
  const L = 20, U = 30, MAX = 15, W = L*2 + MAX*U;
  let t = '';
  for(let i=0;i<=MAX*10;i++){
    const x = L + i*U/10, h = i%10===0 ? 22 : i%5===0 ? 15 : 9;
    t += `<line x1="${x}" y1="66" x2="${x}" y2="${66+h}" stroke="#5b4a2a" stroke-width="${i%10?1:2}"/>`;
    if(i%10===0) t += `<text x="${x}" y="108" text-anchor="middle" font-size="17" fill="#5b4a2a">${i/10}</text>`;
  }
  const x1 = L + from*U, x2 = L + (from+len)*U;
  return `<svg class="ruler" viewBox="0 0 ${W} 118" aria-label="자">
    <rect x="${x1}" y="24" width="${x2-x1}" height="28" rx="6" fill="${color}"/>
    <rect x="${x1}" y="44" width="${x2-x1}" height="8" rx="3" fill="rgba(0,0,0,.18)"/>
    <line x1="${x1}" y1="24" x2="${x1}" y2="66" stroke="#2b2350" stroke-width="2" stroke-dasharray="4 3"/>
    <line x1="${x2}" y1="24" x2="${x2}" y2="66" stroke="#2b2350" stroke-width="2" stroke-dasharray="4 3"/>
    <rect x="4" y="62" width="${W-8}" height="52" rx="6" fill="#ffe7a8" stroke="#d9b55c" stroke-width="2"/>${t}</svg>`;
}

/* ---------- 분수 ---------- */
function pieSVG(n, k, c='#ef5da8'){
  let p = '';
  for(let i=0;i<n;i++){
    const a0 = (i/n)*2*Math.PI - Math.PI/2, a1 = ((i+1)/n)*2*Math.PI - Math.PI/2;
    p += `<path d="M50 50 L${f1(50+44*Math.cos(a0))} ${f1(50+44*Math.sin(a0))} A44 44 0 0 1 ${f1(50+44*Math.cos(a1))} ${f1(50+44*Math.sin(a1))} Z" fill="${i<k?c:'#fff4e0'}" stroke="#8a5a2b" stroke-width="2"/>`;
  }
  return `<svg class="pie" viewBox="0 0 100 100">${p}</svg>`;
}
function barSVG(n, k, c='#ffc93c'){
  const w = 200/n; let p = '';
  for(let i=0;i<n;i++) p += `<rect x="${f1(i*w+2)}" y="2" width="${f1(w)}" height="56" fill="${i<k?c:'#fff4e0'}" stroke="#8a5a2b" stroke-width="2"/>`;
  return `<svg class="fbar" viewBox="0 0 204 60">${p}</svg>`;
}
const fracHTML = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;

/* ---------- 도형 ---------- */
function polyPts(n, r, rot, cy=60){
  return Array.from({length:n}, (_,i) => { const a = rot + i*2*Math.PI/n; return `${f1(60+r*Math.cos(a))},${f1(cy+r*Math.sin(a))}`; }).join(' ');
}
function shapeSVG(t, c, tilt=0){
  let el;
  if(t === 'circle') el = `<circle cx="60" cy="60" r="46"/>`;
  else if(t === 'square') el = `<rect x="20" y="20" width="80" height="80"/>`;
  else if(t === 'rect') el = `<rect x="6" y="32" width="108" height="56"/>`;
  else if(t === 'rtri') el = `<polygon points="20,102 20,20 104,102"/><path d="M20 88 L34 88 L34 102" fill="none" stroke-width="3"/>`;
  else if(t === 'tri') el = `<polygon points="${polyPts(3, 54, -Math.PI/2, 68)}"/>`;
  else if(t === 'pent') el = `<polygon points="${polyPts(5, 50, -Math.PI/2, 62)}"/>`;
  else el = `<polygon points="${polyPts(6, 50, 0)}"/>`;
  return `<svg class="shape" viewBox="0 0 120 120"><g fill="${c}" stroke="#2b2350" stroke-width="4" stroke-linejoin="round" transform="rotate(${tilt} 60 60)">${el}</g></svg>`;
}

/* ---------- 블록 ---------- */
const cube = c => `<div class="cube" style="--c:${c}"></div>`;
function cubes(n, color, cross=0){
  let h = `<div class="cubes" style="grid-template-columns:repeat(${Math.min(Math.max(n,1),10)},var(--cs))">`;
  for(let i=0;i<n;i++) h += `<div class="cube${i >= n-cross ? ' gone' : ''}" style="--c:${color}"></div>`;
  return h + '</div>';
}
function tens(n, color){
  let h = `<div class="tens">`;
  for(let i=0;i<Math.floor(n/10);i++) h += `<div class="rod" style="--c:${color}"></div>`;
  h += `<div class="ones">`;
  for(let i=0;i<n%10;i++) h += cube(color);
  return h + `</div></div>`;
}
function arrayHTML(a, b){            // a개씩 b줄
  let h = '<div class="arr">';
  for(let r=0;r<b;r++) h += `<div class="arr-row">${cube(COLORS[r%6]).repeat(a)}</div>`;
  return h + '</div>';
}
function groupsHTML(b, c){           // b묶음에 c개씩
  let h = '<div class="groups">';
  for(let g=0;g<b;g++) h += `<div class="grp" style="grid-template-columns:repeat(${Math.min(c,3)},var(--cs))">${cube(COLORS[g%6]).repeat(c)}</div>`;
  return h + '</div>';
}

/* =========================================================
   말풍선 / 효과: 꽃가루 / 배너 / 알림 / 날아가는 블록
   ========================================================= */
function setBot(sel, mood, ms=1600){
  const el = document.querySelector(sel + ' .bot'); if(!el) return;
  el.classList.remove('happy','think','wave'); void el.getBoundingClientRect();
  if(mood) el.classList.add(mood);
  clearTimeout(el._t);
  if(mood && ms) el._t = setTimeout(()=>el.classList.remove(mood), ms);
}
function say(sel, text){
  const b = $(sel); if(!b) return;
  b.textContent = text;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
function confetti(n=40){
  const fx = $('#fx');
  for(let i=0;i<n;i++){
    const d = document.createElement('div');
    d.className = 'conf'; d.style.background = COLORS[i%6]; d.style.left = Math.random()*100 + 'vw';
    fx.appendChild(d);
    d.animate([
      {transform:'translate(0,-20px) rotate(0)'},
      {transform:`translate(${rnd(-120,120)}px, 105vh) rotate(${rnd(-720,720)}deg)`}
    ], {duration:rnd(1400,2600), delay:rnd(0,300), easing:'cubic-bezier(.2,.6,.4,1)', fill:'backwards'}).onfinish = () => d.remove();
  }
}
function banner(text, color='var(--orange)'){
  const d = document.createElement('div');
  d.className = 'banner'; d.textContent = text; d.style.background = color;
  $('#fx').appendChild(d); setTimeout(()=>d.remove(), 1700);
}
// 위쪽에 잠깐 뜨는 알림 (배지·미션·출석). 한 번에 2개까지만 보이고 나머지는 차례로
const toastQ = [];
function toast(html, color='var(--purple)'){ toastQ.push([html, color]); pumpToast(); }
function pumpToast(){
  const box = $('#toasts'); if(!box) return;
  while(toastQ.length && box.querySelectorAll('.toast:not(.out)').length < 2){
    const [html, color] = toastQ.shift();
    const d = document.createElement('div');
    d.className = 'toast'; d.innerHTML = html; d.style.setProperty('--tc', color);
    box.appendChild(d);
    setTimeout(()=>{ d.classList.add('out'); setTimeout(()=>{ d.remove(); pumpToast(); }, 420); }, 2400);
  }
}
let shownBlocks = 0;
function updateCounter(bump){
  $('#blockCount').textContent = shownBlocks;
  if(bump){ const p = $('#blockCounter'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
}
function flyBlocks(n, fromEl, delay=0){
  for(let i=0;i<n;i++){
    setTimeout(()=>{
      if(!$('#quiz').classList.contains('active')){ shownBlocks++; return; }
      const from = fromEl.getBoundingClientRect(), to = $('#blockCounter').getBoundingClientRect();
      const d = document.createElement('div');
      d.className = 'fly'; d.style.background = pick(COLORS);
      const x0 = from.left + from.width/2 - 14 + rnd(-40,40), y0 = from.top + from.height/2 - 10;
      d.style.left = x0+'px'; d.style.top = y0+'px';
      $('#fx').appendChild(d);
      const dx = to.left + 20 - x0, dy = to.top + to.height/2 - 10 - y0;
      d.animate([
        {transform:'translate(0,0) scale(1)'},
        {transform:`translate(${dx*.3}px,${dy*.3-70}px) scale(1.4) rotate(20deg)`, offset:.35},
        {transform:`translate(${dx}px,${dy}px) scale(.7)`}
      ], {duration:750, easing:'ease-in-out'}).onfinish = () => { d.remove(); shownBlocks++; updateCounter(true); SFX.block(i); };
    }, delay + i*140);
  }
}
