begin;

alter table public.departure_history
  drop constraint if exists departure_history_vehicle_check;

alter table public.departure_history
  add constraint departure_history_vehicle_check
  check (vehicle in ('bike', 'rickshaw', 'bus', 'car'));

alter table public.departure_history
  add column if not exists from_lat double precision,
  add column if not exists from_lng double precision,
  add column if not exists to_lat double precision,
  add column if not exists to_lng double precision;

commit;

notify pgrst, 'reload schema';
