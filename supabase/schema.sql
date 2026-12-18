-- Dasbor Usaha: penyimpanan di Supabase. Tabel memakai skema "dasbor" (tidak terbuka ke API publik).
-- Satu-satunya pintu masuk: fungsi public.dasbor_api(req jsonb). Isi sheet disimpan per baris (jsonb).
create schema if not exists dasbor;
create extension if not exists pgcrypto with schema extensions;

create table if not exists dasbor.meta(sheet text primary key, ver bigint not null default 0, upd bigint not null default 0, cols int not null default 0, last int not null default 0);
create table if not exists dasbor.rows(sheet text not null, rn int not null, v jsonb not null, primary key(sheet, rn));
create table if not exists dasbor.sesi(token text primary key, data jsonb not null, exp timestamptz not null);
create table if not exists dasbor.gagal(uid text primary key, n int not null, exp timestamptz not null);
create table if not exists dasbor.conf(k text primary key, v text not null);
alter table dasbor.meta enable row level security;
alter table dasbor.rows enable row level security;
alter table dasbor.sesi enable row level security;
alter table dasbor.gagal enable row level security;
alter table dasbor.conf enable row level security;

create or replace function dasbor.colnum(s text) returns int language plpgsql immutable as $$
declare n int := 0; i int;
begin for i in 1..length(s) loop n := n*26 + ascii(substr(s,i,1)) - 64; end loop; return n; end $$;

create or replace function dasbor.a1(ref text, out c1 int, out r1 int, out c2 int, out r2 int) language plpgsql immutable as $$
declare m text[];
begin
  m := regexp_match(upper(btrim(ref)), '^([A-Z]+)([0-9]*)(?::([A-Z]+)([0-9]*))?$');
  if m is null then raise exception 'Rentang tidak valid: %', ref; end if;
  c1 := dasbor.colnum(m[1]); r1 := coalesce(nullif(m[2],'')::int, 1);
  if m[3] is null then c2 := c1; r2 := case when m[2] = '' then null else r1 end;
  else c2 := dasbor.colnum(m[3]); r2 := nullif(m[4],'')::int; end if;
end $$;

create or replace function dasbor.split(a1 text, out nm text, out ref text) language plpgsql immutable as $$
declare i int;
begin
  i := length(a1) - position('!' in reverse(a1)) + 1;
  nm := substr(a1, 1, i-1); ref := substr(a1, i+1);
  if nm like '''%''' then nm := replace(substr(nm, 2, length(nm)-2), '''''', ''''); end if;
end $$;

create or replace function dasbor.sheetname(nm text) returns text language sql stable as $$
  select sheet from dasbor.meta where lower(btrim(sheet)) = lower(btrim(nm)) limit 1 $$;

create or replace function dasbor.cleanrow(r jsonb) returns jsonb language sql immutable as $$
  select coalesce(jsonb_agg(case
    when jsonb_typeof(e) = 'string' and left(e #>> '{}', 1) = '''' then to_jsonb(substr(e #>> '{}', 2))
    when jsonb_typeof(e) = 'null' then '""'::jsonb else e end order by o), '[]'::jsonb)
  from jsonb_array_elements(r) with ordinality t(e, o) $$;

create or replace function dasbor.splice(old jsonb, c1 int, nv jsonb) returns jsonb language plpgsql immutable as $$
declare lo int := coalesce(jsonb_array_length(old), 0); ln int := jsonb_array_length(nv); res jsonb; tot int;
begin
  if c1 = 1 and lo <= ln then return nv; end if;
  tot := greatest(lo, c1 - 1 + ln);
  select jsonb_agg(case when g between c1 and c1 + ln - 1 then nv -> (g - c1) else coalesce(old -> (g - 1), '""'::jsonb) end order by g)
    into res from generate_series(1, tot) g;
  return coalesce(res, '[]'::jsonb);
end $$;

create or replace function dasbor.touch(nm text, isupd boolean, w int) returns void language sql as $$
  update dasbor.meta set ver = ver + 1, upd = upd + case when isupd then 1 else 0 end, cols = greatest(cols, coalesce(w, 0)),
    last = coalesce((select max(rn) from dasbor.rows where sheet = nm), 0) where sheet = nm $$;

