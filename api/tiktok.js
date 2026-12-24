export const config = { maxDuration: 60 };

const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
const PROXY_HOST_RE = /(tiktok|tiktokv|tiktokcdn|muscdn|byteoversea|ibytedtos|byteimg|ttwstatic|snssdk|tikwm|akamaized|cloudfront|amazonaws|musical\.ly)/i;

function absUrl(u) {
  if (!u || typeof u !== 'string') return null;
  if (u.startsWith('http')) return u;
  if (u.startsWith('//')) return 'https:' + u;
  if (u.startsWith('/')) return 'https://www.tikwm.com' + u;
  return u;
}

async function followShort(input) {
  let url = input;
  for (let i = 0; i < 6; i++) {
    if (/tiktok\.com\/(@[^/]+\/)?(video|photo)\/\d+/.test(url)) return url;
    try {
      const r = await fetch(url, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'User-Agent': UA, 'Accept': 'text/html' },
        signal: AbortSignal.timeout(9000)
      });
      const loc = r.headers.get('location');
      if (!loc) break;
      url = loc.startsWith('http') ? loc : new URL(loc, url).href;
    } catch (e) { break; }
  }
  return url;
}

function parseId(url) {
  let m = url.match(/\/(?:video|photo)\/(\d+)/);
  if (m) return m[1];
  m = url.match(/[?&]aweme_id=(\d+)/);
  if (m) return m[1];
  m = url.match(/[?&]item_id=(\d+)/);
  if (m) return m[1];
  return null;
}

async function tryTikwm(longUrl) {
  const bases = [
    'https://www.tikwm.com/api/?url=',
    'https://tikwm.com/api/?url='
  ];
  for (const base of bases) {
    try {
      const r = await fetch(base + encodeURIComponent(longUrl), {
        headers: { 'User-Agent': UA, 'Accept': 'application/json' },
        signal: AbortSignal.timeout(12000)
      });
      if (!r.ok) continue;
      const t = await r.text();
      if (!t || t[0] !== '{') continue;
      const j = JSON.parse(t);
      if (!j || !j.data) continue;
      const d = j.data;
      const out = {
        ok: true,
        source: 'tikwm',
        title: d.title || '',
        author: {
          nickname: (d.author && d.author.nickname) || '',
          username: (d.author && (d.author.unique_id || d.author.uniqueId)) || '',
          avatar: absUrl((d.author && d.author.avatar) || null)
        },
        video: absUrl(d.play || d.hdplay || d.wmplay || null),
        audio: absUrl(d.music || null),
        cover: absUrl(d.cover || d.origin_cover || null),
        musicTitle: (d.music_info && d.music_info.title) || '',
        musicAuthor: (d.music_info && d.music_info.author) || '',
        slides: []
      };
      if (Array.isArray(d.images) && d.images.length) {
        d.images.forEach(u => {
          if (typeof u === 'string') out.slides.push({ image: absUrl(u), live: null });
        });
      }
      if (d.image_post_info && Array.isArray(d.image_post_info.images)) {
        d.image_post_info.images.forEach(im => {
          const imgUrl = (im.display_image && im.display_image.url_list && im.display_image.url_list[0]) ||
                        (im.displayImage && im.displayImage.urlList && im.displayImage.urlList[0]) ||
                        (im.thumbnail && im.thumbnail.url_list && im.thumbnail.url_list[0]) ||
                        null;
          const vv = im.video || im.videoInfo;
          let live = null;
          if (vv) {
            live = (vv.play_addr && vv.play_addr.url_list && vv.play_addr.url_list[0]) ||
                   (vv.playAddr && vv.playAddr.urlList && vv.playAddr.urlList[0]) || null;
          }
          if (imgUrl || live) out.slides.push({ image: absUrl(imgUrl), live: absUrl(live) });
        });
      }
      if (out.video || out.audio || out.slides.length || out.author.avatar) return out;
    } catch (e) {}
  }
  return null;
}

