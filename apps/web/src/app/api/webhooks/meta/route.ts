import { createHmac, timingSafeEqual } from "node:crypto";
import { tryParseMetaInbound } from "@recebeai/infrastructure";
import { NextResponse } from "next/server";
import { getAppContext } from "@/server/app-context";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (mode === "subscribe" && token === process.env.META_VERIFY_TOKEN && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

function verifyMetaSignature(rawBody: Buffer, signature: string | null, appSecret: string) {
  if (!signature || !signature.startsWith("sha256=")) return false;
  const expected =
    "sha256=" + createHmac("sha256", appSecret).update(rawBody).digest("hex");
  try {
    return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

function extractPhoneNumberId(body: Record<string, unknown>): string | null {
  const entry = (body.entry as unknown[])?.[0] as Record<string, unknown> | undefined;
  const change = (entry?.changes as unknown[])?.[0] as Record<string, unknown> | undefined;
  const value = change?.value as Record<string, unknown> | undefined;
  const meta = value?.metadata as Record<string, unknown> | undefined;
  const id = meta?.phone_number_id;
  return typeof id === "string" ? id : null;
}

export async function POST(request: Request) {
  const appSecret = process.env.META_APP_SECRET;
  const raw = Buffer.from(await request.arrayBuffer());
  if (appSecret) {
    const sig = request.headers.get("x-hub-signature-256");
    if (!verifyMetaSignature(raw, sig, appSecret)) {
      return NextResponse.json({ error: "Bad signature" }, { status: 401 });
    }
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw.toString("utf8")) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const ctx = getAppContext();
  const phoneNumberId = extractPhoneNumberId(body);
  if (!phoneNumberId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const { data: row } = await ctx.db
    .from("integrations")
    .select("tenant_id")
    .eq("meta_phone_number_id", phoneNumberId)
    .maybeSingle();

  const tenantId = row?.tenant_id as string | undefined;
  if (!tenantId) {
    return NextResponse.json({ error: "Unknown WABA phone" }, { status: 404 });
  }

  const normalized = tryParseMetaInbound(body);
  if (!normalized) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const claimed = await ctx.repos.processedWebhooks.tryClaim({
    tenantId,
    source: "meta",
    externalId: `${phoneNumberId}:${normalized.messageId}`,
  });
  if (!claimed) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  await ctx.useCases.processInboundWhatsApp.execute({
    tenantId,
    instanceName: phoneNumberId,
    remoteJid: normalized.remoteJid,
    messageId: normalized.messageId,
    textBody: normalized.textBody,
    fromMe: normalized.fromMe,
  });

  return NextResponse.json({ ok: true });
}
