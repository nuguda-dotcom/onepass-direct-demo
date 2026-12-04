begin;

create table public.smartfit_insurers (
  vehicle_id text primary key check (vehicle_id in ('modely1', 'modely2', 'cyber')),
  insurer text not null check (insurer = btrim(insurer) and char_length(insurer) between 1 and 60)
);

create table public.smartfit_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.smartfit_insurers enable row level security;
alter table public.smartfit_admins enable row level security;

revoke all on public.smartfit_insurers, public.smartfit_admins from public, anon, authenticated;
grant select on public.smartfit_insurers to anon, authenticated;
grant update (insurer) on public.smartfit_insurers to authenticated;
grant select on public.smartfit_admins to authenticated;

create policy "Anyone can read demo insurers"
  on public.smartfit_insurers for select to anon, authenticated using (true);
create policy "Users can check their own administrator membership"
  on public.smartfit_admins for select to authenticated using (user_id = (select auth.uid()));
create policy "Only administrators can update insurers"
  on public.smartfit_insurers for update to authenticated
  using (exists (select 1 from public.smartfit_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.smartfit_admins where user_id = (select auth.uid())));

insert into public.smartfit_insurers (vehicle_id, insurer) values
  ('modely1', 'DB손해보험'), ('modely2', 'B손해보험'), ('cyber', 'C손해보험');

alter publication supabase_realtime add table public.smartfit_insurers;

commit;
