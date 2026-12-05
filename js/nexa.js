// Adaptor API kedua (Nexa, api.nexadev.my.id). Setiap endpoint punya bentuk JSON sendiri,
// jadi tiap hasil diubah ke bentuk standar Zippy: { title, author, size, thumbnail, downloads[], tracks[] }.
// downloads: { url, kind: video|audio|image|file, badge, type }   tracks: { url, title, artist, thumbnail, kind, page }
import { CONFIG } from "./config.js";

// Pengaturan Nexa. Bisa ditimpa lewat CONFIG.nexa di config.js (tidak wajib).
export const NEXA = { baseUrl: "https://api.nexadev.my.id/", apiKey: "", ...(CONFIG.nexa || {}) };

const isHttp = (u) => typeof u === "string" && /^https?:\/\//i.test(u);
const clean = (s) => (typeof s === "string" ? s.trim() : "");
const dl = (url, kind, badge) => ({ url, kind, badge, type: kind });
const empty = () => ({ title: "", author: "", size: "", thumbnail: "", downloads: [], tracks: [] });
const body = (raw) => (raw && typeof raw.data === "object" && !Array.isArray(raw.data) ? raw.data : raw && raw.result) || {};

const ADAPT = {
  // /api/snaptik/ -> { title, thumbnail, download_links: [{ type, url }] }
  tiktok(raw) {
    const out = empty();
    out.title = clean(raw.title);
    out.thumbnail = clean(raw.thumbnail);
    out.downloads = (raw.download_links || [])
      .filter((l) => isHttp(l && l.url))
      .map((l) => {
        const label = String(l.type || "");
        if (/mp3|audio/i.test(label)) return dl(l.url, "audio", "MP3");
        if (/watermark/i.test(label) && !/no/i.test(label)) return dl(l.url, "video", "WM");
        return dl(l.url, "video", /\bhd\b/i.test(label) ? "HD" : "SD");
      });
    return out;
  },

  // /api/ig -> { result: { urls: [..] } } ; link berisi sf=mp3 adalah audio
  instagram(raw) {
    const out = empty();
    const urls = (raw.result && raw.result.urls) || [];
    out.downloads = urls.filter(isHttp).map((u) => (/[?&]sf=mp3\b/.test(u) ? dl(u, "audio", "MP3") : dl(u, "video", "HD 2")));
    return out;
  },

  // /api/sanapsave -> { ok, meta, media: { video[], image[], audio[] } } (Instagram via SnapSave)
  sanapsave(raw) {
    const out = empty();
    const m = raw.media || {};
    const meta = raw.meta || {};
    out.title = clean(meta.caption);
    const au = clean(meta.author);
    out.author = au && au !== "media" ? au : "";
    const pick = (arr) => (Array.isArray(arr) ? arr.filter((x) => isHttp(x && x.url)) : []);
    const videos = pick(m.video), images = pick(m.image), audios = pick(m.audio);
    out.thumbnail = images[0] ? images[0].url : "";
    videos.forEach((v) => out.downloads.push(dl(v.url, "video", "HD")));
    audios.forEach((a) => out.downloads.push(dl(a.url, "audio", "MP3")));
    if (!videos.length) images.forEach((i) => out.downloads.push(dl(i.url, "image", "JPG")));
    return out;
  },

  // /api/igstories?username= -> { data: [{ type: "mp4"|"jpg", url }] }  (semua Story aktif akun itu)
  igstories(raw, url) {
    const out = empty();
    const user = (/instagram\.com\/(?:stories\/)?([A-Za-z0-9._]+)/i.exec(url || "") || [])[1] || "";
    out.title = user ? "Story @" + user : "Story";
    out.author = user;
    const list = Array.isArray(raw.data) ? raw.data : [];
    list.filter((x) => isHttp(x && x.url)).forEach((x, i) => {
      const video = /mp4|video/i.test(String(x.type || ""));
      out.downloads.push(dl(x.url, video ? "video" : "image", "Story " + (i + 1)));
    });
    return out;
  },

  // /api/fb -> { data: [{ quality: "HD"|"SD", url }] }
  facebook(raw) {
    const out = empty();
    out.downloads = (Array.isArray(raw.data) ? raw.data : [])
      .filter((d) => isHttp(d && d.url))
      .map((d) => dl(d.url, "video", clean(d.quality).toUpperCase() || "HD"));
    return out;
  },

  // /api/ytmp4 -> { title, thumbnail, channel, data: { quality, size, extension, url } }
  youtube(raw) {
    const out = empty();
    const d = body(raw);
    out.title = clean(raw.title);
    out.author = clean(raw.channel);
    out.thumbnail = clean(raw.thumbnail);
    out.size = clean(d.size);
    if (isHttp(d.url)) {
      const audio = /^(mp3|m4a|aac|opus|wav)$/i.test(clean(d.extension));
      out.downloads = [dl(d.url, audio ? "audio" : "video", audio ? "MP3" : clean(d.quality) || "MP4")];
    }
    return out;
  },

  // /api/spotify -> { data: { title, artist, thumbnail, url } }
  spotify(raw) {
    const out = empty();
    const d = body(raw);
    out.title = clean(d.title);
    out.author = clean(d.artist);
    out.thumbnail = clean(d.thumbnail);
    if (isHttp(d.url)) out.downloads = [dl(d.url, "audio", "MP3")];
    return out;
  },

  // /api/spotifypl -> { data: { cover, title }, tracks: [{ cover, title, artists, url: halaman lagu }] }
  // Link tiap lagu hanyalah halaman Spotify; file audionya diambil saat tombol Unduh ditekan (page: true).
  spotifypl(raw) {
    const out = empty();
    const d = body(raw);
    out.title = clean(d.title);
    out.thumbnail = clean(d.cover);
    out.tracks = (raw.tracks || [])
      .filter((tr) => isHttp(tr && tr.url))
      .map((tr) => ({
        url: tr.url,
        title: clean(tr.title),
        artist: clean(tr.artists),
        thumbnail: clean(tr.cover),
        type: "audio",
        kind: "audio",
        page: true,
      }));
    return out;
  },

  // /api/applemusic -> { data: { title, thumbnail, audio: { size, url } } }
  applemusic(raw) {
    const out = empty();
    const d = body(raw);
    out.title = clean(d.title);
    out.thumbnail = clean(d.thumbnail);
    const a = d.audio || {};
    out.size = clean(a.size);
    if (isHttp(a.url)) out.downloads = [dl(a.url, "audio", "MP3")];
    return out;
  },

  // /api/mediafire -> { result: { filename, extension, filesize, download_url } }
  mediafire(raw) {
    const out = empty();
    const r = body(raw);
    out.title = clean(r.filename);
    out.size = clean(r.filesize);
    if (isHttp(r.download_url)) out.downloads = [dl(r.download_url, "file", clean(r.extension).toUpperCase() || "FILE")];
    return out;
  },

  // /api/pin -> { data: { user, post, content: { images[], videos[] }, video_url, download_url } }
  pinterest(raw) {
    const out = empty();
    const d = body(raw);
    const post = d.post || {};
    const title = clean(post.title);
    out.title = /^\(no title\)$/i.test(title) ? clean(post.description) : title;
    out.author = clean(d.user && d.user.username);
    const content = d.content || {};
    const images = Array.isArray(content.images) ? content.images : [];
    const orig = images.find((i) => i && i.name === "orig" && isHttp(i.url)) || images.filter((i) => isHttp(i && i.url)).pop();
    const photo = (orig && orig.url) || clean(d.image_url) || clean(d.download_url);
    const video = clean(d.video_url) || clean(content.videos && content.videos[0] && content.videos[0].url);
    out.thumbnail = photo;
    if (isHttp(video)) out.downloads.push(dl(video, "video", "HD"));
    else if (isHttp(photo)) out.downloads.push(dl(photo, "image", "JPG"));
    return out;
  },
};

