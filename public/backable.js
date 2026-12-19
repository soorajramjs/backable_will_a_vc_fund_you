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
const LINES = ["Pass. Come back with a corner nobody's standing in.", "Pre-seed. There's something here, but it's crowded or unproven.", "Seed. A real audience with few close rivals. Now show me they stay.", "Series A. Few lookalikes, a sharper pitch, a real business case. Calling my LPs."];
const S = { idea:'', pitch:'', ver:1, U:null, scan:null, strat:null, stratP:null, answers:{}, biz:[false,false,false], used:new Set(), vers:[], close:0, stage:1 };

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
    S.orig = {pitch:S.pitch, scan:S.scan, close:S.close};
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
  $('#deckcta').hidden = false; $('#deckd').hidden = false; $('#shared').hidden = false;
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
  const {tr, peak, last, dir, svg} = trendOf(sc);
  const w = document.createElement('div'); w.className = 'mkt';
  w.innerHTML = `
    <p><b id="mk23">${sc.close} launch${sc.close===1?'':'es'}</b> ${sc.close===1?'is':'are'} close to this idea, out of the top ${sc.checked} matches checked.${near && near.c >= 2 ? ` The nearest is <a href="${esc(near.url)}" target="_blank" rel="noopener">${esc(near.name)}</a> (${near.year}): “${esc(near.tagline)}”.` : ''}${top && top !== near ? ` The best received is ${esc(top.name)} (${top.year}, ${top.votes} votes).` : ''}</p>
    ${shown.length ? `<ul class="lk">${shown.map(c => `<li><span><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a> <span class="cl">${CL[c.c]}</span></span><span class="m">${c.year} · ▲${c.votes}</span><span class="t">${hl(c.tagline, sc.terms)}</span></li>`).join('')}</ul>` : '<p>No close launches found. Either it’s genuinely new, or it’s described in words nobody uses. Both are worth knowing.</p>'}
    ${tr.length && peak.n ? `<div class="spark">${svg}
    <span>Launches matching this niche per year, ${tr[0].year}–${last.year}. Peaked at <b>${peak.n}</b> in ${peak.year}; <b>${last.n}</b> in ${last.year}. The niche looks <b>${dir}</b>.</span></div>` : ''}`;
  body.appendChild(w);
  gsap.from(w.querySelectorAll('.lk li'), {opacity:0, x:-8, stagger:.06, duration:.3});
}
// The niche trend line: shared by the memo's market section and the deck's market slide.
function trendOf(sc){
  const tr = sc.trend.filter(t => t.year >= 2014), peak = tr.reduce((a,b) => b.n > a.n ? b : a, {n:0, year:0}), last = tr[tr.length-1] || {n:0, year:0};
  const recent = tr.slice(-2).reduce((a,b) => a + b.n, 0) / 2;
  const dir = peak.n === 0 ? 'quiet' : recent >= peak.n * .7 ? 'rising or near its peak' : recent <= peak.n * .35 ? 'cooling' : 'steady';
  const max = Math.max(1, peak.n), W = 220, step = tr.length > 1 ? (W - 4) / (tr.length - 1) : 0;
  const pts = tr.map((t,i) => `${(2 + i*step).toFixed(1)},${(66 - t.n/max*60).toFixed(1)}`).join(' ');
  const pi = tr.indexOf(peak);
  const svg = `<svg viewBox="0 0 ${W} 70"><polyline points="${pts}" fill="none" stroke="#17150f" stroke-width="2"/><circle cx="${(2+pi*step).toFixed(1)}" cy="${(66-60).toFixed(1)}" r="4" fill="#e8641c"/><line x1="0" y1="68" x2="${W}" y2="68" stroke="#cfc7b8"/></svg>`;
  return {tr, peak, last, dir, svg};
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
  await add(`<div class="sub3">2.4 <i>·</i> WHAT COULD BECOME A MOAT</div><ul class="moat"><li class="x"><b>NOT A MOAT</b>${esc(st.notMoat)}</li>${(st.moats||[]).map(m => `<li><b>${esc(String(m.type).toUpperCase())}</b>${esc(m.text)}</li>`).join('')}</ul>`, 400);
  setSec(2, sc.map ? 'EDGE MAPPED' : 'EDGE (BASIC)', 'ok');
}
/* ---------- refine ---------- */
async function refineLoop(){
  while(true){
    const left = S.strat.moves.map((m, i) => ({...m, i})).filter(m => !S.used.has(m.i));
    const first = S.ver === 1;
    const changed = S.orig && S.pitch !== S.orig.pitch, worse = changed && S.close > S.orig.close;
    const opts = [];
    if(worse) opts.push(['back', 'Go back to the initial idea']);
    opts.push(['refine', left.length ? (first ? 'Refine the idea' : 'Refine again') : 'Refine in my own words']);
    opts.push(['go', first ? 'Continue as is' : 'Continue to business']);
    if(changed && !worse) opts.push(['back', 'Go back to the initial idea']);
    const atStart = !first && !changed;
    const title = first ? 'Pause. Before the business questions…'
      : atStart ? `You’re back at your initial idea: ${S.close} close lookalike${S.close===1?'':'s'}.`
      : worse ? `v${S.ver} is worse: ${S.close} close lookalikes, up from ${S.orig.close} at the start.`
      : `v${S.ver} is at ${S.close} close lookalike${S.close===1?'':'s'} (started at ${S.orig.close}).`;
    const sub = first ? 'You’ve seen the edge. Sharpen the pitch now, or take it to the committee as is?'
      : atStart ? 'Try a different direction, or take the original to the committee.'
      : worse ? 'The new version walked into a bigger crowd. Go back to where you started, try another direction, or keep it.'
      : 'Sharpen again, move on to the business questions, or go back to where you started.';
    const r = await gate('s2', title, sub, opts.map(o => o[1]));
    const act = opts[r.i][0];
    if(act === 'go') return;
    if(act === 'back'){ await revertToOriginal(); continue; }
    const pick = await pickMove(left);
    if(pick) await applyMove(pick);
  }
}
// Pick a DIRECTION, then write the new pitch yourself. The analyst's example line is never pasted in.
function pickMove(list, only){
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'gate';
    const cards = (only != null ? list.filter(m => m.i === only) : list);
    d.innerHTML = `<div class="gh"><div><b>Pick a direction. The analyst rewrites your pitch to take it.</b><span>Edit the rewrite if you like, then re-run the market check.</span></div></div>
      <div class="cur"><small>YOUR PITCH NOW · v${S.ver}</small>${esc(S.pitch)}</div>
      <div class="mvcards">${cards.map(m => `<div class="mvc"><div class="k">${esc(String(m.title).toUpperCase())}</div><div class="w">${esc(m.why)}</div><span class="g">${esc(m.gain)}</span><button class="gbtn ghost pickd" data-i="${m.i}">Take this direction</button></div>`).join('')}
      <div class="mvc"><div class="k">MY OWN DIRECTION</div><div class="w">You already know what to change.</div><button class="gbtn ghost pickd" data-i="own">Write my own</button></div></div>
      <div class="writer" hidden><div class="k" id="wk"></div><div class="w" id="ww"></div>
        <textarea id="own" rows="3" placeholder="Your new pitch…"></textarea>
        <div class="wmsg" id="wmsg"></div>
        <div class="gb"><button class="gbtn" id="wgo">Re-run the market check</button><button class="gbtn ghost" id="wback">Choose another direction</button></div></div>
      <div class="gb"><button class="gbtn ghost" id="never">Never mind</button></div>`;
    $('#s2 .body').appendChild(d); gsap.from(d.querySelectorAll('.mvc'), {y:12, opacity:0, stagger:.08, duration:.35});
    setTimeout(() => d.scrollIntoView({behavior:'smooth', block:'center'}), 150);
    const cardsEl = d.querySelector('.mvcards'), w = d.querySelector('.writer'), ta = d.querySelector('#own');
    let chosen = null;
    const done = v => { d.remove(); res(v); };
    const go = d.querySelector('#wgo'), msgEl = d.querySelector('#wmsg');
    const fit = () => { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 2) + 'px'; };
    ta.addEventListener('input', fit);
    new MutationObserver(fit).observe(ta, {attributes:true, attributeFilter:['disabled']});
    let ticket = 0;
    d.querySelectorAll('.pickd').forEach(b => b.onclick = async () => {
      chosen = b.dataset.i === 'own' ? null : +b.dataset.i;
      const m = chosen === null ? null : S.strat.moves[chosen];
      d.querySelector('#wk').textContent = m ? 'DIRECTION · ' + String(m.title).toUpperCase() : 'MY OWN DIRECTION';
      d.querySelector('#ww').textContent = m ? m.why : 'Say what changes: who it’s for, how it works, or what it refuses to do.';
      cardsEl.hidden = true; w.hidden = false; msgEl.textContent = '';
      w.scrollIntoView({behavior:'smooth', block:'center'});
      if(!m){ ta.value = S.pitch; fit(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); return; }
      // Rewrite the CURRENT pitch in this direction, so the idea and any earlier edits are kept.
      // (m.pitch from the strategy step reads like ad copy and can drop the idea's own words, which breaks the scan.)
      const my = ++ticket;
      ta.value = ''; ta.placeholder = 'Rewriting your pitch in this direction…'; ta.disabled = true; go.disabled = true;
      let out = null; try { out = await post('/api/rewrite', {pitch:S.pitch, title:m.title, why:m.why}); } catch(_){}
      if(my !== ticket) return;
      ta.disabled = false; go.disabled = false; ta.placeholder = 'Your new pitch…';
      if(out && out.ai){ ta.value = out.pitch; fit(); }
      else { ta.value = S.pitch; fit(); msgEl.textContent = 'The analyst is busy. Edit your pitch to take this direction.'; ta.focus(); }
    });
    d.querySelector('#wback').onclick = () => { ticket++; ta.disabled = false; go.disabled = false; w.hidden = true; cardsEl.hidden = false; };
    d.querySelector('#never').onclick = () => done(null);
    d.querySelector('#wgo').onclick = () => {
      const t = ta.value.trim(), msg = d.querySelector('#wmsg');
      if(t.length < 8){ msg.textContent = 'Give the committee a full sentence.'; return; }
      if(t === S.pitch.trim()){ msg.textContent = 'That’s still your current pitch. Change something, or choose another direction.'; return; }
      done({text:t, move:chosen});
    };
  });
}
function newVersion(text, label){
  const prev = S.close;
  S.ver++; S.pitch = text; setPitch();
  const pt = $('#ptext'); pt.classList.remove('hl'); void pt.offsetWidth; pt.classList.add('hl');
  toast(label);
  return prev;
}
function showClose(prev){
  const f3 = $('#f3'); if(f3){ f3.innerHTML = prev !== S.close ? `<s style="color:var(--soft);font-size:.7em">${prev}</s> ${S.close}` : String(S.close); annotate(f3, {type:'box', color: S.close <= prev ? '#2f7d4f' : '#b4402a', padding:4}); }
  const f2 = $('#f2'); if(f2) f2.textContent = S.scan.hits.toLocaleString();
  renderMarketBody();
  setSec(1, S.close >= 15 ? 'CROWDED' : S.close >= 5 ? 'SOME RIVALS' : 'FEW RIVALS', S.close >= 5 ? 'warn' : 'ok');
}
async function applyMove(pick){
  if(pick.move != null) S.used.add(pick.move);
  const prev = newVersion(pick.text, 'Re-running the market check with v' + (S.ver + 1));
  try { S.scan = await post('/api/scan', {idea:S.pitch}); } catch(e){ toast(e.message); return; }
  S.close = S.scan.close; showClose(prev);
  const o = S.orig ? S.orig.close : prev;
  note(1, S.close > o ? `${o} → ${S.close}. Bro, you made it MORE crowded than where you started.` : S.close < prev ? `${prev} → ${S.close}. ${S.close <= 3 ? 'Now THAT’s a niche.' : 'Better. Keep going.'}` : S.close > prev ? `${prev} → ${S.close}. Worse than the last one.` : 'Same crowd. Different words.');
  const ep = $('#edgep'); if(ep){ ep.insertAdjacentHTML('beforeend', ` <span class="mono" style="color:${S.close > o ? 'var(--cone)' : 'var(--open)'}">v${S.ver}: ${S.close} close.</span>`); }
  await recompute();
  pushVer(); renderAsks();
}
// Back to v1: no new search, the original scan is restored as it was.
async function revertToOriginal(){
  const prev = newVersion(S.orig.pitch, 'Back to your initial idea');
  S.scan = S.orig.scan; S.close = S.orig.close; showClose(prev);
  note(1, 'Back to the original. Sometimes the first instinct was right.');
  const ep = $('#edgep'); if(ep){ ep.insertAdjacentHTML('beforeend', ` <span class="mono">v${S.ver}: back to v1, ${S.close} close.</span>`); }
  await recompute();
  pushVer('v' + S.ver + ' = v1'); renderAsks();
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
  const c = S.close, pts = (c <= 15) + (c <= 5) + (c <= 2) + (S.used.size >= 1) + (S.biz.filter(Boolean).length >= 2);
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
  const items = S.strat.moves.map((m, i) => `<li class="${S.used.has(i)?'done':''}"><span class="box"></span><span class="tx"><b>${esc(m.title)}</b><small>${esc(m.why)}</small><span class="gain">${esc(m.gain)}</span><br><button class="abtn" data-m="${i}">Take this direction</button></span></li>`);
  items.push(`<li class="${S.biz.filter(Boolean).length>=2?'done':''}"><span class="box"></span><span class="tx"><b>Two strong business answers</b><small>Investors move on who pays and why now more than on another feature.</small><span class="gain">lifts the stage</span><br><button class="abtn ghost" id="gobiz">Go to questions</button></span></li>`);
  $('#asks').innerHTML = items.join('');
  $$('#asks [data-m]').forEach(b => b.onclick = async () => { $('#desk').classList.remove('open'); const pick = await pickMove(S.strat.moves.map((m, j) => ({...m, i:j})), +b.dataset.m); if(pick) await applyMove(pick); });
  const gb = $('#gobiz'); if(gb) gb.onclick = () => { $('#desk').classList.remove('open'); $('#s3').scrollIntoView({behavior:'smooth', block:'start'}); };
  setDesk();
}
function pushVer(label){ S.vers.push({v:label || 'v'+S.ver, close:S.close, stage:'–'}); markVer(); }
function markVer(){
  if(!S.vers.length) return;
  if(!$('#s5').classList.contains('pending')) S.vers[S.vers.length-1].stage = STAGES[S.stage];
  $('#vers').innerHTML = S.vers.map((x,i) => `<li class="${i===S.vers.length-1?'cur':''}"><b>${x.v}</b><span>${x.close} close</span><span class="s">${x.stage}</span></li>`).join('');
}

