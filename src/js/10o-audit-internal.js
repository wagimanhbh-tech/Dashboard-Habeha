/* ---------- Divisi Audit Internal: program audit, pengujian sampel, review akses, laporan audit ---------- */
var AP_ST=['Direncanakan','Berjalan','Selesai','Ditunda'],AP_OP=['Memadai','Memadai dengan Catatan','Perlu Perbaikan'];
var AUD_RPTS=[['audlap','Laporan Hasil Audit Internal'],['audprog','Program dan Realisasi Audit'],['audkontrol','Hasil Uji Kontrol dan Rekonsiliasi'],['audtemuanrpt','Register Temuan Audit'],['audtl','Pemantauan Tindak Lanjut'],['audrisiko','Matriks Risiko per Area'],['audakses','Review Akses dan Pemisahan Tugas'],['audjejak','Ringkasan Jejak Aktivitas'],['audsampel','Kertas Kerja Pengujian Sampel']];
function aoS(x){return x==null?'':String(x)}
function aoNx(){var o=nxS();return o.aud||(o.aud={pop:'Faktur penjualan',met:'Acak',n:25,seed:1})}
function apMissing(){return!S.demo&&!S.idx.AuditProgram}
function apRows(){return(S.data.auditprogram||[]).slice().sort(function(a,b){return aoS(b.no)<aoS(a.no)?-1:1})}
function aoOpen(x){return x.status==='Terbuka'||x.status==='Dalam Tindak Lanjut'}
function aoLate(x){return aoOpen(x)&&x.tenggat&&x.tenggat<TODAY}
/* temuan yang jatuh dalam periode dan area sebuah program */
function apFind(p){
  return(S.data.audit||[]).filter(function(x){
    if(p.area&&p.area!=='Semua area'&&x.area!==p.area)return false;
    if(p.mulai&&x.tgl<p.mulai)return false;
    if(p.selesai&&x.tgl>=addDays(p.selesai,1))return false;
    return true;
  });
}
/* ringkasan kontrol: skor dan tingkat pengendalian */
function aoSum(D){
  var T=audTests(),I=integritas(D||S.data,TODAY),exc=T.filter(function(t){return t.n>0}),okI=I.filter(function(c){return c.ok}).length,tot=T.length+I.length,okAll=okI+T.length-exc.length;
  var R=S.data.audit||[],open=R.filter(aoOpen),hi=open.filter(function(x){return x.risiko==='Tinggi'}).length,late=open.filter(aoLate).length;
  var skor=tot?Math.round(okAll/tot*100):100,hiExc=exc.filter(function(t){return t.risk==='Tinggi'}).length;
  var lvl=(skor<70||hi>0&&late>0||hiExc>=3)?'Perlu Perbaikan':(skor<90||open.length>0||exc.length>0)?'Memadai dengan Catatan':'Memadai';
  return{T:T,I:I,exc:exc,okI:okI,tot:tot,okAll:okAll,skor:skor,open:open,hi:hi,late:late,lvl:lvl,R:R,hiExc:hiExc};
}
/* ---------- Program audit ---------- */
function viewAudProgram(){
  var P=apRows(),pre=aoNx().prog||{},A=P.filter(function(p){return p.status==='Berjalan'}).length,sel0=P.filter(function(p){return p.status==='Selesai'}).length;
  var late=P.filter(function(p){return(p.status==='Direncanakan'||p.status==='Berjalan')&&p.selesai&&p.selesai<TODAY}).length;
  var ban=apMissing()?'<section class="card s12"><h2>Sheet AuditProgram belum ada</h2><p class="hint">Program audit disimpan di sheet <b>AuditProgram</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="AuditProgram"'+(S.busy?' disabled':'')+'>Buat sheet AuditProgram</button></div></section>':'';
  var kp='<div class="s12"><div class="kpis">'+kpi('Program audit',nf.format(P.length),'<span>Seluruh rencana</span>')+kpi('Sedang berjalan',nf.format(A),'<span>Status Berjalan</span>')+kpi('Selesai',nf.format(sel0),'<span>Sudah ada kesimpulan</span>')+kpi('Lewat jadwal',nf.format(late),'<span>Belum selesai padahal melewati tanggal akhir</span>',late>0)+'</div></div>';
  var f=formCard('apForm2','Rencanakan program audit',
    inp('apJudul','Judul program','required autocomplete="off" placeholder="Mis. Audit persediaan semester I"','wide')+
    sel('apArea','Area',['Semua area'].concat(AUD_AREA).map(function(a){return'<option>'+a+'</option>'}).join(''))+inp('apAuditor','Auditor','autocomplete="off" value="'+esc(agMe()||'')+'"')+
    inp('apMulai','Mulai','type="date" value="'+iso(TODAY)+'"')+inp('apSelesai','Selesai','type="date" value="'+iso(addDays(TODAY,14))+'"')+
    inp('apTujuan','Tujuan dan ruang lingkup','autocomplete="off" placeholder="Apa yang diperiksa dan metodenya"','wide'),'Simpan program','Temuan yang dicatat pada area dan periode program ini otomatis dihitung ke program.','s6');
  var upd=formCard('apUpd','Perbarui status program',
    sel('apNo','Program','<option value="">- pilih -</option>'+P.map(function(p){return'<option value="'+esc(p.no)+'">'+esc(p.no+' - '+String(p.judul).slice(0,50))+'</option>'}).join(''),'wide')+
    sel('apSt','Status',AP_ST.map(function(a){return'<option>'+a+'</option>'}).join(''))+sel('apOp','Tingkat pengendalian (untuk Selesai)',AP_OP.map(function(a){return'<option>'+a+'</option>'}).join(''))+
    inp('apKes','Kesimpulan','autocomplete="off" placeholder="Ringkasan hasil audit program ini"','wide'),'Perbarui','Status Selesai wajib punya kesimpulan dan mengisi tanggal laporan hari ini.','s6');
  var cols=[{k:'no',l:'No',v:function(x){return x.no},nw:1},{k:'j',l:'Program',v:function(x){return x.judul},f:function(x){return'<b>'+esc(x.judul)+'</b>'+(x.tujuan?'<br><span class="dim">'+esc(x.tujuan)+'</span>':'')}},{k:'a',l:'Area',v:function(x){return x.area}},
    {k:'p',l:'Periode',v:function(x){return x.mulai},f:function(x){return esc(fd(x.mulai)+' s.d. '+fd(x.selesai))},nw:1},{k:'au',l:'Auditor',v:function(x){return x.auditor}},
    {k:'t',l:'Temuan',v:function(x){return apFind(x).length},f:function(x){var L=apFind(x),o=L.filter(aoOpen).length;return L.length+(o?' <span class="dim">('+o+' terbuka)</span>':'')},nw:1},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status,x.status==='Selesai'?'ok':x.status==='Berjalan'?'acc':x.status==='Ditunda'?'warn':'')},nw:1},
    {k:'o',l:'Pengendalian',v:function(x){return x.opini},f:function(x){return x.opini?chip(x.opini,x.opini==='Memadai'?'ok':x.opini==='Perlu Perbaikan'?'crit':'warn')+(x.kesimpulan?'<br><span class="dim">'+esc(x.kesimpulan)+'</span>':''):'-'}}];
  return'<div class="grid">'+ban+kp+f+upd+'<section class="card s12"><h2>Daftar program audit</h2>'+table('audprogram',cols,P,{nosort:true,empty:'Belum ada program audit. Rencanakan program pertama di atas.'})+'</section></div>';
}
function onAudProg(){
  if(apMissing())return fail('apForm2','Sheet AuditProgram belum ada. Tekan "Buat sheet AuditProgram" di atas.');
  var j=v('apJudul').trim();if(!j)return fail('apForm2','Isi judul program.');
  var m=pdate(v('apMulai')),s=pdate(v('apSelesai'));if(!m||!s)return fail('apForm2','Isi tanggal mulai dan selesai.');if(s<m)return fail('apForm2','Tanggal selesai harus sesudah tanggal mulai.');
  var no=nextNo(S.data.auditprogram,'no','PA-',4);
  commit('apForm2',{appends:[['AuditProgram',[{no:no,judul:j,area:v('apArea'),mulai:m,selesai:s,auditor:v('apAuditor').trim(),tujuan:v('apTujuan').trim(),status:'Direncanakan',opini:'',kesimpulan:'',tglLapor:null,dibuat:agMe()}]]],ok:'Program '+no+' direncanakan.'});
}
function onAudProgUpd(){
  if(apMissing())return fail('apUpd','Sheet AuditProgram belum ada.');
  var o=(S.data.auditprogram||[]).find(function(x){return x.no===v('apNo')});if(!o)return fail('apUpd','Pilih program dulu.');
  var st=v('apSt'),kes=v('apKes').trim();
  if(st==='Selesai'&&!kes)return fail('apUpd','Isi kesimpulan sebelum menyelesaikan program.');
  var ups=[{sheet:'AuditProgram',obj:o,field:'status',value:st},{sheet:'AuditProgram',obj:o,field:'tglLapor',value:st==='Selesai'?TODAY:null}];
  if(st==='Selesai')ups.push({sheet:'AuditProgram',obj:o,field:'opini',value:v('apOp')});
  if(kes)ups.push({sheet:'AuditProgram',obj:o,field:'kesimpulan',value:kes});
  commit('apUpd',{updates:ups,ok:'Program '+o.no+' diperbarui ke '+st+'.'});
}
/* ---------- Pengujian sampel ---------- */
var AUD_POP=['Faktur penjualan','Faktur pembelian','Transaksi kas','Jurnal','Mutasi stok'],AUD_MET=['Acak','Nilai terbesar','Sistematis'];
function audPop(pop,o){
  var D=S.data,L=[],m={};
  if(pop==='Faktur penjualan'){(D.penjualan||[]).forEach(function(x){if(!x.faktur||!inRng(x.tgl,o.from,o.to))return;var e=m[x.faktur]||(m[x.faktur]={ref:x.faktur,tgl:x.tgl,pihak:x.pelanggan||'-',ket:x.status||'',nilai:0});e.nilai+=x.total||0});L=Object.keys(m).map(function(k){return m[k]})}
  else if(pop==='Faktur pembelian')L=(D.pembelian||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)}).map(function(x){return{ref:x.faktur||'-',tgl:x.tgl,pihak:x.pemasok||'-',ket:x.ket||'',nilai:(x.dpp||0)+(x.ppn||0)}});
  else if(pop==='Transaksi kas')L=(D.kas||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)}).map(function(x,i){return{ref:x.jenis+' #'+(i+1),tgl:x.tgl,pihak:x.akun||'-',ket:x.ket||'',nilai:Math.abs(x.jumlah||0)}});
  else if(pop==='Jurnal'){(D.jurnal||[]).forEach(function(x){if(!x.no||!inRng(x.tgl,o.from,o.to))return;var e=m[x.no]||(m[x.no]={ref:x.no,tgl:x.tgl,pihak:'-',ket:x.ket||'',nilai:0});e.nilai+=x.debit||0});L=Object.keys(m).map(function(k){return m[k]})}
  else L=(D.mutasi||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)}).map(function(x){var s=stokOf(x.kode);return{ref:x.no||'-',tgl:x.tgl,pihak:x.kode+' ('+x.jenis+')',ket:x.ket||'',nilai:Math.abs((x.qty||0)*(s?s.hpp:0))}});
  return L;
}
function audSampel(o){
  var C=aoNx(),pop=audPop(C.pop,o),n=Math.max(1,Math.min(+C.n||25,500)),sd=Math.max(1,Math.round(+C.seed||1)),pick=[];
  if(!pop.length)return{pop:pop,pick:pick,n:n,seed:sd};
  n=Math.min(n,pop.length);
  if(C.met==='Nilai terbesar')pick=pop.slice().sort(function(a,b){return b.nilai-a.nilai}).slice(0,n);
  else if(C.met==='Sistematis'){var k=Math.max(1,Math.floor(pop.length/n)),s0=Math.floor(mulberry32(sd)()*k),srt=pop.slice().sort(function(a,b){return(a.tgl-b.tgl)||(aoS(a.ref)<aoS(b.ref)?-1:1)});for(var i=s0;i<srt.length&&pick.length<n;i+=k)pick.push(srt[i])}
  else{var r=mulberry32(sd),idx=pop.map(function(_,i){return i});for(var j=idx.length-1;j>0;j--){var q=Math.floor(r()*(j+1)),t=idx[j];idx[j]=idx[q];idx[q]=t}pick=idx.slice(0,n).map(function(i){return pop[i]})}
  pick.sort(function(a,b){return(a.tgl-b.tgl)||(aoS(a.ref)<aoS(b.ref)?-1:1)});
  return{pop:pop,pick:pick,n:n,seed:sd};
}
function viewAudSampel(){
  var C=aoNx(),o=repOpts('audsampel'),R=audSampel(o),tp=sumArr(R.pop,function(x){return x.nilai}),ts=sumArr(R.pick,function(x){return x.nilai});
  var f=formCard('audSmpForm','Atur sampel audit',
    sel('audSmpPop','Populasi',AUD_POP.map(function(a){return'<option'+(C.pop===a?' selected':'')+'>'+a+'</option>'}).join(''))+sel('audSmpMet','Metode',AUD_MET.map(function(a){return'<option'+(C.met===a?' selected':'')+'>'+a+'</option>'}).join(''))+
    inp('audSmpN','Jumlah sampel','type="number" min="1" max="500" value="'+(+C.n||25)+'"')+inp('audSmpSeed','Benih acak','type="number" min="1" value="'+(+C.seed||1)+'"'),'Ambil sampel','Periode mengikuti pemilih periode di atas. Benih yang sama menghasilkan sampel yang sama, sehingga hasilnya bisa diulang dan dipertanggungjawabkan.','s4');
  var kp='<div class="s8"><div class="kpis">'+kpi('Populasi',nf.format(R.pop.length),'<span>'+rpShort(tp)+'</span>')+kpi('Sampel',nf.format(R.pick.length),'<span>'+rpShort(ts)+'</span>')+kpi('Cakupan nilai',tp?Math.round(ts/tp*100)+'%':'-','<span>Nilai sampel dari populasi</span>')+'</div><p class="hint" style="margin-top:10px">Acak: pemilihan acak sederhana. Nilai terbesar: butir bernilai tertinggi (penilaian auditor). Sistematis: tiap butir ke-k sejak titik awal acak.</p></div>';
  var cols=[{k:'n',l:'No',ns:1,v:function(x){return 0},f:function(x){return String(R.pick.indexOf(x)+1)},nw:1},{k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'r',l:'Referensi',v:function(x){return x.ref}},{k:'p',l:'Pihak',v:function(x){return x.pihak}},{k:'k',l:'Keterangan',v:function(x){return x.ket}},{k:'v',l:'Nilai',v:function(x){return x.nilai},f:function(x){return rp(x.nilai)},num:1},{k:'c',l:'Diperiksa',ns:1,v:function(x){return''},f:function(){return'<span class="dim">[ ]</span>'}}];
  return'<div class="grid">'+f+kp+'<section class="card s12"><div class="cardhead"><h2>Daftar sampel</h2><span class="note">'+esc(C.pop+' · '+C.met+' · benih '+R.seed)+'</span></div>'+dlBtns('audsampel')+table('audsampel',cols,R.pick,{nosort:true,empty:'Populasi kosong pada periode ini.'})+'</section></div>';
}
function onAudSampel(){var C=aoNx();C.pop=v('audSmpPop');C.met=v('audSmpMet');C.n=Math.max(1,Math.min(500,Math.round(+v('audSmpN')||25)));C.seed=Math.max(1,Math.round(+v('audSmpSeed')||1));renderView()}
/* ---------- Review akses dan pemisahan tugas ---------- */
var SOD_CLS={'Penjualan':['umum','fulfillment','marketplace'],'Kas dan jurnal':['finance','accounting'],'Pembelian':['purchasing'],'Gudang':['warehouse']};
var SOD_PAIR=[['Penjualan','Kas dan jurnal','Mencatat penjualan sekaligus mengelola kas atau jurnal'],['Pembelian','Kas dan jurnal','Membuat pembelian atau PO sekaligus mengelola kas atau jurnal'],['Gudang','Pembelian','Menerima barang sekaligus memesan barang'],['Gudang','Kas dan jurnal','Mengelola stok sekaligus mengelola kas atau jurnal']];
function audLogStat(){
  var m={};(S.data.log||[]).forEach(function(x){
    var k=x.user||x.nama||'-',e=m[k]||(m[k]={n:0,hapus:0,login:0,malam:0,last:''});e.n++;
    if(/^Hapus|^Reset/.test(x.aksi||''))e.hapus++;if(/^Login/.test(x.aksi||''))e.login++;
    var h=/(\d{2}):\d{2}:\d{2}\s*$/.exec(aoS(x.waktu));if(h&&(+h[1]<6||+h[1]>=21))e.malam++;
    e.last=aoS(x.waktu);
  });return m;
}
function audAkses(){
  var U=S.data.pengguna||[],L=audLogStat(),adm=U.filter(function(u){return u.aktif==='Ya'&&isAdm(u.peran)}).length;
  var rows=U.map(function(u){
    var A=accessOf(u),editor=!(A.ro&&!(A.edits&&A.edits.length)),conf=[],fl=[];
    if(editor&&!A.admin&&u.peran!=='Auditor Internal')SOD_PAIR.forEach(function(p){var a=SOD_CLS[p[0]].some(function(g){return A.groups.indexOf(g)>=0}),b=SOD_CLS[p[1]].some(function(g){return A.groups.indexOf(g)>=0});if(a&&b)conf.push(p[2])});
    var lg=L[u.userId]||L[u.nama]||{n:0,hapus:0,login:0,malam:0,last:''};
    if(!u.userId)fl.push('Tanpa User ID');
    if(u.aktif!=='Ya'&&lg.n>0)fl.push('Nonaktif tetapi ada aktivitas di log');
    if(u.aktif==='Ya'&&!A.admin&&lg.n===0&&(S.data.log||[]).length>0)fl.push('Aktif tanpa aktivitas tercatat');
    if(lg.hapus>=5)fl.push(lg.hapus+' penghapusan');
    if(lg.malam>=5)fl.push(lg.malam+' aktivitas di luar jam 06.00-21.00');
    return{nama:u.nama,userId:u.userId||'',peran:u.peran||'',mode:u.mode||'',aktif:u.aktif==='Ya',admin:A.admin,full:A.full,nGrup:A.groups.length,conf:conf,flags:fl,log:lg};
  });
  return{rows:rows,adm:adm,nConf:rows.filter(function(r){return r.conf.length}).length,nFlag:rows.filter(function(r){return r.flags.length}).length};
}
function viewAudAkses(){
  var D=audAkses(),kp='<div class="s12"><div class="kpis">'+kpi('Pengguna',nf.format(D.rows.length),'<span>'+D.rows.filter(function(r){return r.aktif}).length+' aktif</span>')+kpi('Admin aktif',nf.format(D.adm),'<span>Idealnya 1 sampai 2 orang</span>',D.adm>2)+kpi('Konflik pemisahan tugas',nf.format(D.nConf),'<span>Pengguna dengan akses edit lintas fungsi</span>',D.nConf>0)+kpi('Pengguna perlu perhatian',nf.format(D.nFlag),'<span>Dari catatan log dan data pengguna</span>',D.nFlag>0)+'</div></div>';
  var cols=[{k:'n',l:'Pengguna',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b>'+(x.userId?'<br><span class="dim">'+esc(x.userId)+'</span>':'')}},{k:'p',l:'Jabatan',v:function(x){return x.peran}},{k:'m',l:'Mode',v:function(x){return x.mode},f:function(x){return chip(x.mode||'-',x.mode==='Lihat'?'':'acc')},nw:1},{k:'a',l:'Status',v:function(x){return x.aktif?1:0},f:function(x){return chip(x.aktif?'Aktif':'Nonaktif',x.aktif?'ok':'warn')},nw:1},{k:'g',l:'Grup menu',v:function(x){return x.nGrup},nw:1},
    {k:'c',l:'Konflik pemisahan tugas',v:function(x){return x.conf.length},f:function(x){return x.conf.length?x.conf.map(function(c){return'<span class="dim">'+esc(c)+'</span>'}).join('<br>'):chip('Tidak ada','ok')}},{k:'f',l:'Catatan',v:function(x){return x.flags.length},f:function(x){return x.flags.length?esc(x.flags.join('; ')):'-'}},{k:'l',l:'Aktivitas log',v:function(x){return x.log.n},f:function(x){return nf.format(x.log.n)+(x.log.last?'<br><span class="dim">'+esc(x.log.last)+'</span>':'')},nw:1}];
  return'<div class="grid">'+kp+'<section class="card s12"><div class="cardhead"><h2>Review akses pengguna</h2><span class="note">Untuk pengguna Admin dan pengguna mode Lihat, konflik tidak dihitung.</span></div>'+dlBtns('audakses')+table('audakses',cols,D.rows,{nosort:true,empty:'Belum ada pengguna terdaftar.'})+'<p class="hint" style="margin-top:10px">Konflik dihitung dari grup menu yang bisa diedit satu orang: penjualan, kas dan jurnal, pembelian, serta gudang. Pemisahan tugas mencegah satu orang menjalankan transaksi dari awal sampai akhir sendirian. Bila konflik tidak bisa dihindari karena tim kecil, pastikan ada pengawasan lewat jejak aktivitas dan persetujuan.</p></section></div>';
}
/* ---------- Laporan Audit (tab) ---------- */
function viewAudLaporan(){
  var k=aoNx().rpt||'audlap',ok=AUD_RPTS.some(function(r){return r[0]===k});if(!ok)k='audlap';
  var rep=buildReport(k,S.data,repOpts(k));
  var chips='<div class="rpt-chips">'+AUD_RPTS.map(function(r){return'<button type="button" class="btn sm'+(r[0]===k?' primary':'')+'" data-act="aud-rpt" data-k="'+r[0]+'">'+esc(r[1])+'</button>'}).join(' ')+'</div>';
  return'<div class="grid"><section class="card s12"><div class="cardhead"><h2>Laporan audit</h2><span class="note">'+periodName()+'</span></div><p class="hint">Pilih laporan, atur periode di atas, lalu unduh sebagai PDF atau CSV. Semua laporan juga ada di menu Laporan, kelompok Audit.</p>'+chips+dlBtns(k)+'</section><section class="card s12">'+reportHtml(rep)+'</section></div>';
}
/* ---------- Laporan (kerangka laporan) ---------- */
function aoP(rep){rep.divisi='Audit'}
function rAudLap(D,o){
  var rep=R('audlap','Laporan Hasil Audit Internal',perLabel(o));aoP(rep);var X=aoSum(D);
  var Rp=(S.data.audit||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)});
  rep.sections.push(SEC('1. Ringkasan eksekutif',['Indikator','Hasil'],['l','r'],[4,3],[
    {c:['Skor kontrol',X.skor+'%']},{c:['Uji pengecualian dijalankan',String(X.T.length)]},{c:['Uji pengecualian dengan temuan',String(X.exc.length)]},{c:['Uji rekonsiliasi lulus',X.okI+' dari '+X.I.length]},
    {c:['Temuan tercatat pada periode',String(Rp.length)]},{c:['Temuan terbuka (seluruh periode)',String(X.open.length)]},{c:['Temuan berisiko tinggi yang terbuka',String(X.hi)]},{c:['Tindak lanjut lewat tenggat',String(X.late)]},
    {c:['Tingkat pengendalian',X.lvl],b:1,rule:1,fill:1}]));
  var P=apRows().filter(function(p){return(!o.to||!p.mulai||p.mulai<o.to)&&(!o.from||!p.selesai||p.selesai>=o.from)});
  rep.sections.push(SEC('2. Ruang lingkup dan program audit',['No','Program','Area','Periode','Auditor','Status','Pengendalian'],['l','l','l','l','l','l','l'],[1,3.2,1.6,2.6,1.6,1.4,1.8],
    P.length?P.map(function(p){return{c:[p.no,p.judul,p.area,fd(p.mulai)+' s.d. '+fd(p.selesai),p.auditor||'-',p.status,p.opini||'-']}}):[{c:['-','Tidak ada program audit terjadwal pada periode ini.','','','','','']}]));
  rep.sections.push(SEC('3. Hasil uji pengecualian',['Risiko','Area','Uji','Jumlah','Contoh'],['l','l','l','r','l'],[1,1.6,3.4,.8,3.6],
    X.T.slice().sort(function(a,b){return AUD_RISK.indexOf(a.risk)-AUD_RISK.indexOf(b.risk)}).map(function(t){return{c:[t.risk,t.area,t.judul,String(t.n),t.n?t.ex.join('; '):'Lulus']}})));
  rep.sections.push(SEC('4. Rekonsiliasi buku besar dengan sub-ledger',['Uji','Status','Hasil'],['l','l','l'],[3.4,1.2,4.6],X.I.map(function(c){return{c:[c.judul,c.ok?'Lulus':c.level==='warn'?'Perhatian':'Gagal',aoS(c.detail)]}})));
  rep.sections.push(SEC('5. Temuan audit pada periode',['No','Tanggal','Area','Risiko','Temuan','Rekomendasi','PIC','Tenggat','Status'],['l','l','l','l','l','l','l','l','l'],[.9,1.3,1.4,.9,3,2.6,1.2,1.3,1.4],
    Rp.length?Rp.sort(function(a,b){return AUD_RISK.indexOf(a.risiko)-AUD_RISK.indexOf(b.risiko)}).map(function(x){return{c:[x.no,fd(x.tgl),x.area,x.risiko,x.temuan,x.rekom||'-',x.pic||'-',x.tenggat?fd(x.tenggat):'-',x.status]}}):[{c:['-','','','','Tidak ada temuan baru pada periode ini.','','','','']}]));
  var st=AUD_ST.map(function(s){var L=X.R.filter(function(x){return x.status===s});return{c:[s,String(L.filter(function(x){return x.risiko==='Tinggi'}).length),String(L.filter(function(x){return x.risiko==='Sedang'}).length),String(L.filter(function(x){return x.risiko==='Rendah'}).length),String(L.length)]}});
  st.push({c:['Total',String(X.R.filter(function(x){return x.risiko==='Tinggi'}).length),String(X.R.filter(function(x){return x.risiko==='Sedang'}).length),String(X.R.filter(function(x){return x.risiko==='Rendah'}).length),String(X.R.length)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('6. Status tindak lanjut (seluruh temuan)',['Status','Tinggi','Sedang','Rendah','Total'],['l','r','r','r','r'],[3,1,1,1,1],st));
  var pri=X.exc.filter(function(t){return t.risk==='Tinggi'}),rec=[];
  pri.forEach(function(t){rec.push({c:[t.judul,String(t.n),t.desc]})});
  X.R.filter(function(x){return aoOpen(x)&&x.risiko==='Tinggi'&&x.rekom}).forEach(function(x){rec.push({c:[x.temuan,'1',x.rekom]})});
  rep.sections.push(SEC('7. Kesimpulan dan rekomendasi prioritas',['Hal','Jumlah','Rekomendasi'],['l','r','l'],[4,.8,5],rec.length?rec:[{c:['Tidak ada hal berisiko tinggi yang terbuka.','0','Pertahankan kontrol yang ada.']}]));
  rep.notes.push('Tingkat pengendalian dihitung otomatis: Memadai bila semua uji lulus dan tidak ada temuan terbuka; Perlu Perbaikan bila skor di bawah 70%, atau ada temuan tinggi terbuka yang lewat tenggat, atau tiga uji berisiko tinggi atau lebih menemukan pengecualian. Auditor dapat menyesuaikan kesimpulan di program audit.');
  rep.notes.push('Uji pengecualian dan rekonsiliasi dijalankan atas data saat ini; hasilnya tidak terbatas pada periode laporan.');
  return rep;
}
function rAudProg(D,o){
  var rep=R('audprog','Program dan Realisasi Audit',perLabel(o));aoP(rep);var P=apRows();
  var st=AP_ST.map(function(s){return{c:[s,String(P.filter(function(p){return p.status===s}).length)]}});st.push({c:['Total',String(P.length)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Ringkasan',['Status','Jumlah'],['l','r'],[4,1],st));
  rep.sections.push(SEC('Daftar program',['No','Program','Area','Auditor','Mulai','Selesai','Temuan','Terbuka','Status','Tgl lapor','Pengendalian'],['l','l','l','l','l','l','r','r','l','l','l'],[.9,3,1.4,1.4,1.3,1.3,.8,.8,1.3,1.3,1.8],
    P.length?P.map(function(p){var L=apFind(p);return{c:[p.no,p.judul,p.area,p.auditor||'-',fd(p.mulai),fd(p.selesai),String(L.length),String(L.filter(aoOpen).length),p.status,p.tglLapor?fd(p.tglLapor):'-',p.opini||'-']}}):[{c:['-','Belum ada program audit.','','','','','','','','','']}]));
  rep.notes.push('Temuan dihitung dari register temuan: tanggal temuan di dalam periode program dan areanya sama (atau program berlaku untuk semua area).');return rep;
}
function rAudKontrol(D,o){
  var rep=R('audkontrol','Hasil Uji Kontrol dan Rekonsiliasi',asOfLabel(o));aoP(rep);var X=aoSum(D);
  rep.sections.push(SEC('Uji pengecualian',['Area','Uji','Risiko','Jumlah','Status','Contoh'],['l','l','l','r','l','l'],[1.6,3.4,1,.8,1.2,3.4],X.T.map(function(t){return{c:[t.area,t.judul,t.risk,String(t.n),t.n?'Ada pengecualian':'Lulus',t.ex.join('; ')]}})));
  rep.sections.push(SEC('Rekonsiliasi buku besar dengan sub-ledger',['Uji','Status','Hasil'],['l','l','l'],[3.4,1.2,4.6],X.I.map(function(c){return{c:[c.judul,c.ok?'Lulus':c.level==='warn'?'Perhatian':'Gagal',aoS(c.detail)]}})));
  rep.sections.push(SEC('Skor',['Indikator','Hasil'],['l','r'],[4,2],[{c:['Uji lulus',X.okAll+' dari '+X.tot]},{c:['Skor kontrol',X.skor+'%'],b:1,rule:1,fill:1}]));
  rep.notes.push('Uji dijalankan atas seluruh data yang dimuat. Contoh menampilkan sampai empat butir pertama.');return rep;
}
function rAudTemuan(D,o){
  var rep=R('audtemuanrpt','Register Temuan Audit',perLabel(o));aoP(rep);
  var L=(S.data.audit||[]).filter(function(x){return inRng(x.tgl,o.from,o.to)}).sort(function(a,b){return(a.tgl-b.tgl)||(aoS(a.no)<aoS(b.no)?-1:1)});
  rep.sections.push(SEC('Register',['No','Tanggal','Area','Risiko','Temuan','Rekomendasi','PIC','Tenggat','Status','Tindak lanjut','Selesai'],['l','l','l','l','l','l','l','l','l','l','l'],[.9,1.3,1.3,.9,2.8,2.4,1.1,1.3,1.4,2.2,1.3],
    L.length?L.map(function(x){return{c:[x.no,fd(x.tgl),x.area,x.risiko,x.temuan,x.rekom||'-',x.pic||'-',x.tenggat?fd(x.tenggat):'-',x.status,x.tl||'-',x.tglSelesai?fd(x.tglSelesai):'-']}}):[{c:['-','','','','Tidak ada temuan pada periode ini.','','','','','','']}]));
  return rep;
}
function rAudTl(D,o){
  var rep=R('audtl','Pemantauan Tindak Lanjut Temuan',asOfLabel(o));aoP(rep);
  var O=(S.data.audit||[]).filter(aoOpen),B=[['Belum jatuh tempo',function(d){return d<=0}],['1 sampai 30 hari',function(d){return d>0&&d<=30}],['31 sampai 60 hari',function(d){return d>30&&d<=60}],['Lebih dari 60 hari',function(d){return d>60}]];
  function dd(x){return x.tenggat?diffDays(TODAY,x.tenggat):0}
  var ag=B.map(function(b){var L=O.filter(function(x){return b[1](dd(x))});return{c:[b[0],String(L.length),String(L.filter(function(x){return x.risiko==='Tinggi'}).length)]}});
  ag.push({c:['Total terbuka',String(O.length),String(O.filter(function(x){return x.risiko==='Tinggi'}).length)],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Umur keterlambatan',['Keterlambatan terhadap tenggat','Temuan','Berisiko tinggi'],['l','r','r'],[4,1,1.4],ag));
  var pic={};O.forEach(function(x){var k=x.pic||'Tanpa PIC',e=pic[k]||(pic[k]={n:0,late:0});e.n++;if(aoLate(x))e.late++});
  rep.sections.push(SEC('Beban tindak lanjut per PIC',['PIC','Terbuka','Terlambat'],['l','r','r'],[4,1,1],Object.keys(pic).sort(function(a,b){return pic[b].late-pic[a].late||pic[b].n-pic[a].n}).map(function(k){return{c:[k,String(pic[k].n),String(pic[k].late)]}})));
  rep.sections.push(SEC('Temuan terbuka',['No','Area','Risiko','Temuan','PIC','Tenggat','Terlambat (hari)','Status'],['l','l','l','l','l','l','r','l'],[.9,1.4,.9,3.4,1.2,1.3,1,1.6],
    O.sort(function(a,b){return dd(b)-dd(a)}).map(function(x){return{c:[x.no,x.area,x.risiko,x.temuan,x.pic||'-',x.tenggat?fd(x.tenggat):'-',String(Math.max(0,dd(x))),x.status]}})));
  rep.notes.push('Umur dihitung dari tenggat sampai hari ini. Temuan tanpa tenggat dianggap belum jatuh tempo.');return rep;
}
function rAudRisiko(D,o){
  var rep=R('audrisiko','Matriks Risiko per Area',asOfLabel(o));aoP(rep);var T=audTests();
  var rows=AUD_AREA.map(function(a){var tf=T.filter(function(t){return t.area===a&&t.n>0}),Lt=(S.data.audit||[]).filter(function(x){return x.area===a&&aoOpen(x)});
    function c(r){return tf.filter(function(t){return t.risk===r}).length+Lt.filter(function(x){return x.risiko===r}).length}
    var h=c('Tinggi'),m=c('Sedang'),l=c('Rendah');return{a:a,h:h,m:m,l:l,s:h*5+m*3+l,c:[a,String(h),String(m),String(l),String(h*5+m*3+l),h?'Tinggi':m?'Sedang':l?'Rendah':'Aman']}});
  rows.sort(function(x,y){return y.s-x.s});
  rep.sections.push(SEC('Risiko per area',['Area','Tinggi','Sedang','Rendah','Skor risiko','Peringkat'],['l','r','r','r','r','l'],[3,1,1,1,1.4,1.6],rows.map(function(r){return{c:r.c}})));
  rep.notes.push('Setiap uji pengecualian yang menemukan butir dan setiap temuan terbuka dihitung satu. Skor risiko = Tinggi x 5 + Sedang x 3 + Rendah x 1. Area dengan skor tertinggi sebaiknya diprioritaskan pada program audit berikutnya.');return rep;
}
function rAudAkses(D,o){
  var rep=R('audakses','Review Akses dan Pemisahan Tugas',asOfLabel(o));aoP(rep);var X=audAkses();
  rep.sections.push(SEC('Ringkasan',['Indikator','Hasil'],['l','r'],[4,1.4],[{c:['Pengguna terdaftar',String(X.rows.length)]},{c:['Admin aktif',String(X.adm)]},{c:['Pengguna dengan konflik pemisahan tugas',String(X.nConf)]},{c:['Pengguna dengan catatan',String(X.nFlag)]}]));
  rep.sections.push(SEC('Daftar pengguna',['Pengguna','User ID','Jabatan','Mode','Status','Grup','Konflik pemisahan tugas','Catatan'],['l','l','l','l','l','r','l','l'],[2,1.4,2,.9,1,.7,3.6,2.6],
    X.rows.length?X.rows.map(function(r){return{c:[r.nama,r.userId||'-',r.peran,r.mode||'-',r.aktif?'Aktif':'Nonaktif',String(r.nGrup),r.conf.length?r.conf.join('; '):'Tidak ada',r.flags.join('; ')||'-']}}):[{c:['-','','','','','','Belum ada pengguna.','']}]));
  rep.notes.push('Konflik dihitung dari grup menu yang dapat diedit seorang pengguna. Admin dan pengguna mode Lihat tidak dihitung.');return rep;
}
function rAudJejak(D,o){
  var rep=R('audjejak','Ringkasan Jejak Aktivitas',asOfLabel(o));aoP(rep);var L=audLogStat(),ks=Object.keys(L).sort(function(a,b){return L[b].n-L[a].n}),nm={};(S.data.pengguna||[]).forEach(function(u){nm[u.userId||u.nama]=u.nama});
  var tot={n:0,hapus:0,login:0,malam:0};ks.forEach(function(k){['n','hapus','login','malam'].forEach(function(f){tot[f]+=L[k][f]})});
  var rows=ks.map(function(k){var e=L[k];return{c:[nm[k]||k,String(e.n),String(e.login),String(e.hapus),String(e.malam),e.last||'-']}});
  rows.push({c:['Total',String(tot.n),String(tot.login),String(tot.hapus),String(tot.malam),''],b:1,rule:1,fill:1});
  rep.sections.push(SEC('Aktivitas per pengguna',['Pengguna','Aktivitas','Login','Hapus atau reset','Di luar 06.00-21.00','Terakhir'],['l','r','r','r','r','l'],[3,1,1,1.4,1.6,2.4],ks.length?rows:[{c:['Belum ada aktivitas tercatat.','','','','','']}]));
  var del=(S.data.log||[]).filter(function(x){return/^Hapus|^Reset/.test(x.aksi||'')}).slice(-30).reverse();
  rep.sections.push(SEC('Penghapusan dan reset terakhir (maksimal 30)',['Waktu','Pengguna','Aksi','Rincian'],['l','l','l','l'],[2.2,2,1.6,5],del.length?del.map(function(x){return{c:[aoS(x.waktu),x.nama||x.user||'-',aoS(x.aksi),aoS(x.rinci)]}}):[{c:['-','','Tidak ada penghapusan tercatat.','']}]));
  rep.notes.push('Dihitung dari seluruh isi sheet Log, tidak dibatasi periode.');return rep;
}
function rAudSampel(D,o){
  var C=aoNx(),R2=audSampel(o),rep=R('audsampel','Kertas Kerja Pengujian Sampel',perLabel(o));aoP(rep);
  var tp=sumArr(R2.pop,function(x){return x.nilai}),ts=sumArr(R2.pick,function(x){return x.nilai});
  rep.sections.push(SEC('Parameter',['Parameter','Nilai'],['l','l'],[3,5],[{c:['Populasi',C.pop]},{c:['Metode',C.met]},{c:['Benih acak',String(R2.seed)]},{c:['Jumlah butir populasi',String(R2.pop.length)]},{c:['Nilai populasi (Rp)',fmtN(tp)]},{c:['Jumlah sampel',String(R2.pick.length)]},{c:['Nilai sampel (Rp)',fmtN(ts)]},{c:['Cakupan nilai',tp?Math.round(ts/tp*100)+'%':'-']}]));
  rep.sections.push(SEC('Daftar sampel',['No','Tanggal','Referensi','Pihak','Keterangan','Nilai (Rp)','Diperiksa','Catatan auditor'],['l','l','l','l','l','r','l','l'],[.6,1.3,1.8,2,2.4,1.6,1,2.2],
    R2.pick.length?R2.pick.map(function(x,i){return{c:[String(i+1),fd(x.tgl),x.ref,x.pihak,x.ket,fmtN(x.nilai),'[  ]','']}}):[{c:['-','','','','Populasi kosong.','','','']}]));
  rep.notes.push('Kolom Diperiksa dan Catatan auditor diisi tangan setelah dokumen pendukung dicocokkan. Dengan benih dan metode yang sama, sampel yang sama dapat dihasilkan ulang.');return rep;
}
