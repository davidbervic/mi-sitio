-- Muvap CRM — Supabase Schema
-- Run this in Supabase > SQL Editor

create extension if not exists "uuid-ossp";

-- Companies
create table if not exists companies (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz default now(),
  name          text not null,
  website       text,
  industry      text,
  size_range    text,
  country       text,
  deleted_at    timestamptz
);

-- Contacts
create table if not exists contacts (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz default now(),
  first_name    text not null,
  last_name     text,
  email         text,
  phone         text,
  linkedin_url  text,
  company_id    uuid references companies(id),
  owner_id      uuid references auth.users(id),
  source        text,
  status        text default 'prospect',
  tags          text[],
  deleted_at    timestamptz
);

-- Leads
create table if not exists leads (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz default now(),
  first_name    text not null,
  last_name     text,
  email         text,
  phone         text,
  company_name  text,
  source        text default 'website_form',
  stage         text default 'new',
  score         integer default 0,
  owner_id      uuid references auth.users(id),
  notes         text,
  converted_at  timestamptz,
  contact_id    uuid references contacts(id),
  deleted_at    timestamptz
);

-- Deals
create table if not exists deals (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz default now(),
  title            text not null,
  contact_id       uuid references contacts(id),
  company_id       uuid references companies(id),
  owner_id         uuid references auth.users(id),
  stage            text not null default 'discovery',
  amount           numeric,
  currency         text default 'USD',
  close_date       date,
  probability      integer default 20,
  lost_reason      text,
  stage_changed_at timestamptz default now(),
  won_at           timestamptz,
  lost_at          timestamptz,
  deleted_at       timestamptz
);

-- Activities
create table if not exists activities (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz default now(),
  type          text not null,
  contact_id    uuid references contacts(id),
  deal_id       uuid references deals(id),
  lead_id       uuid references leads(id),
  user_id       uuid references auth.users(id),
  body          text,
  due_at        timestamptz,
  completed_at  timestamptz
);

-- Indexes
create index if not exists idx_deals_stage on deals(stage);
create index if not exists idx_deals_owner on deals(owner_id);
create index if not exists idx_deals_stage_changed on deals(stage_changed_at);
create index if not exists idx_activities_deal on activities(deal_id);
create index if not exists idx_activities_contact on activities(contact_id);
create index if not exists idx_contacts_company on contacts(company_id);
create index if not exists idx_leads_stage on leads(stage);

-- RLS
alter table companies  enable row level security;
alter table contacts   enable row level security;
alter table leads      enable row level security;
alter table deals      enable row level security;
alter table activities enable row level security;

-- Policies: all authenticated users read/write all records
create policy "auth_all_companies"  on companies  for all using (auth.role() = 'authenticated');
create policy "auth_all_contacts"   on contacts   for all using (auth.role() = 'authenticated');
create policy "auth_all_leads"      on leads      for all using (auth.role() = 'authenticated');
create policy "auth_all_deals"      on deals      for all using (auth.role() = 'authenticated');
create policy "auth_all_activities" on activities for all using (auth.role() = 'authenticated');

-- ─── CUSTOM FIELDS ────────────────────────────────────────────────────────────

-- Field definitions per object type
create table if not exists custom_fields (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz default now(),
  object_type text not null check (object_type in ('leads','contacts','companies','deals')),
  field_label text not null,
  field_name  text not null,
  field_type  text not null check (field_type in ('text','number','date','select','boolean','email','phone','url')),
  options     jsonb default '[]'::jsonb,
  required    boolean default false,
  sort_order  integer default 0
);

-- Values per record
create table if not exists custom_field_values (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  field_id   uuid not null references custom_fields(id) on delete cascade,
  record_id  uuid not null,
  value      text,
  unique(field_id, record_id)
);

create index if not exists idx_cfv_record on custom_field_values(record_id);
create index if not exists idx_cf_object on custom_fields(object_type);

alter table custom_fields       enable row level security;
alter table custom_field_values enable row level security;

create policy "auth_all_custom_fields"  on custom_fields       for all using (auth.role() = 'authenticated');
create policy "auth_all_cfv"            on custom_field_values for all using (auth.role() = 'authenticated');

-- Scoring rules (user-defined, not hardcoded)
create table if not exists scoring_rules (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz default now(),
  object_type text not null check (object_type in ('leads','deals')),
  label       text,
  field       text not null,
  operator    text not null check (operator in ('not_empty','is_empty','equals','not_equals','greater_than','less_than','contains')),
  value       text,
  points      integer not null default 10,
  active      boolean not null default true,
  sort_order  integer default 0
);

create index if not exists idx_sr_object on scoring_rules(object_type, active);

alter table scoring_rules enable row level security;
create policy "auth_all_scoring_rules" on scoring_rules for all using (auth.role() = 'authenticated');
