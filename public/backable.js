/* Backable: runs the investment-committee memo against the live engine (/api/understand, /api/scan, /api/strategy).
   Code sets every count, stage and round; the AI only writes words. Designed in docs/design/play/memo.html. */
(() => {
const ready = () => window.gsap && window.Zdog && window.RoughNotation && document.getElementById('landing');
(function boot(){ if(!ready()) return setTimeout(boot, 40); init(); })();

function init(){
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const money = n => n >= 1e6 ? '$' + (n/1e6).toFixed(n % 1e6 ? 1 : 0) + 'M' : n > 0 ? '$' + Math.round(n/1000) + 'K' : '$0';
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };
const annotate = (el, o, ttl = 2600) => { if(!el) return; try { const a = RoughNotation.annotate(el, Object.assign({animationDuration:700, padding:2}, o)); a.show(); setTimeout(() => a.remove(), ttl); } catch(e){} };
async function post(url, body){
  const r = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if(!r.ok) throw new Error(j.error || 'The committee hit a snag. Try again.');
  return j;
}

/* ---------- Brayden portrait (Zdog) ---------- */
function portrait(canvas, div = 78, dy = 0){
  const illo = new Zdog.Illustration({ element: canvas, zoom: canvas.width/div, resize:false, translate:{y:dy} });
  const C = {brown:'#8b5a3c', mane:'#3b2417', muzzle:'#d6ab85', vest:'#8f969d', shirt:'#a9cdef', orange:'#ff7a1a', orangeD:'#d4600d', tape:'#c9cbc2'};
  const g = new Zdog.Anchor({ addTo: illo, translate:{y:8}, rotate:{y:-.25} });
  new Zdog.Shape({ addTo:g, path:[{y:30},{y:44}], stroke:40, color:C.vest });
  new Zdog.Shape({ addTo:g, path:[{x:-6,y:22,z:14},{x:6,y:22,z:14},{x:0,y:34,z:20}], closed:true, fill:true, stroke:3, color:C.shirt });
  new Zdog.Shape({ addTo:g, path:[{y:14,z:2},{y:0,z:4}], stroke:20, color:C.brown });
  const h = new Zdog.Anchor({ addTo:g, translate:{y:-10, z:6} });
  new Zdog.Shape({ addTo:h, stroke:30, color:C.brown });
  new Zdog.Shape({ addTo:h, path:[{y:2,z:6},{y:14,z:9}], stroke:23, color:C.brown });
  new Zdog.Shape({ addTo:h, translate:{y:19,z:10}, stroke:21, color:C.muzzle });
  [-1,1].forEach(s => {
    new Zdog.Ellipse({ addTo:h, width:3, height:4, translate:{x:s*4, y:19, z:20.5}, color:'#5a3a26', fill:true, stroke:.6 });
    new Zdog.Shape({ addTo:h, translate:{x:s*7.6, y:-2, z:11}, stroke:9.5, color:'#fffdf7' });
    new Zdog.Shape({ addTo:h, translate:{x:s*7.6, y:-2, z:14.6}, stroke:4.6, color:'#1b120c' });
    new Zdog.Shape({ addTo:h, path:[{x:s*4.6,y:-9,z:13},{x:s*10.4,y:-8,z:12}], stroke:2.2, color:C.mane });
    const ear = new Zdog.Anchor({ addTo:h, translate:{x:s*9, y:-12, z:-2}, rotate:{z:s*.38} });
    new Zdog.Shape({ addTo:ear, path:[{x:-3.6,y:0},{x:0,y:-11},{x:3.6,y:0}], closed:true, fill:true, stroke:4, color:C.brown });
    new Zdog.Shape({ addTo:h, translate:{x:s*14.6, y:0, z:3}, stroke:5, color:'#fff' });
  });
  new Zdog.Shape({ addTo:h, path:[{x:-5,y:24.5,z:18},{bezier:[{x:0,y:27,z:19},{x:3,y:25,z:19},{x:6,y:22.5,z:17.6}]}], stroke:1.5, color:'#4a2c1c', closed:false });
  [[-5,-14,4,7],[5,-14,4,6],[0,-9,-12,9]].forEach(([x,y,z,s]) => new Zdog.Shape({ addTo:h, translate:{x,y,z}, stroke:s, color:C.mane }));
  const cone = new Zdog.Anchor({ addTo:h, translate:{y:-11, z:8}, rotate:{x:1.12, z:.08} });
  new Zdog.Cone({ addTo:cone, diameter:12, length:22, color:C.orange, backface:C.orangeD, stroke:false });
  new Zdog.Ellipse({ addTo:cone, diameter:7.2, translate:{z:10}, color:'#fff', stroke:2.2 });
  new Zdog.Shape({ addTo:h, path:[{x:-5,y:-7,z:13},{x:-9,y:-1,z:12}], stroke:3, color:C.tape });
  new Zdog.Shape({ addTo:h, path:[{x:5,y:-7,z:13},{x:9,y:-1,z:12}], stroke:3, color:C.tape });
  let t = 0; (function f(){ if(!canvas.isConnected) return; t += .02; g.rotate.y = -.25 + Math.sin(t)*.12; illo.updateRenderGraph(); requestAnimationFrame(f); })();
}
portrait($('#hero'), 112, -24);
{ const L = ["Pitch me something. One sentence. I have a 2:30.", "I've read 136,444 launches. Twice. Some of them.", "Unique ideas get bigger cheques. Fake ones, but still.", "Is it AI? Doesn't matter. Okay it matters a bit."];
  let i = 0; setInterval(() => { const b = $('#bubble'); if(!b || !b.isConnected || $('#landing').style.display === 'none') return; i = (i+1) % L.length; gsap.to(b, {opacity:0, y:-4, duration:.2, onComplete:() => { b.textContent = L[i]; gsap.to(b, {opacity:1, y:0, duration:.3}); }}); }, 4200); }

/* ---------- state ---------- */
const STAGES = ['PASS','PRE-SEED','SEED','SERIES A'];
const AMT = [0, 150000, 1500000, 6000000];
const LINES = ["Pass. Come back with a corner nobody's standing in.", "Pre-seed. There's something here, but it's crowded or unproven.", "Seed. A real audience with few close rivals. Now show me they stay.", "Series A. Few lookalikes, a real business case, a path to size. Calling my LPs."];
const S = { idea:'', pitch:'', ver:1, U:null, scan:null, strat:null, stratP:null, answers:{}, biz:[false,false,false], used:new Set(), vers:[], close:0, size:0, stage:1 };

/* ---------- landing ---------- */
const EX = {'Couples journal':"A journaling app for couples, where both partners write a few lines every night and see each other's entries.", 'Grandma tiffins':'Grandmothers cook office lunches, delivered as a weekly tiffin subscription.', 'Water reminder':'An app that reminds you to drink water.'};
$$('.chip').forEach(c => c.onclick = () => { $('#idea').value = EX[c.textContent] || ''; $('#idea').focus(); });
$('#idea').value = '';
$('#idea').placeholder = 'An app that… / A service for… / A product that…';
$('#idea').addEventListener('keydown', e => { if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); start(); } });
$('#send').onclick = start;
$('#tg').onclick = e => { e.currentTarget.classList.toggle('on'); document.body.classList.toggle('nonotes', !e.currentTarget.classList.contains('on')); };
$('#newb').onclick = () => location.reload();
$('#dock').onclick = () => $('#desk').classList.toggle('open');
$('#pdf').onclick = () => window.print();
$('#cpy').onclick = () => { try{ navigator.clipboard.writeText(S.pitch); }catch(_){} toast('Pitch copied'); };
$('#memodate').textContent = new Date().toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
$('#memono').textContent = String(1000 + Math.floor(Math.random()*9000));

