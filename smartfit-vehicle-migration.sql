begin;

alter table public.smartfit_insurers
  drop constraint smartfit_insurers_vehicle_id_check,
  add constraint smartfit_insurers_vehicle_id_check
    check (vehicle_id in ('modely1', 'modely2', 'cyber', 'casper', 'model-y', 'model-yl'));

insert into public.smartfit_insurers (vehicle_id, insurer) values
  ('casper', '현대해상'), ('model-y', '현대해상'), ('model-yl', 'DB손해보험')
on conflict (vehicle_id) do nothing;

commit;
