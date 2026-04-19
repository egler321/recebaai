import type { QuoteId, TenantId } from "@recebeai/domain";
import type { CustomerRepository, MessagingPort, QuoteRepository } from "../ports";

export class SendPostSaleMessage {
  constructor(
    private readonly quotes: QuoteRepository,
    private readonly customers: CustomerRepository,
    private readonly messaging: MessagingPort
  ) {}

  async execute(input: { tenantId: TenantId; quoteId: QuoteId }): Promise<void> {
    const quote = await this.quotes.findById(input.tenantId, input.quoteId);
    if (!quote || quote.status !== "paid") return;
    const customer = await this.customers.findById(input.tenantId, quote.customerId);
    if (!customer) return;
    await this.messaging.sendText({
      tenantId: input.tenantId,
      toPhoneE164: customer.phoneE164,
      body: "Pagamento confirmado! Obrigado pela preferência. Qualquer coisa, estamos à disposição.",
    });
  }
}
