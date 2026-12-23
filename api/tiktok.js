import { Readable } from 'node:stream';

export const config = { maxDuration: 60 };

const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
const UA_OKHTTP = 'okhttp/4.9.0';
const PROXY_HOST_RE = /(tiktok|tiktokv|tiktokcdn|muscdn|byteoversea|ibytedtos|byteimg|ttwstatic|snssdk|akamaized|cdn|tiktokv\.eu|tiktokv\.us)/i;

function getList(x) {
  if (!x) return [];
  if (typeof x === 'string') return [x];
  if (Array.isArray(x)) return x.filter(s => typeof s === 'string' && s);
  if (Array.isArray(x.url_list)) return x.url_list.filter(Boolean);
  if (Array.isArray(x.urlList)) return x.urlList.filter(Boolean);
  if (typeof x.url === 'string') return [x.url];
  return [];
}

async function followShort(input) {
  let url = input;
  for (let i = 0; i < 5; i++) {
    if (/tiktok\.com\/(@[^/]+\/)?(video|photo)\/\d+/.test(url)) return url;
    let r;
    try {
      r = await fetch(url, { method: 'GET', redirect: 'manual', headers: { 'User-Agent': UA, 'Accept': 'text/html' } });
    } catch (e) { break; }
    const loc = r.headers.get('location');
    if (!loc) break;
    url = loc.startsWith('http') ? loc : new URL(loc, url).href;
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

async function fetchDetail(id) {
  const hosts = [
    'https://api16-normal-c-useast1a.tiktokv.com',
    'https://api22-normal-c-useast2a.tiktokv.com',
    'https://api16-normal-c-useast2a.tiktokv.com',
    'https://api19-normal-c-useast1a.tiktokv.com'
  ];
  const paths = [
    '/aweme/v1/feed/?aweme_id=' + id + '&version_code=230200&app_name=musical_ly&channel=googleplay&device_platform=android&device_type=Pixel%206&os_version=12&aid=1988',
    '/aweme/v1/aweme/detail/?aweme_id=' + id + '&version_code=230200&app_name=musical_ly&channel=googleplay&device_platform=android&device_type=Pixel%206&os_version=12&aid=1988'
  ];
  for (const h of hosts) {
    for (const p of paths) {
      try {
        const r = await fetch(h + p, { headers: { 'User-Agent': UA_OKHTTP, 'Accept': 'application/json' } });
        if (!r.ok) continue;
        const t = await r.text();
        if (!t || t[0] !== '{') continue;
        const j = JSON.parse(t);
        const d = j.aweme_detail || (j.aweme_list && j.aweme_list[0]);
        if (d) return d;
      } catch (e) {}
    }
  }
  try {
    const r = await fetch('https://www.tiktok.com/api/item/detail/?itemId=' + id + '&aid=1988', {
      headers: { 'User-Agent': UA, 'Accept': 'application/json', 'Referer': 'https://www.tiktok.com/' }
    });
    if (r.ok) {
      const j = await r.json();
      if (j.itemInfo && j.itemInfo.itemStruct) return j.itemInfo.itemStruct;
    }
  } catch (e) {}
  return null;
}

function normalize(a) {
  const out = { title: a.desc || a.title || '', author: {}, video: null, audio: null, cover: null, musicTitle: '', musicAuthor: '', slides: [] };
  const au = a.author || {};
  out.author = {
    nickname: au.nickname || au.uniqueId || au.unique_id || '',
    username: au.unique_id || au.uniqueId || '',
    avatar: getList(au.avatar_large)[0] || getList(au.avatarLarger)[0] || getList(au.avatar_medium)[0] || getList(au.avatarMedium)[0] || getList(au.avatar_thumb)[0] || null
  };
  const v = a.video || {};
  let vurl = getList(v.play_addr)[0] || getList(v.playAddr)[0] || getList(v.download_addr)[0] || getList(v.downloadAddr)[0];
  if (!vurl && Array.isArray(v.bit_rate)) {
    for (const br of v.bit_rate) {
      const u = getList(br.play_addr)[0] || getList(br.playAddr)[0];
      if (u) { vurl = u; break; }
    }
  }
  if (vurl) out.video = vurl;
  out.cover = getList(v.cover)[0] || getList(v.originCover)[0] || getList(v.origin_cover)[0] || getList(v.dynamicCover)[0] || null;
  const m = a.music || {};
  out.audio = getList(m.play_url)[0] || getList(m.playUrl)[0] || null;
  out.musicTitle = m.title || '';
  out.musicAuthor = m.author || '';
  const ip = a.image_post_info || a.imagePost;
  if (ip) {
    const imgs = ip.images || ip.imagePostImages || [];
    if (Array.isArray(imgs)) {
      for (const im of imgs) {
        const imgUrl = getList(im.display_image)[0] || getList(im.displayImage)[0] || getList(im.owner_watermark_image)[0] || getList(im.imageURL)[0] || getList(im.thumbnail)[0] || null;
        let live = null;
        const vv = im.video || im.videoInfo || null;
        if (vv) {
          live = getList(vv.play_addr)[0] || getList(vv.playAddr)[0] || getList(vv.download_addr)[0] || getList(vv.downloadAddr)[0] || null;
        }
        if (imgUrl || live) out.slides.push({ image: imgUrl, live: live });
      }
    }
  }
  return out;
}

export default async function handler(req, res) {
  const u = new URL(req.url, 'http://localhost');

  // ── Proxy download ──
  const proxyTarget = u.searchParams.get('proxy');
  if (proxyTarget) {
    if (!/^https?:\/\//i.test(proxyTarget) || !PROXY_HOST_RE.test(proxyTarget)) {
      return res.status(400).json({ ok: false, error: 'host not allowed' });
    }
    const filenameRaw = u.searchParams.get('filename') || 'tiktok_media';
    const safeName = filenameRaw.replace(/[^a-zA-Z0-9._-]/g, '_');
    try {
      const r = await fetch(proxyTarget, {
        headers: { 'User-Agent': UA, 'Referer': 'https://www.tiktok.com/', 'Accept': '*/*' }
      });
      if (!r.ok) return res.status(r.status).end();
      res.setHeader('Content-Type', r.headers.get('content-type') || 'application/octet-stream');
      res.setHeader('Content-Disposition', 'attachment; filename="' + safeName + '"');
      res.setHeader('Cache-Control', 'no-store');
      if (r.body) {
        Readable.fromWeb(r.body).pipe(res);
      } else {
        res.end();
      }
    } catch (e) {
      return res.status(500).json({ ok: false, error: String(e) });
    }
    return;
  }

  // ── Metadata ──
  const input = u.searchParams.get('url');
  if (!input || !/^https?:\/\//i.test(input)) {
    return res.status(400).json({ ok: false, error: 'invalid url' });
  }
  try {
    const longUrl = await followShort(input);
    const id = parseId(longUrl);
    if (!id) return res.status(200).json({ ok: false, error: 'aweme id tidak ditemukan', longUrl });
    const detail = await fetchDetail(id);
    if (!detail) return res.status(200).json({ ok: false, error: 'gagal mengambil detail', awemeId: id });
    const data = normalize(detail);
    data.ok = true;
    data.awemeId = id;
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e) });
  }
}
