// Canvas-based PNG Share Card generator for viral Telegram result sharing

export async function generateShareCardBlob({ title, bigValue, subtitle, stats = [], playerName = 'Chempion' }) {
  const w = 720;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rich gradient background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#1E1B4B');
  grad.addColorStop(0.55, '#4338CA');
  grad.addColorStop(1, '#7C3AED');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Decorative soft circles
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.arc(w - 70, 60, 140, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(236,72,153,0.18)';
  ctx.beginPath();
  ctx.arc(80, h - 40, 130, 0, Math.PI * 2);
  ctx.fill();

  // Inner card glass panel
  roundRect(ctx, 36, 36, w - 72, h - 72, 28);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brand top left
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 26px system-ui, -apple-system, sans-serif';
  ctx.fillText('Miya Sinovi', 68, 88);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 16px system-ui, -apple-system, sans-serif';
  ctx.fillText(`O‘yinchi: ${playerName}`, 68, 114);

  // Mode badge top right
  const badgeText = title.toUpperCase();
  ctx.font = '800 14px system-ui, -apple-system, sans-serif';
  const tw = ctx.measureText(badgeText).width + 28;
  roundRect(ctx, w - 68 - tw, 64, tw, 34, 17);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(badgeText, w - 68 - tw + 14, 86);

  // Big central value
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FDE68A';
  ctx.font = '800 92px system-ui, -apple-system, sans-serif';
  ctx.fillText(String(bigValue), w / 2, 232);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(subtitle, w / 2, 268);

  // Stats strip
  if (stats.length > 0) {
    const gap = 16;
    const count = Math.min(3, stats.length);
    const boxW = (w - 136 - gap * (count - 1)) / count;
    const startX = 68;
    stats.slice(0, count).forEach((s, i) => {
      const bx = startX + i * (boxW + gap);
      roundRect(ctx, bx, 298, boxW, 74, 16);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 26px system-ui, -apple-system, sans-serif';
      ctx.fillText(String(s.value), bx + boxW / 2, 333);
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '600 13px system-ui, -apple-system, sans-serif';
      ctx.fillText(s.label, bx + boxW / 2, 355);
    });
  }

  ctx.textAlign = 'left';
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function downloadShareCard(opts) {
  const blob = await generateShareCardBlob(opts);
  if (!blob) return false;
  const file = new File([blob], 'miya-sinovi-natija.png', { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'Miya Sinovi',
        text: `${opts.title} — ${opts.bigValue} (${opts.subtitle})`,
        files: [file],
      });
      return true;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return true;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'miya-sinovi-natija.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}
