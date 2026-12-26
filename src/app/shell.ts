// Static markup for the Backable page (designed in docs/design/play/memo.html). public/backable.js brings it to life.
export const SHELL = `<header class="bar">
  <div class="logo">Backable<i>.</i> <small>by Sooraj Ram</small></div>
  <div class="r">
    <div class="toggle" id="tgw" hidden>Partner notes <button class="sw on" id="tg" aria-label="Partner notes"></button></div>
    <button class="tbtn" id="newb" hidden>New idea</button>
  </div>
</header>

<!-- LANDING -->
<section id="landing">
 <div class="hero">
  <div class="hl-left">
  <div class="dmv"><span class="seal">DMV</span><span><b>DUMB MONEY VENTURES</b><small>Investment committee · Est. last Tuesday · We fund vibes</small></span></div>
  <h1>Is your idea <span class="bk">backable?</span> <em>Find out, then make it better.</em></h1>
  <p class="lede">Pitch it in a sentence. The committee runs the diligence a fund would: checks it against 136,444 real launches, finds your edge, asks what investors ask, and tells you exactly what gets it to the next stage.</p>
  </div>
  <aside class="partner">
    <div class="stage"><canvas id="hero" width="440" height="440"></canvas><div class="bubble" id="bubble">Pitch me something. One sentence. I have a 2:30.</div></div>
    <div class="pcardx"><b>Brayden</b><span>Partner, Dumb Money Ventures</span>
      <ul><li><b>136,444</b> launches read</li><li><b>4,600+</b> strategy notes</li><li><b>$0</b> real dollars</li></ul>
      <small>He's a horse. The data isn't.</small></div>
  </aside>
 </div>
  <div class="compose">
    <textarea id="idea" rows="3" placeholder="An app that…">A journaling app for couples, where both partners write a few lines every night and see each other's entries.</textarea>
    <div class="foot">
      <div class="chips"><button class="chip">Couples journal</button><button class="chip">Grandma tiffins</button><button class="chip">Water reminder</button></div>
      <button class="go" id="send">Send to committee <kbd>↵</kbd></button>
    </div>
  </div>
  <div class="how">
    <div><b>01 · MARKET</b>Who's already built it, how crowded it is, and whether the niche is rising or cooling.</div>
    <div><b>02 · EDGE + BUSINESS</b>The empty corners of your niche, and the questions every investor asks.</div>
    <div><b>03 · NEXT STAGE</b>Specific moves that lift your idea from Pre-seed to Seed to Series A.</div>
  </div>
  <div class="by">Backable is a side project <b>by <a href="https://github.com/soorajramjs" target="_blank" rel="me noopener" style="color:inherit">Sooraj Ram</a></b> (<a href="https://www.linkedin.com/in/sooraj-ram-4a206a162" target="_blank" rel="me noopener" style="color:inherit">LinkedIn</a>, <a href="https://medium.com/@nytt_liv" target="_blank" rel="me noopener" style="color:inherit">Medium</a>). Launch data from Product Hunt; strategy drawn from a personal reading library. Fake money, real data, not advice.</div>
</section>

<!-- WORKSPACE -->
<section id="work">
  <article class="memo" id="memo">
    <div class="lh">
      <div class="lhl"><span class="seal sm">DMV</span><div><div class="fund">DUMB MONEY VENTURES</div><div class="conf">CONFIDENTIAL-ISH</div></div></div>
      <div class="doc">INVESTMENT COMMITTEE MEMO<br>No. <span id="memono">0142</span> · <span id="memodate"></span><br>Revision <span id="rev">1</span></div>
    </div>
    <div class="meta">
      <b>PREPARED BY</b><span>Backable · by Sooraj Ram</span>
      <b>PREPARED FOR</b><span>You, founder</span>
      <b>REVIEWED BY</b><span>Brayden, Partner · Analyst: the database</span>
      <b>THE PITCH</b><div class="pitch"><span class="ver" id="pver">v1</span><span id="ptext"></span></div>
    </div>
    <div class="agenda" id="agenda"><span>1 MARKET</span><span>2 EDGE</span><span>3 BUSINESS</span><span>4 RISKS</span><span>5 THE VOTE</span></div>

    <div class="sec pending" id="s1"><div><h2><span class="n">01</span>Market<span class="st" id="st1">CHECKING</span></h2><div class="body"><span class="dots">Searching 136,444 launches</span></div></div><div class="note" id="n1"></div></div>
    <div class="sec pending" id="s2"><div><h2><span class="n">02</span>Edge<span class="st" id="st2">QUEUED</span></h2><div class="body">Waiting on market</div></div><div class="note" id="n2"></div></div>
    <div class="sec pending" id="s3"><div><h2><span class="n">03</span>Business<span class="st" id="st3">QUEUED</span></h2><div class="body">Waiting on edge</div></div><div class="note" id="n3"></div></div>
    <div class="sec pending" id="s4"><div><h2><span class="n">04</span>Risks<span class="st" id="st4">QUEUED</span></h2><div class="body">Waiting on business</div></div><div class="note" id="n4"></div></div>
    <div class="sec pending" id="s5"><div><h2><span class="n">05</span>Verdict<span class="st" id="st5">QUEUED</span></h2><div class="body">Waiting on committee</div></div><div class="note" id="n5"></div></div>
    <div class="deckcta" id="deckcta" hidden><div><b>Take it to a room.</b><span>Three slides built from this memo: the idea, the market, the case. Nothing new is made up.</span></div><div class="ctab"><button class="gbtn" id="deckb">Make the deck</button><button class="gbtn ghost" id="shareb">Share the news</button></div></div>

    <div class="method"><b>HOW WE CHECKED</b> · Keyword search over names, taglines, descriptions and topics of 136,444 Product Hunt launches (2013–2026), then a closeness check on the top matches. Strategy moves draw on a library of 4,600+ notes from books, reports and talks. <b>LIMITS</b> · Product Hunt only: not finding something here doesn't mean nobody built it. Stage and round size are indicative, not advice. </div>
  </article>

  <aside class="desk" id="desk">
    <div class="panel">
      <h3>STAGE</h3>
      <div class="ladder" id="ladder"><span>PASS</span><span>PRE-SEED</span><span>SEED</span><span>SERIES A</span></div>
      <div class="round"><b id="amt">–</b><small id="amts">indicative round</small></div>
    </div>
    <div class="panel">
      <h3 id="askh">TO REACH SEED</h3>
      <ul class="asks" id="asks"><li><span></span><span class="tx" style="color:var(--soft)">Appears once the memo is ready.</span></li></ul>
    </div>
    <div class="panel"><h3>VERSIONS</h3><ul class="vers" id="vers"></ul></div>
    <div class="panel exp"><button class="abtn" id="pdf">Download memo (PDF)</button><button class="abtn ghost" id="deckd" hidden>Make the deck</button><button class="abtn ghost" id="shared" hidden>Share the news</button><button class="abtn ghost" id="cpy">Copy pitch</button><div class="limits">Fake money, real data. Brayden is a horse.</div></div>
  </aside>
  <button class="dock" id="dock"><span>Stage &amp; next steps</span><span class="st" id="dockst">CHECKING</span></button>
</section>

<!-- DECK (built from the memo after the vote) -->
<section class="deckov" id="deck" hidden aria-label="Investor deck">
  <div class="deckbar"><div class="logo">Backable<i>.</i> <small>Investor deck · 3 slides</small></div>
    <div class="r"><button class="abtn" id="deckpdf">Download PDF</button><button class="abtn ghost" id="deckx">Back to memo</button></div></div>
  <div class="deckask" id="deckask" hidden></div>
  <div class="slides" id="slides"></div>
</section>

<!-- SHARE THE NEWS (post + card built in the browser; nothing is sent to our server) -->
<div class="shareov" id="share" hidden>
  <div class="sharebox" role="dialog" aria-modal="true" aria-labelledby="shrt">
    <div class="shrh"><canvas id="shrb" width="92" height="92"></canvas><div><b id="shrt">Share the news</b><span id="shrs">Announcing is free. So is the money.</span></div><button class="abtn ghost" id="sharex">Close</button></div>
    <div class="shrg">
      <div><canvas id="card" width="1200" height="627" aria-label="Share card image"></canvas>
        <div class="shrbtns"><button class="abtn" id="dlimg">Download image (PNG)</button><button class="abtn ghost" id="reroll">Another version</button></div></div>
      <div><label class="shrl" for="post">YOUR POST <small>Edit freely. Cut the pitch if it’s secret.</small></label><textarea id="post" rows="13"></textarea>
        <div class="shrbtns"><button class="abtn" id="shli">LinkedIn</button><button class="abtn" id="shx">X</button><button class="abtn" id="shwa">WhatsApp</button><button class="abtn ghost" id="shcp">Copy text</button><button class="abtn ghost" id="shnat" hidden>Share…</button></div>
        <p class="shrnote">Nothing is stored or sent to Backable. The post and image are made in your browser.</p></div>
    </div>
  </div>
</div>
<div class="toast" id="toast"></div>`;