/* ---------- memo helpers ---------- */
function agenda(i){ $$('#agenda span').forEach((s,j) => s.className = j === i ? 'on' : (j < i ? 'done' : '')); }
function setSec(i, status, cls){ $('#s'+i).classList.remove('pending'); const st = $('#st'+i); st.textContent = status; st.className = 'st ' + (cls||''); }
function note(i, text){ const n = $('#n'+i); if(!text) return; n.textContent = text; gsap.fromTo(n, {opacity:0, y:6}, {opacity:1, y:0, duration:.5, delay:.3}); }
function startSec(i, txt){ $('#st'+i).textContent = 'CHECKING'; $('#s'+i+' .body').innerHTML = `<span class="dots">${esc(txt)}</span>`; }
function setPitch(){ $('#ptext').textContent = S.pitch; $('#pver').textContent = 'v' + S.ver; $('#rev').textContent = S.ver; }
function gate(sec, title, sub, opts, extra = ''){
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'gate';
    d.innerHTML = `<div class="gh"><canvas width="92" height="92"></canvas><div><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>${extra}<div class="gb">${opts.map((o,i) => `<button class="gbtn ${i ? 'ghost' : ''}">${esc(o)}</button>`).join('')}</div>`;
    $('#' + sec + ' .body').appendChild(d); portrait(d.querySelector('canvas'));
    gsap.from(d, {y:14, opacity:0, duration:.4, ease:'power2.out'});
    setTimeout(() => d.scrollIntoView({behavior:'smooth', block:'center'}), 150);
    d.querySelectorAll('.gb button').forEach((b,i) => b.onclick = () => { const vals = [...d.querySelectorAll('textarea')].map(t => t.value.trim()); d.remove(); res({i, vals}); });
  });
}
function fail(sec, err){ setSec(sec, 'SNAG', 'warn'); $('#s'+sec+' .body').innerHTML = `<p>${esc(err.message || err)}</p><button class="gbtn" onclick="location.reload()">Start again</button>`; }

