---
name: Implementação PRD SDD RecebeAI
overview: Implementar o produto descrito no PRD/SDD em fases alinhadas às Releases 1–3, começando no repositório atual com monorepo Next.js + Supabase + Clean Architecture, WhatsApp **Evolution primeiro**, depois adapter Meta; em seguida Fiscal v1 e expansões.
todos:
  - id: mono-scaffold
    content: Criar workspaces apps/web + packages/domain|application|infrastructure, ESLint boundaries, TS paths
    status: completed
  - id: supabase-schema-r1
    content: "Migrations Supabase: tenants, memberships, customers, quotes, payment_intents, flows, scheduled_actions, events, integrations (Evolution fields)"
    status: completed
  - id: evolution-webhook-inbound
    content: Route POST /api/webhooks/evolution + adapter + ProcessInboundWhatsAppMessage + idempotência
    status: completed
  - id: evolution-onboarding
    content: ConnectEvolutionWhatsAppInstance + BFF QR + persistência instância/tenant
    status: completed
  - id: pix-psp
    content: PaymentPort mínimo + webhook PSP + conciliação com quotes
    status: completed
  - id: follow-up-engine
    content: ScheduleQuoteReminders + worker/cron + MessagingPort outbound Evolution
    status: completed
  - id: meta-adapter
    content: MetaMessagingAdapter + /api/webhooks/meta + feature flag por tenant
    status: completed
  - id: fiscal-r2
    content: Tabelas fiscal_* + FiscalPort + adapter sandbox + /api/webhooks/fiscal
    status: completed
isProject: false
---

# Plano de implementação — PRD/SDD RecebeAI (código)

## Premissas confirmadas

