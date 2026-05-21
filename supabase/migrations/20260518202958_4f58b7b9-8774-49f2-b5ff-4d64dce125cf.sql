
-- Roles enum and table
create type public.app_role as enum ('admin', 'manager', 'staff');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  business_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null default 'staff',
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- Merchants
create type public.kyc_status as enum ('pending', 'in_review', 'approved', 'rejected');

create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null,
  rc_number text,
  category text,
  contact_email text,
  contact_phone text,
  kyc_status kyc_status not null default 'pending',
  risk_score int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.outlets (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants(id) on delete cascade,
  name text not null,
  address text,
  city text,
  state text,
  created_at timestamptz not null default now()
);

-- Collections
create type public.collection_channel as enum ('virtual_account', 'bank_transfer', 'qr', 'pos', 'payment_link', 'invoice');
create type public.collection_status as enum ('pending', 'successful', 'failed', 'reversed');

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  merchant_id uuid references public.merchants(id) on delete set null,
  outlet_id uuid references public.outlets(id) on delete set null,
  reference text not null unique,
  channel collection_channel not null,
  amount numeric(14,2) not null,
  fee numeric(14,2) not null default 0,
  customer_name text,
  customer_phone text,
  description text,
  status collection_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- Financing
create type public.financing_product as enum ('murabaha', 'ijara', 'qard_hasan');
create type public.financing_status as enum ('draft', 'submitted', 'screening', 'approved', 'disbursed', 'active', 'closed', 'rejected');

create table public.financing_requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  merchant_id uuid references public.merchants(id) on delete set null,
  product financing_product not null,
  amount numeric(14,2) not null,
  tenor_months int not null,
  margin_percent numeric(5,2) not null default 0,
  purpose text,
  asset_description text,
  supplier_name text,
  status financing_status not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.repayment_schedule (
  id uuid primary key default gen_random_uuid(),
  financing_id uuid not null references public.financing_requests(id) on delete cascade,
  installment_no int not null,
  due_date date not null,
  amount numeric(14,2) not null,
  paid boolean not null default false,
  paid_at timestamptz
);

-- Trigger: auto-create profile + default staff role
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, business_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'business_name', '')
  );
  insert into public.user_roles (user_id, role) values (new.id, 'staff');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- updated_at trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger trg_profiles_updated before update on public.profiles for each row execute function public.touch_updated_at();
create trigger trg_merchants_updated before update on public.merchants for each row execute function public.touch_updated_at();
create trigger trg_financing_updated before update on public.financing_requests for each row execute function public.touch_updated_at();

-- RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.merchants enable row level security;
alter table public.outlets enable row level security;
alter table public.collections enable row level security;
alter table public.financing_requests enable row level security;
alter table public.repayment_schedule enable row level security;

-- profiles
create policy "users read own profile" on public.profiles for select using (auth.uid() = id or public.has_role(auth.uid(), 'admin'));
create policy "users update own profile" on public.profiles for update using (auth.uid() = id);

-- user_roles
create policy "users read own roles" on public.user_roles for select using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));
create policy "admins manage roles" on public.user_roles for all using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- merchants
create policy "owner or admin select merchants" on public.merchants for select using (auth.uid() = owner_id or public.has_role(auth.uid(), 'admin'));
create policy "owner insert merchants" on public.merchants for insert with check (auth.uid() = owner_id);
create policy "owner update merchants" on public.merchants for update using (auth.uid() = owner_id);
create policy "owner delete merchants" on public.merchants for delete using (auth.uid() = owner_id);

-- outlets (via merchant ownership)
create policy "select outlets" on public.outlets for select using (
  exists (select 1 from public.merchants m where m.id = outlets.merchant_id and (m.owner_id = auth.uid() or public.has_role(auth.uid(), 'admin')))
);
create policy "insert outlets" on public.outlets for insert with check (
  exists (select 1 from public.merchants m where m.id = outlets.merchant_id and m.owner_id = auth.uid())
);
create policy "update outlets" on public.outlets for update using (
  exists (select 1 from public.merchants m where m.id = outlets.merchant_id and m.owner_id = auth.uid())
);
create policy "delete outlets" on public.outlets for delete using (
  exists (select 1 from public.merchants m where m.id = outlets.merchant_id and m.owner_id = auth.uid())
);

-- collections
create policy "owner select collections" on public.collections for select using (auth.uid() = owner_id or public.has_role(auth.uid(), 'admin'));
create policy "owner insert collections" on public.collections for insert with check (auth.uid() = owner_id);
create policy "owner update collections" on public.collections for update using (auth.uid() = owner_id);

-- financing
create policy "owner select financing" on public.financing_requests for select using (auth.uid() = owner_id or public.has_role(auth.uid(), 'admin'));
create policy "owner insert financing" on public.financing_requests for insert with check (auth.uid() = owner_id);
create policy "owner update financing" on public.financing_requests for update using (auth.uid() = owner_id);

-- repayments
create policy "select repayments" on public.repayment_schedule for select using (
  exists (select 1 from public.financing_requests f where f.id = repayment_schedule.financing_id and (f.owner_id = auth.uid() or public.has_role(auth.uid(), 'admin')))
);
create policy "insert repayments" on public.repayment_schedule for insert with check (
  exists (select 1 from public.financing_requests f where f.id = repayment_schedule.financing_id and f.owner_id = auth.uid())
);
create policy "update repayments" on public.repayment_schedule for update using (
  exists (select 1 from public.financing_requests f where f.id = repayment_schedule.financing_id and f.owner_id = auth.uid())
);
