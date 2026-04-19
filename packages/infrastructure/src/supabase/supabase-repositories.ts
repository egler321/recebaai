import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CustomerRepository,
  EventLogRepository,
  IntegrationRepository,
  PaymentIntentRepository,
  ProcessedWebhookRepository,
  QuoteRepository,
  ScheduledActionRepository,
  ScheduledActionRow,
} from "@recebeai/application";
import { Customer, PaymentIntent, Quote } from "@recebeai/domain";
import type {
  CustomerId,
  PaymentIntentId,
  PaymentIntentStatus,
  QuoteId,
  QuoteStatus,
  ScheduledActionId,
  TenantId,
} from "@recebeai/domain";

type QuoteRow = {
  id: string;
  tenant_id: string;
  customer_id: string;
  status: QuoteStatus;
  amount_cents: number;
  currency: string;
  expires_at: string | null;
};

type CustomerRow = {
  id: string;
  tenant_id: string;
  phone_e164: string;
  display_name: string | null;
  opt_in_marketing: boolean;
};

type PaymentIntentRow = {
  id: string;
  tenant_id: string;
  quote_id: string | null;
  status: PaymentIntentStatus;
  amount_cents: number;
  currency: string;
  idempotency_key: string;
  provider: string;
  provider_payment_id: string | null;
};

export class SupabaseQuoteRepository implements QuoteRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findById(tenantId: TenantId, quoteId: QuoteId): Promise<Quote | null> {
    const { data, error } = await this.db
      .from("quotes")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("id", quoteId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return mapQuote(data as QuoteRow);
  }

  async save(quote: Quote): Promise<void> {
    const { error } = await this.db
      .from("quotes")
      .update({
        status: quote.status,
      })
      .eq("id", quote.id)
      .eq("tenant_id", quote.tenantId);
    if (error) throw error;
  }

  async listEligibleForFollowUp(tenantId: TenantId): Promise<Quote[]> {
    const { data, error } = await this.db
      .from("quotes")
      .select("*")
      .eq("tenant_id", tenantId)
      .in("status", ["sent", "reminded"]);
    if (error) throw error;
    return (data as QuoteRow[]).map(mapQuote);
  }
}

function mapQuote(row: QuoteRow): Quote {
  return new Quote(
    row.id,
    row.tenant_id,
    row.customer_id,
    row.status,
    row.amount_cents,
    row.currency,
    row.expires_at ? new Date(row.expires_at) : null
  );
}

export class SupabaseCustomerRepository implements CustomerRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findById(tenantId: TenantId, customerId: CustomerId): Promise<Customer | null> {
    const { data, error } = await this.db
      .from("customers")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("id", customerId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return mapCustomer(data as CustomerRow);
  }

  async upsertFromInboundPhone(
    tenantId: TenantId,
    phoneE164: string,
    displayName: string | null
  ): Promise<Customer> {
    const { data, error } = await this.db
      .from("customers")
      .upsert(
        {
          tenant_id: tenantId,
          phone_e164: phoneE164,
          display_name: displayName,
          opt_in_marketing: false,
        },
        { onConflict: "tenant_id,phone_e164" }
      )
      .select("*")
      .single();
    if (error) throw error;
    return mapCustomer(data as CustomerRow);
  }
}

function mapCustomer(row: CustomerRow): Customer {
  return new Customer(
    row.id,
    row.tenant_id,
    row.phone_e164,
    row.display_name,
    row.opt_in_marketing
  );
}

export class SupabasePaymentIntentRepository implements PaymentIntentRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findByProviderPaymentId(
    tenantId: TenantId,
    provider: string,
    providerPaymentId: string
  ): Promise<PaymentIntent | null> {
    const { data, error } = await this.db
      .from("payment_intents")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("provider", provider)
      .eq("provider_payment_id", providerPaymentId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return mapPaymentIntent(data as PaymentIntentRow);
  }

  async findById(tenantId: TenantId, id: PaymentIntentId): Promise<PaymentIntent | null> {
    const { data, error } = await this.db
      .from("payment_intents")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return mapPaymentIntent(data as PaymentIntentRow);
  }

  async findByIdempotencyKey(
    tenantId: TenantId,
    idempotencyKey: string
  ): Promise<PaymentIntent | null> {
    const { data, error } = await this.db
      .from("payment_intents")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("idempotency_key", idempotencyKey)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return mapPaymentIntent(data as PaymentIntentRow);
  }

  async save(intent: PaymentIntent): Promise<void> {
    const { error } = await this.db.from("payment_intents").upsert({
      id: intent.id,
      tenant_id: intent.tenantId,
      quote_id: intent.quoteId,
      status: intent.status,
      amount_cents: intent.amountCents,
      currency: intent.currency,
      idempotency_key: intent.idempotencyKey,
      provider: intent.provider,
      provider_payment_id: intent.providerPaymentId,
    });
    if (error) throw error;
  }
}

