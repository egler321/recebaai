import type {
  IntegrationRepository,
  MessagingPort,
  SendTextInput,
} from "@recebeai/application";

function toEvolutionNumber(phoneE164: string): string {
  return phoneE164.replace(/\D/g, "");
}

export class EvolutionMessagingAdapter implements MessagingPort {
  constructor(
    private readonly integrations: IntegrationRepository,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  async sendText(input: SendTextInput): Promise<{ externalMessageId: string }> {
    const cfg = await this.integrations.getEvolutionConfig(input.tenantId);
    if (!cfg) throw new Error("Evolution not configured for tenant");

    const base = cfg.baseUrl.replace(/\/$/, "");
    const url = `${base}/message/sendText/${encodeURIComponent(cfg.instanceName)}`;
    const res = await this.fetchImpl(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.apiKey,
      },
      body: JSON.stringify({
        number: toEvolutionNumber(input.toPhoneE164),
        text: input.body,
      }),
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(`Evolution sendText failed: ${res.status} ${t}`);
    }
    const json = (await res.json()) as { key?: { id?: string } };
    const id = json.key?.id ?? "unknown";
    return { externalMessageId: id };
  }
}
