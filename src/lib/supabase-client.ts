import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Which store ExitFlow uses. Set NEXT_PUBLIC_EXITFLOW_BACKEND=supabase (with the URL and anon key)
 * to use the Supabase project; anything else runs the browser-only demo store.
 */
export const BACKEND: 'supabase' | 'local' =
  process.env.NEXT_PUBLIC_EXITFLOW_BACKEND === 'supabase' && url && anonKey ? 'supabase' : 'local';

let client: SupabaseClient | null = null;

export function sb(): SupabaseClient {
  if (!url || !anonKey) throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  if (!client) client = createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}
