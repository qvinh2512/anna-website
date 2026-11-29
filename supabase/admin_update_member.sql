-- Cho phép tài khoản quản trị (role 'anna' hoặc 'admin') duyệt / đổi vai trò thành viên
create or replace function public.admin_update_member(
  p_id uuid, p_approved boolean default null, p_role text default null
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and role in ('anna','admin')) then
    raise exception 'not allowed';
  end if;
  if p_role is not null and p_role not in ('member','admin','anna') then
    raise exception 'invalid role';
  end if;
  update public.profiles
     set is_approved = coalesce(p_approved, is_approved),
         role        = coalesce(p_role, role)
   where id = p_id;
end $$;

revoke all on function public.admin_update_member(uuid, boolean, text) from public, anon;
grant execute on function public.admin_update_member(uuid, boolean, text) to authenticated;
