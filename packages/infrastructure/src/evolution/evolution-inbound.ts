export type EvolutionInboundPayload = {
  instanceName: string;
  remoteJid: string;
  messageId: string;
  textBody: string | null;
  fromMe: boolean;
};

export function tryParseEvolutionInbound(body: unknown): EvolutionInboundPayload | null {
  if (!body || typeof body !== "object") return null;
  const root = body as Record<string, unknown>;
  const event = root.event;
  if (event !== "messages.upsert") return null;

  const instanceName =
    (typeof root.instance === "string" && root.instance) ||
    (typeof root.instanceName === "string" && root.instanceName) ||
    extractNestedInstance(root);
  if (!instanceName) return null;

  const data = root.data as Record<string, unknown> | undefined;
  const key = (data?.key ?? (root.key as Record<string, unknown> | undefined)) as
    | Record<string, unknown>
    | undefined;
  if (!key?.remoteJid || !key.id) return null;

  const fromMe = Boolean(key.fromMe);
  const message = (data?.message ?? root.message) as Record<string, unknown> | undefined;
  const textBody = extractTextBody(message);

  return {
    instanceName,
    remoteJid: String(key.remoteJid),
    messageId: String(key.id),
    textBody,
    fromMe,
  };
}

function extractNestedInstance(root: Record<string, unknown>): string | null {
  const data = root.data as Record<string, unknown> | undefined;
  const inst = data?.instance as Record<string, unknown> | undefined;
  const name = inst?.instanceName ?? inst?.name;
  return typeof name === "string" ? name : null;
}

function extractTextBody(message: Record<string, unknown> | undefined): string | null {
  if (!message) return null;
  const conv = message.conversation;
  if (typeof conv === "string") return conv;
  const extended = message.extendedTextMessage as Record<string, unknown> | undefined;
  if (extended && typeof extended.text === "string") return extended.text;
  const ephem = message.ephemeralMessage as Record<string, unknown> | undefined;
  if (ephem?.message) {
    return extractTextBody(ephem.message as Record<string, unknown>);
  }
  return null;
}