create or replace function dasbor.col(s text, h text) returns int language sql stable as $$
  select (o - 1)::int from dasbor.rows r, jsonb_array_elements(r.v) with ordinality t(e, o)
  where r.sheet = s and r.rn = 1 and lower(btrim(e #>> '{}')) = lower(h) limit 1 $$;

create or replace function dasbor.secure() returns boolean language plpgsql stable as $$
declare s text := dasbor.sheetname('Pengguna'); cp int; cu int; cs int; ca int; ok boolean;
begin
  if s is null then return false; end if;
  if (select v from dasbor.conf where k = 'login_wajib') = '0' then return false; end if;
  cp := dasbor.col(s,'Peran'); cu := dasbor.col(s,'User ID'); cs := dasbor.col(s,'Sandi'); ca := dasbor.col(s,'Aktif');
  if cp is null or cu is null or cs is null then return false; end if;
  select exists(select 1 from dasbor.rows where sheet = s and rn > 1 and v ->> cp = 'Admin' and btrim(coalesce(v ->> cu,'')) <> ''
    and coalesce(v ->> cs,'') like 'pbkdf2$%'
    and (ca is null or lower(btrim(coalesce(nullif(v ->> ca,''),'Ya'))) <> 'tidak')) into ok;
  return ok;
end $$;

create or replace function dasbor.pengguna(uid text) returns jsonb language plpgsql stable as $$
declare s text := dasbor.sheetname('Pengguna'); cu int; hdr jsonb; rv jsonb; o jsonb := '{}'::jsonb; i int;
begin
  if s is null or coalesce(btrim(uid),'') = '' then return null; end if;
  cu := dasbor.col(s,'User ID'); if cu is null then return null; end if;
  select v into hdr from dasbor.rows where sheet = s and rn = 1;
  select v into rv from dasbor.rows where sheet = s and rn > 1 and lower(btrim(coalesce(v ->> cu,''))) = lower(btrim(uid)) order by rn limit 1;
  if rv is null then return null; end if;
  for i in 0..jsonb_array_length(hdr)-1 loop o := o || jsonb_build_object(hdr ->> i, coalesce(rv -> i, '""'::jsonb)); end loop;
  return o;
end $$;

create or replace function dasbor.read(nm text, ref text, sec boolean) returns jsonb language plpgsql stable as $$
declare s text := dasbor.sheetname(nm); a record; m record; rmax int; cmax int; w int; res jsonb; p int; i int;
begin
  if s is null then return null; end if;
  a := dasbor.a1(ref);
  select last, cols into m from dasbor.meta where sheet = s;
  rmax := least(coalesce(a.r2, m.last), m.last); cmax := least(a.c2, m.cols);
  if rmax < a.r1 or cmax < a.c1 then return '[]'::jsonb; end if;
  w := cmax - a.c1 + 1;
  select coalesce(jsonb_agg(case when r.v is not null and a.c1 = 1 and jsonb_array_length(r.v) = w then r.v
      else (select jsonb_agg(coalesce(r.v -> (a.c1 + k - 2), '""'::jsonb) order by k) from generate_series(1, w) k) end order by g), '[]'::jsonb)
    into res
  from generate_series(a.r1, rmax) g left join dasbor.rows r on r.sheet = s and r.rn = g;
  while jsonb_array_length(res) > 0 and not exists(select 1 from jsonb_array_elements(res -> (jsonb_array_length(res)-1)) e where e <> '""'::jsonb) loop
    res := res - (jsonb_array_length(res) - 1);
  end loop;
  if sec and lower(btrim(s)) = 'pengguna' then
    p := dasbor.col(s,'Sandi');
    if p is not null then
      p := p - a.c1 + 2;
      if p >= 1 and p <= w then
        for i in 0..jsonb_array_length(res)-1 loop
          if a.r1 + i > 1 and (res -> i -> (p-1)) <> '""'::jsonb then res := jsonb_set(res, array[i::text, (p-1)::text], '"*"'::jsonb); end if;
        end loop;
      end if;
    end if;
  end if;
  return res;
end $$;

create or replace function dasbor.exec(tool text, inp jsonb, ses jsonb, sec boolean) returns void language plpgsql as $$
declare sp record; a record; nm text; rg text; r jsonb; t record; cr jsonb; lst int; w int; ok_t boolean;
begin
  if sec and ses is not null and ses ->> 'peran' <> 'Admin' then
    for rg in select x from (select jsonb_array_elements_text(case when tool = 'batch_clear_values' then coalesce(inp -> 'ranges','[]') else '[]'::jsonb end) x
        union all select inp ->> 'range' where tool <> 'batch_clear_values' and inp ? 'range') q loop
      sp := dasbor.split(rg);
      if lower(btrim(sp.nm)) = 'pengguna' then raise exception 'Hanya Admin yang boleh mengubah data Pengguna.'; end if;
    end loop;
    if inp ? 'range' and lower(btrim((dasbor.split(inp ->> 'range')).nm)) = 'tutupbuku' then
      if tool <> 'append_values' then raise exception 'Hanya Admin yang boleh mengubah riwayat Tutup Buku.'; end if;
      for r in select * from jsonb_array_elements(coalesce(inp -> 'values','[]')) loop
        if lower(btrim(coalesce(r ->> 1,''))) <> 'tutup' then raise exception 'Hanya Admin yang dapat membuka kembali periode yang sudah ditutup.'; end if;
      end loop;
    end if;
  end if;
  if tool in ('update_values','append_values') then
    sp := dasbor.split(inp ->> 'range');
    nm := coalesce(dasbor.sheetname(sp.nm), sp.nm);
    insert into dasbor.meta(sheet) values (nm) on conflict do nothing;
    a := dasbor.a1(sp.ref);
    if jsonb_array_length(coalesce(inp -> 'values','[]')) = 0 then return; end if;
    select coalesce(max(width_),0) into w from (select jsonb_array_length(x) width_ from jsonb_array_elements(inp -> 'values') x) q;
    if tool = 'append_values' then
      select coalesce(max(rn),0) into lst from dasbor.rows where sheet = nm;
      insert into dasbor.rows(sheet, rn, v)
        select nm, lst + o, dasbor.splice(null, a.c1, dasbor.cleanrow(x)) from jsonb_array_elements(inp -> 'values') with ordinality t(x, o);
      perform dasbor.touch(nm, false, w + a.c1 - 1);
    else
      for t in select x, o from jsonb_array_elements(inp -> 'values') with ordinality q(x, o) loop
        cr := dasbor.cleanrow(t.x);
        insert into dasbor.rows(sheet, rn, v) values (nm, a.r1 + t.o::int - 1, dasbor.splice(null, a.c1, cr))
          on conflict (sheet, rn) do update set v = dasbor.splice(dasbor.rows.v, a.c1, cr);
      end loop;
      perform dasbor.touch(nm, true, w + a.c1 - 1);
    end if;
  elsif tool = 'update_spreadsheet' then
    for r in select * from jsonb_array_elements(coalesce(inp -> 'requests','[]')) loop
      if r ? 'addSheet' then
        nm := r -> 'addSheet' -> 'properties' ->> 'title';
        if dasbor.sheetname(nm) is null then insert into dasbor.meta(sheet) values (nm); perform dasbor.touch(nm, false, 0); end if;
      end if;
    end loop;
  elsif tool = 'batch_clear_values' then
    for rg in select jsonb_array_elements_text(coalesce(inp -> 'ranges','[]')) loop
      sp := dasbor.split(rg); nm := dasbor.sheetname(sp.nm);
      if nm is not null then
        a := dasbor.a1(sp.ref);
        update dasbor.rows set v = dasbor.splice(v, a.c1, (select jsonb_agg('""'::jsonb) from generate_series(1, least(a.c2, jsonb_array_length(v)) - a.c1 + 1)))
          where sheet = nm and rn >= a.r1 and (a.r2 is null or rn <= a.r2) and jsonb_array_length(v) >= a.c1;
        delete from dasbor.rows where sheet = nm and rn >= a.r1 and (a.r2 is null or rn <= a.r2)
          and not exists(select 1 from jsonb_array_elements(v) e where e <> '""'::jsonb);
        perform dasbor.touch(nm, true, 0);
      end if;
    end loop;
  else
    raise exception 'Perintah tidak dikenal: %', tool;
  end if;
end $$;

create or replace function dasbor.api(req jsonb) returns jsonb language plpgsql security definer set search_path = dasbor, extensions, pg_catalog as $$
declare tool text := req ->> 'tool'; inp jsonb := coalesce(req -> 'input','{}'::jsonb); tok text := req ->> 'token';
  sec boolean; ses jsonb; u jsonb; p text[]; v_uid text; n int; good boolean := false; newtok text; op jsonb; rg text;
  vals jsonb; fake text; ha text; hb text; d int; i int; msg text; rd jsonb; ver jsonb; upd jsonb; rws jsonb; ttl jsonb;
begin
  if tool = 'auth_salt' then
    u := dasbor.pengguna(inp ->> 'userId');
    p := case when u is null then '{}'::text[] else string_to_array(coalesce(u ->> 'Sandi',''), '$') end;
    if coalesce(array_length(p,1),0) = 4 and p[1] = 'pbkdf2' then
      return jsonb_build_object('ok', true, 'payload', jsonb_build_object('iter', p[2]::int, 'salt', p[3]));
    end if;
    insert into dasbor.conf values ('garam_palsu', gen_random_uuid()::text) on conflict do nothing;
    select c.v into fake from dasbor.conf c where c.k = 'garam_palsu';
    return jsonb_build_object('ok', true, 'payload', jsonb_build_object('iter', 100000,
      'salt', encode(substring(hmac(lower(btrim(coalesce(inp ->> 'userId',''))), fake, 'sha256') from 1 for 16), 'base64')));
  end if;

  if tool = 'auth_login' then
    v_uid := lower(btrim(coalesce(inp ->> 'userId','')));
    delete from dasbor.sesi where exp < now(); delete from dasbor.gagal where exp < now();
    select coalesce((select g.n from dasbor.gagal g where g.uid = v_uid), 0) into n;
    if n >= 5 then return jsonb_build_object('ok', false, 'message', 'Terlalu banyak percobaan. Coba lagi 10 menit lagi.'); end if;
    u := dasbor.pengguna(v_uid);
    p := case when u is null then '{}'::text[] else string_to_array(coalesce(u ->> 'Sandi',''), '$') end;
    if u is not null and coalesce(array_length(p,1),0) = 4 and p[1] = 'pbkdf2'
       and lower(btrim(coalesce(nullif(u ->> 'Aktif',''),'Ya'))) <> 'tidak' then
      good := coalesce(inp ->> 'hash','') = p[4];
    end if;
    if not good then
      insert into dasbor.gagal(uid, n, exp) values (v_uid, 1, now() + interval '10 minutes')
        on conflict (uid) do update set n = dasbor.gagal.n + 1, exp = now() + interval '10 minutes';
      return jsonb_build_object('ok', false, 'message', 'User ID atau sandi salah.');
    end if;
    delete from dasbor.gagal where uid = v_uid;
    newtok := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    ses := jsonb_build_object('u', lower(btrim(u ->> 'User ID')), 'peran', coalesce(u ->> 'Peran',''), 'nama', coalesce(u ->> 'Nama',''));
    insert into dasbor.sesi values (newtok, ses, now() + interval '6 hours');
    return jsonb_build_object('ok', true, 'payload', jsonb_build_object('token', newtok, 'user', ses ->> 'u', 'peran', ses ->> 'peran'));
  end if;

  sec := dasbor.secure();
  if sec and tool <> 'get_version' then
    select s.data into ses from dasbor.sesi s where s.token = coalesce(tok,'') and s.exp > now();
    if ses is null then return jsonb_build_object('ok', false, 'code', 'login_wajib', 'message', 'Masuk dulu dengan User ID dan sandi.'); end if;
  end if;

  select coalesce(jsonb_object_agg(m.sheet, m.ver), '{}'::jsonb), coalesce(jsonb_object_agg(m.sheet, m.upd), '{}'::jsonb),
         coalesce(jsonb_object_agg(m.sheet, m.last), '{}'::jsonb), coalesce(jsonb_agg(m.sheet order by m.sheet), '[]'::jsonb)
    into ver, upd, rws, ttl from dasbor.meta m;

  if tool = 'get_version' then
    return jsonb_build_object('ok', true, 'payload', jsonb_build_object('ver', ver, 'upd', upd, 'rows', rws, 'secure', sec));
  elsif tool = 'get_spreadsheet' then
    return jsonb_build_object('ok', true, 'payload', jsonb_build_object('properties', jsonb_build_object('title', 'Dasbor Usaha (Supabase)'),
      'sheets', (select coalesce(jsonb_agg(jsonb_build_object('properties', jsonb_build_object('title', x))), '[]'::jsonb) from jsonb_array_elements_text(ttl) x)));
  elsif tool = 'get_values' then
    rd := dasbor.read((dasbor.split(inp ->> 'range')).nm, (dasbor.split(inp ->> 'range')).ref, sec);
    return jsonb_build_object('ok', true, 'payload', jsonb_build_object('values', coalesce(rd, '[]'::jsonb)));
  elsif tool = 'get_many' then
    select coalesce(jsonb_agg(dasbor.read((dasbor.split(r)).nm, (dasbor.split(r)).ref, sec) order by o), '[]'::jsonb) into vals
      from jsonb_array_elements_text(coalesce(inp -> 'ranges','[]'::jsonb)) with ordinality t(r, o);
    return jsonb_build_object('ok', true, 'payload', jsonb_build_object('title', 'Dasbor Usaha (Supabase)', 'titles', ttl, 'values', vals));
  end if;

  perform pg_advisory_xact_lock(777001);
  begin
    if tool = 'batch' then
      for op in select * from jsonb_array_elements(coalesce(inp -> 'ops','[]'::jsonb)) loop
        perform dasbor.exec(op ->> 'tool', coalesce(op -> 'input','{}'::jsonb), ses, sec);
      end loop;
      select coalesce(jsonb_object_agg(m.sheet, m.ver), '{}'::jsonb), coalesce(jsonb_object_agg(m.sheet, m.upd), '{}'::jsonb)
        into ver, upd from dasbor.meta m;
      rd := null;
      if jsonb_array_length(coalesce(inp -> 'reads','[]'::jsonb)) > 0 then
        select coalesce(jsonb_agg(dasbor.read((dasbor.split(r)).nm, (dasbor.split(r)).ref, sec) order by o), '[]'::jsonb) into vals
          from jsonb_array_elements_text(inp -> 'reads') with ordinality t(r, o);
        select coalesce(jsonb_agg(m.sheet order by m.sheet), '[]'::jsonb) into ttl from dasbor.meta m;
        rd := jsonb_build_object('title', 'Dasbor Usaha (Supabase)', 'titles', ttl, 'values', vals);
      end if;
      return jsonb_build_object('ok', true, 'payload', jsonb_build_object('ver', ver, 'upd', upd, 'read', rd));
    else
      perform dasbor.exec(tool, inp, ses, sec);
      return jsonb_build_object('ok', true, 'payload', '{}'::jsonb);
    end if;
  exception when others then
    get stacked diagnostics msg = message_text;
    return jsonb_build_object('ok', false, 'message', msg || ' (tidak ada perubahan yang tersimpan)');
  end;
end $$;

create or replace function public.dasbor_api(req jsonb) returns jsonb language sql security definer set search_path = '' as $$
  select dasbor.api(req) $$;
revoke all on function public.dasbor_api(jsonb) from public;
grant execute on function public.dasbor_api(jsonb) to anon, authenticated;
