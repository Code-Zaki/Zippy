import { CONFIG } from "./config.js";
import { detectPlatform } from "./platforms.js";

export class ZippyError extends Error {
  constructor(key, vars) {
    super(key);
    this.key = key;
    this.vars = vars;
  }
}

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

export function isValidUrl(value) {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

function pickText(source, keys) {
  if (!source || typeof source !== "object") return "";
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  for (const value of Object.values(source)) {
    if (value && typeof value === "object") {
      const result = pickText(value, keys);
      if (result) return result;
    }
  }
  return "";
}

const cleanAuthor = (name) => (/nexadev/i.test(name) ? "" : name);

function extractResolution(rawText) {
  if (!rawText) return "";
  const text = String(rawText).toLowerCase();
  const m = text.match(/\b(2160|1440|1080|720|480|360|240)p?\b/);
  if (m) return m[1] + "p";
  if (/\b4k\b/.test(text)) return "2160p";
  if (/\b(fhd|full[_\s-]?hd)\b/.test(text)) return "1080p";
  if (/\bhd\b/.test(text)) return "720p";
  if (/\bsd\b/.test(text)) return "480p";
  if (/no[_\s-]?watermark|nowm/.test(text)) return "HD";
  if (/watermark|\bwm\b/.test(text)) return "WM";
  return "";
}

const BAD_EXT = new Set(["html", "htm", "php", "aspx", "asp", "jsp", "json", "do", "cgi"]);
export function extFromUrl(url) {
  try {
    const m = new URL(url).pathname.match(/\.([a-z0-9]{2,5})$/i);
    const ext = m ? m[1].toLowerCase() : "";
    return ext && !BAD_EXT.has(ext) ? ext : "";
  } catch {
    return "";
  }
}

const AUDIO_EXT = /^(mp3|m4a|aac|wav|ogg|opus|flac)$/;
const IMAGE_EXT = /^(jpe?g|png|webp|gif|avif|bmp)$/;
const VIDEO_EXT = /^(mp4|webm|mov|mkv|m3u8|flv|avi)$/;

function classify(item, platform) {
  const ext = extFromUrl(item.url);
  if (AUDIO_EXT.test(ext)) return "audio";
  if (IMAGE_EXT.test(ext)) return "image";
  if (VIDEO_EXT.test(ext)) return "video";
  const hint = [item.type, item.quality, item.label].filter(Boolean).join(" ").toLowerCase();
  if (/audio|mp3|m4a|music|sound/.test(hint)) return "audio";
  if (/image|photo|jpg|jpeg|png|webp/.test(hint)) return "image";
  if (/video|mp4|\bhd\b|\bsd\b|nowm|watermark|\d{3,4}p/.test(hint)) return "video";
  return platform?.kind || "video";
}

// [kunci nama, badge] untuk satu opsi unduhan
export function describeOption(item) {
  if (item.kind === "audio") {
    const e = extFromUrl(item.url);
    return ["dl.mp3", AUDIO_EXT.test(e) ? e.toUpperCase() : "MP3"];
  }
  if (item.kind === "image") return ["dl.photo", extFromUrl(item.url).toUpperCase() || "IMG"];
  if (item.kind === "video") {
    const res = extractResolution([item.type, item.quality, item.label].filter(Boolean).join(" ")) || extractResolution(item.url);
    return ["dl.mp4", res || "HD"];
  }
  return ["dl.file", extFromUrl(item.url).toUpperCase() || "FILE"];
}

const NOT_DOWNLOAD_KEY = /cover|thumb|image|avatar|poster|photo|profile|slide/i;

function toUrls(value) {
  if (typeof value === "string") return isValidUrl(value) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(toUrls);
  if (isObject(value)) return toUrls(value.url || value.link || value.download || value.href || "");
  return [];
}

function collectDownloads(info, kind, depth = 0) {
  const found = [];
  for (const [key, value] of Object.entries(info)) {
    if (NOT_DOWNLOAD_KEY.test(key)) continue;
    const urls = toUrls(value);
    if (urls.length) {
      const q = extractResolution(key) || (isObject(value) ? extractResolution(value.quality || value.resolution || value.label) : "");
      const type = /mp3|audio|music|sound/i.test(key)
        ? "audio"
        : /watermark|\bwm\b/i.test(key) && !/no/i.test(key) ? "watermark" : q || kind || "mp4";
      urls.forEach((url) => found.push({ url, type, quality: q }));
    } else if (isObject(value) && depth < 3) {
      found.push(...collectDownloads(value, kind, depth + 1));
    }
  }
  return found;
}

function findThumbnail(info, depth = 0) {
  if (!isObject(info) || depth > 3) return "";
  for (const [key, value] of Object.entries(info)) {
    if (/cover|thumb|image|poster/i.test(key) && !/avatar|profile/i.test(key)) {
      const url = toUrls(value)[0];
      if (url) return url;
    }
  }
  for (const value of Object.values(info)) {
    if (isObject(value)) {
      const nested = findThumbnail(value, depth + 1);
      if (nested) return nested;
    }
  }
  return "";
}

function normalizeMedia(raw, kind) {
  const info = {
    ...raw,
    ...(isObject(raw.result) ? raw.result : {}),
    ...(isObject(raw.data) ? raw.data : {}),
  };

  let downloads = info.downloads || info.medias || info.links || [];
  if (!Array.isArray(downloads) || downloads.length === 0) {
    downloads = collectDownloads(info, kind);
  } else {
    downloads = downloads.map((d) => {
      if (typeof d === "string") return { url: d, type: kind || "mp4" };
      return { ...d, url: d.url || d.link || d.download || "", type: d.type || d.quality || d.resolution || kind || "mp4" };
    });
  }

  return {
    title: pickText(info, ["title", "caption", "desc", "description", "video_title", "video_description", "share_title", "filename", "file_name", "text", "name"]),
    author: cleanAuthor(pickText(info, ["author_name", "authorName", "nickname", "unique_id", "username", "uploader", "owner", "author"])),
    size: pickText(info, ["size", "filesize", "file_size"]),
    thumbnail: pickText(info, ["thumbnail", "thumbnail_url", "thumb", "cover", "origin_cover", "dynamic_cover", "image"]) || findThumbnail(info),
    downloads: downloads.filter((d) => isValidUrl(d.url)),
    // tiap hasil membawa jenis bawaan agar fallback tetap bisa dipakai
    _kind: kind,
  };
}

async function requestOne(call, url) {
  const qs = new URLSearchParams({ url, ...(call.params || {}), apikey: CONFIG.apiKey });
  const response = await fetch(`${CONFIG.baseUrl}${call.ep}?${qs}`);
  if (!response.ok) throw new ZippyError("err.server", { code: response.status });
  const data = await response.json();
  if (!data.status) throw new Error(data.msg || data.message || "") ;
  return normalizeMedia(data, call.kind);
}

async function attempt(calls, url) {
  const settled = await Promise.allSettled(calls.map((c) => requestOne(c, url)));
  const ok = settled.filter((s) => s.status === "fulfilled").map((s) => s.value);
  if (ok.length === 0) {
    const reason = settled[0].reason;
    throw reason instanceof Error && reason.message ? reason : new ZippyError("err.unavailable");
  }
  return ok;
}

async function fetchOembed(url) {
  let endpoint = null;
  if (/tiktok\.com/i.test(url)) endpoint = "https://www.tiktok.com/oembed?url=";
  else if (/youtu\.?be/i.test(url)) endpoint = "https://noembed.com/embed?url=";
  if (!endpoint) return {};
  try {
    const response = await fetch(endpoint + encodeURIComponent(url), { signal: AbortSignal.timeout(6000) });
    const json = await response.json();
    return {
      title: typeof json.title === "string" ? json.title.trim() : "",
      author: typeof json.author_name === "string" ? json.author_name.trim() : "",
      thumbnail: typeof json.thumbnail_url === "string" ? json.thumbnail_url.trim() : "",
    };
  } catch {
    return {};
  }
}

export async function fetchMedia(url) {
  const platform = detectPlatform(url);
  if (!platform) throw new ZippyError("err.unsupported");

  const plan = platform.plan(url);
  let ok;
  try {
    ok = await attempt(plan.calls, url);
  } catch (firstError) {
    let recovered = null;
    for (const fb of plan.fallback) {
      try { recovered = await attempt([fb], url); break; } catch { /* coba cadangan berikutnya */ }
    }
    if (!recovered) throw firstError;
    ok = recovered;
  }

  const seen = new Set();
  const downloads = ok
    .flatMap((m) => m.downloads)
    .filter((d) => (seen.has(d.url) ? false : seen.add(d.url)))
    .map((d) => ({ ...d, kind: classify(d, platform) }));

  const media = {
    platform: platform.id,
    platformLabel: platform.label,
    defaultExt: platform.ext || "",
    title: ok.map((m) => m.title).find(Boolean) || "",
    author: ok.map((m) => m.author).find(Boolean) || "",
    size: ok.map((m) => m.size).find(Boolean) || "",
    thumbnail: ok.map((m) => m.thumbnail).find(Boolean) || "",
    downloads,
  };

  if (!media.title || !media.author || !media.thumbnail) {
    const extra = await fetchOembed(url);
    media.title ||= extra.title || "";
    media.author ||= extra.author || "";
    media.thumbnail ||= extra.thumbnail || "";
  }
  return media;
}
