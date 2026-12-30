# 🧠 Miya Sinovi — O‘zbekcha Telegram Mini App

**Brain Challenge 4: Breaking Limits** (Gameloft) o‘yinidan ilhomlanib yaratilgan zamonaviy **Telegram Mini App** aqliy mashq o‘yini.

## ✨ Imkoniyatlar
- **6 ta mini-o‘yin (Oson / O‘rta / Qiyin):**
  1. **Tezkor Hisob** — qo‘shish, ayirish, ko‘paytirish, bo‘lish va taqqoslash (`<`, `=`, `>`).
  2. **Xotira Kataklari** — yongan kataklarni eslab qolib takrorlash (qiyin rejimda tartib bilan).
  3. **Mantiqiy Zanjir** — sonlar qonuniyati va ketma-ketlikni topish.
  4. **Ranglar Tuzog‘i** — Stroop effekti asosida diqqat mashqi (shrift rangi vs so‘z ma’nosi).
  5. **Vizual Ko‘z** — farqli shaklni topish va nuqtalarni tez solishtirish.
  6. **Chaqmoq Reaksiya** — yashil signalga tez bosish va nishon urish (qizil tuzoqlardan qoching!).
- **Kunlik Mashg‘ulot** — har kuni tanlangan 3 ta mini-o‘yin va kunlik seriya (streak).
- **Miya Testi** — 6 ta yo‘nalish bo‘yicha **Miya Yoshi**ni aniqlash.
- **Stress Testi** — bosim ostida almashadigan tezkor vazifalar orqali bosiqlik sinovi.
- **Ustoz Ziyo** — virtual murabbiy maslahatlari.
- **Statistika va yutuqlar** — SVG radar diagramma, 7 kunlik grafik, XP/darajalar va 8 ta medal.
- **Telegram WebApp SDK** — `HapticFeedback`, `BackButton`, avtomatik foydalanuvchi ismi, yorug‘/qorong‘i mavzu va natijani ulashish.
- **Web Audio API** — tashqi fayllarsiz sintez qilingan ovoz effektlari.

## 🚀 Kompyuterda sinab ko‘rish
Hech qanday `npm install` shart emas:
```bash
node server.mjs
```
So‘ng brauzerda `http://127.0.0.1:4173` manzilini oching.

## 📲 Telegram Mini App sifatida ulash
1. Papkani **GitHub Pages**, **Vercel** yoki **Netlify** ga joylashtiring (HTTPS manzil oling, masalan `https://sizning-sayt.vercel.app`).
2. Telegramda **@BotFather** ga kiring:
   - `/newbot` orqali yangi bot yarating va `BOT_TOKEN` oling.
   - `/newapp` buyrug‘ini yuborib, yaratilgan HTTPS manzilni Mini App sifatida biriktiring.
3. Yoki tayyor `bot/bot.mjs` skriptini ishga tushiring:
   ```powershell
   $env:BOT_TOKEN="123456:ABC..."
   $env:WEBAPP_URL="https://sizning-sayt.vercel.app"
   node bot/bot.mjs
   ```
   Bu skript avtomatik ravishda botning **Menu Button** tugmasini sozlaydi va `/start` buyrug‘iga o‘yin tugmasini yuboradi.
