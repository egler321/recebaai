import { PaymentIntent } from "@recebeai/domain";
import type { QuoteId, TenantId } from "@recebeai/domain";
import type {
  PaymentIntentRepository,
  PaymentPort,
  QuoteRepository,
} from "../ports";

export type CreatePixChargeCommand = {
  tenantId: TenantId;
  quoteId: QuoteId | null;
  idempotencyKey: string;
};

export class CreatePixCharge {
  constructor(
    private readonly payments: PaymentPort,
    private readonly paymentRepo: PaymentIntentRepository,
    private readonly quotes: QuoteRepository
  ) {}

  async execute(input: CreatePixChargeCommand) {
    const existing = await this.paymentRepo.findByIdempotencyKey(
      input.tenantId,
      input.idempotencyKey
    );
    if (existing) {
      return { paymentIntentId: existing.id, reused: true as const };
    }

    if (!input.quoteId) {
      throw new Error("quoteId is required for MVP Pix charge");
    }

    const quote = await this.quotes.findById(input.tenantId, input.quoteId);
    if (!quote) throw new Error("Quote not found");

    const charge = await this.payments.createPixCharge({
      tenantId: input.tenantId,
      quoteId: input.quoteId,
      amountCents: quote.amountCents,
      currency: quote.currency,
      idempotencyKey: input.idempotencyKey,
      description: `Quote ${input.quoteId}`,
    });

    const intent = new PaymentIntent(
      charge.paymentIntentId,
      input.tenantId,
      input.quoteId,
      "pending",
      quote.amountCents,
      quote.currency,
      input.idempotencyKey,
      "stub_psp",
      charge.providerPaymentId
    );
    await this.paymentRepo.save(intent);

    return {
      paymentIntentId: intent.id,
      copyPaste: charge.copyPaste,
      qrCodeBase64: charge.qrCodeBase64,
      reused: false as const,
    };
  }
}
