/* ===== Jurnal Pembalik (reversing entries) di menu Accounting ===== */
TF.jurnalbalik='';
var JP_JENIS=['Beban yang masih harus dibayar','Pendapatan yang masih harus diterima','Pendapatan diterima di muka','Biaya dibayar di muka','Penyesuaian lain'];
var JP_HINT={'Beban yang masih harus dibayar':'Debit: akun beban (mis. 6xxx). Kredit: akun hutang (mis. 2100).','Pendapatan yang masih harus diterima':'Debit: Piutang (1300). Kredit: Penjualan (4100).','Pendapatan diterima di muka':'Debit: Penjualan (4100). Kredit: akun hutang/pendapatan diterima di muka.','Biaya dibayar di muka':'Debit: akun beban. Kredit: akun biaya dibayar di muka/aset.','Penyesuaian lain':'Isi debit dan kredit sesuai kebutuhan.'};
function jpBalikOf(no){var k='Pembalik '+no;return S.data.jurnal.some(function(l){return String(l.ket||'').indexOf(k)===0})}
function jpNextMonth(d){return new Date(d.getFullYear(),d.getMonth()+1,1)}
function jpAll(){
  var g={},ord=[];
  S.data.jurnal.forEach(function(l){var e=g[l.no]||(g[l.no]={no:l.no,tgl:l.tgl,ket:l.ket,d:0,lines:[]});if(!g[l.no].lines.length)ord.push(e);e.lines.push(l);e.d+=l.debit});
  return ord;
}
function viewJurnalBalik(){
  var all=jpAll(),rev=all.filter(function(e){return/^Pembalik JU-/.test(e.ket||'')||/^Pembalik /.test(e.ket||'')});
  var asli=all.filter(function(e){return!/^Pembalik /.test(e.ket||'')}).sort(function(a,b){return b.tgl-a.tgl||(a.no<b.no?1:-1)});
  var belum=asli.filter(function(e){return!jpBalikOf(e.no)}).slice(0,300);
  var future=rev.filter(function(e){return e.tgl>TODAY});
  var kp='<div class="s12"><div class="kpis">'+kpi('Jurnal pembalik',nf.format(rev.length),'<span>sudah dibuat</span>')+kpi('Belum berlaku',nf.format(future.length),'<span>tanggalnya masih di depan</span>')+kpi('Jurnal bisa dibalik',nf.format(belum.length),'<span>belum punya pembalik</span>')+'</div></div>';
  var aOpt=acctOptions('');
  var buat=formCard('jpForm','Buat jurnal penyesuaian dengan pembalik otomatis',
    sel('jpJenis','Jenis penyesuaian',JP_JENIS.map(function(j){return'<option>'+esc(j)+'</option>'}).join(''),'wide')+
    inp('jpTgl','Tanggal penyesuaian (mis. akhir bulan)','type="date" required value="'+iso(new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0))+'"')+
    inp('jpJml','Jumlah (Rp)','type="number" min="1" step="1" required')+
    sel('jpDeb','Akun yang didebit','<option value="">Pilih akun</option>'+aOpt)+sel('jpKre','Akun yang dikredit','<option value="">Pilih akun</option>'+aOpt)+
    inp('jpKet','Keterangan','required autocomplete="off" placeholder="mis. Listrik Desember belum dibayar"','wide')+
    sel('jpAuto','Pembalik','<option value="1">Buat pembalik otomatis tanggal 1 bulan berikutnya</option><option value="0">Tanpa pembalik (jurnal penyesuaian saja)</option>','wide'),
    'Simpan penyesuaian','Contoh: biaya listrik Desember Rp1.000.000 belum dibayar. Jurnal penyesuaian tanggal 31 Desember (beban naik, hutang naik), lalu tanggal 1 Januari otomatis dibalik supaya saat tagihan dibayar tidak tercatat dua kali. '+
    'Petunjuk jenis terpilih: '+esc(JP_HINT[JP_JENIS[0]])+' Semua jenis: beban yang masih harus dibayar = debit beban, kredit hutang; pendapatan yang masih harus diterima = debit piutang, kredit penjualan; pendapatan diterima di muka = debit penjualan, kredit hutang; biaya dibayar di muka = debit beban, kredit aset.','s12');
  var balik=formCard('jpRevForm','Balik jurnal yang sudah ada',
    sel('jrNo','Jurnal yang dibalik','<option value="">Pilih jurnal</option>'+belum.map(function(e){return'<option value="'+esc(e.no)+'">'+esc(e.no+' | '+fd(e.tgl)+' | '+String(e.ket||'').slice(0,50)+' | '+rp(e.d))+'</option>'}).join(''),'wide')+
    inp('jrTgl','Tanggal jurnal pembalik','type="date" required value="'+iso(jpNextMonth(TODAY))+'"'),
    'Buat jurnal pembalik','Debit dan kredit ditukar, nilainya sama. Satu jurnal hanya bisa dibalik satu kali. Periode yang sudah ditutup buku ditolak.','s12');
  var cols=[{k:'t',l:'Tanggal',v:function(e){return e.tgl},f:function(e){return esc(fd(e.tgl))},nw:1},{k:'n',l:'No Jurnal',v:function(e){return e.no},nw:1},{k:'k',l:'Keterangan',v:function(e){return e.ket}},{k:'j',l:'Jumlah',al:'r',n:1,v:function(e){return e.d},f:function(e){return rp(e.d)}},{k:'s',l:'Status',v:function(e){return e.tgl>TODAY?'Belum berlaku':'Berlaku'},f:function(e){return e.tgl>TODAY?chip('Belum berlaku','warn'):chip('Berlaku','ok')}}];
  return'<div class="grid">'+kp+buat+balik+'<section class="card s12"><h2>Daftar jurnal pembalik</h2>'+table('jurnalbalik',cols,rev.sort(function(a,b){return b.tgl-a.tgl}),{empty:'Belum ada jurnal pembalik.'})+'</section></div>';
}
function onJpBuat(){
  var tgl=pdate(v('jpTgl')),jm=Math.round(num(v('jpJml'))),d=v('jpDeb'),k=v('jpKre'),ket=v('jpKet').trim(),jenis=v('jpJenis');
  if(!tgl||!(jm>0)||!d||!k||!ket)return fail('jpForm','Isi tanggal, jumlah, kedua akun, dan keterangan.');
  if(d===k)return fail('jpForm','Akun debit dan kredit tidak boleh sama.');
  var first=nextNo(S.data.jurnal,'no','JU-',4),m=/^(.*?)(\d+)$/.exec(first),no1=first,no2=m[1]+String(+m[2]+1).padStart(m[2].length,'0');
  var kt='Penyesuaian - '+jenis+': '+ket,rows=jrRowsJp(no1,tgl,kt,[[d,jm,0],[k,0,jm]]),auto=v('jpAuto')==='1',tb=jpNextMonth(tgl);
  if(auto)rows=rows.concat(jrRowsJp(no2,tb,'Pembalik '+no1+' ('+ket+')',[[d,0,jm],[k,jm,0]]));
  commit('jpForm',{appends:[['Jurnal',rows]],ok:'Jurnal penyesuaian '+no1+' tersimpan'+(auto?', pembalik '+no2+' tanggal '+fd(tb)+'.':'.'),after:function(){renderView()}});
}
function jrRowsJp(no,tgl,ket,l){return l.map(function(x){return{tgl:tgl,no:no,ket:ket,akun:x[0],debit:x[1],kredit:x[2]}})}
function onJpBalik(){
  var no=v('jrNo'),tgl=pdate(v('jrTgl'));
  if(!no||!tgl)return fail('jpRevForm','Pilih jurnal dan tanggal pembalik.');
  if(jpBalikOf(no))return fail('jpRevForm','Jurnal '+no+' sudah pernah dibalik.');
  var src=S.data.jurnal.filter(function(l){return l.no===no});
  if(!src.length)return fail('jpRevForm','Jurnal tidak ditemukan.');
  var nn=nextNo(S.data.jurnal,'no','JU-',4),ket='Pembalik '+no+' ('+String(src[0].ket||'').slice(0,80)+')';
  commit('jpRevForm',{appends:[['Jurnal',src.map(function(l){return{tgl:tgl,no:nn,ket:ket,akun:l.akun,debit:l.kredit,kredit:l.debit}})]],ok:'Jurnal pembalik '+nn+' untuk '+no+' tersimpan.',after:function(){renderView()}});
}
VIEWS.jurnalbalik=viewJurnalBalik;