/* ---------- flow ---------- */
async function start(){
  const typed = $('#idea').value.trim();
  if(typed.length < 8){ toast('Give the committee a sentence to work with.'); $('#idea').focus(); return; }
  S.idea = S.pitch = typed;
  $('#landing').style.display = 'none'; $('#work').classList.add('on'); $('#tgw').hidden = false; $('#newb').hidden = false;
  window.scrollTo(0,0); setPitch(); setDesk();
  gsap.from('.memo', {y:24, opacity:0, duration:.5, ease:'power2.out'});
  try {
    agenda(0); startSec(1, 'Reading your pitch');
    S.U = await post('/api/understand', {idea:S.idea});
    note(1, S.U.brayden);
    let searchText = S.idea;
    if(S.U.questions && S.U.questions.length){
      setSec(1, 'TWO QUICK QUESTIONS', 'warn');
      $('#s1 .body').innerHTML = '';
      const extra = S.U.questions.map(q => `<div class="qa"><div class="q">${esc(q.q)}<span class="weak">OPTIONAL</span></div><textarea rows="2" placeholder="Your answer…"></textarea><div class="why">${esc(q.why)}</div></div>`).join('');
      const r = await gate('s1', 'Before the committee searches…', 'Brayden needs this to find your real competitors. Skip if you like.', ['Run the market check', 'Skip'], extra);
      if(r.i === 0) S.U.questions.forEach((q, i) => { if(r.vals[i]) S.answers[q.q] = r.vals[i]; });
      const extraText = Object.values(S.answers).join('. ');
      if(extraText) searchText = S.idea + '. ' + extraText;
    }
    await market(searchText, extraTextUsed(searchText));
    pushVer();
  } catch(e){ return fail(1, e); }
  S.stratP = post('/api/strategy', {idea:S.pitch, understanding:S.U, scan:slimScan(), answers:S.answers});
  await gate('s1', 'Market read. Brayden is on his second latte.', 'Next on the agenda: where you could actually win.', ['Show me the edge']);
  agenda(1);
  try { S.strat = await S.stratP; } catch(e){ return fail(2, e); }
  await edge();
  await refineLoop();
  agenda(2); business();
  await gate('s3', 'Answers are optional. Good answers are not.', 'You can keep editing them later. Ready for what could kill this?', ['Continue to risks']);
  agenda(3); risks();
  await gate('s4', 'That’s the case for and against.', 'The committee is ready to vote.', ['Call the vote']);
  agenda(4); await verdict(true); agenda(5);
  markVer(); renderAsks();
}
const extraTextUsed = t => t !== S.idea;
const slimScan = () => S.scan ? {close:S.scan.close, checked:S.scan.checked, lookalikes:S.scan.lookalikes, trend:S.scan.trend} : {};

