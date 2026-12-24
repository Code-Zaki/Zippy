// Proxy unduhan untuk Vercel: mengambil file dari CDN lalu mengirimnya sebagai "attachment"
// supaya browser langsung menyimpan (tanpa CORS dan tanpa membuka tab baru).
const dns = require("node:dns").promises;
const net = require("node:net");
const { Readable } = require("node:stream");

const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36";

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:");
}

async function assertPublic(target) {
  if (!/^https?:$/.test(target.protocol)) throw new Error("protocol");
  const host = target.hostname.replace(/^\[|\]$/g, "");
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) throw new Error("private");
}

async function fetchFollow(startUrl) {
  let current = new URL(startUrl);
  for (let i = 0; i < 5; i++) {
    await assertPublic(current);
    const res = await fetch(current, { redirect: "manual", headers: { "user-agent": UA, accept: "*/*" } });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location"), current);
      continue;
    }
    return res;
  }
  throw new Error("redirects");
}

module.exports = async (req, res) => {
  const site = req.headers["sec-fetch-site"];
  if (site && site !== "same-origin") return res.status(403).json({ error: "forbidden" });

  const { url, name } = req.query;
  if (typeof url !== "string") return res.status(400).json({ error: "bad url" });
  // nama boleh berisi spasi, huruf non-Latin, dan emoji (dari caption)
  const filename = Array.from(String(name || "").replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, " ").toWellFormed()).slice(0, 200).join("").trim() || "zippy.bin";
  const ascii = filename.replace(/[^\x20-\x7e]/g, "_");
  const encoded = encodeURIComponent(filename).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

  try {
    const upstream = await fetchFollow(url);
    if (!upstream.ok || !upstream.body) return res.status(502).json({ error: "upstream " + upstream.status });

    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/octet-stream");
    const len = upstream.headers.get("content-length");
    if (len) res.setHeader("Content-Length", len);
    res.setHeader("Content-Disposition", `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`);
    res.setHeader("Cache-Control", "no-store");

    const stream = Readable.fromWeb(upstream.body);
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  } catch (e) {
    if (!res.headersSent) res.status(502).json({ error: "fetch failed" });
  }
};
