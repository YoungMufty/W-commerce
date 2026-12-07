/**
 * Formats a shopping cart order into a structured, readable WhatsApp message.
 * Compatible with wa.me link sharing.
 */

export const formatWhatsAppOrder = ({
  storeName = 'Store',
  customerName = '',
  customerPhone = '',
  fulfillmentType = 'delivery', // 'delivery' | 'pickup'
  deliveryAddress = '',
  orderNotes = '',
  items = [],
  currencySymbol = '₦',
  subtotal = 0,
  deliveryFee = 0,
  grandTotal = 0,
  paymentMethod = 'Bank Transfer', // 'Bank Transfer' | 'Pay on Delivery'
  bankDetails = null
}) => {
  const fulfillmentEmoji = fulfillmentType === 'delivery' ? '🛵 *HOME DELIVERY*' : '🏬 *STORE PICKUP*';
  
  const formattedItems = items.map((item, index) => {
    const title = item.title || item.name || `Item #${index + 1}`;
    const qty = item.quantity || 1;
    const price = Number(item.price || 0);
    const itemTotal = price * qty;
    return `  • *${qty}x* ${title} — ${currencySymbol}${itemTotal.toLocaleString()}`;
  }).join('\n');

  let message = `🛒 *NEW ORDER — ${storeName.toUpperCase()}*\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `👤 *Customer:* ${customerName || 'Customer'}\n`;
  message += `📱 *Phone:* ${customerPhone || 'Not provided'}\n`;
  message += `🚚 *Fulfillment:* ${fulfillmentEmoji}\n`;
  
  if (fulfillmentType === 'delivery' && deliveryAddress) {
    message += `📍 *Delivery Address:* ${deliveryAddress}\n`;
  }
  
  if (orderNotes) {
    message += `📝 *Order Note:* ${orderNotes}\n`;
  }

  message += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `📦 *ITEMS ORDERED:*\n${formattedItems}\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `Subtotal: ${currencySymbol}${subtotal.toLocaleString()}\n`;
  
  if (fulfillmentType === 'delivery') {
    message += `Delivery Fee: ${deliveryFee > 0 ? `${currencySymbol}${deliveryFee.toLocaleString()}` : 'FREE'}\n`;
  } else {
    message += `Pickup Fee: FREE\n`;
  }

  message += `💰 *TOTAL AMOUNT: ${currencySymbol}${grandTotal.toLocaleString()}*\n`;
  message += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `💳 *Payment Method:* ${paymentMethod}\n`;

  if (paymentMethod === 'Bank Transfer' && bankDetails?.accountNumber) {
    message += `🏦 *Bank:* ${bankDetails.bankName || 'Bank'}\n`;
    message += `🔢 *Account:* ${bankDetails.accountNumber}\n`;
    message += `👤 *Name:* ${bankDetails.accountName || storeName}\n`;
    message += `*(I will send my transfer receipt screenshot here)*\n`;
  }

  message += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  message += `_Sent via OpenSlug WhatsApp Storefront_`;

  return message;
};

/**
 * Creates the full wa.me direct launcher URL with properly encoded message.
 */
export const createWhatsAppOrderUrl = (whatsappNumber, orderData) => {
  if (!whatsappNumber) return null;
  // Clean phone number: remove +, -, spaces
  const cleanPhone = String(whatsappNumber).replace(/[^0-9]/g, '');
  const orderText = formatWhatsAppOrder(orderData);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(orderText)}`;
};

/**
 * Checks if the store is currently open based on operating hours.
 */
export const checkStoreOpenStatus = (operatingHours) => {
  if (!operatingHours || !operatingHours.openTime || !operatingHours.closeTime) {
    return { isOpen: true, statusText: 'Open Now • Accepting WhatsApp Orders' };
  }

  try {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const [openH, openM] = operatingHours.openTime.split(':').map(Number);
    const [closeH, closeM] = operatingHours.closeTime.split(':').map(Number);

    const openMinutes = openH * 60 + (openM || 0);
    const closeMinutes = closeH * 60 + (closeM || 0);

    const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes;
    
    if (isOpen) {
      return {
        isOpen: true,
        statusText: `Open Now • Closes at ${operatingHours.closeTime || 'Night'}`
      };
    } else {
      return {
        isOpen: false,
        statusText: `Closed • Opens at ${operatingHours.openTime || 'Morning'}`
      };
    }
  } catch (e) {
    return { isOpen: true, statusText: 'Open Now • Accepting WhatsApp Orders' };
  }
};
