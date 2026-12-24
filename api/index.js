import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';

const NOISE_RE = /(google|gstatic|googleapis|googleusercontent|googletagmanager|googlesyndication|doubleclick|facebook\.com|fbcdn|instagram|tiktok|youtube|cloudflare|jsdelivr|jquery|bootstrap|fontawesome|w3\.org|schema\.org|whatsapp|telegram|twitter\.com|x\.com|cdn\.|cloudfront|amazonaws)/i;
const FILE_HOST_RE = /(safefileku\.com|mediafire\.com|drive\.google\.com|mega\.nz|dropbox\.com|pixeldrain\.com|gofile\.io|zippyshare\.com|sfile\.co|workupload|mega\.co\.nz|drive\.googleusercontent|devuploads\.com)/i;

const HTML = String.raw`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Universal Bypass · Atelier</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root{
    --bg:#0b0a08; --panel:#12100c; --ink:#f3ede0; --muted:#948b79;
    --line:rgba(243,237,224,.12); --line2:rgba(243,237,224,.22);
    --copper:#e26d3d; --brass:#d2a96b; --ok:#3eb87d; --err:#e0564b;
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
    color:var(--ink); font-family:var(--sans); font-size:14.5px; line-height:1.5;
    -webkit-font-smoothing:antialiased; padding:22px 14px 64px;
    display:flex; justify-content:center;
  }
  body::before{
    content:"";position:fixed;inset:0;pointer-events:none;opacity:.035;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .wrap{width:100%;max-width:470px;position:relative;z-index:1}
  .topNotice{
    position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:98;
    background:linear-gradient(180deg,#2a1c12,#1a1209);
    border:1px solid rgba(226,109,61,.55);
    color:#f3c3ad;
    font-family:var(--mono);font-size:11px;letter-spacing:.08em;
    padding:10px 14px;border-radius:10px;
    display:flex;align-items:center;gap:10px;
    box-shadow:0 12px 40px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.06);
    animation:slideDown .55s cubic-bezier(.22,.8,.36,1) both;
    max-width:calc(100vw - 32px);
  }
  @keyframes slideDown{from{opacity:0;transform:translate(-50%,-24px)}to{opacity:1;transform:translate(-50%,0)}}
  .topNotice span{flex:1;line-height:1.35}
  .topNotice button{
    background:transparent;border:0;color:#f3c3ad;font-size:18px;cursor:pointer;
    padding:0 4px;line-height:1;font-weight:600;
  }
  .topNotice button:hover{color:#fff}
  .topNotice.hide{display:none}
  .top{display:flex;justify-content:space-between;align-items:center;padding:10px 0 16px;border-bottom:1px solid var(--line)}
  .brand{display:flex;align-items:center;gap:10px}
  .mark{width:28px;height:28px;border:1px solid var(--line2);border-radius:6px;display:grid;place-items:center;background:linear-gradient(145deg,#1b1710,#0e0c09);font-family:var(--mono);font-size:11px;color:var(--brass);font-weight:600}
  .brand h1{margin:0;font-family:var(--serif);font-weight:400;font-size:21px;letter-spacing:.01em}
  .brand h1 span{color:var(--copper);font-style:italic}
  .pill{display:inline-flex;align-items:center;gap:7px;font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);border:1px solid var(--line);border-radius:99px;padding:5px 10px;background:rgba(18,16,12,.7)}
  .dot{width:6px;height:6px;border-radius:50%;background:var(--muted)}
  .dot.run{background:var(--copper);box-shadow:0 0 10px var(--copper);animation:pulse 1.1s infinite}
  .dot.ok{background:var(--ok);box-shadow:0 0 8px rgba(62,184,125,.6)}
  .dot.err{background:var(--err)}
  @keyframes pulse{50%{opacity:.3}}
  .viewPane{transition:opacity .3s ease, transform .3s ease}
  .viewPane.enter{animation:viewIn .42s cubic-bezier(.22,.8,.36,1) both}
  @keyframes viewIn{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}
  .card{margin-top:18px;background:linear-gradient(180deg,rgba(24,21,16,.9),rgba(15,13,10,.92));border:1px solid var(--line);border-radius:14px;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.04)}
  .label{font-family:var(--mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}
  input[type=url], input[type=text]{width:100%;padding:13px 14px;background:#0a0907;border:1px solid var(--line2);border-radius:9px;font:inherit;font-size:13.5px;color:var(--ink);outline:none;transition:border-color .18s, box-shadow .18s}
  input::placeholder{color:#5e574a}
  input:focus{border-color:var(--copper);box-shadow:0 0 0 3px rgba(226,109,61,.14)}
  .modes{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;background:#090806;border:1px solid var(--line);border-radius:10px;padding:4px}
  .mode{border:0;background:transparent;color:var(--muted);font-family:var(--mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;padding:9px 8px;border-radius:7px;cursor:pointer;transition:all .18s}
  .mode.active{background:linear-gradient(180deg,#211b13,#15110c);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line2)}
  .actions{display:flex;gap:8px;margin-top:12px}
  .btn{flex:1;padding:13px 14px;border:0;border-radius:9px;cursor:pointer;font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;display:flex;justify-content:center;align-items:center;gap:8px;transition:transform .06s, filter .15s, opacity .15s}
  .btn:active{transform:translateY(1px)}
  .btn:disabled{opacity:.45;cursor:default;transform:none}
  .btn-primary{background:linear-gradient(180deg,#e97a4a,#c95627);color:#180a04;box-shadow:0 8px 22px rgba(226,109,61,.22), inset 0 1px 0 rgba(255,255,255,.25)}
  .btn-primary:hover{filter:brightness(1.06)}
  .btn-ghost{flex:0 0 auto;padding:13px 14px;background:transparent;color:var(--muted);border:1px solid var(--line2)}
  .btn-ghost:hover{color:var(--ink);border-color:var(--ink)}
  .btn.quotaout{opacity:.4 !important;cursor:not-allowed !important}
  .switchBtn{width:100%;margin-top:14px;padding:12px;background:transparent;border:1px dashed var(--line2);border-radius:9px;color:var(--brass);font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;transition:all .15s}
  .switchBtn:hover{border-color:var(--copper);color:var(--copper)}
  .statusRow{margin-top:14px;padding:11px 12px;border-radius:9px;background:#0a0907;border:1px solid var(--line);display:flex;align-items:center;gap:9px;font-family:var(--mono);font-size:11.5px;color:var(--muted)}
  .cdRow{margin-top:10px;padding:9px 11px;border-radius:9px;background:#0a0907;border:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;font-family:var(--mono);font-size:10.5px;color:var(--muted)}
  .cdRow .cdLabel{letter-spacing:.14em;text-transform:uppercase}
  .cdBadge{color:var(--brass);font-weight:500;letter-spacing:.06em}
  .cdBadge.low{color:var(--err)}
  .cdBadge.cooldown{color:var(--err);animation:pulse 1.1s infinite}
  .resultBox{margin-top:10px;padding:12px;border-radius:9px;background:#0a0907;border:1px solid var(--line);border-left:2px solid var(--muted);font-family:var(--mono);font-size:12px;color:var(--muted);word-break:break-all;display:flex;justify-content:space-between;gap:10px;align-items:flex-start;min-height:46px;transition:all .2s}
  .resultBox.has{border-left-color:var(--ok);color:var(--ink);background:rgba(62,184,125,.05)}
  .resultBox a{color:var(--ink);text-decoration:underline;text-underline-offset:2px}
  .resultBox a:hover{color:var(--copper)}
  .copyBtn{flex:0 0 auto;background:transparent;border:1px solid var(--line2);color:var(--muted);font-family:var(--mono);font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;padding:5px 8px;border-radius:6px;cursor:pointer;transition:all .15s}
  .copyBtn:hover{color:var(--ink);border-color:var(--ink)}
  .copyBtn:disabled{opacity:.35;cursor:default}
  .liveBox{margin-top:14px;display:none;flex-direction:column;gap:10px}
  .liveBox.show{display:flex;animation:viewIn .35s ease both}
  .frame{position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--line2);background:#000;box-shadow:0 18px 50px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,255,255,.04);aspect-ratio:390/844;max-height:68vh;margin:0 auto;width:100%;max-width:320px;cursor:crosshair}
  .frame img{width:100%;height:100%;object-fit:fill;display:block;user-select:none;-webkit-user-drag:none}
  .frame::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.04),transparent 20%,transparent 80%,rgba(0,0,0,.25))}
  .ripple{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:2px solid var(--copper);background:rgba(226,109,61,.25);pointer-events:none;animation:rip .45s ease-out forwards}
  @keyframes rip{to{transform:scale(2.2);opacity:0}}
  .captchaHint{display:none;padding:10px 11px;border-radius:8px;background:rgba(226,109,61,.12);border:1px solid rgba(226,109,61,.4);color:#f3c3ad;font-family:var(--mono);font-size:10.5px;line-height:1.5}
  .captchaHint.show{display:block}
  .liveControls{display:flex;gap:8px}
  .liveControls input{flex:1;padding:10px 12px;font-size:13px}
  .keys{display:flex;gap:6px;margin-top:2px}
  .key{flex:1;padding:8px 6px;background:#0a0907;border:1px solid var(--line);color:var(--muted);border-radius:7px;font-family:var(--mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
  .key:hover{color:var(--ink);border-color:var(--line2)}
  details{margin-top:14px;border-top:1px solid var(--line);padding-top:10px}
  summary{cursor:pointer;font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);list-style:none;user-select:none}
  summary::-webkit-details-marker{display:none}
  summary::before{content:"› ";display:inline-block;transition:transform .15s}
  details[open] summary::before{content:"⌄ "}
  pre{margin:9px 0 0;padding:10px;background:#080705;border:1px solid var(--line);border-radius:8px;font-family:var(--mono);font-size:10.5px;line-height:1.5;color:var(--muted);white-space:pre-wrap;word-break:break-word;max-height:190px;overflow:auto}
  .ttCard{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:10px;background:#0a0907}
  .ttCard h3{margin:0 0 8px;font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  .ttAuthor{display:flex;align-items:center;gap:10px}
  .ttAvatar{width:44px;height:44px;border-radius:50%;object-fit:cover;border:1px solid var(--line2);background:#181510}
  .ttName{font-size:13px;font-weight:600}
  .ttSub{font-family:var(--mono);font-size:10px;color:var(--muted);word-break:break-word}
  .ttRow{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
  .dlBtn{padding:9px 12px;border-radius:8px;background:var(--ink);color:#0b0a08;font-family:var(--mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;font-weight:600;display:inline-flex;align-items:center;gap:6px;border:0;cursor:pointer}
  .dlBtn:hover{background:#fff}
  .dlBtn.alt{background:transparent;color:var(--ink);border:1px solid var(--line2)}
  .dlBtn.alt:hover{border-color:var(--ink);background:transparent}
  .ttCover{width:100%;max-height:190px;object-fit:cover;border-radius:8px;border:1px solid var(--line);margin-top:8px;display:block;background:#000}
  .ttSlides{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}
  .ttSlide{border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#000}
  .ttSlide img{width:100%;display:block;aspect-ratio:9/16;object-fit:cover;background:#111}
  .ttSlide .btns{padding:6px;display:flex;flex-direction:column;gap:6px}
  .ttSlide .dlBtn{width:100%;justify-content:center;padding:7px 8px;font-size:9.5px}
  .note{margin-top:26px;padding:20px 4px 0;border-top:1px solid var(--line)}
  .note .kicker{font-family:var(--mono);font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:var(--copper);margin-bottom:6px}
  .note h2{margin:0 0 10px;font-family:var(--serif);font-weight:400;font-size:25px;line-height:1.15;color:var(--ink)}
  .note h2 em{color:var(--brass)}
  .note p{margin:0 0 12px;color:#c9c0b0;font-size:13.5px;line-height:1.6}
  .note ol{margin:0 0 14px;padding-left:18px;color:#c9c0b0;font-size:13.5px;line-height:1.6}
  .note ol li{margin-bottom:6px}
  .note ol strong{color:var(--ink);font-weight:600}
  .specs{margin-top:14px;display:grid;grid-template-columns:auto 1fr;gap:8px 16px;padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:rgba(18,16,12,.6);font-family:var(--mono);font-size:10.5px}
  .specs dt{color:var(--muted);text-transform:uppercase;letter-spacing:.1em}
  .specs dd{margin:0;color:var(--ink)}
  footer{margin-top:26px;padding-top:12px;border-top:1px solid var(--line);display:flex;justify-content:space-between;font-family:var(--mono);font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  .modal{position:fixed;inset:0;background:rgba(5,4,3,.78);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;z-index:99;padding:20px}
  .modal.show{display:flex}
  .modalCard{width:100%;max-width:300px;background:linear-gradient(180deg,#181510,#0f0d0a);border:1px solid var(--line2);border-radius:14px;padding:22px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.6)}
  .modalTitle{font-family:var(--serif);font-size:21px;color:var(--ink);margin-bottom:12px}
  .modalSpin{width:34px;height:34px;border-radius:50%;border:2px solid var(--line2);border-top-color:var(--copper);margin:0 auto 12px;animation:spin 1s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  .modalSub{font-family:var(--mono);font-size:11px;color:var(--muted);line-height:1.5}
</style>
</head>
<body>

<div class="topNotice" id="topNotice">
  <span>⚠ kalau ada error lapor admin ok!</span>
  <button type="button" id="closeNotice" aria-label="tutup">×</button>
</div>

<div class="wrap">
  <div class="top">
    <div class="brand">
      <div class="mark">BYP</div>
      <h1>Universal <span>Bypass</span></h1>
    </div>
    <div class="pill"><span id="dot" class="dot"></span><span id="state">idle</span></div>
  </div>

  <div id="viewBypass" class="viewPane">
    <div class="card">
      <div class="label"><span>Shortlink</span><span>universal resolver</span></div>
      <input id="url" type="url" placeholder="tempel shortlink apa saja di sini…" autocomplete="off" spellcheck="false">

      <div class="modes">
        <button type="button" class="mode active" data-mode="auto">Otomatis</button>
        <button type="button" class="mode" data-mode="live">Live Captcha</button>
      </div>

      <div class="actions">
        <button type="button" id="go" class="btn btn-primary"><span id="goLabel">Bypass Sekarang</span><span>→</span></button>
        <button type="button" id="stopBtn" class="btn btn-ghost" style="display:none">Stop</button>
      </div>

      <div class="statusRow"><span id="dot2" class="dot"></span><span id="status">siap. tempel shortlink lalu jalankan.</span></div>

      <div class="cdRow">
        <span class="cdLabel">Kuota · gagal tidak dihitung</span>
        <span id="cdBadge" class="cdBadge">5/5 tersisa</span>
      </div>

      <div class="resultBox" id="resultBox">
        <span id="resultText">—</span>
        <button type="button" class="copyBtn" id="copyBtn" disabled>salin</button>
      </div>

      <div class="liveBox" id="liveBox">
        <div class="captchaHint" id="captchaHint">
          <b id="captchaHintTitle">Verifikasi Cloudflare / Captcha terdeteksi.</b><br>
          <span id="captchaHintText">Centang kotak verifikasi di layar bawah. Verifikasi ini langsung dipakai untuk melewati shortlink di sesi yang sama.</span>
        </div>
        <div class="frame" id="frame">
          <img id="liveImg" alt="live viewport">
        </div>
        <div class="liveControls">
          <input id="textInput" type="text" placeholder="ketik captcha / isi form di sini…" autocomplete="off">
          <button type="button" id="sendText" class="btn btn-primary" style="flex:0 0 auto;padding:10px 14px">Kirim</button>
        </div>
        <div class="keys">
          <button type="button" class="key" data-key="Backspace">⌫ hapus</button>
          <button type="button" class="key" data-key="Enter">↵ enter</button>
          <button type="button" class="key" id="forceScan">paksa klik & scan</button>
        </div>
      </div>

      <details>
        <summary>log teknis</summary>
        <pre id="log">—</pre>
      </details>

      <button type="button" id="openTiktok" class="switchBtn">Download Video TikTok →</button>
    </div>
  </div>

  <div id="viewTiktok" class="viewPane" style="display:none">
    <div class="card">
      <div class="label"><span>TikTok Downloader</span><span>no watermark · audio · VT</span></div>
      <input id="ttUrl" type="url" placeholder="tempel tautan tiktok di sini…" autocomplete="off" spellcheck="false">
      <div class="actions">
        <button type="button" id="ttGo" class="btn btn-primary"><span>Ambil Media</span><span>→</span></button>
      </div>
      <div class="statusRow"><span id="ttDot" class="dot"></span><span id="ttStatus">siap. tempel tautan tiktok.</span></div>
      <div id="ttResult"></div>
      <details>
        <summary>log teknis</summary>
        <pre id="ttLog">—</pre>
      </details>
      <button type="button" id="backBypass" class="switchBtn">← Kembali ke Bypass</button>
    </div>
  </div>

  <section class="note">
    <div class="kicker">Tentang Web Ini</div>
    <h2>Buka shortlink apa saja,<br><em>termasuk yang pakai captcha.</em></h2>
    <p>
      Alat ini membuka tautan di peramban headless yang berjalan di server. Ia membaca
      rantai redirect, memindai halaman, memecahkan redirect berbasis JavaScript, dan
      mengambil URL tujuan aslinya — mendukung verifikasi Cloudflare secara manual lewat
      layar langsung.
    </p>
    <ol>
      <li><strong>Tempel shortlink apa saja</strong> — Move2link, SFL, Ouo, Linkvertise, bit.ly, s.fl, dst. Selama halaman tidak meminta login berlapis, alat akan menelusuri redirect-nya.</li>
      <li><strong>Pilih mode.</strong> Otomatis untuk jalan cepat. Live Captcha untuk shortlink dengan Cloudflare / Turnstile / captcha manual.</li>
      <li><strong>Verifikasi Cloudflare</strong> muncul dalam modal lebih dulu; jika halaman benar-benar meminta verifikasi, layar target dibuka dan kamu bisa tap centang / gambar captcha langsung.</li>
      <li><strong>Link tujuan</strong> ditampilkan dan otomatis disalin. Kuota hanya berkurang jika berhasil.</li>
    </ol>
    <p>
      Ada juga <strong>modul TikTok</strong> di tombol bawah: unduh video tanpa watermark,
      audio/lagu, foto profil, slide foto VT, dan live photo di VT — tanpa batas kuota.
    </p>
    <dl class="specs">
      <dt>runtime</dt><dd>Node 24 · Vercel Serverless</dd>
      <dt>mesin</dt><dd>Chromium headless + live stream</dd>
      <dt>kanal kontrol</dt><dd>ntfy relay (tanpa akun)</dd>
      <dt>privasi</dt><dd>tanpa database · tanpa tracker</dd>
      <dt>kuota bypass</dt><dd>5 sukses / 60 menit</dd>
    </dl>
  </section>

  <footer>
    <span>universal.bypass / atelier</span>
    <span>v7.0 · final</span>
  </footer>
</div>

<div class="modal" id="verifyModal">
  <div class="modalCard">
    <div class="modalTitle" id="verifyTitle">Verifikasi Cloudflare</div>
    <div class="modalSpin"></div>
    <div class="modalSub" id="verifySub">Mohon tunggu, memeriksa halaman tujuan…</div>
  </div>
</div>

<script>
(function(){
  var $ = function(s){ return document.querySelector(s); };
  var input = $('#url'), goBtn = $('#go'), goLabel = $('#goLabel'), stopBtn = $('#stopBtn');
  var statusEl = $('#status'), dot = $('#dot'), dot2 = $('#dot2'), stateEl = $('#state');
  var resultBox = $('#resultBox'), resultText = $('#resultText'), copyBtn = $('#copyBtn');
  var logEl = $('#log'), liveBox = $('#liveBox'), liveImg = $('#liveImg'), frame = $('#frame');
  var captchaHint = $('#captchaHint'), captchaHintTitle = $('#captchaHintTitle'), captchaHintText = $('#captchaHintText');
  var textInput = $('#textInput'), sendText = $('#sendText');
  var mode = 'auto';
  var abortCtrl = null;
  var currentSid = null;
  var verifyModal = $('#verifyModal'), verifyTitle = $('#verifyTitle'), verifySub = $('#verifySub');
  var verifying = false;
  var sessionGuard = null;

  // top notice dismiss
  var topNotice = $('#topNotice');
  var closeNotice = $('#closeNotice');
  if (closeNotice) {
    closeNotice.addEventListener('click', function(){ topNotice.classList.add('hide'); });
  }

  function showVerify(t, s){ verifyTitle.textContent = t; verifySub.textContent = s; verifyModal.classList.add('show'); verifying = true; }
  function hideVerify(){ verifyModal.classList.remove('show'); verifying = false; }

  // ─── Cooldown 5 sukses / 60 menit ───
  var CD_MAX = 5, CD_WINDOW = 60 * 60 * 1000, CD_KEY = 'lewat_cd_v2';
  function cdLoad(){
    try {
      var raw = localStorage.getItem(CD_KEY); if (!raw) return [];
      var arr = JSON.parse(raw); if (!Array.isArray(arr)) return [];
      var now = Date.now(); return arr.filter(function(t){ return now - t < CD_WINDOW; });
    } catch(e){ return []; }
  }
  function cdSave(arr){ try { localStorage.setItem(CD_KEY, JSON.stringify(arr)); } catch(e){} }
  function cdCheck(){
    var arr = cdLoad(); var now = Date.now();
    if (arr.length < CD_MAX) return { allowed: true, remaining: CD_MAX - arr.length, waitMs: 0 };
    var oldest = Math.min.apply(null, arr);
    return { allowed: false, remaining: 0, waitMs: Math.max(0, CD_WINDOW - (now - oldest)) };
  }
  function cdRecord(){ var arr = cdLoad(); arr.push(Date.now()); cdSave(arr); }
  function cdFmt(ms){ var s = Math.ceil(ms/1000); var m = Math.floor(s/60); var r = s%60; return m>0?(m+'m '+r+'s'):(r+'s'); }
  function cdRender(){
    var c = cdCheck(); var el = $('#cdBadge'); if (!el) return c;
    if (c.allowed) {
      el.className = 'cdBadge' + (c.remaining === 1 ? ' low' : '');
      el.textContent = c.remaining + '/' + CD_MAX + ' tersisa';
      goBtn.classList.remove('quotaout');
    } else {
      el.className = 'cdBadge cooldown';
      el.textContent = 'cooldown ' + cdFmt(c.waitMs);
      goBtn.classList.add('quotaout');
    }
    return c;
  }
  var cdTick = null;
  function cdStartTicker(){
    if (cdTick) return;
    cdTick = setInterval(function(){ var c = cdRender(); if (c.allowed) { clearInterval(cdTick); cdTick = null; } }, 1000);
  }

  function setState(cls, text){
    dot.className = 'dot' + (cls ? ' ' + cls : '');
    dot2.className = 'dot' + (cls ? ' ' + cls : '');
    stateEl.textContent = cls === 'run' ? 'running' : cls === 'ok' ? 'selesai' : cls === 'err' ? 'gagal' : 'idle';
    statusEl.textContent = text;
  }
  function log(obj){ logEl.textContent = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2); }
  function showResult(u){
    resultBox.classList.add('has'); resultText.textContent = '';
    var a = document.createElement('a');
    a.href = u; a.textContent = u; a.target = '_blank'; a.rel = 'noopener';
    resultText.appendChild(a);
    copyBtn.disabled = false; copyBtn._url = u;
  }

  function activateMode(m){
    mode = m;
    document.querySelectorAll('.mode').forEach(function(x){ x.classList.toggle('active', x.getAttribute('data-mode') === m); });
    goLabel.textContent = m === 'live' ? 'Mulai Live Captcha' : 'Bypass Sekarang';
    liveBox.classList.toggle('show', m === 'live');
  }
  document.querySelectorAll('.mode').forEach(function(b){
    b.addEventListener('click', function(){ if (abortCtrl || verifying) return; activateMode(b.getAttribute('data-mode')); });
  });

  function switchView(showId, hideId){
    var showEl = document.getElementById(showId), hideEl = document.getElementById(hideId);
    if (hideEl) hideEl.style.display = 'none';
    if (showEl) { showEl.style.display = 'block'; showEl.classList.remove('enter'); void showEl.offsetWidth; showEl.classList.add('enter'); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  $('#openTiktok').addEventListener('click', function(){ switchView('viewTiktok', 'viewBypass'); });
  $('#backBypass').addEventListener('click', function(){ switchView('viewBypass', 'viewTiktok'); });

  function makeSid(){ return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9); }
  async function sendCmd(obj){
    if (!currentSid) return;
    try {
      await fetch('https://ntfy.sh/lewat-' + currentSid + '-cmd', {
        method: 'POST', body: JSON.stringify(obj), headers: { 'Content-Type': 'text/plain' }
      });
    } catch(e){}
  }

  frame.addEventListener('click', function(ev){
    if (!liveImg.src || !currentSid) return;
    var rect = liveImg.getBoundingClientRect();
    var x = (ev.clientX - rect.left) / rect.width;
    var y = (ev.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    var frect = frame.getBoundingClientRect();
    var rip = document.createElement('div');
    rip.className = 'ripple';
    rip.style.left = (ev.clientX - frect.left) + 'px';
    rip.style.top = (ev.clientY - frect.top) + 'px';
    frame.appendChild(rip);
    setTimeout(function(){ rip.remove(); }, 450);
    sendCmd({ t: 'click', x: x, y: y });
  });

  sendText.addEventListener('click', function(){ var v = textInput.value; if (!v) return; sendCmd({ t: 'type', text: v }); textInput.value = ''; });
  textInput.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') { ev.preventDefault(); sendText.click(); } });
  document.querySelectorAll('.key[data-key]').forEach(function(k){
    k.addEventListener('click', function(){ sendCmd({ t: 'key', key: k.getAttribute('data-key') }); });
  });
  $('#forceScan').addEventListener('click', function(){ sendCmd({ t: 'continue' }); });

  copyBtn.addEventListener('click', async function(){
    if (!copyBtn._url) return;
    try { await navigator.clipboard.writeText(copyBtn._url); copyBtn.textContent = 'tersalin'; setTimeout(function(){ copyBtn.textContent = 'salin'; }, 1200); } catch(e){}
  });

  function ensureSessionGuard(ms){
    if (sessionGuard) clearTimeout(sessionGuard);
    sessionGuard = setTimeout(function(){
      if (verifying || abortCtrl) {
        hideVerify();
        if (abortCtrl) abortCtrl.abort();
        setState('err', 'sesi timeout · kuota utuh');
        goBtn.disabled = false; stopBtn.style.display = 'none';
      }
    }, ms);
  }
  function clearSessionGuard(){ if (sessionGuard) { clearTimeout(sessionGuard); sessionGuard = null; } }

  async function runAuto(url){
    goBtn.disabled = true;
    showVerify('Verifikasi Cloudflare', 'Mohon tunggu, memeriksa halaman tujuan…');
    setState('run', 'memeriksa shortlink…');
    resultBox.classList.remove('has'); resultText.textContent = '—';
    copyBtn.disabled = true; logEl.textContent = '—';
    ensureSessionGuard(65000);
    var t0 = Date.now();
    try {
      var r = await fetch('/api/index?url=' + encodeURIComponent(url));
      var raw = await r.text();
      var data;
      try { data = JSON.parse(raw); } catch(e){
        hideVerify(); clearSessionGuard();
        setState('err', 'respon server tidak valid (' + r.status + ') · kuota utuh');
        log(raw.slice(0, 300)); goBtn.disabled = false; return;
      }
      if (r.status === 429) {
        hideVerify(); clearSessionGuard();
        setState('err', 'server cooldown ' + (data.waitText || '') + ' · kuota utuh');
        log(data); goBtn.disabled = false; return;
      }
      var dt = ((Date.now() - t0) / 1000).toFixed(1);
      if (data.ok && data.finalUrl) {
        hideVerify(); clearSessionGuard();
        cdRecord(); cdRender(); cdStartTicker();
        setState('ok', 'berhasil dalam ' + dt + ' dtk.');
        showResult(data.finalUrl);
        try { await navigator.clipboard.writeText(data.finalUrl); } catch(e){}
        goBtn.disabled = false;
      } else if (data.needCaptcha || data.isCloudflare) {
        hideVerify(); clearSessionGuard();
        activateMode('live');
        captchaHint.classList.add('show');
        if (data.isCloudflare) {
          captchaHintTitle.textContent = 'Verifikasi Cloudflare terdeteksi.';
          captchaHintText.textContent = 'Selesaikan centang Cloudflare di layar bawah. Setelah lolos, sesi ini langsung melanjutkan shortlink dan mengambil tautan tujuan.';
        } else {
          captchaHintTitle.textContent = 'Captcha terdeteksi di shortlink.';
          captchaHintText.textContent = 'Selesaikan verifikasi di layar bawah. Sesi ini langsung melanjutkan ke tautan tujuan.';
        }
        statusEl.textContent = 'menyambungkan sesi verifikasi…';
        showVerify('Verifikasi Cloudflare', 'Membuka sesi live agar verifikasi dipakai melewati shortlink…');
        setTimeout(function(){ runLive(url, true); }, 250);
      } else {
        hideVerify(); clearSessionGuard();
        setState('err', 'otomatis gagal (' + dt + ' dtk) · kuota utuh');
        log(data); goBtn.disabled = false;
      }
    } catch(e) {
      hideVerify(); clearSessionGuard();
      setState('err', 'kesalahan jaringan · kuota utuh');
      log(String(e)); goBtn.disabled = false;
    }
  }

  async function runLive(url, fromAuto){
    if (abortCtrl) abortCtrl.abort();
    abortCtrl = new AbortController();
    currentSid = makeSid();
    liveBox.classList.add('show');
    goBtn.disabled = true; stopBtn.style.display = 'flex';
    if (!verifyModal.classList.contains('show')) showVerify('Verifikasi Cloudflare', 'Mohon tunggu, membuka layar verifikasi…');
    setState('run', 'membuka sesi verifikasi…');
    resultBox.classList.remove('has'); resultText.textContent = '—';
    copyBtn.disabled = true; logEl.textContent = '—';
    ensureSessionGuard(68000);

    var ended = false;
    function finish(cls, msg, okFlag){
      if (ended) return; ended = true;
      hideVerify(); clearSessionGuard();
      if (okFlag) { cdRecord(); cdStartTicker(); }
      if (!okFlag && msg && msg.indexOf('kuota') === -1 && msg.indexOf('dihentikan') === -1) msg += ' · kuota utuh';
      setState(cls, msg);
      goBtn.disabled = false; stopBtn.style.display = 'none';
      abortCtrl = null; currentSid = null;
      cdRender();
    }

    try {
      var res = await fetch('/api/index?mode=live&url=' + encodeURIComponent(url) + '&sid=' + encodeURIComponent(currentSid), { signal: abortCtrl.signal });
      if (res.status === 429) {
        var raw429 = await res.text(); var d429 = {};
        try { d429 = JSON.parse(raw429); } catch(e){}
        finish('err', 'cooldown server ' + (d429.waitText || ''), false); return;
      }
      if (!res.ok || !res.body) { finish('err', 'gagal membuka stream', false); return; }
      var reader = res.body.getReader(); var dec = new TextDecoder(); var buf = '';
      while (true) {
        var chunk = await reader.read(); if (chunk.done) break;
        buf += dec.decode(chunk.value, { stream: true });
        var lines = buf.split('\n'); buf = lines.pop();
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i].trim(); if (!line) continue;
          var msg; try { msg = JSON.parse(line); } catch(e){ continue; }
          if (msg.type === 'shot' && msg.b64) {
            hideVerify(); liveImg.src = 'data:image/jpeg;base64,' + msg.b64;
            if (msg.hasCaptcha) {
              captchaHint.classList.add('show');
              if (msg.isCloudflare) {
                captchaHintTitle.textContent = 'Verifikasi Cloudflare aktif.';
                captchaHintText.textContent = 'Tap kotak centang Cloudflare / Turnstile di layar. Begitu lolos, shortlink langsung dilewati otomatis.';
              }
            }
            if (msg.url) statusEl.textContent = 'live · ' + msg.url.replace(/^https?:\/\//,'').slice(0, 46);
          } else if (msg.type === 'done' && msg.finalUrl) {
            showResult(msg.finalUrl);
            try { await navigator.clipboard.writeText(msg.finalUrl); } catch(e){}
            finish('ok', 'berhasil ditangkap dari sesi verifikasi.', true);
            try { reader.cancel(); } catch(e){}
            return;
          } else if (msg.type === 'error') {
            log(msg); finish('err', msg.error || 'stream error', false); return;
          } else if (msg.type === 'end') {
            if (!ended) finish('err', 'sesi berakhir tanpa tautan', false); return;
          }
        }
      }
      if (!ended) finish('err', 'stream tertutup', false);
    } catch(e) {
      if (e && e.name === 'AbortError') finish('', 'dihentikan.', false);
      else finish('err', 'error: ' + e, false);
    }
  }

  stopBtn.addEventListener('click', function(){ clearSessionGuard(); hideVerify(); if (abortCtrl) abortCtrl.abort(); });

  goBtn.addEventListener('click', function(){
    var url = input.value.trim();
    if (!url) { setState('', 'masukkan tautan dulu.'); return; }
    if (!/^https?:\/\//i.test(url)) { setState('err', 'format tautan tidak valid.'); return; }
    if (abortCtrl || verifying) return;
    var c = cdCheck();
    if (!c.allowed) { cdRender(); cdStartTicker(); setState('err', 'cooldown · tunggu ' + cdFmt(c.waitMs)); return; }
    if (mode === 'live') runLive(url, false);
    else runAuto(url);
  });

  input.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') { ev.preventDefault(); goBtn.click(); } });

  cdRender();
  if (!cdCheck().allowed) cdStartTicker();

  // ─── TIKTOK MODULE ───
  var ttUrl = $('#ttUrl'), ttGo = $('#ttGo'), ttStatus = $('#ttStatus'), ttDot = $('#ttDot'), ttResult = $('#ttResult'), ttLog = $('#ttLog');
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; return e; }
  function makeDl(label, url, filename, alt, direct){
    var a = document.createElement('a');
    a.className = 'dlBtn' + (alt ? ' alt' : '');
    if (direct) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    else { a.href = '/api/tiktok?proxy=' + encodeURIComponent(url) + '&filename=' + encodeURIComponent(filename); }
    a.textContent = label; return a;
  }
  function makeCopy(label, url){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'dlBtn alt'; b.textContent = label;
    b.addEventListener('click', function(){ try { navigator.clipboard.writeText(url); b.textContent = 'tersalin'; setTimeout(function(){ b.textContent = label; }, 1200); } catch(e){} });
    return b;
  }

  function renderTt(data){
    ttResult.innerHTML = '';
    if (data.title) {
      var tc = el('div', 'ttCard'); tc.appendChild(el('h3', null, 'Judul')); tc.appendChild(el('div', 'ttSub', data.title)); ttResult.appendChild(tc);
    }
    if (data.author && (data.author.nickname || data.author.avatar)) {
      var c = el('div', 'ttCard'); c.appendChild(el('h3', null, 'Akun TikTok'));
      var row = el('div', 'ttAuthor');
      if (data.author.avatar) { var img = el('img', 'ttAvatar'); img.src = data.author.avatar; img.referrerPolicy = 'no-referrer'; img.alt = 'avatar'; row.appendChild(img); }
      var info = el('div');
      info.appendChild(el('div', 'ttName', data.author.nickname || '—'));
      if (data.author.username) info.appendChild(el('div', 'ttSub', '@' + data.author.username));
      row.appendChild(info); c.appendChild(row);
      var r = el('div', 'ttRow');
      if (data.author.avatar) {
        r.appendChild(makeDl('Foto Profil', data.author.avatar, 'tt_avatar.jpg', false, true));
        r.appendChild(makeDl('Foto (Proxy)', data.author.avatar, 'tt_avatar.jpg', true, false));
        r.appendChild(makeCopy('Salin URL Avatar', data.author.avatar));
      }
      c.appendChild(r); ttResult.appendChild(c);
    }
    if (data.video) {
      var vc = el('div', 'ttCard'); vc.appendChild(el('h3', null, 'Video · tanpa watermark'));
      if (data.cover) { var cov = el('img', 'ttCover'); cov.src = data.cover; cov.referrerPolicy = 'no-referrer'; cov.alt = 'cover'; vc.appendChild(cov); }
      var vr = el('div', 'ttRow');
      vr.appendChild(makeDl('Unduh Video', data.video, 'tt_video.mp4', false, true));
      vr.appendChild(makeDl('Unduh (Proxy)', data.video, 'tt_video.mp4', true, false));
      vr.appendChild(makeCopy('Salin Link Video', data.video));
      vc.appendChild(vr); ttResult.appendChild(vc);
      try { navigator.clipboard.writeText(data.video); } catch(e){}
    }
    if (data.audio) {
      var ac = el('div', 'ttCard'); ac.appendChild(el('h3', null, 'Audio / Lagu'));
      if (data.musicTitle || data.musicAuthor) ac.appendChild(el('div', 'ttSub', (data.musicTitle || '') + (data.musicAuthor ? ' · ' + data.musicAuthor : '')));
      var ar = el('div', 'ttRow');
      ar.appendChild(makeDl('Unduh Audio', data.audio, 'tt_audio.mp3', false, true));
      ar.appendChild(makeDl('Audio (Proxy)', data.audio, 'tt_audio.mp3', true, false));
      ar.appendChild(makeCopy('Salin Link Audio', data.audio));
      ac.appendChild(ar); ttResult.appendChild(ac);
    }
    if (data.slides && data.slides.length) {
      var sc = el('div', 'ttCard'); sc.appendChild(el('h3', null, 'Slide / VT Foto (' + data.slides.length + ')'));
      var grid = el('div', 'ttSlides');
      data.slides.forEach(function(s, idx){
        var item = el('div', 'ttSlide');
        if (s.image) { var im = el('img'); im.src = s.image; im.referrerPolicy = 'no-referrer'; im.alt = 'slide ' + (idx + 1); item.appendChild(im); }
        var btns = el('div', 'btns');
        if (s.image) btns.appendChild(makeDl('Unduh Foto ' + (idx + 1), s.image, 'tt_slide_' + (idx + 1) + '.jpg', false, true));
        if (s.live) btns.appendChild(makeDl('Unduh Live ' + (idx + 1), s.live, 'tt_live_' + (idx + 1) + '.mp4', true, true));
        item.appendChild(btns); grid.appendChild(item);
      });
      sc.appendChild(grid); ttResult.appendChild(sc);
    }
    if (!data.video && !data.audio && (!data.slides || !data.slides.length) && !(data.author && data.author.avatar)) {
      var ec = el('div', 'ttCard'); ec.appendChild(el('div', 'ttSub', 'media tidak lengkap pada respons. cek log teknis.')); ttResult.appendChild(ec);
    }
  }

  async function ttFetch(){
    var url = ttUrl.value.trim();
    if (!url) { ttStatus.textContent = 'masukkan tautan tiktok dulu.'; return; }
    ttGo.disabled = true; ttDot.className = 'dot run';
    ttStatus.textContent = 'mengambil data video…';
    ttResult.innerHTML = ''; ttLog.textContent = '—';
    try {
      var r = await fetch('/api/tiktok?url=' + encodeURIComponent(url));
      var raw = await r.text(); var data;
      try { data = JSON.parse(raw); } catch(e){ ttDot.className = 'dot err'; ttStatus.textContent = 'respon server bukan JSON (' + r.status + ')'; ttLog.textContent = raw.slice(0, 400); return; }
      if (!data.ok) { ttDot.className = 'dot err'; ttStatus.textContent = 'gagal: ' + (data.error || 'unknown'); ttLog.textContent = JSON.stringify(data, null, 2); return; }
      ttDot.className = 'dot ok'; ttStatus.textContent = 'media ditemukan.'; renderTt(data);
    } catch(e) { ttDot.className = 'dot err'; ttStatus.textContent = 'kesalahan jaringan.'; ttLog.textContent = String(e); }
    finally { ttGo.disabled = false; }
  }
  ttGo.addEventListener('click', ttFetch);
  ttUrl.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') { ev.preventDefault(); ttFetch(); } });
})();
</script>
</body>
</html>`;