- **Roadmap completo** em entregas sequenciais; **primeiro ciclo** foca **Release 1** no repo [recebeai](c:\Users\Antonio_Dev\Documents\GitHub\recebeai\recebeai).
- **WhatsApp:** integrar **Evolution API primeiro** ([documentação v2](https://doc.evolution-api.com/)); Meta Cloud API como **segundo adapter** do mesmo `MessagingPort` ([PRD §3.7](docs/PRD-plataforma-receita-automatizada.md), [SDD §2.3.0](docs/SDD-plataforma-receita-automatizada.md)).

## Estado atual do repositório

- Predominantemente **AIOX** + [docs/](docs/); **não existe** `apps/web` nem `packages/*` aplicativos ainda. O SDD já normatiza monorepo e camadas ([SDD §1.2.4](docs/SDD-plataforma-receita-automatizada.md)).

## Fase 0 — Fundação do monorepo e tooling

1. Adicionar na raiz (ou subpasta `apps/recebeai-web` se preferir não misturar com AIOX): **pnpm ou npm workspaces** com:
   - `apps/web` — Next.js 15 App Router, TypeScript, Tailwind, Zod.
   - `packages/domain` — entidades e políticas (Quote, Customer, PaymentIntent, enums de estado).
   - `packages/application` — casos de uso + **interfaces** dos ports (`MessagingPort`, `PaymentPort`, `QueuePort`, `ClockPort`, repositórios).
   - `packages/infrastructure` — Supabase repos, `EvolutionMessagingAdapter`, depois `MetaMessagingAdapter`, `PaymentPort` (ex.: Asaas/Efí conforme escolha), fila (começar com `pg` + `pg_cron` ou Inngest conforme SDD).
2. **ESLint** `no-restricted-imports` bloqueando `next`, `@supabase/*` e `fetch` em `packages/domain` ([SDD §10 DoD](docs/SDD-plataforma-receita-automatizada.md)).
3. **Supabase:** pasta `supabase/migrations` com schema inicial alinhado ao [SDD §3.1](docs/SDD-plataforma-receita-automatizada.md): `tenants`, `memberships`, `customers`, `quotes`, `payment_intents`, `message_templates`, `flows` / `flow_steps`, `scheduled_actions`, `events`, `integrations` (incl. campos Evolution: `base_url`, `api_key`, `instance_name`, webhook secret).
4. **RLS** por `tenant_id` + políticas mínimas; uso de `service_role` só em workers/route handlers documentados.

## Fase 1 — Release 1 (MVP) com Evolution primeiro

**Objetivos PRD [§4.1](docs/PRD-plataforma-receita-automatizada.md):** follow-up de orçamento, lembrete de pagamento, pós-venda, **Pix**, WhatsApp via **Evolution**.

1. **Composição DI** em `apps/web` (factory por request): injetar implementações concretas dos ports.
2. **Webhooks** ([SDD §5](docs/SDD-plataforma-receita-automatizada.md)):
   - `POST /api/webhooks/evolution` — validar `EVOLUTION_WEBHOOK_SECRET`, normalizar payload, idempotência → `ProcessInboundWhatsAppMessage`.
   - `POST /api/webhooks/psp` — stub ou integração real mínima do PSP escolhido.
3. **Onboarding Evolution** ([SDD §4.1b](docs/SDD-plataforma-receita-automatizada.md)): Route Handlers + caso de uso `ConnectEvolutionWhatsAppInstance`; BFF para QR (nunca expor API key ao browser).
4. **Casos de uso:** `ScheduleQuoteReminders`, `AdvanceQuoteFollowUp`, `CreatePixCharge`, `HandlePspWebhook`, `SendPostSaleMessage` — orquestrando `MessagingPort` + repos ([SDD §4.2–4.4](docs/SDD-plataforma-receita-automatizada.md)).
5. **UI mínima:** login (Supabase Auth), CRUD tenant, conectar instância Evolution, lista de orçamentos e disparos agendados, logs de eventos.

## Fase 2 — Adapter Meta (paridade Cloud API)

- Implementar `MetaMessagingAdapter` + `GET/POST /api/webhooks/meta` com verificação `hub.challenge` e assinatura `X-Hub-Signature-256`.
- Feature flag / config por tenant: `messaging_provider = evolution | meta`.
- Testes de contrato e fixtures de webhook (DoD).

## Fase 3 — Release 2 Fiscal v1

1. Migrations: `fiscal_profiles`, `fiscal_catalog_items`, `fiscal_documents`, `fiscal_document_files`, `fiscal_events` ([SDD §3.1](docs/SDD-plataforma-receita-automatizada.md)).
2. `FiscalPort` + adapter HTTP para **um** provedor escolhido em discovery (sandbox obrigatório) ([SDD §2.3.1](docs/SDD-plataforma-receita-automatizada.md), [SDD Fase D](docs/SDD-plataforma-receita-automatizada.md)).
3. Casos de uso `EmitFiscalDocumentAfterPayment`, webhooks `/api/webhooks/fiscal`, painel de rejeições ([PRD §4.2](docs/PRD-plataforma-receita-automatizada.md)).
4. Integração envio PDF por WhatsApp (respeitando limites Evolution vs Meta).

## Fase 4 — Release 3 e hardening

- Segundo documento fiscal, IA assistida com HITL, relatórios ([PRD §4.3](docs/PRD-plataforma-receita-automatizada.md)).
- Observabilidade (Sentry, métricas), rate limits, runbooks ([SDD §6–10](docs/SDD-plataforma-receita-automatizada.md)).

## Dependências externas (você precisará configurar)

- Conta **Supabase** + URLs no `.env` (não commitar segredos).
- Instância **Evolution API** (Docker) acessível pela Vercel (URL pública TLS).
- **PSP** com sandbox (chaves de API).
- Para Meta: WABA + tokens (fase 2).

## Riscos a não ignorar no código

- **ToS / banimento** Evolution — feature flag e termo de aceite no fluxo de onboarding ([PRD §3.7.4](docs/PRD-plataforma-receita-automatizada.md)).
- **Fiscal:** sem parecer contador; apenas fluxos e integração técnica até validação jurídica.

## Ordem sugerida de PRs (incremental)

1. `chore: monorepo + eslint boundaries + supabase schema v0`
2. `feat: evolution webhook + inbound message use case`
3. `feat: evolution connect + outbound send`
4. `feat: quotes + scheduled follow-ups + pix webhook`
5. `feat: meta messaging adapter` (opcional ordem trocada se negócio exigir)
6. `feat: fiscal schema + FiscalPort stub`
7. `feat: fiscal provider integration` (sandbox)
