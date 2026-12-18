-- Cadangan otomatis harian di Supabase (disimpan 30 hari). Ambil salinan pertama setiap hari saat ada penulisan pertama.
create table if not exists dasbor.cadangan(tgl date not null, label text not null, sheet text not null, v jsonb not null, dibuat timestamptz not null default now(), primary key(tgl, label, sheet));
alter table dasbor.cadangan enable row level security;

create or replace function dasbor.snap(lbl text) returns int language plpgsql as $$
declare t date := (now() at time zone 'Asia/Jakarta')::date; n int;
begin
  delete from dasbor.cadangan where tgl = t and label = lbl;
  insert into dasbor.cadangan(tgl, label, sheet, v)
    select t, lbl, m.sheet, coalesce((select jsonb_agg(jsonb_build_array(r.rn, r.v) order by r.rn) from dasbor.rows r where r.sheet = m.sheet), '[]'::jsonb)
    from dasbor.meta m;
  get diagnostics n = row_count;
  delete from dasbor.cadangan where tgl < t - 30;
  return n;
end $$;

create or replace function dasbor.pulihkan(t date, lbl text) returns void language plpgsql as $$
begin
  if not exists(select 1 from dasbor.cadangan where tgl = t and label = lbl) then raise exception 'Cadangan tidak ditemukan.'; end if;
  perform dasbor.snap('sebelum-pulih-' || to_char(now() at time zone 'Asia/Jakarta', 'HH24MI'));
  update dasbor.meta set ver = ver + 1, upd = upd + 1;
  delete from dasbor.rows;
  insert into dasbor.meta(sheet, ver, upd) select c.sheet, 1, 1 from dasbor.cadangan c where c.tgl = t and c.label = lbl on conflict do nothing;
  insert into dasbor.rows(sheet, rn, v) select c.sheet, (e ->> 0)::int, e -> 1 from dasbor.cadangan c, jsonb_array_elements(c.v) e where c.tgl = t and c.label = lbl;
  delete from dasbor.meta where sheet not in (select c.sheet from dasbor.cadangan c where c.tgl = t and c.label = lbl);
  update dasbor.meta m set cols = coalesce((select max(jsonb_array_length(v)) from dasbor.rows r where r.sheet = m.sheet), 0),
    last = coalesce((select max(rn) from dasbor.rows r where r.sheet = m.sheet), 0);
end $$;

create or replace function dasbor.api2(req jsonb) returns jsonb language plpgsql security definer set search_path = dasbor, extensions, pg_catalog as $$
declare tool text := req ->> 'tool'; inp jsonb := coalesce(req -> 'input', '{}'::jsonb); sec boolean; ses jsonb; msg text; hari date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if tool in ('cadangan_daftar', 'cadangan_buat', 'cadangan_pulihkan') then
    sec := dasbor.secure();
    if sec then
      select s.data into ses from dasbor.sesi s where s.token = coalesce(req ->> 'token', '') and s.exp > now();
      if ses is null then return jsonb_build_object('ok', false, 'code', 'login_wajib', 'message', 'Masuk dulu dengan User ID dan sandi.'); end if;
      if ses ->> 'peran' <> 'Admin' then return jsonb_build_object('ok', false, 'message', 'Hanya Admin yang boleh mengelola cadangan.'); end if;
    end if;
    if tool = 'cadangan_daftar' then
      return jsonb_build_object('ok', true, 'payload', jsonb_build_object('list', coalesce((
        select jsonb_agg(x order by x ->> 'tgl' desc, x ->> 'dibuat' desc) from (
          select jsonb_build_object('tgl', tgl, 'label', label, 'sheets', count(*), 'baris', sum(greatest(jsonb_array_length(v) - 1, 0)), 'dibuat', max(dibuat)) x
          from dasbor.cadangan group by tgl, label) q), '[]'::jsonb)));
    end if;
    perform pg_advisory_xact_lock(777001);
    begin
      if tool = 'cadangan_buat' then perform dasbor.snap('manual-' || to_char(now() at time zone 'Asia/Jakarta', 'HH24MI'));
      else perform dasbor.pulihkan((inp ->> 'tgl')::date, inp ->> 'label'); end if;
      return jsonb_build_object('ok', true, 'payload', '{}'::jsonb);
    exception when others then
      get stacked diagnostics msg = message_text;
      return jsonb_build_object('ok', false, 'message', msg);
    end;
  end if;
  if tool in ('batch', 'update_values', 'append_values', 'update_spreadsheet', 'batch_clear_values')
     and exists(select 1 from dasbor.rows)
     and not exists(select 1 from dasbor.cadangan where tgl = hari and label = 'harian') then
    perform pg_advisory_xact_lock(777001);
    perform dasbor.snap('harian');
  end if;
  return dasbor.api(req);
end $$;

create or replace function public.dasbor_api(req jsonb) returns jsonb language sql security definer set search_path = '' as $$
  select dasbor.api2(req) $$;
