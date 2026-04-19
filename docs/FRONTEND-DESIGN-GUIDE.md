# RecebeAI — Guia de Design Frontend

**Versão:** 1.0  
**Data:** 2026-04-19  
**Stack:** Next.js 15 · React 19 · Tailwind CSS v4 · TypeScript  
**Referência de produto:** `PRD-plataforma-receita-automatizada.md`

---

## Sumário

1. [Filosofia de Design](#1-filosofia-de-design)
2. [Design Tokens — Sistema de Cores](#2-design-tokens--sistema-de-cores)
3. [Tipografia](#3-tipografia)
4. [Espaçamento e Grid](#4-espaçamento-e-grid)
5. [Componentes Base](#5-componentes-base)
6. [Animações e Motion](#6-animações-e-motion)
7. [Gamificação](#7-gamificação)
8. [Arquitetura de Páginas](#8-arquitetura-de-páginas)
9. [Páginas — Especificação Detalhada](#9-páginas--especificação-detalhada)
   - [9.1 Landing Page (Pública)](#91-landing-page-pública)
   - [9.2 Onboarding](#92-onboarding)
   - [9.3 Dashboard Principal](#93-dashboard-principal)
   - [9.4 Módulo Conversão](#94-módulo-conversão)
   - [9.5 Módulo Relacionamento](#95-módulo-relacionamento)
   - [9.6 Módulo Recompra](#96-módulo-recompra)
   - [9.7 Módulo Operacional](#97-módulo-operacional)
   - [9.8 Módulo Fiscal](#98-módulo-fiscal)
   - [9.9 Clientes / Contatos](#99-clientes--contatos)
   - [9.10 Orçamentos / Quotes](#910-orçamentos--quotes)
   - [9.11 Analytics e Relatórios](#911-analytics-e-relatórios)
   - [9.12 Configurações e Integrações](#912-configurações-e-integrações)
   - [9.13 Perfil e Plano](#913-perfil-e-plano)
10. [Layout Shell — Sidebar e Navbar](#10-layout-shell--sidebar-e-navbar)
11. [Mobile First e Responsividade](#11-mobile-first-e-responsividade)
12. [Acessibilidade](#12-acessibilidade)
13. [Dependências Recomendadas](#13-dependências-recomendadas)

---

## 1. Filosofia de Design

### Identidade visual

O RecebeAI é uma **máquina de receita** para MEIs e PMEs brasileiros. A interface deve comunicar:

- **Controle** — o dono do negócio sente que está no comando do dinheiro.
- **Momentum** — cada ação gera progresso visível, como um placar.
- **Confiança** — visual limpo, dados precisos, sem sobrecarga cognitiva.
- **Velocidade** — onboarding < 5 min; fluxos primários ≤ 3 cliques.

### Referências visuais

| Referência | O que absorver |
|-----------|---------------|
| **Nubank** | Dark mode, roxo vibrante, tipografia forte, hierarquia clara, cards flutuantes |
| **Inter Bank** | Laranja energético, density eficiente, micro-animações de feedback |
| **Mercado Livre** | Amarelo/ouro para conquistas, trust badges, progress trackers |
| **Linear** | Motion design suave, sidebar elegante, estados de vazio bem cuidados |
| **Raycast** | Command palette, shortcuts, velocidade percebida |

### Princípios

1. **Dark-first, Light opcional** — tema escuro como padrão; tema claro disponível.
2. **Motion com propósito** — animações guiam atenção, não decoram.
3. **Dados em destaque** — números grandes, contexto pequeno.
4. **Gamificação sutil** — pontos, badges e streaks são recompensas, não distrações.
5. **Consistência implacável** — mesmos tokens, mesmos raios, mesmos timings.

---

## 2. Design Tokens — Sistema de Cores

### Paleta Primária

```css
/* globals.css — theme tokens */
@theme inline {

  /* ── Brand ────────────────────────────────────── */
  --color-brand-50:  #f0eeff;
  --color-brand-100: #e0ddff;
  --color-brand-200: #c4bdff;
  --color-brand-300: #a090ff;
  --color-brand-400: #7c5fff;
  --color-brand-500: #6c47ff;  /* PRIMARY */
  --color-brand-600: #5a35e8;
  --color-brand-700: #4425cc;
  --color-brand-800: #2e18a0;
  --color-brand-900: #1a0d70;

  /* ── Receita (verde-esmeralda — dinheiro entrando) */
  --color-receita-50:  #e6fff5;
  --color-receita-100: #b3ffdd;
  --color-receita-200: #66ffbb;
  --color-receita-300: #00f5a0;  /* ACCENT SUCCESS */
  --color-receita-400: #00d48a;
  --color-receita-500: #00b374;

  /* ── Gold (gamificação / conquistas) ─────────── */
  --color-gold-300: #ffd966;
  --color-gold-400: #ffca28;
  --color-gold-500: #f59e0b;    /* ACHIEVEMENT */
  --color-gold-600: #d97706;

  /* ── Danger / Alerta ─────────────────────────── */
  --color-danger-400: #f87171;
  --color-danger-500: #ef4444;
  --color-danger-600: #dc2626;

  /* ── Warning ─────────────────────────────────── */
  --color-warning-400: #fb923c;
  --color-warning-500: #f97316;

  /* ── Neutros Dark ─────────────────────────────── */
  --color-surface-950: #09090f;   /* page background */
  --color-surface-900: #0f0f1a;   /* sidebar bg */
  --color-surface-800: #161625;   /* card bg */
  --color-surface-700: #1e1e35;   /* card hover / elevated */
  --color-surface-600: #252542;   /* input bg */
  --color-surface-500: #2e2e52;   /* border */
  --color-surface-400: #4a4a7a;   /* muted border */
  --color-surface-300: #6b6b9e;   /* placeholder */
  --color-surface-200: #9898c4;   /* muted text */
  --color-surface-100: #c8c8e8;   /* secondary text */
  --color-surface-50:  #f0f0ff;   /* primary text */

  /* ── Neutros Light (modo claro) ──────────────── */
  --color-light-bg:      #f8f8fc;
  --color-light-surface: #ffffff;
  --color-light-border:  #e8e8f0;
  --color-light-muted:   #9898b4;

}
```

### Mapeamento semântico por modo

```css
/* Dark mode (padrão) */
:root {
  --bg:            var(--color-surface-950);
  --surface:       var(--color-surface-800);
  --surface-raised:var(--color-surface-700);
  --border:        var(--color-surface-500);
  --text-primary:  var(--color-surface-50);
  --text-secondary:var(--color-surface-200);
  --text-muted:    var(--color-surface-300);
  --accent:        var(--color-brand-500);
  --success:       var(--color-receita-300);
  --warning:       var(--color-warning-500);
  --danger:        var(--color-danger-500);
  --achievement:   var(--color-gold-500);
}

/* Light mode */
[data-theme="light"] {
  --bg:            var(--color-light-bg);
  --surface:       var(--color-light-surface);
  --surface-raised:#f0f0fa;
  --border:        var(--color-light-border);
  --text-primary:  #0f0f1a;
  --text-secondary:#4a4a6a;
  --text-muted:    var(--color-light-muted);
  --accent:        var(--color-brand-500);
  --success:       var(--color-receita-500);
  --warning:       var(--color-warning-500);
  --danger:        var(--color-danger-600);
  --achievement:   var(--color-gold-600);
}
```

### Gradientes de Marca

```css
/* Uso: hero, botões CTAs, progress bars especiais */
--gradient-brand: linear-gradient(135deg, #6c47ff 0%, #00f5a0 100%);
--gradient-gold:  linear-gradient(135deg, #ffd966 0%, #f59e0b 100%);
--gradient-dark:  linear-gradient(180deg, #0f0f1a 0%, #09090f 100%);

/* Glow para cards especiais */
--glow-brand: 0 0 40px rgba(108, 71, 255, 0.25);
--glow-receita: 0 0 30px rgba(0, 245, 160, 0.20);
--glow-gold: 0 0 30px rgba(245, 158, 11, 0.30);
```

---

## 3. Tipografia

### Fontes

```css
/* layout.tsx — fontes */
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});
```

**Usar `Inter`** como fonte principal (clareza, legibilidade em dados numéricos).  
**Usar `JetBrains Mono`** apenas para: valores monetários grandes em destaque, códigos, chaves de API.

### Escala tipográfica

| Token | Tamanho | Weight | Uso |
|-------|---------|--------|-----|
| `display-2xl` | 72px / 4.5rem | 800 | Hero da landing page |
| `display-xl` | 56px / 3.5rem | 700 | Headline de seção hero |
| `display-lg` | 40px / 2.5rem | 700 | Título de página interna |
| `display-md` | 32px / 2rem | 700 | KPI card principal |
| `heading-xl` | 24px / 1.5rem | 600 | Título de card / seção |
| `heading-lg` | 20px / 1.25rem | 600 | Subtítulo de card |
| `heading-md` | 16px / 1rem | 600 | Label de grupo |
| `body-lg` | 16px / 1rem | 400 | Texto corrido |
| `body-md` | 14px / 0.875rem | 400 | Texto secundário |
| `body-sm` | 12px / 0.75rem | 400 | Legenda, helper text |
| `label-lg` | 14px / 0.875rem | 500 | Labels de input |
| `label-md` | 12px / 0.75rem | 500 | Tags, badges |
| `mono-xl` | 36px / 2.25rem | 700 | Valor monetário KPI |
| `mono-lg` | 24px / 1.5rem | 700 | Valor em card médio |
| `mono-md` | 18px / 1.125rem | 600 | Valor em linha de tabela |

---

## 4. Espaçamento e Grid

### Grid

- **Layout principal:** sidebar fixa (240px desktop) + área de conteúdo fluida.
- **Content area:** max-width 1280px, padding horizontal 24px (desktop) / 16px (mobile).
- **Cards grid:** `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`.

### Border Radius

```css
--radius-sm:   4px;   /* badges, tags */
--radius-md:   8px;   /* inputs, botões pequenos */
--radius-lg:  12px;   /* cards */
--radius-xl:  16px;   /* modais, drawers */
--radius-2xl: 24px;   /* cards hero */
--radius-full: 9999px; /* pills, avatars */
```

### Elevation / Shadows

```css
--shadow-sm:  0 1px 3px rgba(0,0,0,0.4);
--shadow-md:  0 4px 16px rgba(0,0,0,0.5);
--shadow-lg:  0 8px 32px rgba(0,0,0,0.6);
--shadow-card: 0 2px 8px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04);
```

---

## 5. Componentes Base

### KPICard

O componente mais importante da aplicação. Exibe métricas em destaque.

```
┌────────────────────────────────────┐
│  [ícone colorido]   ↑ +12.4%       │  ← trend badge
│                                    │
│  R$ 24.850                         │  ← valor mono-xl
│  Receita hoje                      │  ← label body-sm muted
│                                    │
│  ████████████░░░░  68%             │  ← mini progress bar
│  vs meta diária                    │
└────────────────────────────────────┘
```

**Variantes:** `default` | `success` | `warning` | `danger` | `achievement`  
**Animação:** número faz count-up de 0 até o valor ao entrar na viewport.  
**Hover:** leve elevação (translateY -2px) + intensifica glow de fundo.

### StatBadge (trend indicator)

```
↑ +12.4%   → verde, seta para cima
↓ -3.1%    → vermelho, seta para baixo
→ 0.0%     → cinza, sem seta
```

### ProgressRing (gamificação)

SVG circular com animação de fill ao montar. Usado em perfil, metas, level.

### ActivityFeed

Feed vertical de eventos recentes (pagamentos, mensagens enviadas, notas emitidas). Cada item tem ícone colorido, texto, timestamp relativo e micro-animação de entrada (slide-in-left).

### CommandPalette (⌘K / Ctrl+K)

Modal de busca global com:
- Busca de clientes por nome/CPF/CNPJ
- Acesso rápido a páginas
- Atalhos de ação ("novo orçamento", "emitir nota")
- Histórico de recentes

### ToastNotification

Sistema de toasts posicionado no canto inferior direito. Variantes: `success` (verde), `error` (vermelho), `info` (roxo), `achievement` (dourado com sparkle).

---

## 6. Animações e Motion

### Biblioteca recomendada

**Framer Motion** (ou `motion` para React 19) — padrão para todas as animações de componentes React.

**CSS @keyframes** — para animações contínuas de fundo, partículas, pulso.

### Timing padrão

```css
--duration-fast:   150ms;   /* feedback imediato (hover, press) */
--duration-normal: 250ms;   /* transições de estado */
--duration-slow:   400ms;   /* entrada de página, modais */
--duration-slower: 600ms;   /* onboarding, celebrações */

--ease-snappy:     cubic-bezier(0.4, 0, 0.2, 1);   /* Material-like */
--ease-spring:     cubic-bezier(0.34, 1.56, 0.64, 1); /* overshoot suave */
--ease-smooth:     cubic-bezier(0.65, 0, 0.35, 1);   /* saída suave */
```

### Catálogo de animações

#### 1. Page Transition
Troca de rota → fade + slide vertical sutil (4px).

```tsx
// Variantes Framer Motion
const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.65, 0, 0.35, 1] } },
  exit:    { opacity: 0, y: -4, transition: { duration: 0.15 } },
};
```

#### 2. Card Stagger
Cards de grid entram em cascata (stagger de 60ms cada).

```tsx
const containerVariants = {
  animate: { transition: { staggerChildren: 0.06 } },
};
const itemVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};
```

#### 3. Count-up (KPI)
Números animam de 0 até o valor real em 800ms com easing out.

```tsx
// useCountUp(targetValue, duration=800)
// Exibe Math.round(current).toLocaleString('pt-BR')
```

#### 4. Pulse Glow (alerta e ação necessária)
```css
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(108, 71, 255, 0); }
  50%       { box-shadow: 0 0 20px 4px rgba(108, 71, 255, 0.4); }
}
```

#### 5. Skeleton Loading
Shimmer horizontal em cards enquanto dados carregam. Usar `animate-pulse` do Tailwind com `bg-surface-700`.

#### 6. Confetti / Achievement Burst
Ao completar primeira ação do módulo, primeiro pagamento recebido, ou atingir meta: partículas coloridas (canvas ou biblioteca `canvas-confetti`) explodem do centro da tela por 2 segundos.

#### 7. Particle Background (Landing Page)
Background da hero section com pontos/partículas flutuando lentamente usando canvas ou `tsparticles`. Opacidade baixa (0.15) para não competir com o conteúdo.

#### 8. Morphing Numbers
Ao atualizar valor de KPI em tempo real (Supabase Realtime), número "muda" com flip vertical suave.

#### 9. WhatsApp Message Preview
Animação de "digitando..." (três bolinhas pulsando) antes de revelar a mensagem template, simulando o envio real.

#### 10. Pix QR Code Reveal
QR code surge com scale de 0.8 → 1.0 + fade, acompanhado de brilho verde ao redor.

---

## 7. Gamificação

O sistema de gamificação recompensa **uso consistente e resultados reais**, não engajamento por engajamento.

### Sistema de Pontos (XP)

| Ação | XP |
|------|----|
| Primeiro orçamento enviado | +100 |
| Primeiro pagamento recebido via Pix | +250 |
| Follow-up automático configurado | +150 |
| Primeira nota fiscal emitida | +300 |
| 7 dias seguidos com atividade | +500 (streak bonus) |
| Integração WhatsApp ativa | +200 |
| Meta mensal atingida | +1000 |

### Níveis

| Nível | XP necessário | Título | Cor |
|-------|--------------|--------|-----|
| 1 | 0 | Iniciante | Cinza |
| 2 | 500 | Empreendedor | Bronze |
| 3 | 1.500 | Profissional | Prata |
| 4 | 4.000 | Expert | Ouro |
| 5 | 10.000 | Mestre da Receita | Platina + gradiente brand |

### Badges / Conquistas

Exibidos no perfil e desbloqueados com animação "pop" ao serem conquistados:

- **Pix Ativado** — Primeira cobrança Pix enviada
- **WhatsApp Conectado** — Canal ativo
- **Nota na Hora** — Primeira NF-e/NFS-e emitida
- **Sem Inadimplência** — 30 dias sem pagamento atrasado
- **Máquina a Todo Vapor** — Todos os módulos ativos
- **100 Pagamentos** — Marco de volume
- **Mês Recorde** — Bateu recorde de receita
- **Fiel ao Plano** — 3 meses consecutivos de assinatura

### Streak de Atividade

Componente visual similar ao GitHub contributions: calendário de calor (heatmap) dos últimos 52 dias. Cor da célula escala de `surface-600` (sem atividade) até `receita-300` (muito ativo).

### Barra de Meta Mensal

Card fixo no dashboard principal mostrando progresso da meta de receita mensal:

```
Meta de Abril: R$ 15.000
████████████░░░░░░░░  64% — R$ 9.600 de R$ 15.000
```

Quando atingida → confetti + badge "Meta Batida!" + XP.

---

## 8. Arquitetura de Páginas

### Rotas (Next.js App Router)

```
app/
├── (public)/
│   ├── page.tsx                    # Landing page
│   ├── pricing/page.tsx            # Planos e preços
│   └── login/page.tsx              # Autenticação
├── (app)/
│   ├── layout.tsx                  # Shell com sidebar + navbar
│   ├── dashboard/page.tsx          # Dashboard principal
│   ├── conversao/
│   │   ├── page.tsx                # Overview do módulo
│   │   ├── orcamentos/page.tsx     # Lista de orçamentos
│   │   └── [id]/page.tsx           # Detalhe do orçamento
│   ├── relacionamento/
│   │   ├── page.tsx                # Overview campanhas
│   │   └── campanhas/[id]/page.tsx
│   ├── recompra/page.tsx
│   ├── operacional/
│   │   ├── page.tsx                # Fila de ações
│   │   └── agendamentos/page.tsx
│   ├── fiscal/
│   │   ├── page.tsx                # Painel fiscal
│   │   ├── emitir/page.tsx         # Emissão de nota
│   │   ├── [id]/page.tsx           # Detalhe do documento
│   │   └── catalogo/page.tsx       # Catálogo fiscal
│   ├── clientes/
│   │   ├── page.tsx                # Lista de clientes
│   │   └── [id]/page.tsx           # Perfil do cliente
│   ├── analytics/page.tsx          # Relatórios e insights
│   ├── configuracoes/
│   │   ├── page.tsx                # Overview
│   │   ├── integracoes/page.tsx    # WhatsApp, Pix, Fiscal
│   │   ├── templates/page.tsx      # Templates de mensagem
│   │   └── fiscal/page.tsx         # Config fiscal do tenant
│   └── perfil/page.tsx             # Perfil, plano, XP
└── api/                            # (já existente — manter)
```

---

## 9. Páginas — Especificação Detalhada

---

### 9.1 Landing Page (Pública)

**Rota:** `/`  
**Objetivo:** Converter visitante em trial/cadastro em < 60 segundos.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  NAVBAR: logo + links (Funcionalidades, Preços, Login) + CTA│
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   HERO SECTION (100vh)                                      │
│   Background: partículas sutis + gradiente escuro           │
│                                                             │
│   Tag: "Plataforma de Receita Automatizada"                 │
│   H1: "Transforme seu WhatsApp                              │
│        em uma máquina de receber"                           │
│   Sub: Orçamentos, Pix, Notas Fiscais e Follow-up           │
│        automático — tudo em um lugar.                       │
│                                                             │
│   [Começar grátis →]  [Ver demonstração]                    │
│                                                             │
│   ── Social proof: "Mais de 1.200 MEIs e PMEs"             │
│                                                             │
│   MOCK do dashboard animado flutuando (perspectiva 3D leve) │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  STATS STRIP: Pix recebidos hoje · Orçamentos convertidos   │
│               Notas emitidas · Horas economizadas           │
├─────────────────────────────────────────────────────────────┤
│  SEÇÃO: "5 módulos que trabalham por você"                  │
│  Cards horizontais com ícone animado, título, descrição     │
│  (Conversão / Relacionamento / Recompra / Operacional /     │
│   Fiscal)                                                   │
├─────────────────────────────────────────────────────────────┤
│  SEÇÃO: Como funciona (3 passos)                            │
│  1. Conecte seu WhatsApp                                    │
│  2. Configure seus fluxos                                   │
│  3. Receba enquanto dorme                                   │
├─────────────────────────────────────────────────────────────┤
│  SEÇÃO: Depoimentos                                         │
│  Carousel de cards com foto, nome, profissão e quote        │
├─────────────────────────────────────────────────────────────┤
│  SEÇÃO: Preços (preview simplificado → link /pricing)       │
├─────────────────────────────────────────────────────────────┤
│  CTA FINAL: Gradiente brand, headline impactante + botão    │
├─────────────────────────────────────────────────────────────┤
│  FOOTER: links, social, CNPJ, política, termos              │
└─────────────────────────────────────────────────────────────┘
```

#### Animações específicas

- **Hero:** H1 palavra por palavra com stagger de 80ms.
- **Mock dashboard:** float suave (translateY ±8px, 4s loop).
- **Stats strip:** números em count-up ao entrar na viewport.
- **Feature cards:** flip 3D suave ao hover (rotateY 8deg).
- **Como funciona:** linha conectando os 3 passos aparece com draw-on stroke animation.

---

### 9.2 Onboarding

**Rota:** `/onboarding` (redirect pós-cadastro)  
**Objetivo:** Ativar o tenant em < 5 minutos com pelo menos 1 integração funcional.

#### Estrutura

Stepper horizontal de 5 etapas com barra de progresso animada.

```
Passo 1/5  ─────────────────────────────────────────
  Bem-vindo ao RecebeAI! 🎉
  
  Como você prefere nos conhecer?
  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
  │ 👤 Sou MEI   │  │ 🏢 Tenho PME │  │ 👥 Sou       │
  │ autônomo     │  │ com equipe   │  │ contador(a)  │
  └──────────────┘  └──────────────┘  └──────────────┘

Passo 2/5  ─────────────────────────────────────────
  Qual é o foco principal agora?
  (Conversão / Relacionamento / Fiscal / Tudo)

Passo 3/5  ─────────────────────────────────────────
  Conecte seu WhatsApp
  [Mostrar QR Code pulsando] ou [API Token]
  Status: Aguardando conexão... / ✓ Conectado!

Passo 4/5  ─────────────────────────────────────────
  Configure seu Pix
  Chave Pix: [input] (CPF/CNPJ/email/aleatória)
  Banco: [select]

Passo 5/5  ─────────────────────────────────────────
  🎊 Você está pronto!
  
  [Animação confetti]
  
  +250 XP conquistados!
  Nível 2: Empreendedor desbloqueado!
  
  [Ir para o Dashboard →]
```

#### Notas de UX

- Cada passo salva progressivamente (sem perda ao recarregar).
- Skip disponível em passos opcionais (Pix, Fiscal).
- Barra de progresso no topo com cor brand, preenchimento animado.
- Botão "Voltar" sempre visível.
- Passos de integração têm estado visual: `idle` → `loading` → `success`/`error`.

---

### 9.3 Dashboard Principal

**Rota:** `/dashboard`  
**Objetivo:** Visão completa do negócio em segundos; acesso rápido às ações mais importantes.

#### Layout

```
┌──────────────────────────────────────────────────────────────────┐
│  TOPBAR: "Bom dia, João! ☀️"  [busca ⌘K]  [notificações]  [avatar]│
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  META DO MÊS  ──────────────────────────────────────────────    │
│  R$ 9.600 / R$ 15.000   ████████████░░░░  64%  Faltam 13 dias   │
│                                                                  │
│  KPI CARDS (grid 4 colunas desktop / 2 tablet / 1 mobile)       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Receita  │ │Orçamentos│ │ Pix pend.│ │ NF pend. │           │
│  │ hoje     │ │ abertos  │ │   hoje   │ │ emissão  │           │
│  │R$ 2.340  │ │    12    │ │  R$ 780  │ │    3     │           │
│  │ ↑ +18%  │ │ ↓ -2     │ │ ↑ +5     │ │ → ±0     │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│                                                                  │
│  LINHA 2: 2 colunas                                             │
│  ┌──────────────────────────┐  ┌───────────────────────────┐   │
│  │  ATIVIDADE RECENTE       │  │  AÇÕES RÁPIDAS            │   │
│  │  Feed de eventos         │  │  [+ Novo orçamento]       │   │
│  │  • Pix R$320 recebido    │  │  [↗ Cobrar cliente]       │   │
│  │  • Mensagem enviada      │  │  [📄 Emitir nota]         │   │
│  │  • Orçamento aceito      │  │  [📱 Enviar campanha]     │   │
│  │  • NF-e autorizada       │  │                           │   │
│  │  [Ver tudo]              │  │  STREAK: 🔥 5 dias        │   │
│  └──────────────────────────┘  └───────────────────────────┘   │
│                                                                  │
│  LINHA 3: Gráfico de receita (sparkline 30 dias) full-width     │
│                                                                  │
│  LINHA 4: Clientes em risco (sem resposta > 7 dias)            │
│  Mini-cards com avatar, nome, último contato, [Ativar follow-up]│
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

#### Componentes especiais

- **Gráfico de receita:** linha suave (área) com gradiente brand → transparente. Tooltip ao hover com data e valor.
- **Clientes em risco:** cards horizontais com borda esquerda vermelha/laranja indicando urgência.
- **Ações rápidas:** botões com ícone grande, hover eleva + brilha.
- **Real-time:** saldo de Pix atualiza via Supabase Realtime com morphing de número.

---

### 9.4 Módulo Conversão

**Rota:** `/conversao`  
**Objetivo:** Gerenciar funil de orçamentos e follow-ups automáticos.

#### Sub-páginas

**`/conversao` — Painel do funil**

```
KANBAN de orçamentos (drag-and-drop opcional)
Colunas: Enviado → Visualizado → Em negociação → Aceito → Pago → Perdido

Cada card de orçamento:
┌────────────────────────────────┐
│  🟢 João Silva                 │
│  Serviço de design            │
│  R$ 2.500                      │
│  Enviado há 2 dias             │
│  [Follow-up automático: ativo] │
└────────────────────────────────┘
```

**`/conversao/orcamentos` — Lista tabular**

Tabela com filtros, busca, paginação. Colunas: cliente, valor, status, data, próximo follow-up, ações.

**`/conversao/[id]` — Detalhe do orçamento**

- Timeline de eventos (envio, aberturas, respostas, pagamento).
- Preview do orçamento renderizado.
- Histórico de mensagens WhatsApp relacionadas.
- Botões: Reenviar / Gerar link Pix / Emitir nota.

#### Animações

- Drag de card entre colunas: ghost semitransparente + coluna de destino destaca.
- Transição de status: card "voa" para nova coluna com spring animation.
- Badge de follow-up ativo pulsa suavemente em verde.

---

### 9.5 Módulo Relacionamento

**Rota:** `/relacionamento`  
**Objetivo:** Gerenciar campanhas de WhatsApp e conteúdo de valor.

#### Layout

```
TABS: Campanhas Ativas | Rascunhos | Arquivadas | Templates

CARD de campanha:
┌──────────────────────────────────────────────────────┐
│  📣 Aniversariantes de Abril                         │
│  WhatsApp · 47 destinatários · Envio: 01/04          │
│                                                      │
│  Enviadas: 47  Entregues: 45  Respondidas: 12        │
│  Taxa de resposta: 26.6%  ████████░░░░               │
│                                                      │
│  [Ver detalhes]  [Duplicar]  [Pausar]                │
└──────────────────────────────────────────────────────┘
```

#### Criador de campanha (modal/drawer)

Passo a passo:
1. Selecionar template de mensagem (preview ao vivo).
2. Selecionar segmento de clientes (filtros: tags, última compra, etc.).
3. Configurar data/hora de envio.
4. Revisão final com preview do WhatsApp simulado.
5. Confirmar envio.

**Detalhe de UX:** o preview da mensagem é renderizado idêntico ao WhatsApp (bolha verde, fonte, horário). Anima como "digitando..." por 1s antes de mostrar a mensagem.

---

### 9.6 Módulo Recompra

**Rota:** `/recompra`  
**Objetivo:** Configurar lembretes e fluxos de retorno de clientes.

#### Layout

```
┌──────────────────────────────────────────────────────────────────┐
│  HEADER: "Recompra"  +  KPI: R$ X recuperados este mês           │
├──────────────────────────────────────────────────────────────────┤
│  FLUXOS ATIVOS                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  🔁 Lembrete mensal de revisão                          │    │
│  │  Serviço: Revisão de moto · Intervalo: 30 dias          │    │
│  │  Clientes neste fluxo: 23                               │    │
│  │  Próximos envios: 7 (amanhã)                            │    │
│  │  [Editar]  [Pausar]  [Ver clientes]                     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  OPORTUNIDADES IDENTIFICADAS                                     │
│  Clientes que compraram X há mais de Y dias                     │
│  [Ativar lembrete para este grupo]                              │
└──────────────────────────────────────────────────────────────────┘
```

---

### 9.7 Módulo Operacional

**Rota:** `/operacional`  
**Objetivo:** Fila de ações prioritárias e automações de cobrança/agendamento.

#### Layout

Foco em **lista de tarefas/ações** com urgência visual.

```
FILA DE AÇÕES HOJE

🔴 URGENTE (3)
  • Cobrar João — R$ 800 — venceu ontem
  • Confirmar agendamento Carla — hoje 14h
  • Reenviar orçamento Pedro — sem resposta 5 dias

🟡 ATENÇÃO (5)
  • Lembrete de revisão Maria — vence amanhã
  • ...

🟢 PROGRAMADAS (12)
  • Mensagem de aniversário Ana — sábado
  • ...
```

Cada item tem botão de ação rápida inline ("Enviar agora", "Adiar", "Marcar como feito").

**Automação de cobrança:**  
Configurador visual de "escada de lembretes": D+0 (aviso), D+3 (lembrete), D+7 (cobrança formal), D+15 (último aviso). Arrastar para reordenar, editar tom de cada mensagem.

---

### 9.8 Módulo Fiscal

**Rota:** `/fiscal`  
**Objetivo:** Emissão, acompanhamento e entrega de documentos fiscais eletrônicos.

#### Sub-páginas

**`/fiscal` — Painel fiscal**

```
┌──────────────────────────────────────────────────────────────────┐
│  KPIs:  Emitidas hoje: 3  |  Autorizadas: 2  |  Rejeitadas: 1   │
│          Taxa 1ª transmissão: 87%  |  Pendentes: 5              │
├──────────────────────────────────────────────────────────────────┤
│  ABAS: NF-e | NFS-e | NFC-e                                     │
├──────────────────────────────────────────────────────────────────┤
│  FILA DE EXCEÇÕES (se houver rejeições)                         │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ ⚠️  NF-e #000123 — Rejeição 539: CNPJ do destinatário      │ │
│  │    inválido — [Ver detalhes] [Corrigir] [Cancelar]         │ │
│  └────────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────────┤
│  LISTA DE DOCUMENTOS (tabela)                                   │
│  Número · Tipo · Cliente · Valor · Status · Data · Ações        │
└──────────────────────────────────────────────────────────────────┘
```

**Status visual de documentos:**

| Status | Cor | Ícone |
|--------|-----|-------|
| Rascunho | Cinza | Lápis |
| Transmitindo | Roxo pulsando | Loading |
| Autorizada | Verde | Check circle |
| Rejeitada | Vermelho | X circle |
| Cancelada | Cinza riscado | Minus circle |
| Denegada | Laranja | Alert |

**`/fiscal/emitir` — Emissor de nota**

Formulário multi-step clean:

```
Passo 1: Dados do tomador/destinatário
  • Busca de cliente cadastrado OU preenchimento manual
  • CNPJ/CPF com validação e busca automática de razão social

Passo 2: Itens / Serviços
  • Busca no catálogo fiscal
  • Quantidade, valor unitário, desconto
  • Totalizador ao vivo

Passo 3: Dados fiscais
  • NCM / CFOP (NF-e) ou código de serviço (NFS-e)
  • Regimes e alíquotas (preenchidos pelo catálogo)
  • Ambiente: homologação / produção

Passo 4: Revisão + Emitir
  • Preview do DANFE/DANFSe
  • [Emitir] → loading → status animado
  • Sucesso: confetti sutil + link PDF + botão WhatsApp
```

**`/fiscal/[id]` — Detalhe do documento**

- Status atual em destaque.
- Timeline do ciclo de vida.
- Botões: Download PDF, Download XML, Enviar WhatsApp, Cancelar (se no prazo).
- Se rejeitada: código de erro destacado, sugestão operacional.

**`/fiscal/catalogo` — Catálogo fiscal**

Tabela de produtos/serviços com NCM, CFOP, alíquotas. CRUD completo. Importação CSV.

---

### 9.9 Clientes / Contatos

**Rota:** `/clientes`  
**Objetivo:** Base de clientes com histórico e insights por pessoa.

#### Lista `/clientes`

Grid de cards (toggle para lista tabular):

```
┌──────────────────────────────────────────┐
│  [Avatar inicial]  João da Silva          │
│  MEI · São Paulo · Cliente há 8 meses    │
│  Último pedido: há 3 semanas             │
│  Total gasto: R$ 4.800  ⭐ VIP            │
│  Tags: [bicicleta] [reparo]              │
└──────────────────────────────────────────┘
```

Tags coloridas geradas automaticamente por comportamento.

#### Perfil `/clientes/[id]`

```
HEADER: Avatar grande, nome, badge de nível (VIP/Regular/Em risco)
        Valor total gasto | Qtd pedidos | NPS | Última interação

ABAS:
• Resumo: KPIs + gráfico de compras ao longo do tempo
• Histórico: linha do tempo de interações (WhatsApp + Pix + Notas)
• Orçamentos: lista dos orçamentos deste cliente
• Notas fiscais: documentos emitidos para este cliente
• Observações: campo livre interno
```

---

### 9.10 Orçamentos / Quotes

**Rota:** `/conversao/orcamentos`  
**Objetivo:** CRUD de orçamentos com envio WhatsApp e geração de link Pix.

#### Criador de orçamento (drawer lateral)

```
Cliente: [busca/select]
Itens:
  + Adicionar item
  • Serviço/produto  [input]  Qtd [n]  R$ [valor]  [remover]
  
Subtotal: R$ X
Desconto: [%] [R$]
Total: R$ X.XXX,XX

Validade: [date]
Observações: [textarea]

[Pré-visualizar]  [Salvar rascunho]  [Enviar via WhatsApp →]
```

**Preview:** modal com o orçamento renderizado como documento PDF simulado.

**Envio WhatsApp:** escolha de template de mensagem + personalização inline.

---

### 9.11 Analytics e Relatórios

**Rota:** `/analytics`  
**Objetivo:** Insights acionáveis sobre receita, conversão e relacionamento.

#### Layout

```
FILTROS: Período [semana/mês/trimestre/custom]  Módulo [todos/...]

SEÇÃO 1: Receita
  Gráfico de barras: receita diária/semanal
  Comparativo: período atual vs anterior
  Breakdown: por fonte (Pix direto / orçamento / recorrente)

SEÇÃO 2: Funil de Conversão
  Sankey ou funil visual:
  Orçamentos enviados → Visualizados → Respondidos → Pagos
  Taxa de cada etapa em destaque

SEÇÃO 3: Clientes
  Top 10 clientes por receita (bar chart horizontal)
  Cohort de recompra (heatmap: mês de 1ª compra × mês de recompra)
  Clientes ativos vs inativos (donut chart)

SEÇÃO 4: Fiscal
  Documentos emitidos por tipo (NF-e / NFS-e)
  Taxa de autorização ao longo do tempo
  Top códigos de rejeição

SEÇÃO 5: WhatsApp
  Volume de mensagens enviadas
  Taxa de entrega / leitura / resposta
  Performance por template

EXPORT: [Baixar CSV]  [Baixar PDF]  [Enviar por email]
```

#### Estilo dos gráficos

- Biblioteca: **Recharts** ou **Tremor** (compatível com Tailwind).
- Paleta: usar as cores brand do design system.
- Tooltips: dark, com sombra, exibem valor formatado em pt-BR.
- Eixos: texto `body-sm muted`, sem bordas pesadas.
- Grid: linhas dashed muito sutis (`surface-600`).

---

### 9.12 Configurações e Integrações

**Rota:** `/configuracoes`  
**Objetivo:** Central de configuração de integrações, templates e comportamentos.

#### Sub-páginas

**`/configuracoes/integracoes`**

```
┌──────────────────────────────────────────────────────────────────┐
│  INTEGRAÇÕES                                                     │
│                                                                  │
│  [WhatsApp via Evolution API]                                    │
│  Status: ● Conectado — João's Phone (+55 11 99999-9999)          │
│  [Reconectar]  [Desconectar]                                    │
│                                                                  │
│  [Pix]                                                          │
│  Chave: ***8@email.com  Banco: Itaú                             │
│  [Editar]                                                       │
│                                                                  │
│  [Provedor Fiscal]                                              │
│  Status: ● Homologação ativa                                    │
│  CNPJ: 12.345.678/0001-90  Certificado: vence em 180 dias       │
│  [Configurar]                                                   │
│                                                                  │
│  [+ Adicionar integração]                                       │
└──────────────────────────────────────────────────────────────────┘
```

**`/configuracoes/templates`**

Editor de templates de mensagem WhatsApp com:
- Preview ao vivo (renderiza variáveis como `{{nome_cliente}}`).
- Categorias: Follow-up / Cobrança / Boas-vindas / Agendamento / Fiscal.
- Controle de frequência máxima por template.
- Histórico de aprovações (Meta Business API).

**`/configuracoes/fiscal`**

Wizard de configuração fiscal completo (CNPJ, IE, regime, UF/município, CNAE, ambiente homolog/produção, certificado digital upload, configurações de emissão automática).

---

### 9.13 Perfil e Plano

**Rota:** `/perfil`  
**Objetivo:** Informações do usuário, plano atual, gamificação e conquistas.

#### Layout

```
HEADER:
  [Avatar 80px]  João da Silva
  MEI — Barbearia do João, São Paulo
  Membro desde: outubro de 2025

SEÇÃO XP / NÍVEL:
  ┌──────────────────────────────────────────────────┐
  │  Nível 3: Profissional                           │
  │  ██████████████░░░░░░  2.800 / 4.000 XP          │
  │  Próximo nível: Expert em 1.200 XP               │
  └──────────────────────────────────────────────────┘

CONQUISTAS:
  Grid de badges (desbloqueadas em cor, bloqueadas em cinza com cadeado)
  [Pix Ativado ✓] [WhatsApp Conectado ✓] [Nota na Hora ✓]
  [Sem Inadimplência 🔒] [100 Pagamentos 🔒] ...

STREAK:
  Heatmap de atividade (últimos 52 dias)

PLANO ATUAL:
  ● Profissional — R$ 97/mês
  Próxima cobrança: 01/05/2026
  [Upgrade de plano]  [Cancelar]

DADOS PESSOAIS:
  Formulário: nome, email, telefone, CNPJ, endereço
  [Salvar alterações]

SEGURANÇA:
  Alterar senha, 2FA
```

---

## 10. Layout Shell — Sidebar e Navbar

### Sidebar (desktop, 240px)

```
┌──────────────────────────────┐
│  [Logo RecebeAI]             │
├──────────────────────────────┤
│  Geral                       │
│  ○ Dashboard                 │
│  ○ Clientes                  │
│  ○ Orçamentos                │
├──────────────────────────────┤
│  Automações                  │
│  ○ Conversão                 │
│  ○ Relacionamento            │
│  ○ Recompra                  │
│  ○ Operacional               │
├──────────────────────────────┤
│  Financeiro                  │
│  ○ Fiscal                    │
│  ○ Analytics                 │
├──────────────────────────────┤
│  (espaço flex)               │
├──────────────────────────────┤
│  ○ Configurações             │
│  ─────────────────────────── │
│  [Avatar]  João  ↕           │
│  Nível 3: Profissional       │
│  ██████░░  2800 XP           │
└──────────────────────────────┘
```

**Item ativo:** borda esquerda 2px brand + background `surface-700` + texto `text-primary`.  
**Hover:** background `surface-700` com transição 150ms.  
**Grupos:** label em `body-sm muted uppercase tracking-wider`.  
**Collapse mobile:** sidebar vira drawer com overlay escuro (backdrop-blur).

### Topbar (todos os tamanhos)

```
[≡ menu mobile]  [Título da página atual]  [⌘K busca]  [🔔 notificações badge]  [avatar]
```

**Notificações:** dropdown com feed de alertas (pagamento recebido, rejeição fiscal, cliente respondeu). Badge numérico vermelho.

---

## 11. Mobile First e Responsividade

### Breakpoints

```css
/* Tailwind v4 — defaults */
sm:  640px   /* tablet pequeno */
md:  768px   /* tablet */
lg: 1024px   /* desktop */
xl: 1280px   /* desktop largo */
```

### Adaptações por breakpoint

| Elemento | Mobile (< 640px) | Tablet (640-1023px) | Desktop (≥ 1024px) |
|---------|-----------------|--------------------|--------------------|
| Sidebar | Drawer (off-canvas) | Drawer (off-canvas) | Fixa 240px |
| KPI Grid | 1 coluna | 2 colunas | 4 colunas |
| Kanban | Scroll horizontal 1 coluna | 3 colunas | 5 colunas |
| Tabela | Cards em lista | Tabela simplificada | Tabela completa |
| Modais | Fullscreen bottom-sheet | Centered modal | Centered modal |
| Texto display | Reduzido 60% | Reduzido 80% | Full |

### Bottom Navigation (mobile)

Em telas < 640px, substituir sidebar por bottom nav com 5 ícones principais: Dashboard · Clientes · Conversão · Fiscal · Menu (abre drawer com resto).

---

## 12. Acessibilidade

- **Contraste mínimo:** WCAG AA (4.5:1 para texto, 3:1 para elementos grandes).
- **Focus ring:** visível em todos os elementos interativos — `outline-2 outline-brand-400 outline-offset-2`.
- **Motion:** respeitar `prefers-reduced-motion` — desativar count-up, confetti, float animations; manter transições funcionais (< 200ms).
- **Screen readers:** todos os ícones decorativos com `aria-hidden="true"`; ícones funcionais com `aria-label`.
- **Formulários:** labels associados via `htmlFor`, mensagens de erro via `aria-describedby`.
- **Keyboard:** sidebar navegável por teclado; CommandPalette acessível via Tab/Arrow/Enter.

---

## 13. Dependências Recomendadas

Adicionar ao `apps/web/package.json`:

```json
{
  "dependencies": {
    "framer-motion": "^11.x",
    "recharts": "^2.x",
    "@radix-ui/react-dialog": "^1.x",
    "@radix-ui/react-dropdown-menu": "^2.x",
    "@radix-ui/react-tabs": "^1.x",
    "@radix-ui/react-toast": "^1.x",
    "@radix-ui/react-tooltip": "^1.x",
    "@radix-ui/react-select": "^2.x",
    "@radix-ui/react-progress": "^1.x",
    "canvas-confetti": "^1.x",
    "cmdk": "^1.x",
    "date-fns": "^3.x",
    "react-hook-form": "^7.x",
    "zod": "^3.x",
    "clsx": "^2.x",
    "tailwind-merge": "^2.x"
  }
}
```

### shadcn/ui

Inicializar com `npx shadcn@latest init` e usar como base para:
- Button, Input, Label, Textarea, Select
- Dialog, Sheet (drawer), Popover, Tooltip
- Card, Badge, Separator
- Table, Pagination
- Form (com react-hook-form)

Customizar os tokens do shadcn para usar as variáveis CSS do design system RecebeAI.

### Estrutura de pastas sugerida para o frontend

```
apps/web/src/
├── app/                    # Next.js App Router (rotas)
├── components/
│   ├── ui/                 # Primitivos (shadcn customizados)
│   ├── layout/             # Shell, Sidebar, Topbar, BottomNav
│   ├── dashboard/          # KPICard, ActivityFeed, GoalBar
│   ├── fiscal/             # DocumentStatusBadge, EmissionForm
│   ├── clientes/           # ClientCard, ClientProfile
│   ├── conversao/          # QuoteKanban, QuoteCard
│   ├── analytics/          # Charts, ReportSection
│   └── gamification/       # XPBar, BadgeGrid, StreakHeatmap
├── hooks/
│   ├── use-count-up.ts
│   ├── use-realtime.ts     # Supabase Realtime subscription
│   └── use-theme.ts
├── lib/
│   ├── cn.ts               # clsx + twMerge helper
│   ├── format.ts           # Formatação pt-BR (moeda, data)
│   └── animations.ts       # Variantes Framer Motion reutilizáveis
└── styles/
    └── globals.css         # Design tokens + @theme
```

---

*Guia de Design Frontend RecebeAI v1.0 — baseado em PRD v1.3 e SDD v1.3*
