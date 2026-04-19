-- RecebeAI core schema (Release 1 + fiscal placeholders)

create extension if not exists "pgcrypto";

-- Tenants & access
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  messaging_provider text not null default 'evolution'
    check (messaging_provider in ('evolution', 'meta')),
  created_at timestamptz not null default now()
);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member',
  unique (tenant_id, user_id)
);

-- CRM / quotes
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  phone_e164 text not null,
  display_name text,
  opt_in_marketing boolean not null default false,
  created_at timestamptz not null default now(),
  unique (tenant_id, phone_e164)
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  status text not null default 'draft',
  amount_cents integer not null,
  currency text not null default 'BRL',
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_intents (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  quote_id uuid references public.quotes (id) on delete set null,
  status text not null default 'pending',
  amount_cents integer not null,
  currency text not null default 'BRL',
  idempotency_key text not null,
  provider text not null default 'stub_psp',
  provider_payment_id text,
  created_at timestamptz not null default now(),
  unique (tenant_id, idempotency_key),
  unique (tenant_id, provider, provider_payment_id)
);

create table if not exists public.message_templates (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  key text not null,
  body text not null,
  unique (tenant_id, key)
);

create table if not exists public.flows (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.flow_steps (
  id uuid primary key default gen_random_uuid(),
  flow_id uuid not null references public.flows (id) on delete cascade,
  step_order integer not null,
  step_type text not null,
  payload jsonb not null default '{}'::jsonb,
  unique (flow_id, step_order)
);

create table if not exists public.scheduled_actions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  run_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'sent', 'failed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists scheduled_actions_due_idx
  on public.scheduled_actions (status, run_at);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  dedupe_key text,
  created_at timestamptz not null default now()
);

create unique index if not exists events_dedupe_key_unique
  on public.events (dedupe_key)
  where dedupe_key is not null;

create table if not exists public.integrations (
  tenant_id uuid primary key references public.tenants (id) on delete cascade,
  evolution_base_url text,
  evolution_api_key text,
  evolution_instance_name text unique,
  evolution_webhook_secret text,
  meta_access_token text,
  meta_phone_number_id text,
  updated_at timestamptz not null default now()
);

create table if not exists public.processed_webhooks (
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  source text not null,
  external_id text not null,
  created_at timestamptz not null default now(),
  primary key (tenant_id, source, external_id)
);

-- Fiscal (Release 2 skeleton)
create table if not exists public.fiscal_profiles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  legal_name text not null,
  tax_id text,
  environment text not null default 'sandbox',
  created_at timestamptz not null default now()
);

create table if not exists public.fiscal_catalog_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  sku text not null,
  description text not null,
  unique (tenant_id, sku)
);

create table if not exists public.fiscal_documents (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  quote_id uuid references public.quotes (id) on delete set null,
  external_document_id text,
  status text not null default 'draft',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.fiscal_document_files (
  id uuid primary key default gen_random_uuid(),
  fiscal_document_id uuid not null references public.fiscal_documents (id) on delete cascade,
  file_type text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.fiscal_events (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  provider text not null default 'sandbox',
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.tenants enable row level security;
alter table public.memberships enable row level security;
alter table public.customers enable row level security;
alter table public.quotes enable row level security;
alter table public.payment_intents enable row level security;
alter table public.message_templates enable row level security;
alter table public.flows enable row level security;
alter table public.flow_steps enable row level security;
alter table public.scheduled_actions enable row level security;
alter table public.events enable row level security;
alter table public.integrations enable row level security;
alter table public.processed_webhooks enable row level security;
alter table public.fiscal_profiles enable row level security;
alter table public.fiscal_catalog_items enable row level security;
alter table public.fiscal_documents enable row level security;
alter table public.fiscal_document_files enable row level security;
alter table public.fiscal_events enable row level security;

create policy "memberships_self_read"
  on public.memberships for select
  using (auth.uid() = user_id);

create policy "tenants_via_membership"
  on public.tenants for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = tenants.id and m.user_id = auth.uid()
    )
  );

create policy "customers_tenant_read"
  on public.customers for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = customers.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "quotes_tenant_read"
  on public.quotes for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = quotes.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "payment_intents_tenant_read"
  on public.payment_intents for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = payment_intents.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "message_templates_tenant_read"
  on public.message_templates for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = message_templates.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "flows_tenant_read"
  on public.flows for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = flows.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "flow_steps_tenant_read"
  on public.flow_steps for select
  using (
    exists (
      select 1 from public.flows f
      join public.memberships m on m.tenant_id = f.tenant_id
      where f.id = flow_steps.flow_id and m.user_id = auth.uid()
    )
  );

create policy "scheduled_actions_tenant_read"
  on public.scheduled_actions for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = scheduled_actions.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "events_tenant_read"
  on public.events for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = events.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "integrations_tenant_read"
  on public.integrations for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = integrations.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "fiscal_profiles_tenant_read"
  on public.fiscal_profiles for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = fiscal_profiles.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "fiscal_catalog_items_tenant_read"
  on public.fiscal_catalog_items for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = fiscal_catalog_items.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "fiscal_documents_tenant_read"
  on public.fiscal_documents for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = fiscal_documents.tenant_id and m.user_id = auth.uid()
    )
  );

create policy "fiscal_document_files_tenant_read"
  on public.fiscal_document_files for select
  using (
    exists (
      select 1 from public.fiscal_documents d
      join public.memberships m on m.tenant_id = d.tenant_id
      where d.id = fiscal_document_files.fiscal_document_id and m.user_id = auth.uid()
    )
  );

create policy "fiscal_events_tenant_read"
  on public.fiscal_events for select
  using (
    exists (
      select 1 from public.memberships m
      where m.tenant_id = fiscal_events.tenant_id and m.user_id = auth.uid()
    )
  );