/* ---------- 01 market ---------- */
function hl(text, terms){
  let h = esc(text);
  (terms || []).filter(t => t && t.length > 2).forEach(t => {
    const w = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split(' ')[0];
    h = h.replace(new RegExp(`\\b(${w}\\w*)`, 'gi'), '<mark>$1</mark>');
  });
  return h;
}
const CL = ['UNRELATED','ADJACENT','CLOSE','VERY CLOSE'];
async function market(text, rederive){
  startSec(1, 'Searching');
  $('#s1 .body').innerHTML = `<div class="funnel"><div><b id="f1">0</b><small>launches searched</small></div><div><b id="f2">0</b><small>keyword hits</small></div><div><b id="f3">–</b><small>close lookalikes</small></div></div><span class="dots" id="mk">Searching names, taglines, descriptions and topics</span>`;
  const o = {a:0}; const spin = gsap.to(o, {a:136444, duration:2.4, ease:'power2.out', onUpdate:() => $('#f1').textContent = Math.round(o.a).toLocaleString()});
  S.scan = await post('/api/scan', rederive ? {idea:text} : {idea:text, groups:S.U.groups});
  await new Promise(r => spin.isActive() ? spin.eventCallback('onComplete', r) : r());
  $('#f1').textContent = S.scan.total.toLocaleString();
  const k = {b:0}; await new Promise(r => gsap.to(k, {b:S.scan.hits, duration:.8, onUpdate:() => $('#f2').textContent = Math.round(k.b).toLocaleString(), onComplete:r}));
  $('#mk').textContent = `Checking how close the top ${S.scan.checked} really are…`;
  await sleep(500);
  $('#f3').textContent = S.scan.close; S.close = S.scan.close;
  $('#mk').remove();
  renderMarketBody();
  setSec(1, S.close >= 15 ? 'CROWDED' : S.close >= 5 ? 'SOME RIVALS' : 'FEW RIVALS', S.close >= 5 ? 'warn' : 'ok');
  annotate($('#mk23'), {type:'circle', color:'#e8641c', padding:6});
  note(1, S.scan.note);
}
function renderMarketBody(){
  const sc = S.scan, body = $('#s1 .body');
  body.querySelectorAll('.mkt').forEach(n => n.remove());
  const shown = sc.lookalikes.filter(l => l.c >= 1).slice(0, 6);
  const top = sc.lookalikes.filter(l => l.c >= 2).sort((a,b) => b.votes - a.votes)[0];
  const near = sc.lookalikes[0];
  const tr = sc.trend.filter(t => t.year >= 2014), peak = tr.reduce((a,b) => b.n > a.n ? b : a, {n:0, year:0}), last = tr[tr.length-1] || {n:0, year:0};
  const recent = tr.slice(-2).reduce((a,b) => a + b.n, 0) / 2;
  const dir = peak.n === 0 ? 'quiet' : recent >= peak.n * .7 ? 'rising or near its peak' : recent <= peak.n * .35 ? 'cooling' : 'steady';
  const max = Math.max(1, peak.n), W = 220, step = tr.length > 1 ? (W - 4) / (tr.length - 1) : 0;
  const pts = tr.map((t,i) => `${(2 + i*step).toFixed(1)},${(66 - t.n/max*60).toFixed(1)}`).join(' ');
  const pi = tr.indexOf(peak);
  const w = document.createElement('div'); w.className = 'mkt';
  w.innerHTML = `
    <p><b id="mk23">${sc.close} launch${sc.close===1?'':'es'}</b> ${sc.close===1?'is':'are'} close to this idea, out of the top ${sc.checked} matches checked.${near && near.c >= 2 ? ` The nearest is <a href="${esc(near.url)}" target="_blank" rel="noopener">${esc(near.name)}</a> (${near.year}): “${esc(near.tagline)}”.` : ''}${top && top !== near ? ` The best received is ${esc(top.name)} (${top.year}, ${top.votes} votes).` : ''}</p>
    ${shown.length ? `<ul class="lk">${shown.map(c => `<li><span><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a> <span class="cl">${CL[c.c]}</span></span><span class="m">${c.year} · ▲${c.votes}</span><span class="t">${hl(c.tagline, sc.terms)}</span></li>`).join('')}</ul>` : '<p>No close launches found. Either it’s genuinely new, or it’s described in words nobody uses. Both are worth knowing.</p>'}
    ${tr.length && peak.n ? `<div class="spark"><svg viewBox="0 0 ${W} 70"><polyline points="${pts}" fill="none" stroke="#17150f" stroke-width="2"/><circle cx="${(2+pi*step).toFixed(1)}" cy="${(66-60).toFixed(1)}" r="4" fill="#e8641c"/><line x1="0" y1="68" x2="${W}" y2="68" stroke="#cfc7b8"/></svg>
    <span>Launches matching this niche per year, ${tr[0].year}–${last.year}. Peaked at <b>${peak.n}</b> in ${peak.year}; <b>${last.n}</b> in ${last.year}. The niche looks <b>${dir}</b>.</span></div>` : ''}`;
  body.appendChild(w);
  gsap.from(w.querySelectorAll('.lk li'), {opacity:0, x:-8, stagger:.06, duration:.3});
}

