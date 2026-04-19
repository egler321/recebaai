import type {
  IntegrationRepository,
  MessagingPort,
  SendMediaInput,
  SendTextInput,
} from "@recebeai/application";

export class RoutingMessagingPort implements MessagingPort {
  constructor(
    private readonly integrations: IntegrationRepository,
    private readonly evolution: MessagingPort,
    private readonly meta: MessagingPort
  ) {}

  async sendText(input: SendTextInput): Promise<{ externalMessageId: string }> {
    const provider = await this.integrations.getMessagingProvider(input.tenantId);
    if (provider === "meta") return this.meta.sendText(input);
    return this.evolution.sendText(input);
  }

  async sendMedia(input: SendMediaInput): Promise<{ externalMessageId: string }> {
    const provider = await this.integrations.getMessagingProvider(input.tenantId);
    if (provider === "meta" && this.meta.sendMedia) {
      return this.meta.sendMedia(input);
    }
    if (this.evolution.sendMedia) {
      return this.evolution.sendMedia(input);
    }
    throw new Error("sendMedia not supported");
  }
}
