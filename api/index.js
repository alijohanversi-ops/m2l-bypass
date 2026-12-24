import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';

const NOISE_RE = /(google|gstatic|googleapis|googleusercontent|googletagmanager|googlesyndication|doubleclick|facebook\.com|fbcdn|instagram|tiktok|youtube|jsdelivr|jquery|bootstrap|fontawesome|w3\.org|schema\.org|whatsapp|telegram|twitter\.com|x\.com|cloudfront|amazonaws)/i;
const FILE_HOST_RE = /(safefileku\.com|mediafire\.com|drive\.google\.com|mega\.nz|dropbox\.com|pixeldrain\.com|gofile\.io|zippyshare\.com|sfile\.co|workupload|devuploads\.com|krakenfiles|anonfiles)/i;
const SOLVER_URL = (process.env.SOLVER_URL || '').replace(/\/$/, '');
const UA = 'Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

const HTML = String.raw`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Universal Bypass · Atelier</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<style>
  :root{--bg:#0b0a08;--ink:#f3ede0;--muted:#948b79;--line:rgba(243,237,224,.12);--line2:rgba(243,237,224,.22);--copper:#e26d3d;--brass:#d2a96b;--ok:#3eb87d;--err:#e0564b;--mono:"JetBrains Mono",monospace;--sans:"Plus Jakarta Sans",system-ui,sans-serif;--serif:"Instrument Serif",serif}
  *{box-sizing:border-box}
  html,body{margin:0;min-height:100%}
  body{background:radial-gradient(900px 500px at 50% -10%,rgba(226,109,61,.13),transparent 60%),linear-gradient(180deg,#0b0a08,#0e0c09);color:var(--ink);font-family:var(--sans);font-size:14.5px;line-height:1.5;padding:22px 14px 96px;display:flex;justify-content:center}
  .wrap{width:100%;max-width:470px}
  .topNotice{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:98;background:linear-gradient(180deg,#2a1c12,#1a1209);border:1px solid rgba(226,109,61,.55);color:#f3c3ad;padding:10px 14px;border-radius:10px;display:flex;align-items:center;gap:10px;box-shadow:0 12px 40px rgba(0,0,0,.55);max-width:calc(100vw - 32px);animation:slideDown .55s cubic-bezier(.22,.8,.36,1) both}
  @keyframes slideDown{from{opacity:0;transform:translate(-50%,-24px)}to{opacity:1;transform:translate(-50%,0)}}
  .topNotice .noticeLabel{font-family:var(--mono);font-size:8.5px;letter-spacing:.16em;text-transform:uppercase;color:#b08055;margin-bottom:2px}
  .topNotice .noticeText{font-family:var(--sans);font-size:13px;font-weight:700;color:#f3c3ad;letter-spacing:.01em}
  .topNotice .noticeIco{width:26px;height:26px;border-radius:8px;background:rgba(226,109,61,.18);display:grid;place-items:center;font-size:13px;flex-shrink:0}
  .topNotice button{background:transparent;border:0;color:#f3c3ad;font-size:18px;cursor:pointer;line-height:1;padding:0 2px}
  .topNotice.hide{display:none}
  .top{display:flex;justify-content:space-between;align-items:center;padding:10px 0 16px;border-bottom:1px solid var(--line)}
  .brand{display:flex;align-items:center;gap:10px}
  .mark{width:28px;height:28px;border:1px solid var(--line2);border-radius:6px;display:grid;place-items:center;font-family:var(--mono);font-size:11px;color:var(--brass);font-weight:600}
  .brand h1{margin:0;font-family:var(--serif);font-weight:400;font-size:21px}
  .brand h1 span{color:var(--copper);font-style:italic}
  .pill{display:inline-flex;align-items:center;gap:7px;font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);border:1px solid var(--line);border-radius:99px;padding:5px 10px}
  .dot{width:6px;height:6px;border-radius:50%;background:var(--muted)}
  .dot.run{background:var(--copper);animation:pulse 1.1s infinite}
  .dot.ok{background:var(--ok)}
  .dot.err{background:var(--err)}
  @keyframes pulse{50%{opacity:.3}}
  .card{margin-top:18px;background:linear-gradient(180deg,rgba(24,21,16,.9),rgba(15,13,10,.92));border:1px solid var(--line);border-radius:14px;padding:18px}
  .label{font-family:var(--mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:8px;display:flex;justify-content:space-between}
  input[type=url]{width:100%;padding:13px 14px;background:#0a0907;border:1px solid var(--line2);border-radius:9px;font:inherit;font-size:13.5px;color:var(--ink);outline:none}
  input:focus{border-color:var(--copper)}
  .inputHint{font-size:11px;color:var(--muted);margin-top:8px;font-family:var(--mono);letter-spacing:.02em}
  .actions{display:flex;gap:8px;margin-top:12px}
  .btn{flex:1;padding:13px 14px;border:0;border-radius:9px;cursor:pointer;font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;display:flex;justify-content:center;align-items:center;gap:8px}
  .btn:disabled{opacity:.45;cursor:default}
  .btn-primary{background:linear-gradient(180deg,#e97a4a,#c95627);color:#180a04}
  .switchBtn{width:100%;margin-top:14px;padding:12px;background:transparent;border:1px dashed var(--line2);border-radius:9px;color:var(--brass);font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}
  .statusRow{margin-top:14px;padding:11px 12px;border-radius:9px;background:#0a0907;border:1px solid var(--line);display:flex;align-items:center;gap:9px;font-family:var(--mono);font-size:11.5px;color:var(--muted)}
  .cdRow{margin-top:10px;padding:9px 11px;border-radius:9px;background:#0a0907;border:1px solid var(--line);display:flex;justify-content:space-between;font-family:var(--mono);font-size:10.5px;color:var(--muted)}
  .cdBadge{color:var(--brass);font-weight:500}
  .cdBadge.cooldown{color:var(--err)}
  .progressWrap{margin-top:14px;display:none;flex-direction:column;gap:10px}
  .progressWrap.show{display:flex}
  .progCard{background:linear-gradient(180deg,rgba(60,55,95,.92),rgba(36,32,60,.94));border:1px solid rgba(160,150,220,.32);border-radius:14px;padding:14px;display:flex;align-items:center;gap:12px}
  .progIcon{width:42px;height:42px;border-radius:11px;background:rgba(255,255,255,.09);display:grid;place-items:center;font-size:20px;flex-shrink:0;color:#ffcf7a}
  .progBody{flex:1;min-width:0}
  .progTitle{font-weight:700;font-size:14px;color:#fff}
  .progSub{font-size:11px;color:#b8b1cf;margin-top:2px}
  .progPct{font-family:var(--mono);font-weight:700;font-size:19px;color:#9c8cff;flex-shrink:0}
  .progBarWrap{background:#0a0907;border:1px solid var(--line);border-radius:10px;padding:11px}
  .progBar{height:7px;background:#1a1712;border-radius:4px;overflow:hidden;margin-bottom:8px}
  .progFill{height:100%;background:linear-gradient(90deg,#6d5dfc,#9c8cff);width:0%;transition:width .5s ease}
  .progStep{font-family:var(--mono);font-size:10px;letter-spacing:.11em;text-transform:uppercase;color:var(--muted)}
  .resultBox{margin-top:14px;padding:14px;border-radius:12px;background:#0a0907;border:1px solid var(--line);display:none}
  .resultBox.has{display:block;border-color:rgba(62,184,125,.35)}
  .resultHead{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
  .resultTitle{font-weight:700;font-size:14px;color:var(--ok);display:flex;align-items:center;gap:8px}
  .resultTime{font-family:var(--mono);font-size:11px;color:var(--muted);background:#161512;border:1px solid var(--line);border-radius:99px;padding:3px 9px}
  .resultUrl{font-family:var(--mono);font-size:12px;color:var(--ink);word-break:break-all;padding:10px 12px;background:#070604;border:1px solid var(--line);border-radius:8px;line-height:1.5}
  .resultWarn{font-size:11px;color:var(--muted);margin-top:10px;line-height:1.45}
  .resultActions{display:flex;gap:8px;margin-top:12px}
  .btnOpen{flex:1;padding:12px;border:0;border-radius:10px;cursor:pointer;font-family:var(--mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;font-weight:600;display:flex;justify-content:center;align-items:center;gap:8px;background:linear-gradient(180deg,#6d5dfc,#4f46e5);color:#fff;text-decoration:none}
  .btnCopy{flex:0 0 auto;padding:12px 14px;border:1px solid var(--line2);border-radius:10px;background:transparent;color:var(--muted);font-family:var(--mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
  details{margin-top:14px;border-top:1px solid var(--line);padding-top:10px}
  summary{cursor:pointer;font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);list-style:none;user-select:none}
  summary::-webkit-details-marker{display:none}
  pre{margin:9px 0 0;padding:10px;background:#080705;border:1px solid var(--line);border-radius:8px;font-family:var(--mono);font-size:10.5px;line-height:1.5;color:var(--muted);white-space:pre-wrap;word-break:break-word;max-height:190px;overflow:auto}
  .modal{position:fixed;inset:0;background:rgba(5,4,3,.72);backdrop-filter:blur(5px);display:none;align-items:center;justify-content:center;z-index:99;padding:20px}
  .modal.show{display:flex}
  .modalCard{width:100%;max-width:340px;background:#f8fafc;color:#0f172a;border-radius:22px;padding:26px 20px 22px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.6)}
  .shield{width:52px;height:52px;border-radius:16px;margin:0 auto 12px;display:grid;place-items:center;background:#eef2ff;color:#4f46e5}
  .modalKicker{font-family:var(--mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#64748b;margin-bottom:6px;font-weight:600}
  .modalTitle{font-size:21px;font-weight:800;color:#0f172a;margin-bottom:8px;font-family:var(--sans)}
  .modalSub{font-size:13px;color:#64748b;line-height:1.45;margin-bottom:16px}
  .cfWrap{display:flex;justify-content:center;min-height:70px}
  .fallbackBtn{margin-top:12px;width:100%;padding:10px;border:0;border-radius:8px;background:#4f46e5;color:#fff;font-weight:600;font-size:12px;cursor:pointer;display:none;font-family:var(--sans)}
  .ttCard{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:10px;background:#0a0907}
  .ttCard h3{margin:0 0 8px;font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);font-weight:500}
  .ttAuthor{display:flex;align-items:center;gap:10px}
  .ttAvatar{width:44px;height:44px;border-radius:50%;object-fit:cover;border:1px solid var(--line2);background:#181510}
  .ttName{font-size:13px;font-weight:600}
  .ttSub{font-family:var(--mono);font-size:10px;color:var(--muted);word-break:break-word}
  .ttRow{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
  .ttImg{width:100%;border-radius:8px;border:1px solid var(--line);margin-top:8px;display:block;max-height:200px;object-fit:cover}
  .ttSlides{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}
  .ttSlide{border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#000}
  .ttSlide img{width:100%;aspect-ratio:9/16;object-fit:cover;display:block}
  .ttSlide .btns{padding:6px;display:flex;flex-direction:column;gap:6px}
  .dlBtn{padding:9px 12px;border-radius:8px;background:var(--ink);color:#0b0a08;font-family:var(--mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;font-weight:600;border:0;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
  .dlBtn.alt{background:transparent;color:var(--ink);border:1px solid var(--line2)}
  .csFab{position:fixed;bottom:18px;right:16px;z-index:96;display:flex;align-items:center;gap:9px;padding:8px 16px 8px 8px;background:linear-gradient(180deg,#25D366,#128C7E);color:#fff;border-radius:99px;text-decoration:none;box-shadow:0 12px 32px rgba(18,140,126,.45);font-family:var(--mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;font-weight:700}
  .csIcon{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.22);display:grid;place-items:center;flex-shrink:0}
  .csIcon svg{width:22px;height:22px}
  .csLabel{display:flex;flex-direction:column;line-height:1.1}
  .csLabel b{font-size:10px;letter-spacing:.12em}
  .csLabel span{font-size:8.5px;font-weight:400;letter-spacing:.06em;opacity:.85;margin-top:1px}
</style>
</head>
<body>

<div class="topNotice" id="topNotice">
  <div class="noticeIco">📢</div>
  <div style="flex:1">
    <div class="noticeLabel">Pengumuman</div>
    <div class="noticeText">ADA ERROR LAPOR ADMIN</div>
  </div>
  <button onclick="document.getElementById('topNotice').classList.add('hide')">×</button>
</div>

<a class="csFab" href="https://wa.me/6285165610290?s=t" target="_blank" rel="noopener">
  <span class="csIcon">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="8.5" r="3.2"/>
      <path d="M5 11.5c0-4 3-7.5 7-7.5s7 3.5 7 7.5"/>
      <rect x="3.2" y="11" width="2.6" height="4.5" rx="1"/>
      <rect x="18.2" y="11" width="2.6" height="4.5" rx="1"/>
      <path d="M19.5 15.5c0 2.5-2 3.8-5 3.8"/>
      <path d="M7 21c0-2 2.2-3.2 5-3.2s5 1.2 5 3.2"/>
    </svg>
  </span>
  <span class="csLabel">
    <b>CS Support</b>
    <span>chat whatsapp</span>
  </span>
</a>

<div class="wrap">
  <div class="top">
    <div class="brand"><div class="mark">BYP</div><h1>Universal <span>Bypass</span></h1></div>
    <div class="pill"><span id="dot" class="dot"></span><span id="state">idle</span></div>
  </div>

  <div id="viewBypass">
    <div class="card">
      <div class="label"><span>TAUTAN PENDEK</span><span>universal resolver</span></div>
      <input id="url" type="url" placeholder="tempel shortlink apa saja di sini…" autocomplete="off" spellcheck="false">
      <div class="inputHint">Tautan diproses dengan aman, tidak disimpan.</div>
      <div class="actions">
        <button id="go" class="btn btn-primary"><span>Bypass Sekarang</span><span>→</span></button>
      </div>
      <div class="statusRow"><span id="dot2" class="dot"></span><span id="status">siap. tempel shortlink lalu jalankan.</span></div>
      <div class="cdRow">
        <span>Kuota · gagal tidak dihitung</span>
        <span id="cdBadge" class="cdBadge">5/5 tersisa</span>
      </div>

      <div class="progressWrap" id="progressWrap">
        <div class="progCard">
          <div class="progIcon">⚡</div>
          <div class="progBody">
            <div class="progTitle" id="progTitle">Memproses...</div>
            <div class="progSub" id="progSub">Temukan tujuan dengan mudah</div>
          </div>
          <div class="progPct" id="progPct">0%</div>
        </div>
        <div class="progCard">
          <div class="progIcon">🔍</div>
          <div class="progBody">
            <div class="progTitle">Sedang mencari tujuan</div>
            <div class="progSub">Mohon tunggu sebentar. Jangan tutup halaman ini.</div>
          </div>
          <div class="progPct" id="progPct2">0%</div>
        </div>
        <div class="progBarWrap">
          <div class="progBar"><div class="progFill" id="progFill"></div></div>
          <div class="progStep" id="progStep">LANGKAH 1 DARI 4 — MENYIAPKAN</div>
        </div>
      </div>

      <div class="resultBox" id="resultBox">
        <div class="resultHead">
          <div class="resultTitle">✓ Tujuan ditemukan</div>
          <div class="resultTime" id="resultTime">—</div>
        </div>
        <div class="resultUrl" id="resultUrl">—</div>
        <div class="resultWarn">Periksa tujuan sebelum dibuka. Kami tidak menjamin keamanan situs tujuan.</div>
        <div class="resultActions">
          <a id="openBtn" class="btnOpen" target="_blank" rel="noopener">Buka tujuan ↗</a>
          <button class="btnCopy" id="copyBtn">Salin</button>
        </div>
      </div>

      <details>
        <summary>log teknis</summary>
        <pre id="log">—</pre>
      </details>

      <button id="openTiktok" class="switchBtn">Download Video TikTok →</button>
    </div>
  </div>

  <div id="viewTiktok" style="display:none">
    <div class="card">
      <div class="label"><span>TikTok Downloader</span><span>no watermark</span></div>
      <input id="ttUrl" type="url" placeholder="tempel tautan tiktok…" autocomplete="off" spellcheck="false">
      <div class="inputHint">Video, audio, avatar, slide VT, dan live photo.</div>
      <div class="actions">
        <button id="ttGo" class="btn btn-primary"><span>Ambil Media</span><span>→</span></button>
      </div>
      <div class="statusRow"><span id="ttDot" class="dot"></span><span id="ttStatus">siap.</span></div>
      <div id="ttResult"></div>
      <button id="backBypass" class="switchBtn">← Kembali ke Bypass</button>
    </div>
  </div>
</div>

<div class="modal" id="verifyModal">
  <div class="modalCard">
    <div class="shield">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" stroke="currentColor" stroke-width="2" fill="#eef2ff"/><path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </div>
    <div class="modalKicker">VERIFIKASI</div>
    <div class="modalTitle">Verifikasi dulu yuk</div>
    <div class="modalSub">Akun gratis perlu verifikasi captcha sebelum bypass.</div>
    <div class="cfWrap">
      <div class="cf-turnstile" data-sitekey="1x00000000000000000000AA" data-theme="dark" data-callback="m2lTurnstileOk"></div>
    </div>
    <button class="fallbackBtn" id="fallbackVerify">Lanjutkan Verifikasi</button>
  </div>
</div>

<script>
(function(){
  var $=function(s){return document.querySelector(s)};
  var input=$('#url'),goBtn=$('#go');
  var statusEl=$('#status'),dot=$('#dot'),dot2=$('#dot2'),stateEl=$('#state');
  var logEl=$('#log');
  var verifyModal=$('#verifyModal');
  var progressWrap=$('#progressWrap'),progTitle=$('#progTitle'),progSub=$('#progSub'),progPct=$('#progPct'),progPct2=$('#progPct2'),progFill=$('#progFill'),progStep=$('#progStep');
  var resultBox=$('#resultBox'),resultUrl=$('#resultUrl'),resultTime=$('#resultTime'),openBtn=$('#openBtn'),copyBtn=$('#copyBtn');
  var turnstilePassed=false;
  var pendingUrl=null;
  var progressTimer=null;

  window.m2lTurnstileOk=function(){
    turnstilePassed=true;
    verifyModal.classList.remove('show');
    if(pendingUrl){var u=pendingUrl;pendingUrl=null;runBypass(u);}
  };
  $('#fallbackVerify').addEventListener('click',function(){
    turnstilePassed=true;
    verifyModal.classList.remove('show');
    if(pendingUrl){var u=pendingUrl;pendingUrl=null;runBypass(u);}
  });
  setTimeout(function(){
    if(!turnstilePassed && verifyModal.classList.contains('show')){
      $('#fallbackVerify').style.display='block';
    }
  },4000);

  function setState(c,t){dot.className='dot'+(c?' '+c:'');dot2.className='dot'+(c?' '+c:'');stateEl.textContent=c==='run'?'running':c==='ok'?'selesai':c==='err'?'gagal':'idle';statusEl.textContent=t}
  function log(o){logEl.textContent=typeof o==='string'?o:JSON.stringify(o,null,2)}

  var CD_MAX=5,CD_WINDOW=60*60*1000,CD_KEY='univ_cd_v5';
  function cdLoad(){try{var r=localStorage.getItem(CD_KEY);if(!r)return[];var a=JSON.parse(r);if(!Array.isArray(a))return[];var n=Date.now();return a.filter(function(t){return n-t<CD_WINDOW})}catch(e){return[]}}
  function cdSave(a){try{localStorage.setItem(CD_KEY,JSON.stringify(a))}catch(e){}}
  function cdCheck(){var a=cdLoad(),n=Date.now();if(a.length<CD_MAX)return{allowed:true,remaining:CD_MAX-a.length,waitMs:0};var o=Math.min.apply(null,a);return{allowed:false,remaining:0,waitMs:Math.max(0,CD_WINDOW-(n-o))}}
  function cdRecord(){var a=cdLoad();a.push(Date.now());cdSave(a)}
  function cdFmt(ms){var s=Math.ceil(ms/1000),m=Math.floor(s/60),r=s%60;return m>0?(m+'m '+r+'s'):(r+'s')}
  function cdRender(){var c=cdCheck(),el=$('#cdBadge');if(!el)return c;if(c.allowed){el.className='cdBadge';el.textContent=c.remaining+'/'+CD_MAX+' tersisa'}else{el.className='cdBadge cooldown';el.textContent='cooldown '+cdFmt(c.waitMs)}return c}
  var cdTick=null;
  function cdStartTicker(){if(cdTick)return;cdTick=setInterval(function(){var c=cdRender();if(c.allowed){clearInterval(cdTick);cdTick=null}},1000)}

  function startProgress(){
    progressWrap.classList.add('show');
    resultBox.classList.remove('has');
    var steps=[
      [15,'LANGKAH 1 DARI 4 — MENYIAPKAN','Memproses...','Temukan tujuan dengan mudah'],
      [35,'LANGKAH 2 DARI 4 — MEMBUKA TAUTAN','Memproses...','Menghubungi server tujuan'],
      [60,'LANGKAH 3 DARI 4 — MEMERIKSA HALAMAN','Memproses...','Mencari tautan asli'],
      [85,'LANGKAH 4 DARI 4 — MENYIAPKAN TAUTAN TUJUAN','Memproses...','Temukan tujuan dengan mudah']
    ];
    var idx=0;
    function apply(s){
      progTitle.textContent=s[2];
      progSub.textContent=s[3];
      progStep.textContent=s[1];
      progPct.textContent=s[0]+'%';
      progPct2.textContent=s[0]+'%';
      progFill.style.width=s[0]+'%';
    }
    apply(steps[0]);
    progressTimer=setInterval(function(){if(idx<steps.length-1)idx++;apply(steps[idx])},2500);
  }
  function stopProgress(){if(progressTimer){clearInterval(progressTimer);progressTimer=null}progressWrap.classList.remove('show')}
  function finishProgress(dt){if(progressTimer){clearInterval(progressTimer);progressTimer=null}progFill.style.width='100%';progPct.textContent='100%';progPct2.textContent='100%';progStep.textContent='SELESAI DALAM '+dt+' DETIK';setTimeout(stopProgress,2200)}

  async function runBypass(url){
    goBtn.disabled=true;
    setState('run','memproses…');
    startProgress();
    logEl.textContent='—';
    var t0=Date.now();
    try{
      var r=await fetch('/api/index?url='+encodeURIComponent(url));
      var raw=await r.text();var data;
      try{data=JSON.parse(raw)}catch(e){stopProgress();setState('err','respon tidak valid · kuota utuh');log(raw.slice(0,300));goBtn.disabled=false;return}
      if(data.ok&&data.finalUrl){
        var dt=((Date.now()-t0)/1000).toFixed(1);
        finishProgress(dt);
        cdRecord();cdStartTicker();cdRender();
        setState('ok','berhasil dalam '+dt+' dtk.');
        resultTime.textContent=dt+' s';
        resultUrl.textContent=data.finalUrl;
        openBtn.href=data.finalUrl;
        resultBox.classList.add('has');
        try{await navigator.clipboard.writeText(data.finalUrl)}catch(e){}
        goBtn.disabled=false;
      }else{
        stopProgress();
        setState('err','gagal: '+(data.error||'tidak diketahui')+' · kuota utuh');
        log(data);
        goBtn.disabled=false;
      }
    }catch(e){stopProgress();setState('err','jaringan error · kuota utuh');log(String(e));goBtn.disabled=false}
  }

  copyBtn.addEventListener('click',async function(){
    if(!resultUrl.textContent||resultUrl.textContent==='—')return;
    try{await navigator.clipboard.writeText(resultUrl.textContent);copyBtn.textContent='Tersalin';setTimeout(function(){copyBtn.textContent='Salin'},1200)}catch(e){}
  });

  goBtn.addEventListener('click',function(){
    var url=input.value.trim();
    if(!url){setState('','masukkan tautan dulu.');return}
    if(!/^https?:\/\//i.test(url)){setState('err','format tautan tidak valid.');return}
    if(goBtn.disabled)return;
    var c=cdCheck();
    if(!c.allowed){cdRender();cdStartTicker();setState('err','cooldown · tunggu '+cdFmt(c.waitMs));return}
    if(turnstilePassed){runBypass(url)}
    else{pendingUrl=url;verifyModal.classList.add('show')}
  });
  input.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();goBtn.click()}});
  cdRender();if(!cdCheck().allowed)cdStartTicker();

  $('#openTiktok').addEventListener('click',function(){$('#viewBypass').style.display='none';$('#viewTiktok').style.display='block';window.scrollTo(0,0)});
  $('#backBypass').addEventListener('click',function(){$('#viewTiktok').style.display='none';$('#viewBypass').style.display='block';window.scrollTo(0,0)});

  var ttUrl=$('#ttUrl'),ttGo=$('#ttGo'),ttStatus=$('#ttStatus'),ttDot=$('#ttDot'),ttResult=$('#ttResult');
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
  function dl(label,url,fn,alt,direct){var a=document.createElement('a');a.className='dlBtn'+(alt?' alt':'');a.textContent=label;if(direct){a.href=url;a.target='_blank';a.rel='noopener'}else{a.href='/api/tiktok?proxy='+encodeURIComponent(url)+'&filename='+encodeURIComponent(fn)}return a}
  function cp(label,url){var b=document.createElement('button');b.type='button';b.className='dlBtn alt';b.textContent=label;b.addEventListener('click',function(){try{navigator.clipboard.writeText(url);b.textContent='tersalin';setTimeout(function(){b.textContent=label},1200)}catch(e){}});return b}
  function renderTt(d){
    ttResult.innerHTML='';
    if(d.title){var tc=el('div','ttCard');tc.appendChild(el('h3',null,'Judul'));tc.appendChild(el('div','ttSub',d.title));ttResult.appendChild(tc)}
    if(d.author&&(d.author.nickname||d.author.avatar)){
      var ac=el('div','ttCard');ac.appendChild(el('h3',null,'Akun TikTok'));
      var row=el('div','ttAuthor');
      if(d.author.avatar){var im=el('img','ttAvatar');im.src=d.author.avatar;im.referrerPolicy='no-referrer';row.appendChild(im)}
      var info=el('div');info.appendChild(el('div','ttName',d.author.nickname||'—'));
      if(d.author.username)info.appendChild(el('div','ttSub','@'+d.author.username));
      row.appendChild(info);ac.appendChild(row);
      var r=el('div','ttRow');
      if(d.author.avatar){r.appendChild(dl('Foto Profil',d.author.avatar,'avatar.jpg',false,true));r.appendChild(dl('Proxy',d.author.avatar,'avatar.jpg',true,false))}
      ac.appendChild(r);ttResult.appendChild(ac);
    }
    if(d.video){
      var vc=el('div','ttCard');vc.appendChild(el('h3',null,'Video · tanpa watermark'));
      if(d.cover){var cov=el('img','ttImg');cov.src=d.cover;cov.referrerPolicy='no-referrer';vc.appendChild(cov)}
      var vr=el('div','ttRow');
      vr.appendChild(dl('Unduh Video',d.video,'video.mp4',false,true));
      vr.appendChild(dl('Proxy',d.video,'video.mp4',true,false));
      vr.appendChild(cp('Salin Link',d.video));
      vc.appendChild(vr);ttResult.appendChild(vc);
      try{navigator.clipboard.writeText(d.video)}catch(e){}
    }
    if(d.audio){
      var ac2=el('div','ttCard');ac2.appendChild(el('h3',null,'Audio / Lagu'));
      if(d.musicTitle||d.musicAuthor)ac2.appendChild(el('div','ttSub',(d.musicTitle||'')+(d.musicAuthor?' · '+d.musicAuthor:'')));
      var ar=el('div','ttRow');
      ar.appendChild(dl('Unduh Audio',d.audio,'audio.mp3',false,true));
      ar.appendChild(dl('Proxy',d.audio,'audio.mp3',true,false));
      ar.appendChild(cp('Salin Link',d.audio));
      ac2.appendChild(ar);ttResult.appendChild(ac2);
    }
    if(d.slides&&d.slides.length){
      var sc=el('div','ttCard');sc.appendChild(el('h3',null,'Slide / VT Foto ('+d.slides.length+')'));
      var grid=el('div','ttSlides');
      d.slides.forEach(function(s,i){
        var item=el('div','ttSlide');
        if(s.image){var im2=el('img');im2.src=s.image;im2.referrerPolicy='no-referrer';item.appendChild(im2)}
        var btns=el('div','btns');
        if(s.image)btns.appendChild(dl('Foto '+(i+1),s.image,'slide_'+(i+1)+'.jpg',false,true));
        if(s.live)btns.appendChild(dl('Live '+(i+1),s.live,'live_'+(i+1)+'.mp4',true,true));
        item.appendChild(btns);grid.appendChild(item);
      });
      sc.appendChild(grid);ttResult.appendChild(sc);
    }
  }
  async function ttFetch(){
    var u=ttUrl.value.trim();
    if(!u){ttStatus.textContent='masukkan tautan dulu.';return}
    ttGo.disabled=true;ttDot.className='dot run';ttStatus.textContent='mengambil…';ttResult.innerHTML='';
    try{
      var r=await fetch('/api/tiktok?url='+encodeURIComponent(u));
      var raw=await r.text();var d;
      try{d=JSON.parse(raw)}catch(e){ttDot.className='dot err';ttStatus.textContent='respon bukan JSON ('+r.status+')';return}
      if(!d.ok){ttDot.className='dot err';ttStatus.textContent='gagal: '+(d.error||'unknown');return}
      ttDot.className='dot ok';ttStatus.textContent='media ditemukan.';renderTt(d);
    }catch(e){ttDot.className='dot err';ttStatus.textContent='error: '+e}
    finally{ttGo.disabled=false}
  }
  ttGo.addEventListener('click',ttFetch);
  ttUrl.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();ttFetch()}});
})();
</script>
</body>
</html>`;

