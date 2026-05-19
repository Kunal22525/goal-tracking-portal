import { clientEnv, isSupabaseConfigured } from "@/lib/env/client";

export const supabaseConfig = {
  url: clientEnv.NEXT_PUBLIC_SUPABASE_URL ?? "",
  anonKey: clientEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  isConfigured: isSupabaseConfigured,
} as const;

export function assertSupabaseConfigured(): void {
  if (!supabaseConfig.isConfigured) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env",
    );
  }
}