/* ---------- deck: 3 slides built only from what the memo already holds (no AI call, no new numbers) ---------- */
const bizQs = () => S.strat ? S.strat.questions.slice(0, 3).map((q, i) => ({q:q.q, a:String(S.answers['biz'+i] || '').trim()})) : [];
function openDeck(){
  if(!S.strat || !S.scan || $('#s5').classList.contains('pending')) return;
  $('#desk').classList.remove('open');
  const answered = bizQs().filter(x => x.a).length;
  $('#deck').hidden = false; document.body.classList.add('deckon'); window.scrollTo(0, 0);
  if(answered < 2) return askFirst(answered);
  showDeck();
}
function askFirst(n){
  const box = $('#deckask'); $('#slides').innerHTML = ''; box.hidden = false; $('#deckpdf').hidden = true;
  box.innerHTML = `<div class="gate"><div class="gh"><canvas width="92" height="92"></canvas><div><b>Answer the business questions first.</b><span>A deck lives or dies on who pays and why now. You’ve answered ${n} of 3; answer at least two. Skip, and slide 3 will say what’s missing.</span></div></div>
    <div class="gb"><button class="gbtn" id="dkans">Answer them</button><button class="gbtn ghost" id="dkskip">Make the deck anyway</button></div></div>`;
  portrait(box.querySelector('canvas'));
  $('#dkans').onclick = () => { closeDeck(); const t = $$('#s3 textarea').find(x => !x.value.trim()) || $('#s3 textarea'); $('#s3').scrollIntoView({behavior:'smooth', block:'start'}); if(t) setTimeout(() => t.focus({preventScroll:true}), 500); };
  $('#dkskip').onclick = showDeck;
}
function closeDeck(){ $('#deck').hidden = true; document.body.classList.remove('deckon'); $('#deckask').hidden = true; }
function showDeck(){
  $('#deckask').hidden = true; $('#deckpdf').hidden = false;
  $('#slides').innerHTML = deckHTML();
  gsap.from('#slides .slidebox', {y:16, opacity:0, stagger:.1, duration:.4, ease:'power2.out'});
}
function deckHTML(){
  const st = S.strat, sc = S.scan, m = sc.map, st5 = S.stage;
  const date = $('#memodate').textContent, no = $('#memono').textContent;
  const head = (n, label) => `<div class="sh"><span class="seal sm">DMV</span><span class="sf">DUMB MONEY VENTURES <i>(parody)</i></span><span class="sk">${label}</span><span class="sn">${n} / 3</span></div>`;
  const foot = `<div class="sfoot">Backable · memo No. ${esc(no)} · ${esc(date)} · Launch data: 136,444 Product Hunt launches · Fake money, real data, not advice.</div>`;
  const who = m && m.rows[m.you.r] ? m.rows[m.you.r] : (S.U && S.U.audience) || '';
  const how = m && m.cols[m.you.c] ? m.cols[m.you.c] : (S.U && S.U.mechanic) || '';

  // 1 · the idea
  const s1 = `<div class="slide s-idea">${head(1, 'THE IDEA')}
    <div class="sbody">
      <div class="skick">THE PITCH <span class="ver">v${S.ver}</span></div>
      <div class="spitch">${esc(S.pitch)}</div>
      <div class="scols">
        <div><small>THE REAL JOB</small><p>${esc(st.job)}</p></div>
        <div><small>WHO IT’S FOR</small><p class="who">${esc(who) || '—'}</p>${how ? `<p class="how">How it works: ${esc(how)}</p>` : ''}</div>
      </div>
      <div class="spath"><div><small>WEDGE</small>${esc(st.path.wedge)}</div><b>→</b><div><small>EXPAND</small>${esc(st.path.expand)}</div><b>→</b><div><small>LATER</small>${esc(st.path.later)}</div></div>
    </div>${foot}</div>`;

  // 2 · the market
  const closeR = sc.lookalikes.filter(l => l.c >= 2), rivals = (closeR.length ? closeR : sc.lookalikes.filter(l => l.c >= 1)).slice(0, 3);
  const {tr, peak, last, dir, svg} = trendOf(sc);
  const v1 = S.orig ? S.orig.close : S.close, moved = S.ver > 1 && v1 !== S.close;
  let corner;
  if(!m) corner = 'The niche map was offline for this memo, so no open corner was mapped.';
  else {
    const open = m.rows.flatMap((r, ri) => m.cols.map((c, ci) => ({r, c, n:m.cells.filter(x => x.r === ri && x.c === ci).length}))).filter(x => !x.n);
    const youN = m.cells.filter(x => x.r === m.you.r && x.c === m.you.c).length;
    corner = (open.length ? open.slice(0, 2).map(o => `<b>${esc(o.r)} × ${esc(o.c)}</b>`).join(' and ') + (open.length > 2 ? ` (+${open.length - 2} more)` : '') + '.' : 'No fully open corner: it needs a sharper angle.')
      + ` <span class="mut">Your pitch sits in ${youN ? `a cell with ${youN} close launch${youN===1?'':'es'}` : 'an empty cell'}.</span>`;
  }
  const moat = (st.moats || [])[0];
  const s2 = `<div class="slide s-mkt">${head(2, 'THE MARKET')}
    <div class="sbody">
      <div class="snums">
        <div><b>${sc.total.toLocaleString()}</b><small>launches searched</small></div>
        <div><b>${sc.checked}</b><small>top matches checked</small></div>
        <div class="hot"><b>${moved ? `<s>${v1}</s> → ${S.close}` : S.close}</b><small>close lookalikes${moved ? `, v1 → v${S.ver}` : ''}</small></div>
      </div>
      <div class="sgrid">
        <div><small>${closeR.length ? 'NEAREST RIVALS' : 'NEAREST LAUNCHES · NONE CLOSE'}</small>${rivals.length ? `<ol class="srv">${rivals.map(r => `<li><span>${esc(r.name)}${r.c < 2 ? ` <i class="cl">${CL[r.c]}</i>` : ''}</span><span class="m">${r.year} · ▲${r.votes}</span></li>`).join('')}</ol>` : `<p>No close rivals in the top ${sc.checked} matches checked.</p>`}
          ${tr.length && peak.n ? `<small>THE NICHE, LAUNCHES PER YEAR</small><div class="sspark">${svg}<span>${tr[0].year}–${last.year}. Peaked at <b>${peak.n}</b> in ${peak.year}; <b>${last.n}</b> in ${last.year}. Looks <b>${dir}</b>.</span></div>` : `<small>THE NICHE, LAUNCHES PER YEAR</small><p class="mut">Too few close launches to draw a trend line.</p>`}</div>
        <div><small>THE OPEN CORNER</small><p>${corner}</p>
          <small>THE MOAT</small>${moat ? `<p><span class="tag">${esc(String(moat.type).toUpperCase())}</span> ${esc(moat.text)}</p>` : '<p>—</p>'}${st.notMoat ? `<p class="mut"><span class="tag x">NOT A MOAT</span> ${esc(st.notMoat)}</p>` : ''}</div>
      </div>
    </div>${foot}</div>`;

  // 3 · the case
  const qs = bizQs(), missing = qs.filter(x => !x.a).length;
  const left = st.moves.filter((_, i) => !S.used.has(i)), moves = (left.length ? left : st.moves).slice(0, 3);
  const s3 = `<div class="slide s-case">${head(3, 'THE CASE')}
    <div class="sbody">
      <div class="sgrid c3">
        <div><small>THE FOUNDER’S ANSWERS</small>${qs.map(x => `<div class="sqa ${x.a ? '' : 'miss'}"><div class="q">${esc(x.q)}</div><div class="a">${x.a ? esc(x.a) : 'Not answered yet.'}</div></div>`).join('')}
          ${missing ? `<p class="smiss">${missing} of 3 business questions ${missing===1?'is':'are'} still open. An investor will ask.</p>` : ''}</div>
        <div><small>WHAT COULD KILL IT</small><ol class="srisk">${st.risks.slice(0, 2).map(r => `<li>${esc(r)}</li>`).join('')}</ol>
          <small>NEXT MOVES</small><ul class="smove">${moves.map(mv => `<li><b>${esc(mv.title)}</b><span>${esc(mv.gain)}</span></li>`).join('')}</ul></div>
        <div class="svote"><small>THE COMMITTEE VOTED</small><span class="stamp ${st5>=2?'up':''}">${STAGES[st5]}</span>
          <div class="sround"><b>${money(AMT[st5])}</b><span>indicative round</span></div>
          <p>${LINES[st5]}</p>
          <div class="sparody">Dumb Money Ventures (parody). A joke fund run by a horse: this is not a real valuation, offer or advice.</div></div>
      </div>
    </div>${foot}</div>`;
  return [s1, s2, s3].map(s => `<div class="slidebox">${s}</div>`).join('');
}
$('#deckb').onclick = $('#deckd').onclick = openDeck;
$('#deckx').onclick = closeDeck;
$('#deckpdf').onclick = () => { if($('#slides').innerHTML.trim()) window.print(); else toast('Make the deck first.'); };
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !$('#deck').hidden) closeDeck(); });

