/**
 * Consolidates duplicate order items (matching by productId or normalized title + unit price)
 * into clean line items with summed quantities for receipts, cart summaries, and order views.
 */
export function consolidateOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const map = new Map();

  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue;
    const productId = raw.productId || raw.product?.id || raw.id || '';
    const title = String(raw.product?.title || raw.title || raw.name || 'Item').trim();
    const unitPrice = Number(raw.priceAtTime ?? raw.price ?? raw.product?.price ?? 0) || 0;
    const quantity = Math.max(1, Number(raw.quantity ?? 1) || 1);
    const key = productId
      ? `${String(productId)}::${unitPrice}`
      : `${title.toLowerCase()}::${unitPrice}`;

    if (map.has(key)) {
      const existing = map.get(key);
      existing.quantity = (Number(existing.quantity) || 0) + quantity;
    } else {
      map.set(key, {
        ...raw,
        productId: productId || raw.id,
        title,
        quantity,
        price: raw.price ?? unitPrice,
        priceAtTime: raw.priceAtTime ?? unitPrice,
        product: raw.product
          ? { ...raw.product, title: raw.product.title || title, price: raw.product.price ?? unitPrice }
          : { id: productId || raw.id, title, price: unitPrice, image: raw.image || raw.imageUrl || null },
      });
    }
  }

  return Array.from(map.values());
}

export default consolidateOrderItems;