export const config = { maxDuration: 60 };

const rateMap = new Map();
function rlCheck(req) {
  try {
    const rawIp = req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || 'unknown';
    const ip = String(rawIp).split(',')[0].trim();
    const now = Date.now(); const W = 60 * 60 * 1000; const M = 15;
    let arr = (rateMap.get(ip) || []).filter(t => now - t < W);
    if (arr.length >= M) { const waitMs = W - (now - Math.min(...arr)); return { allowed: false, waitMs }; }
    arr.push(now); rateMap.set(ip, arr);
    if (rateMap.size > 600) { for (const [k, v] of rateMap) if (!v.length || now - v[v.length - 1] > W) rateMap.delete(k); }
    return { allowed: true, waitMs: 0 };
  } catch { return { allowed: true, waitMs: 0 }; }
}

function parseHost(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } }

function cleanUrl(u) {
  if (!u || typeof u !== 'string') return null;
  try {
    const s = u.trim().replace(/^["']|["']$/g, '').replace(/&amp;/g, '&');
    if (!/^https?:\/\//i.test(s)) return null;
    if (NOISE_RE.test(s)) return null;
    return s;
  } catch { return null; }
}

function isDestination(candidate, originalHost) {
  const c = cleanUrl(candidate);
  if (!c) return false;
  const host = parseHost(c);
  if (!host) return false;
  if (host === originalHost) return false;
  if (NOISE_RE.test(c)) return false;
  if (FILE_HOST_RE.test(c)) return true;
  if (/\/download\//i.test(c) || /\/file\//i.test(c) || /\/d\//i.test(c)) return true;
  return false;
}

function isAnyExternal(candidate, originalHost) {
  const c = cleanUrl(candidate);
  if (!c) return false;
  const host = parseHost(c);
  if (!host) return false;
  if (host === originalHost) return false;
  return true;
}

function extractFromHtml(html, base, originalHost) {
  if (!html) return null;
  const metas = html.match(/<meta[^>]+http-equiv=["']?refresh["']?[^>]+content=["'][^"']*url=([^"'>\s]+)/gi) || [];
  for (const mt of metas) {
    const mm = mt.match(/url=([^"'>\s]+)/i);
    if (mm) { try { const u = cleanUrl(new URL(mm[1], base).href); if (u && isAnyExternal(u, originalHost)) return u; } catch {} }
  }
  const jss = html.match(/(?:location\.(?:href|replace)|window\.location)\s*[\(=]\s*["']([^"']+)["']/gi) || [];
  for (const js of jss) {
    const mm = js.match(/["']([^"']+)["']/);
    if (mm) { try { const u = cleanUrl(new URL(mm[1], base).href); if (u && isAnyExternal(u, originalHost)) return u; } catch {} }
  }
  const atb = html.match(/atob\(['"]([^'"]+)['"]\)/g) || [];
  for (const s of atb) {
    const mm = s.match(/atob\(['"]([^'"]+)['"]\)/);
    if (mm) {
      try {
        const dec = Buffer.from(mm[1], 'base64').toString('utf8');
        const u = cleanUrl(dec);
        if (u && isAnyExternal(u, originalHost)) return u;
      } catch {}
    }
  }
  const all = html.match(/https?:\/\/[^\s'"<>\\]+/g) || [];
  for (const raw of all) {
    const c = cleanUrl(raw);
    if (c && isDestination(c, originalHost)) return c;
  }
  const hrefs = html.match(/href=["']([^"']+)["']/gi) || [];
  for (const h of hrefs) {
    const mm = h.match(/href=["']([^"']+)["']/i);
    if (mm) {
      try { const u = cleanUrl(new URL(mm[1], base).href); if (u && isAnyExternal(u, originalHost)) return u; } catch {}
    }
  }
  for (const raw of all) {
    const c = cleanUrl(raw);
    if (c && isAnyExternal(c, originalHost)) return c;
  }
  return null;
}

async function pollNtfy(sid, since) {
  try {
    const r = await fetch(`https://ntfy.sh/lewat-${sid}-cmd/json?poll=1&since=${encodeURIComponent(since)}`, { cache: 'no-store' });
    if (!r.ok) return { cmds: [], nextSince: since };
    const txt = await r.text(); const cmds = []; let nextSince = since;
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
  } catch { return { cmds: [], nextSince: since }; }
}

async function injectBypass(page) {
  await page.evaluateOnNewDocument(() => {
    const _st = window.setTimeout;
    window.setTimeout = function(fn, t) { const a = [].slice.call(arguments, 2); return _st.apply(window, [fn, 5].concat(a)); };
    const _si = window.setInterval;
    window.setInterval = function(fn, t) { const a = [].slice.call(arguments, 2); return _si.apply(window, [fn, 60].concat(a)); };
    const _now = Date.now; let off = 0;
    Date.now = function() { off += 6000; return _now() + off; };
    const _pn = performance.now.bind(performance);
    performance.now = function() { off += 6000; return _pn() + off; };
    const _open = window.open;
    window.open = function(u) { try { if (u && String(u).startsWith('http')) window.__M2L_OPENED = String(u); } catch {} return window; };
    window.__m2l_unblock = function() {
      document.querySelectorAll('button,input,a,select,textarea,[onclick]').forEach(e => {
        try {
          e.disabled = false; e.removeAttribute('disabled'); e.removeAttribute('readonly');
          e.style.pointerEvents = 'auto'; e.style.visibility = 'visible'; e.style.opacity = '1';
        } catch {}
      });
      document.querySelectorAll('div').forEach(d => {
        try {
          const st = getComputedStyle(d);
          if (st.position === 'fixed' && (parseInt(st.zIndex) || 0) > 500) {
            const tx = (d.innerText || '').toLowerCase();
            if (!tx.includes('cookie') && !tx.includes('privacy') && !tx.includes('allow') && !tx.includes('cloudflare')) {
              d.style.pointerEvents = 'none'; d.style.display = 'none';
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
          const href = (el.getAttribute && (el.getAttribute('href') || '')) + '';
          if (/safefileku|mediafire|drive\.google|mega\.nz|sfile\.co|\/download\/|\/file\//i.test(href)) { el.click(); return; }
          for (const k of K) {
            if (t.includes(k) || idc.includes(k.replace(' ', ''))) { el.click(); break; }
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

async function scanPage(page, captured, originalHost) {
  if (captured) return captured;
  try { const cur = cleanUrl(page.url()); if (cur && isAnyExternal(cur, originalHost)) return cur; } catch {}
  try { const opened = cleanUrl(await page.evaluate(() => window.__M2L_OPENED || null)); if (opened && isAnyExternal(opened, originalHost)) return opened; } catch {}
  try { const html = await page.content(); const hit = extractFromHtml(html, page.url(), originalHost); if (hit) return hit; } catch {}
  try {
    const frames = page.frames();
    for (const fr of frames) {
      try {
        if (fr.isDetached()) continue;
        const fUrl = cleanUrl(fr.url()); if (fUrl && isAnyExternal(fUrl, originalHost)) return fUrl;
        const fHtml = await fr.content(); const fHit = extractFromHtml(fHtml, fr.url(), originalHost); if (fHit) return fHit;
      } catch {}
    }
  } catch {}
  return null;
}

async function detectChallenge(page) {
  try {
    return await page.evaluate(() => {
      const html = (document.documentElement.innerHTML || '').toLowerCase();
      const title = (document.title || '').toLowerCase();
      const text = html + ' ' + title;
      const isCF = text.includes('cf-chl') || text.includes('challenges.cloudflare') || text.includes('cloudflare') || text.includes('turnstile') || text.includes('just a moment') || text.includes('attention required') || text.includes('verify you are human') || text.includes('verifying you are human') || text.includes('checking your browser');
      const isCap = text.includes('captcha') || text.includes('recaptcha') || text.includes('hcaptcha') || text.includes('not a robot') || text.includes('verifikasi');
      return { captcha: isCap || isCF, isCloudflare: isCF };
    });
  } catch { return { captcha: false, isCloudflare: false }; }
}

export default async function handler(req, res) {
  try {
    const u = new URL(req.url, 'http://localhost');
    const mode = u.searchParams.get('mode');
    if (!u.searchParams.get('url')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(HTML);
    }
    const url = u.searchParams.get('url');
    if (!url || !/^https?:\/\//i.test(url)) return res.status(400).json({ ok: false, error: 'invalid url' });
    const originalHost = parseHost(url);

    if (mode !== 'live') {
      const rl = rlCheck(req);
      if (!rl.allowed) {
        const s = Math.ceil(rl.waitMs / 1000);
        return res.status(429).json({ ok: false, error: 'rate limited', waitMs: rl.waitMs, waitText: Math.floor(s / 60) + 'm ' + (s % 60) + 's' });
      }
    }

    if (mode === 'live') {
      const sid = u.searchParams.get('sid') || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
      res.writeHead(200, {
        'Content-Type': 'application/x-ndjson; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
        'Access-Control-Allow-Origin': '*',
      });
      const send = (obj) => { try { res.write(JSON.stringify(obj) + '\n'); } catch {} };
      let browser; const requests = []; let captured = null; let closed = false;
      req.on('close', () => { closed = true; });
      try {
        const launched = await launchPage(url);
        browser = launched.browser; const page = launched.page;
        page.on('request', (r) => { try { const ru = r.url(); requests.push(ru); const c = cleanUrl(ru); if (c && isDestination(c, originalHost) && !captured) captured = c; } catch {} });
        page.on('response', (resp) => { try { const loc = resp.headers()['location']; if (loc) { let abs = loc; if (!/^https?:\/\//i.test(loc)) { try { abs = new URL(loc, resp.url()).href; } catch {} } const c = cleanUrl(abs); if (c && isDestination(c, originalHost) && !captured) captured = c; } } catch {} });
        page.on('popup', async (popup) => { try { const c = cleanUrl(popup.url()); if (c && isAnyExternal(c, originalHost) && !captured) captured = c; } catch {} });
        const deadline = Date.now() + 54000; let since = Math.floor(Date.now() / 1000).toString(); let lastShot = 0;
        while (Date.now() < deadline && !closed) {
          const found = await scanPage(page, captured, originalHost);
          if (found) { send({ type: 'done', finalUrl: found, requests: requests.slice(-10) }); break; }
          const poll = await pollNtfy(sid, since); since = poll.nextSince;
          for (const cmd of poll.cmds) {
            try {
              if (cmd.t === 'click' && typeof cmd.x === 'number' && typeof cmd.y === 'number') await page.mouse.click(cmd.x * 390, cmd.y * 844);
              else if (cmd.t === 'type' && typeof cmd.text === 'string') await page.keyboard.type(cmd.text, { delay: 25 });
              else if (cmd.t === 'key' && typeof cmd.key === 'string') await page.keyboard.press(cmd.key);
              else if (cmd.t === 'continue') await page.evaluate(() => { try { window.__m2l_unblock(); window.__m2l_autoklik(); } catch {} }).catch(() => {});
            } catch {}
          }
          const now = Date.now();
          if (now - lastShot >= 620) {
            lastShot = now;
            try {
              const buf = await page.screenshot({ type: 'jpeg', quality: 42 });
              const ch = await detectChallenge(page);
              send({ type: 'shot', b64: buf.toString('base64'), url: (() => { try { return page.url(); } catch { return ''; } })(), hasCaptcha: ch.captcha, isCloudflare: ch.isCloudflare });
            } catch {}
          }
          await new Promise(r => setTimeout(r, 220));
        }
        if (!closed) {
          const found = await scanPage(page, captured, originalHost);
          if (found) send({ type: 'done', finalUrl: found, requests: requests.slice(-10) });
          else send({ type: 'end', requests: requests.slice(-10), lastUrl: requests[requests.length - 1] || null });
        }
      } catch (e) { send({ type: 'error', error: String(e) }); }
      finally { if (browser) await browser.close().catch(() => {}); try { res.end(); } catch {} }
      return;
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    if (req.method === 'OPTIONS') return res.status(200).end();
    let browser; const requests = []; let captured = null;
    try {
      const launched = await launchPage(url);
      browser = launched.browser; const page = launched.page;
      page.on('request', (r) => { try { const ru = r.url(); requests.push(ru); const c = cleanUrl(ru); if (c && isDestination(c, originalHost) && !captured) captured = c; } catch {} });
      page.on('response', (resp) => { try { const loc = resp.headers()['location']; if (loc) { let abs = loc; if (!/^https?:\/\//i.test(loc)) { try { abs = new URL(loc, resp.url()).href; } catch {} } const c = cleanUrl(abs); if (c && isDestination(c, originalHost) && !captured) captured = c; } } catch {} });
      page.on('popup', async (popup) => { try { const c = cleanUrl(popup.url()); if (c && isAnyExternal(c, originalHost) && !captured) captured = c; } catch {} });
      const deadline = Date.now() + 36000; let finalUrl = null; let sawCaptcha = false; let sawCloudflare = false;
      while (Date.now() < deadline) {
        try { if (page.isClosed()) break; } catch { break; }
        await new Promise(r => setTimeout(r, 320));
        if (captured) { finalUrl = captured; break; }
        const found = await scanPage(page, captured, originalHost);
        if (found) { finalUrl = found; break; }
        const ch = await detectChallenge(page);
        if (ch.captcha) sawCaptcha = true; if (ch.isCloudflare) sawCloudflare = true;
        if (sawCloudflare && !finalUrl) break;
        try { await page.evaluate(() => { window.__m2l_unblock(); window.__m2l_autoklik(); }); } catch {}
      }
      await browser.close().catch(() => {});
      if (finalUrl) return res.status(200).json({ ok: true, finalUrl, requests: requests.slice(-15) });
      return res.status(200).json({
        ok: false,
        error: sawCloudflare ? 'cloudflare challenge detected' : sawCaptcha ? 'captcha detected' : 'target not found',
        needCaptcha: sawCaptcha, isCloudflare: sawCloudflare,
        lastUrl: requests[requests.length - 1] || null,
        requests: requests.slice(-15),
      });
    } catch (e) {
      if (browser) await browser.close().catch(() => {});
      return res.status(500).json({ ok: false, error: String(e), requests: requests.slice(-15) });
    }
  } catch (outer) {
    try { return res.status(500).json({ ok: false, error: 'fatal: ' + String(outer) }); } catch (e) { return; }
  }
}
