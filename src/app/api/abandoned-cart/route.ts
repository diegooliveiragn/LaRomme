import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { checkRateLimit } from '@/lib/rate-limit';

export async function POST(req: Request) {
  if (!checkRateLimit(req, 'abandoned-cart', 8, 60_000)) {
    return NextResponse.json({ success: false }, { status: 429 });
  }

  try {
    const { email, fullName, phone, items } = await req.json();

    const cleanEmail = String(email || '').trim().toLowerCase().slice(0, 120);
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    if (!supabaseUrl || !supabaseKey) return NextResponse.json({ success: false }, { status: 500 });

    const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

    const { error } = await supabase
      .from('abandoned_carts')
      .upsert({
        customer_email: cleanEmail,
        customer_name: fullName ? String(fullName).trim().slice(0, 100) : null,
        customer_phone: phone ? String(phone).replace(/\D/g, '').slice(0, 15) : null,
        items: items.slice(0, 20),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'customer_email' });

    if (error) {
      console.error('[ABANDONED_CART_ERROR] Falha ao persistir registro.');
      return NextResponse.json({ success: false }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}