const one = (ep, adapt, params) => [{ ep, adapt, ...(params ? { params } : {}) }];

// Panggilan Nexa untuk satu platform (null = Nexa tidak dipakai untuk platform/tautan ini).
export function nexaPlan(platformId, url) {
  switch (platformId) {
    case "tiktok": return one("api/snaptik/", ADAPT.tiktok);
    case "instagram": {
      // link profil (instagram.com/username) = semua Story aktif akun itu
      const profile = /instagram\.com\/([A-Za-z0-9._]+)\/?(?:[?#].*)?$/i.exec(url);
      if (profile && !/^(p|reel|reels|tv|stories|explore|accounts|s|direct)$/i.test(profile[1])) {
        return [{ ep: "api/igstories/", adapt: ADAPT.igstories, params: { username: profile[1] } }];
      }
      const calls = [{ ep: "api/sanapsave", adapt: ADAPT.sanapsave }, { ep: "api/ig", adapt: ADAPT.instagram }];
      const story = /instagram\.com\/stories\/([^/?#]+)/i.exec(url);
      if (story && story[1] !== "highlights") calls.unshift({ ep: "api/igstories/", adapt: ADAPT.igstories, params: { username: story[1] } });
      return calls;
    }
    case "facebook": return one("api/fb", ADAPT.facebook);
    case "youtube":
      if (/youtube\.com\/(post|playlist)/i.test(url)) return null;
      return one("api/ytmp4", ADAPT.youtube, { type: "video", quality: CONFIG.ytQuality + "p" });
    case "spotify": return /\/playlist\//i.test(url) ? one("api/spotifypl", ADAPT.spotifypl) : one("api/spotify", ADAPT.spotify);
    case "applemusic": return one("api/applemusic", ADAPT.applemusic);
    case "mediafire": return one("api/mediafire", ADAPT.mediafire);
    case "pinterest": return one("api/pin", ADAPT.pinterest);
    default: return null;
  }
}
