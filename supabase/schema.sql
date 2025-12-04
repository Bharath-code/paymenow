-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- PROFILES (Users)
-- Extends the built-in auth.users table
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  plan text default 'free' check (plan in ('free', 'pro', 'lifetime')),
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- RLS Policies for Profiles
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Trigger to create profile on signup
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- CLIENTS
create table public.clients (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  email text not null,
  currency text default 'USD',
  meta jsonb, -- For storing extra details like address, notes
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.clients enable row level security;

create policy "Users can CRUD own clients" on public.clients
  for all using (auth.uid() = user_id);


-- INVOICES
create table public.invoices (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  client_id uuid references public.clients(id) on delete cascade not null,
  invoice_number text,
  amount decimal(10, 2) not null,
  currency text default 'USD',
  status text default 'pending' check (status in ('pending', 'paid', 'overdue', 'cancelled')),
  due_date date,
  invoice_url text, -- Link to the actual invoice PDF/Page if exists
  external_id text, -- For matching with external systems if needed
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.invoices enable row level security;

create policy "Users can CRUD own invoices" on public.invoices
  for all using (auth.uid() = user_id);


-- REMINDERS
create table public.reminders (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  invoice_id uuid references public.invoices(id) on delete cascade not null,
  template_id text not null, -- 'friendly', 'firm', 'final'
  status text default 'pending' check (status in ('pending', 'scheduled', 'sent', 'failed', 'cancelled')),
  scheduled_at timestamp with time zone,
  sent_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.reminders enable row level security;

create policy "Users can CRUD own reminders" on public.reminders
  for all using (auth.uid() = user_id);


-- REMINDER LOGS
create table public.reminder_logs (
  id uuid default uuid_generate_v4() primary key,
  reminder_id uuid references public.reminders(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null, -- Denormalized for easier RLS
  sent_at timestamp with time zone default timezone('utc'::text, now()) not null,
  channel text default 'email',
  result text, -- 'success', 'bounced', 'opened'
  error_message text
);

alter table public.reminder_logs enable row level security;

create policy "Users can view own reminder logs" on public.reminder_logs
  for select using (auth.uid() = user_id);


-- PAYMENT LINKS
create table public.payment_links (
  id uuid default uuid_generate_v4() primary key,
  invoice_id uuid references public.invoices(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  provider text default 'lemonsqueezy', -- or 'stripe', 'dodopayments'
  payment_link_url text not null,
  status text default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.payment_links enable row level security;

create policy "Users can CRUD own payment links" on public.payment_links
  for all using (auth.uid() = user_id);
