# PRD — Plataforma de Receita Automatizada (MEI/PME)

**Versão:** 1.0  
**Data:** 2026-04-18  
**Status:** Rascunho executivo para alinhamento produto/engenharia  
**Fontes internas:** `docs/marketing-strategy-mei.html`  
**Referência de produto externa (landing):** [AutoPME — Catálogo de Automações](https://autopme-avyft4ay.manus.space/) (conteúdo comercial/gerado; métricas e claims devem ser validados antes de uso público)

---

## 1. Visão e contexto

### 1.1 Problema

Pequenos negócios no Brasil perdem receita por:

- leads e orçamentos sem follow-up sistemático;
- cobrança tardia ou inexistente (inadimplência e “sumiço” pós-orçamento);
- confirmação frágil de agendamentos (no-show);
- baixa recompra por falta de lembretes e relacionamento pós-venda;
- operação manual em cima de canais onde o cliente já está (WhatsApp) e do meio de pagamento dominante (Pix).

### 1.2 Proposta de valor

Uma **máquina de receita** que combina **automação conversacional no WhatsApp** com **Pix e cobranças programadas**, reduzindo trabalho manual e aumentando conversão, recuperação de vendas e recorrência — com **custo inicial baixo** e **caminho claro de escala** (multi-tenant, filas, observabilidade, conformidade).

### 1.3 Posicionamento (síntese das fontes)

- **AutoPME** enfatiza cinco “módulos de valor” (Conversão, Relacionamento, Recompra, Operacional, Inteligência) e um **MVP enxuto** centrado em WhatsApp + Pix.
- **`marketing-strategy-mei.html`** reforça go-to-market para apps MEI/PME (parcerias, freemium com fricção estratégica, comunidade, autoridade técnica, ciclo de vida MEI → PME).

### 1.4 Princípios de produto

1. **Confiança antes de escala:** transparência de mensagens, opt-in, trilhas de auditoria, segurança de dados financeiros.
2. **Time-to-value &lt; 5 minutos** na primeira ativação (meta de onboarding).
3. **Canal-first Brasil:** WhatsApp como eixo; Pix como liquidação preferencial.
4. **Automação opinativa com segurança:** templates aprovados, limites de frequência, janelas de silêncio, compliance LGPD.

---

## 2. Público-alvo e personas

| Persona | Necessidade principal | Sinais de sucesso |
|--------|------------------------|-------------------|
| Dono(a) de MEI/serviço | Mais vendas e menos inadimplência com pouco esforço | Pix recebido, menos no-show, mais recompras |
| Operacional (atendente) | Rotinas repetitivas automatizadas | Menos mensagens manuais, fila organizada |
| Contador(a) parceiro(a) | Visibilidade e menos retrabalho | Relatórios/exportações, permissões claras |

---

## 3. Escopo funcional (completo)

### 3.1 Módulo — Conversão (dinheiro imediato)

- Follow-up automático de orçamento (cadência configurável).
- Recuperação de leads frios (gatilhos por inatividade / estágio do funil).
- Ofertas personalizadas (segmentação simples: tags, ticket médio, última compra).
- Envio de **link/QR de Pix** e confirmação de pagamento.

**KPIs:** taxa de resposta pós-orçamento, taxa de conversão orçamento → pagamento, tempo médio até primeiro Pix.

### 3.2 Módulo — Relacionamento (retenção)

- Boas-vindas automáticas pós-compra / pós-cadastro.
- Campanhas por data (ex.: aniversário do cliente com cupom).
- Conteúdo de valor (biblioteca de templates aprovados pelo negócio).

**KPIs:** NPS, resposta a pesquisas, reengajamento de inativos.

### 3.3 Módulo — Recompra (LTV)

- Lembretes de recompra (por SKU/serviço, intervalo, sazonalidade).
- Revisão/manutenção programada (oficinas, clínicas, serviços recorrentes).
- Cross-sell sugerido (regras simples + opcional IA assistiva).

**KPIs:** recompra em janela, ticket médio, LTV por cohort.

### 3.4 Módulo — Operacional (eficiência)

- Confirmação de agendamento com **Pix de sinal** (opcional).
- Status de pedido/serviço notificado ao cliente.
- Cobrança inteligente (escada de lembretes + tom progressivo).

**KPIs:** taxa de no-show, DSO (se aplicável), horas economizadas (proxy via redução de mensagens manuais).

### 3.5 Módulo — Inteligência (diferencial futuro)

- Pesquisa de satisfação automatizada pós-entrega.
- NPS recorrente com painel.
- Insights de comportamento (funil, cohorts, canais que convertem).

**KPIs:** qualidade de dados, adoção de dashboards, precisão de recomendações (quando IA estiver ativa).

---

## 4. MVP (release 1) — definição contratual

Conforme convergência AutoPME + estratégia de lançamento:

1. **Follow-up automático de orçamento** (sequência padrão + personalização leve).
2. **Lembrete de pagamento inteligente** (escada de 3–7 dias, políticas anti-spam).
3. **Mensagem pós-venda personalizada** (template + variáveis).
4. **Integração WhatsApp oficial (Meta Cloud API)** como caminho padrão; camada de abstração para BSP opcional.
5. **Pix:** geração de cobrança/QR via provedor (definido no SDD), webhook de confirmação, conciliação mínima no painel.

**Fora do MVP (explícito):** marketplace de contadores, crédito embutido, IA totalmente autônoma sem revisão humana, integrações fiscais completas (NF-e) se não forem requisito legal do segmento-alvo inicial.

---

## 5. Requisitos não funcionais

### 5.1 Performance e disponibilidade

- Webhooks de PSP e Meta com processamento idempotente.
- Metas: **p99 de ingestão de eventos &lt; 5s** em condição normal (ajustar com SLO formal pós-baseline).

### 5.2 Segurança e privacidade (LGPD)

- Base legal: execução de contrato + legítimo interesse (avaliação jurídica por caso); **registro de consentimento** onde aplicável.
- Minimização de dados; criptografia em trânsito (TLS 1.2+); segredos fora do repositório.
- Trilhas: quem enviou, quando, template usado, status de entrega/leitura (quando API permitir).

### 5.3 Confiabilidade de mensagens

- Filas e retries com backoff; dead-letter para intervenção humana.
- Limites por tenant (rate limiting) para proteger reputação do número WhatsApp.

### 5.4 Multi-tenant SaaS

- Isolamento forte por `tenant_id` em todas as tabelas e políticas (ver SDD).
- RBAC: dono, operador, contador (somente leitura/export).

---

## 6. Modelo de monetização (produto)

Sugestão alinhada ao playbook MEI/PME:

- **Freemium** com limite mensurável (ex.: N conversas/mês, 1 número, 1 fluxo ativo).
- **Planos** por volume de mensagens, números conectados, módulos (Recompra/Inteligência).
- **Add-ons:** números extras, IA premium, white-label leve (marca no rodapé removível).

**Métricas comerciais:** CAC, LTV, MRR, churn, conversão free→pago, payback.

---

## 7. Go-to-market (extraído do material interno)

### 7.1 Táticas prioritárias (síntese)

- Parcerias (Sebrae/CDLs/contadores) como canal de distribuição.
- Conteúdo regulatório (Simples, MEI, obrigações) como SEO de alta intenção.
- Marca em outputs (relatórios/recibos) como growth loop.
- Programa de afiliados/indicação (fase 2).

### 7.2 “Squad de agentes” (interpretação produto)

O HTML descreve **agentes de marketing** (growth, conteúdo, ads, etc.). No PRD de software, isso vira:

- **Automações internas** (jobs) + **assistentes** (LLM) com papéis claros, guardrails e aprovação humana para conteúdo público.

---

## 8. Métricas de sucesso do produto (north stars)

| Fase | North star | Metas exemplo (calibrar com baseline) |
|------|------------|----------------------------------------|
| MVP | Pagamentos confirmados via fluxos automatizados | +X% vs. controle manual |
| Crescimento | WAU com fluxo ativo | crescimento WoW estável |
| Escala | Gross retention / NRR | metas financeiras do negócio |

---

## 9. Riscos e mitigação

| Risco | Mitigação |
|-------|-----------|
| Bloqueio/baixa qualidade do número WhatsApp | políticas de envio, warm-up, HSM onde aplicável, observabilidade de qualidade |
| Chargebacks/disputas Pix | conciliação, comprovantes, limites de valor por fluxo |
| Dependência de BSP | abstração `MessagingProvider`, testes de contrato |
| LGPD | DPA com subprocessadores, export/delete, minimização |

---

## 10. Glossário

- **Tenant:** empresa cliente do SaaS.
- **Fluxo:** automação (DAG simples) de mensagens e ações.
- **PSP:** provedor de pagamentos/pix.
- **HSM:** modelo de mensagem aprovado (WhatsApp).

---

## 11. Itens em aberto (para discovery)

1. Segmento inicial verticalizado (ex.: serviços, beleza, saúde) vs. horizontal.
2. Provedor Pix “âncora” (custos, SLA, split).
3. Estratégia fiscal (NF-e) no roadmap legal do segmento.

---

**Aprovações:** Produto __________ | Jurídico __________ | Engenharia __________
