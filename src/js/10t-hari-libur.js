/* ---------- Hari libur nasional dan cuti bersama (SKB 3 Menteri) serta libur perusahaan ---------- */
/* j: L = libur nasional, C = cuti bersama. Sumber: SKB 3 Menteri tahun 2026 dan 2027. */
var HARI_LIBUR={
 '2026-01-01':['Tahun Baru 2026 Masehi','L'],'2026-01-16':['Isra Mikraj Nabi Muhammad SAW','L'],'2026-02-16':['Cuti Bersama Tahun Baru Imlek 2577','C'],'2026-02-17':['Tahun Baru Imlek 2577 Kongzili','L'],
 '2026-03-18':['Cuti Bersama Nyepi','C'],'2026-03-19':['Hari Suci Nyepi (Tahun Baru Saka 1948)','L'],'2026-03-20':['Cuti Bersama Idulfitri 1447 H','C'],'2026-03-21':['Idulfitri 1447 H','L'],'2026-03-22':['Idulfitri 1447 H','L'],'2026-03-23':['Cuti Bersama Idulfitri 1447 H','C'],'2026-03-24':['Cuti Bersama Idulfitri 1447 H','C'],
 '2026-04-03':['Wafat Yesus Kristus','L'],'2026-04-05':['Kebangkitan Yesus Kristus (Paskah)','L'],'2026-05-01':['Hari Buruh Internasional','L'],'2026-05-14':['Kenaikan Yesus Kristus','L'],'2026-05-15':['Cuti Bersama Kenaikan Yesus Kristus','C'],
 '2026-05-27':['Iduladha 1447 H','L'],'2026-05-28':['Cuti Bersama Iduladha','C'],'2026-05-31':['Hari Raya Waisak 2570 BE','L'],'2026-06-01':['Hari Lahir Pancasila','L'],'2026-06-16':['1 Muharam Tahun Baru Islam 1448 H','L'],
 '2026-08-17':['Proklamasi Kemerdekaan RI','L'],'2026-08-25':['Maulid Nabi Muhammad SAW','L'],'2026-12-24':['Cuti Bersama Natal','C'],'2026-12-25':['Kelahiran Yesus Kristus (Natal)','L'],
 '2027-01-01':['Tahun Baru 2027 Masehi','L'],'2027-01-05':['Isra Mikraj Nabi Muhammad SAW 1448 H','L'],'2027-02-05':['Cuti Bersama Tahun Baru Imlek 2578','C'],'2027-02-06':['Tahun Baru Imlek 2578 Kongzili','L'],
 '2027-03-08':['Hari Suci Nyepi (Tahun Baru Saka 1949)','L'],'2027-03-09':['Cuti Bersama Idulfitri 1448 H','C'],'2027-03-10':['Idulfitri 1448 H','L'],'2027-03-11':['Idulfitri 1448 H','L'],'2027-03-12':['Cuti Bersama Idulfitri 1448 H','C'],'2027-03-15':['Cuti Bersama Idulfitri 1448 H','C'],
 '2027-03-25':['Cuti Bersama Wafat Yesus Kristus','C'],'2027-03-26':['Wafat Yesus Kristus','L'],'2027-03-28':['Kebangkitan Yesus Kristus (Paskah)','L'],'2027-05-01':['Hari Buruh Internasional','L'],'2027-05-06':['Kenaikan Yesus Kristus','L'],
 '2027-05-17':['Iduladha 1448 H','L'],'2027-05-18':['Cuti Bersama Iduladha','C'],'2027-05-19':['Cuti Bersama Waisak','C'],'2027-05-20':['Hari Raya Waisak 2571 BE','L'],'2027-06-01':['Hari Lahir Pancasila','L'],'2027-06-06':['1 Muharam Tahun Baru Islam 1449 H','L'],
 '2027-08-15':['Maulid Nabi Muhammad SAW','L'],'2027-08-17':['Proklamasi Kemerdekaan RI','L'],'2027-12-24':['Cuti Bersama Natal','C'],'2027-12-25':['Kelahiran Yesus Kristus (Natal)','L'],'2027-12-26':['Isra Mikraj Nabi Muhammad SAW 1449 H','L']
};
function hlCustom(){try{var a=JSON.parse(getSet('liburKustom','')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
/* mengembalikan {n,j} atau null. j: L libur nasional, C cuti bersama, P libur perusahaan */
function holOf(d){
  if(!d)return null;var k=iso(d),c=hlCustom().filter(function(x){return x.t===k})[0];
  if(HARI_LIBUR[k])return{n:HARI_LIBUR[k][0],j:HARI_LIBUR[k][1]};
  return c?{n:c.n,j:'P'}:null;
}
function hlWeekend(d){var w=d.getDay();return w===0||w===6}
function hlWork(d){return!hlWeekend(d)&&!holOf(d)||false}
/* hari kerja berikutnya (libur nasional, akhir pekan, dan libur perusahaan dilewati; cuti bersama tidak dianggap libur kerja wajib) */
function hlNextWork(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());for(var i=0;i<14;i++){var h=holOf(x);if(!hlWeekend(x)&&!(h&&(h.j==='L'||h.j==='P')))return x;x=addDays(x,1)}return x}
function hlOffDay(d){var h=holOf(d);return hlWeekend(d)||!!(h&&(h.j==='L'||h.j==='P'))}
function hlTahunTercakup(y){return y>=2026&&y<=2027}
function hlCustomCard(adm){
  var L=hlCustom().slice().sort(function(a,b){return a.t<b.t?-1:1});
  var rows=L.length?'<ul class="lst">'+L.map(function(x,i){return'<li class="agi"><div><b>'+esc(fd(pdate(x.t)))+'</b> '+esc(x.n)+'</div>'+(adm?'<button type="button" class="btn sm danger" data-act="lib-del" data-t="'+esc(x.t)+'">Hapus</button>':'')+'</li>'}).join('')+'</ul>':'<p class="empty">Belum ada libur perusahaan.</p>';
  var f=adm?'<form class="form-grid" id="libForm" data-form="libForm">'+inp('libTgl','Tanggal','type="date" required')+inp('libNama','Nama libur','required autocomplete="off" placeholder="Mis. Libur ulang tahun perusahaan"')+'<button class="btn primary" type="submit"'+(S.busy?' disabled':'')+'>Tambah libur</button></form><p class="msg'+(S.msg.libForm&&S.msg.libForm.err?' err':'')+'" data-for="libForm" style="margin-top:6px">'+esc(S.msg.libForm?S.msg.libForm.t:'')+'</p>':'';
  return'<section class="card s4"><h2>Libur perusahaan</h2>'+f+rows+'<p class="hint" style="margin-top:8px">Hari libur nasional dan cuti bersama 2026 dan 2027 mengikuti SKB 3 Menteri. Untuk tahun lain, tambahkan sendiri di sini. Cuti bersama bersifat pilihan bagi perusahaan swasta.</p></section>';
}
function onLibur(){
  var t=v('libTgl'),n=v('libNama').trim();if(!t||!n)return fail('libForm','Isi tanggal dan nama libur.');
  var L=hlCustom().filter(function(x){return x.t!==t});L.push({t:t,n:n});
  saveSettings('libForm',{liburKustom:JSON.stringify(L)},'Libur perusahaan ditambahkan.');
}
function libDel(t){saveSettings('',{liburKustom:JSON.stringify(hlCustom().filter(function(x){return x.t!==t}))},'Libur perusahaan dihapus.')}
