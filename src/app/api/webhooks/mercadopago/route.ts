import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

function verifyMercadoPagoSignature(req: Request, dataId: string): boolean {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) return true; // Se não configurado na Vercel, prossegue validando via API oficial MP

  const xSignature = req.headers.get('x-signature') || '';
  const xRequestId = req.headers.get('x-request-id') || '';
  if (!xSignature) return false;

  const parts = Object.fromEntries(
    xSignature.split(',').map((part) => {
      const [k, v] = part.trim().split('=');
      return [k, v];
    })
  );

  const ts = parts['ts'];
  const v1 = parts['v1'];
  if (!ts || !v1) return false;

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
  const hmac = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  return hmac === v1;
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const body = await req.json().catch(() => ({}));

    const rawPaymentId = body?.data?.id || url.searchParams.get('data.id') || url.searchParams.get('id');
    const paymentId = rawPaymentId ? String(rawPaymentId).replace(/\D/g, '') : '';

    if (!paymentId) {
      return NextResponse.json({ status: 'ignored' }, { status: 200 });
    }

    if (!verifyMercadoPagoSignature(req, paymentId)) {
      return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 401 });
    }

    const mpAccessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!mpAccessToken) {
      return NextResponse.json({ error: 'Configuração ausente.' }, { status: 500 });
    }

    // Consulta detalhes diretamente na API oficial do Mercado Pago
    const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${mpAccessToken}` },
    });

    if (!mpRes.ok) {
      return NextResponse.json({ error: 'Falha na validação externa.' }, { status: 400 });
    }

    const paymentData = await mpRes.json();
    const mpStatus = paymentData.status;
    const externalRef = paymentData.external_reference;

    const cleanNumericRef = externalRef ? parseInt(String(externalRef).replace(/\D/g, ''), 10) : null;
    let order = null;

    if (cleanNumericRef && !isNaN(cleanNumericRef)) {
      const { data } = await supabase.from('orders').select('id, status, short_id').eq('short_id', cleanNumericRef).maybeSingle();
      order = data;
    }

    if (!order && paymentId) {
      const { data } = await supabase.from('orders').select('id, status, short_id').eq('mp_payment_id', paymentId).maybeSingle();
      order = data;
    }

    if (!order) {
      return NextResponse.json({ status: 'ignored' }, { status: 200 });
    }

    if (mpStatus === 'approved' && order.status !== 'approved') {
      await supabase
        .from('orders')
        .update({ status: 'approved', mp_payment_id: paymentId, updated_at: new Date().toISOString() })
        .eq('id', order.id);

      const { data: items } = await supabase.from('order_items').select('*').eq('order_id', order.id);
      if (items) {
        for (const item of items) {
          const { data: variant } = await supabase
            .from('inventory_variants')
            .select('stock_reserved, stock_physical')
            .eq('product_id', item.product_id)
            .eq('size', item.product_size)
            .single();

          if (variant) {
            await supabase
              .from('inventory_variants')
              .update({
                stock_reserved: Math.max(0, (variant.stock_reserved || 0) - item.quantity),
                stock_physical: Math.max(0, (variant.stock_physical || 0) - item.quantity),
              })
              .eq('product_id', item.product_id)
              .eq('size', item.product_size);
          }
        }
      }
    }

    if ((mpStatus === 'cancelled' || mpStatus === 'rejected' || mpStatus === 'expired') && order.status === 'pending') {
      await supabase
        .from('orders')
        .update({ status: 'cancelled', mp_payment_id: paymentId, updated_at: new Date().toISOString() })
        .eq('id', order.id);

      const { data: items } = await supabase.from('order_items').select('*').eq('order_id', order.id);
      if (items) {
        for (const item of items) {
          const { data: variant } = await supabase
            .from('inventory_variants')
            .select('stock_available, stock_reserved')
            .eq('product_id', item.product_id)
            .eq('size', item.product_size)
            .single();

          if (variant) {
            await supabase
              .from('inventory_variants')
              .update({
                stock_reserved: Math.max(0, (variant.stock_reserved || 0) - item.quantity),
                stock_available: (variant.stock_available || 0) + item.quantity,
              })
              .eq('product_id', item.product_id)
              .eq('size', item.product_size);
          }
        }
      }
    }

    return NextResponse.json({ success: true, status: mpStatus }, { status: 200 });
  } catch {
    console.error('[WEBHOOK_MP_ERROR] Falha no processamento do webhook.');
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 });
  }
}