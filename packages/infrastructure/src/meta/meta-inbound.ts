export type MetaInboundPayload = {
  messageId: string;
  remoteJid: string;
  textBody: string | null;
  fromMe: boolean;
};

export function tryParseMetaInbound(body: unknown): MetaInboundPayload | null {
  if (!body || typeof body !== "object") return null;
  const root = body as Record<string, unknown>;
  const entry = (root.entry as unknown[])?.[0] as Record<string, unknown> | undefined;
  const change = (entry?.changes as unknown[])?.[0] as Record<string, unknown> | undefined;
  const value = change?.value as Record<string, unknown> | undefined;
  if (!value) return null;

  const statuses = value.statuses as unknown[] | undefined;
  if (statuses && statuses.length > 0) return null;

  const messages = value.messages as unknown[] | undefined;
  const msg = messages?.[0] as Record<string, unknown> | undefined;
  if (!msg || typeof msg.id !== "string") return null;

  const from = msg.from;
  if (typeof from !== "string") return null;
  const remoteJid = from.includes("@") ? from : `${from}@s.whatsapp.net`;

  const type = msg.type;
  let textBody: string | null = null;
  if (type === "text") {
    const t = msg.text as Record<string, unknown> | undefined;
    textBody = typeof t?.body === "string" ? t.body : null;
  }

  return {
    messageId: msg.id,
    remoteJid,
    textBody,
    fromMe: false,
  };
}
