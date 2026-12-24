// Efek tekan yang tetap terlihat pada ketukan cepat di layar sentuh.
const TARGETS = "button, .btn, .icon-btn, .apk-btn, .row.link, label.toggle-row, .brand";
const HOLD = 140;   // ms: lama minimal tampilan "ditekan"
const DELAY = 50;   // ms: jeda pada sentuhan agar menggulir tidak ikut memicu efek

let node = null, since = 0, timer = 0;

function show() {
  if (!node || since) return;
  since = performance.now();
  node.classList.add("pressed");
}

function release(cancelled) {
  if (!node) return;
  clearTimeout(timer);
  if (!cancelled) show();
  const el = node;
  const wait = cancelled || !since ? 0 : Math.max(0, HOLD - (performance.now() - since));
  node = null;
  since = 0;
  setTimeout(() => el.classList.remove("pressed"), wait);
}

document.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button > 0) return;
  release(true);
  const el = e.target.closest(TARGETS);
  if (!el || el.disabled) return;
  node = el;
  if (e.pointerType === "mouse") show();
  else timer = setTimeout(show, DELAY);
}, { passive: true });

document.addEventListener("pointerup", () => release(false), { passive: true });
document.addEventListener("pointercancel", () => release(true), { passive: true });
