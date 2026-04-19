import type { TenantId } from "@recebeai/domain";
import type {
  EventLogRepository,
  PaymentIntentRepository,
  QuoteRepository,
} from "../ports";

export type PspWebhookNormalized = {
  tenantId: TenantId;
  provider: string;
  providerPaymentId: string;
  status: "paid" | "pending" | "failed";
  idempotencyKey?: string;
};

export class HandlePspWebhook {
  constructor(
    private readonly payments: PaymentIntentRepository,
    private readonly quotes: QuoteRepository,
    private readonly events: EventLogRepository
  ) {}

  async execute(input: PspWebhookNormalized): Promise<void> {
    let intent = await this.payments.findByProviderPaymentId(
      input.tenantId,
      input.provider,
      input.providerPaymentId
    );
    if (!intent && input.idempotencyKey) {
      intent = await this.payments.findByIdempotencyKey(
        input.tenantId,
        input.idempotencyKey
      );
    }

    if (!intent) {
      await this.events.append({
        tenantId: input.tenantId,
        type: "psp.webhook_unknown_intent",
        payload: { ...input },
        dedupeKey: `psp:unknown:${input.provider}:${input.providerPaymentId}`,
      });
      return;
    }

    if (input.status === "paid") {
      if (intent.status === "paid") return;
      intent.markPaid();
      intent.attachProviderPaymentId(input.providerPaymentId);
      await this.payments.save(intent);

      if (intent.quoteId) {
        const quote = await this.quotes.findById(input.tenantId, intent.quoteId);
        if (quote) {
          quote.markPaid();
          await this.quotes.save(quote);
        }
      }

      await this.events.append({
        tenantId: input.tenantId,
        type: "psp.paid",
        payload: {
          providerPaymentId: input.providerPaymentId,
          paymentIntentId: intent.id,
        },
        dedupeKey: `psp:paid:${input.provider}:${input.providerPaymentId}`,
      });
      return;
    }

    await this.events.append({
      tenantId: input.tenantId,
      type: "psp.webhook",
      payload: { ...input },
      dedupeKey: `psp:${input.provider}:${input.providerPaymentId}:${input.status}`,
    });
  }
}
