import { verifyAdminRequest } from '@/lib/verify-admin';
export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getServiceSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function GET(req: Request) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json({ success: false, error: 'Não autorizado.' }, { status: 401 });
  }
  try {
    const supabase = getServiceSupabase();

    const { data: orders, error } = await supabase
      .from('orders')
      .select('*')
      .in('status', ['approved', 'paid', 'shipped', 'delivered'])
      .order('created_at', { ascending: false });

    if (error) throw error;

    const patronosMap: Record<string, any> = {};

    (orders || []).forEach((ord: any) => {
      const email = (ord.customer_email || '').toLowerCase().trim();
      if (!email) return;

      if (!patronosMap[email]) {
        patronosMap[email] = {
          id: ord.id,
          email,
          full_name: ord.customer_name || 'Patrono LaRomme',
          phone: ord.customer_phone || '',
          city: ord.shipping_city || 'Fortaleza',
          state: ord.shipping_state || 'CE',
          total_spent: 0,
          order_count: 0,
          last_order_date: ord.created_at,
          sport: 'Geral / Lifestyle',
        };
      }

      patronosMap[email].total_spent += Number(ord.total_amount || ord.subtotal || 0);
      patronosMap[email].order_count += 1;
    });

    const patronos = Object.values(patronosMap);

    return NextResponse.json({
      success: true,
      patronos,
      totalCount: patronos.length,
      orders: orders || [],
    });
  } catch {
    console.error('[CRM_GET_ERROR] Falha ao consolidar CRM.');
    return NextResponse.json({ success: false, error: 'Erro interno.' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json({ success: false, error: 'Não autorizado.' }, { status: 401 });
  }
  try {
    const { orderId, email } = await req.json();
    if (!orderId && !email) {
      return NextResponse.json({ success: false, error: 'Identificador obrigatório.' }, { status: 400 });
    }

    const supabase = getServiceSupabase();
    const anonTag = `lgpd-anon-${Date.now().toString(36)}@anonimizado.laromme.com.br`;

    let query = supabase.from('orders').update({
      customer_name: 'TITULAR ANONIMIZADO (LGPD)',
      customer_email: anonTag,
      customer_cpf: '000.000.000-00',
      customer_phone: '',
      shipping_address: 'ANONIMIZADO (LGPD)',
      shipping_number: 'S/N',
      shipping_complement: '',
      shipping_neighborhood: 'ANONIMIZADO',
      updated_at: new Date().toISOString(),
    });

    if (orderId) {
      query = query.eq('id', orderId);
    } else {
      query = query.eq('customer_email', String(email).toLowerCase().trim());
    }

    const { error } = await query;
    if (error) throw error;

    if (email) {
      await supabase
        .from('senado_vip')
        .delete()
        .eq('email', String(email).toLowerCase().trim());
    }

    return NextResponse.json({ success: true, message: 'Dados pessoais anonimizados conforme Art. 18 da LGPD.' });
  } catch {
    console.error('[CRM_LGPD_ANON_ERROR] Falha na anonimização.');
    return NextResponse.json({ success: false, error: 'Erro ao anonimizar registro.' }, { status: 500 });
  }
}