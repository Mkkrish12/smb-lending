-- Fundwell Recovery — run in Supabase SQL editor
-- Demo: disable RLS or use service role from Next.js API only (recommended).

create table if not exists declined_applicants (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz default now(),
  business_name    text not null,
  contact_email    text,
  contact_name     text,
  monthly_revenue  numeric,
  time_in_business integer,
  credit_score     integer,
  loan_amount      numeric,
  decline_reason   text,
  decline_details  jsonb,
  stage            text default 'declined',
  readiness_score  integer default 0,
  last_contact_at  timestamptz,
  next_contact_at  timestamptz,
  fin_conversation_id text,
  improvement_plan jsonb,
  notes            text,
  intercom_contact_id text
);

-- decline_details may include: revenue_target, credit_target, months_target,
-- industry, existing_debt, bank_statement_months (all optional).

create table if not exists contact_events (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz default now(),
  applicant_id    uuid references declined_applicants(id) on delete cascade,
  event_type      text,
  message_preview text,
  metadata        jsonb
);

-- event_type examples: agent_message | email | reply | stage_change | nudge

create index if not exists idx_contact_events_applicant on contact_events(applicant_id);
create index if not exists idx_declined_applicants_stage on declined_applicants(stage);
create index if not exists idx_declined_applicants_created on declined_applicants(created_at desc);
