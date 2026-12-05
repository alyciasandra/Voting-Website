# Voting Website

Next.js (App Router) + TypeScript + Tailwind + Supabase. Desain terinspirasi layout Hasfarm.

## Setup
1. **Supabase**: buat project di supabase.com.
2. **SQL Editor**: jalankan seluruh isi `supabase/schema.sql`.
3. **Authentication > Sign In / Providers**: aktifkan **Allow anonymous sign-ins**.
4. **Admin**: Authentication > Users > Add user (email + password), lalu jalankan di SQL Editor:
   `insert into public.admin_emails values ('emailkamu@gmail.com');`
5. **Env**: salin `.env.example` ke `.env.local`, isi URL dan anon key (Project Settings > API). Jangan pakai service role key.
6. **Lokal**: `npm install && npm run dev` → http://localhost:3000 (admin di `/admin`).
7. **GitHub**: `git init && git add . && git commit -m "init" && git push` ke repo baru.
8. **Vercel**: Add New Project → import repo → isi 2 env var yang sama → Deploy.
9. **Uji**: vote, batalkan, pindah vote, refresh, buka di tab/perangkat lain, cek `/admin`.

## Cover
Cover memakai screenshot otomatis dari thum.io. Jika ingin ganti, update kolom `image_url` di tabel `projects` (misal URL gambar dari Supabase Storage).
