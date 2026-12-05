-- ========== TABLES ==========
create table if not exists public.projects (
  id int generated always as identity primary key,
  slug text unique not null,
  name text not null,
  description text not null,
  image_url text,
  website_url text not null,
  sort_order int not null default 0,
  vote_count int not null default 0,          -- dikelola trigger, tidak bisa diubah klien
  created_at timestamptz not null default now()
);

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  voter_id uuid not null unique default auth.uid(),   -- satu voter = satu vote aktif
  project_id int not null references public.projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_emails (email text primary key);

-- ========== RLS ==========
alter table public.projects enable row level security;
alter table public.votes enable row level security;
alter table public.admin_emails enable row level security;

create policy "projects dapat dibaca publik" on public.projects for select using (true);
create policy "voter hanya melihat vote miliknya" on public.votes for select using (voter_id = auth.uid());
-- Tidak ada policy insert/update/delete: semua perubahan lewat toggle_vote()

-- ========== TRIGGER PENGHITUNG ==========
create or replace function public.sync_vote_count() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op in ('DELETE','UPDATE') then
    update public.projects set vote_count = vote_count - 1 where id = old.project_id;
  end if;
  if tg_op in ('INSERT','UPDATE') then
    update public.projects set vote_count = vote_count + 1 where id = new.project_id;
  end if;
  return null;
end $$;

drop trigger if exists votes_sync on public.votes;
create trigger votes_sync after insert or update of project_id or delete on public.votes
for each row execute function public.sync_vote_count();

-- ========== RPC: TOGGLE VOTE (atomik) ==========
-- Mengembalikan project_id vote aktif setelah aksi, atau null jika dibatalkan.
create or replace function public.toggle_vote(p_project_id int) returns int
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cur int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from projects where id = p_project_id) then raise exception 'invalid project'; end if;
  perform pg_advisory_xact_lock(hashtext(uid::text));   -- cegah double-click paralel
  select project_id into cur from votes where voter_id = uid;
  if cur is null then
    insert into votes (voter_id, project_id) values (uid, p_project_id);
    return p_project_id;
  elsif cur = p_project_id then
    delete from votes where voter_id = uid;
    return null;
  else
    update votes set project_id = p_project_id, updated_at = now() where voter_id = uid;
    return p_project_id;
  end if;
end $$;
revoke all on function public.toggle_vote(int) from public, anon;
grant execute on function public.toggle_vote(int) to authenticated;  -- anonymous sign-in = role authenticated

-- ========== ADMIN ==========
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
     and exists (select 1 from admin_emails where lower(email) = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function public.is_admin() to authenticated;

create or replace function public.admin_stats() returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return json_build_object(
    'voters', (select count(*) from votes),
    'last_vote', (select max(updated_at) from votes),
    'projects', (select json_agg(json_build_object('id', id, 'name', name, 'votes', vote_count) order by vote_count desc, sort_order) from projects)
  );
end $$;
grant execute on function public.admin_stats() to authenticated;

-- ========== REALTIME ==========
alter publication supabase_realtime add table public.projects;

-- ========== DATA PROJECT (bukan data dummy vote) ==========
insert into public.projects (slug, name, description, website_url, image_url, sort_order) values
('loka','LOKA','Dashboard untuk pemilik usaha yang mengumpulkan pesanan dari WhatsApp, Instagram, Shopee, TikTok Shop, dan toko offline dalam satu tempat. Dilengkapi pemantauan stok, analitik penjualan, dan notifikasi.','https://shabrinaa21.github.io/Loka/','https://image.thum.io/get/width/1200/crop/675/https://shabrinaa21.github.io/Loka/',1),
('kerjakita','KerjaKita','Prototipe aplikasi mobile pekerjaan part-time terverifikasi untuk mahasiswa. Membantu pencari kerja menemukan lowongan yang aman dan sesuai jadwal kuliah.','https://alyciasandra.github.io/Lab.-Pemrograman/app.html','https://image.thum.io/get/width/1200/crop/675/https://alyciasandra.github.io/Lab.-Pemrograman/app.html',2),
('kala','KALA','Kalender konten dan manajemen leads untuk UMKM. Menjadwalkan konten mingguan, melacak pipeline prospek hingga closing, dan menyiapkan template follow-up WhatsApp.','https://shabrinaa21.github.io/Tugas-Lab-Pemrograman/Product%20Pemrograman/KALA/admin.html','https://image.thum.io/get/width/1200/crop/675/https://shabrinaa21.github.io/Tugas-Lab-Pemrograman/Product%20Pemrograman/KALA/admin.html',3),
('proyekin','Proyekin','Platform bagi mahasiswa untuk mengerjakan proyek nyata dari UMKM dan komunitas, lalu memajang hasilnya sebagai studi kasus di portofolio publik.','https://sazkaaasaz-cpu.github.io/PROYEKIN/','https://image.thum.io/get/width/1200/crop/675/https://sazkaaasaz-cpu.github.io/PROYEKIN/',4),
('bookita','BOOKITA','Platform booking salon online tanpa jadwal bentrok. Pelanggan memilih jam sendiri dan membayar DP, sementara pemilik memantau booking, pendapatan, dan gaji dari dashboard.','https://bookitaid.netlify.app/','https://image.thum.io/get/width/1200/crop/675/https://bookitaid.netlify.app/',5)
on conflict (slug) do nothing;

-- Daftarkan admin (ganti email, lalu buat user dengan email itu di Authentication > Users):
-- insert into public.admin_emails values ('emailkamu@gmail.com');
