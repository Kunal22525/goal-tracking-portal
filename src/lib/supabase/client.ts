import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { assertSupabaseConfigured, supabaseConfig } from "@/lib/supabase/config";

let browserClient: SupabaseClient | undefined;

/**
 * Browser Supabase client — use in Client Components only.
 * Respects Row Level Security via the anon key + user JWT.
 */
export function createClient(): SupabaseClient {
  assertSupabaseConfigured();

  if (!browserClient) {
    browserClient = createBrowserClient(supabaseConfig.url, supabaseConfig.anonKey);
  }

  return browserClient;
}

/**
 * Creates a fresh browser client (e.g. after sign-out to clear singleton state).
 */
export function createBrowserClientFresh(): SupabaseClient {
  assertSupabaseConfigured();
  return createBrowserClient(supabaseConfig.url, supabaseConfig.anonKey);
}
