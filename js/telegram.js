// 👇 Shu yerga o‘z Telegram botingiz havolasini yozing (masalan: https://t.me/miya_sinovi_bot)
export const BOT_LINK = 'https://t.me/SIZNING_BOT_USERNAME';

// Telegram Mini App SDK adapter with graceful browser fallbacks

const tg = typeof window !== 'undefined' && window.Telegram?.WebApp
  ? window.Telegram.WebApp
  : null;

const isInsideTelegram = Boolean(tg && tg.initData && tg.initData.length > 0);

let backCallback = null;
let hapticsEnabled = true;

export function initTelegram() {
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    if (typeof tg.disableVerticalSwipes === 'function') {
      tg.disableVerticalSwipes();
    }
    tg.BackButton?.onClick(() => {
      if (typeof backCallback === 'function') backCallback();
    });
  } catch (err) {
    console.warn('Telegram init warning:', err);
  }
}

export function setHapticsEnabled(val) {
  hapticsEnabled = Boolean(val);
}

export function getTelegramUser() {
  const user = tg?.initDataUnsafe?.user;
  if (!user) return null;
  return {
    id: user.id,
    firstName: user.first_name || '',
    lastName: user.last_name || '',
    username: user.username || '',
  };
}

export function getTelegramTheme() {
  if (tg && (tg.colorScheme === 'dark' || tg.colorScheme === 'light')) {
    return tg.colorScheme;
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function syncTelegramChrome(theme) {
  if (!tg) return;
  try {
    const bg = theme === 'dark' ? '#0F1424' : '#F7F8FC';
    if (typeof tg.setHeaderColor === 'function') tg.setHeaderColor(bg);
    if (typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor(bg);
  } catch (_) {}
}

export function setBackButton(visible, onClick) {
  backCallback = visible ? onClick : null;
  if (!tg || !isInsideTelegram) return;
  try {
    if (visible) tg.BackButton?.show();
    else tg.BackButton?.hide();
  } catch (_) {}
}

export function haptic(type = 'light') {
  if (!hapticsEnabled) return;
  try {
    if (tg?.HapticFeedback && isInsideTelegram) {
      if (type === 'success' || type === 'error' || type === 'warning') {
        tg.HapticFeedback.notificationOccurred(type);
      } else if (type === 'select') {
        tg.HapticFeedback.selectionChanged();
      } else {
        tg.HapticFeedback.impactOccurred(type);
      }
      return;
    }
    if (navigator.vibrate) {
      if (type === 'success') navigator.vibrate([14, 30, 18]);
      else if (type === 'error') navigator.vibrate([35, 30, 35]);
      else navigator.vibrate(10);
    }
  } catch (_) {}
}

export async function shareResult(text) {
  const fullText = BOT_LINK ? `${text}\n\n👉 O‘ynash: ${BOT_LINK}` : text;
  try {
    if (isInsideTelegram && typeof tg.openTelegramLink === 'function') {
      const encoded = encodeURIComponent(fullText);
      tg.openTelegramLink(`https://t.me/share/url?url=&text=${encoded}`);
      return { ok: true, method: 'telegram' };
    }
    if (navigator.share) {
      await navigator.share({ title: 'Miya Sinovi', text: fullText });
      return { ok: true, method: 'native' };
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(fullText);
      return { ok: true, method: 'clipboard' };
    }
  } catch (err) {
    if (err?.name === 'AbortError') return { ok: false, method: 'cancel' };
  }
  return { ok: false, method: 'none' };
}

export function isTelegramApp() {
  return isInsideTelegram;
}
