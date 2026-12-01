-- Run this entire file in Supabase SQL Editor.
-- Private single-user-ready schema with per-user Row Level Security.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  default_currency text not null default 'AUD' check (default_currency in ('AUD','IDR')),
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  type text not null check (type in ('income','expense')),
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'AUD' check (currency in ('AUD','IDR')),
  transaction_date date not null default current_date,
  category_name text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.recurring_bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'AUD' check (currency in ('AUD','IDR')),
  frequency text not null check (frequency in ('weekly','fortnightly','monthly','yearly')),
  next_due_date date not null,
  category_name text default 'Bills',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_name text not null,
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'AUD' check (currency in ('AUD','IDR')),
  period_month date not null,
  created_at timestamptz not null default now(),
  unique(user_id, category_name, currency, period_month)
);

create table if not exists public.tax_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tax_year text not null,
  country_code text not null default 'AU',
  gross_income numeric(14,2) not null default 0,
  tax_withheld numeric(14,2) not null default 0,
  superannuation numeric(14,2) not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  document_type text not null check (document_type in ('payslip','tax','receipt','other')),
  document_date date not null default current_date,
  storage_path text not null,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_date_idx on public.transactions(user_id, transaction_date desc);
create index if not exists bills_user_due_idx on public.recurring_bills(user_id, next_due_date);
create index if not exists documents_user_date_idx on public.documents(user_id, document_date desc);

alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.recurring_bills enable row level security;
alter table public.budgets enable row level security;
alter table public.tax_records enable row level security;
alter table public.documents enable row level security;

create policy "profile owner only" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "transactions owner only" on public.transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "bills owner only" on public.recurring_bills for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "budgets owner only" on public.budgets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tax owner only" on public.tax_records for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "documents owner only" on public.documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Private bucket for payslips, tax files and receipts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('finance-documents','finance-documents',false,10485760,
  array['application/pdf','image/jpeg','image/png'])
on conflict (id) do nothing;

create policy "private document read own folder" on storage.objects
for select to authenticated using (
  bucket_id = 'finance-documents' and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "private document upload own folder" on storage.objects
for insert to authenticated with check (
  bucket_id = 'finance-documents' and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "private document delete own folder" on storage.objects
for delete to authenticated using (
  bucket_id = 'finance-documents' and (storage.foldername(name))[1] = auth.uid()::text
);

-- Optional: create profile row on signup.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
