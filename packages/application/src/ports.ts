import type {
  Customer,
  CustomerId,
  PaymentIntent,
  PaymentIntentId,
  Quote,
  QuoteId,
  ScheduledActionId,
  TenantId,
} from "@recebeai/domain";

export type SendTextInput = {
  tenantId: TenantId;
  toPhoneE164: string;
  body: string;
};

export type SendMediaInput = {
  tenantId: TenantId;
  toPhoneE164: string;
  mediaUrl: string;
  caption?: string;
};

export interface MessagingPort {
  sendText(input: SendTextInput): Promise<{ externalMessageId: string }>;
  sendMedia?(input: SendMediaInput): Promise<{ externalMessageId: string }>;
}

export type CreatePixChargeInput = {
  tenantId: TenantId;
  quoteId: QuoteId | null;
  amountCents: number;
  currency: string;
  idempotencyKey: string;
  description?: string;
};

export type PixChargeResult = {
  paymentIntentId: PaymentIntentId;
  providerPaymentId: string;
  copyPaste?: string;
  qrCodeBase64?: string;
};

export interface PaymentPort {
  createPixCharge(input: CreatePixChargeInput): Promise<PixChargeResult>;
}

export type EnqueueInput = {
  tenantId: TenantId;
  type: string;
  payload: Record<string, unknown>;
  runAt: Date;
};

export interface QueuePort {
  enqueue(input: EnqueueInput): Promise<ScheduledActionId>;
}

export interface ClockPort {
  now(): Date;
}

export interface QuoteRepository {
  findById(tenantId: TenantId, quoteId: QuoteId): Promise<Quote | null>;
  save(quote: Quote): Promise<void>;
  listEligibleForFollowUp(tenantId: TenantId): Promise<Quote[]>;
}

export interface CustomerRepository {
  findById(tenantId: TenantId, customerId: CustomerId): Promise<Customer | null>;
  upsertFromInboundPhone(
    tenantId: TenantId,
    phoneE164: string,
    displayName: string | null
  ): Promise<Customer>;
}

export interface PaymentIntentRepository {
  findByProviderPaymentId(
    tenantId: TenantId,
    provider: string,
    providerPaymentId: string
  ): Promise<PaymentIntent | null>;
  findById(tenantId: TenantId, id: PaymentIntentId): Promise<PaymentIntent | null>;
  findByIdempotencyKey(
    tenantId: TenantId,
    idempotencyKey: string
  ): Promise<PaymentIntent | null>;
  save(intent: PaymentIntent): Promise<void>;
}

export interface EventLogRepository {
  append(input: {
    tenantId: TenantId;
    type: string;
    payload: Record<string, unknown>;
    dedupeKey?: string;
  }): Promise<void>;
}

export interface IntegrationRepository {
  getEvolutionConfig(tenantId: TenantId): Promise<{
    baseUrl: string;
    apiKey: string;
    instanceName: string;
  } | null>;
  setEvolutionConfig(
    tenantId: TenantId,
    config: { baseUrl: string; apiKey: string; instanceName: string }
  ): Promise<void>;
  getMessagingProvider(tenantId: TenantId): Promise<"evolution" | "meta">;
  findTenantIdByEvolutionInstance(instanceName: string): Promise<TenantId | null>;
}

export type ScheduledActionRow = {
  id: ScheduledActionId;
  tenantId: TenantId;
  type: string;
  payload: Record<string, unknown>;
  runAt: Date;
  status: "pending" | "sent" | "failed" | "cancelled";
};

export interface ScheduledActionRepository {
  listDue(
    tenantId: TenantId | null,
    before: Date,
    limit: number
  ): Promise<ScheduledActionRow[]>;
  updateStatus(
    id: ScheduledActionId,
    status: ScheduledActionRow["status"]
  ): Promise<void>;
  create(input: Omit<ScheduledActionRow, "id"> & { id?: ScheduledActionId }): Promise<ScheduledActionId>;
}

export interface ProcessedWebhookRepository {
  tryClaim(input: {
    tenantId: TenantId;
    source: string;
    externalId: string;
  }): Promise<boolean>;
}

export interface FiscalPort {
  emitDocument(input: {
    tenantId: TenantId;
    quoteId: QuoteId;
    customerId: CustomerId;
  }): Promise<{ externalDocumentId: string; status: string }>;
}
