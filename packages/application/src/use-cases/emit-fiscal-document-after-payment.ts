import type { QuoteId, TenantId } from "@recebeai/domain";
import type {
  EventLogRepository,
  FiscalPort,
  QuoteRepository,
} from "../ports";

export class EmitFiscalDocumentAfterPayment {
  constructor(
    private readonly quotes: QuoteRepository,
    private readonly fiscal: FiscalPort,
    private readonly events: EventLogRepository
  ) {}

  async execute(input: { tenantId: TenantId; quoteId: QuoteId }): Promise<void> {
    const quote = await this.quotes.findById(input.tenantId, input.quoteId);
    if (!quote || quote.status !== "paid") return;
    const result = await this.fiscal.emitDocument({
      tenantId: input.tenantId,
      quoteId: quote.id,
      customerId: quote.customerId,
    });
    await this.events.append({
      tenantId: input.tenantId,
      type: "fiscal.emit_requested",
      payload: {
        quoteId: quote.id,
        externalDocumentId: result.externalDocumentId,
        status: result.status,
      },
    });
  }
}
