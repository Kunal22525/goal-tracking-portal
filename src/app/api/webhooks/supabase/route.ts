import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { syncUserProfile } from "@/lib/auth/sync-profile";
import { serverEnv } from "@/lib/env/server";

type AuthWebhookPayload = {
  type: string;
  table: string;
  record: {
    id: string;
    email?: string;
    raw_user_meta_data?: Record<string, unknown>;
  };
};

/**
 * Supabase Database Webhook or Auth Hook endpoint.
 * Configure in Supabase Dashboard → Database → Webhooks (auth.users INSERT)
 * or Auth → Hooks.
 *
 * Optional: set SUPABASE_WEBHOOK_SECRET and send as x-webhook-secret header.
 */
export async function POST(request: Request) {
  const webhookSecret = serverEnv.SUPABASE_WEBHOOK_SECRET;
  if (webhookSecret) {
    const headerSecret = request.headers.get("x-webhook-secret");
    if (headerSecret !== webhookSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const body = (await request.json()) as AuthWebhookPayload;

    if (body.type === "INSERT" && body.record?.id) {
      const admin = createAdminClient();
      const { data, error } = await admin.auth.admin.getUserById(body.record.id);

      if (error || !data.user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const result = await syncUserProfile(data.user);
      return NextResponse.json({ success: true, ...result });
    }

    return NextResponse.json({ success: true, skipped: true });
  } catch (error) {
    console.error("[supabase-webhook]", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
