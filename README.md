# 🧠 Miya Sinovi v2.0 — O‘zbekcha Telegram Mini App

**Brain Challenge 4: Breaking Limits** (Gameloft) o‘yinidan ilhomlanib yaratilgan zamonaviy **Telegram Mini App** aqliy mashq o‘yini.

## ✨ v2.0 Imkoniyatlari
- **10 ta mini-o‘yin (Oson / O‘rta / Qiyin + kategoriya filtri):**
  1. **Tezkor Hisob** — qo‘shish, ayirish, ko‘paytirish, bo‘lish va taqqoslash (`<`, `=`, `>`).
  2. **Xotira Kataklari** — yongan kataklarni eslab qolib takrorlash (qiyin rejimda tartib bilan).
  3. **Juftini Top** *(YANGI)* — kartochkalarni ochib bir xil juftlarni topish.
  4. **Mantiqiy Zanjir** — sonlar qonuniyati va ketma-ketlikni topish.
  5. **So‘z Anagramma** *(YANGI)* — aralash harflardan o‘zbekcha so‘z tuzish (yordam va o‘chirish bilan).
  6. **Ranglar Tuzog‘i** — Stroop effekti asosida diqqat mashqi.
  7. **Raqam Tartibi** *(YANGI)* — Shulte jadvali (qiyin rejimda teskari tartib).
  8. **Vizual Ko‘z** — farqli shaklni topish va nuqtalarni tez solishtirish.
  9. **Chaqmoq Reaksiya** — yashil signal va nishonlarga chaqmoqdek tez bosish.
  10. **Tezkor Yo‘nalish** *(YANGI)* — chalg‘ituvchi strelkalar ichidan o‘rta yoki ko‘pchilik tomonini topish.
- **Maxsus testlar:**
  - **Kunlik Mashg‘ulot** + **Kunlik Sovg‘a (7 kunlik XP bonusi)**
  - **Miya Testi** — 6 yo‘nalish bo‘yicha **Miya Yoshi**ni aniqlash
  - **Stress Testi** — bosim ostida 4 xil almashadigan vazifa
  - **EQ Testi** *(YANGI)* — 8 ta hayotiy vaziyat orqali hissiy intellektni baholash
- **Natijalar v2.0:** SVG Radar diagramma, 7 kunlik grafik, oxirgi urinishlar, **O‘zbekiston Virtual Ligasi**, **14 ta yutuq** va **Canvas PNG Natija Kartasi** (rasm sifatida yuklab/ulashish).
- **Telegram WebApp SDK & Bot v2.0:** `HapticFeedback`, `BackButton`, avtomatik ism, yorug‘/qorong‘i mavzu, `/daily`, `/eslatma` (ixtiyoriy kundalik eslatmalar).
- **PWA + GitHub Pages tayyor:** `manifest.webmanifest`, `icon.svg`, `.nojekyll`, `.gitignore`.

## 🚀 Kompyuterda sinab ko‘rish
```bash
node server.mjs
```
Brauzerda `http://127.0.0.1:4173` manzilini oching.

## 📲 GitHub Pages & Telegram Bot
1. Barcha fayllarni GitHub repository (`main` branch) ga yuklang va **Settings → Pages** da yoqing.
2. Botni ishga tushiring:
   ```powershell
   $env:BOT_TOKEN="TOKENINGIZ"
   $env:WEBAPP_URL="https://<USERNAME>.github.io/miya-sinovi/"
   node bot/bot.mjs
   ```
