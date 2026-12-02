-- Status permohonan
create type application_status as enum
  ('draft', 'submitted', 'verified', 'paid', 'issued', 'rejected');

-- Profil pemohon (terhubung ke akun login)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  nik text,
  phone text,
  created_at timestamptz default now()
);

-- Permohonan SKCK
create table skck_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null,
  address text not null,
  status application_status not null default 'draft',
  created_at timestamptz default now()
);

-- Aktifkan Row Level Security (RLS)
alter table profiles enable row level security;
alter table skck_applications enable row level security;

-- Aturan: setiap orang hanya boleh akses datanya sendiri
create policy "lihat profil sendiri" on profiles
  for select using (auth.uid() = id);
create policy "ubah profil sendiri" on profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "lihat permohonan sendiri" on skck_applications
  for select using (auth.uid() = user_id);
create policy "buat permohonan sendiri" on skck_applications
  for insert with check (auth.uid() = user_id and status = 'draft');

-- Otomatis buat profil saat ada pendaftar baru
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
