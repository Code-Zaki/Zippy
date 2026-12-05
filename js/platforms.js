import { CONFIG } from "./config.js";

// kind = jenis media bawaan bila tidak bisa dideteksi dari link: video | audio | image | file
const one = (ep) => () => ({ calls: [{ ep }], fallback: [] });

export const PLATFORMS = [
  { id: "tiktok", formats: "MP4 · MP3 · JPG", home: "https://www.tiktok.com", label: "TikTok", icon: "tiktok", match: /tiktok\.com/i, kind: "video", plan: one("tiktok") },
  { id: "instagram", formats: "MP4 · JPG", home: "https://www.instagram.com", label: "Instagram", icon: "instagram", match: /instagram\.com|instagr\.am/i, kind: "video", plan: one("instagram") },
  { id: "facebook", formats: "MP4", home: "https://www.facebook.com", label: "Facebook", icon: "facebook", match: /facebook\.com|fb\.watch|fb\.com/i, kind: "video", plan: one("facebook") },
  {
    id: "youtube", formats: "MP4 720p · MP3", home: "https://www.youtube.com", label: "YouTube", icon: "youtube", match: /youtu\.?be/i, kind: "video",
    plan: (url) =>
      /youtube\.com\/post\//i.test(url)
        ? { calls: [{ ep: "ytpost" }], fallback: [] }
        : {
            calls: [
              { ep: "ytmp4", params: { quality: CONFIG.ytQuality }, kind: CONFIG.ytQuality + "p" },
              { ep: "ytmp3", kind: "audio" },
            ],
            fallback: [],
          },
  },
  { id: "spotify", formats: "MP3", home: "https://open.spotify.com", label: "Spotify", icon: "spotify", match: /open\.spotify\.com|spotify\.link/i, kind: "audio", plan: one("spotify") },
  { id: "applemusic", formats: "Audio", home: "https://music.apple.com", label: "Apple Music", icon: "applemusic", match: /music\.apple\.com/i, kind: "audio", plan: one("applemusic") },
  { id: "bilibili", formats: "MP4", home: "https://www.bilibili.com", label: "Bilibili", icon: "bilibili", match: /bilibili\.(com|tv)|b23\.tv/i, kind: "video", plan: one("bilibili") },
  { id: "dailymotion", formats: "MP4", home: "https://www.dailymotion.com", label: "Dailymotion", icon: "dailymotion", match: /dailymotion\.com|dai\.ly/i, kind: "video", plan: one("dailymotion") },
  { id: "douyin", formats: "MP4", home: "https://www.douyin.com", label: "Douyin", icon: "douyin", match: /douyin\.com/i, kind: "video", plan: one("douyin") },
  { id: "github", formats: "ZIP", home: "https://github.com", label: "GitHub", icon: "github", match: /github\.com/i, kind: "file", ext: "zip", plan: one("github") },
  { id: "mcpe", formats: "File", home: "https://mcpedl.com", label: "MCPEDL", icon: "mcpe", match: /mcpedl\.(com|org)/i, kind: "file", plan: one("mcpe") },
  { id: "mediafire", formats: "File", home: "https://www.mediafire.com", label: "MediaFire", icon: "mediafire", match: /mediafire\.com/i, kind: "file", plan: one("mediafire") },
  { id: "pinterest", formats: "JPG · MP4", home: "https://www.pinterest.com", label: "Pinterest", icon: "pinterest", match: /pinterest\.[a-z.]+|pin\.it/i, kind: "image", plan: one("pinterest") },
  { id: "scribd", formats: "PDF", home: "https://www.scribd.com", label: "Scribd", icon: "scribd", match: /scribd\.com/i, kind: "file", ext: "pdf", plan: one("scribd") },
  { id: "snackvideo", formats: "MP4", home: "https://www.snackvideo.com", label: "SnackVideo", icon: "snackvideo", match: /snackvideo\.com|sck\.io/i, kind: "video", plan: one("snackvideo") },
  { id: "soundcloud", formats: "MP3", home: "https://soundcloud.com", label: "SoundCloud", icon: "soundcloud", match: /soundcloud\.com|snd\.sc/i, kind: "audio", plan: one("soundcloud") },
  { id: "terabox", formats: "File", home: "https://www.terabox.com", label: "Terabox", icon: "terabox", match: /tera(box|share|fileshare)|1024tera|4funbox|mirrobox|nephobox|momerybox/i, kind: "file", plan: one("terabox") },
  { id: "videy", formats: "MP4", home: "https://videy.co", label: "Videy", icon: "videy", match: /videy\.co/i, kind: "video", plan: one("videy") },
  {
    id: "x", formats: "MP4 · JPG", home: "https://x.com", label: "X / Twitter", icon: "x", match: /(?:^|\/\/)(?:www\.|mobile\.)?(?:x|twitter)\.com|t\.co\//i, kind: "video",
    plan: () => ({ calls: [{ ep: "x" }], fallback: [{ ep: "x2" }] }),
  },
  { id: "xnxx", formats: "MP4", home: "https://www.xnxx.com", label: "XNXX", icon: "xnxx", match: /xnxx\.(com|tv)/i, kind: "video", plan: one("xnxx") },
];

export function detectPlatform(url) {
  return PLATFORMS.find((p) => p.match.test(url)) || null;
}