/* ---------- 02 edge ---------- */
async function edge(){
  const st = S.strat, sc = S.scan;
  startSec(2, 'Mapping who each launch serves and how it works');
  await sleep(700);
  const b = $('#s2 .body'); b.innerHTML = '';
  const add = async (html, wait = 900) => { const w = document.createElement('div'); w.innerHTML = html; b.appendChild(w); gsap.from(w, {opacity:0, y:10, duration:.4}); await sleep(wait); };
  if(sc.map){
    const m = sc.map, names = new Map(sc.lookalikes.map(l => [l.id, l.name]));
    const cell = (r, c) => { const ids = m.cells.filter(x => x.r === r && x.c === c).map(x => names.get(x.id)).filter(Boolean);
      const you = m.you.r === r && m.you.c === c;
      if(ids.length) return `<div class="c full ${you ? 'youc' : ''}">${esc(ids.slice(0,3).join(', '))}${ids.length > 3 ? ` +${ids.length-3}` : ''}${you ? ' · <b>you</b>' : ''}</div>`;
      return `<div class="c ${you ? 'you' : 'open'}">${you ? 'You · open' : 'Open'}</div>`; };
    const grid = `<div class="map" style="grid-template-columns:108px repeat(${m.cols.length},minmax(64px,1fr))"><div class="h"></div>${m.cols.map(c => `<div class="h">${esc(c.toUpperCase())}</div>`).join('')}${m.rows.map((r, ri) => `<div class="h">${esc(r.toUpperCase())}</div>` + m.cols.map((_, ci) => cell(ri, ci)).join('')).join('')}</div>`;
    const open = m.rows.flatMap((r, ri) => m.cols.map((c, ci) => ({r, c, n:m.cells.filter(x => x.r === ri && x.c === ci).length}))).filter(x => !x.n);
    const youN = m.cells.filter(x => x.r === m.you.r && x.c === m.you.c).length;
    await add(`<div class="sub3">2.1 <i>·</i> WHERE YOU STAND</div><p>The close lookalikes, mapped by who they serve and how they work.</p>${grid}
      <p id="edgep">${youN ? `Your pitch sits in a cell with <b>${youN}</b> close launch${youN===1?'':'es'}.` : 'Your pitch sits in an <b>empty cell</b>.'} ${open.length ? `Open corners: ${open.slice(0,3).map(o => `<b>${esc(o.r)} × ${esc(o.c)}</b>`).join(', ')}.` : 'There are no fully open corners: you’ll need a sharper angle.'}</p>`, 1200);
  } else {
    await add(`<div class="sub3">2.1 <i>·</i> WHERE YOU STAND</div><p id="edgep">${S.close} close launches. The niche map needs the AI analyst, which is offline right now, so the moves below lean on general principles.</p>`);
  }
  note(2, st.notes?.edge);
  await add(`<div class="sub3">2.2 <i>·</i> THE REAL JOB</div><p>${esc(st.job)}</p><div class="prin"><b>PRINCIPLE</b> · ${esc(st.jobPrinciple)}</div>`);
  await add(`<div class="sub3">2.3 <i>·</i> WEDGE AND WHY NOW</div><p>${esc(st.wedge)} ${esc(st.whyNow)}</p><div class="prin"><b>PRINCIPLE</b> · ${esc(st.wedgePrinciple)}</div>
    <div class="path"><div><small>WEDGE</small>${esc(st.path.wedge)}</div><div><small>EXPAND</small>${esc(st.path.expand)}</div><div><small>LATER</small>${esc(st.path.later)}</div></div>`);
  const z = st.sizing, R = Math.max(1000, +z.reach || 100000), P = Math.min(20, Math.max(1, +z.payPct || 4)), M = Math.max(1, +z.price || 30);
  const rMax = Math.max(R * 8, 100000), rStep = Math.max(100, Math.round(rMax / 200 / 100) * 100), mMax = Math.max(150, M * 3);
  await add(`<div class="sub3">2.4 <i>·</i> NAPKIN SIZING <i>· drag the sliders</i></div>
    <div class="sizer">
      <div class="row"><label>${esc(z.reachLabel)}<small>${esc(z.reachHint)}</small></label><span class="v" id="vR"></span><input type="range" id="szR" min="${rStep}" max="${rMax}" step="${rStep}" value="${R}"></div>
      <div class="row"><label>Share who'd pay<small>suggested starting point: ${P}%</small></label><span class="v" id="vP"></span><input type="range" id="szP" min="1" max="20" step="1" value="${P}"></div>
      <div class="row"><label>${esc(z.priceLabel)}<small>in US dollars, per year</small></label><span class="v" id="vM"></span><input type="range" id="szM" min="1" max="${mMax}" step="1" value="${M}"></div>
      <label class="exp"><input type="checkbox" id="szX"> Include the expansion path (×3)</label>
      <div class="out"><div><b id="oC">–</b>paying customers</div><div><b id="oRev">–</b>revenue a year</div><div><b id="oScale">–</b>what it is</div></div>
      <span class="scale" id="scaleTag"></span>
    </div>
    <div class="prin"><b>HOW FUNDS READ THIS</b> · Bottom-up beats top-down. Funds want a believable path to roughly $10M+ a year; below that it can still be a great business, just not a venture one. Starting values are the analyst's estimates; the call is yours.</div>`, 500);
  ['szR','szP','szM','szX'].forEach(id => $('#'+id).addEventListener('input', () => size(false)));
  size(true);
  await add(`<div class="sub3">2.5 <i>·</i> WHAT COULD BECOME A MOAT</div><ul class="moat"><li class="x"><b>NOT A MOAT</b>${esc(st.notMoat)}</li>${(st.moats||[]).map(m => `<li><b>${esc(String(m.type).toUpperCase())}</b>${esc(m.text)}</li>`).join('')}</ul>`, 400);
  setSec(2, sc.map ? 'EDGE MAPPED' : 'EDGE (BASIC)', 'ok');
}
let sizeT = 0;
function size(first){
  const R = +$('#szR').value, P = +$('#szP').value, M = +$('#szM').value, X = $('#szX').checked ? 3 : 1;
  const C = Math.round(R * P / 100), rev = C * M * X; S.size = rev;
  const k = n => n >= 1e6 ? (n/1e6).toFixed(1) + 'M' : n >= 1000 ? Math.round(n/1000) + 'K' : String(n);
  $('#vR').textContent = k(R); $('#vP').textContent = P + '%'; $('#vM').textContent = '$' + M;
  $('#oC').textContent = k(C); $('#oRev').textContent = rev >= 1e6 ? '$' + (rev/1e6).toFixed(1) + 'M' : '$' + k(rev);
  $('#oScale').textContent = rev >= 1e7 ? 'Venture-scale' : rev >= 1e6 ? 'Real business' : 'Side income';
  const t = $('#scaleTag'); t.className = 'scale ' + (rev >= 1e7 ? 'v' : '');
  t.textContent = rev >= 1e7 ? 'CLEARS THE $10M BAR' : `$${((1e7 - rev)/1e6).toFixed(1)}M SHORT OF THE $10M BAR`;
  if(first) return;
  clearTimeout(sizeT); sizeT = setTimeout(() => { const n = S.strat.notes || {}; note(2, rev >= 1e7 ? n.sizeHigh : rev >= 1e6 ? n.sizeMid : n.sizeLow); recompute(); }, 500);
}

