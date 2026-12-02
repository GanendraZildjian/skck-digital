-- Jalankan SETELAH akun petugas didaftarkan lewat /register.
-- Ganti email di bawah dengan email akun petugas.
insert into staff (user_id)
select id from auth.users where email = 'EMAIL_PETUGAS_ANDA'
returning user_id;

-- Cek hasilnya (harus muncul 1 baris berisi email petugas):
select s.user_id, u.email
from staff s
join auth.users u on u.id = s.user_id;
