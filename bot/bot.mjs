// Miya Sinovi v2.0 Telegram Bot Launcher (qo'shimcha paketlarsiz, Node.js 18+)
// Buyruqlar: /start, /daily, /eslatma, /help
// Ishlatish (PowerShell):
//   $env:BOT_TOKEN="123456:ABC..."
//   $env:WEBAPP_URL="https://sizning-username.github.io/miya-sinovi/"
//   node bot/bot.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USERS_FILE = path.join(__dirname, 'users.json');

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL;
const REMINDER_HOUR = Number(process.env.REMINDER_HOUR || 19); // 19:00 mahalliy vaqt

if (!BOT_TOKEN || !WEBAPP_URL) {
  console.error('Xato: BOT_TOKEN va WEBAPP_URL muhit o‘zgaruvchilarini kiriting.');
  process.exit(1);
}

const API = `https://api.telegram.org/bot${BOT_TOKEN}`;
let offset = 0;
let lastReminderDate = '';

function loadSubscribers() {
  try {
    return new Set(JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')));
  } catch {
    return new Set();
  }
}

function saveSubscribers(set) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify([...set], null, 2));
  } catch (_) {}
}

const subscribers = loadSubscribers();

async function tgCall(method, body) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

function appKeyboard(label = '🎮 O‘yinni boshlash') {
  return {
    inline_keyboard: [[{ text: label, web_app: { url: WEBAPP_URL } }]],
  };
}

async function setupBotProfile() {
  await tgCall('setChatMenuButton', {
    menu_button: {
      type: 'web_app',
      text: 'Miya Sinovi',
      web_app: { url: WEBAPP_URL },
    },
  });
  await tgCall('setMyCommands', {
    commands: [
      { command: 'start', description: 'O‘yinni boshlash' },
      { command: 'daily', description: 'Kunlik mashg‘ulot' },
      { command: 'eslatma', description: 'Kundalik eslatmani yoqish / o‘chirish' },
      { command: 'help', description: 'Yordam va imkoniyatlar' },
    ],
  });
}

async function handleMessage(msg) {
  const chatId = msg.chat?.id;
  if (!chatId) return;
  const text = (msg.text || '').trim().toLowerCase();
  const name = msg.from?.first_name || 'Do‘st';

  if (text.startsWith('/eslatma')) {
    if (subscribers.has(chatId)) {
      subscribers.delete(chatId);
      saveSubscribers(subscribers);
      await tgCall('sendMessage', {
        chat_id: chatId,
        text: '🔕 Kundalik eslatmalar o‘chirildi. Qayta yoqish uchun /eslatma buyrug‘ini yuboring.',
      });
    } else {
      subscribers.add(chatId);
      saveSubscribers(subscribers);
      await tgCall('sendMessage', {
        chat_id: chatId,
        text: `🔔 Ajoyib! Har kuni soat ${REMINDER_HOUR}:00 da sizga «Kunlik Mashg‘ulot»ni eslatib turaman.`,
      });
    }
    return;
  }

  if (text.startsWith('/daily')) {
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: `☀️ ${name}, bugungi «Kunlik Mashg‘ulot» tayyor! 3 ta mini-o‘yinni bajarib, seriyangizni saqlang.`,
      reply_markup: appKeyboard('🔥 Kunlik mashq'),
    });
    return;
  }

  if (text.startsWith('/help')) {
    await tgCall('sendMessage', {
      chat_id: chatId,
      text:
        `🧠 *Miya Sinovi v2.0* — Brain Challenge uslubidagi o‘zbekcha aqliy mashq o‘yini:\n\n` +
        `• 10 ta mini-o‘yin (Hisob, Xotira, Juftini Top, Mantiq, Anagramma, Ranglar, Shulte, Vizual, Reaksiya, Yo‘nalish)\n` +
        `• Miya Testi (Miya Yoshi)\n` +
        `• Stress Testi (Bosiqlik)\n` +
        `• EQ Testi (Hissiy intellekt)\n` +
        `• Kunlik sovg‘a va yutuqlar\n\n` +
        `/daily — kunlik vazifa\n/eslatma — kunlik eslatma`,
      parse_mode: 'Markdown',
      reply_markup: appKeyboard(),
    });
    return;
  }

  await tgCall('sendMessage', {
    chat_id: chatId,
    text: `Salom, ${name}! 🧠\n\n«Miya Sinovi v2.0» — 10 ta mini-o‘yin, Miya Yoshi, Stress Testi va EQ Testi bilan o‘zbekcha Telegram Mini App.\n\nBoshlash uchun tugmani bosing:`,
    reply_markup: appKeyboard(),
  });
}

async function checkDailyReminders() {
  const now = new Date();
  const key = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  if (now.getHours() === REMINDER_HOUR && lastReminderDate !== key) {
    lastReminderDate = key;
    for (const chatId of subscribers) {
      try {
        await tgCall('sendMessage', {
          chat_id: chatId,
          text: '⏰ Bugungi «Miya Sinovi» vaqti keldi! Kunlik sovg‘a va 3 ta mashq sizni kutmoqda 🧠',
          reply_markup: appKeyboard('🎯 Mashqni boshlash'),
        });
      } catch (_) {}
    }
  }
}

async function poll() {
  await setupBotProfile();
  console.log('Miya Sinovi v2.0 Bot ishga tushdi! WebApp URL:', WEBAPP_URL);
  setInterval(checkDailyReminders, 60 * 1000);

  while (true) {
    try {
      const data = await tgCall('getUpdates', { offset, timeout: 30 });
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          if (update.message) await handleMessage(update.message);
        }
      }
    } catch (err) {
      console.error('Polling xatosi:', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

poll();
