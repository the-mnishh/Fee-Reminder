-- Fee Reminder Register - Supabase Postgres Schema & Row Level Security
-- Run this entire script in your Supabase project's SQL Editor.

create extension if not exists pgcrypto;

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Students table
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  whatsapp_number text not null check (whatsapp_number ~ '^[1-9][0-9]{9,14}$'),
  monthly_fee_inr integer not null check (monthly_fee_inr > 0),
  due_day smallint not null check (due_day between 1 and 31),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint students_id_tutor_unique unique (id, tutor_id)
);

create index if not exists idx_students_tutor_name
  on public.students (tutor_id, name);

drop trigger if exists trg_students_updated_at on public.students;
create trigger trg_students_updated_at
  before update on public.students
  for each row
  execute function public.set_updated_at();

-- 2. Monthly fee records table (one record per student per billing month)
create table if not exists public.fee_records (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null default auth.uid(),
  student_id uuid not null,
  billing_month text not null check (billing_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  amount_inr integer not null check (amount_inr > 0),
  due_date date not null,
  status text not null default 'unpaid' check (status in ('unpaid', 'paid')),
  paid_date date null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fee_records_unique_student_month unique (student_id, billing_month),
  constraint fee_records_student_owner_fk
    foreign key (student_id, tutor_id)
    references public.students(id, tutor_id)
    on delete cascade,
  constraint fee_records_paid_date_consistency check (
    (status = 'paid' and paid_date is not null)
    or (status = 'unpaid' and paid_date is null)
  )
);

create index if not exists idx_fee_records_tutor_month
  on public.fee_records (tutor_id, billing_month);

drop trigger if exists trg_fee_records_updated_at on public.fee_records;
create trigger trg_fee_records_updated_at
  before update on public.fee_records
  for each row
  execute function public.set_updated_at();

-- 3. Row Level Security (RLS)
alter table public.students enable row level security;
alter table public.fee_records enable row level security;

-- Students policies
drop policy if exists "Tutors can view own students" on public.students;
create policy "Tutors can view own students"
  on public.students for select
  to authenticated
  using ((select auth.uid()) = tutor_id);

drop policy if exists "Tutors can insert own students" on public.students;
create policy "Tutors can insert own students"
  on public.students for insert
  to authenticated
  with check ((select auth.uid()) = tutor_id);

drop policy if exists "Tutors can update own students" on public.students;
create policy "Tutors can update own students"
  on public.students for update
  to authenticated
  using ((select auth.uid()) = tutor_id)
  with check ((select auth.uid()) = tutor_id);

drop policy if exists "Tutors can delete own students" on public.students;
create policy "Tutors can delete own students"
  on public.students for delete
  to authenticated
  using ((select auth.uid()) = tutor_id);

-- Fee records policies
drop policy if exists "Tutors can view own fee records" on public.fee_records;
create policy "Tutors can view own fee records"
  on public.fee_records for select
  to authenticated
  using ((select auth.uid()) = tutor_id);

drop policy if exists "Tutors can insert own fee records" on public.fee_records;
create policy "Tutors can insert own fee records"
  on public.fee_records for insert
  to authenticated
  with check ((select auth.uid()) = tutor_id);

drop policy if exists "Tutors can update own fee records" on public.fee_records;
create policy "Tutors can update own fee records"
  on public.fee_records for update
  to authenticated
  using ((select auth.uid()) = tutor_id)
  with check ((select auth.uid()) = tutor_id);

drop policy if exists "Tutors can delete own fee records" on public.fee_records;
create policy "Tutors can delete own fee records"
  on public.fee_records for delete
  to authenticated
  using ((select auth.uid()) = tutor_id);
