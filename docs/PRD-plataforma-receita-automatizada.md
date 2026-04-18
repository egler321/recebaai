# PRD — Plataforma de Receita Automatizada (MEI/PME)

**Versão:** 1.1  
**Data:** 2026-04-18 (atualizado em 2026-04-19 — módulo fiscal)  
**Status:** Rascunho executivo para alinhamento produto/engenharia  
**Fontes internas:** `docs/marketing-strategy-mei.html`  
**Referência de produto externa (landing):** [AutoPME — Catálogo de Automações](https://autopme-avyft4ay.manus.space/) (conteúdo comercial/gerado; métricas e claims devem ser validados antes de uso público)

**Nota de conformidade:** regras de obrigatoriedade de nota, alíquotas, CFOP/CST, benefícios municipais e cronograma da **Reforma Tributária (IBS/CBS)** devem ser **validadas com contador e jurídico** antes de mensagens ao usuário final ou automações “sem revisão”.

---

## 1. Visão e contexto

### 1.1 Problema

Pequenos negócios no Brasil perdem receita por:

- leads e orçamentos sem follow-up sistemático;
- cobrança tardia ou inexistente (inadimplência e “sumiço” pós-orçamento);
- confirmação frágil de agendamentos (no-show);
- baixa recompra por falta de lembretes e relacionamento pós-venda;
- operação manual em cima de canais onde o cliente já está (WhatsApp) e do meio de pagamento dominante (Pix);
- **emissão e controle de documentos fiscais eletrônicos** (notas de produto/serviço) ainda muito manual ou espalhados entre emissor do governo, planilhas e WhatsApp — com risco de rejeição, retrabalho e inconsistência com o financeiro.

### 1.2 Proposta de valor

Uma **máquina de receita** que combina **automação conversacional no WhatsApp** com **Pix e cobranças programadas**, **integrada à emissão e ao pós-emissão de notas fiscais eletrônicas** quando aplicável, reduzindo trabalho manual e aumentando conversão, recuperação de vendas, recorrência e **previsibilidade fiscal-operacional** — com **custo inicial baixo** e **caminho claro de escala** (multi-tenant, filas, observabilidade, conformidade).

### 1.3 Posicionamento (síntese das fontes)

- **AutoPME** enfatiza cinco “módulos de valor” (Conversão, Relacionamento, Recompra, Operacional, Inteligência) e um **MVP enxuto** centrado em WhatsApp + Pix.
- `marketing-strategy-mei.html` reforça go-to-market para apps MEI/PME (parcerias, freemium com fricção estratégica, comunidade, autoridade técnica, ciclo de vida MEI → PME).

### 1.4 Princípios de produto

1. **Confiança antes de escala:** transparência de mensagens, opt-in, trilhas de auditoria, segurança de dados financeiros.
2. **Time-to-value < 5 minutos** na primeira ativação (meta de onboarding).
3. **Canal-first Brasil:** WhatsApp como eixo; Pix como liquidação preferencial.
4. **Automação opinativa com segurança:** templates aprovados, limites de frequência, janelas de silêncio, compliance LGPD.
5. **Fiscal defensável:** nenhuma automação fiscal “caixa-preta”; regras versionadas; trilha de auditoria por documento; **humano responsável** (perfil contador/dono) para parametrização e exceções.

---

## 2. Público-alvo e personas


| Persona                       | Necessidade principal                               | Sinais de sucesso                                                                       |
| ----------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Dono(a) de MEI/serviço        | Mais vendas e menos inadimplência com pouco esforço | Pix recebido, menos no-show, mais recompras                                             |
| Operacional (atendente)       | Rotinas repetitivas automatizadas                   | Menos mensagens manuais, fila organizada                                                |
| Contador(a) parceiro(a)       | Visibilidade e menos retrabalho                     | Relatórios/exportações, permissões claras; **parametrização fiscal** e fila de exceções |
| Fiscal/Back-office (opcional) | Conferência de rejeições e liberação em massa       | Fila zerada de “nota pendente de correção” dentro do SLA interno                        |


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

### 3.6 Módulo — Fiscal (documentos eletrônicos)

**Objetivo:** permitir que o tenant **emita, acompanhe e entregue** documentos fiscais válidos, alinhados ao **orçamento/pedido e ao pagamento (Pix)**, com mínimo de retrabalho e máxima rastreabilidade.

#### 3.6.1 Tipos de documento (escopo do produto)


| Tipo      | Autoridade / canal típico                                                                                                                              | Uso típico MEI/PME                                                                 | Observação para o produto                                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **NF-e**  | **SEFAZ estadual** (produtos/circulação de mercadoria conforme regime)                                                                                 | Comércio, indústria simples, certos casos de venda com necessidade de NF modelo 55 | Integração via **Web Services** / provedor; **certificado digital ICP-Brasil** (em geral **e-CNPJ A1** ou **certificado modelo NF-e A1** em arquivo, conforme política da SEFAZ/provedor). |
| **NFS-e** | **Município** e, em transição, **Sistema Nacional da NFS-e** (Ambiente de Dados Nacional — ADN; documentação e APIs em evolução no portal gov.br/nfse) | Prestadores de serviço                                                             | **Fragmentação histórica** por prefeitura; tendência de **padronização nacional** com fluxo centrado em **DPS** e consulta por **chave de acesso**.                                        |
| **NFC-e** | **SEFAZ** (varejo consumidor final)                                                                                                                    | Substituto de cupom fiscal em operações presenciais/e-commerce B2C                 | Requisitos adicionais (CSC, QRCode, contingência); usualmente **fase posterior** no roadmap.                                                                                               |


O produto deve tratar **NF-e**, **NFS-e** e **NFC-e** como **famílias distintas** na UX e na engenharia (pipelines, estados de erro, PDF/XML).

#### 3.6.2 Funcionalidades (nível produto)

1. **Cadastro fiscal do tenant:** IE (quando aplicável), regime, UF/município, CNAE/serviço municipal, ambiente **homologação/produção**, credenciais do provedor fiscal.
2. **Catálogo fiscal:** produtos/serviços com NCM/CFOP (NF-e) ou código de serviço municipal / tributação NFS-e (conforme município/nacional); versionamento e importação assistida (CSV/planilha).
3. **Emissão:** criar documento a partir de **orçamento aceito** e/ou **pagamento confirmado** (gatilhos configuráveis por tenant).
4. **Ciclo de vida do documento:** rascunho → transmitido → **autorizado** / **rejeitado** / **denegado**; **cancelamento** dentro dos prazos legais; **Carta de Correção Eletrônica (CC-e)** para NF-e quando suportado (fase posterior).
5. **Entrega ao cliente final:** link seguro para **PDF/DANFE/DANFSe**, envio por **WhatsApp** (mensagem template + anexo conforme política Meta) e e-mail opcional.
6. **Armazenamento:** persistir **XML + metadados** por documento; export em lote para contador (ZIP) com RBAC.
7. **Conciliação mínima:** associar `payment_intent` / Pix recebido ao documento fiscal emitido (quando valores batem ou com ajuste manual).
8. **Painel de exceções:** fila de rejeições com **código retorno** SEFAZ/prefeitura/provedor, sugestão de correção (texto operacional, não “aconselhamento tributário”).
9. **Observabilidade fiscal:** métricas de taxa de autorização, tempo médio até autorização, top códigos de rejeição.

**KPIs:** % documentos autorizados na 1ª transmissão, tempo médio emissão→autorizado, volume de cancelamentos, NPS do módulo fiscal, tickets de suporte / 100 notas.

#### 3.6.3 Conformidade e responsabilidades (produto + cliente)

- O **emitente legal** continua sendo o **CNPJ do tenant**; o software é **meio**, não substituto de contabilidade.
- Parametrização incorreta é **risco do cliente**; o produto deve **forçar checklists** e **avisos** antes de produção.
- **Retenção de arquivos:** atender prazos legais de guarda de XML/PDF (definir política por plano; padrão de mercado com export).

#### 3.6.4 Reforma tributária (IBS / CBS) — implicação de produto

Há **cronograma gradual** de novos campos e regras nos documentos eletrônicos; o mercado de **APIs unificadas** (ex.: evolução de fornecedores que concentram NF-e/NFC-e/NFS-e) reduz atrito de integração, mas **exige upgrades recorrentes** no conector fiscal. O PRD assume **camada `FiscalProvider` versionada** (ver SDD) e **changelog fiscal** visível ao tenant/contador.

---

## 4. Releases (contrato de escopo)

### 4.1 Release 1 — MVP (mensagens + Pix)

Conforme convergência AutoPME + estratégia de lançamento:

1. **Follow-up automático de orçamento** (sequência padrão + personalização leve).
2. **Lembrete de pagamento inteligente** (escada de 3–7 dias, políticas anti-spam).
3. **Mensagem pós-venda personalizada** (template + variáveis).
4. **Integração WhatsApp oficial (Meta Cloud API)** como caminho padrão; camada de abstração para BSP opcional.
5. **Pix:** geração de cobrança/QR via provedor (definido no SDD), webhook de confirmação, conciliação mínima no painel.

**Fora da Release 1:** marketplace de contadores, crédito embutido, IA totalmente autônoma sem revisão humana.

### 4.2 Release 2 — Fiscal v1 (nota como funcionalidade core)

**Meta:** primeira versão **production-ready** de emissão para **um** tipo de documento dominante do segmento-alvo (ex.: **NFS-e** para prestadores **ou** **NF-e** para comércio simples — decisão de discovery), mais:

1. Cadastro fiscal + catálogo mínimo + homologação obrigatória antes de produção.
2. Emissão **pós-confirmação de pagamento** e/ou botão “emitir nota” com pré-visualização.
3. Download/envio de **XML + PDF**; armazenamento e export para contador.
4. Webhooks/callbacks do **provedor fiscal** integrados ao painel e às filas (ver SDD).
5. Painel de rejeições e reprocessamento seguro (idempotência).

**Fora da Release 2 (fases posteriores):** NFC-e completa, CC-e, multi-estabelecimento avançado, **crédito** embutido, **marketplace** de contadores.

### 4.3 Release 3 — Fiscal avançado + inteligência

- Segundo tipo de documento (ex.: quem começou em NFS-e adiciona NF-e ou vice-versa).
- Sugestões assistidas por IA **somente** com revisão humana obrigatória para dados fiscais.
- Relatórios fiscais consolidados para growth/compliance interno.

---

## 5. Requisitos não funcionais

### 5.1 Performance e disponibilidade

- Webhooks de PSP e Meta com processamento idempotente.
- Metas: **p99 de ingestão de eventos < 5s** em condição normal (ajustar com SLO formal pós-baseline).

### 5.2 Segurança e privacidade (LGPD)

- Base legal: execução de contrato + legítimo interesse (avaliação jurídica por caso); **registro de consentimento** onde aplicável.
- Minimização de dados; criptografia em trânsito (TLS 1.2+); segredos fora do repositório.
- Trilhas: quem enviou, quando, template usado, status de entrega/leitura (quando API permitir).
- **Fiscal:** trilha por documento (quem criou, quem transmitiu, IP/user agent se relevante), retenção de **XML** e comprovantes de status; segregação por tenant; **sem exposição de certificado** ao browser (preferir vault do provedor ou HSM do parceiro — ver SDD).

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
- **Planos** por volume de mensagens, números conectados, módulos (Recompra/Inteligência, **Fiscal**).
- **Add-ons:** números extras, IA premium, white-label leve (marca no rodapé removível); **volume de notas** e **CNPJs adicionais**; opcional **pacote contador** (export/RLS).

**Métricas comerciais:** CAC, LTV, MRR, churn, conversão free→pago, payback.

---

## 7. Go-to-market (extraído do material interno)

### 7.1 Táticas prioritárias (síntese)

- Parcerias (Sebrae/CDLs/contadores) como canal de distribuição.
- Conteúdo regulatório (Simples, MEI, obrigações) como SEO de alta intenção.
- Marca em outputs (relatórios/recibos/**rodapé de PDF fiscal** quando permitido) como growth loop.
- Programa de afiliados/indicação (fase 2).

### 7.2 “Squad de agentes” (interpretação produto)

O HTML descreve **agentes de marketing** (growth, conteúdo, ads, etc.). No PRD de software, isso vira:

- **Automações internas** (jobs) + **assistentes** (LLM) com papéis claros, guardrails e aprovação humana para conteúdo público.

---

## 8. Métricas de sucesso do produto (north stars)


| Fase        | North star                                      | Metas exemplo (calibrar com baseline) |
| ----------- | ----------------------------------------------- | ------------------------------------- |
| MVP         | Pagamentos confirmados via fluxos automatizados | +X% vs. controle manual               |
| Crescimento | WAU com fluxo ativo                             | crescimento WoW estável               |
| Escala      | Gross retention / NRR                           | metas financeiras do negócio          |


---

## 9. Riscos e mitigação


| Risco                                             | Mitigação                                                                                                                    |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Bloqueio/baixa qualidade do número WhatsApp       | políticas de envio, warm-up, HSM onde aplicável, observabilidade de qualidade                                                |
| Chargebacks/disputas Pix                          | conciliação, comprovantes, limites de valor por fluxo                                                                        |
| Dependência de BSP                                | abstração `MessagingProvider`, testes de contrato                                                                            |
| LGPD                                              | DPA com subprocessadores, export/delete, minimização                                                                         |
| Rejeição / **denegação** de nota                  | fila de exceções, mensagens claras com código, retry idempotente, suporte treinado                                           |
| **Certificado digital** vencido/revogado          | alertas proativos, modo “só consulta” até renovação; integração com APIs de gestão de certificado do provedor quando existir |
| Mudança SEFAZ / **NFS-e Nacional** / IBS-CBS      | `FiscalProvider` versionado, homologação contínua, feature flags por UF/município                                            |
| Conflito **pagamento vs nota** (valor divergente) | conciliação com ajuste manual obrigatório ou segunda linha de aprovação                                                      |


---

## 10. Glossário

- **Tenant:** empresa cliente do SaaS.
- **Fluxo:** automação (DAG simples) de mensagens e ações.
- **PSP:** provedor de pagamentos/pix.
- **HSM (WhatsApp):** modelo de mensagem aprovado (WhatsApp Business).
- **NF-e / NFC-e:** modelos 55/65; autorização via SEFAZ; **DANFE** / QRCode (NFC-e).
- **NFS-e:** nota de serviço; **DPS** (Declaração de Prestação de Serviço) no contexto do Sistema Nacional; **DANFSe**.
- **Chave de acesso:** identificador único do documento (consulta pública conforme regras do modelo).
- **CC-e:** carta de correção eletrônica (NF-e).

---

## 11. Itens em aberto (para discovery)

1. Segmento inicial verticalizado (ex.: serviços, beleza, saúde) vs. horizontal — **impacta diretamente NFS-e vs NF-e primeiro**.
2. Provedor Pix “âncora” (custos, SLA, split).
3. **Provedor fiscal “âncora”** (cobertura UF/município, custo por nota, qualidade de sandbox, suporte a **Sistema Nacional NFS-e**, roadmap IBS/CBS).
4. Política de **armazenamento** de XML/PDF (prazo, custo de storage, direito de exportação ao cancelar assinatura).

---

## Apêndice A — Panorama da pesquisa (resumo técnico-regulatório)

*Síntese para orientar discovery; não substitui assessoria fiscal/jurídica.*

1. **Dois mundos frequentes para MEI:** venda de **mercadoria** (eixo **SEFAZ / NF-e·NFC-e**) vs. **serviço** (eixo **municipal / NFS-e**), com parametrizações diferentes.
2. **Certificado digital ICP-Brasil** é peça central na integração direta ou indireta; emissores costumam usar **A1 em arquivo** para automação server-side, muitas vezes **delegados ao provedor fiscal** que oferece API e cofre de certificado.
3. **Provedores de API** (exemplos de mercado citados em material público: **Focus NFe**, **NFE.io**, **PlugNotas/TecnoSpeed**, **Brasil NFe** para NFS-e) concentram: assinatura, comunicação com SEFAZ/prefeitura, parsing de retorno, PDF, webhooks — reduzindo time-to-market vs. implementar **Manual de Orientação ao Contribuinte** e WS “na unha”.
4. **Sistema Nacional da NFS-e:** direção de **padronização** com APIs documentadas no ecossistema gov.br/nfse (ex.: recepção via **DPS**, consultas, parâmetros municipais); integrações ainda **evoluem** — o produto deve prever **mudança de contrato** e homologação por ambiente.
5. **Reforma tributária:** discussão pública sobre **ampliação de obrigações de documentação** e novos campos ao longo dos anos — reforça o módulo fiscal como **capability estratégica**, não só “feature opcional”.
6. **MEI e declarações:** **DASN-SIMEI** e obrigações acessórias reforçam necessidade de **export contábil** e consistência entre **faturamento** e **notas emitidas** (o produto deve facilitar esse encadeamento).

---

**Aprovações:** Produto __________ | Jurídico __________ | Engenharia __________ | **Fiscal/Contábil (consultoria externa)** __________