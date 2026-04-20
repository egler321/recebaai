import { tryParseEvolutionInbound } from "@recebeai/infrastructure";
import { NextResponse } from "next/server";
import { getAppContext } from "@/server/app-context";
import { getPostHogClient } from "@/lib/posthog-server";

export const runtime = "nodejs";

function verifyEvolutionSecret(
  request: Request,
  tenantSecret: string | null | undefined,
  globalSecret: string | undefined
): boolean {
  const header =
    request.headers.get("apikey") ??
    request.headers.get("x-api-key") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const expected = tenantSecret || globalSecret;
  if (!expected) return true;
  return Boolean(header && header === expected);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = tryParseEvolutionInbound(body);
  if (!parsed) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const ctx = getAppContext();
  const tenantId = await ctx.repos.integrations.findTenantIdByEvolutionInstance(
    parsed.instanceName
  );
  if (!tenantId) {
    return NextResponse.json({ error: "Unknown instance" }, { status: 404 });
  }

  const { data: integration } = await ctx.db
    .from("integrations")
    .select("evolution_webhook_secret")
    .eq("tenant_id", tenantId)
    .maybeSingle();

  const ok = verifyEvolutionSecret(
    request,
    integration?.evolution_webhook_secret as string | undefined,
    process.env.EVOLUTION_WEBHOOK_SECRET
  );
  if (!ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const claimed = await ctx.repos.processedWebhooks.tryClaim({
    tenantId,
    source: "evolution",
    externalId: `${parsed.instanceName}:${parsed.messageId}`,
  });
  if (!claimed) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  await ctx.useCases.processInboundWhatsApp.execute({
    tenantId,
    instanceName: parsed.instanceName,
    remoteJid: parsed.remoteJid,
    messageId: parsed.messageId,
    textBody: parsed.textBody,
    fromMe: parsed.fromMe,
  });

  const posthog = getPostHogClient();
  posthog.capture({
    distinctId: tenantId,
    event: "whatsapp_message_received",
    properties: {
      instance_name: parsed.instanceName,
      from_me: parsed.fromMe,
      has_text: Boolean(parsed.textBody),
      tenant_id: tenantId,
    },
  });

  return NextResponse.json({ ok: true });
}
