import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { checkRateLimit } from '@/lib/rate-limit';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export async function POST(request: Request) {
  if (!checkRateLimit(request, 'telemetry', 30, 60_000)) {
    return NextResponse.json({ success: true });
  }
  try {
    const body = await request.json();
    const eventType = String(body?.event_type || '').slice(0, 60);
    const pageUrl = String(body?.page_url || '').slice(0, 250);
    const rawData = JSON.stringify(body?.event_data || {}).slice(0, 1000);

    if (!eventType) return NextResponse.json({ success: true });

    await supabase.from('telemetry_events').insert([{
      event_type: eventType,
      event_data: rawData,
      page_url: pageUrl
    }]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}