import { getCampaignPreset } from '../data/campaignPromos';

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function loadCanvasImage(src) {
  return new Promise((resolve) => {
    if (!src || typeof Image === 'undefined') return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Generates a 1080x1350 social/WhatsApp Status promotional campaign poster PNG Blob,
 * incorporating the humanity / delivery poster / add-to-cart imagery cleanly.
 */
export async function createCampaignPosterBlob({
  campaign,
  storeName = 'OpenSlug Store',
  storeUrl = '',
}) {
  if (typeof document === 'undefined') return null;

  const preset = getCampaignPreset(campaign?.id);
  const headline = (campaign?.headline || preset.headline).toUpperCase();
  const eyebrow = (campaign?.eyebrow || preset.eyebrow).toUpperCase();
  const badgeText = (campaign?.badgeText || preset.badgeText).toUpperCase();
  const subtitle = campaign?.subtitle || preset.subtitle;
  const promoCode = (campaign?.promoCode || preset.defaultCode).toUpperCase();

  const [heroImg, cartImg] = await Promise.all([
    loadCanvasImage(campaign?.imageUrl || preset.imageUrl),
    loadCanvasImage(campaign?.cartImageUrl || preset.cartImageUrl),
  ]);

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const palettes = {
    'black-friday': ['#3a0005', '#b90918', '#140608'],
    'free-delivery': ['#450205', '#b50c14', '#260306'],
    'happy-new-year': ['#07080d', '#18181b', '#3a2a07'],
    'today-offer': ['#06090e', '#111827', '#1a2e05'],
  };
  const [c1, c2, c3] = palettes[preset.id] || palettes['today-offer'];

  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, c1);
  bgGrad.addColorStop(0.55, c2);
  bgGrad.addColorStop(1, c3);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Draw crisp framed campaign photography
  if (heroImg && preset.id !== 'today-offer') {
    ctx.save();
    roundRect(ctx, 70, 185, 940, 560, 42);
    ctx.clip();
    const scale = Math.max(940 / heroImg.width, 560 / heroImg.height);
    const dw = heroImg.width * scale;
    const dh = heroImg.height * scale;
    ctx.drawImage(heroImg, 70 + (940 - dw) / 2, 185 + (560 - dh) / 2, dw, dh);
    const scrim = ctx.createLinearGradient(0, 185, 0, 745);
    scrim.addColorStop(0, 'rgba(0,0,0,0.12)');
    scrim.addColorStop(1, 'rgba(0,0,0,0.68)');
    ctx.fillStyle = scrim;
    ctx.fillRect(70, 185, 940, 560);
    ctx.restore();
  }

  // Cart floating emblem (for Today Offer hero or corner cart badge)
  if (cartImg) {
    if (preset.id === 'today-offer') {
      ctx.save();
      roundRect(ctx, 240, 200, 600, 460, 44);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.clip();
      const s = Math.min(540 / cartImg.width, 410 / cartImg.height);
      const cw = cartImg.width * s;
      const ch = cartImg.height * s;
      ctx.drawImage(cartImg, 540 - cw / 2, 430 - ch / 2, cw, ch);
      ctx.restore();
    } else {
      ctx.save();
      roundRect(ctx, 845, 625, 130, 100, 24);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.clip();
      const s = Math.min(110 / cartImg.width, 84 / cartImg.height);
      const cw = cartImg.width * s;
      const ch = cartImg.height * s;
      ctx.drawImage(cartImg, 910 - cw / 2, 675 - ch / 2, cw, ch);
      ctx.restore();
    }
  }

  // Top Store Pill
  ctx.textAlign = 'center';
  roundRect(ctx, width / 2 - 230, 82, 460, 62, 31);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px Inter, system-ui, sans-serif';
  ctx.fillText(storeName.slice(0, 26).toUpperCase(), width / 2, 122);

  // Headline + Eyebrow
  ctx.fillStyle = preset.id === 'happy-new-year' ? '#fde047' : preset.id === 'today-offer' ? '#bef264' : '#ffffff';
  ctx.font = '800 28px Inter, system-ui, sans-serif';
  ctx.fillText(eyebrow, width / 2, 815);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 76px Inter, system-ui, sans-serif';
  ctx.fillText(headline, width / 2, 900);

  // Offer Badge Ribbon
  roundRect(ctx, width / 2 - 290, 938, 580, 76, 22);
  ctx.fillStyle = preset.accentHex === '#84cc16' ? '#a3e635' : preset.accentHex === '#eab308' ? '#facc15' : '#fbbf24';
  ctx.fill();
  ctx.fillStyle = '#09090b';
  ctx.font = '900 32px Inter, system-ui, sans-serif';
  ctx.fillText(badgeText, width / 2, 987);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 26px Inter, system-ui, sans-serif';
  wrapText(ctx, subtitle, width / 2, 1065, 860, 36);

  // Promo Code Box
  roundRect(ctx, width / 2 - 240, 1148, 480, 72, 18);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px monospace';
  ctx.fillText(`CODE: ${promoCode}`, width / 2, 1194);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 22px Inter, system-ui, sans-serif';
  const cleanUrl = (storeUrl || 'openslug.com').replace(/^https?:\/\//i, '');
  ctx.fillText(`Order online • ${cleanUrl}`, width / 2, 1288);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.96);
  });
}
