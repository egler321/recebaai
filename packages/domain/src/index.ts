/** Core business identifiers */
export type TenantId = string;
export type CustomerId = string;
export type QuoteId = string;
export type PaymentIntentId = string;
export type ScheduledActionId = string;
export type FlowId = string;
export type FlowStepId = string;
export type MessageTemplateId = string;

export type QuoteStatus =
  | "draft"
  | "sent"
  | "reminded"
  | "accepted"
  | "paid"
  | "expired";

export type ScheduledActionStatus = "pending" | "sent" | "failed" | "cancelled";

export type MessagingProvider = "evolution" | "meta";

export type PaymentIntentStatus =
  | "pending"
  | "paid"
  | "expired"
  | "cancelled";

export class Customer {
  constructor(
    public readonly id: CustomerId,
    public readonly tenantId: TenantId,
    public readonly phoneE164: string,
    public readonly displayName: string | null,
    public readonly optInMarketing: boolean
  ) {}
}

export class Quote {
  constructor(
    public readonly id: QuoteId,
    public readonly tenantId: TenantId,
    public readonly customerId: CustomerId,
    public status: QuoteStatus,
    public readonly amountCents: number,
    public readonly currency: string,
    public readonly expiresAt: Date | null
  ) {}

  canSendFollowUp(): boolean {
    return this.status === "sent" || this.status === "reminded";
  }

  markReminded(): void {
    if (this.status === "sent") this.status = "reminded";
  }

  markPaid(): void {
    this.status = "paid";
  }
}

export class PaymentIntent {
  constructor(
    public readonly id: PaymentIntentId,
    public readonly tenantId: TenantId,
    public readonly quoteId: QuoteId | null,
    public status: PaymentIntentStatus,
    public readonly amountCents: number,
    public readonly currency: string,
    public readonly idempotencyKey: string,
    public readonly provider: string = "stub_psp",
    public providerPaymentId: string | null = null
  ) {}

  markPaid(): void {
    this.status = "paid";
  }

  attachProviderPaymentId(providerPaymentId: string): void {
    this.providerPaymentId = providerPaymentId;
  }
}
