import type { TenantId } from "@recebeai/domain";
import type { EventLogRepository, IntegrationRepository } from "../ports";

export type ConnectEvolutionInput = {
  tenantId: TenantId;
  baseUrl: string;
  apiKey: string;
  instanceName: string;
};

export class ConnectEvolutionWhatsAppInstance {
  constructor(
    private readonly integrations: IntegrationRepository,
    private readonly events: EventLogRepository
  ) {}

  async execute(input: ConnectEvolutionInput): Promise<void> {
    const base = input.baseUrl.replace(/\/$/, "");
    await this.integrations.setEvolutionConfig(input.tenantId, {
      baseUrl: base,
      apiKey: input.apiKey,
      instanceName: input.instanceName,
    });
    await this.events.append({
      tenantId: input.tenantId,
      type: "evolution.connected",
      payload: { instanceName: input.instanceName },
    });
  }
}
