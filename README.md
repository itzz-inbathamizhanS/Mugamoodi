<div align="center">

# 🎭 Mugamoodi

**A local-first multiplayer party game where players find the impostor who doesn't know the secret word**

*By Iravora Void*

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?style=flat-square)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

</div>

---

## 🎮 How to Play

1. **Setup** — Add 3–10 players, choose categories and difficulty
2. **Word Reveal** — Each player privately sees their card:
   - Regular players see the **secret word**
   - Impostors see only a **hint** to blend in
3. **Discussion** — Everyone says one word related to the secret word
4. **Vote** — Discuss and reveal who the impostor is!

---

## 🚀 Quick Start

### Play on your Phone + Browser (same Wi-Fi)

```bash
npm install
npm run serve
```

This starts the game and prints a **QR code** in the terminal.  
Scan it on any phone on the same Wi-Fi — no app install needed!

```
╔════════════════════════════════════════╗
║       🎭  M U G A M O O D I  🎭       ║
║         by  I r a v o r a  V o i d    ║
╚════════════════════════════════════════╝

📱  Scan to play on your phone:

   ▄▄▄▄▄ █▀ ▄  ▄▄▄▄▄
   ...QR CODE...

🌐  Web:    http://localhost:3000
📱  Mobile: http://192.168.x.x:3000
```

### Dev Mode (PC only)

```bash
npm run dev
```

---

## ⚙️ Setup (AI Words — Optional)

AI-generated words require an API key. Without it the game uses built-in fallback words.

```bash
cp .env.example .env.local
# Edit .env.local and add your OPENAI_API_KEY
```

Get a free key at [openrouter.ai](https://openrouter.ai) — many free models available.

---

## 🏗️ Tech Stack

- **Next.js 15** + React 19 + TypeScript
- **Tailwind CSS 4** + Radix UI (Shadcn)
- **Zustand** state management
- **Dexie.js** (IndexedDB) word caching
- **PWA** — installable on any device
- **next-intl** — English & German

---

© 2024 Iravora Void — MIT License
