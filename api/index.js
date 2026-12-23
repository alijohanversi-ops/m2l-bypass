import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';

const HIGH_TARGET_RE = /(safefileku\.com|mediafire\.com|drive\.google\.com|mega\.nz|dropbox\.com|pixeldrain\.com|gofile\.io|zippyshare\.com|\/download\/|\/file\/)/i;
const NOISE_RE = /(move2link\.co|google|gstatic|googleapis|googleusercontent|googletagmanager|googlesyndication|doubleclick|facebook\.com|fbcdn|instagram|tiktok|youtube|cloudflare|jsdelivr|jquery|bootstrap|fontawesome|w3\.org|schema\.org|whatsapp|telegram|twitter\.com|x\.com|cdn\.)/i;

const HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>M2L · Atelier</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root{
    --bg:#0b0a08;
    --panel:#12100c;
    --panel2:#181510;
    --ink:#f3ede0;
    --muted:#948b79;
    --line:rgba(243,237,224,.12);
    --line2:rgba(243,237,224,.22);
    --copper:#e26d3d;
    --brass:#d2a96b;
    --ok:#3eb87d;
    --err:#e0564b;
    --mono:"JetBrains Mono", ui-monospace, Menlo, monospace;
    --sans:"Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
    --serif:"Instrument Serif", Georgia, serif;
  }
  *{box-sizing:border-box}
  html,body{margin:0;min-height:100%}
  body{
    background:
      radial-gradient(900px 500px at 50% -10%, rgba(226,109,61,.13), transparent 60%),
      radial-gradient(700px 400px at 100% 100%, rgba(210,169,107,.08), transparent 60%),
      linear-gradient(180deg,#0b0a08 0%,#0e0c09 100%);
    color:var(--ink);
    font-family:var(--sans);
    font-size:14.5px;
    line-height:1.5;
    -webkit-font-smoothing:antialiased;
    padding:22px 14px 64px;
    display:flex;justify-content:center;
  }
  body::before{
    content:"";position:fixed;inset:0;pointer-events:none;opacity:.035;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .wrap{width:100%;max-width:470px;position:relative;z-index:1}

  /* Top bar */
  .top{
    display:flex;justify-content:space-between;align-items:center;
    padding:10px 0 16px;border-bottom:1px solid var(--line);
  }
  .brand{display:flex;align-items:center;gap:10px}
  .mark{
    width:28px;height:28px;border:1px solid var(--line2);border-radius:6px;
    display:grid;place-items:center;background:linear-gradient(145deg,#1b1710,#0e0c09);
    font-family:var(--mono);font-size:11px;color:var(--brass);font-weight:600;
    box-shadow:inset 0 0 0 1px rgba(255,255,255,.03);
  }
  .brand h1{
    margin:0;font-family:var(--serif);font-weight:400;font-size:21px;letter-spacing:.01em;
  }
  .brand h1 span{color:var(--copper);font-style:italic}
  .pill{
    display:inline-flex;align-items:center;gap:7px;
    font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;
    color:var(--muted);border:1px solid var(--line);border-radius:99px;padding:5px 10px;background:rgba(18,16,12,.7);
  }
  .dot{width:6px;height:6px;border-radius:50%;background:var(--muted)}
  .dot.run{background:var(--copper);box-shadow:0 0 10px var(--copper);animation:pulse 1.1s infinite}
  .dot.ok{background:var(--ok);box-shadow:0 0 8px rgba(62,184,125,.6)}
  .dot.err{background:var(--err)}
  @keyframes pulse{50%{opacity:.3}}

  /* Main card */
  .card{
    margin-top:18px;background:linear-gradient(180deg,rgba(24,21,16,.9),rgba(15,13,10,.92));
    border:1px solid var(--line);border-radius:14px;padding:18px;
    box-shadow:0 24px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.04);
  }
  .label{
    font-family:var(--mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;
    color:var(--muted);margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;
  }
  .inputWrap{position:relative}
  input[type=url], input[type=text]{
    width:100%;padding:13px 14px;background:#0a0907;border:1px solid var(--line2);
    border-radius:9px;font:inherit;font-size:13.5px;color:var(--ink);outline:none;
    transition:border-color .18s, box-shadow .18s;
  }
  input::placeholder{color:#5e574a}
  input:focus{border-color:var(--copper);box-shadow:0 0 0 3px rgba(226,109,61,.14)}

  .modes{
    display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;
    background:#090806;border:1px solid var(--line);border-radius:10px;padding:4px;
  }
  .mode{
    border:0;background:transparent;color:var(--muted);font-family:var(--mono);font-size:10.5px;
    letter-spacing:.1em;text-transform:uppercase;padding:9px 8px;border-radius:7px;cursor:pointer;
    transition:all .18s;
  }
  .mode.active{background:linear-gradient(180deg,#211b13,#15110c);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line2)}

  .actions{display:flex;gap:8px;margin-top:12px}
  .btn{
    flex:1;padding:13px 14px;border:0;border-radius:9px;cursor:pointer;
    font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;
    display:flex;justify-content:center;align-items:center;gap:8px;
    transition:transform .06s, filter .15s, opacity .15s;
  }
  .btn:active{transform:translateY(1px)}
  .btn:disabled{opacity:.45;cursor:default;transform:none}
  .btn-primary{
    background:linear-gradient(180deg,#e97a4a,#c95627);color:#180a04;
    box-shadow:0 8px 22px rgba(226,109,61,.22), inset 0 1px 0 rgba(255,255,255,.25);
  }
  .btn-primary:hover{filter:brightness(1.06)}
  .btn-ghost{
    flex:0 0 auto;padding:13px 14px;background:transparent;color:var(--muted);
    border:1px solid var(--line2);
  }
  .btn-ghost:hover{color:var(--ink);border-color:var(--ink)}

  /* Status & Result */
  .statusRow{
    margin-top:14px;padding:11px 12px;border-radius:9px;background:#0a0907;border:1px solid var(--line);
    display:flex;align-items:center;gap:9px;font-family:var(--mono);font-size:11.5px;color:var(--muted);
  }
  .statusRow b{color:var(--ink);font-weight:500}

  .resultBox{
    margin-top:10px;padding:12px;border-radius:9px;background:#0a0907;border:1px solid var(--line);
    border-left:2px solid var(--muted);font-family:var(--mono);font-size:12px;color:var(--muted);
    word-break:break-all;display:flex;justify-content:space-between;gap:10px;align-items:flex-start;
    min-height:46px;transition:all .2s;
  }
  .resultBox.has{border-left-color:var(--ok);color:var(--ink);background:rgba(62,184,125,.05)}
  .resultBox a{color:var(--ink);text-decoration:underline;text-underline-offset:2px}
  .resultBox a:hover{color:var(--copper)}
  .copyBtn{
    flex:0 0 auto;background:transparent;border:1px solid var(--line2);color:var(--muted);
    font-family:var(--mono);font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;
    padding:5px 8px;border-radius:6px;cursor:pointer;transition:all .15s;
  }
  .copyBtn:hover{color:var(--ink);border-color:var(--ink)}
  .copyBtn:disabled{opacity:.35;cursor:default}

  /* Live viewport */
  .liveBox{
    margin-top:14px;display:none;flex-direction:column;gap:10px;
  }
  .liveBox.show{display:flex}
  .frame{
    position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--line2);
    background:#000;box-shadow:0 18px 50px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,255,255,.04);
    aspect-ratio:390/844;max-height:68vh;margin:0 auto;width:100%;max-width:320px;
  }
  .frame img{width:100%;height:100%;object-fit:contain;display:block;user-select:none;-webkit-user-drag:none}
  .frame::after{
    content:"";position:absolute;inset:0;pointer-events:none;
    background:linear-gradient(180deg,rgba(255,255,255,.04),transparent 20%,transparent 80%,rgba(0,0,0,.25));
  }
  .ripple{
    position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;
    border:2px solid var(--copper);background:rgba(226,109,61,.25);pointer-events:none;
    animation:rip .45s ease-out forwards;
  }
  @keyframes rip{to{transform:scale(2.2);opacity:0}}
  .captchaHint{
    display:none;padding:9px 11px;border-radius:8px;background:rgba(226,109,61,.1);
    border:1px solid rgba(226,109,61,.35);color:#f3c3ad;font-family:var(--mono);font-size:10.5px;
    line-height:1.45;
  }
  .captchaHint.show{display:block}
  .liveControls{display:flex;gap:8px}
  .liveControls input{flex:1;padding:10px 12px;font-size:13px}
  .keys{display:flex;gap:6px;margin-top:2px}
  .key{
    flex:1;padding:8px 6px;background:#0a0907;border:1px solid var(--line);color:var(--muted);
    border-radius:7px;font-family:var(--mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;
  }
  .key:hover{color:var(--ink);border-color:var(--line2)}

  /* Details / Logs */
  details{margin-top:14px;border-top:1px solid var(--line);padding-top:10px}
  summary{cursor:pointer;font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);list-style:none;user-select:none}
  summary::-webkit-details-marker{display:none}
  summary::before{content:"› ";display:inline-block;transition:transform .15s}
  details[open] summary::before{content:"⌄ "}
  pre{margin:9px 0 0;padding:10px;background:#080705;border:1px solid var(--line);border-radius:8px;
      font-family:var(--mono);font-size:10.5px;line-height:1.5;color:var(--muted);
      white-space:pre-wrap;word-break:break-word;max-height:190px;overflow:auto}

  /* Editorial note */
  .note{margin-top:26px;padding:20px 4px 0;border-top:1px solid var(--line)}
  .note .kicker{
    font-family:var(--mono);font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--copper);margin-bottom:6px;
  }
  .note h2{
    margin:0 0 10px;font-family:var(--serif);font-weight:400;font-size:25px;line-height:1.15;color:var(--ink);
  }
  .note h2 em{color:var(--brass)}
  .note p{margin:0 0 12px;color:#c9c0b0;font-size:13.5px;line-height:1.6}
  .note ol{margin:0 0 14px;padding-left:18px;color:#c9c0b0;font-size:13.5px;line-height:1.6}
  .note ol li{margin-bottom:6px}
  .note ol strong{color:var(--ink);font-weight:600}
  .specs{
    margin-top:14px;display:grid;grid-template-columns:auto 1fr;gap:8px 16px;
    padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:rgba(18,16,12,.6);
    font-family:var(--mono);font-size:10.5px;
  }
  .specs dt{color:var(--muted);text-transform:uppercase;letter-spacing:.1em}
  .specs dd{margin:0;color:var(--ink)}
  footer{
    margin-top:26px;padding-top:12px;border-top:1px solid var(--line);
    display:flex;justify-content:space-between;font-family:var(--mono);font-size:9.5px;
    letter-spacing:.14em;text-transform:uppercase;color:var(--muted);
  }
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div class="brand">
      <div class="mark">M2L</div>
      <h1>Bypass <span>Atelier</span></h1>
    </div>
    <div class="pill"><span id="dot" class="dot"></span><span id="state">idle</span></div>
  </div>

  <div class="card">
    <div class="label"><span>Tautan move2link</span><span>shortlink resolver</span></div>
    <input id="url" type="url" placeholder="tempel tautan di sini…" autocomplete="off" spellcheck="false">

    <div class="modes">
      <button class="mode active" data-mode="auto">Otomatis</button>
      <button class="mode" data-mode="live">Live Captcha</button>
    </div>

    <div class="actions">
      <button id="go" class="btn btn-primary"><span id="goLabel">Bypass Sekarang</span><span>→</span></button>
      <button id="stopBtn" class="btn btn-ghost" style="display:none">Stop</button>
    </div>

    <div class="statusRow"><span id="dot2" class="dot"></span><span id="status">siap. tempel tautan lalu jalankan.</span></div>

    <div class="resultBox" id="resultBox">
      <span id="resultText">—</span>
      <button class="copyBtn" id="copyBtn" disabled>salin</button>
    </div>

    <div class="liveBox" id="liveBox">
      <div class="captchaHint" id="captchaHint">
        <b>Terdeteksi verifikasi / captcha di halaman target.</b><br>
        Tap langsung kotak centang atau gambar captcha di layar di bawah. Kalau ada kolom ketik, ketik di kolom bawah lalu tekan Kirim. Begitu selesai, link tujuan otomatis diambil.
      </div>
      <div class="frame" id="frame">
        <img id="liveImg" alt="live viewport">
      </div>
      <div class="liveControls">
        <input id="textInput" type="text" placeholder="ketik captcha / isi form di sini…" autocomplete="off">
        <button id="sendText" class="btn btn-primary" style="flex:0 0 auto;padding:10px 14px">Kirim</button>
      </div>
      <div class="keys">
        <button class="key" data-key="Backspace">⌫ hapus</button>
        <button class="key" data-key="Enter">↵ enter</button>
        <button class="key" id="forceScan">paksa klik & scan</button>
      </div>
    </div>

    <details>
      <summary>log teknis</summary>
      <pre id="log">—</pre>
    </details>
  </div>

  <section class="note">
    <div class="kicker">Catatan Sistem</div>
    <h2>Melewati shortlink,<br><em>termasuk captcha-nya.</em></h2>
    <p>
      Alat ini membuka tautan <strong>move2link.co</strong> di Chromium yang berjalan di server.
      Ada dua cara kerja: mode otomatis yang mempercepat timer dan mengklik tombol lanjut,
      serta mode <strong>Live Captcha</strong> yang menampilkan layar HP target secara langsung
      sehingga kamu bisa menekan kotak verifikasi atau mengisi captcha dengan tangan sendiri.
    </p>
    <ol>
      <li><strong>Tempel tautan</strong> move2link di kolom atas.</li>
      <li><strong>Pilih mode.</strong> Otomatis untuk jalan cepat; Live Captcha kalau halaman meminta verifikasi manusia.</li>
      <li><strong>Di mode Live,</strong> tap langsung pada layar untuk menekan captcha. Ketik jawaban di kolom bawah jika ada input teks.</li>
      <li><strong>Link tujuan</strong> seperti safefileku, mediafire, drive, mega, atau tautan unduhan langsung ditangkap otomatis dan disalin.</li>
    </ol>
    <dl class="specs">
      <dt>runtime</dt><dd>Node 24 · Vercel Serverless</dd>
      <dt>mesin</dt><dd>Chromium headless + live stream</dd>
      <dt>kanal kontrol</dt><dd>ntfy relay (tanpa akun)</dd>
      <dt>privasi</dt><dd>tautan & layar tidak disimpan</dd>
    </dl>
  </section>

  <footer>
    <span>m2l.bypass / atelier</span>
    <span>v2.0</span>
  </footer>
</div>

<script>
(function(){
  var $ = function(s){ return document.querySelector(s); };
  var input = $('#url'), goBtn = $('#go'), goLabel = $('#goLabel'), stopBtn = $('#stopBtn');
  var statusEl = $('#status'), dot = $('#dot'), dot2 = $('#dot2'), stateEl = $('#state');
  var resultBox = $('#resultBox'), resultText = $('#resultText'), copyBtn = $('#copyBtn');
  var logEl = $('#log'), liveBox = $('#liveBox'), liveImg = $('#liveImg'), frame = $('#frame');
  var captchaHint = $('#captchaHint'), textInput = $('#textInput'), sendText = $('#sendText');
  var mode = 'auto';
  var abortCtrl = null;
  var currentSid = null;

  function setState(cls, text){
    dot.className = 'dot' + (cls ? ' ' + cls : '');
    dot2.className = 'dot' + (cls ? ' ' + cls : '');
    stateEl.textContent = text;
    statusEl.textContent = text;
  }

  function log(obj){
    logEl.textContent = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
  }

  function showResult(u){
    resultBox.classList.add('has');
    resultText.textContent = '';
    var a = document.createElement('a');
    a.href = u; a.textContent = u; a.target = '_blank'; a.rel = 'noopener';
    resultText.appendChild(a);
    copyBtn.disabled = false;
    copyBtn._url = u;
  }

  document.querySelectorAll('.mode').forEach(function(b){
    b.addEventListener('click', function(){
      if (abortCtrl) return;
      document.querySelectorAll('.mode').forEach(function(x){ x.classList.remove('active'); });
      b.classList.add('active');
      mode = b.getAttribute('data-mode');
      goLabel.textContent = mode === 'live' ? 'Mulai Live Captcha' : 'Bypass Sekarang';
      liveBox.classList.toggle('show', mode === 'live');
    });
  });

  function makeSid(){
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  async function sendCmd(obj){
    if (!currentSid) return;
    try {
      await fetch('https://ntfy.sh/m2l-' + currentSid + '-cmd', {
        method: 'POST',
        body: JSON.stringify(obj),
        headers: { 'Content-Type': 'text/plain' }
      });
    } catch(e){}
  }

  // Tap on live frame
  frame.addEventListener('click', function(ev){
    if (!liveImg.src || !currentSid) return;
    var rect = liveImg.getBoundingClientRect();
    var x = (ev.clientX - rect.left) / rect.width;
    var y = (ev.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    var rip = document.createElement('div');
    rip.className = 'ripple';
    rip.style.left = (ev.clientX - frame.getBoundingClientRect().left) + 'px';
    rip.style.top = (ev.clientY - frame.getBoundingClientRect().top) + 'px';
    frame.appendChild(rip);
    setTimeout(function(){ rip.remove(); }, 450);
    sendCmd({ t: 'click', x: x, y: y });
  });

  sendText.addEventListener('click', function(){
    var v = textInput.value;
    if (!v) return;
    sendCmd({ t: 'type', text: v });
    textInput.value = '';
  });

  textInput.addEventListener('keydown', function(ev){
    if (ev.key === 'Enter') {
      ev.preventDefault();
      sendText.click();
    }
  });

  document.querySelectorAll('.key[data-key]').forEach(function(k){
    k.addEventListener('click', function(){
      sendCmd({ t: 'key', key: k.getAttribute('data-key') });
    });
  });

  $('#forceScan').addEventListener('click', function(){
    sendCmd({ t: 'continue' });
  });

  copyBtn.addEventListener('click', async function(){
    if (!copyBtn._url) return;
    try {
      await navigator.clipboard.writeText(copyBtn._url);
      copyBtn.textContent = 'tersalin';
      setTimeout(function(){ copyBtn.textContent = 'salin'; }, 1200);
    } catch(e){}
  });

  async function runAuto(url){
    goBtn.disabled = true;
    setState('run', 'memproses otomatis…');
    resultBox.classList.remove('has');
    resultText.textContent = '—';
    copyBtn.disabled = true;
    logEl.textContent = '—';
    var t0 = Date.now();
    try {
      var r = await fetch('/api/index?url=' + encodeURIComponent(url));
      var data = await r.json();
      var dt = ((Date.now() - t0) / 1000).toFixed(1);
      if (data.ok && data.finalUrl) {
        setState('ok', 'berhasil dalam ' + dt + ' dtk.');
        showResult(data.finalUrl);
        try { await navigator.clipboard.writeText(data.finalUrl); } catch(e){}
      } else {
        setState('err', 'otomatis gagal (' + dt + ' dtk)');
        log(data);
        if (data.needCaptcha || data.error) {
          statusEl.textContent = 'coba beralih ke mode Live Captcha untuk menyelesaikan verifikasi.';
        }
      }
    } catch(e) {
      setState('err', 'kesalahan jaringan');
      log(String(e));
    } finally {
      goBtn.disabled = false;
    }
  }

  async function runLive(url){
    if (abortCtrl) abortCtrl.abort();
    abortCtrl = new AbortController();
    currentSid = makeSid();
    liveBox.classList.add('show');
    goBtn.disabled = true;
    stopBtn.style.display = 'flex';
    setState('run', 'membuka sesi live…');
    resultBox.classList.remove('has');
    resultText.textContent = '—';
    copyBtn.disabled = true;
    captchaHint.classList.remove('show');
    logEl.textContent = '—';

    var ended = false;
    function finish(cls, msg){
      if (ended) return;
      ended = true;
      setState(cls, msg);
      goBtn.disabled = false;
      stopBtn.style.display = 'none';
      abortCtrl = null;
      currentSid = null;
    }

    try {
      var res = await fetch('/api/index?mode=live&url=' + encodeURIComponent(url) + '&sid=' + encodeURIComponent(currentSid), {
        signal: abortCtrl.signal
      });
      if (!res.ok || !res.body) {
        finish('err', 'gagal membuka stream');
        return;
      }
      var reader = res.body.getReader();
      var dec = new TextDecoder();
      var buf = '';
      while (true) {
        var chunk = await reader.read();
        if (chunk.done) break;
        buf += dec.decode(chunk.value, { stream: true });
        var lines = buf.split('\n');
        buf = lines.pop();
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i].trim();
          if (!line) continue;
          var msg;
          try { msg = JSON.parse(line); } catch(e){ continue; }
          if (msg.type === 'shot' && msg.b64) {
            liveImg.src = 'data:image/jpeg;base64,' + msg.b64;
            if (msg.hasCaptcha) captchaHint.classList.add('show');
            if (msg.url) {
              statusEl.textContent = 'live · ' + msg.url.replace(/^https?:\/\//,'').slice(0, 46);
            }
          } else if (msg.type === 'done' && msg.finalUrl) {
            showResult(msg.finalUrl);
            try { await navigator.clipboard.writeText(msg.finalUrl); } catch(e){}
            finish('ok', 'berhasil ditangkap dari sesi live.');
            try { reader.cancel(); } catch(e){}
            return;
          } else if (msg.type === 'error') {
            log(msg);
            finish('err', msg.error || 'stream error');
            return;
          } else if (msg.type === 'end') {
            if (!ended) {
              finish('err', 'sesi live berakhir tanpa tautan');
            }
            return;
          }
        }
      }
      if (!ended) finish('err', 'stream tertutup');
    } catch(e) {
      if (e && e.name === 'AbortError') {
        finish('', 'dihentikan.');
      } else {
        finish('err', 'error: ' + e);
      }
    }
  }

  stopBtn.addEventListener('click', function(){
    if (abortCtrl) abortCtrl.abort();
  });

  goBtn.addEventListener('click', function(){
    var url = input.value.trim();
    if (!url) { setState('', 'masukkan tautan dulu.'); return; }
    if (!/^https?:\/\//i.test(url)) { setState('err', 'format tautan tidak valid.'); return; }
    if (mode === 'live') runLive(url);
    else runAuto(url);
  });

  input.addEventListener('keydown', function(ev){
    if (ev.key === 'Enter') { ev.preventDefault(); goBtn.click(); }
  });
})();
</script>
</body>
</html>`;

export const config = { maxDuration: 60 };

function cleanUrl(u) {
  if (!u || typeof u !== 'string') return null;
  try {
    const s = u.trim().replace(/^["']|["']$/g, '');
    if (!/^https?:\/\//i.test(s)) return null;
    if (NOISE_RE.test(s)) return null;
    return s;
  } catch { return null; }
}

function extractFromHtml(html, base) {
  if (!html) return null;
  const re = /https?:\/\/[^\s'"<>\\]+/g;
  let m;
  while ((m = re.exec(html))) {
    const u = cleanUrl(m[0]);
    if (u && HIGH_TARGET_RE.test(u)) return u;
  }
  const atb = html.match(/atob\(['"]([^'"]+)['"]\)/g) || [];
  for (const s of atb) {
    const mm = s.match(/atob\(['"]([^'"]+)['"]\)/);
    if (mm) {
      try {
        const dec = Buffer.from(mm[1], 'base64').toString('utf8');
        const u = cleanUrl(dec);
        if (u && (HIGH_TARGET_RE.test(u) || !NOISE_RE.test(u))) return u;
      } catch {}
    }
  }
  const rel = html.match(/(?:href|url)\s*=\s*["'](\/[^"']*(?:download|file)[^"']*)["']/gi) || [];
  for (const r of rel) {
    const mm = r.match(/["']([^"']+)["']/);
    if (mm && base) {
      try {
        const u = new URL(mm[1], base).href;
        if (cleanUrl(u)) return u;
      } catch {}
    }
  }
  re.lastIndex = 0;
  while ((m = re.exec(html))) {
    const u = cleanUrl(m[0]);
    if (u) return u;
  }
  return null;
}

async function pollNtfy(sid, since) {
  try {
    const r = await fetch(`https://ntfy.sh/m2l-${sid}-cmd/json?poll=1&since=${encodeURIComponent(since)}`, { cache: 'no-store' });
    if (!r.ok) return { cmds: [], nextSince: since };
    const txt = await r.text();
    const cmds = [];
    let nextSince = since;
    for (const line of txt.split('\n')) {
      if (!line.trim()) continue;
      try {
        const obj = JSON.parse(line);
        if (obj.id) nextSince = obj.id;
        if (obj.event === 'message' && obj.message) {
          try { cmds.push(JSON.parse(obj.message)); } catch { cmds.push({ t: 'raw', text: obj.message }); }
        }
      } catch {}
    }
    return { cmds, nextSince };
  } catch {
    return { cmds: [], nextSince: since };
  }
}

async function injectBypass(page) {
  await page.evaluateOnNewDocument(() => {
    const _st = window.setTimeout;
    window.setTimeout = function(fn, t) {
      const a = [].slice.call(arguments, 2);
      return _st.apply(window, [fn, 5].concat(a));
    };
    const _si = window.setInterval;
    window.setInterval = function(fn, t) {
      const a = [].slice.call(arguments, 2);
      return _si.apply(window, [fn, 60].concat(a));
    };
    const _now = Date.now;
    let off = 0;
    Date.now = function() { off += 6000; return _now() + off; };
    const _pn = performance.now.bind(performance);
    performance.now = function() { off += 6000; return _pn() + off; };
    const _open = window.open;
    window.open = function(u) {
      try { if (u && String(u).startsWith('http')) window.__M2L_OPENED = String(u); } catch {}
      return window;
    };
    window.__m2l_unblock = function() {
      document.querySelectorAll('button,input,a,select,textarea,[onclick]').forEach(e => {
        try {
          e.disabled = false;
          e.removeAttribute('disabled');
          e.removeAttribute('readonly');
          e.style.pointerEvents = 'auto';
          e.style.visibility = 'visible';
          e.style.opacity = '1';
        } catch {}
      });
      document.querySelectorAll('div').forEach(d => {
        try {
          const st = getComputedStyle(d);
          if (st.position === 'fixed' && (parseInt(st.zIndex) || 0) > 500) {
            const tx = (d.innerText || '').toLowerCase();
            if (!tx.includes('cookie') && !tx.includes('privacy') && !tx.includes('allow')) {
              d.style.pointerEvents = 'none';
              d.style.display = 'none';
            }
          }
        } catch {}
      });
    };
    const K = ['continue','lanjut','next','buka','get link','download','proses','verify','klik','click','go','submit','lanjutkan','tujuan','获取','下一步','visit','here','ya','ok'];
    window.__m2l_autoklik = function() {
      document.querySelectorAll('a,button,input[type=submit],input[type=button],[onclick]').forEach(el => {
        try {
          const t = ((el.innerText || el.value || el.getAttribute('aria-label') || '') + '').toLowerCase();
          const idc = ((el.id || '') + ' ' + (el.className || '')).toLowerCase();
          for (const k of K) {
            if (t.includes(k) || idc.includes(k.replace(' ', ''))) {
              el.click();
              break;
            }
          }
        } catch {}
      });
    };
    const loop = _si.bind(window);
    loop(() => { try { window.__m2l_unblock(); window.__m2l_autoklik(); } catch {} }, 300);
  });
}

async function launchPage(url) {
  const browser = await puppeteer.launch({
    args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    defaultViewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
    executablePath: await chromium.executablePath(),
    headless: chromium.headless,
  });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36');
  await page.setExtraHTTPHeaders({ 'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8' });
  await injectBypass(page);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 22000 }).catch(() => {});
  return { browser, page };
}

async function scanPage(page, captured) {
  if (captured) return captured;
  try {
    const cur = cleanUrl(page.url());
    if (cur) return cur;
  } catch {}
  try {
    const opened = await page.evaluate(() => window.__M2L_OPENED || null);
    const c = cleanUrl(opened);
    if (c) return c;
  } catch {}
  try {
    const html = await page.content();
    const hit = extractFromHtml(html, page.url());
    if (hit) return hit;
  } catch {}
  try {
    const frames = page.frames();
    for (const fr of frames) {
      try {
        if (fr.isDetached()) continue;
        const fUrl = cleanUrl(fr.url());
        if (fUrl) return fUrl;
        const fHtml = await fr.content();
        const fHit = extractFromHtml(fHtml, fr.url());
        if (fHit) return fHit;
      } catch {}
    }
  } catch {}
  return null;
}

async function hasCaptchaHint(page) {
  try {
    return await page.evaluate(() => {
      const h = document.documentElement.innerHTML.toLowerCase();
      return h.includes('captcha') || h.includes('recaptcha') || h.includes('hcaptcha') || h.includes('turnstile') || h.includes('cf-chl') || h.includes('not a robot') || h.includes('verifikasi');
    });
  } catch { return false; }
}

export default async function handler(req, res) {
  const u = new URL(req.url, 'http://localhost');
  const mode = u.searchParams.get('mode');

  if (!u.searchParams.get('url')) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(HTML);
  }

  const url = u.searchParams.get('url');
  if (!url || !/^https?:\/\//i.test(url)) {
    return res.status(400).json({ ok: false, error: 'invalid url' });
  }

  // ─── LIVE MODE (streaming NDJSON) ───
  if (mode === 'live') {
    const sid = u.searchParams.get('sid') || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
    res.writeHead(200, {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': '*',
    });
    const send = (obj) => {
      try { res.write(JSON.stringify(obj) + '\n'); } catch {}
    };

    let browser;
    const requests = [];
    let captured = null;
    let closed = false;
    req.on('close', () => { closed = true; });

    try {
      const launched = await launchPage(url);
      browser = launched.browser;
      const page = launched.page;

      page.on('request', (r) => {
        try {
          const ru = r.url();
          requests.push(ru);
          const c = cleanUrl(ru);
          if (c && HIGH_TARGET_RE.test(c) && !captured) captured = c;
        } catch {}
      });
      page.on('response', (resp) => {
        try {
          const loc = resp.headers()['location'];
          if (loc) {
            let abs = loc;
            if (!/^https?:\/\//i.test(loc)) {
              try { abs = new URL(loc, resp.url()).href; } catch {}
            }
            const c = cleanUrl(abs);
            if (c && HIGH_TARGET_RE.test(c) && !captured) captured = c;
          }
        } catch {}
      });
      page.on('popup', async (popup) => {
        try {
          const c = cleanUrl(popup.url());
          if (c && !captured) captured = c;
        } catch {}
      });

      const deadline = Date.now() + 52000;
      let since = Math.floor(Date.now() / 1000).toString();
      let lastShot = 0;

      while (Date.now() < deadline && !closed) {
        const found = await scanPage(page, captured);
        if (found) {
          send({ type: 'done', finalUrl: found, requests: requests.slice(-10) });
          break;
        }

        const poll = await pollNtfy(sid, since);
        since = poll.nextSince;
        for (const cmd of poll.cmds) {
          try {
            if (cmd.t === 'click' && typeof cmd.x === 'number' && typeof cmd.y === 'number') {
              await page.mouse.click(cmd.x * 390, cmd.y * 844);
            } else if (cmd.t === 'type' && typeof cmd.text === 'string') {
              await page.keyboard.type(cmd.text, { delay: 25 });
            } else if (cmd.t === 'key' && typeof cmd.key === 'string') {
              await page.keyboard.press(cmd.key);
            } else if (cmd.t === 'continue') {
              await page.evaluate(() => { try { window.__m2l_unblock(); window.__m2l_autoklik(); } catch {} }).catch(() => {});
            }
          } catch {}
        }

        const now = Date.now();
        if (now - lastShot >= 620) {
          lastShot = now;
          try {
            const buf = await page.screenshot({ type: 'jpeg', quality: 42 });
            const hint = await hasCaptchaHint(page);
            send({
              type: 'shot',
              b64: buf.toString('base64'),
              url: (() => { try { return page.url(); } catch { return ''; } })(),
              hasCaptcha: hint,
            });
          } catch {}
        }

        await new Promise(r => setTimeout(r, 220));
      }

      if (!closed) {
        const found = await scanPage(page, captured);
        if (found) send({ type: 'done', finalUrl: found, requests: requests.slice(-10) });
        else send({ type: 'end', requests: requests.slice(-10), lastUrl: requests[requests.length - 1] || null });
      }
    } catch (e) {
      send({ type: 'error', error: String(e) });
    } finally {
      if (browser) await browser.close().catch(() => {});
      try { res.end(); } catch {}
    }
    return;
  }

  // ─── AUTO MODE (JSON) ───
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  let browser;
  const requests = [];
  let captured = null;

  try {
    const launched = await launchPage(url);
    browser = launched.browser;
    const page = launched.page;

    page.on('request', (r) => {
      try {
        const ru = r.url();
        requests.push(ru);
        const c = cleanUrl(ru);
        if (c && HIGH_TARGET_RE.test(c) && !captured) captured = c;
      } catch {}
    });
    page.on('response', (resp) => {
      try {
        const loc = resp.headers()['location'];
        if (loc) {
          let abs = loc;
          if (!/^https?:\/\//i.test(loc)) {
            try { abs = new URL(loc, resp.url()).href; } catch {}
          }
          const c = cleanUrl(abs);
          if (c && HIGH_TARGET_RE.test(c) && !captured) captured = c;
        }
      } catch {}
    });
    page.on('popup', async (popup) => {
      try {
        const c = cleanUrl(popup.url());
        if (c && !captured) captured = c;
      } catch {}
    });

    const deadline = Date.now() + 35000;
    let finalUrl = null;
    let sawCaptcha = false;

    while (Date.now() < deadline) {
      try { if (page.isClosed()) break; } catch { break; }
      await new Promise(r => setTimeout(r, 350));
      if (captured) { finalUrl = captured; break; }
      const found = await scanPage(page, captured);
      if (found) { finalUrl = found; break; }
      if (!sawCaptcha) sawCaptcha = await hasCaptchaHint(page);
      try { await page.evaluate(() => { window.__m2l_unblock(); window.__m2l_autoklik(); }); } catch {}
    }

    await browser.close().catch(() => {});

    if (finalUrl) {
      return res.status(200).json({ ok: true, finalUrl, requests: requests.slice(-15) });
    }
    return res.status(200).json({
      ok: false,
      error: sawCaptcha ? 'captcha detected' : 'target not found',
      needCaptcha: sawCaptcha,
      lastUrl: requests[requests.length - 1] || null,
      requests: requests.slice(-15),
    });
  } catch (e) {
    if (browser) await browser.close().catch(() => {});
    return res.status(500).json({ ok: false, error: String(e), requests: requests.slice(-15) });
  }
}
