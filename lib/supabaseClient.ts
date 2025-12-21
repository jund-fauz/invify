// src/lib/supabaseClient.ts
import { createClient, SupabaseClient } from "@supabase/supabase-js";


const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;


let _client: SupabaseClient | null = null;


export function getSupabaseClient(): SupabaseClient {
  if (!_client) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error("Missing NEXT_PUBLIC_SUPABASE env vars");
    }
    _client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return _client;
}


// Also expose a named `supabase` export for convenience (most code expects this name).
// This will initialize lazily and will throw if env vars are missing.
export const supabase: SupabaseClient = getSupabaseClient();


export default getSupabaseClient;