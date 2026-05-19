import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireServerEnv } from "@/lib/env/server";
import { supabaseConfig } from "@/lib/supabase/config";

let adminClient: SupabaseClient | undefined;

/**
 * Service-role Supabase client — SERVER ONLY.
 * Bypasses RLS. Never import in Client Components or expose to the browser.
 *
 * Use for: Auth admin (invite user), webhooks, storage admin, auth user sync.
 */
export function createAdminClient(): SupabaseClient {
  if (!supabaseConfig.url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required for the admin client.");
  }

  const serviceRoleKey = requireServerEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (!adminClient) {
    adminClient = createClient(supabaseConfig.url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return adminClient;
}