/* ---------- refine ---------- */
async function refineLoop(){
  while(true){
    const left = S.strat.moves.map((m, i) => ({...m, i})).filter(m => !S.used.has(m.i));
    const first = !S.used.size;
    const r = await gate('s2', first ? 'Pause. Before the business questions…' : `v${S.ver} is at ${S.close} close lookalike${S.close===1?'':'s'}.`,
      first ? 'You’ve seen the edge. Sharpen the pitch now, or take it to the committee as is?' : 'Sharpen again, or move on to the business questions?',
      left.length ? ['Refine the idea', 'Continue as is'] : ['Continue to business']);
    if(!left.length || r.i === 1) return;
    const pick = await pickMove(left);
    if(pick !== null) await applyMove(pick);
  }
}
function pickMove(list){
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'gate';
    d.innerHTML = `<div class="gh"><div><b>Pick a move. Each one rewrites the pitch and re-runs the market check.</b><span>Built from strategy principles and standard VC playbooks. Or write your own.</span></div></div>
      <div class="mvcards">${list.map(m => `<div class="mvc"><div class="k">${esc(String(m.title).toUpperCase())}</div><div class="w">${esc(m.why)}</div><div class="l">“${esc(m.pitch)}”</div><span class="g">${esc(m.gain)}</span><button class="gbtn" data-i="${m.i}">Apply</button></div>`).join('')}
      <div class="mvc"><div class="k">YOUR OWN VERSION</div><textarea id="own" rows="2" style="width:100%;font:16px/1.4 var(--serif);border:1px solid var(--rule2);border-radius:8px;padding:8px;margin:6px 0 8px">${esc(S.pitch)}</textarea><button class="gbtn" data-i="own">Re-run with mine</button></div></div>
      <div class="gb"><button class="gbtn ghost" data-i="">Never mind</button></div>`;
    $('#s2 .body').appendChild(d); gsap.from(d.querySelectorAll('.mvc'), {y:12, opacity:0, stagger:.08, duration:.35});
    setTimeout(() => d.scrollIntoView({behavior:'smooth', block:'center'}), 150);
    d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      const v = b.dataset.i, own = d.querySelector('#own').value.trim(); d.remove();
      res(v === '' ? null : v === 'own' ? (own && own !== S.pitch ? {own} : null) : +v);
    });
  });
}
async function applyMove(pick){
  const m = typeof pick === 'number' ? S.strat.moves[pick] : null;
  if(m) S.used.add(pick);
  S.ver++; S.pitch = m ? m.pitch : pick.own; setPitch();
  const pt = $('#ptext'); pt.classList.remove('hl'); void pt.offsetWidth; pt.classList.add('hl');
  toast('Re-running the market check with v' + S.ver);
  const prev = S.close;
  try { S.scan = await post('/api/scan', {idea:S.pitch}); } catch(e){ toast(e.message); return; }
  S.close = S.scan.close;
  const f3 = $('#f3'); if(f3){ f3.innerHTML = prev !== S.close ? `<s style="color:var(--soft);font-size:.7em">${prev}</s> ${S.close}` : String(S.close); annotate(f3, {type:'box', color: S.close <= prev ? '#2f7d4f' : '#b4402a', padding:4}); }
  const f2 = $('#f2'); if(f2) f2.textContent = S.scan.hits.toLocaleString();
  renderMarketBody();
  setSec(1, S.close >= 15 ? 'CROWDED' : S.close >= 5 ? 'SOME RIVALS' : 'FEW RIVALS', S.close >= 5 ? 'warn' : 'ok');
  note(1, S.close < prev ? `${prev} → ${S.close}. ${S.close <= 3 ? 'Now THAT’s a niche.' : 'Better. Keep going.'}` : S.close > prev ? `${prev} → ${S.close}. Bro, you made it MORE crowded.` : 'Same crowd. Different words.');
  const ep = $('#edgep'); if(ep){ ep.insertAdjacentHTML('beforeend', ` <span class="mono" style="color:var(--open)">v${S.ver}: ${S.close} close.</span>`); }
  await recompute();
  pushVer(); renderAsks();
}

