import { CONFIG } from "./config.js";

const K = { settings: "zippy.settings.v1", history: "zippy.history.v1", cache: "zippy.cache.v1" };

const DEFAULTS = {
  theme: "auto",
  lang: "id",
  bgOn: false,
  bgPreset: "stars",
  bgBright: 100,
  bgSpeed: 100,
  historyOn: true,
  cacheOn: true,
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const settings = {
  get() {
    return { ...DEFAULTS, ...read(K.settings, {}) };
  },
  set(patch) {
    const next = { ...this.get(), ...patch };
    write(K.settings, next);
    return next;
  },
};

export const historyStore = {
  list() {
    const list = read(K.history, []);
    return Array.isArray(list) ? list : [];
  },
  add(entry) {
    const list = this.list().filter((h) => h.url !== entry.url);
    list.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ts: Date.now(), ...entry });
    write(K.history, list.slice(0, CONFIG.historyMax));
  },
  remove(id) {
    write(K.history, this.list().filter((h) => h.id !== id));
  },
  clear() {
    try { localStorage.removeItem(K.history); } catch { /* abaikan */ }
  },
};

export const cache = {
  all() {
    const obj = read(K.cache, {});
    return obj && typeof obj === "object" ? obj : {};
  },
  get(url) {
    const all = this.all();
    const hit = all[url];
    if (!hit) return null;
    if (Date.now() - hit.t > CONFIG.cacheTtlMs) {
      delete all[url];
      write(K.cache, all);
      return null;
    }
    return hit.data;
  },
  set(url, data) {
    const all = this.all();
    all[url] = { t: Date.now(), data };
    const keys = Object.keys(all).sort((a, b) => all[b].t - all[a].t);
    keys.slice(CONFIG.cacheMax).forEach((k) => delete all[k]);
    if (!write(K.cache, all)) write(K.cache, { [url]: all[url] });
  },
  stats() {
    let raw = "";
    try { raw = localStorage.getItem(K.cache) || ""; } catch { /* abaikan */ }
    const now = Date.now();
    const live = Object.values(this.all()).filter((e) => now - e.t <= CONFIG.cacheTtlMs).length;
    return { count: live, bytes: new Blob([raw]).size };
  },
  clear() {
    try { localStorage.removeItem(K.cache); } catch { /* abaikan */ }
  },
};

export function fmtBytes(n) {
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  return (n / 1024 / 1024).toFixed(1) + " MB";
}
