import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * ExitFlow runs on Supabase. The browser-only store is kept for offline development and
 * is used only when NEXT_PUBLIC_EXITFLOW_BACKEND=local is set on purpose.
 */
export const BACKEND: 'supabase' | 'local' = process.env.NEXT_PUBLIC_EXITFLOW_BACKEND === 'local' ? 'local' : 'supabase';

let client: SupabaseClient | null = null;

export function sb(): SupabaseClient {
  if (!url || !anonKey) throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  if (!client) client = createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}
