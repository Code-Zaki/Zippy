# Zippy + scrapr

Project ini menghubungkan frontend Zippy dengan backend Node.js yang menjalankan `@coflyn/scrapr`.

## Isi folder
- `public/index.html` — tampilan Zippy yang sudah ada, dengan endpoint API lokal.
- `server.js` — backend API dengan fallback beberapa metode.
- `package.json` — dependensi dan perintah menjalankan server.

## Menjalankan
Membutuhkan Node.js 18 atau lebih baru.

```bash
npm install
npm start
```

Buka `http://localhost:3000`.

## Catatan penting
GitHub Pages hanya meng-host file statis HTML/CSS/JS, sehingga tidak bisa menjalankan `server.js`.
Untuk versi online, deploy seluruh folder project ini ke layanan hosting yang mendukung Node.js. Jangan hanya mengunggah `public/index.html` ke GitHub Pages karena endpoint `/api/download` membutuhkan backend yang aktif.

Metode scraper bergantung pada layanan pihak ketiga dan dapat berubah, terkena batas akses, atau gagal sewaktu-waktu. Gunakan hanya untuk media yang boleh kamu akses/unduh dan hormati hak cipta serta ketentuan platform.
