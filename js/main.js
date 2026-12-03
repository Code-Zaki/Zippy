import { CONFIG } from "./config.js";
import { t, setLang, getLang, applyI18n } from "./i18n.js";
import { applyIcons, svg, BG_ICONS } from "./icons.js";
import { settings, historyStore, cache, fmtBytes } from "./store.js";
import { PLATFORMS } from "./platforms.js";
import { fetchMedia, describeOption, extFromUrl, isValidUrl } from "./api.js";
import { initBg, setBg, refreshBgTheme, PRESETS } from "./bg.js";

const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

let S = settings.get();
const save = (patch) => { S = settings.set(patch); };

/* ================= Toast ================= */
function toast(message, isError = false) {
  const node = el("div", "toast" + (isError ? " err" : ""), message);
  $("toasts").append(node);
  setTimeout(() => node.remove(), 3200);
}

/* ================= Tema ================= */
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme() {
  const root = document.documentElement;
  if (S.theme === "light" || S.theme === "dark") root.dataset.theme = S.theme;
  else delete root.dataset.theme;
  const dark = S.theme === "dark" || (S.theme === "auto" && darkQuery.matches);
  $("metaTheme").setAttribute("content", dark ? "#161513" : "#fffbf2");
  refreshBgTheme();
}
darkQuery.addEventListener("change", () => { if (S.theme === "auto") applyTheme(); });

function paintSeg(id, value) {
  $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === value)));
}

/* ================= Latar bergerak ================= */
function applyBg() {
  setBg({ on: S.bgOn, preset: S.bgPreset, bright: S.bgBright / 100, speed: S.bgSpeed / 100 });
}

function buildBgGrid() {
  const grid = $("bgGrid");
  grid.replaceChildren();
  PRESETS.forEach((id) => {
    const btn = el("button", "bg-opt");
    btn.type = "button";
    btn.dataset.preset = id;
    btn.innerHTML = BG_ICONS[id];
    btn.append(el("span", "", t("bg." + id)));
    btn.addEventListener("click", () => { save({ bgPreset: id }); applyBg(); paintBg(); });
    grid.append(btn);
  });
}

function paintBg() {
  $("bgSwitch").checked = S.bgOn;
  $("bgBody").classList.toggle("off", !S.bgOn);
  $("bgBody").inert = !S.bgOn;
  $("bgGrid").querySelectorAll(".bg-opt").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.preset === S.bgPreset)));
  $("bgBright").value = S.bgBright;
  $("bgSpeed").value = S.bgSpeed;
  $("bgBrightVal").textContent = S.bgBright + "%";
  $("bgSpeedVal").textContent = S.bgSpeed + "%";
  $("bgState").textContent = S.bgOn ? t("bg." + S.bgPreset) : t("bg.off");
}

/* ================= Router ================= */
const PAGES = { "/": "home", "/history": "history", "/settings": "settings", "/settings/bg": "bg" };

