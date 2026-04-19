# SDD — Plataforma de Receita Automatizada (MEI/PME)

**Versão:** 1.3  
**Data:** 2026-04-18 (atualizado em 2026-04-19 — integração fiscal; Clean Architecture; **Evolution API** / WhatsApp)  
**Companion:** `docs/PRD-plataforma-receita-automatizada.md`  
**Ambiente de referência:** custo inicial baixo, **pronto para escala**, stack **Vercel + Supabase** (+ serviços gerenciados).

**Aviso:** integração com **SEFAZ**, **prefeituras** e **Sistema Nacional da NFS-e** envolve contratos, **certificados digitais** e leitura contínua de manuais oficiais. Esta seção descreve **padrões de arquitetura**; cada ambiente (UF/município) exige **homologação específica**.

---

## 1. Visão da arquitetura

### 1.1 Estilo arquitetural

- **Monólito modular** inicial (um deploy web) + **Edge/API routes** para webhooks de baixa latência.
- **Clean Architecture pragmática** (Uncle Bob) + **Hexagonal / Ports and Adapters** (Cockburn): núcleo estável, integrações na periferia; **sem microserviços** na fase inicial.
- **Supabase** como backend-as-a-service: Postgres (fonte da verdade), Auth, Row Level Security, Storage, Realtime opcional — consumido via **adaptadores de persistência**, não a partir de entidades de domínio.
- **Workers assíncronos** para envio de mensagens e retries (evitar processamento pesado no request do webhook).
- **12-Factor App:** config por ambiente (`DATABASE_URL`, segredos na Vercel), logs como **stream** estruturado, processos admin como **jobs** (não SSH), desacoplamento build/release.

### 1.2 Clean Architecture, ports e bounded contexts

#### 1.2.1 Regra de dependência e camadas

```mermaid
flowchart TB
  subgraph delivery [Delivery]
    Routes[RouteHandlers_ServerActions]
    Webhooks[Webhooks_Meta_PSP_Fiscal]
  end

  subgraph app [Application]
    UC[UseCases_Orchestration]
    Ports[Ports_Interfaces]
  end

  subgraph domain [Domain]
    Ent[Entities_ValueObjects]
    DomSvc[DomainServices_Policies]
  end

  subgraph infra [Infrastructure]
    DB[SupabaseRepositories]
    Ext[Meta_PSP_Fiscal_Adapters]
    QInfra[Queue_Inngest_etc]
  end

  Routes --> UC
  Webhooks --> UC
  UC --> Ports
  UC --> Ent
  DomSvc --> Ent
  DB -.-> Ports
  Ext -.-> Ports
  QInfra -.-> Ports
```

- **Delivery:** apenas validação (**Zod**), autenticação de sessão, mapeamento HTTP → comando DTO → **caso de uso**; sem regra de negócio complexa.
- **Application:** casos de uso (`ConfirmPixPayment`, `ScheduleFollowUp`, `EmitFiscalDocument`, …) que orquestram **ports** e entidades.
- **Domain:** entidades, value objects, políticas invariantes (ex.: transição de estado de `Quote`, idempotência de negócio onde couber).
- **Infrastructure:** `createClient` Supabase, HTTP clients Meta/PSP/**Evolution**/adapters de **`FiscalPort`**, fila; **única camada** que conhece SDKs e URLs externas.

#### 1.2.2 Ports obrigatórios (evolução do `FiscalProvider`)

| Port | Responsabilidade |
|------|------------------|
| `MessagingPort` | Enviar mensagens/templates ou texto/mídia; abstrai **Meta Cloud API**, **BSP** ou **Evolution API** (adapter dedicado) |
| `PaymentPort` | Criar/consultar cobrança Pix, webhooks de pagamento |
| `FiscalPort` | Emissão/consulta/cancelamento de documentos fiscais (evolução nominal de `FiscalProvider`) |
| `QueuePort` | Enfileirar trabalhos assíncronos com retries |
| `ClockPort` | Tempo testável (UTC) |
| `TenantContext` / `UnitOfWork` | Escopo `tenant_id`, transações, RLS via service role onde aplicável |

Implementações concretas ficam em `packages/infrastructure` (ou pasta equivalente), injetadas na composição raiz do app (Next **Route Handlers** / worker).

#### 1.2.3 Bounded contexts (DDD leve)

