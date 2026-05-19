import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env/client";
import type { User as SupabaseAuthUser } from "@supabase/supabase-js";

export interface AuthSession {
  supabaseUser: SupabaseAuthUser;
}

/**
 * Returns the Supabase Auth user from the current cookie session.
 * Does not load the Prisma profile — use getCurrentUser() for app context.
 */
export async function getSession(): Promise<AuthSession | null> {
  if (!isSupabaseConfigured) return null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    return { supabaseUser: user };
  } catch {
    return null;
  }
}
