-- Izin dan batas pemakaian Konsultan AI. Hanya bisa dipanggil oleh Edge Function (service_role).
create table if not exists dasbor.ai_pakai(uid text not null, hari date not null, n int not null default 0, primary key(uid, hari));
alter table dasbor.ai_pakai enable row level security;

create or replace function public.dasbor_ai_izin(tok text, batas int default 30) returns jsonb
language plpgsql security definer set search_path = dasbor, public as $$
declare ses jsonb; u text; pr text; c int;
begin
  if not dasbor.secure() then
    return jsonb_build_object('ok', false, 'pesan', 'Konsultan AI hanya aktif setelah login server diaktifkan.');
  end if;
  select s.data into ses from dasbor.sesi s where s.token = coalesce(tok,'') and s.exp > now();
  if ses is null then return jsonb_build_object('ok', false, 'pesan', 'Sesi berakhir. Silakan masuk lagi.'); end if;
  u := ses ->> 'u'; pr := coalesce(ses ->> 'peran','');
  if pr not in ('Admin','General Manager','Manager Operasional','Head Finance, Accounting & Tax','Staf Finance','Staf Accounting','Staf Tax','Auditor Internal') then
    return jsonb_build_object('ok', false, 'pesan', 'Peran Anda tidak memiliki akses Konsultan AI.');
  end if;
  insert into dasbor.ai_pakai(uid, hari, n) values (u, current_date, 1)
    on conflict (uid, hari) do update set n = dasbor.ai_pakai.n + 1 returning n into c;
  if c > batas then return jsonb_build_object('ok', false, 'pesan', 'Batas '||batas||' pertanyaan per hari sudah tercapai. Coba lagi besok.'); end if;
  return jsonb_build_object('ok', true, 'u', u, 'peran', pr, 'sisa', batas - c);
end $$;
revoke all on function public.dasbor_ai_izin(text,int) from public, anon, authenticated;
grant execute on function public.dasbor_ai_izin(text,int) to service_role;
