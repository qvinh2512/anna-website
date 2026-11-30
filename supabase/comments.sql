-- Bình luận bài viết: ai cũng đọc được; chỉ thành viên ĐÃ DUYỆT mới viết được;
-- người viết tự xoá bình luận của mình; quản trị (anna/admin) xoá được mọi bình luận.
create table if not exists public.comments (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.posts(id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text,
  content     text not null check (char_length(content) between 1 and 2000),
  created_at  timestamptz not null default now()
);
-- (Đã chạy 30/11/2026: bảng comments có sẵn từ trước với cột author_id, được đổi tên như sau)
-- alter table public.comments rename column author_id to user_id;
-- alter table public.comments add column if not exists author_name text;
-- drop policy if exists comments_select/comments_insert/comments_delete on public.comments;
create index if not exists comments_post_idx on public.comments(post_id, created_at);

-- Tên người viết lấy từ hồ sơ (không cho tự đặt tên giả)
create or replace function public.comments_set_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  select coalesce(nullif(full_name,''), username, 'Thành viên') into new.author_name
    from public.profiles where id = auth.uid();
  new.created_at := now();
  return new;
end $$;
drop trigger if exists comments_set_author on public.comments;
create trigger comments_set_author before insert on public.comments
  for each row execute function public.comments_set_author();

alter table public.comments enable row level security;

drop policy if exists "comments read"   on public.comments;
drop policy if exists "comments insert" on public.comments;
drop policy if exists "comments delete" on public.comments;

create policy "comments read" on public.comments for select using (true);

create policy "comments insert" on public.comments for insert to authenticated
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_approved));

create policy "comments delete" on public.comments for delete to authenticated
  using (user_id = auth.uid()
         or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('anna','admin')));

grant select on public.comments to anon, authenticated;
grant insert, delete on public.comments to authenticated;
