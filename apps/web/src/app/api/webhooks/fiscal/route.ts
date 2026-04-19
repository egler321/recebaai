import { NextResponse } from "next/server";
import { z } from "zod";
import { getAppContext } from "@/server/app-context";

export const runtime = "nodejs";

const bodySchema = z.object({
  tenantId: z.string().uuid(),
  eventType: z.string().min(1),
  provider: z.string().default("sandbox"),
  payload: z.record(z.string(), z.any()).default({}),
});

export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  const expected = process.env.FISCAL_WEBHOOK_SECRET;
  if (expected && auth !== `Bearer ${expected}`) {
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
  const { error } = await ctx.db.from("fiscal_events").insert({
    tenant_id: parsed.data.tenantId,
    provider: parsed.data.provider,
    event_type: parsed.data.eventType,
    payload: parsed.data.payload,
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