async function tryNative(awemeId) {
  const hosts = [
    'https://api16-normal-c-useast1a.tiktokv.com',
    'https://api22-normal-c-useast2a.tiktokv.com',
    'https://api16-normal-c-useast2a.tiktokv.com',
    'https://api19-normal-c-useast1a.tiktokv.com'
  ];
  for (const host of hosts) {
    try {
      const apiUrl = host + '/aweme/v1/feed/?aweme_id=' + awemeId + '&version_code=230200&app_name=musical_ly&channel=googleplay&device_platform=android&device_type=Pixel%206&os_version=12&aid=1988';
      const r = await fetch(apiUrl, {
        headers: { 'User-Agent': 'okhttp/4.9.0', 'Accept': 'application/json' },
        signal: AbortSignal.timeout(12000)
      });
      if (!r.ok) continue;
      const t = await r.text();
      if (!t || t[0] !== '{') continue;
      const j = JSON.parse(t);
      const detail = j.aweme_detail || (j.aweme_list && j.aweme_list[0]);
      if (!detail) continue;

      const author = detail.author || {};
      const video = detail.video || {};
      const music = detail.music || {};

      const playList = (video.play_addr && video.play_addr.url_list) ||
                       (video.playAddr && video.playAddr.urlList) || [];
      const dlList = (video.download_addr && video.download_addr.url_list) ||
                     (video.downloadAddr && video.downloadAddr.urlList) || [];
      const avatarList = (author.avatar_large && author.avatar_large.url_list) ||
                         (author.avatar_medium && author.avatar_medium.url_list) ||
                         (author.avatar_thumb && author.avatar_thumb.url_list) || [];
      const musicList = (music.play_url && music.play_url.url_list) ||
                        (music.playUrl && music.playUrl.urlList) || [];
      const coverList = (video.cover && video.cover.url_list) ||
                        (video.origin_cover && video.origin_cover.url_list) || [];

      const slides = [];
      const imgPost = detail.image_post_info || detail.imagePost;
      if (imgPost) {
        const imgs = imgPost.images || imgPost.imagePostImages || [];
        for (const im of imgs) {
          const imgUrl = (im.display_image && im.display_image.url_list && im.display_image.url_list[0]) ||
                         (im.displayImage && im.displayImage.urlList && im.displayImage.urlList[0]) ||
                         (im.thumbnail && im.thumbnail.url_list && im.thumbnail.url_list[0]) || null;
          let live = null;
          const vv = im.video || im.videoInfo;
          if (vv) {
            live = (vv.play_addr && vv.play_addr.url_list && vv.play_addr.url_list[0]) ||
                   (vv.playAddr && vv.playAddr.urlList && vv.playAddr.urlList[0]) || null;
          }
          if (imgUrl || live) slides.push({ image: absUrl(imgUrl), live: absUrl(live) });
        }
      }

      const out = {
        ok: true,
        source: 'native',
        title: detail.desc || detail.title || '',
        author: {
          nickname: author.nickname || '',
          username: author.unique_id || author.uniqueId || '',
          avatar: absUrl(avatarList[0] || null)
        },
        video: absUrl(playList[0] || dlList[0] || null),
        audio: absUrl(musicList[0] || null),
        cover: absUrl(coverList[0] || null),
        musicTitle: music.title || '',
        musicAuthor: music.author || '',
        slides: slides
      };
      if (out.video || out.audio || out.slides.length || out.author.avatar) return out;
    } catch (e) {}
  }
  return null;
}

export default async function handler(req, res) {
  try {
    const u = new URL(req.url, 'http://localhost');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    if (req.method === 'OPTIONS') return res.status(200).end();

    // ── Proxy download ──
    const proxyTarget = u.searchParams.get('proxy');
    if (proxyTarget) {
      if (!/^https?:\/\//i.test(proxyTarget) || !PROXY_HOST_RE.test(proxyTarget)) {
        return res.status(400).json({ ok: false, error: 'host not allowed' });
      }
      const safeName = (u.searchParams.get('filename') || 'tiktok_media').replace(/[^a-zA-Z0-9._-]/g, '_');
      try {
        const r = await fetch(proxyTarget, {
          headers: { 'User-Agent': UA, 'Referer': 'https://www.tiktok.com/', 'Accept': '*/*' },
          redirect: 'follow',
          signal: AbortSignal.timeout(28000)
        });
        if (!r.ok) return res.status(r.status).json({ ok: false, error: 'upstream ' + r.status });
        res.setHeader('Content-Type', r.headers.get('content-type') || 'application/octet-stream');
        res.setHeader('Content-Disposition', 'attachment; filename="' + safeName + '"');
        res.setHeader('Cache-Control', 'no-store');
        if (r.body) {
          const reader = r.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            res.write(Buffer.from(value));
          }
          res.end();
        } else {
          res.end(Buffer.from(await r.arrayBuffer()));
        }
      } catch (e) {
        try { res.status(500).json({ ok: false, error: String(e) }); } catch (e2) {}
      }
      return;
    }

    // ── Metadata ──
    const input = u.searchParams.get('url');
    if (!input || !/^https?:\/\//i.test(input)) {
      return res.status(400).json({ ok: false, error: 'invalid url' });
    }

    const longUrl = await followShort(input);
    const id = parseId(longUrl) || parseId(input);

    // Try tikwm first (paling reliable untuk no-watermark)
    let data = await tryTikwm(longUrl);

    // Fallback native
    if (!data && id) data = await tryNative(id);

    if (!data) {
      return res.status(200).json({
        ok: false,
        error: 'tidak dapat mengambil data video. coba link lain.',
        awemeId: id,
        longUrl: longUrl
      });
    }

    data.awemeId = id;
    data.longUrl = longUrl;
    return res.status(200).json(data);
  } catch (outer) {
    try { return res.status(500).json({ ok: false, error: 'fatal: ' + String(outer) }); } catch (e) { return; }
  }
}