function mapPaymentIntent(row: PaymentIntentRow): PaymentIntent {
  return new PaymentIntent(
    row.id,
    row.tenant_id,
    row.quote_id,
    row.status,
    row.amount_cents,
    row.currency,
    row.idempotency_key,
    row.provider,
    row.provider_payment_id
  );
}

export class SupabaseEventLogRepository implements EventLogRepository {
  constructor(private readonly db: SupabaseClient) {}

  async append(input: {
    tenantId: TenantId;
    type: string;
    payload: Record<string, unknown>;
    dedupeKey?: string;
  }): Promise<void> {
    const { error } = await this.db.from("events").insert({
      tenant_id: input.tenantId,
      type: input.type,
      payload: input.payload,
      dedupe_key: input.dedupeKey ?? null,
    });
    if (error) {
      if (error.code === "23505") return;
      throw error;
    }
  }
}

export class SupabaseIntegrationRepository implements IntegrationRepository {
  constructor(private readonly db: SupabaseClient) {}

  async getEvolutionConfig(tenantId: TenantId): Promise<{
    baseUrl: string;
    apiKey: string;
    instanceName: string;
  } | null> {
    const { data, error } = await this.db
      .from("integrations")
      .select("*")
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (error) throw error;
    if (!data?.evolution_base_url || !data.evolution_api_key || !data.evolution_instance_name) {
      return null;
    }
    return {
      baseUrl: data.evolution_base_url as string,
      apiKey: data.evolution_api_key as string,
      instanceName: data.evolution_instance_name as string,
    };
  }

  async setEvolutionConfig(
    tenantId: TenantId,
    config: { baseUrl: string; apiKey: string; instanceName: string }
  ): Promise<void> {
    const { error } = await this.db.from("integrations").upsert(
      {
        tenant_id: tenantId,
        evolution_base_url: config.baseUrl,
        evolution_api_key: config.apiKey,
        evolution_instance_name: config.instanceName,
      },
      { onConflict: "tenant_id" }
    );
    if (error) throw error;
  }

  async getMessagingProvider(tenantId: TenantId): Promise<"evolution" | "meta"> {
    const { data, error } = await this.db
      .from("tenants")
      .select("messaging_provider")
      .eq("id", tenantId)
      .maybeSingle();
    if (error) throw error;
    const p = data?.messaging_provider as "evolution" | "meta" | undefined;
    return p === "meta" ? "meta" : "evolution";
  }

  async findTenantIdByEvolutionInstance(instanceName: string): Promise<TenantId | null> {
    const { data, error } = await this.db
      .from("integrations")
      .select("tenant_id")
      .eq("evolution_instance_name", instanceName)
      .maybeSingle();
    if (error) throw error;
    return (data?.tenant_id as TenantId | undefined) ?? null;
  }
}

export class SupabaseScheduledActionRepository implements ScheduledActionRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listDue(
    tenantId: TenantId | null,
    before: Date,
    limit: number
  ): Promise<ScheduledActionRow[]> {
    let q = this.db
      .from("scheduled_actions")
      .select("*")
      .eq("status", "pending")
      .lte("run_at", before.toISOString())
      .order("run_at", { ascending: true })
      .limit(limit);
    if (tenantId) q = q.eq("tenant_id", tenantId);
    const { data, error } = await q;
    if (error) throw error;
    return (data as Record<string, unknown>[]).map((row) => ({
      id: row.id as ScheduledActionId,
      tenantId: row.tenant_id as TenantId,
      type: row.type as string,
      payload: row.payload as Record<string, unknown>,
      runAt: new Date(row.run_at as string),
      status: row.status as ScheduledActionRow["status"],
    }));
  }

  async updateStatus(id: ScheduledActionId, status: ScheduledActionRow["status"]): Promise<void> {
    const { error } = await this.db.from("scheduled_actions").update({ status }).eq("id", id);
    if (error) throw error;
  }

  async create(
    input: Omit<ScheduledActionRow, "id"> & { id?: ScheduledActionId }
  ): Promise<ScheduledActionId> {
    const id = input.id ?? (randomUUID() as ScheduledActionId);
    const { error } = await this.db.from("scheduled_actions").insert({
      id,
      tenant_id: input.tenantId,
      type: input.type,
      payload: input.payload,
      run_at: input.runAt.toISOString(),
      status: input.status,
    });
    if (error) throw error;
    return id;
  }
}

export class SupabaseProcessedWebhookRepository implements ProcessedWebhookRepository {
  constructor(private readonly db: SupabaseClient) {}

  async tryClaim(input: {
    tenantId: TenantId;
    source: string;
    externalId: string;
  }): Promise<boolean> {
    const { error } = await this.db.from("processed_webhooks").insert({
      tenant_id: input.tenantId,
      source: input.source,
      external_id: input.externalId,
    });
    if (error?.code === "23505") return false;
    if (error) throw error;
    return true;
  }
}
