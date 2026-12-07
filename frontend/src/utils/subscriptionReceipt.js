/**
 * Renders and exports a high-resolution OpenSlug Merchant Pass PNG receipt,
 * and provides native/clipboard sharing for sellers after ₦500 monthly payment.
 */

export const formatSubscriptionReceiptText = ({
  sellerName = 'Merchant',
  sellerEmail = '',
  storeName = 'OpenSlug Store',
  amountNgn = 500,
  reference = 'PAYSTACK-OK',
  validUntil = null,
  features = []
}) => {
  const expiryText = validUntil ? new Date(validUntil).toLocaleDateString() : '30 Days Active';
  const lines = [
    'OPENSLUG MERCHANT PASS — OFFICIAL RECEIPT',
    '=========================================',
    `Status: PAID & VERIFIED`,
    `Merchant: ${sellerName}${sellerEmail ? ` (${sellerEmail})` : ''}`,
    `Store: ${storeName}`,
    `Plan: OpenSlug Merchant Pass (30 Days)`,
    `Amount Paid: ₦${Number(amountNgn).toLocaleString()} NGN`,
    `Valid Until: ${expiryText}`,
    `Reference: ${reference}`,
    '',
    'Package Access Unlocked:',
    ...features.map((f) => `✓ ${typeof f === 'string' ? f : f.title}`),
  ];
  return lines.join('\n');
};

export const createSubscriptionReceiptBlob = ({
  sellerName = 'Merchant',
  sellerEmail = '',
  storeName = 'OpenSlug Store',
  amountNgn = 500,
  reference = 'PAYSTACK-OK',
  validUntil = null,
  paidAt = null,
  features = []
}) =>
  new Promise((resolve, reject) => {
    try {
      const width = 840;
      const height = 1080;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }

      // Chrome obsidian background (60% black -> 40% silver-white bottom glow)
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#07090d');
      bgGrad.addColorStop(0.6, '#0c0f16');
      bgGrad.addColorStop(0.84, '#2c323e');
      bgGrad.addColorStop(1, '#dce2eb');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Card container
      const cardX = 56;
      const cardY = 52;
      const cardW = width - 112;
      const cardH = height - 104;
      ctx.fillStyle = '#0f131a';
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 28);
      ctx.fill();
      ctx.stroke();

      // Top emerald soft glow
      const topGlow = ctx.createLinearGradient(0, cardY, 0, cardY + 230);
      topGlow.addColorStop(0, 'rgba(16, 185, 129, 0.24)');
      topGlow.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 28);
      ctx.clip();
      ctx.fillStyle = topGlow;
      ctx.fillRect(cardX, cardY, cardW, 230);
      ctx.restore();

      // Green check badge
      const cx = width / 2;
      const cy = 152;
      const badgeGrad = ctx.createLinearGradient(cx, cy - 38, cx, cy + 38);
      badgeGrad.addColorStop(0, '#34d399');
      badgeGrad.addColorStop(1, '#059669');
      ctx.fillStyle = badgeGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.fill();

      // White check stroke
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy + 2);
      ctx.lineTo(cx - 4, cy + 13);
      ctx.lineTo(cx + 17, cy - 11);
      ctx.stroke();

      // Heading
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 34px Inter, system-ui, sans-serif';
      ctx.fillText('Payment Successful', cx, 234);

      ctx.fillStyle = '#9ca3af';
      ctx.font = '600 16px Inter, system-ui, sans-serif';
      ctx.fillText('OpenSlug Merchant Pass · Official Subscription Receipt', cx, 266);

      // Divider
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + 42, 298);
      ctx.lineTo(cardX + cardW - 42, 298);
      ctx.stroke();

      // Key details grid
      const paidDateStr = paidAt ? new Date(paidAt).toLocaleDateString() : new Date().toLocaleDateString();
      const expiryStr = validUntil ? new Date(validUntil).toLocaleDateString() : '30 Days Active';
      const rows = [
        ['Merchant', `${sellerName}${sellerEmail ? ` · ${sellerEmail}` : ''}`],
        ['Storefront', storeName || 'OpenSlug Store'],
        ['Plan Tier', 'OpenSlug Merchant Pass (Monthly)'],
        ['Amount Paid', `₦${Number(amountNgn).toLocaleString()} NGN`],
        ['Status', 'PAID & VERIFIED'],
        ['Paid On', paidDateStr],
        ['Valid Until', expiryStr],
        ['Reference', String(reference || 'PAYSTACK-OK')],
      ];

      let y = 342;
      ctx.textAlign = 'left';
      for (const [label, value] of rows) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 15px Inter, system-ui, sans-serif';
        ctx.fillText(label.toUpperCase(), cardX + 48, y);

        ctx.textAlign = 'right';
        ctx.fillStyle = label === 'Status' || label === 'Amount Paid' ? '#34d399' : '#f8fafc';
        ctx.font = '800 16px Inter, system-ui, sans-serif';
        const safeVal = String(value).length > 36 ? `${String(value).slice(0, 35)}…` : String(value);
        ctx.fillText(safeVal, cardX + cardW - 48, y);
        ctx.textAlign = 'left';
        y += 40;
      }

      // Divider before Package Access
      y += 10;
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.moveTo(cardX + 42, y);
      ctx.lineTo(cardX + cardW - 42, y);
      ctx.stroke();

      y += 42;
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 18px Inter, system-ui, sans-serif';
      ctx.fillText('Unlocked Package Access', cardX + 48, y);

      y += 34;
      const listItems = features.length
        ? features.map((f) => (typeof f === 'string' ? f : f.title))
        : [
            'Live Public Storefront',
            'Unlimited Products & Inventory',
            'WhatsApp 1-Click & Bank Payouts',
            'Digital Order Receipts & Slips',
            'Promo Flyers, QR & Design Studio',
            'Live Feed & Analytics Control',
          ];

      for (const item of listItems.slice(0, 6)) {
        ctx.fillStyle = '#34d399';
        ctx.font = '800 16px Inter, system-ui, sans-serif';
        ctx.fillText('✓', cardX + 48, y);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 16px Inter, system-ui, sans-serif';
        ctx.fillText(item, cardX + 76, y);
        y += 34;
      }

      // Footer
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748b';
      ctx.font = '600 13px Inter, system-ui, sans-serif';
      ctx.fillText('Verified by OpenSlug Commerce · Paystack Secured NGN Billing', cx, cardY + cardH - 36);

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to generate receipt PNG'));
          return;
        }
        resolve(blob);
      }, 'image/png');
    } catch (err) {
      reject(err);
    }
  });
