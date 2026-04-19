import { NextResponse } from "next/server";
import { getAppContext } from "@/server/app-context";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const secret = url.searchParams.get("secret");
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenantId = url.searchParams.get("tenantId");
  const ctx = getAppContext();
  const result = await ctx.useCases.processDueScheduled.execute({
    tenantId: tenantId && zStringUuid(tenantId) ? tenantId : null,
    limit: 50,
  });

  return NextResponse.json({ ok: true, ...result });
}

function zStringUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}
