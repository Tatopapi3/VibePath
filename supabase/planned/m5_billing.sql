-- DRAFT (milestone 5). Not applied. Stripe is the source of truth; these tables are a mirror written ONLY by the webhook (service role).
create table public.billing_customers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text not null unique,
  created_at timestamptz not null default now()
);
create table public.subscriptions (
  stripe_subscription_id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  plan text not null check (plan in ('pro','classroom')),
  status text not null,                       -- Stripe status: active, trialing, past_due, canceled, ...
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);
create index subscriptions_user_idx on public.subscriptions (user_id);
create table public.stripe_events (           -- idempotency: each webhook event id is processed once
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

alter table public.billing_customers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.stripe_events enable row level security;
create policy "billing: read own" on public.billing_customers for select to authenticated using (user_id = (select auth.uid()));
create policy "subs: read own" on public.subscriptions for select to authenticated using (user_id = (select auth.uid()));
-- no insert/update/delete policies: only the webhook (service role bypasses RLS) writes. stripe_events has no policies at all.

create view public.entitlements with (security_invoker = true) as
select user_id,
       bool_or(plan = 'pro' and status in ('active','trialing')) as pro,
       bool_or(plan = 'classroom' and status in ('active','trialing')) as classroom
from public.subscriptions group by user_id;
