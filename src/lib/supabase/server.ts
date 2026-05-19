import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { assertSupabaseConfigured, supabaseConfig } from "@/lib/supabase/config";

/**
 * Server Supabase client — use in Server Components, Server Actions, and Route Handlers.
 * Cookie-backed session; respects RLS when querying via PostgREST.
 */
export async function createClient(): Promise<SupabaseClient> {
  assertSupabaseConfigured();

  const cookieStore = await cookies();

  return createServerClient(supabaseConfig.url, supabaseConfig.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Invoked from a Server Component without mutable cookies — safe to ignore.
        }
      },
    },
  });
}
