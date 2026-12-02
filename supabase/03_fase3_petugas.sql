-- 1. Tabel petugas (sengaja TERPISAH dari profiles)
create table staff (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table staff enable row level security;
create policy "petugas lihat dirinya sendiri" on staff
  for select using (auth.uid() = user_id);
-- Tidak ada policy insert/update: tidak ada yang bisa mengangkat diri jadi petugas dari aplikasi.

-- 2. Fungsi pengecek peran
create function is_staff() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.staff where user_id = auth.uid());
$$;

-- 3. Kolom hasil verifikasi
alter table skck_applications
  add column rejection_reason text,
  add column reviewed_by uuid references auth.users(id),
  add column reviewed_at timestamptz;

-- 4. Hak akses petugas
create policy "petugas lihat semua permohonan" on skck_applications
  for select using (is_staff());

-- Petugas hanya boleh memproses yang berstatus 'submitted', hasilnya hanya 'verified' / 'rejected'
create policy "petugas memproses permohonan" on skck_applications
  for update
  using (is_staff() and status = 'submitted')
  with check (is_staff() and status in ('verified', 'rejected'));

create policy "petugas lihat dokumen" on storage.objects
  for select to authenticated
  using (bucket_id = 'documents' and is_staff());

-- 5. Aktifkan realtime untuk tabel permohonan (dipakai di Bagian 4)
alter publication supabase_realtime add table skck_applications;