| Contexto | Responsabilidade | Integração com outros |
|----------|------------------|------------------------|
| **Engagement** | Fluxos, templates, WhatsApp, `scheduled_actions` | Publica eventos de “orçamento aceito”, “mensagem entregue” |
| **Payments** | `payment_intents`, conciliação Pix | Consome “aceito”; emite “pago” |
| **Fiscal** | `fiscal_*`, emissão, XML/PDF | Consome “pago” e IDs de `Quote`/`Customer`; **anti-corruption** para payloads SEFAZ/prefeitura |

Vínculos entre contextos preferencialmente por **IDs** e filas; evitar que colunas fiscais “vazem” para tabelas de messaging além do necessário.

#### 1.2.4 Convenção de monorepo (quando o app existir)

- `packages/domain` — puro TypeScript, sem imports de `next`, `@supabase/*`, `fetch` para terceiros.
- `packages/application` — casos de uso + **interfaces** dos ports.
- `packages/infrastructure` — Supabase, Meta, PSP, Fiscal HTTP, implementações de fila.
- `apps/web` — Next.js (UI + Route Handlers finos + composição DI simples: factory por request ou módulo de composição).

Enquanto o repositório for majoritariamente **AIOX/docs**, esta convenção permanece **normativa** para o código aplicativo futuro.

#### 1.2.5 Políticas obrigatórias

- **Proibido:** `createClient` Supabase, chamadas `fetch` a Meta/PSP/**Evolution**/Fiscal ou leitura de `process.env` **dentro** de `packages/domain`.
- **DTO + Zod** na borda; casos de uso recebem tipos já validados ou value objects.
- **EDA leve:** webhooks normalizam payload → comando idempotente → caso de uso (já alinhado às seções 4.x).
- **CQRS / Event Sourcing completos:** opcionais; não são baseline do SDD.

### 1.3 Diagrama lógico (MVP → escala)

```mermaid
flowchart LR
  subgraph clients [Clientes]
    WA[WhatsApp Users]
    OP[Operadores Web]
  end

  subgraph edge [Vercel]
    WEB[Next.js App]
    API[Route Handlers / Server Actions]
    WH_M[Webhook Meta WA]
    WH_E[Webhook Evolution]
    WH_P[Webhook PSP Pix]
  end

  subgraph data [Supabase]
    PG[(PostgreSQL)]
    AUTH[Auth]
    ST[Storage]
    EF[Edge Functions optional]
  end

  subgraph async [Assíncrono]
    Q[Queue Worker]
  end

  subgraph evolutionHost [Evolution self-hosted]
    EVO[Evolution API]
  end

  subgraph fiscal [Fiscal]
    FP[FiscalPort_Adapter]
  end

  WA <--> WH_M
  WA -.->|"sessao"| EVO
  EVO --> WH_E
  WH_M --> API
  WH_E --> API
  WH_P --> API
  OP --> WEB
  WEB --> AUTH
  API --> PG
  API --> Q
  Q --> PG
  Q --> META[Meta Cloud API]
  Q --> EVO
  Q --> PSP[PSP Pix API]
  Q --> FP
  FP --> SEFAZ[SEFAZ / ADN NFS-e]
```



---

## 2. Stack recomendada (mercado 2025–2026)

### 2.1 Camada web e API


| Camada     | Tecnologia                                    | Justificativa                                          |
| ---------- | --------------------------------------------- | ------------------------------------------------------ |
| Frontend   | **Next.js (App Router) + React + TypeScript** | SSR/ISR, ecossistema maduro, deploy nativo na Vercel.  |
| Hospedagem | **Vercel**                                    | escala automática de edge, previews por PR, Analytics. |
| Validação  | **Zod**                                       | contratos de entrada/saída compartilhados.             |
| UI         | **Tailwind + componentes** (ex.: shadcn/ui)   | produtividade e consistência.                          |


### 2.2 Dados e auth


| Camada         | Tecnologia                                           | Justificativa                               |
| -------------- | ---------------------------------------------------- | ------------------------------------------- |
| Banco          | **Supabase Postgres**                                | multi-tenant com RLS, backups, replicação.  |
| Auth           | **Supabase Auth** (email/OAuth) + **sessões** no app | reduz custo de implementar IAM.             |
| Arquivos       | **Supabase Storage**                                 | comprovantes, mídias de templates, exports. |
| Busca (fase 2) | **pgvector** (Supabase)                              | RAG/FAQ interno com guardrails.             |


