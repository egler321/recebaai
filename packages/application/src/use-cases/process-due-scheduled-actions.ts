import type { TenantId } from "@recebeai/domain";
import type {
  ClockPort,
  CustomerRepository,
  MessagingPort,
  QuoteRepository,
  ScheduledActionRepository,
} from "../ports";
import type { QuoteId } from "@recebeai/domain";

export class ProcessDueScheduledActions {
  constructor(
    private readonly scheduled: ScheduledActionRepository,
    private readonly quotes: QuoteRepository,
    private readonly customers: CustomerRepository,
    private readonly messaging: MessagingPort,
    private readonly clock: ClockPort
  ) {}

  async execute(input: { tenantId: TenantId | null; limit?: number }): Promise<{ processed: number }> {
    const limit = input.limit ?? 50;
    const due = await this.scheduled.listDue(input.tenantId, this.clock.now(), limit);
    let processed = 0;
    for (const row of due) {
      try {
        if (row.type === "quote_reminder") {
          const quoteId = row.payload.quoteId as QuoteId | undefined;
          if (!quoteId) {
            await this.scheduled.updateStatus(row.id, "failed");
            continue;
          }
          const quote = await this.quotes.findById(row.tenantId, quoteId);
          if (!quote || !quote.canSendFollowUp()) {
            await this.scheduled.updateStatus(row.id, "cancelled");
            continue;
          }
          const customer = await this.customers.findById(row.tenantId, quote.customerId);
          if (!customer) {
            await this.scheduled.updateStatus(row.id, "failed");
            continue;
          }
          await this.messaging.sendText({
            tenantId: row.tenantId,
            toPhoneE164: customer.phoneE164,
            body: `Olá! Passando para lembrar do orçamento #${quote.id.slice(0, 8)} no valor de R$ ${(quote.amountCents / 100).toFixed(2)}. Posso ajudar com alguma dúvida?`,
          });
          quote.markReminded();
          await this.quotes.save(quote);
        }
        await this.scheduled.updateStatus(row.id, "sent");
        processed += 1;
      } catch {
        await this.scheduled.updateStatus(row.id, "failed");
      }
    }
    return { processed };
  }
}
