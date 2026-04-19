import { NextResponse } from "next/server";
import { z } from "zod";
import { getAppContext } from "@/server/app-context";

export const runtime = "nodejs";

const bodySchema = z.object({
  tenantId: z.string().uuid(),
  messagingProvider: z.enum(["evolution", "meta"]),
});

function assertInternal(request: Request) {
  const secret = process.env.RECEBEAI_INTERNAL_SECRET;
  if (!secret) return true;
  return request.headers.get("x-recebeai-internal") === secret;
}

export async function POST(request: Request) {
  if (!assertInternal(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const ctx = getAppContext();
  const { error } = await ctx.db
    .from("tenants")
    .update({ messaging_provider: parsed.data.messagingProvider })
    .eq("id", parsed.data.tenantId);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
