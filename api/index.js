import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';

const TARGET_RE = /(safefileku\.com|mediafire\.com|drive\.google\.com|mega\.nz|dropbox\.com|pixeldrain\.com|gofile\.io|zippyshare\.com|\/download\/|\/file\/)/i;

const HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>M2L Bypass</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:system-ui;background:#0f172a;color:#e2e8f0;padding:16px}
h1{font-size:18px;margin:0 0 12px;color:#38bdf8}
input{width:100%;padding:12px;border:1px solid #334155;border-radius:8px;font:inherit;background:#1e293b;color:#fff;margin-bottom:8px}
button{width:100%;padding:12px;border:0;border-radius:8px;background:#0ea5e9;color:#fff;font:inherit;font-weight:700;cursor:pointer}
button:disabled{opacity:.5}
#status{margin-top:12px;font-size:13px;color:#94a3b8}
#result{margin-top:8px;padding:12px;background:#1e293b;border-radius:8px;color:#38bdf8;font-weight:700;word-break:break-all;font-size:13px;min-height:20px;border:1px solid #334155}
#result a{color:#38bdf8}
#log{margin-top:12px;font-family:monospace;font-size:11px;color:#64748b;white-space:pre-wrap;max-height:220px;overflow:auto;background:#1e293b;padding:8px;border-radius:8px}
</style>
</head>
<body>
<h1>M2L Bypass</h1>
<input id="url" value="https://move2link.co/RedfingerMenu" placeholder="https://move2link.co/...">
<button id="go">Bypass Sekarang</button>
<div id="status">Siap.</div>
<div id="result">Hasil: -</div>
<div id="log"></div>
<script>
const $ = s => document.querySelector(s);
$('#go').addEventListener('click', async () => {
  const url = $('#url').value.trim();
  if (!url) return;
  const btn = $('#go');
  btn.disabled = true;
  $('#status').textContent = 'Memproses... tunggu 15-45 detik';
  $('#result').textContent = 'Hasil: -';
  $('#log').textContent = '';
  const t0 = Date.now();
  try {
    const r = await fetch('/api/index?url=' + encodeURIComponent(url));
    const data = await r.json();
    const dt = ((Date.now() - t0) / 1000).toFixed(1);
    if (data.ok && data.finalUrl) {
      $('#status').textContent = 'Selesai dalam ' + dt + 's';
      $('#result').innerHTML = 'Hasil: <a href="' + data.finalUrl + '" target="_blank" rel="noopener">' + data.finalUrl + '</a>';
      try { await navigator.clipboard.writeText(data.finalUrl); } catch {}
    } else {
      $('#status').textContent = 'Gagal (' + dt + 's): ' + (data.error || 'unknown');
      $('#log').textContent = JSON.stringify(data, null, 2);
    }
  } catch (e) {
    $('#status').textContent = 'Error: ' + e;
  } finally {
    btn.disabled = false;
  }
});
</script>
</body>
</html>`;

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  const u = new URL(req.url, 'http://localhost');
  if (!u.searchParams.get('url')) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(HTML);
  }

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const url = u.searchParams.get('url');
  if (!url || !/^https?:\/\//i.test(url)) {
    return res.status(400).json({ ok: false, error: 'invalid url' });
  }

  let browser;
  const requests = [];
  let captured = null;

  try {
    browser = await puppeteer.launch({
      args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
      defaultViewport: { width: 412, height: 915, isMobile: true, hasTouch: true },
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    });

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36');
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8' });

    page.on('request', (r) => {
      const ru = r.url();
      requests.push(ru);
      if (!ru.includes('move2link.co') && TARGET_RE.test(ru) && !captured) captured = ru;
    });

    page.on('response', (resp) => {
      const loc = resp.headers()['location'];
      if (loc && !loc.includes('move2link.co') && TARGET_RE.test(loc) && !captured) {
        captured = loc.startsWith('http') ? loc : new URL(loc, resp.url()).href;
      }
    });

    page.on('popup', async (popup) => {
      try {
        const pu = popup.url();
        if (pu && !pu.includes('move2link.co') && TARGET_RE.test(pu) && !captured) captured = pu;
      } catch {}
    });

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
        try { if (u && String(u).startsWith('http')) window.__M2L_OPENED = u; } catch {}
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
      const K = ['continue','lanjut','next','buka','get link','download','proses','verify','klik','click','go','submit','lanjutkan','tujuan','获取','下一步','visit','here'];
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

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});

    const deadline = Date.now() + 45000;
    let finalUrl = null;

    while (Date.now() < deadline) {
      await new Promise(r => setTimeout(r, 400));

      const cur = page.url();
      if (cur && !cur.includes('move2link.co') && TARGET_RE.test(cur)) {
        finalUrl = cur; break;
      }
      if (captured) { finalUrl = captured; break; }

      const opened = await page.evaluate(() => window.__M2L_OPENED || null).catch(() => null);
      if (opened && !opened.includes('move2link.co') && TARGET_RE.test(opened)) {
        finalUrl = opened; break;
      }

      const domUrl = await page.evaluate(() => {
        try {
          const h = document.documentElement.innerHTML;
          const re = /https?:\/\/[^\s'"<>]+/g;
          let m;
          while ((m = re.exec(h))) {
            const x = m[0];
            if (x.indexOf('move2link') === -1 &&
                /(safefileku|mediafire|drive\.google|mega\.nz|dropbox|pixeldrain|gofile|\/download\/|\/file\/)/i.test(x)) return x;
          }
          for (const a of document.querySelectorAll('a[href]')) {
            const h2 = a.href;
            if (h2 && !h2.includes('move2link') && /(safefileku|mediafire|drive\.google|mega\.nz|\/download\/|\/file\/)/i.test(h2)) return h2;
          }
          const atb = h.match(/atob\(['"]([^'"]+)['"]\)/g) || [];
          for (const s of atb) {
            const mm = s.match(/atob\(['"]([^'"]+)['"]\)/);
            if (mm) {
              try {
                const dec = atob(mm[1]);
                if (dec.startsWith('http') && !dec.includes('move2link') &&
                    /(safefileku|mediafire|drive\.google|mega\.nz|\/download\/|\/file\/)/i.test(dec)) return dec;
              } catch {}
            }
          }
          const metas = document.querySelectorAll('meta[http-equiv="refresh"]');
          for (const mt of metas) {
            const c = mt.getAttribute('content') || '';
            const mm = c.match(/url=(.+)$/i);
            if (mm && !mm[1].includes('move2link') && /(safefileku|mediafire|drive\.google|mega\.nz|\/download\/)/i.test(mm[1])) return mm[1];
          }
          return null;
        } catch { return null; }
      }).catch(() => null);

      if (domUrl) { finalUrl = domUrl; break; }

      for (const fr of page.frames()) {
        if (fr === page.mainFrame()) continue;
        const fUrl = fr.url();
        if (fUrl && !fUrl.includes('move2link.co') && TARGET_RE.test(fUrl)) {
          finalUrl = fUrl; break;
        }
        const fHit = await fr.evaluate(() => {
          try {
            const h = document.documentElement.innerHTML;
            const re = /https?:\/\/[^\s'"<>]+/g; let m;
            while ((m = re.exec(h))) {
              const x = m[0];
              if (x.indexOf('move2link') === -1 && /(safefileku|mediafire|drive\.google|mega\.nz|\/download\/|\/file\/)/i.test(x)) return x;
            }
            const a = document.querySelector('a[href]');
            if (a && a.href && !a.href.includes('move2link') && /(safefileku|mediafire|drive\.google|mega\.nz|\/download\/)/i.test(a.href)) return a.href;
            return null;
          } catch { return null; }
        }).catch(() => null);
        if (fHit) { finalUrl = fHit; break; }
      }
      if (finalUrl) break;

      await page.evaluate(() => { try { window.__m2l_unblock(); window.__m2l_autoklik(); } catch {} }).catch(() => {});
      for (const fr of page.frames()) {
        await fr.evaluate(() => { try { if (window.__m2l_unblock) { window.__m2l_unblock(); window.__m2l_autoklik(); } } catch {} }).catch(() => {});
      }
    }

    await browser.close().catch(() => {});

    if (finalUrl) {
      return res.status(200).json({ ok: true, finalUrl, requests: requests.slice(-15) });
    }

    return res.status(200).json({
      ok: false,
      error: 'target not found',
      lastUrl: requests[requests.length - 1] || null,
      requests: requests.slice(-15),
    });
  } catch (e) {
    if (browser) await browser.close().catch(() => {});
    return res.status(500).json({ ok: false, error: String(e) });
  }
}
