import { createClient } from '@supabase/supabase-js';

export async function verifyAdminRequest(req: Request): Promise<boolean> {
  try {
    const authHeader = req.headers.get('authorization') || req.headers.get('Authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) return false;

    // Aceita CRON_SECRET para rotinas agendadas da Vercel
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret && token === cronSecret) return true;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    if (!supabaseUrl || !supabaseAnonKey) return false;

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: { user }, error } = await supabase.auth.getUser(token);
    return !error && Boolean(user);
  } catch {
    return false;
  }
}