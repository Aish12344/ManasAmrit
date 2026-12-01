-- manasAmrit v2.0 — Supabase PostgreSQL Schema
-- Paste into Supabase Dashboard -> SQL Editor -> New query -> Run

create table if not exists scriptures (
  slug text primary key,
  title_hi text not null,
  title_en text not null,
  category text not null,
  sort_order int not null default 0
);

create table if not exists verses (
  id bigint generated always as identity primary key,
  scripture_slug text not null references scriptures(slug) on delete cascade,
  section_title text not null default '',
  verse_order int not null,
  label text not null default '',
  text text not null,
  meaning_hi text not null default '',
  meaning_en text not null default ''
);

create index if not exists idx_verses_slug_order
  on verses (scripture_slug, verse_order);

-- Public read-only access via Row Level Security (RLS)
alter table scriptures enable row level security;
alter table verses enable row level security;

drop policy if exists "Public read scriptures" on scriptures;
create policy "Public read scriptures"
  on scriptures for select using (true);

drop policy if exists "Public read verses" on verses;
create policy "Public read verses"
  on verses for select using (true);
