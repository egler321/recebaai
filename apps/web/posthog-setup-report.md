<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into the RecebeAI Next.js App Router application. PostHog is initialized via `instrumentation-client.ts` (the recommended approach for Next.js 15.3+), with a reverse proxy configured in `next.config.ts` to route ingestion through `/ingest`. A server-side client (`src/lib/posthog-server.ts`) using `posthog-node` captures critical backend events from webhook handlers. User identification is performed on login. Error tracking via `capture_exceptions` is active globally, with additional `captureException` calls in key flows.

| Event | Description | File |
|---|---|---|
| `user_logged_in` | User successfully submitted the login form; includes `posthog.identify()` with email | `src/app/(public)/login/page.tsx` |
| `onboarding_business_type_selected` | User selected their business type (MEI, PME, contador) in onboarding step 1 | `src/app/onboarding/page.tsx` |
| `onboarding_focus_selected` | User selected their primary focus (conversao, relacionamento, fiscal, tudo) in onboarding step 2 | `src/app/onboarding/page.tsx` |
| `onboarding_whatsapp_connected` | User successfully connected WhatsApp during onboarding | `src/app/onboarding/page.tsx` |
| `onboarding_completed` | User completed onboarding and navigated to the dashboard | `src/app/onboarding/page.tsx` |
| `quote_created` | User clicked "Novo orçamento" on the Conversão page | `src/app/(app)/conversao/page.tsx` |
| `quote_whatsapp_sent` | User clicked the WhatsApp send button on a quote | `src/app/(app)/conversao/orcamentos/page.tsx` |
| `fiscal_invoice_emit_started` | User initiated invoice transmission to SEFAZ | `src/app/(app)/fiscal/emitir/page.tsx` |
| `fiscal_invoice_authorized` | Invoice was successfully authorized by SEFAZ | `src/app/(app)/fiscal/emitir/page.tsx` |
| `campaign_created` | User clicked "Nova campanha" on the Relacionamento page | `src/app/(app)/relacionamento/page.tsx` |
| `client_created` | User clicked "Novo cliente" on the Clientes page | `src/app/(app)/clientes/page.tsx` |
| `payment_received` | PSP webhook confirmed a payment as paid (server-side) | `src/app/api/webhooks/psp/route.ts` |
| `whatsapp_message_received` | Inbound WhatsApp message received via Evolution webhook (server-side) | `src/app/api/webhooks/evolution/route.ts` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- **Dashboard**: [Analytics basics](https://us.posthog.com/project/390419/dashboard/1490385)
- **Onboarding Conversion Funnel**: [https://us.posthog.com/project/390419/insights/Dg3ijWcg](https://us.posthog.com/project/390419/insights/Dg3ijWcg)
- **Daily Logins**: [https://us.posthog.com/project/390419/insights/y8ClbAFt](https://us.posthog.com/project/390419/insights/y8ClbAFt)
- **Payments Received (Daily)**: [https://us.posthog.com/project/390419/insights/9y1MoApQ](https://us.posthog.com/project/390419/insights/9y1MoApQ)
- **Quote & Invoice Activity**: [https://us.posthog.com/project/390419/insights/mfyTpPD2](https://us.posthog.com/project/390419/insights/mfyTpPD2)
- **Onboarding Focus Distribution**: [https://us.posthog.com/project/390419/insights/Nc1GoWfW](https://us.posthog.com/project/390419/insights/Nc1GoWfW)

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/integration-nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