/* ---------- share the news: a parody funding post + a 1200×627 card, all made in the browser ---------- */
const pick = a => a[Math.floor(Math.random() * a.length)];
function shareFacts(){
  const st = S.stage, o = S.orig ? S.orig.close : S.close, n = S.close;
  return {st, stage:STAGES[st], amt:money(AMT[st]), pitch:S.pitch, n, o, moved:S.ver > 1 && o !== n, url:location.origin};
}
// The post is a meme of the cringe LinkedIn announcement: broetry, fake lessons, a thank-you list and bait.
// Emoji are part of the joke here only; Brayden's own lines (LINES) stay plain. Facts come from the real result.
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
function crowdLine(f){
  if(f.moved && f.n < f.o) return pick([`We pivoted from ${f.o} competitors to ${f.n}.\n\nExecution is everything.`, `${f.o} competitors.\n\nThen ${f.n}.\n\nThat's not a pivot.\n\nThat's a journey.`]);
  if(f.moved && f.n > f.o) return `We pivoted from ${f.o} competitors to ${f.n}.\n\nMore competition means more validation.\n\nI don't make the rules.`;
  if(f.n <= 3) return pick([`${f.n} competitor${f.n===1?'':'s'} in 136,444 launches.\n\nThey call it a niche.\n\nI call it destiny.`, `Out of 136,444 launches, ${f.n} even came close.\n\nLonely at the top.\n\nOr the bottom.\n\nHard to tell.`]);
  return pick([`${f.n} close competitors out of 136,444 launches.\n\nThat's not competition.\n\nThat's validation.`, `${f.n} people built this before me.\n\nI'm building it again.\n\nWith passion.`]);
}
const LESSONS = ['Always bring a traffic cone to a pitch.', 'If 136,444 people built it before you, that is called market validation.', 'Never trust a valuation you can’t eat.', 'Fake money spends exactly as fast as real money.', 'Your TAM is whoever is standing closest.', 'Hay is a recurring revenue model.', 'Stealth mode is just not telling your mom yet.', 'The best time to pivot was yesterday. The second best time is mid-pitch.', 'Hold eye contact. Even if the investor has eyes on the sides of his head.'];
const NO_LESSONS = ['A no is just a yes that hasn’t been fed.', 'Check Product Hunt before you check your horoscope.', 'Rejection is free. Like the money I didn’t get.', 'Every pass is a pivot in disguise.'];
const lessons = (title, pool) => `${title}\n\n` + shuffle(pool).slice(0, 3).map((l, i) => `${i + 1}. ${l}`).join('\n');
const thanks = () => pick(['Grateful to my mom, my 2 a.m. chai, and Brayden (who is a horse).', 'Huge thanks to my mom, my co-founder (also me), and Brayden, a partner who is, legally, a horse.', 'Grateful to my 2 a.m. chai, my 4 a.m. doubts, and Brayden (who is a horse).']);
const bait = () => pick(['Agree?', 'Thoughts? 👇', 'Repost if you believe in vibes. 🚀', 'Agree? 🐴']);
const FLAVOR = ['', 'Is it a lot?\n\nNo.\n\nIs it real?\n\nAlso no.\n\nAm I humbled?\n\nExtremely.', 'Seed stage.\n\nThe tree comes later.\n\nThe hustle comes now.', 'Series A.\n\nThe LPs are being called.\n\nBy a horse.'];
const TAGS = '#founder #grateful #hustle #DumbMoney #NotFinancialAdvice';
function writePost(){
  const f = shareFacts(), q = `“${f.pitch}”`, note = `Brayden’s note: “${LINES[f.st]}”`, B = '\n\n';
  const learnt = lessons('Here’s what a horse taught me about B2B sales:', LESSONS);
  const P = f.st === 0 ? [
    `I’m delighted to announce I’ve been rejected by a horse.${B}Here’s why that’s the best thing that ever happened to me 🧵${B}I pitched Dumb Money Ventures.${B}A parody fund run by a horse. 🐴${B}The idea:${B}${q}${B}${crowdLine(f)}${B}He passed.${B}${note}${B}${lessons('Here’s what being rejected by a horse taught me about B2B sales:', NO_LESSONS.concat(LESSONS))}`,
    `Some personal news 🙏${B}Today I raised $0.${B}From a horse.${B}Dumb Money Ventures (a fund run by a horse) passed on my idea:${B}${q}${B}${crowdLine(f)}${B}Rejection is just redirection.${B}Mostly toward a less crowded corner.${B}${lessons('Here’s what a horse taught me about rejection:', NO_LESSONS)}`,
    `After 0 years of stealth…${B}I pitched.${B}The horse said no.${B}$0. Not even fake money.${B}Dumb Money Ventures is a parody fund run by a horse. 🐴 I’m still processing.${B}${q}${B}${crowdLine(f)}${B}${note}${B}I cried.${B}He didn’t. He’s a horse.`,
    `Thrilled and humbled to share that I will not be raising $0 from Dumb Money Ventures, a parody fund run by a horse. 🐴${B}Read that again.${B}${q}${B}${crowdLine(f)}${B}${lessons('Here’s what a horse taught me about B2B sales:', NO_LESSONS.concat(LESSONS))}`
  ] : [
    `I’m delighted to announce…${B}that my idea just raised a ${f.amt} ${f.stage} round. 🚀${B}From Dumb Money Ventures.${B}A parody fund run by a horse. 🐴${B}The idea?${B}${q}${B}${FLAVOR[f.st]}${B}${crowdLine(f)}${B}${learnt}`,
    `After 0 years of stealth…${B}I can finally share it.${B}We closed a ${f.amt} ${f.stage}. 🙏${B}Led by Dumb Money Ventures (a fund run by a horse).${B}None of the money is real.${B}The vision is.${B}${q}${B}${crowdLine(f)}${B}${note}${B}I cried.${B}He didn’t. He’s a horse.`,
    `Some personal news 🙏${B}Thrilled and humbled to share that${B}${q}${B}just got a ${f.stage} vote from Dumb Money Ventures, a parody fund run by a horse.${B}${f.amt}. Indicative. Imaginary. Mine.${B}${FLAVOR[f.st]}${B}${crowdLine(f)}${B}${learnt}`,
    `Thrilled and humbled to share…${B}I pitched a horse.${B}The horse said yes.${B}${f.amt} ${f.stage} from Dumb Money Ventures, a parody fund. 🐴🚀${B}${q}${B}${crowdLine(f)}${B}${FLAVOR[f.st]}${B}${learnt}`
  ];
  // "Another version" never repeats the template just shown.
  let i = Math.floor(Math.random() * P.length); if(i === writePost.last) i = (i + 1 + Math.floor(Math.random() * (P.length - 1))) % P.length; writePost.last = i;
  const body = P[i].replace(/\n{3,}/g, '\n\n');
  return `${body}${B}${thanks()}${B}${bait()}${B}Try yours: ${f.url}${B}${TAGS}${f.st === 0 ? ' #RejectedByAHorse' : ''}`;
}
function shortPost(){
  const f = shareFacts();
  return f.st === 0 ? `I’m delighted to announce I’ve been rejected by a horse. 🐴\n\nDumb Money Ventures (a parody fund) passed. ${f.n} competitors.\n\nBest thing that ever happened to me 🧵`
    : `I’m delighted to announce my idea just raised a fake ${f.amt} ${f.stage} from Dumb Money Ventures, a parody fund run by a horse. 🐴🚀\n\n${f.moved ? `From ${f.o} competitors to ${f.n}.` : `${f.n} competitors.`} Execution is everything.\n\nThoughts? 👇`;
}
// Wrap text into at most `max` lines that fit `w`, ending with an ellipsis if cut.
function wrap(ctx, text, w, max){
  const words = text.split(/\s+/), out = []; let line = '';
  for(let i = 0; i < words.length; i++){
    const t = line ? line + ' ' + words[i] : words[i];
    if(ctx.measureText(t).width <= w){ line = t; continue; }
    if(out.length === max - 1){ let cut = line; while(cut && ctx.measureText(cut + '…').width > w) cut = cut.slice(0, -1); out.push(cut.replace(/[\s,.;:]+$/, '') + '…'); return out; }
    out.push(line); line = words[i];
  }
  if(line) out.push(line);
  return out;
}
async function drawCard(){
  const c = $('#card'), x = c.getContext('2d'), f = shareFacts(), W = 1200, H = 627;
  const INK = '#17150f', INK2 = '#4d483f', SOFT = '#8a8377', CONE = '#e8641c', RED = '#b4402a', PAPER = '#fbf9f4', RULE = '#e2dccf';
  try { await Promise.all(['700 40px Newsreader', '500 40px Newsreader', '600 20px "Instrument Sans"', '500 20px "JetBrains Mono"', '700 20px "JetBrains Mono"', '700 34px Caveat'].map(s => document.fonts.load(s))); } catch(_){}
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  x.clearRect(0, 0, W, H); x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#cfc7b8'; x.lineWidth = 2; x.strokeRect(18, 18, W - 36, H - 36);
  // letterhead: seal + fund
  x.fillStyle = INK; x.beginPath(); x.arc(92, 92, 34, 0, Math.PI * 2); x.fill();
  x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.arc(92, 92, 40, 0, Math.PI * 2); x.stroke();
  x.fillStyle = PAPER; x.font = '700 17px "JetBrains Mono"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DMV', 92, 93);
  x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.fillStyle = INK; x.font = '700 24px "JetBrains Mono"'; x.fillText('DUMB MONEY VENTURES', 150, 86);
  x.fillStyle = SOFT; x.font = '500 19px "Instrument Sans"'; x.fillText('A parody fund run by a horse · Investment committee', 150, 116);
  x.textAlign = 'right'; x.font = '500 17px "JetBrains Mono"'; x.fillText((f.st ? 'FUNDING NEWS · ' : 'COMMITTEE NEWS · ') + $('#memodate').textContent.toUpperCase(), W - 60, 86); x.textAlign = 'left';
  x.fillStyle = INK; x.fillRect(60, 150, W - 120, 3);
  // pitch (left column)
  x.fillStyle = SOFT; x.font = '700 16px "JetBrains Mono"'; x.fillText(`THE PITCH · v${S.ver}`, 60, 205);
  x.fillStyle = INK; x.font = '500 44px Newsreader';
  const lines = wrap(x, f.pitch, 640, 2); lines.forEach((l, i) => x.fillText(l, 60, 262 + i * 54));
  const y2 = 262 + lines.length * 54 + 18;
  x.fillStyle = INK2; x.font = '500 22px "Instrument Sans"';
  x.fillText(f.moved ? `Close lookalikes: ${f.o} → ${f.n}, out of 136,444 launches checked` : `${f.n} close lookalike${f.n===1?'':'s'} out of 136,444 launches checked`, 60, y2);
  // Brayden
  const b = $('#shrb'), by = 470;
  x.save(); x.beginPath(); x.arc(100, by + 40, 40, 0, Math.PI * 2); x.fillStyle = '#eadcc4'; x.fill(); x.clip(); try { x.drawImage(b, 60, by, 80, 80); } catch(_){} x.restore();
  x.fillStyle = CONE; x.font = '700 34px Caveat'; x.fillText('Brayden', 158, by + 36);
  x.fillStyle = SOFT; x.font = '500 18px "Instrument Sans"'; x.fillText('Partner, Dumb Money Ventures. A horse.', 158, by + 64);
  // stamp (right column)
  const col = f.st === 0 ? RED : CONE, big = f.st === 0 ? 'PASSED' : 'FUNDED', sub = f.st === 0 ? '$0 · BRAYDEN SAID NO' : `${f.stage} · ${f.amt}`;
  x.save(); x.translate(960, 330); x.rotate(-6 * Math.PI / 180);
  x.strokeStyle = col; x.fillStyle = col;
  x.lineWidth = 5; x.strokeRect(-190, -105, 380, 210); x.lineWidth = 2; x.strokeRect(-178, -93, 356, 186);
  x.textAlign = 'center'; x.font = '700 76px "JetBrains Mono"'; x.fillText(big, 0, 10);
  x.font = '700 27px "JetBrains Mono"'; x.fillText(sub, 0, 62);
  x.font = '500 15px "JetBrains Mono"'; x.fillText(f.st === 0 ? 'COMMITTEE DECISION · PARODY' : 'INDICATIVE · NOT A REAL ROUND', 0, -60);
  x.restore();
  // footer
  x.fillStyle = RULE; x.fillRect(60, H - 70, W - 120, 1);
  x.fillStyle = SOFT; x.font = '500 16px "JetBrains Mono"'; x.fillText(`Parody. Fake money, real data. ${location.host}`, 60, H - 40);
  x.textAlign = 'right'; x.fillStyle = INK; x.font = '700 22px Newsreader'; x.fillText('Backable', W - 72, H - 38); x.fillStyle = CONE; x.fillText('.', W - 60, H - 38); x.textAlign = 'left';
}
let shareInit = false;
function openShare(){
  if(!S.strat || $('#s5').classList.contains('pending')) return;
  $('#desk').classList.remove('open');
  $('#share').hidden = false; document.body.classList.add('shareon');
  if(!shareInit){ portrait($('#shrb')); shareInit = true; }
  $('#shrs').textContent = S.stage === 0 ? 'Rejection is content now. Post it.' : 'Announcing is free. So is the money.';
  $('#post').value = writePost();
  drawCard();
  $('#shnat').hidden = !navigator.share;
  setTimeout(() => $('#post').focus({preventScroll:true}), 50);
}
function closeShare(){ $('#share').hidden = true; document.body.classList.remove('shareon'); }
const postText = () => $('#post').value.trim();
const cardBlob = () => new Promise(r => $('#card').toBlob(r, 'image/png'));
const cardName = () => `backable-${STAGES[S.stage].toLowerCase().replace(/\s+/g, '-')}.png`;
async function copyText(t){ try { await navigator.clipboard.writeText(t); return true; } catch(_){ const ta = $('#post'); ta.select(); try { return document.execCommand('copy'); } catch(e){ return false; } } }
const openWin = u => window.open(u, '_blank', 'noopener');
$('#shareb').onclick = $('#shared').onclick = openShare;
$('#sharex').onclick = closeShare;
$('#share').addEventListener('click', e => { if(e.target.id === 'share') closeShare(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !$('#share').hidden) closeShare(); });
$('#reroll').onclick = () => { $('#post').value = writePost(); };
$('#dlimg').onclick = async () => { await drawCard(); const b = await cardBlob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = cardName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Image saved'); };
// LinkedIn: the feed composer takes ?text=; the post is also copied in case it opens empty (e.g. after a sign-in).
$('#shli').onclick = async () => { const t = postText(); const ok = await copyText(t); openWin('https://www.linkedin.com/feed/?shareActive=true&text=' + encodeURIComponent(t)); toast(ok ? 'Post copied too. Paste it in if the box is empty.' : 'Opening LinkedIn'); };
$('#shx').onclick = () => openWin('https://x.com/intent/post?text=' + encodeURIComponent(shortPost()) + '&url=' + encodeURIComponent(location.origin));
$('#shwa').onclick = () => openWin('https://wa.me/?text=' + encodeURIComponent(postText()));
$('#shcp').onclick = async () => toast(await copyText(postText()) ? 'Post copied' : 'Couldn’t copy. Select the text and copy it.');
$('#shnat').onclick = async () => {
  const data = {title:'Backable', text:postText()};
  try { const b = await cardBlob(), file = new File([b], cardName(), {type:'image/png'}); if(navigator.canShare && navigator.canShare({files:[file]})) data.files = [file]; } catch(_){}
  try { await navigator.share(data); } catch(e){ if(e && e.name !== 'AbortError') toast('Sharing didn’t work. Use Copy text.'); }
};
}
})();