/* ---------- 03 business, 04 risks ---------- */
function business(){
  const qs = S.strat.questions.slice(0, 3);
  $('#s3 .body').innerHTML = `<p>The committee needs three answers. Write them in; each one is scored as you go.</p>` +
    qs.map((q, i) => `<div class="qa"><div class="q">${esc(q.q)}<span class="weak" id="qs${i}">UNANSWERED</span></div><textarea rows="2" data-i="${i}" placeholder="Your answer…"></textarea><div class="why">${esc(q.why)}</div></div>`).join('');
  $$('#s3 textarea').forEach(t => t.addEventListener('input', () => scoreQA(t)));
  setSec(3, `0 OF ${qs.length} ANSWERED`, 'warn');
  note(3, S.strat.notes?.business);
}
function scoreQA(t){
  const i = +t.dataset.i, v = t.value.trim(), el = $('#qs'+i);
  const ok = v.length > 40 || (v.length > 15 && /\d|\$|₹|pay|subscri|per (month|year)|because|only|first|since|already/i.test(v));
  const was = S.biz[i]; S.biz[i] = ok;
  el.textContent = !v ? 'UNANSWERED' : ok ? 'STRONG' : 'TOO VAGUE'; el.className = ok ? 'ok' : 'weak';
  S.answers['biz' + i] = v;
  const n = S.biz.filter(Boolean).length;
  setSec(3, `${n} OF 3 STRONG`, n >= 2 ? 'ok' : 'warn');
  if(ok !== was){ clearTimeout(scoreQA.t); scoreQA.t = setTimeout(() => recompute(ok ? 'Business answer accepted' : ''), 600); }
}
function risks(){
  $('#s4 .body').innerHTML = `<ol class="risks">${S.strat.risks.slice(0,3).map(r => `<li>${esc(r)}</li>`).join('')}</ol>`;
  setSec(4, S.strat.risks.length + ' OPEN', 'warn');
  note(4, S.strat.notes?.risks);
}

