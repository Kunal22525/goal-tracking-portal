"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { syncUserProfile } from "@/lib/auth/sync-profile";
import { fromError, ok, type ActionResult } from "@/lib/errors";
import { clientEnv } from "@/lib/env/client";

export async function signInWithEmail(
  _prev: ActionResult<null> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  try {
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const redirectTo = String(formData.get("redirectTo") ?? "/dashboard");

    if (!email || !password) {
      return {
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Email and password are required." },
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return {
        success: false,
        error: { code: "UNAUTHORIZED", message: error.message },
      };
    }

    if (data.user) {
      await syncUserProfile(data.user);
    }

    revalidatePath("/", "layout");
    redirect(redirectTo.startsWith("/") ? redirectTo : "/dashboard");
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    return fromError(error);
  }
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function signUpWithEmail(
  _prev: ActionResult<null> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  try {
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const fullName = String(formData.get("fullName") ?? "").trim();

    if (!email || !password) {
      return {
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Email and password are required." },
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName || email.split("@")[0] },
        emailRedirectTo: `${clientEnv.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    });

    if (error) {
      return {
        success: false,
        error: { code: "VALIDATION_ERROR", message: error.message },
      };
    }

    if (data.user) {
      await syncUserProfile(data.user);
    }

    return ok(null);
  } catch (error) {
    return fromError(error);
  }
}
