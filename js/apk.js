// Tombol unduh APK: pil di Beranda, menjadi lingkaran melayang saat halaman digulir.
import { CONFIG } from "./config.js";

const FAB_ON = 48;  // px: gulir melewati ini -> lingkaran
const FAB_OFF = 16; // px: kembali di atas ini -> pil (jarak keduanya mencegah kedip)
const MOTION = { duration: 300, easing: "cubic-bezier(0.2, 0, 0, 1)" };

export function initApk() {
  const { url, fileName } = CONFIG.apk;
  const btn = document.getElementById("apkFab");
  const slot = document.getElementById("apkSlot");
  const home = document.getElementById("page-home");

  if (!url) {
    slot.classList.add("hidden");
    document.getElementById("apkGroup").classList.add("hidden");
    return;
  }
  // unduhan langsung bawaan browser: satu origin, tanpa tab baru
  document.querySelectorAll("[data-apk]").forEach((a) => {
    a.href = url;
    a.download = fileName;
  });

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let fab = false;
  let queued = false;
  let anim = null;

  function setFab(next, animate) {
    if (next === fab) return;
    const from = btn.getBoundingClientRect(); // posisi sekarang, termasuk bila sedang beranimasi
    anim?.cancel();
    fab = next;
    btn.classList.toggle("fab", next);
    document.body.classList.toggle("has-fab", next);
    if (!animate || reduce.matches || !btn.animate) return;
    const to = btn.getBoundingClientRect();
    anim = btn.animate([
      { width: from.width + "px", transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` },
      { width: to.width + "px", transform: "translate(0, 0)" },
    ], MOTION);
  }

  function update() {
    queued = false;
    if (home.classList.contains("hidden")) return;
    const y = window.scrollY;
    if (!fab && y > FAB_ON) setFab(true, true);
    else if (fab && y < FAB_OFF) setFab(false, true);
  }

  window.addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }, { passive: true });

  // pindah halaman: langsung kembali ke bentuk pil tanpa animasi
  window.addEventListener("hashchange", () => setFab(false, false));
  update();
}