export const config = { maxDuration: 60 };

function parseHost(u){ try{ return new URL(u).hostname.replace(/^www\./,''); }catch{ return ''; } }
function cleanUrl(u){
  if(!u||typeof u!=='string')return null;
  try{
    const s=u.trim().replace(/^["']|["']$/g,'').replace(/&amp;/g,'&');
    if(!/^https?:\/\//i.test(s))return null;
    if(NOISE_RE.test(s))return null;
    return s;
  }catch{return null;}
}
function isExternal(c,h){const x=cleanUrl(c);if(!x)return false;const hh=parseHost(x);return hh&&hh!==h;}
function isDestination(c,h){
  const x=cleanUrl(c);if(!x||!isExternal(x,h))return false;
  if(FILE_HOST_RE.test(x))return true;
  if(/\/download\//i.test(x)||/\/file\//i.test(x)||/\/d\//i.test(x))return true;
  return false;
}
function extractFromHtml(html,base,orig){
  if(!html)return null;
  const metas=html.match(/<meta[^>]+http-equiv=["']?refresh["']?[^>]+content=["'][^"']*url=([^"'>\s]+)/gi)||[];
  for(const mt of metas){const mm=mt.match(/url=([^"'>\s]+)/i);if(mm){try{const u=cleanUrl(new URL(mm[1],base).href);if(u&&isDestination(u,orig))return u}catch{}}}
  const jss=html.match(/(?:location\.(?:href|replace)|window\.location)\s*[\(=]\s*["']([^"']+)["']/gi)||[];
  for(const js of jss){const mm=js.match(/["']([^"']+)["']/);if(mm){try{const u=cleanUrl(new URL(mm[1],base).href);if(u&&isDestination(u,orig))return u}catch{}}}
  const atb=html.match(/atob\(['"]([^'"]+)['"]\)/g)||[];
  for(const s of atb){const mm=s.match(/atob\(['"]([^'"]+)['"]\)/);if(mm){try{const dec=Buffer.from(mm[1],'base64').toString('utf8');const u=cleanUrl(dec);if(u&&isDestination(u,orig))return u}catch{}}}
  const all=html.match(/https?:\/\/[^\s'"<>\\]+/g)||[];
  for(const raw of all){const c=cleanUrl(raw);if(c&&isDestination(c,orig))return c}
  const hrefs=html.match(/href=["']([^"']+)["']/gi)||[];
  for(const h of hrefs){const mm=h.match(/href=["']([^"']+)["']/i);if(mm){try{const u=cleanUrl(new URL(mm[1],base).href);if(u&&isDestination(u,orig))return u}catch{}}}
  return null;
}

async function callSolver(url){
  if(!SOLVER_URL) throw new Error('SOLVER_URL belum diset');
  const r = await fetch(SOLVER_URL + '/v1', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cmd:'request.get',url:url,maxTimeout:55000}),signal:AbortSignal.timeout(58000)});
  if(!r.ok) throw new Error('solver HTTP '+r.status);
  const j = await r.json();
  if(j.status !== 'ok') throw new Error('solver: '+(j.message||j.status));
  return j.solution || {};
}

async function launchStealth(url){
  const browser = await puppeteer.launch({
    args: [...chromium.args,'--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--disable-blink-features=AutomationControlled','--window-size=390,844'],
    defaultViewport: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    executablePath: await chromium.executablePath(),
    headless: 'shell',
  });
  const page = await browser.newPage();
  await page.setUserAgent(UA);
  await page.setExtraHTTPHeaders({'Accept-Language':'id-ID,id;q=0.9,en;q=0.8','Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'});
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
    Object.defineProperty(navigator, 'plugins', { get: () => [1,2,3,4,5] });
    Object.defineProperty(navigator, 'languages', { get: () => ['id-ID','id','en'] });
    window.chrome = window.chrome || { runtime: {} };
    const _open = window.open;
    window.open = function(u) { try { if (u && String(u).startsWith('http')) window.__OPENED = String(u); } catch {} return window; };
    const _st = window.setTimeout;
    window.setTimeout = function(fn, t) { const a = [].slice.call(arguments, 2); const ms = (t && t > 1000) ? Math.min(t, 120) : t; return _st.apply(window, [fn, ms].concat(a)); };
    const _si = window.setInterval;
    window.setInterval = function(fn, t) { const a = [].slice.call(arguments, 2); const ms = (t && t > 1000) ? Math.min(t, 120) : t; return _si.apply(window, [fn, ms].concat(a)); };
    const _now = Date.now; let off = 0;
    Date.now = function(){ off += 3000; return _now() + off; };
    const _pn = performance.now.bind(performance);
    performance.now = function(){ off += 3000; return _pn() + off; };
    window.__m2l = function() {
      document.querySelectorAll('button,input,a,select,textarea').forEach(e => {try { e.disabled = false; e.removeAttribute('disabled'); e.removeAttribute('readonly'); e.style.pointerEvents = 'auto'; e.style.opacity = '1'; } catch {}});
      const K = ['continue','lanjut','next','buka','get link','download','proses','verify','klik','click','go','submit','lanjutkan','tujuan','获取','下一步','visit','here','ya','ok','setuju','saya setuju'];
      document.querySelectorAll('a,button,input[type=submit],input[type=button],[onclick]').forEach(el => {try { const t = ((el.innerText || el.value || '') + '').toLowerCase(); const href = (el.getAttribute && el.getAttribute('href')) || ''; if (/safefileku|mediafire|drive\.google|mega\.nz|sfile\.co|\/download\/|\/file\//i.test(href)) { el.click(); return; } for (const k of K) { if (t.includes(k)) { el.click(); break; } } } catch {}});
    };
    setInterval(() => { try { window.__m2l(); } catch {} }, 250);
  });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 18000 }).catch(() => {});
  return { browser, page };
}

export default async function handler(req, res){
  try{
    const u = new URL(req.url, 'http://localhost');
    if(!u.searchParams.get('url')){ res.setHeader('Content-Type','text/html; charset=utf-8'); return res.status(200).send(HTML); }
    const url = u.searchParams.get('url');
    if(!url||!/^https?:\/\//i.test(url)) return res.status(400).json({ ok:false, error:'invalid url' });
    const orig = parseHost(url);
    const hops = [url];
    let current = url;
    for(let i=0;i<5;i++){
      let r;
      try{ r = await fetch(current, {redirect:'manual',headers:{'User-Agent':UA,'Accept':'text/html,application/xhtml+xml,*/*','Accept-Language':'id-ID,id;q=0.9,en;q=0.8'},signal: AbortSignal.timeout(7000)}); }catch(e){ break; }
      if(r.status>=300&&r.status<400){ const loc = r.headers.get('location'); if(loc){ const next = new URL(loc,current).href; hops.push(next); if(parseHost(next)!==orig && isDestination(next,orig)){ return res.status(200).json({ ok:true, finalUrl:next, hops, via:'http-redirect' }); } current = next; continue; } }
      const html = await r.text();
      if(/(?:just a moment|attention required|cf-chl-opt)/i.test(html)) break;
      const hit = extractFromHtml(html, current, orig);
      if(hit) return res.status(200).json({ ok:true, finalUrl:hit, hops, via:'http-html' });
      break;
    }
    if(SOLVER_URL){ try{ const sol = await callSolver(current); if(sol.response){ const hit = extractFromHtml(sol.response, sol.url||current, orig); if(hit) return res.status(200).json({ ok:true, finalUrl:hit, hops, via:'solver-html' }); } if(sol.url && parseHost(sol.url)!==orig && isDestination(sol.url,orig)){ return res.status(200).json({ ok:true, finalUrl:sol.url, hops, via:'solver-url' }); } }catch(e){} }
    let browser;
    try{
      const launched = await launchStealth(current);
      browser = launched.browser; const page = launched.page;
      const requests = []; let captured = null;
      page.on('request', (r) => { try { const ru = r.url(); requests.push(ru); const c = cleanUrl(ru); if (c && isDestination(c, orig) && !captured) captured = c; } catch {} });
      page.on('response', (resp) => { try { const loc = resp.headers()['location']; if (loc) { let abs = loc; if (!/^https?:\/\//i.test(loc)) { try { abs = new URL(loc, resp.url()).href; } catch {} } const c = cleanUrl(abs); if (c && isDestination(c, orig) && !captured) captured = c; } } catch {} });
      page.on('popup', async (popup) => { try { const c = cleanUrl(popup.url()); if (c && isDestination(c, orig) && !captured) captured = c; } catch {} });
      const deadline = Date.now() + 38000; let finalUrl = null;
      while(Date.now() < deadline){
        try { if (page.isClosed()) break; } catch { break; }
        await new Promise(r => setTimeout(r, 300));
        if(captured){ finalUrl = captured; break; }
        try { const cur = cleanUrl(page.url()); if (cur && isDestination(cur, orig)) { finalUrl = cur; break; } } catch {}
        try { const opened = cleanUrl(await page.evaluate(() => window.__OPENED || null)); if (opened && isDestination(opened, orig)) { finalUrl = opened; break; } } catch {}
        try { const html = await page.content(); const hit = extractFromHtml(html, page.url(), orig); if (hit) { finalUrl = hit; break; } } catch {}
        try { const frames = page.frames(); for (const fr of frames) { try { if (fr.isDetached()) continue; const fUrl = cleanUrl(fr.url()); if (fUrl && isDestination(fUrl, orig)) { finalUrl = fUrl; break; } const fHtml = await fr.content(); const fHit = extractFromHtml(fHtml, fr.url(), orig); if (fHit) { finalUrl = fHit; break; } } catch {} } } catch {}
        if(finalUrl) break;
        try { await page.evaluate(() => { try { window.__m2l(); } catch {} }); } catch {}
      }
      await browser.close().catch(() => {});
      if(finalUrl) return res.status(200).json({ ok:true, finalUrl, hops, via:'puppeteer' });
      return res.status(200).json({ ok:false, error:'target tidak ditemukan', hops, lastUrl: requests[requests.length-1] || null });
    }catch(e){ if(browser) await browser.close().catch(() => {}); return res.status(500).json({ ok:false, error:String(e), hops }); }
  }catch(outer){ return res.status(500).json({ ok:false, error:'fatal: '+String(outer) }); }
}
