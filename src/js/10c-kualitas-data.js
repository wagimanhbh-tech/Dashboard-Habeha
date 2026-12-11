/* ---------- Pemeriksa kualitas data (Audit Internal > Kualitas Data) ---------- */
function kdChecks(){
  var D=S.data,out=[];
  function add(id,area,judul,list,risk,tab,desc,fix){out.push({id:id,area:area,judul:judul,list:list,n:list.length,risk:risk,tab:tab,desc:desc,fix:fix||null})}
  // 1. Faktur ganda
  var seen={},dup=[];D.penjualan.forEach(function(x){var k=[x.faktur,x.produk,x.qty,x.harga,x.total].join('|');if(seen[k]){if(dup.indexOf(x.faktur+' '+x.produk)<0)dup.push(x.faktur+' '+x.produk)}else seen[k]=1});
  add('jualGanda','Penjualan','Baris penjualan ganda (faktur, produk, qty, dan harga sama)',dup,'Tinggi','penjualan','Bisa terjadi karena impor atau input dua kali. Periksa lalu hapus salah satunya di menu Penjualan.');
  var pl={};D.penjualan.forEach(function(x){var e=pl[x.faktur]||(pl[x.faktur]={});e[x.pelanggan]=1});
  add('jualBeda','Penjualan','Satu nomor faktur dipakai untuk pelanggan berbeda',Object.keys(pl).filter(function(f){return Object.keys(pl[f]).length>1}).map(function(f){return f+' ('+Object.keys(pl[f]).join(' / ')+')'}),'Tinggi','penjualan','Nomor faktur harus unik per pelanggan.');
  var bf={},bd=[];D.pembelian.forEach(function(x){if(bf[x.faktur])bd.push(x.faktur+' '+x.pemasok);else bf[x.faktur]=1});
  add('beliGanda','Pembelian','Nomor faktur pembelian ganda',bd,'Tinggi','hutang','Faktur pemasok yang sama tercatat lebih dari sekali bisa membuat hutang dobel.');
  var pf={},pd=[];D.piutang.forEach(function(x){if(pf[x.faktur])pd.push(x.faktur+' '+x.pelanggan);else pf[x.faktur]=1});
  add('piutangGanda','Piutang','Nomor faktur piutang ganda',pd,'Tinggi','piutang','Satu faktur seharusnya hanya punya satu baris piutang.');
  var rs={};D.paket.forEach(function(p){if(p.resi)rs[p.resi]=(rs[p.resi]||0)+1});
  add('resiGanda','Pengiriman','No resi ganda',Object.keys(rs).filter(function(k){return rs[k]>1}),'Tinggi','pkdaftar','Satu resi dipakai lebih dari satu paket.');
  var ks={},kd=[];D.stok.forEach(function(s){var k=String(s.kode||'').trim().toLowerCase();if(!k)return;if(ks[k])kd.push(s.kode);else ks[k]=1});
  add('kodeGanda','Persediaan','Kode barang ganda di sheet Stok',kd,'Tinggi','stok','Kode ganda membuat stok dan harga pokok tertukar.');
  // 2. Nomor loncat
  var g={};D.penjualan.forEach(function(x){var m=/^INV-(\d{4})-(\d+)$/.exec(x.faktur);if(m)(g[m[1]]||(g[m[1]]={}))[+m[2]]=1});
  var gap=[];Object.keys(g).forEach(function(y){var mx=Math.max.apply(null,Object.keys(g[y]).map(Number));for(var i=1;i<mx;i++)if(!g[y][i])gap.push('INV-'+y+'-'+String(i).padStart(4,'0'))});
  add('inv','Penjualan','Nomor faktur penjualan loncat',gap,'Sedang','penjualan','Nomor yang hilang bisa berarti faktur dihapus tanpa catatan.');
  var pg={};(D.po||[]).forEach(function(x){var m=/^PO-(\d{4})-(\d+)$/.exec(x.no);if(m)(pg[m[1]]||(pg[m[1]]={}))[+m[2]]=1});
  var pgap=[];Object.keys(pg).forEach(function(y){var mx=Math.max.apply(null,Object.keys(pg[y]).map(Number));for(var i=1;i<mx;i++)if(!pg[y][i])pgap.push('PO-'+y+'-'+String(i).padStart(4,'0'))});
  add('po','Pembelian','Nomor PO loncat',pgap,'Rendah','po','PO yang hilang bisa berarti dibatalkan atau dihapus tanpa catatan.');
  // 3. Harga di bawah HPP
  var sn={};D.stok.forEach(function(s){sn[s.nama]=s});
  add('rugi','Penjualan','Harga jual di bawah HPP',D.penjualan.filter(function(x){var s=sn[x.produk];return x.status!=='Retur'&&s&&x.qty>0&&x.total/x.qty<s.hpp-0.5}).map(function(x){return x.faktur+' '+x.produk}),'Tinggi','penjualan','Harga per unit setelah diskon lebih rendah dari HPP saat ini.');
  add('hjualRendah','Persediaan','Harga jual di master stok lebih rendah dari HPP',D.stok.filter(function(s){return s.hjual>0&&s.hpp>0&&s.hjual<s.hpp}).map(function(s){return s.kode+' '+s.nama}),'Sedang','stok','Periksa harga jual atau harga pokok barang.');
  // 4. Stok negatif
  add('stokNeg','Persediaan','Stok negatif',D.stok.filter(function(s){return s.stok<0}).map(function(s){return s.kode+' ('+s.stok+')'}),'Tinggi','stok','Ada pengeluaran atau penjualan tanpa penerimaan yang tercatat.');
  var by=stokByGudang(D),neg=[];D.stok.forEach(function(s){Object.keys(by[s.kode]||{}).forEach(function(gd){if(by[s.kode][gd]<-0.5)neg.push(s.kode+' di '+gd)})});
  add('stokGdNeg','Persediaan','Stok negatif per gudang',neg,'Tinggi','stokgudang','Biasanya karena transfer atau mutasi yang belum lengkap.');
  // 5. Data kosong
  add('hppKosong','Persediaan','Barang tanpa harga pokok (HPP nol)',D.stok.filter(function(s){return!(s.hpp>0)}).map(function(s){return s.kode+' '+s.nama}),'Sedang','stok','Penjualan barang ini akan tercatat tanpa beban pokok.');
  add('jtKosong','Piutang','Piutang belum punya tanggal jatuh tempo',D.piutang.filter(function(x){return x.jumlah-x.dibayar>0.5&&!x.jatuhTempo}).map(function(x){return x.faktur+' '+x.pelanggan}),'Sedang','piutang','Tanpa jatuh tempo, piutang tidak muncul di penagihan dan umur piutang. Tombol Perbaiki mengisi tanggal faktur ditambah 30 hari.',
    function(){var u=[];D.piutang.forEach(function(x){if(x.jumlah-x.dibayar>0.5&&!x.jatuhTempo&&x.tglFaktur)u.push({sheet:'Piutang',obj:x,field:'jatuhTempo',value:addDays(x.tglFaktur,30)})});return{updates:u,ok:u.length+' piutang diberi jatuh tempo (tanggal faktur + 30 hari).'}});
  add('terimaKosong','Pengiriman','Paket berstatus Diterima tanpa tanggal terima',D.paket.filter(function(p){return p.status==='Diterima'&&!p.tglTerima}).map(function(p){return(p.resi||'-')+' '+p.pelanggan}),'Sedang','pkdaftar','Tanggal terima dipakai untuk laporan kinerja kurir. Tombol Perbaiki mengisi dengan estimasi tiba, atau tanggal kirim bila estimasi kosong.',
    function(){var u=[];D.paket.forEach(function(p){if(p.status==='Diterima'&&!p.tglTerima){var d=p.est||p.tgl;if(d)u.push({sheet:'Paket',obj:p,field:'tglTerima',value:d})}});return{updates:u,ok:u.length+' paket diberi tanggal terima.'}});
  add('plgKosong','Penjualan','Penjualan tanpa nama pelanggan',D.penjualan.filter(function(x){return!String(x.pelanggan||'').trim()}).map(function(x){return x.faktur}),'Rendah','penjualan','Pelanggan kosong tidak masuk analisis per pelanggan.');
  // 6. Tanggal dan angka janggal
  var lim=addDays(TODAY,30);
  add('tglJauh','Penjualan','Tanggal faktur lebih dari 30 hari ke depan',D.penjualan.filter(function(x){return x.tgl&&x.tgl>lim}).map(function(x){return x.faktur+' '+iso(x.tgl)}),'Sedang','penjualan','Biasanya salah ketik tahun atau bulan.');
  add('nolNeg','Penjualan','Qty atau total nol atau negatif (bukan retur)',D.penjualan.filter(function(x){return x.status!=='Retur'&&(!(x.qty>0)||!(x.total>0))}).map(function(x){return x.faktur+' '+x.produk}),'Sedang','penjualan','Periksa angka pada baris faktur ini.');
  add('byrLebih','Piutang','Piutang dibayar melebihi jumlah faktur',D.piutang.filter(function(x){return x.dibayar>x.jumlah+0.5}).map(function(x){return x.faktur+' '+x.pelanggan}),'Tinggi','piutang','Kelebihan bayar perlu dikembalikan atau dialokasikan ke faktur lain.');
  var ij=integritas(D,TODAY).filter(function(c){return c.id==='jurnal'&&!c.ok});
  add('jurnalTdk','Akuntansi','Jurnal tidak seimbang',ij.length?[ij[0].detail]:[],'Tinggi','jurnal','Total debit harus sama dengan kredit pada setiap nomor jurnal.');
  return out;
}
function kdRows(C){var r=[['Risiko','Area','Pemeriksaan','Jumlah','Contoh']];C.forEach(function(c){if(c.n)c.list.forEach(function(x){r.push([c.risk,c.area,c.judul,c.n,x])})});return r}
function viewKualData(){
  var C=kdChecks(),o=nxS(),bad=C.filter(function(c){return c.n}),tot=bad.reduce(function(a,c){return a+c.n},0),hi=bad.filter(function(c){return c.risk==='Tinggi'}).length,skor=Math.round((C.length-bad.length)/C.length*100);
  var kp=kpi('Skor kualitas data',skor+'%','<span>'+(C.length-bad.length)+' dari '+C.length+' pemeriksaan bersih</span>',skor<80)+kpi('Pemeriksaan bermasalah',nf.format(bad.length),'<span>'+hi+' berisiko tinggi</span>',hi>0)+kpi('Total temuan',nf.format(tot),'<span>baris data yang perlu dicek</span>',tot>0);
  var cols=[{k:'r',l:'Risiko',v:function(x){return AUD_RISK.indexOf(x.risk)},f:function(x){return chip(x.risk,x.risk==='Tinggi'?'crit':x.risk==='Sedang'?'warn':'')},nw:1},{k:'a',l:'Area',v:function(x){return x.area},nw:1},
    {k:'j',l:'Pemeriksaan',v:function(x){return x.judul},f:function(x){return'<b>'+esc(x.judul)+'</b><br><span class="dim">'+esc(x.desc)+'</span><br><span class="dim">'+esc(x.list.slice(0,5).join('; '))+(x.n>5?'; +'+(x.n-5)+' lagi':'')+'</span>'}},
    {k:'n',l:'Jumlah',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},
    {k:'t',l:'Tindakan',ns:1,v:function(){return 0},f:function(x){return(x.tab&&canTab(x.tab)?'<a class="btn sm" href="#'+x.tab+'">Buka</a> ':'')+(x.fix?'<button type="button" class="btn sm primary" data-act="kd-fix" data-id="'+esc(x.id)+'"'+(S.busy?' disabled':'')+'>Perbaiki</button>':'')}}];
  var ok=C.filter(function(c){return!c.n});
  return'<div class="grid"><div class="s12"><div class="kpis">'+kp+'</div></div>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Temuan kualitas data</h2><span class="actions"><button type="button" class="btn sm" data-act="kd-csv">Unduh CSV</button></span></div>'+
    table('kdtbl',cols,bad.sort(function(a,b){return AUD_RISK.indexOf(a.risk)-AUD_RISK.indexOf(b.risk)}),{nosort:true,empty:'Semua pemeriksaan bersih. Tidak ada data yang mencurigakan.'})+
    '<p class="hint" style="margin-top:8px">Tombol Perbaiki hanya ada untuk koreksi yang aman (mengisi tanggal yang kosong) dan meminta konfirmasi. Data ganda, stok negatif, dan harga di bawah HPP harus diputuskan manusia, jadi tombolnya membuka menu terkait.</p></section>'+
    (ok.length?'<section class="card s12"><h2>Pemeriksaan yang bersih</h2><p class="dim">'+ok.map(function(c){return esc(c.judul)}).join(' · ')+'</p></section>':'')+'</div>';
}
async function onKdFix(id){
  var c=kdChecks().find(function(x){return x.id===id});if(!c||!c.fix||!c.n)return;
  var f=c.fix();if(!f.updates.length){toast('Tidak ada yang bisa diperbaiki otomatis.',true);return}
  if(!confirm('Perbaiki '+f.updates.length+' data?\n\n'+c.judul+'\n\n'+f.ok))return;
  await commit('kdFix',{updates:f.updates,ok:f.ok});
}
async function onKdCsv(){await saveFile('kualitas-data-'+iso(TODAY)+'.csv',rowsToCsv(kdRows(kdChecks())))}
