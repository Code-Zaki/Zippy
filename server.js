const express = require("express");
const { tiktok, instagram, youtube } = require("@coflyn/scrapr");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

const METHODS = {
  tiktok: [
    tiktok.snaptik,
    tiktok.tiktokio,
    tiktok.savetik,
    tiktok.ssstik,
    tiktok.tikdownloader
  ],
  instagram: [
    instagram.direct,
    instagram.indown,
    instagram.snapsave,
    instagram.snapinsta
  ],
  youtube: [
    youtube.ytmp3,
    youtube.ytmp3gg
  ]
};

function detectPlatform(rawUrl) {
  const host = new URL(rawUrl).hostname.toLowerCase();

  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) return "tiktok";
  if (host === "instagram.com" || host.endsWith(".instagram.com")) return "instagram";
  if (host === "youtube.com" || host.endsWith(".youtube.com") ||
      host === "youtu.be" || host.endsWith(".youtu.be")) return "youtube";

  return null;
}

app.get("/api/download", async (req, res) => {
  const rawUrl = String(req.query.url || "").trim();

  if (!rawUrl) {
    return res.status(400).json({ status: false, message: "Link video belum diisi." });
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return res.status(400).json({ status: false, message: "Format link tidak valid." });
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return res.status(400).json({ status: false, message: "Protokol link tidak didukung." });
  }

  const platform = detectPlatform(rawUrl);
  if (!platform) {
    return res.status(400).json({
      status: false,
      message: "Platform belum didukung. Gunakan TikTok, Instagram, atau YouTube."
    });
  }

  const errors = [];
  for (const method of METHODS[platform]) {
    try {
      const result = await method(rawUrl);
      if (result && result.status && result.result) {
        return res.json(result);
      }
      errors.push(result?.message || "Metode tidak menemukan media.");
    } catch (error) {
      errors.push(error.message || "Metode gagal.");
    }
  }

  return res.status(502).json({
    status: false,
    message: "Semua metode " + platform + " gagal. Coba lagi beberapa saat.",
    details: errors.slice(0, 5)
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: true, message: "Zippy API aktif." });
});

app.listen(PORT, () => {
  console.log(`Zippy berjalan di port ${PORT}`);
});
