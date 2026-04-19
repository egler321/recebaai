import { NextResponse } from "next/server";
import { z } from "zod";
import { getAppContext } from "@/server/app-context";

export const runtime = "nodejs";

const bodySchema = z.object({
  tenantId: z.string().uuid(),
  baseUrl: z.string().url(),
  apiKey: z.string().min(8),
  instanceName: z.string().min(1),
});

function assertInternal(request: Request) {
  const secret = process.env.RECEBEAI_INTERNAL_SECRET;
  if (!secret) return true;
  const h = request.headers.get("x-recebeai-internal");
  return h === secret;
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
  await ctx.useCases.connectEvolution.execute({
    tenantId: parsed.data.tenantId,
    baseUrl: parsed.data.baseUrl,
    apiKey: parsed.data.apiKey,
    instanceName: parsed.data.instanceName,
  });

  return NextResponse.json({ ok: true });
}
