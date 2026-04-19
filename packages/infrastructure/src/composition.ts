import type { SupabaseClient } from "@supabase/supabase-js";
import {
  ConnectEvolutionWhatsAppInstance,
  CreatePixCharge,
  EmitFiscalDocumentAfterPayment,
  HandlePspWebhook,
  ProcessDueScheduledActions,
  ProcessInboundWhatsAppMessage,
  ScheduleQuoteReminders,
  SendPostSaleMessage,
} from "@recebeai/application";
import { EvolutionMessagingAdapter } from "./adapters/evolution-messaging-adapter";
import { MetaMessagingAdapter } from "./adapters/meta-messaging-adapter";
import { RoutingMessagingPort } from "./adapters/routing-messaging-port";
import { SandboxFiscalPort } from "./adapters/sandbox-fiscal-port";
import { StubPaymentPort } from "./adapters/stub-payment-port";
import {
  SupabaseCustomerRepository,
  SupabaseEventLogRepository,
  SupabaseIntegrationRepository,
  SupabasePaymentIntentRepository,
  SupabaseProcessedWebhookRepository,
  SupabaseQuoteRepository,
  SupabaseScheduledActionRepository,
} from "./supabase/supabase-repositories";
import { SystemClock } from "./system-clock";

export function createAppContext(db: SupabaseClient) {
  const quotes = new SupabaseQuoteRepository(db);
  const customers = new SupabaseCustomerRepository(db);
  const payments = new SupabasePaymentIntentRepository(db);
  const events = new SupabaseEventLogRepository(db);
  const integrations = new SupabaseIntegrationRepository(db);
  const scheduled = new SupabaseScheduledActionRepository(db);
  const processedWebhooks = new SupabaseProcessedWebhookRepository(db);

  const evolutionMessaging = new EvolutionMessagingAdapter(integrations);
  const metaMessaging = new MetaMessagingAdapter(async (tenantId) => {
    const { data, error } = await db
      .from("integrations")
      .select("meta_access_token, meta_phone_number_id")
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (error) throw error;
    if (!data?.meta_access_token || !data?.meta_phone_number_id) return null;
    return {
      accessToken: data.meta_access_token as string,
      phoneNumberId: data.meta_phone_number_id as string,
    };
  });
  const messaging = new RoutingMessagingPort(integrations, evolutionMessaging, metaMessaging);
  const paymentPort = new StubPaymentPort();
  const fiscal = new SandboxFiscalPort();
  const clock = new SystemClock();

  return {
    db,
    repos: {
      quotes,
      customers,
      payments,
      events,
      integrations,
      scheduled,
      processedWebhooks,
    },
    messaging,
    paymentPort,
    fiscal,
    clock,
    useCases: {
      processInboundWhatsApp: new ProcessInboundWhatsAppMessage(customers, events),
      connectEvolution: new ConnectEvolutionWhatsAppInstance(integrations, events),
      handlePspWebhook: new HandlePspWebhook(payments, quotes, events),
      createPixCharge: new CreatePixCharge(paymentPort, payments, quotes),
      scheduleQuoteReminders: new ScheduleQuoteReminders(quotes, scheduled),
      processDueScheduled: new ProcessDueScheduledActions(
        scheduled,
        quotes,
        customers,
        messaging,
        clock
      ),
      sendPostSale: new SendPostSaleMessage(quotes, customers, messaging),
      emitFiscalAfterPayment: new EmitFiscalDocumentAfterPayment(quotes, fiscal, events),
    },
  };
}

export type AppContext = ReturnType<typeof createAppContext>;