function route() {
  let path = location.hash.replace(/^#/, "") || "/";
  if (!PAGES[path]) path = "/";
  const name = PAGES[path];
  Object.values(PAGES).forEach((p) => $("page-" + p).classList.toggle("hidden", p !== name));
  const mark = (id, on) => (on ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current"));
  mark("navHistory", name === "history");
  mark("navSettings", name === "settings" || name === "bg");
  if (name === "history") renderHistory();
  if (name === "settings") renderSettings();
  if (name === "bg") paintBg();
  window.scrollTo(0, 0);
}

/* ================= Input ================= */
const els = {
  field: $("field"), input: $("urlInput"), batch: $("batchInput"),
  batchToggle: $("batchToggle"), pasteBtn: $("pasteBtn"),
  goBtn: $("goBtn"), goLabel: $("goLabel"),
  status: $("status"), statusText: $("statusText"), results: $("results"),
};

const isBatch = () => els.field.classList.contains("batch");
const currentValue = () => (isBatch() ? els.batch.value : els.input.value);

function normalizeInput(raw) {
  let s = raw.trim();
  if (!/^https?:\/\//i.test(s)) {
    const m = s.match(/https?:\/\/[^\s<>"']+/i);
    if (m) s = m[0];
    else if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(s)) s = "https://" + s;
  }
  return s;
}

function updatePasteBtn() {
  const has = currentValue().trim().length > 0;
  els.pasteBtn.innerHTML = svg(has ? "close" : "paste", 22);
  const label = t(has ? "input.clear" : "input.paste");
  els.pasteBtn.setAttribute("aria-label", label);
  els.pasteBtn.title = label;
}

function setInput(url) {
  if (isBatch()) els.batch.value = url;
  else els.input.value = url;
  updatePasteBtn();
}

function toggleBatch() {
  const on = !isBatch();
  const carry = currentValue().trim().split(/\s+/)[0] || "";
  els.field.classList.toggle("batch", on);
  els.batchToggle.setAttribute("aria-pressed", String(on));
  els.input.classList.toggle("hidden", on);
  els.batch.classList.toggle("hidden", !on);
  (on ? els.batch : els.input).value = carry;
  (on ? els.batch : els.input).focus();
  updatePasteBtn();
}

async function pasteOrClear() {
  if (currentValue().trim()) {
    setInput("");
    els.results.replaceChildren();
    (isBatch() ? els.batch : els.input).focus();
    return;
  }
  try {
    const text = (await navigator.clipboard.readText()).trim();
    setInput(isBatch() ? text : normalizeInput(text));
    (isBatch() ? els.batch : els.input).focus();
  } catch {
    toast(t("toast.noClipboard"), true);
  }
}

function collectUrls() {
  const raw = isBatch() ? els.batch.value.split(/\s+/) : [els.input.value];
  const urls = raw.map(normalizeInput).filter(isValidUrl);
  return [...new Set(urls)].slice(0, CONFIG.batchMax);
}

/* ================= Analisis ================= */
let busy = false;
let slowTimer;

function setBusy(on, text) {
  busy = on;
  els.goBtn.disabled = on;
  els.input.disabled = on;
  els.batch.disabled = on;
  els.pasteBtn.disabled = on;
  els.goLabel.textContent = t(on ? "btn.analyzing" : "btn.analyze");
  els.status.classList.toggle("hidden", !on);
  if (text) els.statusText.textContent = text;
}

async function analyze(urls) {
  if (busy || !urls.length) return;
  setBusy(true, t(urls.length > 1 ? "status.batch" : "status.search", { n: 1, total: urls.length }));
  els.results.replaceChildren();

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    els.statusText.textContent = urls.length > 1 ? t("status.batch", { n: i + 1, total: urls.length }) : t("status.search");
    clearTimeout(slowTimer);
    slowTimer = setTimeout(() => { els.statusText.textContent = t("status.slow"); }, CONFIG.slowLoadingMs);
    try {
      let data = S.cacheOn ? cache.get(url) : null;
      const cached = Boolean(data);
      if (!data) {
        data = await fetchMedia(url);
        if (S.cacheOn) cache.set(url, data);
      }
      if (S.historyOn) {
        historyStore.add({ url, title: data.title, platform: data.platformLabel, thumb: data.thumbnail });
      }
      els.results.append(renderCard(data, cached));
    } catch (e) {
      els.results.append(renderError(url, e));
    }
  }
  clearTimeout(slowTimer);
  setBusy(false);
}

/* ================= Unduh ================= */
const DEFAULT_EXT = { audio: "mp3", video: "mp4", image: "jpg" };

function buildFilename(item, platformExt) {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(100000 + Math.random() * 900000);
  const ext = extFromUrl(item.url) || DEFAULT_EXT[item.kind] || platformExt || "bin";
  return `zippy_${ymd}_${rand}.${ext}`;
}

async function downloadFile(item, btn, platformExt) {
  const filename = buildFilename(item, platformExt);
  const original = [...btn.childNodes];
  btn.disabled = true;
  btn.replaceChildren(document.createTextNode(btn.classList.contains("icon-only") ? "…" : t("btn.processing")));
  try {
    const response = await fetch(item.url);
    if (!response.ok) throw new Error("fetch");
    const blobUrl = URL.createObjectURL(await response.blob());
    const a = el("a");
    a.href = blobUrl;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    toast(t("toast.saved", { name: filename }));
  } catch {
    window.open(item.url, "_blank", "noopener,noreferrer");
    toast(t("toast.opened"));
  } finally {
    btn.disabled = false;
    btn.replaceChildren(...original);
  }
}

/* ================= Kartu hasil ================= */
const isUrl = (v) => typeof v === "string" && isValidUrl(v);

function placeholder(kind) {
  const box = el("div", "res-media noimg");
  box.innerHTML = svg(kind === "audio" ? "music" : kind === "image" ? "image" : kind === "video" ? "video" : "file", 56);
  return box;
}

function thumbOrPlaceholder(thumb, kind) {
  if (!isUrl(thumb)) return placeholder(kind);
  const box = el("div", "res-media");
  const img = el("img");
  img.src = thumb; img.alt = ""; img.referrerPolicy = "no-referrer";
  img.addEventListener("error", () => box.replaceWith(placeholder(kind)));
  box.append(img);
  return box;
}

function renderCard(data, cached) {
  const card = el("article", "res");
  const by = (k) => data.downloads.filter((d) => d.kind === k);
  const videos = by("video"), audios = by("audio"), images = by("image"), files = by("file");
  const mainKind = videos.length ? "video" : audios.length ? "audio" : files.length ? "file" : "image";
  const thumb = data.thumbnail || images[0]?.url || "";

  // media / pratinjau
  let media;
  if (videos[0]) {
    media = el("div", "res-media");
    const v = el("video");
    v.src = videos[0].url; v.controls = true; v.playsInline = true; v.preload = "metadata";
    if (isUrl(thumb)) v.poster = thumb;
    v.addEventListener("error", () => media.replaceWith(thumbOrPlaceholder(thumb, "video")));
    media.append(v);
  } else {
    media = thumbOrPlaceholder(thumb, mainKind);
  }
  card.append(media);

  const body = el("div", "res-body");
  body.append(el("h2", "res-title", data.title || t("res.untitled")));
  const meta = el("div", "meta");
  meta.append(el("span", "badge", data.platformLabel));
  if (data.author) meta.append(el("span", "badge", data.author));
  if (data.size) meta.append(el("span", "badge", data.size));
  if (cached) meta.append(el("span", "badge ok", t("res.cache")));
  body.append(meta);

  if (!videos[0] && audios[0]) {
    const audio = el("audio");
    audio.src = audios[0].url; audio.controls = true; audio.preload = "none";
    body.append(audio);
  }

  // daftar format (video/audio/file)
  const rows = [...videos, ...audios, ...files];
  if (rows.length) {
    body.append(el("div", "group-h", t("res.formats")));
    rows.forEach((item, i) => {
      const row = el("div", "opt" + (i === 0 ? " first" : ""));
      const info = el("div", "opt-info");
      const [nameKey, badge] = describeOption(item);
      const name = el("div", "opt-name", t(nameKey));
      if (badge) name.append(el("span", "badge", badge));
      info.append(name);
      const btn = el("button", "btn");
      btn.type = "button";
      btn.innerHTML = svg("download", 18);
      btn.append(el("span", "", t("btn.download")));
      btn.addEventListener("click", () => downloadFile(item, btn, data.defaultExt));
      row.append(info, btn);
      body.append(row);
    });
  }

  // foto
  if (images.length) {
    const head = el("div", "group-h", t("res.photos", { n: images.length }));
    const grid = el("div", "photos");
    const buttons = [];
    images.forEach((item) => {
      const cell = el("div", "photo");
      const img = el("img");
      img.src = item.url; img.alt = ""; img.loading = "lazy"; img.referrerPolicy = "no-referrer";
      const btn = el("button", "btn icon-only");
      btn.type = "button";
      btn.setAttribute("aria-label", t("btn.download"));
      btn.innerHTML = svg("download", 16);
      btn.addEventListener("click", () => downloadFile(item, btn, data.defaultExt));
      buttons.push([item, btn]);
      cell.append(img, btn);
      grid.append(cell);
    });
    if (images.length > 1) {
      const all = el("button", "btn small", t("res.downloadAll"));
      all.type = "button";
      all.addEventListener("click", async () => {
        all.disabled = true;
        for (const [item, btn] of buttons) {
          await downloadFile(item, btn, data.defaultExt);
          await new Promise((r) => setTimeout(r, 400));
        }
        all.disabled = false;
      });
      head.append(all);
    }
    body.append(head, grid);
  }

  if (!rows.length && !images.length) body.append(el("p", "hint", t("res.empty")));
  card.append(body, el("div", "res-foot"));
  return card;
}

function renderError(url, e) {
  const card = el("article", "res error");
  const body = el("div", "res-body");
  body.append(el("p", "err-msg", e.key ? t(e.key, e.vars) : e.message || t("err.generic")));
  body.append(el("p", "res-url", url));
  card.append(body, el("div", "res-foot"));
  return card;
}

/* ================= Platform ================= */
let activeChip = null;

function buildChips() {
  const wrap = $("chips");
  PLATFORMS.forEach((p) => {
    const chip = el("button", "chip");
    chip.type = "button";
    chip.setAttribute("aria-pressed", "false");
    const img = el("img");
    img.src = CONFIG.iconDir + p.icon + ".png";
    img.alt = ""; img.width = 22; img.height = 22; img.loading = "lazy";
    img.addEventListener("error", () => img.replaceWith(el("span", "fallback", p.label[0])));
    chip.append(img, el("span", "name", p.label));
    chip.addEventListener("click", () => setActiveChip(chip));
    wrap.append(chip);
  });
  // klik di luar chip = semua kembali normal
  document.addEventListener("click", (e) => { if (!e.target.closest(".chip")) setActiveChip(null); });
}

function setActiveChip(chip) {
  if (activeChip && activeChip !== chip) {
    activeChip.classList.remove("is-on");
    activeChip.setAttribute("aria-pressed", "false");
  }
  activeChip = chip;
  if (chip) {
    chip.classList.add("is-on");
    chip.setAttribute("aria-pressed", "true");
  }
}

/* ================= Riwayat ================= */
function renderHistory() {
  const list = $("historyList");
  const items = historyStore.list();
  $("historyClear").classList.toggle("hidden", items.length === 0);
  list.replaceChildren();
  if (!items.length) {
    list.append(el("div", "empty", t("history.empty")));
    return;
  }
  const fmt = new Intl.DateTimeFormat(getLang() === "en" ? "en-GB" : "id-ID", { dateStyle: "medium", timeStyle: "short" });
  items.forEach((h) => {
    const item = el("div", "h-item");
    const open = el("button", "h-open");
    open.type = "button";
    const thumb = el("div", "h-thumb");
    if (isUrl(h.thumb)) {
      const img = el("img");
      img.src = h.thumb; img.alt = ""; img.loading = "lazy"; img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => { img.remove(); thumb.innerHTML = svg("video", 24); });
      thumb.append(img);
    } else {
      thumb.innerHTML = svg("video", 24);
    }
    const main = el("div", "h-main");
    main.append(el("div", "h-title", h.title || h.url), el("div", "h-sub", `${h.platform || ""} · ${fmt.format(h.ts)}`));
    open.append(thumb, main);
    open.addEventListener("click", () => {
      location.hash = "#/";
      setInput(h.url);
      analyze([h.url]);
    });
    const del = el("button", "icon-btn");
    del.type = "button";
    del.setAttribute("aria-label", t("history.delete"));
    del.title = t("history.delete");
    del.innerHTML = svg("trash", 20);
    del.addEventListener("click", () => { historyStore.remove(h.id); renderHistory(); });
    item.append(open, del);
    list.append(item);
  });
}

/* ================= Pengaturan ================= */
function renderSettings() {
  paintSeg("themeSeg", S.theme);
  paintSeg("langSeg", S.lang);
  $("historyToggle").checked = S.historyOn;
  $("cacheToggle").checked = S.cacheOn;
  const st = cache.stats();
  $("cacheSize").textContent = t("settings.cacheEntries", { n: st.count, size: fmtBytes(st.bytes) });
  $("bgState").textContent = S.bgOn ? t("bg." + S.bgPreset) : t("bg.off");
  $("authorText").textContent = t("about.author", { name: CONFIG.author });
  $("versionText").textContent = CONFIG.version;
}

function bindSettings() {
  $("themeSeg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-v]");
    if (!b) return;
    save({ theme: b.dataset.v });
    applyTheme();
    paintSeg("themeSeg", S.theme);
  });
  $("langSeg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-v]");
    if (!b) return;
    save({ lang: b.dataset.v });
    setLang(S.lang);
    refreshText();
  });
  $("historyToggle").addEventListener("change", (e) => save({ historyOn: e.target.checked }));
  $("cacheToggle").addEventListener("change", (e) => save({ cacheOn: e.target.checked }));
  $("cacheClear").addEventListener("click", () => { cache.clear(); renderSettings(); toast(t("toast.cacheCleared")); });
  $("historyClear").addEventListener("click", () => {
    if (!confirm(t("history.confirm"))) return;
    historyStore.clear();
    renderHistory();
    toast(t("toast.historyCleared"));
  });

  $("bgSwitch").addEventListener("change", (e) => { save({ bgOn: e.target.checked }); applyBg(); paintBg(); });
  $("bgBright").addEventListener("input", (e) => { save({ bgBright: Number(e.target.value) }); applyBg(); paintBg(); });
  $("bgSpeed").addEventListener("input", (e) => { save({ bgSpeed: Number(e.target.value) }); applyBg(); paintBg(); });

  $("linkWa").href = CONFIG.links.whatsapp;
  $("linkIg").href = CONFIG.links.instagram;
  $("linkGh").href = CONFIG.links.github;
  $("linkDonate").href = CONFIG.links.donate;
}

function refreshText() {
  applyI18n();
  $("urlInput").placeholder = t("input.placeholder");
  $("batchInput").placeholder = t("input.batchPlaceholder", { max: CONFIG.batchMax });
  els.goLabel.textContent = t(busy ? "btn.analyzing" : "btn.analyze");
  buildBgGrid();
  paintBg();
  updatePasteBtn();
  renderSettings();
  renderHistory();
}

/* ================= Mulai ================= */
function init() {
  setLang(S.lang);
  applyIcons();
  applyTheme();
  initBg($("bg"));
  applyBg();
  buildChips();
  buildBgGrid();
  bindSettings();

  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const urls = collectUrls();
    if (!urls.length) {
      toast(t("toast.invalid"), true);
      (isBatch() ? els.batch : els.input).focus();
      return;
    }
    if (!isBatch()) els.input.value = urls[0];
    analyze(urls);
  });
  els.pasteBtn.addEventListener("click", pasteOrClear);
  els.batchToggle.addEventListener("click", toggleBatch);
  els.input.addEventListener("input", updatePasteBtn);
  els.batch.addEventListener("input", updatePasteBtn);

  window.addEventListener("hashchange", route);
  refreshText();
  route();
}

init();
