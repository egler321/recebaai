import { NextResponse } from "next/server";
import { z } from "zod";
import { getAppContext } from "@/server/app-context";

export const runtime = "nodejs";

const bodySchema = z.object({
  tenantId: z.string().uuid(),
  reminderDelayMs: z.number().int().positive().default(3_600_000),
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
  const result = await ctx.useCases.scheduleQuoteReminders.execute({
    tenantId: parsed.data.tenantId,
    reminderDelayMs: parsed.data.reminderDelayMs,
  });

  return NextResponse.json({ ok: true, ...result });
}
