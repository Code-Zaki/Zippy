const DICT = {
  id: {
    "app.sub": "Simpan apa saja, dari mana saja.",
    "nav.settings": "Pengaturan", "nav.history": "Riwayat", "nav.back": "Kembali",
    "input.placeholder": "Tempel tautan di sini...",
    "input.batchPlaceholder": "Tempel beberapa link, satu per baris (maks. {max})...",
    "input.batch": "Mode banyak link", "input.paste": "Tempel dari clipboard", "input.clear": "Hapus",
    "btn.analyze": "Analisis", "btn.analyzing": "Mencari...", "btn.download": "Unduh", "btn.processing": "Proses...",
    "platforms.label": "Platform didukung",
    "status.search": "Mencari media...", "status.slow": "Masih memproses, tunggu sebentar...", "status.batch": "Memproses {n} dari {total}...",
    "toast.invalid": "Masukkan link yang valid!", "toast.noClipboard": "Clipboard diblokir. Tempel manual.",
    "toast.saved": "Tersimpan: {name}", "toast.opened": "Dibuka di tab baru.",
    "toast.cacheCleared": "Cache dihapus.", "toast.historyCleared": "Riwayat dihapus.",
    "res.untitled": "Media tanpa judul", "install.btn": "Pasang aplikasi", "install.ios": "Ketuk tombol Bagikan, lalu pilih \"Tambah ke Layar Utama\".", "install.manual": "Buka menu browser, lalu pilih \"Install app\" atau \"Tambahkan ke layar utama\".", "install.done": "Zippy terpasang!", "res.copy": "Salin teks", "res.close": "Tutup", "toast.copied": "Tersalin.", "dl.n": "Unduh {n}", "res.cache": "Dari cache", "res.formats": "Pilih format unduhan",
    "res.photos": "Foto ({n})", "res.downloadAll": "Unduh semua", "res.empty": "Tidak ada tautan unduhan tersedia.",
    "dl.mp4": "Video MP4", "dl.mp3": "Audio MP3", "dl.photo": "Foto", "dl.file": "File",
    "err.unsupported": "Link belum didukung. Pilih salah satu platform di bawah.",
    "err.server": "Server tidak merespons ({code}).", "err.unavailable": "Media tidak tersedia.",
    "err.dlfail": "Gagal mengunduh. Coba lagi.", "err.generic": "Terjadi kesalahan. Coba lagi.",
    "history.title": "Riwayat", "history.clear": "Hapus semua", "history.empty": "Belum ada riwayat.",
    "history.delete": "Hapus", "history.confirm": "Hapus semua riwayat?",
    "settings.title": "Pengaturan", "settings.appearance": "Tampilan", "settings.theme": "Tema",
    "theme.auto": "Otomatis", "theme.light": "Terang", "theme.dark": "Gelap", "settings.language": "Bahasa",
    "settings.bg": "Latar bergerak", "bg.off": "Mati",
    "settings.data": "Data", "settings.history": "Simpan riwayat", "settings.historyDesc": "Catat link yang pernah dianalisis di perangkat ini.",
    "settings.cache": "Cache hasil", "settings.cacheDesc": "Simpan hasil analisis 30 menit agar link yang sama terbuka instan.",
    "settings.cacheSize": "Ukuran cache", "settings.cacheClear": "Hapus cache", "settings.cacheEntries": "{n} item · {size}",
    "settings.about": "Tentang & kontak",
    "about.text": "Zippy adalah pengunduh media cepat untuk video, audio, foto, dan file dari banyak platform. Cukup tempel link, lalu unduh.",
    "about.author": "Dibuat oleh {name}", "about.contact": "Hubungi / ikuti",
    "about.donate": "Sumbangan", "about.donateDesc": "Suka Zippy? Dukung supaya terus dikembangkan.",
    "bg.title": "Latar bergerak", "bg.master": "Latar bergerak", "bg.shape": "Bentuk latar belakang",
    "bg.brightness": "Kecerahan", "bg.speed": "Kecepatan",
    "bg.stars": "Bintang", "bg.waves": "Gelombang", "bg.bubbles": "Gelembung", "bg.particles": "Partikel",
    "bg.sakura": "Sakura", "bg.rain": "Hujan", "bg.snow": "Salju", "bg.fireflies": "Kunang-Kunang",
  },
  en: {
    "app.sub": "Save anything, from anywhere.",
    "nav.settings": "Settings", "nav.history": "History", "nav.back": "Back",
    "input.placeholder": "Paste link here...",
    "input.batchPlaceholder": "Paste several links, one per line (max {max})...",
    "input.batch": "Multi-link mode", "input.paste": "Paste from clipboard", "input.clear": "Clear",
    "btn.analyze": "Analyze", "btn.analyzing": "Searching...", "btn.download": "Download", "btn.processing": "Working...",
    "platforms.label": "Supported platforms",
    "status.search": "Looking for media...", "status.slow": "Still working, please wait...", "status.batch": "Processing {n} of {total}...",
    "toast.invalid": "Enter a valid link!", "toast.noClipboard": "Clipboard blocked. Paste manually.",
    "toast.saved": "Saved: {name}", "toast.opened": "Opened in a new tab.",
    "toast.cacheCleared": "Cache cleared.", "toast.historyCleared": "History cleared.",
    "res.untitled": "Untitled media", "install.btn": "Install app", "install.ios": "Tap the Share button, then choose \"Add to Home Screen\".", "install.manual": "Open the browser menu, then choose \"Install app\" or \"Add to Home screen\".", "install.done": "Zippy installed!", "res.copy": "Copy text", "res.close": "Close", "toast.copied": "Copied.", "dl.n": "Download {n}", "res.cache": "From cache", "res.formats": "Choose download format",
    "res.photos": "Photos ({n})", "res.downloadAll": "Download all", "res.empty": "No download links available.",
    "dl.mp4": "MP4 video", "dl.mp3": "MP3 audio", "dl.photo": "Photo", "dl.file": "File",
    "err.unsupported": "Link not supported yet. Pick one of the platforms below.",
    "err.server": "Server did not respond ({code}).", "err.unavailable": "Media is not available.",
    "err.dlfail": "Download failed. Try again.", "err.generic": "Something went wrong. Try again.",
    "history.title": "History", "history.clear": "Clear all", "history.empty": "No history yet.",
    "history.delete": "Delete", "history.confirm": "Clear all history?",
    "settings.title": "Settings", "settings.appearance": "Appearance", "settings.theme": "Theme",
    "theme.auto": "Auto", "theme.light": "Light", "theme.dark": "Dark", "settings.language": "Language",
    "settings.bg": "Animated background", "bg.off": "Off",
    "settings.data": "Data", "settings.history": "Save history", "settings.historyDesc": "Keep a list of analyzed links on this device.",
    "settings.cache": "Result cache", "settings.cacheDesc": "Keep results for 30 minutes so the same link opens instantly.",
    "settings.cacheSize": "Cache size", "settings.cacheClear": "Clear cache", "settings.cacheEntries": "{n} items · {size}",
    "settings.about": "About & contact",
    "about.text": "Zippy is a fast media downloader for videos, audio, photos and files from many platforms. Just paste a link and download.",
    "about.author": "Made by {name}", "about.contact": "Contact / follow",
    "about.donate": "Donate", "about.donateDesc": "Like Zippy? Support its development.",
    "bg.title": "Animated background", "bg.master": "Animated background", "bg.shape": "Background shape",
    "bg.brightness": "Brightness", "bg.speed": "Speed",
    "bg.stars": "Stars", "bg.waves": "Waves", "bg.bubbles": "Bubbles", "bg.particles": "Particles",
    "bg.sakura": "Sakura", "bg.rain": "Rain", "bg.snow": "Snow", "bg.fireflies": "Fireflies",
  },
};

let lang = "id";
export const getLang = () => lang;

export function setLang(next) {
  lang = DICT[next] ? next : "id";
  document.documentElement.lang = lang;
}

export function t(key, vars) {
  let s = DICT[lang][key] ?? DICT.id[key] ?? key;
  if (vars) for (const k of Object.keys(vars)) s = s.replaceAll(`{${k}}`, vars[k]);
  return s;
}

export function applyI18n(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
  root.querySelectorAll("[data-i18n-ph]").forEach((n) => { n.placeholder = t(n.dataset.i18nPh, { max: 10 }); });
  root.querySelectorAll("[data-i18n-aria]").forEach((n) => {
    const v = t(n.dataset.i18nAria);
    n.setAttribute("aria-label", v);
    n.title = v;
  });
}
