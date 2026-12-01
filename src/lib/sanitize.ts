export function maskEmail(email?: string | null): string {
  if (!email || !email.includes('@')) return '***';
  const [user, domain] = email.split('@');
  const visible = user.slice(0, 2);
  return `${visible}***@${domain}`;
}

export function maskPhone(phone?: string | null): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 8) return '***';
  return `(${digits.slice(0, 2)}) *****-${digits.slice(-4)}`;
}

export function maskName(name?: string | null): string {
  if (!name) return 'Patrono';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
}

export function sanitizeOrderForPublic(order: any) {
  if (!order) return null;
  return {
    id: order.id,
    short_id: order.short_id,
    status: order.status,
    total_amount: order.total_amount,
    subtotal: order.subtotal,
    shipping_cost: order.shipping_cost,
    payment_method: order.payment_method,
    pix_qr_code: order.pix_qr_code,
    pix_qr_code_base64: order.pix_qr_code_base64,
    tracking_code: order.tracking_code,
    created_at: order.created_at,
    updated_at: order.updated_at,
    // Dados pessoais estritamente mascarados (LGPD Minimização)
    customer_name: maskName(order.customer_name),
    customer_email: maskEmail(order.customer_email),
    customer_phone: maskPhone(order.customer_phone),
    shipping_city: order.shipping_city || '',
    shipping_state: order.shipping_state || '',
    order_items: Array.isArray(order.order_items)
      ? order.order_items.map((item: any) => ({
          id: item.id,
          product_id: item.product_id,
          product_name: item.product_name,
          product_size: item.product_size,
          quantity: item.quantity,
          unit_price: item.unit_price,
        }))
      : [],
  };
}