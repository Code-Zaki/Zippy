// Tombol unduh APK melayang di kanan bawah: pil di atas halaman, lingkaran saat digulir.
import { CONFIG } from "./config.js";

const FAB_ON = 48;  // px: gulir melewati ini -> lingkaran
const FAB_OFF = 16; // px: kembali di atas ini -> pil (jarak keduanya mencegah kedip)

export function initApk() {
  const { url, fileName } = CONFIG.apk;
  const btn = document.getElementById("apkFab");
  const home = document.getElementById("page-home");
  const form = document.getElementById("form");
  const results = document.getElementById("results");

  if (!url) {
    document.getElementById("apkGroup").classList.add("hidden");
    return;
  }
  // unduhan langsung bawaan browser: satu origin, tanpa tab baru
  document.querySelectorAll("[data-apk]").forEach((a) => {
    a.href = url;
    a.download = fileName;
  });

  let queued = false;
  let scrolled = false;

  function update() {
    queued = false;
    const onHome = !home.classList.contains("hidden");
    btn.classList.toggle("hidden", !onHome);
    document.body.classList.toggle("apk-on", onHome);
    if (!onHome) return;
    const y = window.scrollY;
    if (y > FAB_ON) scrolled = true;
    else if (y < FAB_OFF) scrolled = false;
    // pil juga mengecil bila ada hasil, atau bila akan menimpa input/Analisis (layar pendek, keyboard terbuka)
    const pillTop = window.innerHeight - 18 - 52;
    const crowded = results.childElementCount > 0 || form.getBoundingClientRect().bottom + 8 > pillTop;
    btn.classList.toggle("fab", scrolled || crowded);
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("hashchange", schedule);
  new MutationObserver(schedule).observe(results, { childList: true });
  schedule();
}
