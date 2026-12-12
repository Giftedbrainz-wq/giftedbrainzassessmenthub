-- Gifted Brainz Assessment Hub v63
-- Short-lived pending student registrations that must verify their email first.
-- The service-role API is the only client permitted to read or write this table.

create table if not exists public.gb_student_email_verifications (
  email text primary key,
  full_name text not null,
  password_salt text not null,
  password_hash text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts smallint not null default 0 check (attempts between 0 and 5),
  send_count smallint not null default 1 check (send_count between 1 and 5),
  send_window_started_at timestamptz not null default now(),
  last_sent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint gb_student_email_verifications_email_lower
    check (email = lower(btrim(email)))
);

create index if not exists gb_student_email_verifications_expires_at_idx
  on public.gb_student_email_verifications (expires_at);

alter table public.gb_student_email_verifications enable row level security;

revoke all on table public.gb_student_email_verifications from anon, authenticated;
grant all on table public.gb_student_email_verifications to service_role;

comment on table public.gb_student_email_verifications is
  'Pending Gifted Brainz student email registrations. Verification codes are stored as keyed hashes; browser roles have no access.';
