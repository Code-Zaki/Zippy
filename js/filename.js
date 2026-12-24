// Nama file unduhan: caption/judul media. Bila kosong: Sumber_tanggal_angkaacak.ext
const MAX_BYTES = 150; // batas aman supaya tidak ditolak penyimpanan HP (maksimal 255 byte)

// Buang karakter yang dilarang di nama file, lalu potong tanpa memutus huruf/emoji
export function cleanName(text) {
  const s = String(text || "")
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s.]+/, "");

  const encoder = new TextEncoder();
  let out = "";
  let bytes = 0;
  for (const ch of s) {
    bytes += encoder.encode(ch).length;
    if (bytes > MAX_BYTES) break;
    out += ch;
  }
  return out.replace(/[\s.]+$/, "");
}

export function makeFilename({ title, source, ext, index }) {
  const suffix = index ? `_${index}` : "";
  // judul MediaFire sudah berupa nama file (mis. "data.zip"), jangan sampai jadi "data.zip.zip"
  let base = String(title || "");
  if (base.toLowerCase().endsWith("." + ext.toLowerCase())) base = base.slice(0, -(ext.length + 1));
  base = cleanName(base);
  if (base) return `${base}${suffix}.${ext}`;

  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(100000 + Math.random() * 900000);
  const src = String(source || "").replace(/[^A-Za-z0-9]/g, "") || "Zippy";
  return `${src}_${ymd}_${rand}.${ext}`;
}
