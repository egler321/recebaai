import type { TenantId } from "@recebeai/domain";
import type { QuoteRepository, ScheduledActionRepository } from "../ports";

export type ScheduleQuoteRemindersInput = {
  tenantId: TenantId;
  reminderDelayMs: number;
};

export class ScheduleQuoteReminders {
  constructor(
    private readonly quotes: QuoteRepository,
    private readonly scheduled: ScheduledActionRepository
  ) {}

  async execute(input: ScheduleQuoteRemindersInput): Promise<{ created: number }> {
    const eligible = await this.quotes.listEligibleForFollowUp(input.tenantId);
    const runAt = new Date(Date.now() + input.reminderDelayMs);
    let created = 0;
    for (const quote of eligible) {
      await this.scheduled.create({
        tenantId: input.tenantId,
        type: "quote_reminder",
        payload: { quoteId: quote.id },
        runAt,
        status: "pending",
      });
      created += 1;
    }
    return { created };
  }
}
