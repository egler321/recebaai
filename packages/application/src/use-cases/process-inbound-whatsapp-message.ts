import type { TenantId } from "@recebeai/domain";
import type { CustomerRepository, EventLogRepository } from "../ports";

export type EvolutionInboundNormalized = {
  tenantId: TenantId;
  instanceName: string;
  remoteJid: string;
  messageId: string;
  textBody: string | null;
  fromMe: boolean;
};

export class ProcessInboundWhatsAppMessage {
  constructor(
    private readonly customers: CustomerRepository,
    private readonly events: EventLogRepository
  ) {}

  async execute(input: EvolutionInboundNormalized): Promise<void> {
    if (input.fromMe) return;

    const phone = normalizeJidToE164(input.remoteJid);
    await this.customers.upsertFromInboundPhone(
      input.tenantId,
      phone,
      null
    );

    await this.events.append({
      tenantId: input.tenantId,
      type: "whatsapp.inbound",
      payload: {
        instance: input.instanceName,
        messageId: input.messageId,
        text: input.textBody,
        remoteJid: input.remoteJid,
      },
      dedupeKey: `evolution:${input.instanceName}:${input.messageId}`,
    });
  }
}

function normalizeJidToE164(jid: string): string {
  const user = jid.split("@")[0] ?? jid;
  const digits = user.replace(/\D/g, "");
  if (digits.startsWith("55") && digits.length >= 12) {
    return `+${digits}`;
  }
  if (digits.startsWith("+")) return digits;
  return `+${digits}`;
}
