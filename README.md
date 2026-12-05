<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Inter&weight=800&size=54&duration=2500&pause=1200&color=fffbf2&center=true&vCenter=true&width=420&height=80&lines=ZIPPY+%E2%9A%A1" alt="Zippy" />

**Paste a link. Hit analyze. Save it.**
<br>
A fast, clean media downloader for 20 platforms. Video, music, photos and files, one tap away.

<br>

[![Open Zippy](https://img.shields.io/badge/%E2%9A%A1%20OPEN%20ZIPPY-1A1917?style=for-the-badge&labelColor=1A1917&color=FFFBF2)](https://zippy-nine-tawny.vercel.app/)

<br>

![Platforms](https://img.shields.io/badge/platforms-20-1A1917?style=flat-square)
![Languages](https://img.shields.io/badge/language-ID%20%7C%20EN-1A1917?style=flat-square)
![Themes](https://img.shields.io/badge/theme-light%20%7C%20dark-1A1917?style=flat-square)
![Hosted on](https://img.shields.io/badge/hosted%20on-Vercel-1A1917?style=flat-square&logo=vercel&logoColor=white)
![No framework](https://img.shields.io/badge/vanilla-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-1A1917?style=flat-square)

[Features](#-features) · [Platforms](#-supported-platforms) · [How it works](#-how-it-works) · [Setup](#%EF%B8%8F-setup) · [Contact](#-connect--support)

</div>

---

## ✨ Features

| | |
|:---|:---|
| 🎬 **Video preview** | Watch before you save, with a copyable caption. |
| 📥 **One-tap download** | Tap a quality row and the file is saved directly. No new tabs. |
| 🔗 **Multi-link mode** | Paste up to 10 links at once, one per line. |
| 🎞️ **Quality options** | 720p, 1080p, MP3 and more, whenever the source provides them. |
| ⚡ **Instant cache** | Same link twice? The second time opens instantly. |
| 🕘 **History** | Re-open anything you analyzed before. |
| ✨ **Live backgrounds** | 8 animated scenes with brightness and speed controls. |
| 🌗 **Theme & language** | Light, dark or auto. Indonesian or English. |
| 📱 **Made for phones** | Responsive and touch friendly, installable as a web app. |

## 🌍 Supported Platforms

| | Platforms |
|:---|:---|
| 🎬 **Video & social** | TikTok · Instagram · Facebook · YouTube · X / Twitter · Bilibili · Dailymotion · Douyin · SnackVideo · Videy · XNXX |
| 🎵 **Music & audio** | Spotify · Apple Music · SoundCloud |
| 🖼️ **Photos** | Pinterest |
| 📦 **Files** | GitHub · MediaFire · Terabox · Scribd · MCPEDL |

> YouTube links return MP4 and MP3 together, and YouTube community posts are supported too.

## 🚀 How It Works

```text
  1. Paste a link        →   2. Tap "Analyze"        →   3. Tap a row to download
     (or use multi-link)        (platform is detected)      (preview, copy caption, save)
```

## 🛠️ Built With

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

Plain ES modules, no build step. Animated backgrounds are drawn on a `<canvas>`, and a small Vercel function (`api/download.js`) handles downloads from CDNs that block direct requests.

## ⚙️ Setup

1. Put the platform logos in the `Icon/` folder as lowercase `.png` files, for example `Icon/tiktok.png`.
2. Edit `js/config.js` to set your contact and donation links.
3. Deploy the whole folder to Vercel. Keep `api/` and `vercel.json`, because the download proxy needs them.

<details>
<summary><b>📂 Project structure</b></summary>

```text
Zippy/
├── index.html
├── manifest.webmanifest
├── vercel.json
├── README.md
├── api/
│   └── download.js      # download proxy (Vercel serverless function)
├── assets/
│   └── icon.svg
├── css/
│   └── app.css
├── Icon/                # platform logos (tiktok.png, instagram.png, ...)
└── js/
    ├── main.js          # app logic, routing, UI
    ├── api.js           # API requests & result parsing
    ├── platforms.js     # platform list & link detection
    ├── bg.js            # animated backgrounds (canvas)
    ├── store.js         # settings, history, cache (localStorage)
    ├── i18n.js          # Indonesian / English texts
    ├── icons.js         # UI icons
    └── config.js        # API, links, limits
```

</details>

## 💬 Connect & Support

Made with care by **Zaki**. Say hi, report a bug, or support the project:

<div align="center">

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://wa.me/6281234567890)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://instagram.com/username_anda)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Code-Zaki)
[![Saweria](https://img.shields.io/badge/Saweria-Support%20me-FAA029?style=for-the-badge&logo=buymeacoffee&logoColor=white)](https://saweria.co/username_anda)

<br>

⭐ If Zippy helps you, drop a star on the repo. It means a lot!

</div>
