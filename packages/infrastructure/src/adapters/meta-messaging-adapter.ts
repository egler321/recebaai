import type { MessagingPort, SendTextInput } from "@recebeai/application";

type MetaConfig = {
  accessToken: string;
  phoneNumberId: string;
};

export class MetaMessagingAdapter implements MessagingPort {
  constructor(
    private readonly getConfig: (tenantId: string) => Promise<MetaConfig | null>,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  async sendText(input: SendTextInput): Promise<{ externalMessageId: string }> {
    const cfg = await this.getConfig(input.tenantId);
    if (!cfg) throw new Error("Meta WhatsApp not configured for tenant");

    const url = `https://graph.facebook.com/v21.0/${cfg.phoneNumberId}/messages`;
    const res = await this.fetchImpl(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: input.toPhoneE164.replace("+", ""),
        type: "text",
        text: { body: input.body },
      }),
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(`Meta sendText failed: ${res.status} ${t}`);
    }
    const json = (await res.json()) as { messages?: { id?: string }[] };
    const id = json.messages?.[0]?.id ?? "unknown";
    return { externalMessageId: id };
  }
}
