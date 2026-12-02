-- 1. Tambah kolom data pemohon & path dokumen
alter table skck_applications
  add column full_name text,
  add column nik text,
  add column phone text,
  add column ktp_path text,
  add column photo_path text;

-- 2. Pemohon boleh mengubah permohonannya HANYA saat masih draft,
--    dan hanya boleh menjadikannya 'submitted' (tidak bisa loncat ke verified/paid/issued)
create policy "ubah permohonan draft sendiri" on skck_applications
  for update
  using (auth.uid() = user_id and status = 'draft')
  with check (auth.uid() = user_id and status in ('draft', 'submitted'));

-- 3. Bucket penyimpanan privat untuk dokumen (maks 5 MB, hanya gambar/PDF)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 5242880,
        array['image/jpeg', 'image/png', 'application/pdf']);

-- 4. Aturan: file hanya boleh diunggah & dilihat di folder milik sendiri
--    (struktur path: <user_id>/<application_id>/<namafile>)
create policy "upload dokumen sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'documents'
              and (storage.foldername(name))[1] = auth.uid()::text);

create policy "lihat dokumen sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'documents'
         and (storage.foldername(name))[1] = auth.uid()::text);
