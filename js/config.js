// Pengaturan utama Zippy. Ganti link kontak/donasi di sini.
export const CONFIG = {
  baseUrl: "https://sylvatica.cloud/api/download/",
  apiKey: "sylva-1bc43d0d1f4edf2f61f9f0891f94d841",
  ytQuality: "720",
  slowLoadingMs: 5000,
  cacheTtlMs: 30 * 60 * 1000,
  cacheMax: 40,
  historyMax: 100,
  batchMax: 10,
  iconDir: "Icon/",
  version: "v1.0",
  author: "Zaki",
  // Unduhan aplikasi Android. Ganti di sini bila APK diperbarui (kosongkan url untuk menyembunyikan tombolnya).
  apk: {
    url: "./zippy-v7.0.0.apk", // relatif terhadap index.html
    fileName: "Zippy.apk",     // nama file hasil unduhan
    version: "7.0.0",
    minAndroid: "7.0",
  },
  links: {
    whatsapp: "https://wa.me/6285122145018",
    instagram: "https://instagram.com/zkyx1_",
    github: "https://github.com/Code-Zaki",
    donate: "https://saweria.co/zkyx", // ganti ke Saweria/Trakteer/dll
  },
};
