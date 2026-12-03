declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    fbq?: (...args: any[]) => void;
  }
}

export interface AnalyticsItem {
  id: string;
  name: string;
  price: number;
  quantity?: number;
  size?: string;
  category?: string;
}

export function trackViewItem(item: AnalyticsItem) {
  if (typeof window === 'undefined') return;

  window.gtag?.('event', 'view_item', {
    currency: 'BRL',
    value: item.price,
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_category: item.category || 'Vestuário',
        price: item.price,
        quantity: 1,
      },
    ],
  });

  window.fbq?.('track', 'ViewContent', {
    content_ids: [item.id],
    content_name: item.name,
    content_type: 'product',
    value: item.price,
    currency: 'BRL',
  });
}

export function trackAddToCart(item: AnalyticsItem) {
  if (typeof window === 'undefined') return;
  const qty = item.quantity || 1;
  const totalValue = item.price * qty;

  window.gtag?.('event', 'add_to_cart', {
    currency: 'BRL',
    value: totalValue,
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_variant: item.size || 'M',
        price: item.price,
        quantity: qty,
      },
    ],
  });

  window.fbq?.('track', 'AddToCart', {
    content_ids: [item.id],
    content_name: item.name,
    content_type: 'product',
    value: totalValue,
    currency: 'BRL',
  });
}

export function trackInitiateCheckout(items: AnalyticsItem[], totalValue: number) {
  if (typeof window === 'undefined') return;

  window.gtag?.('event', 'begin_checkout', {
    currency: 'BRL',
    value: totalValue,
    items: items.map((it) => ({
      item_id: it.id,
      item_name: it.name,
      item_variant: it.size || 'M',
      price: it.price,
      quantity: it.quantity || 1,
    })),
  });

  window.fbq?.('track', 'InitiateCheckout', {
    content_ids: items.map((it) => it.id),
    num_items: items.reduce((acc, it) => acc + (it.quantity || 1), 0),
    value: totalValue,
    currency: 'BRL',
  });
}

export function trackPurchase(orderId: string, items: AnalyticsItem[], totalValue: number) {
  if (typeof window === 'undefined') return;

  window.gtag?.('event', 'purchase', {
    transaction_id: orderId,
    currency: 'BRL',
    value: totalValue,
    items: items.map((it) => ({
      item_id: it.id,
      item_name: it.name,
      item_variant: it.size || 'M',
      price: it.price,
      quantity: it.quantity || 1,
    })),
  });

  window.fbq?.('track', 'Purchase', {
    content_ids: items.map((it) => it.id),
    content_type: 'product',
    value: totalValue,
    currency: 'BRL',
  });
}