/* ---------- 05 verdict (code-set) ---------- */
function stageFor(){
  const c = S.close, pts = (c <= 15) + (c <= 5) + (c <= 2) + (S.used.size >= 1) + (S.biz.filter(Boolean).length >= 2) + (S.size >= 1e7);
  return pts >= 5 ? 3 : pts >= 3 ? 2 : pts >= 1 ? 1 : 0;
}
async function verdict(first){
  const st = S.stage = stageFor();
  if(first){ startSec(5, 'Committee is voting'); await sleep(900); }
  const b = $('#s5 .body');
  b.innerHTML = `<div class="verdict"><span class="stamp ${st>=2?'up':''}" id="stamp">${STAGES[st]}</span><div><div class="line">${LINES[st]}</div>
    <div class="bsig"><canvas width="80" height="80"></canvas><span><span class="bnote">Brayden</span><br>Partner, Dumb Money Ventures</span></div></div></div>
    <p style="font:14px var(--sans);color:var(--ink2)">Indicative round: <b class="mono">${money(AMT[st])}</b>. ${st < 3 ? `See <b>To reach ${STAGES[st+1]}</b> for what moves this up.` : 'Top of the ladder for this memo.'}</p>`;
  portrait(b.querySelector('canvas'));
  gsap.fromTo('#stamp', {scale:2.4, opacity:0, rotate:-18}, {scale:1, opacity:1, rotate:-6, duration:.45, ease:'back.out(1.8)'});
  setSec(5, STAGES[st], st >= 2 ? 'ok' : 'warn');
  note(5, st >= 3 ? 'OKAY OKAY OKAY.' : st === 2 ? 'Now we’re talking.' : st === 1 ? 'Not yet. But closer than you think.' : 'Bro. Sharpen it and come back.');
  setDesk();
}
async function recompute(msg){
  if($('#s5').classList.contains('pending')) return;
  const before = S.stage; await verdict(false);
  if(S.stage > before) toast('Stage up: ' + STAGES[S.stage]); else if(msg) toast(msg);
  renderAsks(); markVer();
}

/* ---------- desk ---------- */
function setDesk(){
  const pending = $('#s5').classList.contains('pending');
  $$('#ladder span').forEach((s,i) => s.className = pending ? '' : i === S.stage ? 'on' : (i < S.stage ? 'past' : ''));
  $('#amt').textContent = pending ? '–' : money(AMT[S.stage]);
  $('#dockst').textContent = pending ? 'IN PROGRESS' : STAGES[S.stage] + ' · ' + money(AMT[S.stage]);
  $('#askh').textContent = S.stage < 3 ? 'TO REACH ' + STAGES[Math.min(3, S.stage+1)] : 'NEXT: KEEP IT';
}
function renderAsks(){
  if(!S.strat) return;
  const items = S.strat.moves.map((m, i) => `<li class="${S.used.has(i)?'done':''}"><span class="box"></span><span class="tx"><b>${esc(m.title)}</b><small>${esc(m.why)}</small><span class="gain">${esc(m.gain)}</span><br><button class="abtn" data-m="${i}">Apply to pitch</button></span></li>`);
  items.push(`<li class="${S.biz.filter(Boolean).length>=2?'done':''}"><span class="box"></span><span class="tx"><b>Two strong business answers</b><small>Investors move on who pays and why now more than on another feature.</small><span class="gain">lifts the stage</span><br><button class="abtn ghost" id="gobiz">Go to questions</button></span></li>`);
  items.push(`<li class="${S.size>=1e7?'done':''}"><span class="box"></span><span class="tx"><b>A path to $10M a year</b><small>Adjust the napkin sizing honestly. If it can't get there, it may be a business, not a venture.</small><span class="gain">lifts the stage</span></span></li>`);
  $('#asks').innerHTML = items.join('');
  $$('#asks [data-m]').forEach(b => b.onclick = () => { $('#desk').classList.remove('open'); applyMove(+b.dataset.m); });
  const gb = $('#gobiz'); if(gb) gb.onclick = () => { $('#desk').classList.remove('open'); $('#s3').scrollIntoView({behavior:'smooth', block:'start'}); };
  setDesk();
}
function pushVer(){ S.vers.push({v:'v'+S.ver, close:S.close, stage:'–'}); markVer(); }
function markVer(){
  if(!S.vers.length) return;
  if(!$('#s5').classList.contains('pending')) S.vers[S.vers.length-1].stage = STAGES[S.stage];
  $('#vers').innerHTML = S.vers.map((x,i) => `<li class="${i===S.vers.length-1?'cur':''}"><b>${x.v}</b><span>${x.close} close</span><span class="s">${x.stage}</span></li>`).join('');
}
}
})();
