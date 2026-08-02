-- OurMoney initial schema
-- Matches the locked data model in the Product & Build Plan doc.
-- Every table is scoped to household_id and gated by RLS: a row is only
-- visible to callers whose JWT claims include that household_id.

create extension if not exists "pgcrypto";

create table households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table users (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  avatar text,
  role text
);

create table accounts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  owner_user_id uuid references users(id) on delete set null,
  name text not null,
  type text not null check (type in ('bank', 'credit', 'cash', 'wallet')),
  ownership text not null check (ownership in ('individual', 'joint')),
  currency text not null default 'INR',
  opening_balance numeric(12, 2) not null default 0
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  parent_id uuid references categories(id) on delete set null,
  icon text,
  color text
);

create table category_rules (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  keyword text not null,
  category_id uuid not null references categories(id) on delete cascade
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  account_id uuid not null references accounts(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  amount numeric(12, 2) not null,
  date date not null,
  payer_user_id uuid references users(id) on delete set null,
  benefits text not null check (benefits in ('self', 'partner', 'joint')),
  note text,
  tags text[] not null default '{}',
  is_recurring boolean not null default false,
  recurring_group_id uuid,
  source text not null default 'manual' check (source in ('manual', 'csv', 'email_import', 'ai_suggested')),
  category_confidence numeric(3, 2),
  needs_review boolean not null default false,
  -- 'transfer' covers safekeeping handoffs between partners — excluded from
  -- category budgets and spend totals so they don't skew who-owes-whom.
  entry_type text not null default 'expense' check (entry_type in ('expense', 'income', 'transfer')),
  created_at timestamptz not null default now()
);

create index transactions_household_date_idx on transactions (household_id, date desc);

create table budgets (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  month date not null,
  amount numeric(12, 2) not null,
  scope text not null check (scope in ('joint', 'individual')),
  owner_user_id uuid references users(id) on delete set null,
  rollover_policy text not null default 'reset' check (rollover_policy in ('reset', 'rollover'))
);

create table goals (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  type text not null check (type in ('trip', 'emergency', 'custom')),
  target_amount numeric(12, 2) not null,
  target_date date,
  priority int not null default 0,
  linked_account_id uuid references accounts(id) on delete set null
);

create table goal_contributions (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references goals(id) on delete cascade,
  amount numeric(12, 2) not null,
  date date not null
);

create table trips (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  goal_id uuid references goals(id) on delete set null,
  destination text not null,
  start_date date,
  end_date date,
  budget_breakdown jsonb not null default '{}',
  actual_breakdown jsonb not null default '{}'
);

create table investments (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  owner_user_id uuid references users(id) on delete set null,
  type text not null check (type in ('sip', 'stock', 'fd', 'pf', 'gold', 'real_estate')),
  name text not null,
  invested_amount numeric(12, 2) not null,
  current_value numeric(12, 2) not null,
  as_of_date date not null
);

create table debts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  principal numeric(12, 2) not null,
  interest_rate numeric(5, 2) not null,
  emi numeric(12, 2) not null,
  tenure_months int not null,
  remaining_balance numeric(12, 2) not null
);

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  account_id uuid references accounts(id) on delete set null,
  name text not null,
  amount numeric(12, 2) not null,
  frequency text not null,
  next_due_date date,
  last_used_at date
);

create table parsing_inbox (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  forward_address text not null unique,
  parsed_log jsonb not null default '[]'
);

create table weekly_summaries (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  week_start date not null,
  week_end date not null,
  narrative_text text,
  stats_json jsonb not null default '{}',
  generated_at timestamptz not null default now(),
  viewed_at timestamptz
);

-- Row Level Security: every table's rows are visible only to callers whose
-- JWT carries a matching household_id claim (set when the household PIN is
-- verified server-side). Applied uniformly across all household-scoped tables.
do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'households', 'users', 'accounts', 'categories', 'category_rules',
      'transactions', 'budgets', 'goals', 'goal_contributions', 'trips',
      'investments', 'debts', 'subscriptions', 'parsing_inbox', 'weekly_summaries'
    ])
  loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

create policy "household_id matches JWT claim" on households
  for all using (id = (auth.jwt() ->> 'household_id')::uuid);

do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'users', 'accounts', 'categories', 'category_rules',
      'transactions', 'budgets', 'goals', 'trips',
      'investments', 'debts', 'subscriptions', 'parsing_inbox', 'weekly_summaries'
    ])
  loop
    execute format(
      'create policy "household_id matches JWT claim" on %I for all using (household_id = (auth.jwt() ->> ''household_id'')::uuid)',
      t
    );
  end loop;
end $$;

create policy "goal belongs to caller''s household" on goal_contributions
  for all using (
    goal_id in (select id from goals where household_id = (auth.jwt() ->> 'household_id')::uuid)
  );