### 2.3 Mensageria e pagamentos


| Integração | Opção “oficial/robusta”                                              | Opção “time-to-market” / alternativa                  |
| ---------- | -------------------------------------------------------------------- | ------------------------------------------------------ |
| WhatsApp   | **Meta Cloud API**                                                   | BSP (Twilio, Z-API, etc.) via adapter; **Evolution API** (self-hosted) via `EvolutionMessagingAdapter` |
| Pix        | PSP com API moderna (**Efí/Gerencianet, Asaas, Mercado Pago**, etc.) | escolher por taxa, SLA webhook, sandbox |


### 2.3.0 Evolution API (WhatsApp)

**Evolution API** ([repositório](https://github.com/EvolutionAPI/evolution-api), documentação v2 em [doc.evolution-api.com](https://doc.evolution-api.com/)) expõe **HTTP REST** para gerir **instâncias** (uma sessão = em geral um número), autenticação por **QR code** ou **pairing code**, envio/recebimento de mensagens e mídia, e **webhooks** com dezenas de eventos (`MESSAGES_UPSERT`, `CONNECTION_UPDATE`, `QRCODE_UPDATED`, etc.) — ver guia de [webhooks](https://doc.evolution-api.com/v2/en/configuration/webhooks).

**Stack operacional típica (produção):**

- Container **Evolution** (ex.: imagem mantida pela comunidade; validar tag no deploy) + **PostgreSQL** + **Redis** (cache/sessão), conforme [Docker Compose](https://doc.evolution-api.com/v2/en/install/docker) oficial.
- Variáveis mínimas: `AUTHENTICATION_API_KEY`, `SERVER_URL`, `DATABASE_*`, `CACHE_REDIS_*` (ver `.env.example` do repositório).
- **HA:** Docker Swarm + Traefik (documentado no mesmo manual); ou orquestrador equivalente (Kubernetes) para quem já opera.

**Arquitetura no produto RecebeAI:**

- Implementação **`EvolutionMessagingAdapter`** (infra) de `MessagingPort`: base URL configurável **por tenant** (BYO) ou URL global (se o SaaS hospedar Evolution — decisão de negócio no PRD §3.7).
- **Outbound:** chamadas REST Evolution (enviar texto, mídia, botões quando suportado).
- **Inbound:** endpoint **`/api/webhooks/evolution`** na Vercel valida segredo (header compartilhado ou HMAC conforme config Evolution) → normaliza payload → caso de uso `ProcessInboundWhatsAppMessage` (mesmo fluxo lógico que Meta, com **anti-corruption** específico do adapter).
- **Multi-tenant:** mapear `tenant_id` ↔ `evolution_instance_name` (e opcionalmente `server_url` se BYO) na tabela `integrations` ou equivalente; nunca confiar só no nome da instância sem autenticação do webhook.
- **Idempotência:** usar `message.id` / chaves estáveis documentadas pela Evolution e persistir em `events`.

**Riscos técnicos e de compliance:** uso via Baileys não é canal oficial Meta; ver PRD §3.7.4. Expor Evolution na internet exige **TLS**, **WAF**/rate limit, rotação de API key, e **não** logar corpo bruto de mensagens em claro.

**Nota:** o projeto Evolution evolui rapidamente (CHANGELOG no GitHub); fixar **versão** da imagem e plano de upgrade.

### 2.3.1 Fiscal (NF-e / NFS-e / NFC-e) — padrão de integração

**Decisão de arquitetura recomendada (Release 2+):** não implementar **consumo direto** dos Web Services SEFAZ/prefeituras no `apps/web` inicial, salvo necessidade estratégica extrema. Em vez disso, usar **`FiscalPort`** (evolução nominal de *FiscalProvider*; interface no `packages/application`) com **adaptadores** em `packages/infrastructure` para um ou mais **emissores/APIs de mercado** que já concentram:

- assinatura XML (quando aplicável) e comunicação TLS/mTLS conforme exigência do canal;
- tratamento de **rejeição/denegação**, contingências comuns e geração de **PDF**;
- **webhooks** de status (autorizada/cancelada) e, em alguns casos, **gestão de certificado** (upload A1 ou integração com API de certificados do parceiro).

**Exemplos de fornecedores frequentemente avaliados em RFPs técnicas** (não é recomendação comercial; validar cobertura por **UF** + **município** + roadmap **NFS-e Nacional**):


| Fornecedor / produto (referência de mercado) | Papel típico                                                                             |
| -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Focus NFe** (API documentada)              | NF-e/NFC-e/NFS-e via REST, webhooks                                                      |
| **NFE.io**                                   | API unificada para múltiplos documentos (evolução documentada em release notes públicas) |
| **PlugNotas / TecnoSpeed**                   | Suíte “DF-e” com API REST e conectores                                                   |
| **Brasil NFe** e similares                   | Ênfase em **NFS-e** multi-prefeitura / APIs REST                                         |


**Sistema Nacional da NFS-e (gov.br):** tendência de **centralização** com APIs para **DPS**, parâmetros municipais e consultas; o adaptador de **`FiscalPort`** deve permitir **modo “nacional”** vs. **modo legado municipal** sem reescrever o domínio de aplicação.

**Certificado digital:** preferir modelos em que o **segredo de assinatura** fica no **HSM/vault do provedor** ou em **secret manager** com acesso só pelo worker; **nunca** enviar `.pfx` ao browser. Rotacionar credenciais; alertar **T-30 / T-7** dias do vencimento.

### 2.4 Filas e agendamento (crítico para escala)

**MVP econômico:**

- **Supabase Edge Functions + `pg_cron`** para tarefas simples e baixo volume.

**Escala (recomendado antes de “grande tráfego”):**

- **Inngest**, **Trigger.dev**, ou **Graphile Worker** (self-host) para workflows duráveis, retries e observabilidade.
- Alternativa cloud-neutra: **AWS SQS + Lambda** (mais ops, menor lock-in de código se bem abstraído).

### 2.5 Observabilidade


| Área     | Ferramenta                                                           |
| -------- | -------------------------------------------------------------------- |
| Frontend | Vercel Analytics / Web Vitals                                        |
| Erros    | Sentry (browser + server)                                            |
| Produto  | Posthog ou Mixpanel (eventos de funil)                               |
| Logs API | Vercel logs + export para provedor (Axiom/Datadog) quando necessário |


### 2.6 IA (avançado, opcional no MVP)

- **Classificação de intenção** e sugestão de resposta em **Edge Function** chamando modelo via API (OpenAI/Anthropic).
- **Human-in-the-loop** para qualquer conteúdo gerado enviado ao cliente final.
- Padrões modernos: **tool use** estrito, **JSON schema**, cache de prompts, custo por tenant.

---

## 3. Modelo de dados (alto nível)

Todas as tabelas abaixo incluem `tenant_id UUID NOT NULL`.

O schema Postgres é **detalhe de infraestrutura** (persistência). No **domínio**, preferir **aggregates** com identificadores estáveis (`quoteId`, `paymentIntentId`, `fiscalDocumentId`) e invariantes; o mapeamento ORM/SQL fica nos **repositórios** que implementam ports (`QuoteRepository`, `FiscalDocumentRepository`, …). Evitar que colunas exclusivas de um contexto (ex.: campos SEFAZ) “poluam” leituras do contexto **Engagement** além de **FKs** e DTOs de junção quando necessário para UX.

### 3.1 Entidades principais

- **tenants** — empresa assinante.
- **users** — usuários humanos (mapeados para `auth.users`).
- **memberships** — (`user_id`, `tenant_id`, `role`).
- **customers** — clientes finais do tenant (telefone WA normalizado E.164, opt-in flags).
- **deals / quotes** — orçamentos (estado, valor, expiração).
- **payment_intents** (e registros de cobrança associados) — intenção Pix, QR estático/dinâmico, vencimento (**evitar** nome genérico `invoices` para não colidir com **nota fiscal**).
- **fiscal_profiles** — parâmetros por tenant: UF, município IE, regime, ambiente homolog/prod, CNAE, regime especial, configuração do **provedor** ligada ao `FiscalPort`.
- **fiscal_catalog_items** — produtos/serviços com campos fiscais (NCM/CFOP ou item de serviço municipal/nacional).
- **fiscal_documents** — unidade de emissão: tipo (`nfe` \| `nfce` \| `nfse`), estado (`draft`, `queued`, `submitted`, `authorized`, `rejected`, `denied`, `cancelled`), chaves externas (`provider_id`, `access_key`), vínculos opcionais a `quote_id` / `payment_intent_id`, payload resumido e hashes.
- **fiscal_document_files** — referências a **XML** e **PDF** no **Supabase Storage** (bucket privado + signed URLs de curta duração).
- **fiscal_events** — append-only de retornos (código, mensagem bruta sanitizada, timestamps) para auditoria e suporte.
- **message_templates** — templates versionados + variáveis.
- **flows** — definição declarativa (JSON) ou máquina de estados (recomendado: tabelas `flow_steps`).
- **scheduled_actions** — próxima execução, payload, status (`pending/sent/failed/cancelled`).
- **events** — log append-only (webhook recebido, envio, erro) para auditoria.
- **integrations** — tokens cifrados por tenant (Meta, PSP, **provedor fiscal** / credenciais do adapter de `FiscalPort`, **Evolution**: `base_url`, `api_key`, `instance_name`, segredo de webhook); metadados de certificado (sem private key em claro).

### 3.2 Row Level Security (RLS)

Políticas exemplares:

- `memberships`: usuário só lê memberships onde `user_id = auth.uid()`.
- `customers`, `deals`, etc.: `tenant_id IN (SELECT tenant_id FROM memberships WHERE user_id = auth.uid())`.

**Serviço com `service_role`:** apenas em workers/server isolados, nunca no browser.

---

## 4. Fluxos técnicos críticos

### 4.1 Onboarding WhatsApp (Meta)

1. Tenant inicia “Conectar número”.
2. OAuth / fluxo Meta (WABA) — armazenar IDs e tokens com criptografia.
3. Registrar webhook na app Meta apontando para `https://<app>/api/webhooks/meta`.
4. Verificação (`hub.challenge`) e validação de assinatura (`X-Hub-Signature-256`).

**Orquestração:** caso de uso em *application* (ex.: `ConnectWhatsAppBusinessAccount`); persistência de tokens e WABA IDs via `TenantIntegrationRepository` + `MessagingPort` (adapter Meta).

### 4.1b Onboarding WhatsApp (Evolution API)

1. Tenant (ou admin) informa `SERVER_URL` da Evolution, `AUTHENTICATION_API_KEY`, e cria ou informa **`instance_name`** via API Evolution (`/instance/create` conforme doc da versão em uso).
2. Exibir **QR code** ou pairing: consumir eventos `QRCODE_UPDATED` via **SSE/polling** da Evolution ou repassar payload ao front com cuidado (não expor API key ao browser — preferir **BFF** em Route Handler que proxya com sessão Supabase).
3. Configurar webhook na instância apontando para `https://<app>/api/webhooks/evolution` com **segredo** compartilhado e lista de eventos mínima (`MESSAGES_UPSERT`, `MESSAGES_UPDATE`, `CONNECTION_UPDATE`, `SEND_MESSAGE` se necessário para confirmação).
4. Persistir mapeamento `tenant_id` ↔ instância + status da sessão.

**Orquestração:** `ConnectEvolutionWhatsAppInstance`; ports `EvolutionClientPort` (thin HTTP) ou diretamente `MessagingPort` implementado pelo adapter que encapsula Evolution.

### 4.2 Ingestão de mensagem inbound

1. Webhook recebe payload → valida assinatura.
2. Persiste `events` + normaliza `customers`.
3. Enfileira “interpretar mensagem” (regra ou LLM).
4. Decide próximo passo do `flow` → agenda `scheduled_actions`.

**Orquestração:** `ProcessInboundWhatsAppMessage` + ports `InboundMessageNormalizer`, `CustomerRepository`, `QueuePort`.

### 4.3 Geração e confirmação Pix

1. API cria cobrança no PSP → salva `payment_intents`.
2. Envia template/mensagem com copy/QR conforme política do PSP.
3. Webhook PSP → marca pago → dispara mensagens de confirmação / liberação de agenda.

**Idempotência:** chaves naturais (`provider_event_id`, `idempotency_key`).

**Orquestração:** `CreateOrUpdatePixCharge` / `HandlePspWebhook`; ports `PaymentPort`, `PaymentIntentRepository`, `QueuePort` (para mensagens posteriores).

### 4.4 Follow-up de orçamento (MVP)

Estados sugeridos: `draft → sent → opened? → reminded → accepted → paid → expired`.

Cadência default (configurável): T+0 (envio), T+24h, T+72h, T+7d — com **supressão** se cliente responder.

**Orquestração:** `AdvanceQuoteFollowUp` / `ScheduleQuoteReminders`; ports `QuoteRepository`, `QueuePort`, `MessagingPort`.

### 4.5 Emissão fiscal (Release 2 — happy path)

1. Gatilho: `payment_intent.status = paid` **ou** ação manual “Emitir NF” (RBAC).
2. Montagem do **DTO fiscal** a partir de `fiscal_catalog_items`, `customers`, `fiscal_profiles` (validação Zod + regras mínimas de negócio).
3. Worker invoca caso de uso que chama `FiscalPort.emit(dto)` com **idempotency_key** = hash estável (tenant + deal + valor + tipo) — ajustável para evitar colisões legítimas.
4. Persistir `fiscal_documents` em `queued` → aguardar webhook/polling (definido pelo provedor) → `authorized`.
5. Persistir XML/PDF no Storage; gravar `fiscal_events`.
6. Enfileirar envio WhatsApp/e-mail com **link assinado** para PDF (TTL curto) e mensagem operacional (sem aconselhamento tributário).

**Orquestração:** `EmitFiscalDocumentAfterPayment` (ou manual); ports `FiscalPort`, `FiscalDocumentRepository`, `StoragePort`, `QueuePort`.

### 4.6 Rejeição, cancelamento e conciliação

- **Rejeição:** transição para `rejected`, código na `fiscal_events`; UI de correção altera `draft` derivado ou reemite conforme política do documento (nunca duplicar sem nova idempotência).
- **Cancelamento:** somente dentro das janelas legais; operação assíncrona com confirmação do provedor/órgão.
- **Conciliação:** se valor Pix ≠ valor nota, exigir **override** com motivo + usuário autenticado (auditoria).

**Orquestração:** `HandleFiscalRejection`, `RequestFiscalCancellation`, `ReconcilePaymentAndFiscalDocument`; mesmos ports fiscais e de pagamento com transação coordenada no *UnitOfWork* (adapter Supabase).

---

## 5. API surface (interno)


| Endpoint               | Método   | Uso                                                             |
| ---------------------- | -------- | --------------------------------------------------------------- |
| `/api/webhooks/meta`   | GET/POST | verificação + eventos WhatsApp                                  |
| `/api/webhooks/evolution` | POST  | eventos **Evolution API** (instância; validar segredo/header)    |
| `/api/webhooks/psp`    | POST     | eventos Pix                                                     |
| `/api/webhooks/fiscal` | POST     | eventos do **provedor fiscal** (adapter de `FiscalPort`; assinatura por vendor) |
| `/api/cron/dispatch`   | POST     | disparos agendados (protegido por secret header ou Vercel Cron) |
| `/api/health`          | GET      | readiness                                                       |


**Segredos:** `CRON_SECRET`, `META_APP_SECRET`, `PSP_WEBHOOK_SECRET`, `FISCAL_WEBHOOK_SECRET` (ou por vendor), `EVOLUTION_WEBHOOK_SECRET` (ou por instância), chaves `service_role` apenas server-side.

---

## 6. Segurança

- **CORS** restritivo nas rotas públicas de webhook (normalmente sem CORS browser).
- **Rate limiting** por IP e por `tenant_id` nas rotas públicas (Upstash Redis na Vercel é padrão de mercado).
- **WAF/CDN:** Cloudflare na frente (opcional) se necessário anti-abuso.
- **SAST/Dependency review** no CI (GitHub Actions).
- **LGPD:** rotinas `export_tenant_data()` e `delete_tenant_data()` planejadas desde o schema.
- **Camada Domain:** **proibido** armazenar segredos, certificados ou tokens OAuth; apenas identificadores opacos ou referências a vault se absolutamente necessário para regras puras (preferir não).
- **Fiscal / certificados:** criptografia em repouso para segredos (KMS do provedor cloud ou pgcrypto + gestão de chave); **proibir** log de XML completo em produção (vazamento de dados de terceiros); mascarar CPF/CNPJ em logs não estruturados.
- **Integridade:** hashes (`sha256`) do XML armazenado para prova de não alteração pós-autorização.

---

## 7. CI/CD

- **GitHub Actions:** `lint`, `typecheck`, `test`, `migrate`.
- **Supabase migrations** versionadas (`supabase/migrations`).
- **Preview deployments** na Vercel por PR com **branch Supabase** (recomendado) ou banco dedicado de staging.

---

## 8. Estratégia de custo (orientação)


| Componente         | Custo típico inicial         | Gatilho de upgrade                                    |
| ------------------ | ---------------------------- | ----------------------------------------------------- |
| Vercel hobby/pro   | baixo                        | tráfego, builds, seats                                |
| Supabase free/pro  | baixo                        | armazenamento, conexões, egress                       |
| Meta conversas     | variável por categoria 24h   | modelo de precificação do produto deve refletir custo |
| PSP                | % por transação              | repasse/ajuste de taxa SaaS                           |
| Filas gerenciadas  | baixo → médio                | volume de jobs, SLAs                                  |
| **API de emissão fiscal** (Focus, NFE.io, etc.) | típico: **por nota** + setup | volume mensal de NF; multi-UF; storage de XML         |


---

## 9. Roadmap técnico (alinhado ao PRD de fases)

### Fase A — Fundação (0–8 semanas)

- Monorepo `apps/web` + `packages/domain` + `packages/application` + `packages/infrastructure` (mesmo que inicialmente poucos módulos), Next.js + Supabase schema + RLS.
- Webhooks Meta + PSP com idempotência; **opcional** `/api/webhooks/evolution` + `EvolutionMessagingAdapter` quando feature ativa; composição de casos de uso + adapters desde o primeiro PR.
- Painel mínimo: tenants, clientes, fluxos MVP, logs; tela “Conectar WhatsApp” com **seletor** Meta vs Evolution (se liberado).

### Fase B — Confiabilidade

- Fila gerenciada + dashboards de fila morta.
- Feature flags (LaunchDarkly ou solução leve própria em tabela).

### Fase C — Inteligência

- Event tracking produto.
- Modelos de scoring de churn / recompra (começar com regras, evoluir ML).

### Fase D — Fiscal (Release 2 do PRD)

- Implementar **`FiscalPort`** + **adapter** do fornecedor escolhido em homologação.
- Schema `fiscal_*`, Storage, webhooks `/api/webhooks/fiscal`, métricas e alertas.
- **Sandbox obrigatório:** suite de testes com payloads de rejeição simulados (quando o vendor permitir) ou gravados (VCR) com segredos redigidos.

---

## 10. Critérios de pronto técnico (DoD)

- Testes automatizados para: validação de webhook, máquina de estados do orçamento, RLS (testcontainers ou supabase local).
- **Domínio:** testes **unitários** sem I/O para entidades e políticas (ex.: transições de `Quote`, regras de idempotência de negócio).
- **Application:** testes de caso de uso com **fakes in-memory** dos ports (sem Supabase/Meta).
- **Infrastructure:** testes de **contrato** ou integração com sandbox (PSP, Meta, Fiscal) onde disponível; VCR com segredos redigidos quando não houver sandbox estável.
- **Fiscal:** testes de **idempotência** de emissão, transições de estado `fiscal_documents`, validação de assinatura de webhook do provider, **não regressão** de export XML/PDF.
- **Evolution (se ativo):** fixture de payloads de webhook; validação de segredo; teste de mapeamento instância → `tenant_id`; contrato do client HTTP (mock).
- **Lint de camadas:** regra que impeça `packages/domain` importar `@supabase/*` ou `next` (ESLint `no-restricted-imports` ou equivalente).
- Runbook: “número bloqueado”, “webhook duplicado”, “PSP fora do ar”.
- Runbook fiscal: “certificado a vencer”, “rejeição em massa SEFAZ”, “webhook fiscal duplicado/fora de ordem”.
- Backups e restore testados (Supabase PITR no plano pago).

---

## 11. Relação com o repositório atual

Este workspace (`recebeai`) contém, neste snapshot, principalmente **framework AIOX** (`AGENTS.md`, `.aiox-core/`) e documentação em `docs/`. O SDD acima descreve o **produto-alvo** consolidado a partir de:

- `docs/marketing-strategy-mei.html`
- landing AutoPME (link no PRD)

Quando o código aplicativo for criado, recomenda-se um monorepo com **`apps/web`**, **`packages/domain`**, **`packages/application`**, **`packages/infrastructure`** (e `packages/shared` apenas para DTOs/Zod compartilhados entre borda e app, se necessário), ou repositório dedicado, mantendo estes documentos como fonte normativa de requisitos.

---

**Revisão técnica:** __________ | **Segurança:** __________ | **Data:** __________