import { NextResponse } from "next/server";
import { z } from "zod";
import { getAppContext } from "@/server/app-context";
import { getPostHogClient } from "@/lib/posthog-server";

export const runtime = "nodejs";

const bodySchema = z.object({
  tenantId: z.string().uuid(),
  provider: z.string().default("stub_psp"),
  providerPaymentId: z.string().min(1),
  status: z.enum(["paid", "pending", "failed"]),
  idempotencyKey: z.string().optional(),
});

export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  const expected = process.env.PSP_WEBHOOK_SECRET;
  if (expected && auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const ctx = getAppContext();
  const input = parsed.data;

  await ctx.useCases.handlePspWebhook.execute({
    tenantId: input.tenantId,
    provider: input.provider,
    providerPaymentId: input.providerPaymentId,
    status: input.status,
    idempotencyKey: input.idempotencyKey,
  });

  if (input.status === "paid") {
    const intent = await ctx.repos.payments.findByProviderPaymentId(
      input.tenantId,
      input.provider,
      input.providerPaymentId
    );
    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: input.tenantId,
      event: "payment_received",
      properties: {
        provider: input.provider,
        provider_payment_id: input.providerPaymentId,
        quote_id: intent?.quoteId ?? null,
        tenant_id: input.tenantId,
      },
    });
    if (intent?.quoteId) {
      await ctx.useCases.sendPostSale.execute({
        tenantId: input.tenantId,
        quoteId: intent.quoteId,
      });
      await ctx.useCases.emitFiscalAfterPayment.execute({
        tenantId: input.tenantId,
        quoteId: intent.quoteId,
      });
    }
  }

  return NextResponse.json({ ok: true });
}
