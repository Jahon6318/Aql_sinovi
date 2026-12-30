// Oddiy Telegram Bot ishga tushirgich (qo'shimcha paketlarsiz, Node.js 18+ da ishlaydi)
// Ishlatish:
//   BOT_TOKEN=123456:ABC... WEBAPP_URL=https://sizning-saytingiz.vercel.app node bot/bot.mjs

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL;

if (!BOT_TOKEN || !WEBAPP_URL) {
  console.error('Xato: BOT_TOKEN va WEBAPP_URL muhit o‘zgaruvchilarini kiriting.');
  console.error('Misol (PowerShell):');
  console.error('  $env:BOT_TOKEN="TOKEN"; $env:WEBAPP_URL="https://..."; node bot/bot.mjs');
  process.exit(1);
}

const API = `https://api.telegram.org/bot${BOT_TOKEN}`;
let offset = 0;

async function tgCall(method, body) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function setupMenuButton() {
  await tgCall('setChatMenuButton', {
    menu_button: {
      type: 'web_app',
      text: 'Miya Sinovi',
      web_app: { url: WEBAPP_URL },
    },
  });
}

async function handleMessage(msg) {
  const chatId = msg.chat?.id;
  if (!chatId) return;
  const name = msg.from?.first_name || 'Do‘st';

  await tgCall('sendMessage', {
    chat_id: chatId,
    text: `Salom, ${name}! 🧠\n\n«Miya Sinovi» — xotira, hisob-kitob, mantiq, diqqat, vizual idrok va reaksiyani charxlovchi o‘zbekcha aqliy mashq o‘yini.\n\nBoshlash uchun quyidagi tugmani bosing:`,
    reply_markup: {
      inline_keyboard: [[
        {
          text: '🎮 O‘yinni boshlash',
          web_app: { url: WEBAPP_URL },
        },
      ]],
    },
  });
}

async function poll() {
  await setupMenuButton();
  console.log('Bot ishga tushdi! WebApp URL:', WEBAPP_URL);

  while (true) {
    try {
      const data = await tgCall('getUpdates', { offset, timeout: 30 });
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          if (update.message) {
            await handleMessage(update.message);
          }
        }
      }
    } catch (err) {
      console.error('Polling xatosi:', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

poll();
