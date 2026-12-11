/* ---------- Warehouse ---------- */
function barangOpts(sel0){return S.data.stok.slice().sort(function(a,b){return a.kode<b.kode?-1:1}).map(function(s){return'<option value="'+esc(s.kode)+'"'+(s.kode===sel0?' selected':'')+'>'+esc(s.kode+' - '+s.nama)+' (stok '+nf.format(s.stok)+')</option>'}).join('')}
function gudOpts(sel0){return gudangList(S.data).map(function(g){return'<option'+(g===sel0?' selected':'')+'>'+esc(g)+'</option>'}).join('')}
function gudInput(id,label,def,cls){return'<label for="'+id+'"'+(cls?' class="'+cls+'"':'')+'>'+esc(label)+'<input id="'+id+'" list="dlGud" required autocomplete="off" value="'+esc(def||'')+'"><datalist id="dlGud">'+gudangList(S.data).map(function(g){return'<option value="'+esc(g)+'">'}).join('')+'</datalist></label>'}
function stokDi(kode,g){var by=stokByGudang(S.data);return(by[kode]&&by[kode][g])||0}
function docNo(pref){return nextNo(S.data.mutasi.filter(function(x){return String(x.no).indexOf(pref+'-')===0}),'no',pref+'-'+TODAY.getFullYear()+'-',4)}
function brgName(k){var s=S.data.stok.find(function(x){return x.kode===k});return s?s.nama:''}
function mutCols(){
  return[
    {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No Dokumen',v:function(x){return x.no},nw:1},
    {k:'jenis',l:'Jenis',v:function(x){return x.jenis},f:function(x){return chip(x.jenis,x.qty>0?'ok':x.qty<0?'warn':'')},nw:1},
    {k:'brg',l:'Barang',v:function(x){return x.kode},f:function(x){return esc(x.kode+' '+brgName(x.kode))}},{k:'gudang',l:'Gudang',v:function(x){return x.gudang}},
    {k:'qty',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return(x.qty>0?'+':'')+nf.format(x.qty)}},{k:'ket',l:'Keterangan',v:function(x){return x.ket},dim:1},
    editCol('Mutasi')
  ];
}
function mutIn(jenis){var r=range(),gf=S.fx.gudang&&['terima','keluar','transfer','opname'].indexOf(S.tab)>=0?S.fx.gudang:'';return S.data.mutasi.filter(function(x){return(!jenis||jenis.indexOf(x.jenis)>=0)&&inR(x.tgl,r)&&(!gf||x.gudang===gf)&&qmatch(x.no,x.kode,brgName(x.kode),x.gudang,x.ket)})}
function mutCard(tbl,jenis,title){
  var rows=mutIn(jenis),tot=sum(rows,function(x){return x.qty});
  return'<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> dokumen</span><span>Total qty <b>'+(tot>0?'+':'')+nf.format(tot)+'</b></span><span>'+periodName()+'</span></div>'+table(tbl,mutCols(),rows,{empty:title})+'</section>';
}
function viewGudang(){
  var G=gudangList(S.data),by=stokByGudang(S.data),hp=hppMap(),r=range();
  var nilai=sum(S.data.stok,function(s){return s.stok*s.hpp}),low=reorderList(S.data),mt=S.data.mutasi.filter(function(x){return inR(x.tgl,r)});
  var gv=G.map(function(g,i){return{l:g,v:Math.max(0,sum(S.data.stok,function(s){return((by[s.kode]&&by[s.kode][g])||0)*s.hpp})),c:'var(--c'+(i%3+1)+')'}});
  gv.forEach(function(x){x.t=rpShort(x.v)});
  var recent=S.data.mutasi.slice().sort(function(a,b){return b.tgl-a.tgl}).slice(0,8);
  var kp='<div class="kpis">'+kpi('Jenis barang',String(S.data.stok.length),'<span>'+G.length+' gudang</span>')+kpi('Nilai persediaan',rpShort(nilai),dlBtns('stokgudang'))+kpi('Perlu dipesan',String(low.length),'<span>Stok sama dengan atau di bawah minimum</span>',low.length>0)+kpi('Mutasi',String(mt.length),'<span>'+periodName()+'</span>')+'</div>';
  return'<div class="grid"><div class="s12">'+kp+'</div><section class="card s6"><h2>Nilai persediaan per gudang</h2>'+hbars(gv,{empty:'Belum ada data stok.'})+'</section>'+
    '<section class="card s6"><h2>Perlu dipesan</h2>'+(low.length?hbars(low.slice(0,6).map(function(e){return{l:e.s.nama,v:e.s.min?e.s.stok/e.s.min*100:0,t:nf.format(e.s.stok)+' / min '+nf.format(e.s.min),c:'var(--warn)'}})):'<p class="empty">Semua barang di atas stok minimum.</p>')+'</section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Mutasi terakhir</h2>'+dlBtns('mutasi')+'</div>'+table('mutRecent',mutCols().slice(0,7),recent,{nosort:true,empty:'Belum ada mutasi barang.'})+'</section></div>';
}
function viewStokGudang(){
  var G=gudangList(S.data),by=stokByGudang(S.data);
  var rows=S.data.stok.filter(function(s){return(!S.cat||s.kategori===S.cat)&&qmatch(s.kode,s.nama,s.kategori)});
  var cols=[{k:'kode',l:'Kode',v:function(s){return s.kode},nw:1},{k:'nama',l:'Nama Barang',v:function(s){return s.nama}}];
  G.forEach(function(g){cols.push({k:'g_'+g,l:g,al:'r',n:1,v:function(s){return(by[s.kode]&&by[s.kode][g])||0},f:function(s){var q=(by[s.kode]&&by[s.kode][g])||0;return q<0?'<span class="neg">'+nf.format(q)+'</span>':nf.format(q)}})});
  cols.push({k:'stok',l:'Total',al:'r',n:1,v:function(s){return s.stok},f:function(s){return nf.format(s.stok)}});
  cols.push({k:'nilai',l:'Nilai',al:'r',n:1,v:function(s){return s.stok*s.hpp},f:function(s){return rp(s.stok*s.hpp)}});
  cols.push({k:'st',l:'Status',v:function(s){return s.min>0?s.stok/s.min:99},f:function(s){var neg=G.some(function(g){return((by[s.kode]&&by[s.kode][g])||0)<0}),t=stokStatus(s);return neg?chip('Cek mutasi','crit'):chip(t[0],t[1])}});
  cols.push(editCol('Stok'));
  var form=formCard('brgForm','Tambah barang baru',
    inp('bKode','Kode','required autocomplete="off" value="'+esc(nextNo(S.data.stok,'kode','BRG-',3))+'"')+inp('bNama','Nama barang','required autocomplete="off"','wide')+
    inp('bKat','Kategori','required autocomplete="off" list="dlKat"')+'<datalist id="dlKat">'+categories().map(function(c){return'<option value="'+esc(c)+'">'}).join('')+'</datalist>'+
    inp('bMin','Stok minimum','type="number" min="0" step="1" value="0" required')+inp('bHpp','Harga pokok (Rp)','type="number" min="0" step="1" required')+inp('bJual','Harga jual (Rp)','type="number" min="0" step="1" required')+inp('bBarcode','Barcode (opsional)','autocomplete="off"'),
    'Simpan','Stok awal 0. Isi stok lewat menu Penerimaan.','s12');
  return'<div class="grid"><section class="card s12"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+rows.length+'</b> barang</span><span>'+G.length+' gudang</span><span>Nilai <b>'+rp(sum(rows,function(s){return s.stok*s.hpp}))+'</b></span></div>'+dlBtns('stokgudang')+'</div><div style="margin-top:12px">'+table('stokgudang',cols,rows)+'</div>'+
    '<p class="hint" style="margin-top:10px">Saldo sebelum ada catatan mutasi dianggap berada di '+esc(GUDANG0)+'. Jumlah semua gudang selalu sama dengan kolom Stok di sheet Stok.</p></section>'+invCard()+form+'</div>';
}
function viewTerima(){
  var f=formCard('terimaForm','Catat penerimaan barang',
    inp('wTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+gudInput('wGud','Gudang tujuan',GUDANG0)+
    inp('wScan','Scan barcode atau kode','autocomplete="off" placeholder="Scan lalu Enter, barang terpilih otomatis"','wide')+sel('wBrg','Barang',barangOpts(),'wide')+inp('wQty','Jumlah','type="number" min="1" step="1" required')+
    inp('wRef','Pemasok atau no PO','autocomplete="off"')+sel('wSumber','Jurnal persediaan','<option value="none">Tanpa jurnal, nilai dicatat lewat faktur pembelian</option><option value="grir">Jurnal ke Barang Diterima Belum Ditagih (2150)</option>','wide')+inp('wKet','Keterangan','autocomplete="off"','wide'),
    'Simpan','Menambah stok di gudang tujuan dan di sheet Stok. Untuk barang dari PO pakai menu Penerimaan dan Faktur, yang otomatis menjurnal. Pilih jurnal 2150 hanya bila nanti faktur pembelian memakai akun debit 2150.','s12');
  return'<div class="grid">'+f+mutCard('mTerima',['Penerimaan'],'Belum ada penerimaan pada periode ini.')+'</div>';
}
function viewKeluar(){
  var f=formCard('keluarForm','Catat pengeluaran barang',
    inp('wTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+gudInput('wGud','Dari gudang',GUDANG0)+
    sel('wBrg','Barang',barangOpts(),'wide')+inp('wQty','Jumlah','type="number" min="1" step="1" required')+
    sel('wAlasan','Alasan','<option>Barang rusak</option><option>Kedaluwarsa</option><option>Sampel</option><option>Pemakaian internal</option><option>Retur ke pemasok</option><option>Lainnya</option>')+inp('wKet','Keterangan','autocomplete="off"','wide'),
    'Simpan','Mengurangi stok gudang dan sheet Stok, dan menjurnal ke Beban Selisih Persediaan. Penjualan tidak dicatat di sini, pakai menu Penjualan.','s12');
  return'<div class="grid">'+f+mutCard('mKeluar',['Pengeluaran'],'Belum ada pengeluaran pada periode ini.')+'</div>';
}
function viewTransfer(){
  var f=formCard('transferForm','Transfer antar gudang',
    inp('wTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+gudInput('wGud','Dari gudang',GUDANG0)+gudInput('wGud2','Ke gudang','Gudang Cabang')+
    sel('wBrg','Barang',barangOpts(),'wide')+inp('wQty','Jumlah','type="number" min="1" step="1" required')+inp('wKet','Keterangan','autocomplete="off"','wide'),
    'Simpan','Mencatat dua baris mutasi (keluar dan masuk) dengan nomor yang sama. Stok total tidak berubah. Nama gudang baru otomatis terbentuk.','s12');
  return'<div class="grid">'+f+mutCard('mTransfer',['Transfer Keluar','Transfer Masuk'],'Belum ada transfer pada periode ini.')+'</div>';
}
function viewOpname(){
  var f=formCard('opnameForm','Stok opname',
    inp('wTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+gudInput('wGud','Gudang',GUDANG0)+
    sel('wBrg','Barang',barangOpts(),'wide')+inp('wFis','Hasil hitung fisik','type="number" min="0" step="1" required')+
    inp('wKet','Keterangan','autocomplete="off" placeholder="Opsional"','wide')+'<div class="calc" id="wSys"></div>',
    'Simpan','Selisih antara hitungan fisik dan stok sistem dicatat sebagai mutasi Penyesuaian, stok di sheet Stok disesuaikan, dan selisihnya dijurnal ke Beban Selisih Persediaan.','s12');
  return'<div class="grid">'+f+mutCard('mOpname',['Penyesuaian'],'Belum ada penyesuaian pada periode ini.')+'</div>';
}
function calcOp(){
  var el=$('wSys');if(!el)return;
  var k=v('wBrg'),g=v('wGud').trim(),fis=v('wFis');
  if(!k||!g){el.innerHTML='';return}
  var sys=stokDi(k,g),d=fis===''?null:Math.floor(+fis)-sys;
  el.innerHTML='Stok sistem di '+esc(g)+' <b>'+nf.format(sys)+'</b>'+(d==null?'':' · Selisih <b>'+(d>0?'+':'')+nf.format(d)+'</b>');
}
function kartuSel(){
  var k=S.kartuKode||(S.data.stok[0]&&S.data.stok[0].kode)||'';
  return sel('kKode','Barang',barangOpts(k),'wide')+sel('kGud','Gudang','<option value="all"'+(S.kartuGud==='all'||!S.kartuGud?' selected':'')+'>Semua gudang</option>'+gudOpts(S.kartuGud));
}
function viewKartu(){
  var rep=buildReport('kartustok',S.data,repOpts('kartustok'));
  return'<section class="card" style="margin-bottom:16px"><div class="cardhead ctl"><div class="form-grid" style="flex:1;min-width:260px">'+kartuSel()+'</div>'+dlBtns('kartustok')+'</div></section>'+reportHtml(rep);
}
function viewReorder(){
  var L=reorderList(S.data).filter(function(e){return qmatch(e.s.kode,e.s.nama)});
  var cols=[{k:'kode',l:'Kode',v:function(e){return e.s.kode},nw:1},{k:'nama',l:'Nama Barang',v:function(e){return e.s.nama}},
    {k:'stok',l:'Stok',al:'r',n:1,v:function(e){return e.s.stok},f:function(e){return nf.format(e.s.stok)}},{k:'min',l:'Minimum',al:'r',n:1,v:function(e){return e.s.min},f:function(e){return nf.format(e.s.min)}},
    {k:'qty',l:'Saran pesan',al:'r',n:1,v:function(e){return e.qty},f:function(e){return nf.format(e.qty)}},{k:'est',l:'Perkiraan biaya',al:'r',n:1,v:function(e){return e.est},f:function(e){return rp(e.est)}},
    {k:'st',l:'Status',v:function(e){return e.s.stok},f:function(e){var t=stokStatus(e.s);return chip(t[0],t[1])}},editCol('Stok',function(e){return e.s})];
  return'<section class="card"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+L.length+'</b> barang perlu dipesan</span><span>Perkiraan biaya <b>'+rp(sum(L,function(e){return e.est}))+'</b></span></div>'+dlBtns('reorder')+'</div><div style="margin-top:12px">'+table('reorder',cols,L,{empty:'Semua barang di atas stok minimum.'})+'</div><p class="hint" style="margin-top:10px">Saran pesan = dua kali stok minimum dikurangi stok sekarang. Catat pembelian lewat menu Finance, Hutang.</p></section>';
}
function mutObj(no,jenis,k,g,q,ket,tgl){return{tgl:tgl,no:no,jenis:jenis,kode:k,gudang:g,qty:q,ket:ket}}
function whCommon(fid){
  var tgl=pdate(v('wTgl')),g=v('wGud').trim(),k=v('wBrg'),q=Math.floor(+v('wQty')),s=S.data.stok.find(function(x){return x.kode===k});
  if(!tgl||!g||!s){fail(fid,'Lengkapi tanggal, gudang, dan barang.');return{bad:1}}
  return{tgl:tgl,g:g,k:k,q:q,s:s};
}
function onTerima(){
  var c=whCommon('terimaForm');if(c.bad)return;
  if(!(c.q>0))return fail('terimaForm','Jumlah harus lebih dari 0.');
  var no=docNo('GR'),ket=[v('wRef').trim(),v('wKet').trim()].filter(Boolean).join(' - ')||'Penerimaan barang';
  var apps=[['Mutasi',[mutObj(no,'Penerimaan',c.k,c.g,c.q,ket,c.tgl)]]],val=Math.round(c.q*c.s.hpp);
  if(v('wSumber')==='grir')apps.push(['Jurnal',jLines(c.tgl,'Penerimaan '+no+' - '+c.s.nama,[['1400',val,0],['2150',0,val]])]);
  commit('terimaForm',{appends:apps,updates:[{sheet:'Stok',obj:c.s,field:'stok',value:c.s.stok+c.q}],ok:'Penerimaan '+no+' ('+nf.format(c.q)+' '+c.s.nama+') tercatat.'});
}
function onKeluar(){
  var c=whCommon('keluarForm');if(c.bad)return;
  if(!(c.q>0))return fail('keluarForm','Jumlah harus lebih dari 0.');
  var have=stokDi(c.k,c.g);if(c.q>have)return fail('keluarForm','Stok '+c.s.nama+' di '+c.g+' hanya '+nf.format(have)+'.');
  var no=docNo('GI'),ket=v('wAlasan')+(v('wKet').trim()?' - '+v('wKet').trim():'');
  var val=Math.round(c.q*c.s.hpp);
  var gt=gateVal('keluarForm','Penyesuaian Stok','GI|'+c.g+'|'+c.k+'|'+c.q,'Pengeluaran stok '+nf.format(c.q)+' '+c.s.nama+' di '+c.g+' bernilai '+rp(val)+' ('+v('wAlasan')+')','Warehouse',val,gateCfg().stok);if(!gt)return;
  commit('keluarForm',{appends:[['Mutasi',[mutObj(no,'Pengeluaran',c.k,c.g,-c.q,ket,c.tgl)]],['Jurnal',jLines(c.tgl,'Pengeluaran '+no+' - '+ket,[['6700',val,0],['1400',0,val]])]],updates:[{sheet:'Stok',obj:c.s,field:'stok',value:c.s.stok-c.q}].concat(gt),ok:'Pengeluaran '+no+' ('+nf.format(c.q)+' '+c.s.nama+') tercatat.'});
}
function onTransfer(){
  var c=whCommon('transferForm');if(c.bad)return;
  var g2=v('wGud2').trim();
  if(!(c.q>0))return fail('transferForm','Jumlah harus lebih dari 0.');
  if(!g2||g2===c.g)return fail('transferForm','Gudang tujuan harus berbeda dari gudang asal.');
  var have=stokDi(c.k,c.g);if(c.q>have)return fail('transferForm','Stok '+c.s.nama+' di '+c.g+' hanya '+nf.format(have)+'.');
  var no=docNo('TR'),ket=v('wKet').trim();
  commit('transferForm',{appends:[['Mutasi',[mutObj(no,'Transfer Keluar',c.k,c.g,-c.q,ket||('Ke '+g2),c.tgl),mutObj(no,'Transfer Masuk',c.k,g2,c.q,ket||('Dari '+c.g),c.tgl)]]],ok:'Transfer '+no+': '+nf.format(c.q)+' '+c.s.nama+' dari '+c.g+' ke '+g2+'.'});
}
function onOpname(){
  var c=whCommon('opnameForm');if(c.bad)return;
  var fis=v('wFis').trim()===''?NaN:Math.floor(+v('wFis'));
  if(!(fis>=0))return fail('opnameForm','Isi hasil hitung fisik.');
  var d=fis-stokDi(c.k,c.g);if(d===0)return fail('opnameForm','Hitungan fisik sama dengan stok sistem, tidak ada penyesuaian.');
  var no=docNo('OP'),ket='Stok opname'+(v('wKet').trim()?' - '+v('wKet').trim():'');
  var val=Math.round(Math.abs(d)*c.s.hpp);
  var gt=gateVal('opnameForm','Penyesuaian Stok','ADJ|'+c.g+'|'+c.k+'|'+d,'Penyesuaian opname '+(d>0?'+':'')+nf.format(d)+' '+c.s.nama+' di '+c.g+' bernilai '+rp(val),'Warehouse',val,gateCfg().stok);if(!gt)return;
  commit('opnameForm',{appends:[['Mutasi',[mutObj(no,'Penyesuaian',c.k,c.g,d,ket,c.tgl)]],['Jurnal',jLines(c.tgl,'Opname '+no+' - '+c.s.nama,d<0?[['6700',val,0],['1400',0,val]]:[['1400',val,0],['6700',0,val]])]],updates:[{sheet:'Stok',obj:c.s,field:'stok',value:c.s.stok+d}].concat(gt),ok:'Penyesuaian '+no+' ('+(d>0?'+':'')+nf.format(d)+' '+c.s.nama+') tercatat.'});
}
function onBrg(){
  var kode=v('bKode').trim(),nama=v('bNama').trim(),kat=v('bKat').trim();
  if(!kode||!nama||!kat)return fail('brgForm','Isi kode, nama, dan kategori.');
  if(S.data.stok.some(function(s){return s.kode===kode}))return fail('brgForm','Kode '+kode+' sudah dipakai.');
  commit('brgForm',{appends:[['Stok',[{kode:kode,nama:nama,kategori:kat,stok:0,min:Math.floor(+v('bMin'))||0,hpp:Math.round(num(v('bHpp'))),hjual:Math.round(num(v('bJual'))),barcode:v('bBarcode').trim()}]]],ok:'Barang '+kode+' ditambahkan.'});
}
function onAng(){
  var ak=v('anAkun'),jml=Math.round(num(v('anJml')));
  if(!ak||!(jml>0))return fail('angForm','Pilih akun dan isi anggaran bulanan.');
  if(S.data.anggaran.some(function(a){return a.akun===ak}))return fail('angForm','Akun '+ak+' sudah punya anggaran. Ubah lewat tombol Ubah di tabel.');
  commit('angForm',{appends:[['Anggaran',[{akun:ak,jumlah:jml}]]],ok:'Anggaran ditambahkan.'});
}

/* ---------- Purchasing ---------- */
function supNames(){var set={};S.data.pemasok.forEach(function(x){set[x.nama]=1});S.data.pembelian.forEach(function(x){if(x.pemasok)set[x.pemasok]=1});S.data.po.forEach(function(x){if(x.pemasok)set[x.pemasok]=1});return Object.keys(set).sort()}
function supOpts(sel0){return supNames().map(function(n){return'<option'+(n===sel0?' selected':'')+'>'+esc(n)+'</option>'}).join('')}
function supTermin(n){var s=S.data.pemasok.find(function(x){return x.nama===n});return s&&s.termin>0?s.termin:30}
function poStatusChip(p){return chip(p.status,p.status==='Diterima'?'ok':p.status==='Dibatalkan'?'':p.status==='Diterima Sebagian'?'acc':'warn')}
function poLate(p){return poOpen(p)&&p.tglKirim&&p.tglKirim<TODAY}
function poCols(){
  return[
    {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No PO',v:function(x){return x.no},nw:1},
    {k:'pemasok',l:'Pemasok',v:function(x){return x.pemasok}},{k:'brg',l:'Barang',v:function(x){return x.kode},f:function(x){return esc(x.kode+' '+brgName(x.kode))}},
    {k:'qty',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},{k:'harga',l:'Harga',al:'r',n:1,v:function(x){return x.harga},f:function(x){return rp(x.harga)}},
    {k:'nilai',l:'Nilai',al:'r',n:1,v:function(x){return x.qty*x.harga},f:function(x){return rp(x.qty*x.harga)}},
    {k:'dt',l:'Diterima',al:'r',n:1,v:function(x){return x.diterima},f:function(x){return nf.format(x.diterima)+' / '+nf.format(x.qty)}},
    {k:'kirim',l:'Tgl Kirim',v:function(x){return x.tglKirim||x.tgl},f:function(x){return x.tglKirim?esc(fd(x.tglKirim))+(poLate(x)?' '+chip('Terlambat','crit'):''):''},nw:1},
    {k:'st',l:'Status',v:function(x){return x.status},f:poStatusChip},editCol('PO')
  ];
}
function poIn(){var r=range();return S.data.po.filter(function(x){return inR(x.tgl,r)&&qmatch(x.no,x.pemasok,x.kode,brgName(x.kode),x.status)})}
/* ---------- Monitoring paket ---------- */
function pkChip(p){
  var c=p.status==='Diterima'?'ok':p.status==='Bermasalah'?'crit':p.status==='Retur'?'warn':p.status==='Dikemas'?'':'acc';
  return chip(p.status,c)+(pkTelat(p,TODAY)?' '+chip('Terlambat','crit'):'');
}
function pkCols(short){
  var pcm=pcByResi();
  var c=[
    {k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'resi',l:'No Resi',v:function(x){return x.resi},nw:1},
    {k:'kurir',l:'Kurir',v:function(x){return x.kurir+' '+x.layanan},f:function(x){return esc(x.kurir)+' <span class="dim">'+esc(x.layanan)+'</span>'}},
    {k:'tujuan',l:'Penerima',v:function(x){return x.pelanggan},f:function(x){return esc(x.pelanggan)+' <span class="dim">'+esc(x.tujuan)+'</span>'}},
    {k:'faktur',l:'Faktur',v:function(x){return x.faktur},nw:1},
    {k:'ong',l:'Ongkir',al:'r',n:1,v:function(x){return x.ongkir},f:function(x){return rp(x.ongkir)}},
    {k:'est',l:'Estimasi',v:function(x){return x.est||x.tgl},f:function(x){return x.est?esc(fd(x.est)):''},nw:1},
    {k:'st',l:'Status',v:function(x){return x.status},f:pkChip},
    {k:'_t',l:'',ns:1,v:function(){return 0},f:function(x){return'<button type="button" class="btn sm" data-act="pk-track" data-r="'+esc(x.resi)+'">Lacak</button>'}},
    {k:'cair',l:'Cair',nw:1,v:function(x){var c=pcm[String(x.resi).toLowerCase()];return c?c.tglCair:0},f:function(x){var c=pcm[String(x.resi).toLowerCase()];return c?'<span class="chip ok">'+esc(fd(c.tglCair))+'</span>':'<span class="dim">-</span>'}},
    editCol('Paket')
  ];
  return short?[c[1],c[2],c[3],c[6],c[7],c[8]]:c;
}
function pkAll(){return S.data.paket.filter(function(p){return!S.fx.kurir||p.kurir===S.fx.kurir})}
function pkIn(){var r=range();return pkAll().filter(function(p){return inR(p.tgl,r)})}
function viewPkDash(){
  var all=pkAll(),list=pkIn(),open=all.filter(pkOpen),telat=open.filter(function(p){return pkTelat(p,TODAY)}),mas=all.filter(function(p){return p.status==='Bermasalah'});
  var done=list.filter(function(p){return p.status==='Diterima'}),tepat=done.filter(function(p){return!pkTelat(p,TODAY)});
  var kp='<div class="kpis">'+kpi('Paket dibuat',String(list.length),'<span>'+periodName()+'</span>')+kpi('Sedang berjalan',String(open.length),'<span>'+mas.length+' bermasalah</span>',mas.length>0)+
    kpi('Terlambat',String(telat.length),'<span>Lewat estimasi, belum sampai</span>',telat.length>0)+kpi('Tepat waktu',done.length?Math.round(tepat.length/done.length*100)+'%':'-','<span>Dari '+done.length+' paket diterima</span>')+kpi('Ongkir',rpShort(sum(list,function(p){return p.ongkir})),dlBtns('paket'))+(S.data.pencairan.length?(function(){var r0=range(),cr=pcIn(S.data,r0[0],r0[1]);return kpi('Pencairan COD bersih',rpShort(sum(cr,pcBersih)),'<span>'+cr.length+' paket cair · <a href="#pkcair">Lihat</a></span>')})():'')+'</div>';
  var sc=PK_ST.map(function(s,i){var n=list.filter(function(p){return p.status===s}).length;return{l:s,v:n,t:String(n),c:s==='Diterima'?'var(--ok)':s==='Bermasalah'?'var(--crit)':s==='Retur'?'var(--c3)':'var(--c1)'}}).filter(function(x){return x.v>0});
  var kg={};list.forEach(function(p){kg[p.kurir]=(kg[p.kurir]||0)+1});
  var kc=Object.keys(kg).sort(function(a,b){return kg[b]-kg[a]}).map(function(k,i){return{l:k,v:kg[k],t:String(kg[k]),c:'var(--c'+(i%3+1)+')'}});
  var att=all.filter(function(p){return pkOpen(p)&&(pkTelat(p,TODAY)||p.status==='Bermasalah')});
  var r0=range(),ML=pkMasalah(S.data,r0[0],r0[1],S.fx.kurir),MS=pkMasalahSum(ML);
  var mk=Object.keys(MS.kurir).sort().map(function(k){return MS.kurir[k]});
  var mcols=[{k:'kurir',l:'Kurir',v:function(x){return x.kurir}},{k:'n',l:'Bermasalah',al:'r',n:1,v:function(x){return x.n},f:function(x){return String(x.n)}},{k:'fu',l:'Sudah follow up',al:'r',n:1,v:function(x){return x.fu},f:function(x){return String(x.fu)}},{k:'bf',l:'Belum',al:'r',n:1,v:function(x){return x.n-x.fu},f:function(x){return String(x.n-x.fu)}},{k:'ok',l:'Berhasil',al:'r',n:1,v:function(x){return x.ok},f:function(x){return String(x.ok)}},{k:'ul',l:'Diantar ulang',al:'r',n:1,v:function(x){return x.ulang},f:function(x){return String(x.ulang)}},{k:'rt',l:'Retur',al:'r',n:1,v:function(x){return x.retur},f:function(x){return String(x.retur)}},{k:'gl',l:'Masih gagal',al:'r',n:1,v:function(x){return x.gagal},f:function(x){return x.gagal?'<b style="color:var(--crit)">'+x.gagal+'</b>':'0'}}];
  var masalah='<section class="card s12"><div class="cardhead ctl"><h2>Paket bermasalah (gagal antar)</h2><span class="note">'+periodName()+'</span>'+dlBtns('pkmasalah')+'</div><div class="kpis" style="margin-top:12px">'+kpi('Pernah bermasalah',String(MS.n),'<span>Gagal antar pada periode ini</span>',MS.n>0)+kpi('Sudah di-follow up',String(MS.fu),'<span>'+(MS.n?Math.round(MS.fu/MS.n*100)+'% dari yang bermasalah':'-')+'</span>')+kpi('Berhasil diterima',String(MS.ok),'<span>Setelah gagal antar</span>')+kpi('Masih gagal antar',String(MS.gagal),'<span>'+(MS.n-MS.fu)+' belum di-follow up</span>',MS.gagal>0)+'</div><div style="margin-top:12px">'+table('pkmasalah',mcols,mk,{nosort:true,empty:'Tidak ada paket bermasalah pada periode ini.'})+'</div></section>';
  return'<div class="grid"><div class="s12">'+kp+'</div>'+masalah+'<section class="card s6"><h2>Status paket</h2>'+hbars(sc,{empty:'Belum ada paket pada periode ini.'})+'</section>'+
    '<section class="card s6"><h2>Paket per kurir</h2>'+hbars(kc,{empty:'Belum ada paket pada periode ini.'})+'</section>'+
    '<section class="card s12"><h2>Perlu perhatian</h2>'+(att.length?table('pkAtt',pkCols(true),att,{nosort:true}):'<p class="empty">Tidak ada paket terlambat atau bermasalah.</p>')+'</section></div>';
}
function viewPkDaftar(){
  var st=S.pkSt||'',rows=pkIn().filter(function(p){return qmatch(p.resi,p.faktur,p.pelanggan,p.tujuan,p.kurir)&&(!st||(st==='Terlambat'?pkTelat(p,TODAY):p.status===st))});
  var f='<label class="inl" for="pkSt">Status <select id="pkSt"><option value="">Semua</option>'+PK_ST.concat(['Terlambat']).map(function(s){return'<option'+(s===st?' selected':'')+'>'+s+'</option>'}).join('')+'</select></label>';
  return'<section class="card"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+rows.length+'</b> paket</span><span>Ongkir <b>'+rp(sum(rows,function(p){return p.ongkir}))+'</b></span><span>'+periodName()+'</span></div>'+f+dlBtns('paket')+'</div><div style="margin-top:12px">'+table('pkdaftar',pkCols(),rows,{empty:'Belum ada paket pada filter ini.'})+'</div></section>';
}
function viewPkBuat(){
  var has={};S.data.paket.forEach(function(p){if(p.faktur)has[p.faktur]=1});
  var fo=S.data.penjualan.filter(function(x){return!has[x.faktur]&&diffDays(TODAY,x.tgl)<=60}).sort(function(a,b){return b.tgl-a.tgl}).map(function(x){return'<option value="'+esc(x.faktur)+'" data-pel="'+esc(x.pelanggan)+'">'+esc(x.faktur+' - '+x.pelanggan+' ('+fd(x.tgl)+')')+'</option>'}).join('');
  var form=formCard('pkForm','Buat paket pengiriman',
    inp('bTgl','Tanggal kirim','type="date" required value="'+iso(TODAY)+'"')+sel('bFak','Faktur penjualan','<option value="">Tanpa faktur</option>'+fo,'wide')+
    inp('bPel','Pelanggan / penerima','required autocomplete="off"','wide')+inp('bKota','Kota tujuan','required autocomplete="off" list="dlKota"')+'<datalist id="dlKota">'+KOTA.map(function(k){return'<option value="'+k+'">'}).join('')+'</datalist>'+
    sel('bKurir','Kurir',KURIR.map(function(k){return'<option>'+esc(k)+'</option>'}).join(''))+sel('bLay','Layanan',LAYANAN.map(function(k){return'<option>'+k+'</option>'}).join(''))+
    inp('bBerat','Berat (kg)','type="number" min="0" step="0.5" value="1"')+inp('bOng','Ongkir (Rp)','type="number" min="0" step="500" value="0"')+
    sel('bTg','Ongkir ditanggung','<option>Perusahaan</option><option>Pelanggan</option>')+sel('bAkun','Dibayar dari',cashOptions())+
    inp('bResi','No resi','autocomplete="off" placeholder="Kosongkan untuk dibuat otomatis"')+inp('bKet','Catatan','autocomplete="off"','wide'),
    'Simpan','Estimasi tiba dihitung dari layanan (Express 1, Reguler 3, Cargo 5 hari). Ongkir yang ditanggung perusahaan otomatis dicatat sebagai kas keluar dan jurnal Beban Transportasi (6400). Riwayat pelacakan pertama (Dikemas) dibuat otomatis.','s12');
  return'<div class="grid">'+form+'</div>';
}
function lcStamp(o){
  var w=nowStamp(),by=curUserName();
  if(S.demo||(S.idx.Lacak&&S.idx.Lacak.waktu!==undefined)){o.waktu=w;o.oleh=by}else o.ket=(o.ket?o.ket+' ':'')+'['+w+' oleh '+by+']';
  return o;
}
function lcBukti(o,b){if(!b)return o;if(S.demo||(S.idx.Lacak&&S.idx.Lacak.bukti!==undefined))o.bukti=b;else o.ket=(o.ket?o.ket+' ':'')+'Bukti: '+b;return o}
function linkify(t){return esc(t).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')}
function pkBad(){return S.data.paket.filter(function(p){return p.status==='Bermasalah'}).sort(function(a,b){return a.tgl-b.tgl})}
function pkLog(resi){var L=S.data.lacak.map(function(x,i){return{x:x,i:i}}).filter(function(e){return e.x.resi===resi});L.sort(function(a,b){return(a.x.tgl-b.x.tgl)||(a.i-b.i)});return L.map(function(e){return e.x})}
function cekResiUrl(r){return'https://cekresi.com/?noresi='+encodeURIComponent(String(r||'').trim())}
function viewPkLacak(){
  var L=S.data.paket.slice().sort(function(a,b){return(pkOpen(b)-pkOpen(a))||(b.tgl-a.tgl)});
  if(!S.pkResi||!L.some(function(p){return p.resi===S.pkResi}))S.pkResi=L[0]?L[0].resi:'';
  var p=L.find(function(x){return x.resi===S.pkResi});
  var pick='<section class="card s12"><div class="form-grid">'+sel('pkSel','No resi',L.map(function(x){return'<option value="'+esc(x.resi)+'"'+(x.resi===S.pkResi?' selected':'')+'>'+esc(x.resi+' - '+x.pelanggan+' ('+x.status+')')+'</option>'}).join('')||'<option value="">Belum ada paket</option>','wide')+'</div></section>';
  if(!p)return'<div class="grid">'+pick+'</div>';
  var log=pkLog(p.resi),tl='<ol class="tl">'+(log.length?log.map(function(l){return'<li><span class="tlt">'+esc(fd(l.tgl))+'</span><div><b>'+esc(l.status==='Bermasalah'?'Bermasalah (Gagal Antar)':l.status)+'</b> <span class="dim">'+esc(l.lokasi)+'</span><br><span>'+linkify(l.ket)+'</span>'+(l.bukti?'<br><a href="'+esc(l.bukti)+'" target="_blank" rel="noopener">Lihat bukti</a>':'')+(l.waktu?'<br><small class="dim">Diperbarui '+esc(l.waktu)+(l.oleh?' oleh '+esc(l.oleh):'')+'</small>':'')+'</div></li>'}).join(''):'<li><span class="dim">Belum ada riwayat pelacakan.</span></li>')+'</ol>';
  var info='<section class="card s6"><div class="cardhead"><h2>'+esc(p.resi)+'</h2>'+pkChip(p)+' '+nxLink(cekResiUrl(p.resi),'Cek di kurir')+'</div><div class="sumline" style="margin-top:8px"><span>'+esc(p.kurir+' '+p.layanan)+'</span><span>'+esc(p.pelanggan+', '+p.tujuan)+'</span></div><div class="sumline"><span>Dikirim <b>'+esc(fd(p.tgl))+'</b></span><span>Estimasi <b>'+esc(p.est?fd(p.est):'-')+'</b></span>'+(p.tglTerima?'<span>Diterima <b>'+esc(fd(p.tglTerima))+'</b></span>':'')+'</div><div class="sumline"><span>Faktur '+esc(p.faktur||'-')+'</span><span>'+nf.format(p.berat)+' kg</span><span>Ongkir '+rp(p.ongkir)+'</span></div><h3 style="margin:14px 0 6px;font-size:13px">Riwayat pelacakan</h3>'+tl+'</section>';
  var pcx=pcByResi()[String(p.resi).toLowerCase()];
  if(pcx)info=info.replace(/<\/section>$/,'<div class="sumline" style="margin-top:8px"><span>Pencairan COD: <b>'+rp(pcBersih(pcx))+'</b> cair '+esc(fd(pcx.tglCair))+'</span><span>Grand total '+rp(pcx.total)+'</span></div></section>');
  var nx=PK_ST.filter(function(s){return s!==p.status}),locked=p.status==='Diterima';
  var form=locked?'<section class="card s6"><div class="cardhead"><h2>Perbarui status</h2>'+chip('Terkunci','ok')+'</div><p class="hint">Paket ini sudah <b>Diterima</b>'+(p.tglTerima?' pada '+esc(fd(p.tglTerima)):'')+(p.penerima?' oleh '+esc(p.penerima):'')+'. Setelah berhasil diterima, status tidak bisa diubah lagi. Riwayat pembaruan ada di samping.</p></section>':
  formCard('pkTrackForm','Perbarui status',
    '<input type="hidden" id="tResi" value="'+esc(p.resi)+'">'+sel('tSt','Status baru',nx.map(function(s){return'<option value="'+s+'"'+(((p.status==='Dikemas'&&s==='Dikirim')||(p.status==='Dikirim'&&s==='Transit')||(p.status==='Transit'&&s==='Diterima')||(p.status==='Bermasalah'&&s==='Transit'))?' selected':'')+'>'+(s==='Bermasalah'?'Bermasalah (Gagal Antar)':s)+'</option>'}).join(''))+
    inp('tTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+inp('tLok','Lokasi','autocomplete="off" placeholder="'+esc('Hub '+p.tujuan)+'"','wide')+inp('tPen','Penerima (jika Diterima)','autocomplete="off"','wide')+inp('tKet','Keterangan (wajib bila Gagal Antar atau Retur)','autocomplete="off"','wide')+inp('tBukti','Tautan bukti foto atau dokumen (opsional)','autocomplete="off" placeholder="https://..."','wide'),
    'Simpan','Status paket diperbarui dan satu baris riwayat ditambahkan lengkap dengan tanggal, jam, dan nama pengubah. Paket Gagal Antar masih bisa diperbarui (antar ulang atau diterima). Setelah Diterima status terkunci dan tidak bisa diubah lagi.','s6');
  var badL=pkMasalah(S.data,null,null).filter(function(x){return x.hasil==='Masih gagal antar'}).sort(function(a,b){return a.tglGagal-b.tglGagal});
  var badCols=[{k:'resi',l:'No resi',v:function(x){return x.p.resi},f:function(x){return'<b>'+esc(x.p.resi)+'</b><br><small class="dim">'+esc(x.p.kurir)+'</small>'},nw:1},{k:'pel',l:'Pelanggan',v:function(x){return x.p.pelanggan},f:function(x){return esc(x.p.pelanggan)+'<br><small class="dim">'+esc(x.p.tujuan||'')+'</small>'}},
    {k:'hr',l:'Gagal sejak',al:'r',n:1,v:function(x){return diffDays(TODAY,x.tglGagal)},f:function(x){var d=diffDays(TODAY,x.tglGagal);return d>=2?'<b style="color:var(--crit,#c0392b)">'+d+' hari</b>':d+' hari'}},{k:'als',l:'Alasan',v:function(x){return x.alasan},dim:1},
    {k:'a',l:'',ns:1,v:function(){return 0},f:function(x){var pj=S.data.penjualan.find(function(y){return y.faktur===x.p.faktur&&y.hp}),hp=pj?pj.hp:nxHpOf(x.p.pelanggan),tx='Halo '+x.p.pelanggan+', paket Anda ('+x.p.resi+', '+x.p.kurir+') belum berhasil kami antar. Mohon konfirmasi alamat dan nomor yang bisa dihubungi agar paket bisa diantar ulang. Terima kasih.';
      return'<button type="button" class="btn sm'+(x.p.resi===p.resi?' primary':'')+'" data-act="pk-pick" data-r="'+esc(x.p.resi)+'">Perbarui</button> '+nxLink(cekResiUrl(x.p.resi),'Cek resi')+' '+(hp?nxLink(nxWa(hp,tx),'WhatsApp')+' ':'')+'<button type="button" class="btn sm" data-act="cp-msg" data-t="'+esc(tx)+'">Salin pesan</button>'}}];
  var badCard=badL.length?'<section class="card s12"><h2>Paket Gagal Antar ('+badL.length+')</h2><p class="hint">Hubungi pelanggan, lalu perbarui statusnya. Yang lebih dari 1 hari belum di-follow up ditandai merah.</p>'+table('pkbad',badCols,badL,{nosort:true})+'</section>':'';
  return'<div class="grid">'+badCard+pick+form+info+'</div>';
}
function viewPkKurir(){
  var r=range(),L=kurirStats(S.data,r[0],r[1],TODAY).filter(function(x){return!S.fx.kurir||x.kurir===S.fx.kurir}),MG=pkMasalahSum(pkMasalah(S.data,r[0],r[1],null)).kurir;
  var cols=[{k:'kurir',l:'Kurir',v:function(x){return x.kurir}},
    {k:'n',l:'Paket',al:'r',n:1,v:function(x){return x.n},f:function(x){return String(x.n)}},{k:'terima',l:'Diterima',al:'r',n:1,v:function(x){return x.terima},f:function(x){return String(x.terima)}},
    {k:'tp',l:'Tepat waktu',al:'r',n:1,v:function(x){return x.terima?x.tepat/x.terima:-1},f:function(x){return x.terima?Math.round(x.tepat/x.terima*100)+'%':'-'}},
    {k:'hr',l:'Rata-rata hari',al:'r',n:1,v:function(x){return x.terima?x.hari/x.terima:0},f:function(x){return x.terima?dec(x.hari/x.terima):'-'}},
    {k:'tl',l:'Terlambat',al:'r',n:1,v:function(x){return x.telat},f:function(x){return String(x.telat)}},{k:'ms',l:'Bermasalah',al:'r',n:1,v:function(x){return x.masalah},f:function(x){return String(x.masalah)}},
    {k:'ga',l:'Pernah gagal antar',al:'r',n:1,v:function(x){return(MG[x.kurir]||{n:0}).n},f:function(x){var g=(MG[x.kurir]||{n:0}).n;return g+(x.n?' <small class="dim">('+Math.round(g/x.n*100)+'%)</small>':'')}},
    {k:'rt',l:'Retur',al:'r',n:1,v:function(x){return x.retur},f:function(x){return String(x.retur)}},{k:'ong',l:'Ongkir',al:'r',n:1,v:function(x){return x.ongkir},f:function(x){return rp(x.ongkir)}}];
  var bars=L.filter(function(x){return x.terima}).map(function(x){var p=Math.round(x.tepat/x.terima*100);return{l:x.kurir,v:p,t:p+'%',c:p>=80?'var(--ok)':p>=60?'var(--c3)':'var(--crit)'}});
  return'<div class="grid"><section class="card s12"><div class="cardhead ctl"><h2>Kinerja kurir</h2><span class="note">'+periodName()+'</span>'+dlBtns('kurir')+'</div><div style="margin-top:12px">'+table('pkkurir',cols,L,{empty:'Belum ada paket pada periode ini.'})+'</div></section>'+
    '<section class="card s6"><h2>Ketepatan waktu</h2>'+hbars(bars,{empty:'Belum ada paket diterima pada periode ini.'})+'</section>'+
    '<section class="card s6"><h2>Persentase pernah gagal antar</h2>'+hbars(L.filter(function(x){return x.n}).map(function(x){var g=(MG[x.kurir]||{n:0}).n,p=Math.round(g/x.n*100);return{l:x.kurir,v:p,t:p+'% ('+g+')',c:p<=5?'var(--ok)':p<=10?'var(--c3)':'var(--crit)'}}),{empty:'Belum ada paket pada periode ini.'})+'</section></div>';
}
function onPk(){
  var tgl=pdate(v('bTgl')),fak=v('bFak'),pel=v('bPel').trim(),kota=v('bKota').trim(),k=v('bKurir'),ly=v('bLay'),br=+v('bBerat')||0,ong=Math.round(num(v('bOng'))),tg=v('bTg'),ak=v('bAkun');
  if(!tgl||!pel||!kota)return fail('pkForm','Lengkapi tanggal, pelanggan, dan kota tujuan.');
  if(!S.demo&&(!S.idx.Paket||!S.idx.Lacak))return fail('pkForm','Sheet Paket atau Lacak belum ada. Pilih "Siapkan sheet kosong" di panel Sumber data lebih dulu.');
  var resi=v('bResi').trim().toUpperCase();
  if(!resi){var base=KURIR_KODE[k]+iso(tgl).slice(2).replace(/-/g,'');resi=base+pad(S.data.paket.filter(function(p){return p.resi.indexOf(base)===0}).length+1,3)}
  if(S.data.paket.some(function(p){return p.resi===resi}))return fail('pkForm','No resi '+resi+' sudah ada.');
  var ap=[['Paket',[{tgl:tgl,resi:resi,faktur:fak,pelanggan:pel,tujuan:kota,kurir:k,layanan:ly,berat:br,ongkir:ong,status:'Dikemas',est:pkEst(tgl,ly),tglTerima:null,penerima:'',tanggung:tg,ket:v('bKet').trim()}]],['Lacak',[lcStamp({tgl:tgl,resi:resi,status:'Dikemas',lokasi:'Gudang Utama',ket:'Paket dibuat'+(fak?' untuk faktur '+fak:'')+'.'})]]];
  if(ong>0&&tg==='Perusahaan'){var ket='Ongkir '+resi+' - '+pel;ap.push(['Kas',[{tgl:tgl,ket:ket,jenis:'Keluar',akun:accName(ak),jumlah:ong}]]);ap.push(['Jurnal',jLines(tgl,ket,[['6400',ong,0],[ak,0,ong]])])}
  commit('pkForm',{appends:ap,ok:'Paket '+resi+' dibuat'+(ong>0&&tg==='Perusahaan'?', ongkir '+rp(ong)+' dijurnal':'')+'.',after:function(){S.pkResi=resi}});
}
function onPkTrack(){
  var p=S.data.paket.find(function(x){return x.resi===v('tResi')}),tgl=pdate(v('tTgl')),st=v('tSt'),ket=v('tKet').trim();
  if(!p||!tgl)return fail('pkTrackForm','Pilih paket dan tanggal.');
  if(p.status==='Diterima')return fail('pkTrackForm','Paket sudah Diterima, status tidak bisa diubah lagi.');
  if((st==='Bermasalah'||st==='Retur')&&!ket)return fail('pkTrackForm','Isi keterangan (alasan gagal antar atau retur).');
  var bukti=v('tBukti').trim();if(bukti&&!/^https?:\/\/\S+$/i.test(bukti))return fail('pkTrackForm','Tautan bukti harus diawali http:// atau https:// tanpa spasi.');
  if(!S.demo&&(!S.idx.Paket||!S.idx.Lacak))return fail('pkTrackForm','Sheet Paket atau Lacak belum ada. Pilih "Siapkan sheet kosong" di panel Sumber data lebih dulu.');
  var ups=[{sheet:'Paket',obj:p,field:'status',value:st}],pen=v('tPen').trim();
  if(st==='Diterima'){ups.push({sheet:'Paket',obj:p,field:'tglTerima',value:tgl});ups.push({sheet:'Paket',obj:p,field:'penerima',value:pen||p.pelanggan})}
  if((st==='Bermasalah'||st==='Retur')&&ket)ups.push({sheet:'Paket',obj:p,field:'ket',value:ket});
  commit('pkTrackForm',{appends:[['Lacak',[lcStamp(lcBukti({tgl:tgl,resi:p.resi,status:st,lokasi:v('tLok').trim()||p.tujuan,ket:ket||(st==='Diterima'?'Diterima oleh '+(pen||p.pelanggan)+'.':'')},bukti))]]],updates:ups,ok:'Status '+p.resi+' menjadi '+st+'.'});
}
/* ---------- Rekap periodik ---------- */
function viewRekap(){
  var g=S.rekapGran,r=range(),from=r[0]||rekapFrom(S.data),D=S.data;
  var res=from?rekapBuild(D,from,r[1],g):{rows:[],tot:{fak:0,jual:0,beli:0,lk:0,beban:0,lb:0,kin:0,kout:0,paket:0}},T=res.tot;
  var mx=rekapMatrix(D,TODAY);
  var mcols=[{k:'l',l:'Keterangan',v:function(x){return x[0]}}].concat(mx.map(function(p,i){return{k:'p'+i,l:p.l,al:'r',n:1,v:function(){return 0},f:function(x){var a=p.t[x[1]];return x[2]===2?fmtRoas(a):x[2]?String(a):rp(a)}}}));
  var mt=table('rekapM',mcols,REK_M,{nosort:true});
  var items=res.rows.slice(-14).map(function(b){return{l:b.label,v:Math.max(0,b.jual),t:rpShort(b.jual),c:'var(--c1)'}});
  var cols=[{k:'label',l:'Periode',v:function(b){return b.key},f:function(b){return esc(b.label)},nw:1},{k:'fak',l:'Faktur',al:'r',n:1,v:function(b){return b.fak},f:function(b){return String(b.fak)}}]
    .concat(REK_COLS.map(function(c){return{k:c[0],l:c[1],al:'r',n:1,v:function(b){return b[c[0]]},f:function(b){return c[0]==='paket'?String(b.paket):rp(b[c[0]])}}}));
  var gs='<label class="inl" for="rekapGran">Rincian <select id="rekapGran">'+GRAN.map(function(x){return'<option value="'+x[0]+'"'+(x[0]===g?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></label>';
  return'<div class="grid"><section class="card s12"><div class="cardhead ctl"><h2>Ringkasan harian sampai tahunan</h2><span class="note">per '+esc(fd(TODAY))+'</span>'+dlBtns('rekap')+'</div><div style="margin-top:12px">'+mt+'</div>'+
    '<p class="hint" style="margin-top:8px">Hari ini, minggu ini (mulai Senin), bulan ini, kuartal ini, dan tahun ini selalu dihitung dari tanggal hari ini. Rincian di bawah mengikuti periode di atas.</p></section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Rincian '+esc((GRAN.filter(function(x){return x[0]===g})[0]||GRAN[2])[1].toLowerCase())+'</h2>'+gs+'</div><div class="sumline" style="margin-top:8px"><span><b>'+res.rows.length+'</b> periode</span><span>Penjualan <b>'+rp(T.jual)+'</b></span><span>Laba bersih <b>'+rp(T.lb)+'</b></span><span>'+periodName()+'</span></div>'+
    '<h3 style="margin:12px 0 6px;font-size:13px">Penjualan per periode'+(res.rows.length>14?' (14 terakhir)':'')+'</h3>'+hbars(items,{empty:'Belum ada data pada periode ini.'})+
    '<div style="margin-top:14px">'+table('rekap',cols,res.rows,{nosort:true,empty:'Belum ada data pada periode ini.'})+'</div></section></div>';
}
/* ---------- Marketing: brand, target, spending, ROAS ---------- */
function brandNames(){var set={};S.data.brand.forEach(function(b){set[b.nama]=1});S.data.target.forEach(function(t){if(t.brand)set[t.brand]=1});S.data.iklan.forEach(function(t){if(t.brand)set[t.brand]=1});return Object.keys(set).sort()}
function brandOpts(sel0){return brandNames().map(function(n){return'<option'+(n===sel0?' selected':'')+'>'+esc(n)+'</option>'}).join('')}
function brandOfSale(x){return brandOfKat(S.data,x.kategori)}
function capChip(p,lowGood){
  if(p==null)return chip('Belum ada target','');
  var good=lowGood?p<=100:p>=100,mid=lowGood?p<=115:p>=80;
  return chip(Math.round(p)+'%',good?'ok':mid?'warn':'crit');
}
function roasChip(r,t){
  if(!(r>0))return'<span class="dim">-</span>';
  return esc(fmtRoas(r))+(t>0?' '+chip(r>=t?'Capai':r>=t*0.8?'Hampir':'Di bawah',r>=t?'ok':r>=t*0.8?'warn':'crit'):'');
}
function mkRange(){var r=range();return{from:r[0]||rekapFrom(S.data),to:r[1]}}
function viewJualBrand(){
  var r=range(),g=S.rekapGran,res=jualBrand(S.data,r[0]||rekapFrom(S.data),r[1],g,S.fx.brand),T=res.tot;
  var gname=(GRAN.filter(function(x){return x[0]===g})[0]||GRAN[2])[1];
  var kp='<div class="kpis">'+kpi('Penjualan',rpShort(T.jual),'<span>'+periodName()+'</span>')+kpi('Faktur',nf.format(T.fak),'<span>'+nf.format(T.qty)+' unit</span>')+
    kpi('Brand terbesar',res.list.length&&T.jual>0?esc(res.list.slice().sort(function(a,b){return b.jual-a.jual})[0].brand):'-','<span>'+(T.jual>0?Math.round(res.list.slice().sort(function(a,b){return b.jual-a.jual})[0].porsi)+'% dari total':'')+'</span>')+'</div>';
  var cols=[{k:'brand',l:'Brand',v:function(x){return x.brand}},{k:'fak',l:'Faktur',al:'r',n:1,v:function(x){return x.fak},f:function(x){return String(x.fak)}},{k:'qty',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},
    {k:'jual',l:'Penjualan',al:'r',n:1,v:function(x){return x.jual},f:function(x){return rp(x.jual)}},{k:'porsi',l:'Porsi',al:'r',n:1,v:function(x){return x.porsi},f:function(x){return Math.round(x.porsi)+'%'}},{k:'avg',l:'Rata-rata per faktur',al:'r',n:1,v:function(x){return x.avg},f:function(x){return rp(Math.round(x.avg))}}];
  var kc=[{k:'brand',l:'Brand',v:function(x){return x.brand}},{k:'kat',l:'Kategori',v:function(x){return x.kat}},{k:'fak',l:'Faktur',al:'r',n:1,v:function(x){return x.fak},f:function(x){return String(x.fak)}},{k:'qty',l:'Qty',al:'r',n:1,v:function(x){return x.qty},f:function(x){return nf.format(x.qty)}},{k:'jual',l:'Penjualan',al:'r',n:1,v:function(x){return x.jual},f:function(x){return rp(x.jual)}}];
  var pc=[{k:'label',l:'Periode',v:function(p){return p.key},f:function(p){return esc(p.label)},nw:1}].concat(res.list.map(function(b){return{k:'b'+b.brand,l:b.brand,al:'r',n:1,v:function(p){return p.v[b.brand]||0},f:function(p){return rp(p.v[b.brand]||0)}}})).concat([{k:'tot',l:'Total',al:'r',n:1,v:function(p){return p.tot},f:function(p){return'<b>'+rp(p.tot)+'</b>'}}]);
  var gs='<label class="inl" for="rekapGran">Rincian <select id="rekapGran">'+GRAN.map(function(x){return'<option value="'+x[0]+'"'+(x[0]===g?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></label>';
  var bars=res.list.map(function(b,i){return{l:b.brand,v:Math.max(0,b.jual),t:rpShort(b.jual)+' · '+Math.round(b.porsi)+'%',c:'var(--c'+(i%3+1)+')'}});
  return'<div class="grid"><div class="s12">'+kp+'</div>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Penjualan per brand</h2>'+dlBtns('jualbrand')+'</div><div style="margin-top:12px">'+hbars(bars,{empty:'Belum ada penjualan pada periode ini.'})+'</div><div style="margin-top:14px">'+table('jbrand',cols,res.list,{nosort:true,empty:'Belum ada brand. Isi menu Marketing, Brand.'})+'</div></section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Per kategori produk</h2></div><div style="margin-top:12px">'+table('jbkat',kc,res.kat,{nosort:true,empty:'Belum ada penjualan pada periode ini.'})+'</div></section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Tren '+esc(gname.toLowerCase())+' per brand</h2>'+gs+'</div><div style="margin-top:12px">'+table('jbtren',pc,res.periods,{nosort:true,empty:'Belum ada penjualan pada periode ini.'})+'</div></section></div>';
}
function viewMkDash(){
  var R0=mkRange(),M=mkStats(S.data,R0.from,R0.to,S.fx.brand),T=M.tot;
  var kp='<div class="kpis">'+kpi('Penjualan vs target',rpShort(T.jual),'<span>Target '+rpShort(T.tJual)+' · '+pctTxt(pctOf(T.jual,T.tJual))+'</span>',T.tJual>0&&T.jual<T.tJual*0.8)+
    kpi('Spending iklan',rpShort(T.spend),'<span>Budget '+rpShort(T.tSpend)+' · '+pctTxt(pctOf(T.spend,T.tSpend))+'</span>',T.tSpend>0&&T.spend>T.tSpend*1.15)+
    kpi('ROAS iklan',fmtRoas(T.roas),'<span>Target '+fmtRoas(T.tRoas)+'</span>',T.tRoas>0&&T.roas<T.tRoas*0.8)+
    kpi('ROAS total penjualan',fmtRoas(T.roasB),'<span>Semua penjualan brand / spending</span>')+'</div>';
  function bars(fn,lowGood){return hbars(M.list.map(function(r){var p=fn(r);return{l:r.brand,v:p==null?0:p,t:p==null?'Belum ada target':Math.round(p)+'%',c:(lowGood?(p!=null&&p<=100?'var(--ok)':p!=null&&p<=115?'var(--c3)':'var(--crit)'):(p!=null&&p>=100?'var(--ok)':p!=null&&p>=80?'var(--c3)':'var(--crit)'))}}),{empty:'Belum ada brand. Tambahkan di menu Brand.'})}
  var rows=M.list.map(function(r){return'<tr><th scope="row">'+esc(r.brand)+'</th><td class="r n">'+rp(r.jual)+'</td><td class="r n">'+rp(r.spend)+'</td><td class="r n">'+esc(fmtRoas(r.roas))+'</td></tr>'}).join('');
  return'<div class="grid"><div class="s12">'+kp+'</div>'+
    '<section class="card s4"><h2>Capaian target penjualan</h2>'+bars(function(r){return pctOf(r.jual,r.tJual)},false)+'</section>'+
    '<section class="card s4"><h2>Pemakaian budget spending</h2>'+bars(function(r){return pctOf(r.spend,r.tSpend)},true)+'</section>'+
    '<section class="card s4"><h2>ROAS dibanding target</h2>'+bars(function(r){return r.tRoas>0&&r.roas>0?r.roas/r.tRoas*100:null},false)+'</section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Ringkasan per brand</h2><span class="note">'+periodName()+'</span>'+dlBtns('brand')+'</div><p class="hint">Target dijumlahkan penuh untuk setiap bulan yang tersentuh periode, sedangkan realisasi dihitung sampai periode berakhir.'+(T.other>0?' Penjualan tanpa brand: '+rp(T.other)+' (kategori belum dipetakan di menu Brand).':'')+'</p></section></div>';
}
function viewMkTarget(){
  var form=formCard('targetForm','Atur target brand',
    sel('tgBrand','Brand',brandOpts(''),'')+inp('tgBulan','Bulan','type="month" required value="'+TODAY.getFullYear()+'-'+pad(TODAY.getMonth()+1)+'"')+
    inp('tgJual','Target penjualan (Rp, sebelum PPN)','type="number" min="0" step="100000" required')+inp('tgSpend','Target spending iklan (Rp)','type="number" min="0" step="100000" required')+inp('tgRoas','Target ROAS (x)','type="number" min="0" step="0.1" required placeholder="Contoh 5"'),
    'Simpan target','Satu target per brand per bulan. Jika brand dan bulan sudah ada, nilainya diperbarui. Realisasi penjualan diambil otomatis dari sheet Penjualan lewat pemetaan kategori di menu Brand, spending dan omzet iklan dari menu Spending Iklan.','s12');
  var r=range(),cache={};
  var rows=S.data.target.filter(function(t){if(S.fx.brand&&t.brand!==S.fx.brand)return false;var m=monthStart(t.tgl),me=new Date(m.getFullYear(),m.getMonth()+1,1);return(!r[1]||m<r[1])&&(!r[0]||me>r[0])});
  function st(t){var m=monthStart(t.tgl),k=iso(m)+'|'+t.brand;if(!cache[k]){var me=new Date(m.getFullYear(),m.getMonth()+1,1),x=mkStats(S.data,m,me).list.filter(function(z){return z.brand===t.brand})[0];cache[k]=x||{jual:0,spend:0,omz:0,roas:0}}return cache[k]}
  var cols=[{k:'tgl',l:'Bulan',v:function(t){return t.tgl},f:function(t){return esc(BULAN[t.tgl.getMonth()]+' '+t.tgl.getFullYear())},nw:1},{k:'brand',l:'Brand',v:function(t){return t.brand}},
    {k:'tj',l:'Target penjualan',al:'r',n:1,v:function(t){return t.jual},f:function(t){return rp(t.jual)}},{k:'rj',l:'Realisasi',al:'r',n:1,v:function(t){return st(t).jual},f:function(t){return rp(st(t).jual)}},
    {k:'pj',l:'Capaian',al:'r',v:function(t){return t.jual?st(t).jual/t.jual:0},f:function(t){return capChip(pctOf(st(t).jual,t.jual),false)}},
    {k:'ts',l:'Target spending',al:'r',n:1,v:function(t){return t.spend},f:function(t){return rp(t.spend)}},{k:'rs',l:'Spending',al:'r',n:1,v:function(t){return st(t).spend},f:function(t){return rp(st(t).spend)}},
    {k:'ps',l:'Pemakaian',al:'r',v:function(t){return t.spend?st(t).spend/t.spend:0},f:function(t){return capChip(pctOf(st(t).spend,t.spend),true)}},
    {k:'tr',l:'Target ROAS',al:'r',n:1,v:function(t){return t.roas},f:function(t){return esc(fmtRoas(t.roas))}},{k:'rr',l:'ROAS',al:'r',v:function(t){return st(t).roas},f:function(t){return roasChip(st(t).roas,t.roas)}},editCol('Target')];
  return'<div class="grid">'+form+'<section class="card s12"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+rows.length+'</b> target</span><span>'+periodName()+'</span></div>'+dlBtns('brand')+'</div><div style="margin-top:12px">'+table('mktarget',cols,rows,{empty:'Belum ada target pada periode ini. Isi lewat formulir di atas.'})+'</div></section></div>';
}
function viewMkIklan(){
  var form=formCard('iklanForm','Catat spending iklan',
    inp('ikTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+sel('ikBrand','Brand',brandOpts(''))+sel('ikPlat','Platform',PLATFORM.map(function(p){return'<option>'+p+'</option>'}).join(''))+
    inp('ikSpend','Spending (Rp)','type="number" min="0" step="1" required')+inp('ikOmz','Omzet dari iklan (Rp)','type="number" min="0" step="1000" value="0"')+inp('ikKet','Keterangan','autocomplete="off"','wide'),
    'Simpan','Jika platform punya Saldo Iklan, spending otomatis memotong saldo (Dr 6800, Cr 1270). Jika tidak, dicatat sebagai kas keluar dan jurnal Dr 6800, Cr Bank (1200). Omzet dari iklan diisi dari laporan platform dan dipakai untuk menghitung ROAS.','s12');
  var r=range(),rows=S.data.iklan.filter(function(x){return inRng(x.tgl,r[0],r[1])&&(!S.fx.brand||x.brand===S.fx.brand)&&(!S.fx.platform||x.platform===S.fx.platform)&&qmatch(x.no,x.brand,x.platform,x.ket)});
  var sp=sum(rows,function(x){return x.spend}),om=sum(rows,function(x){return x.omz});
  var cols=[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No',v:function(x){return x.no},nw:1},{k:'brand',l:'Brand',v:function(x){return x.brand}},{k:'pl',l:'Platform',v:function(x){return x.platform}},
    {k:'sp',l:'Spending',al:'r',n:1,v:function(x){return x.spend},f:function(x){return rp(x.spend)}},{k:'om',l:'Omzet iklan',al:'r',n:1,v:function(x){return x.omz},f:function(x){return rp(x.omz)}},
    {k:'ro',l:'ROAS',al:'r',n:1,v:function(x){return x.spend?x.omz/x.spend:0},f:function(x){return esc(fmtRoas(x.spend?x.omz/x.spend:0))}},editCol('Iklan')];
  return'<div class="grid">'+form+'<section class="card s12"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+rows.length+'</b> baris</span><span>Spending <b>'+rp(sp)+'</b></span><span>Omzet iklan <b>'+rp(om)+'</b></span><span>ROAS <b>'+esc(fmtRoas(sp?om/sp:0))+'</b></span><span>'+periodName()+'</span></div>'+dlBtns('iklan')+'</div><div style="margin-top:12px">'+table('mkiklan',cols,rows,{empty:'Belum ada spending iklan pada periode ini.'})+'</div></section></div>';
}
function viewMkKinerja(){
  var R0=mkRange(),M=mkStats(S.data,R0.from,R0.to,S.fx.brand);
  var cols=[{k:'brand',l:'Brand',v:function(r){return r.brand}},
    {k:'tj',l:'Target penjualan',al:'r',n:1,v:function(r){return r.tJual},f:function(r){return rp(r.tJual)}},{k:'j',l:'Penjualan',al:'r',n:1,v:function(r){return r.jual},f:function(r){return rp(r.jual)}},
    {k:'pj',l:'Capaian',al:'r',v:function(r){return r.tJual?r.jual/r.tJual:0},f:function(r){return capChip(pctOf(r.jual,r.tJual),false)}},
    {k:'ts',l:'Budget spending',al:'r',n:1,v:function(r){return r.tSpend},f:function(r){return rp(r.tSpend)}},{k:'s',l:'Spending',al:'r',n:1,v:function(r){return r.spend},f:function(r){return rp(r.spend)}},
    {k:'ps',l:'Pemakaian',al:'r',v:function(r){return r.tSpend?r.spend/r.tSpend:0},f:function(r){return capChip(pctOf(r.spend,r.tSpend),true)}},
    {k:'tr',l:'Target ROAS',al:'r',n:1,v:function(r){return r.tRoas},f:function(r){return esc(fmtRoas(r.tRoas))}},{k:'r',l:'ROAS iklan',al:'r',v:function(r){return r.roas},f:function(r){return roasChip(r.roas,r.tRoas)}},
    {k:'rb',l:'ROAS total',al:'r',n:1,v:function(r){return r.roasB},f:function(r){return esc(fmtRoas(r.roasB))}}];
  var pr=[];M.list.forEach(function(b){Object.keys(b.plat).forEach(function(k){if(S.fx.platform&&k!==S.fx.platform)return;pr.push({brand:b.brand,platform:k,spend:b.plat[k].spend,omz:b.plat[k].omz,t:b.tRoas})})});
  var pc=[{k:'brand',l:'Brand',v:function(r){return r.brand}},{k:'pl',l:'Platform',v:function(r){return r.platform}},{k:'s',l:'Spending',al:'r',n:1,v:function(r){return r.spend},f:function(r){return rp(r.spend)}},{k:'o',l:'Omzet iklan',al:'r',n:1,v:function(r){return r.omz},f:function(r){return rp(r.omz)}},
    {k:'r',l:'ROAS',al:'r',v:function(r){return r.spend?r.omz/r.spend:0},f:function(r){return roasChip(r.spend?r.omz/r.spend:0,r.t)}}];
  return'<div class="grid"><section class="card s12"><div class="cardhead ctl"><h2>Kinerja per brand</h2><span class="note">'+periodName()+'</span>'+dlBtns('brand')+'</div><div style="margin-top:12px">'+table('mkkin',cols,M.list,{empty:'Belum ada brand.'})+'</div></section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>ROAS per brand dan platform</h2>'+dlBtns('iklan')+'</div><div style="margin-top:12px">'+table('mkplat',pc,pr,{empty:'Belum ada spending iklan pada periode ini.'})+'</div></section></div>';
}
function viewMkBrand(){
  var R0=mkRange(),M=mkStats(S.data,R0.from,R0.to,S.fx.brand),by={};M.list.forEach(function(r){by[r.brand]=r});
  var rows=S.data.brand.filter(function(b){return qmatch(b.kode,b.nama,b.kategori,b.pic)});
  var cols=[{k:'kode',l:'Kode',v:function(b){return b.kode},nw:1},{k:'nama',l:'Brand',v:function(b){return b.nama}},{k:'kat',l:'Kategori produk',v:function(b){return b.kategori}},{k:'pic',l:'Penanggung jawab',v:function(b){return b.pic}},
    {k:'j',l:'Penjualan periode',al:'r',n:1,v:function(b){return by[b.nama]?by[b.nama].jual:0},f:function(b){return rp(by[b.nama]?by[b.nama].jual:0)}},editCol('Brand')];
  var un={};S.data.penjualan.forEach(function(x){if(x.kategori&&!brandOfSale(x))un[x.kategori]=1});var ul=Object.keys(un);
  var form=formCard('brandForm','Tambah brand',
    inp('brKode','Kode','required autocomplete="off" value="'+esc(nextNo(S.data.brand,'kode','BRD-',3))+'"')+inp('brNama','Nama brand','required autocomplete="off"')+
    inp('brKat','Kategori produk (pisahkan koma)','required autocomplete="off" list="dlKat" placeholder="Contoh Alat Tulis, Furnitur"','wide')+'<datalist id="dlKat">'+categories().map(function(c){return'<option value="'+esc(c)+'">'}).join('')+'</datalist>'+inp('brPic','Penanggung jawab','autocomplete="off"','wide'),
    'Simpan','Penjualan masuk ke sebuah brand lewat kategori produknya. Satu kategori sebaiknya hanya di satu brand.','s12');
  return'<div class="grid"><section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> brand</span></div>'+(ul.length?'<p class="msg err">Kategori belum dipetakan ke brand: '+esc(ul.join(', '))+'.</p>':'')+table('mkbrand',cols,rows,{empty:'Belum ada brand. Tambahkan lewat formulir di bawah.'})+'</section>'+form+'</div>';
}
function mkReady(fid,sheets){
  if(!S.demo){var miss=sheets.filter(function(s){return!S.idx[s]});if(miss.length){fail(fid,'Sheet '+miss.join(', ')+' belum ada. Pilih "Siapkan sheet kosong" di panel Sumber data lebih dulu.');return false}}
  return true;
}
function onBrand(){
  var kode=v('brKode').trim(),nama=v('brNama').trim(),kat=v('brKat').trim();
  if(!kode||!nama||!kat)return fail('brandForm','Isi kode, nama, dan kategori produk.');
  if(!mkReady('brandForm',['Brand']))return;
  if(S.data.brand.some(function(b){return b.kode===kode||b.nama.toLowerCase()===nama.toLowerCase()}))return fail('brandForm','Kode atau nama brand sudah ada.');
  commit('brandForm',{appends:[['Brand',[{kode:kode,nama:nama,kategori:kat,pic:v('brPic').trim()}]]],ok:'Brand '+nama+' ditambahkan.'});
}
function onTarget(){
  var br=v('tgBrand'),m=v('tgBulan').match(/^(\d{4})-(\d{2})$/),tj=Math.round(num(v('tgJual'))),ts=Math.round(num(v('tgSpend'))),tr=+v('tgRoas');
  if(!br||!m||!(tj>=0)||!(ts>=0)||!(tr>=0)||v('tgJual')===''||v('tgSpend')===''||v('tgRoas')==='')return fail('targetForm','Lengkapi brand, bulan, target penjualan, spending, dan ROAS.');
  if(!mkReady('targetForm',['Target']))return;
  var tgl=new Date(+m[1],+m[2]-1,1),ex=S.data.target.find(function(t){return t.brand===br&&monthStart(t.tgl).getTime()===tgl.getTime()});
  if(ex)commit('targetForm',{updates:[{sheet:'Target',obj:ex,field:'jual',value:tj},{sheet:'Target',obj:ex,field:'spend',value:ts},{sheet:'Target',obj:ex,field:'roas',value:tr}],ok:'Target '+br+' '+BULAN[tgl.getMonth()]+' '+tgl.getFullYear()+' diperbarui.'});
  else commit('targetForm',{appends:[['Target',[{tgl:tgl,brand:br,jual:tj,spend:ts,roas:tr}]]],ok:'Target '+br+' '+BULAN[tgl.getMonth()]+' '+tgl.getFullYear()+' disimpan.'});
}
function onIklan(){
  var tgl=pdate(v('ikTgl')),br=v('ikBrand'),pl=v('ikPlat'),sp=Math.round(num(v('ikSpend'))),om=Math.round(num(v('ikOmz')))||0,ak='1200';
  if(!tgl||!br||!(sp>0))return fail('iklanForm','Lengkapi tanggal, brand, dan spending.');
  if(!mkReady('iklanForm',['Iklan']))return;
  var sd=saPlat(pl),pakai=sd.dep>0;
  if(pakai&&sd.saldo<sp)return fail('iklanForm','Saldo iklan '+pl+' tinggal '+rp(sd.saldo)+', kurang dari spending '+rp(sp)+'. Top up saldo lebih dulu di menu Saldo Iklan.');
  if(pakai&&nxColMissing('Iklan'))return fail('iklanForm','Kolom Sumber belum ada di sheet Iklan. Klik "Tambah kolom otomatis" di bagian atas halaman.');
  var no=nextNo(S.data.iklan,'no','IKL-'+TODAY.getFullYear()+'-',4),ket='Iklan '+no+' - '+br+' '+pl+(v('ikKet').trim()?' ('+v('ikKet').trim()+')':'');
  var row={tgl:tgl,no:no,brand:br,platform:pl,spend:sp,omz:om,ket:v('ikKet').trim(),sumber:pakai?'Saldo':'Bank'};
  if(pakai)return commit('iklanForm',{appends:[['Iklan',[row]],['Jurnal',jLines(tgl,ket,[['6800',sp,0],['1270',0,sp]])]],ok:'Spending '+br+' '+rp(sp)+' ('+no+') dipotong dari Saldo Iklan '+pl+'. Sisa saldo '+rp(sd.saldo-sp)+'.'});
  commit('iklanForm',{appends:[['Iklan',[row]],['Kas',[{tgl:tgl,ket:ket,jenis:'Keluar',akun:accName(ak),jumlah:sp}]],['Jurnal',jLines(tgl,ket,[['6800',sp,0],[ak,0,sp]])]],ok:'Spending '+br+' '+rp(sp)+' ('+no+') dicatat dan dijurnal.'});
}
/* ---------- Saldo Iklan (deposit) dan rekonsiliasi persediaan ---------- */
function saPlat(pl,D){
  D=D||S.data;
  var dep=sumArr((D.depiklan||[]).filter(function(x){return x.platform===pl}),function(x){return x.jumlah});
  var used=sumArr((D.iklan||[]).filter(function(x){return x.platform===pl&&x.sumber==='Saldo'}),function(x){return x.spend});
  return{dep:dep,used:used,saldo:dep-used};
}
function viewSaldoIklan(){
  var ban=nxBanner(['DepositIklan'],'DepositIklan')+nxColBanner('Iklan','Kolom Sumber menandai spending yang dipotong dari Saldo Iklan.');
  var pls=PLATFORM.slice();(S.data.depiklan||[]).forEach(function(x){if(pls.indexOf(x.platform)<0)pls.push(x.platform)});
  var r30=addDays(TODAY,-30);
  var rows=pls.map(function(pl){
    var o=saPlat(pl),sp30=sumArr((S.data.iklan||[]).filter(function(x){return x.platform===pl&&x.tgl>=r30}),function(x){return x.spend});
    var day=sp30/30;return{pl:pl,dep:o.dep,used:o.used,saldo:o.saldo,hari:day>0?o.saldo/day:null};
  }).filter(function(x){return x.dep>0||x.used>0});
  var tot=sum(rows,function(x){return x.saldo}),tdep=sum(rows,function(x){return x.dep}),tuse=sum(rows,function(x){return x.used});
  var low=rows.filter(function(x){return x.saldo<=0||(x.hari!==null&&x.hari<3)});
  var kp='<div class="kpis">'+kpi('Total saldo iklan',rpShort(tot),'<span>Akun 1270 di neraca</span>',tot<0)+kpi('Total top up',rpShort(tdep),'<span>Seluruh deposit</span>')+kpi('Terpakai',rpShort(tuse),'<span>Spending dari saldo</span>')+kpi('Perlu top up',String(low.length),'<span>Saldo habis atau kurang dari 3 hari</span>',low.length>0)+'</div>';
  var cols=[{k:'pl',l:'Platform',v:function(x){return x.pl}},{k:'dep',l:'Total top up',al:'r',n:1,v:function(x){return x.dep},f:function(x){return rp(x.dep)}},{k:'used',l:'Terpakai',al:'r',n:1,v:function(x){return x.used},f:function(x){return rp(x.used)}},{k:'saldo',l:'Saldo',al:'r',n:1,v:function(x){return x.saldo},f:function(x){return x.saldo<0?'<span class="neg">'+rp(x.saldo)+'</span>':'<b>'+rp(x.saldo)+'</b>'}},
    {k:'hari',l:'Perkiraan cukup',al:'r',n:1,v:function(x){return x.hari===null?9999:x.hari},f:function(x){return x.hari===null?'-':nf.format(Math.floor(x.hari))+' hari'}},
    {k:'st',l:'Status',v:function(x){return x.saldo},f:function(x){return x.saldo<=0?chip('Habis','crit'):(x.hari!==null&&x.hari<3?chip('Segera top up','warn'):chip('Aman','ok'))}}];
  var form=formCard('sdiForm','Top up saldo iklan',
    inp('sdTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+sel('sdPlat','Platform',PLATFORM.map(function(p){return'<option>'+p+'</option>'}).join(''))+inp('sdJml','Jumlah top up (Rp)','type="number" min="0" step="1" required')+sel('sdAkun','Dibayar dari',cashOptions())+inp('sdKet','Keterangan','autocomplete="off"','wide'),
    'Simpan','Jurnal Dr Saldo Iklan (1270), Cr Kas atau Bank, dan kas keluar tercatat. Setiap spending iklan pada platform yang punya saldo otomatis memotong saldo ini (Dr 6800, Cr 1270), tanpa kas keluar lagi.','s12');
  var dep=(S.data.depiklan||[]).slice().sort(function(a,b){return b.tgl-a.tgl});
  var dc=[{k:'tgl',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No',v:function(x){return x.no},nw:1},{k:'pl',l:'Platform',v:function(x){return x.platform}},{k:'j',l:'Jumlah',al:'r',n:1,v:function(x){return x.jumlah},f:function(x){return rp(x.jumlah)}},{k:'a',l:'Sumber dana',v:function(x){return x.akun}},{k:'ket',l:'Keterangan',v:function(x){return x.ket}}];
  return'<div class="grid">'+ban+'<div class="s12">'+kp+'</div>'+form+'<section class="card s12"><h2>Saldo per platform</h2>'+table('saldoplat',cols,rows,{empty:'Belum ada top up. Catat deposit pertama lewat formulir di atas.'})+'<p class="hint" style="margin-top:10px">Perkiraan cukup dihitung dari rata-rata spending 30 hari terakhir. Spending lama yang dicatat sebelum fitur ini tetap dibayar dari bank.</p></section>'+
    '<section class="card s12"><h2>Riwayat top up</h2>'+table('depiklan',dc,dep,{empty:'Belum ada top up.'})+'</section></div>';
}
function onDeposit(){
  var tgl=pdate(v('sdTgl')),pl=v('sdPlat'),jm=Math.round(num(v('sdJml'))),ak=v('sdAkun');
  if(!tgl||!pl||!(jm>0)||!ak)return fail('sdiForm','Lengkapi tanggal, platform, jumlah, dan sumber dana.');
  if(!mkReady('sdiForm',['DepositIklan']))return;
  var no=nextNo(S.data.depiklan||[],'no','DEP-'+TODAY.getFullYear()+'-',4),ket='Top up saldo iklan '+no+' - '+pl+(v('sdKet').trim()?' ('+v('sdKet').trim()+')':'');
  var ap=[['DepositIklan',[{tgl:tgl,no:no,platform:pl,jumlah:jm,akun:accName(ak),ket:v('sdKet').trim()}]],['Kas',[{tgl:tgl,ket:ket,jenis:'Keluar',akun:accName(ak),jumlah:jm}]],['Jurnal',jLines(tgl,ket,[['1270',jm,0],[ak,0,jm]])]];
  commit('sdiForm',{appends:ap,ok:'Top up '+pl+' '+rp(jm)+' ('+no+') dicatat. Saldo menjadi '+rp(saPlat(pl).saldo+jm)+'.'});
}
function invGap(){
  var inv=sumArr(S.data.stok,function(s){return s.stok*s.hpp}),bal=glBal(S.data.jurnal)['1400'],gl=bal?bal.d-bal.k:0;
  return{inv:Math.round(inv),gl:Math.round(gl),gap:Math.round(inv-gl)};
}
function invHasGL(){return S.data.jurnal.some(function(l){return l.akun==='1400'})}
function invCard(){
  var g=invGap(),ok=Math.abs(g.gap)<=Math.max(1000,Math.abs(g.inv)*0.001),awal=!ok&&g.gap>0&&!invHasGL();
  var act='';
  if(!ok){
    act='<div class="form-grid" style="margin-top:10px">'+inp('invTgl','Tanggal jurnal','type="date" value="'+iso(TODAY)+'"')+'</div><div class="actions" style="margin-top:8px">'+
      (awal?'<button type="button" class="btn primary" data-act="inv-adj" data-m="awal"'+(S.busy?' disabled':'')+'>Jurnalkan saldo awal persediaan (Dr 1400, Cr Modal Disetor 3100)</button>'
           :'<button type="button" class="btn primary" data-act="inv-adj" data-m="sel"'+(S.busy?' disabled':'')+'>Jurnalkan selisih ke Selisih Persediaan (6700)</button>')+'</div>'+
      '<p class="hint">'+(awal?'Akun 1400 belum punya jurnal sama sekali, artinya stok awal diisi tanpa jurnal. Tombol ini mencatat nilai stok yang ada sebagai saldo awal persediaan dengan lawan Modal Disetor. Jika lawan yang benar bukan modal, ubah jurnalnya di menu Jurnal.':'Selisih dicatat sebagai beban/pendapatan Selisih Persediaan (6700) supaya akun 1400 sama dengan nilai stok.')+'</p>';
  }
  return'<section class="card s12"><div class="cardhead ctl"><h2>Integrasi Persediaan (akun 1400)</h2>'+chip(ok?'Sinkron':'Selisih '+rp(g.gap),ok?'ok':'crit')+'</div>'+
    '<div class="sumline"><span>Nilai stok gudang <b>'+rp(g.inv)+'</b></span><span>Saldo akun 1400 <b>'+rp(g.gl)+'</b></span><span>Selisih <b>'+rp(g.gap)+'</b></span></div>'+
    '<p class="hint">Penjualan (HPP), pembelian, penerimaan, retur, pengeluaran, dan opname sudah memposting ke akun 1400 otomatis. Selisih biasanya muncul dari stok awal atau ubah stok dan harga pokok langsung di sheet.</p>'+act+'<p class="msg" data-for="invMsg"></p></section>';
}
function onInvAdj(mode){
  var g=invGap();if(!g.gap)return toast('Persediaan sudah sinkron.');
  var tgl=pdate(v('invTgl'))||TODAY,d=Math.abs(g.gap),awal=mode==='awal';
  var ket=awal?'Saldo awal persediaan':'Penyesuaian persediaan ke nilai stok gudang';
  var ln=awal?[['1400',d,0],['3100',0,d]]:(g.gap>0?[['1400',d,0],['6700',0,d]]:[['6700',d,0],['1400',0,d]]);
  commit('invMsg',{appends:[['Jurnal',jLines(tgl,ket,ln)]],ok:(awal?'Saldo awal persediaan ':'Persediaan disesuaikan ')+rp(g.gap)+' dijurnal sehingga akun 1400 sama dengan nilai stok.'});
}
function poKey(p){return p.no+'|'+p.kode}
function poCount(list){var s={};list.forEach(function(p){s[p.no]=1});return Object.keys(s).length}
function poLineHtml(k0,q0){
  return'<div class="pol"><select class="plB" aria-label="Barang">'+barangOpts(k0)+'</select><input class="plQ" type="number" min="1" step="1" placeholder="Jumlah" aria-label="Jumlah" value="'+(q0||'')+'"><input class="plH" type="number" min="0" step="1" placeholder="Harga pokok" aria-label="Harga satuan (Rp)"><button type="button" class="btn sm" data-act="po-rm" aria-label="Hapus baris">Hapus</button></div>';
}
function poLinesHtml(k0,q0,lines){
  var body=lines&&lines.length?lines.map(function(l){return poLineHtml(l.kode,l.qty)}).join(''):poLineHtml(k0,q0);
  return'<div class="poblock"><div class="polh"><span>Barang</span><span>Jumlah</span><span>Harga satuan (Rp)</span><span></span></div><div id="poLines">'+body+'</div><div class="polact"><button type="button" class="btn sm" data-act="po-add">+ Tambah barang</button><span id="poTot" class="dim"></span></div></div>';
}
function poRead(){
  return[].slice.call(document.querySelectorAll('#poLines .pol')).map(function(r){
    var k=r.querySelector('.plB').value,q=Math.floor(+r.querySelector('.plQ').value),hs=r.querySelector('.plH').value.trim(),s=S.data.stok.find(function(x){return x.kode===k});
    return{k:k,q:q,s:s,h:hs===''?(s?s.hpp:0):Math.round(num(hs))};
  });
}
function updatePoTot(){
  var el=$('poTot');if(!el)return;
  var L=poRead().filter(function(x){return x.q>0&&x.s});
  el.textContent=L.length?L.length+' barang · Total '+rp(sum(L,function(x){return x.q*x.h})):'';
}
function viewBeli(){
  var r=range(),beli=S.data.pembelian.filter(function(b){return inR(b.tgl,r)}),open=S.data.po.filter(poOpen),late=S.data.pembelian.filter(function(b){return sisaHut(b)>0&&late0(b)>0});
  function late0(b){return diffDays(TODAY,b.jatuhTempo)}
  var g={};beli.forEach(function(b){g[b.pemasok]=(g[b.pemasok]||0)+b.dpp});
  var top=Object.keys(g).sort(function(a,b){return g[b]-g[a]}).slice(0,6).map(function(k,i){return{l:k,v:g[k],t:rpShort(g[k]),c:'var(--c'+(i%3+1)+')'}});
  var kp='<div class="kpis">'+kpi('PO terbuka',String(poCount(open)),'<span>Sisa nilai '+rpShort(sum(open,function(p){return poSisa(p)*p.harga}))+'</span>')+kpi('Pembelian (DPP)',rpShort(sum(beli,function(b){return b.dpp})),'<span>'+periodName()+', '+beli.length+' faktur</span>')+
    kpi('Hutang terlambat',rpShort(sum(late,sisaHut)),'<span>'+late.length+' faktur</span>',late.length>0)+kpi('Pemasok',String(supNames().length),dlBtns('pemasok'))+'</div>';
  var lt=S.data.po.filter(poLate);
  return'<div class="grid"><div class="s12">'+kp+'</div><section class="card s6"><h2>Pembelian per pemasok</h2>'+hbars(top,{empty:'Belum ada pembelian pada periode ini.'})+'</section>'+
    '<section class="card s6"><h2>PO belum diterima lewat tanggal kirim</h2>'+(lt.length?table('poLate',poCols().slice(1,5).concat([poCols()[8],poCols()[10]]),lt,{nosort:true}):'<p class="empty">Tidak ada PO yang terlambat.</p>')+'</section>'+
    '<section class="card s12"><div class="cardhead ctl"><h2>Purchase order terbaru</h2>'+dlBtns('po')+'</div>'+table('poRecent',poCols(),S.data.po.slice().sort(function(a,b){return b.tgl-a.tgl}).slice(0,8),{nosort:true,empty:'Belum ada purchase order.'})+'</section></div>';
}
function viewPo(){
  var pre=S.poPre||{},k0=pre.kode||'',s0=S.data.stok.find(function(s){return s.kode===k0});
  var form=formCard('poForm','Buat purchase order',
    inp('pTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+inp('pKirim','Perkiraan kirim','type="date" value="'+iso(addDays(TODAY,7))+'"')+'<label for="pSup" class="wide">Pemasok<input id="pSup" list="dlSupp" required autocomplete="off"><datalist id="dlSupp">'+supNames().map(function(n){return'<option value="'+esc(n)+'">'}).join('')+'</datalist></label>'+
    inp('pKet','Keterangan','autocomplete="off"','wide')+
    poLinesHtml(k0,pre.qty,pre.lines),
    'Simpan','Beberapa barang dari pemasok yang sama otomatis masuk dalam satu lembar PO (satu nomor PO): tekan Tambah barang. Barang yang sama dua kali digabung jumlahnya. Harga satuan yang dikosongkan memakai harga pokok. Status awal Dipesan. Barang yang datang dicatat di menu Penerimaan dan Faktur, dan membatalkan PO lewat tombol Ubah.','s12');
  var rows=poIn();
  return'<div class="grid">'+form+'<section class="card s12"><div class="sumline"><span><b>'+poCount(rows)+'</b> PO ('+rows.length+' baris barang)</span><span>Nilai <b>'+rp(sum(rows.filter(function(p){return p.status!=='Dibatalkan'}),function(p){return p.qty*p.harga}))+'</b></span><span>'+periodName()+'</span></div>'+table('po',poCols().concat([{k:'cetak',l:'',ns:1,v:function(){return 0},f:function(x){return'<button type="button" class="btn sm" data-act="po-print" data-no="'+esc(x.no)+'">Cetak PO</button>'}}]),rows.slice().sort(function(a,b){return a.no<b.no?1:a.no>b.no?-1:0}),{empty:'Belum ada PO pada periode ini.',nosort:true})+'</section></div>';
}
function poRecvLines(no){
  var L=S.data.po.filter(function(p){return p.no===no&&poOpen(p)});
  if(!L.length)return'<p class="hint">Tidak ada PO terbuka.</p>';
  return'<div style="overflow-x:auto"><table class="mpd-t"><thead><tr><th>Barang</th><th class="r">Dipesan</th><th class="r">Sudah diterima</th><th class="r">Sisa</th><th class="r">Harga</th><th class="r" style="width:130px">Diterima sekarang</th></tr></thead><tbody>'+L.map(function(p,i){
    return'<tr><td><b>'+esc(brgName(p.kode)||p.kode)+'</b><br><small class="dim">'+esc(p.kode)+'</small></td><td class="r">'+nf.format(p.qty)+'</td><td class="r">'+nf.format(p.diterima)+'</td><td class="r"><b>'+nf.format(poSisa(p))+'</b></td><td class="r">'+rp(p.harga)+'</td><td class="r"><input id="rq'+i+'" type="number" min="0" max="'+poSisa(p)+'" step="1" placeholder="'+poSisa(p)+'" aria-label="Jumlah diterima '+esc(brgName(p.kode)||p.kode)+'" style="width:110px;text-align:right"></td></tr>'}).join('')+'</tbody></table></div>';
}
function viewTerimaPo(){
  var open=S.data.po.filter(poOpen),inv=S.data.po.filter(function(p){return p.diterima>0&&!p.faktur&&p.status!=='Dibatalkan'});
  var og={},oo0=[];open.forEach(function(p){if(!og[p.no]){og[p.no]=[];oo0.push(p.no)}og[p.no].push(p)});
  var oo=oo0.map(function(n,i){var L=og[n];return'<option value="'+esc(n)+'"'+(i===0?' selected':'')+'>'+esc(n+' - '+L[0].pemasok+' - '+L.length+' barang, sisa '+nf.format(sum(L,poSisa))+' unit')+'</option>'}).join('');
  var ig={},io0=[];inv.forEach(function(p){if(!ig[p.no]){ig[p.no]=[];io0.push(p.no)}ig[p.no].push(p)});
  var io=io0.map(function(n){var L=ig[n],part=L.some(function(p){return p.status==='Diterima Sebagian'});return'<option value="'+esc(n)+'">'+esc(n+' - '+L[0].pemasok+' - '+L.length+' barang, '+rp(sum(L,function(p){return Math.round(p.diterima*p.harga)}))+(part?', ada yang sebagian, sisa ditutup':''))+'</option>'}).join('');
  var f1=formCard('poRecvForm','Terima barang dari PO',
    sel('rPo','PO',oo||'<option value="">Tidak ada PO terbuka</option>','wide')+inp('rTgl','Tanggal terima','type="date" required value="'+iso(TODAY)+'"')+gudInput('rGud','Gudang',GUDANG0)+
    '<div class="wide" id="rLines">'+poRecvLines(oo0[0])+'</div>',
    'Simpan','Satu nomor PO satu pilihan: semua barangnya tampil di rincian, isi jumlah yang datang per barang (kosong = terima seluruh sisa, 0 = belum datang). Mencatat mutasi Penerimaan, menambah stok, memperbarui harga pokok rata-rata dan status PO, serta menjurnal Persediaan terhadap Barang Diterima Belum Ditagih (2150).','s12');
  var f2=formCard('poInvForm','Buat faktur pembelian dari PO',
    sel('iPo','PO yang sudah diterima',io||'<option value="">Tidak ada PO yang belum difakturkan</option>','wide')+inp('iFp','No faktur pajak','autocomplete="off" placeholder="Opsional"','wide'),
    'Simpan','Satu faktur untuk semua barang PO yang sudah diterima dan belum difakturkan. Nilai faktur sebesar jumlah diterima dikali harga PO, ditambah PPN. Mencatat pembelian, hutang usaha, jurnal (menutup akun 2150), dan menandai PO sudah difakturkan. PO yang baru diterima sebagian ditutup: sisa pesanan dibatalkan. Jatuh tempo mengikuti termin pemasok.','s6');
  return'<div class="grid">'+f1+f2+'<section class="card s12"><div class="sumline"><span><b>'+poCount(open)+'</b> PO terbuka ('+open.length+' baris barang)</span><span>Sisa nilai <b>'+rp(sum(open,function(p){return poSisa(p)*p.harga}))+'</b></span><span><b>'+io0.length+'</b> PO belum difakturkan</span></div>'+table('poOpen',poCols(),open.concat(inv.filter(function(p){return open.indexOf(p)<0})),{empty:'Tidak ada PO terbuka.'})+'</section></div>';
}
function viewPemasok(){
  var rows=S.data.pemasok.filter(function(s){return qmatch(s.kode,s.nama,s.kontak,s.email)});
  var cols=[
    {k:'kode',l:'Kode',v:function(s){return s.kode},nw:1},{k:'nama',l:'Nama Pemasok',v:function(s){return s.nama}},{k:'kontak',l:'Kontak',v:function(s){return s.kontak}},
    {k:'telp',l:'Telepon',v:function(s){return s.telp},nw:1},{k:'email',l:'Email',v:function(s){return s.email}},
    {k:'termin',l:'Termin',al:'r',n:1,v:function(s){return s.termin},f:function(s){return s.termin+' hari'}},
    {k:'beli',l:'Total pembelian',al:'r',n:1,v:function(s){return sum(S.data.pembelian.filter(function(b){return b.pemasok===s.nama}),function(b){return b.dpp+b.ppn})},f:function(s){return rp(sum(S.data.pembelian.filter(function(b){return b.pemasok===s.nama}),function(b){return b.dpp+b.ppn}))}},
    {k:'hut',l:'Sisa hutang',al:'r',n:1,v:function(s){return sum(S.data.pembelian.filter(function(b){return b.pemasok===s.nama}),sisaHut)},f:function(s){return rp(sum(S.data.pembelian.filter(function(b){return b.pemasok===s.nama}),sisaHut))}},
    {k:'po',l:'PO terbuka',al:'r',n:1,v:function(s){return poCount(S.data.po.filter(function(p){return p.pemasok===s.nama&&poOpen(p)}))},f:function(s){return String(poCount(S.data.po.filter(function(p){return p.pemasok===s.nama&&poOpen(p)})))}},
    editCol('Pemasok')
  ];
  var form=formCard('supForm','Tambah pemasok',
    inp('sKode','Kode','required autocomplete="off" value="'+esc(nextNo(S.data.pemasok,'kode','SUP-',3))+'"')+inp('sNama','Nama pemasok','required autocomplete="off"','wide')+
    inp('sKontak','Kontak','autocomplete="off"')+inp('sTelp','Telepon','autocomplete="off"')+inp('sEmail','Email','type="email" autocomplete="off"')+
    inp('sTermin','Termin bayar (hari)','type="number" min="0" step="1" value="30" required')+inp('sHutang','Sisa hutang awal (Rp)','type="number" min="0" step="1" value="0"')+inp('sHutangTempo','Jatuh tempo sisa hutang (hari)','type="number" min="0" step="1" value="30"')+inp('sAlamat','Alamat','autocomplete="off"','wide'),
    'Simpan','Nama pemasok dipakai sebagai acuan di PO dan faktur pembelian, jadi tulis persis sama. Isi Sisa hutang awal bila Anda masih punya hutang ke pemasok ini: otomatis menjadi faktur saldo awal (SA-kode) di Hutang dan dijurnal ke Hutang Usaha dan Laba Ditahan.','s12');
  return'<div class="grid"><section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> pemasok</span></div>'+table('pemasok',cols,rows,{empty:'Belum ada data pemasok. Tambahkan lewat formulir di bawah.'})+'</section>'+form+'</div>';
}
function viewRekom(){
  var L=reorderList(S.data).filter(function(e){return qmatch(e.s.kode,e.s.nama)});
  function ordered(k){return sum(S.data.po.filter(function(p){return p.kode===k&&poOpen(p)}),poSisa)}
  var cols=[{k:'sel',l:'',ns:1,v:function(){return 0},f:function(e){var q=Math.max(0,e.qty-ordered(e.s.kode));return q>0?'<input type="checkbox" data-act="po-sel" data-k="'+esc(e.s.kode)+'" data-q="'+q+'" aria-label="Pilih '+esc(e.s.nama)+'"'+((S.poSel||{})[e.s.kode]?' checked':'')+'>':''}},{k:'kode',l:'Kode',v:function(e){return e.s.kode},nw:1},{k:'nama',l:'Nama Barang',v:function(e){return e.s.nama}},
    {k:'stok',l:'Stok',al:'r',n:1,v:function(e){return e.s.stok},f:function(e){return nf.format(e.s.stok)}},{k:'min',l:'Minimum',al:'r',n:1,v:function(e){return e.s.min},f:function(e){return nf.format(e.s.min)}},
    {k:'ord',l:'Sudah dipesan',al:'r',n:1,v:function(e){return ordered(e.s.kode)},f:function(e){return nf.format(ordered(e.s.kode))}},
    {k:'qty',l:'Saran pesan',al:'r',n:1,v:function(e){return Math.max(0,e.qty-ordered(e.s.kode))},f:function(e){return nf.format(Math.max(0,e.qty-ordered(e.s.kode)))}},
    {k:'hpp',l:'Harga pokok',al:'r',n:1,v:function(e){return e.s.hpp},f:function(e){return rp(e.s.hpp)}},
    {k:'a',l:'',ns:1,v:function(){return 0},f:function(e){var q=Math.max(0,e.qty-ordered(e.s.kode));return q>0?'<button type="button" class="btn sm primary" data-act="po-from" data-k="'+esc(e.s.kode)+'" data-q="'+q+'">Buat PO</button>':chip('Sudah dipesan','ok')}}];
  return'<section class="card"><div class="cardhead ctl"><div class="sumline" style="margin:0"><span><b>'+L.length+'</b> barang di bawah minimum</span></div>'+(function(){var n=Object.keys(S.poSel||{}).length;return'<div class="actions"><button type="button" class="btn sm primary" data-act="po-from-sel"'+(n?'':' disabled')+'>Buat 1 PO dari yang dipilih'+(n?' ('+n+')':'')+'</button></div>'})()+dlBtns('reorder')+'</div><div style="margin-top:12px">'+table('rekom',cols,L,{empty:'Semua barang di atas stok minimum.'})+'</div><p class="hint" style="margin-top:10px">Saran pesan dikurangi jumlah yang sudah dipesan tetapi belum diterima. Tombol Buat PO membuka formulir PO dengan barang dan jumlah terisi.</p></section>';
}
function onPo(){
  var tgl=pdate(v('pTgl')),sup=v('pSup').trim(),L=poRead();
  if(!tgl||!sup)return fail('poForm','Lengkapi tanggal dan pemasok.');
  if(!L.length)return fail('poForm','Tambahkan minimal satu barang.');
  var seen={},M=[];
  for(var i=0;i<L.length;i++){
    var x=L[i],n=i+1;
    if(!x.s)return fail('poForm','Barang pada baris '+n+' belum dipilih.');
    if(!(x.q>0))return fail('poForm','Jumlah pada baris '+n+' harus lebih dari 0.');
    if(!(x.h>=0))return fail('poForm','Harga pada baris '+n+' tidak valid.');
    if(seen[x.k]){if(seen[x.k].h!==x.h)return fail('poForm','Barang '+x.s.nama+' muncul dua kali dengan harga berbeda. Samakan harganya atau gabungkan dalam satu baris.');seen[x.k].q+=x.q}
    else{seen[x.k]=x;M.push(x)}
  }
  L=M;
  var no=nextNo(S.data.po,'no','PO-'+TODAY.getFullYear()+'-',4),kirim=pdate(v('pKirim')),ket=v('pKet').trim();
  var rows=L.map(function(x){return{tgl:tgl,no:no,pemasok:sup,kode:x.k,qty:x.q,harga:x.h,diterima:0,status:'Dipesan',tglKirim:kirim,faktur:'',ket:ket}});
  commit('poForm',{appends:[['PO',rows]],ok:'PO '+no+' ('+L.length+' barang, '+rp(sum(L,function(x){return x.q*x.h}))+') dibuat.',after:function(){S.poPre=null}});
}
function onPoRecv(){
  var no0=v('rPo'),L=S.data.po.filter(function(x){return x.no===no0&&poOpen(x)}),tgl=pdate(v('rTgl')),g=v('rGud').trim();
  if(!L.length||!tgl||!g)return fail('poRecvForm','Pilih PO, tanggal, dan gudang.');
  var gr=[],i,p,raw,q,sisa,s0;
  for(i=0;i<L.length;i++){
    p=L[i];sisa=poSisa(p);raw=v('rq'+i).trim();q=raw===''?sisa:Math.floor(+raw);
    if(!(q>=0)||q>sisa)return fail('poRecvForm',(brgName(p.kode)||p.kode)+': jumlah tidak boleh melebihi sisa '+nf.format(sisa)+'.');
    if(q===0)continue;
    if(!S.data.stok.find(function(x){return x.kode===p.kode}))return fail('poRecvForm','Barang '+p.kode+' tidak ada di sheet Stok.');
    gr.push({p:p,q:q});
  }
  if(!gr.length)return fail('poRecvForm','Isi jumlah diterima minimal satu barang.');
  var no=docNo('GR'),ups=[],mut=[],tot=0,stk={};
  gr.forEach(function(x){
    p=x.p;q=x.q;s0=S.data.stok.find(function(z){return z.kode===p.kode});
    var cur=stk[p.kode]||(stk[p.kode]={stok:s0.stok,hpp:s0.hpp}),nd=p.diterima+q;
    ups.push({sheet:'PO',obj:p,field:'diterima',value:nd},{sheet:'PO',obj:p,field:'status',value:nd>=p.qty?'Diterima':'Diterima Sebagian'});
    cur.hpp=Math.round((cur.stok*cur.hpp+q*p.harga)/(cur.stok+q)*100)/100;cur.stok+=q;
    mut.push(mutObj(no,'Penerimaan',p.kode,g,q,'PO '+p.no+' - '+p.pemasok,tgl));tot+=Math.round(q*p.harga);
  });
  Object.keys(stk).forEach(function(k){var s1=S.data.stok.find(function(z){return z.kode===k});ups.push({sheet:'Stok',obj:s1,field:'stok',value:stk[k].stok});if(Math.abs(stk[k].hpp-s1.hpp)>0.004)ups.push({sheet:'Stok',obj:s1,field:'hpp',value:stk[k].hpp})});
  var pm=L[0].pemasok;
  commit('poRecvForm',{appends:[['Mutasi',mut],['Jurnal',jLines(tgl,'Penerimaan '+no+' dari '+no0+' - '+pm,[['1400',tot,0],['2150',0,tot]])]],updates:ups,ok:'Penerimaan '+no+' dari '+no0+' ('+gr.length+' barang, '+rp(tot)+') tercatat.'});
}
function onPoInv(){
  var L=S.data.po.filter(function(x){return x.no===v('iPo')&&x.diterima>0&&!x.faktur&&x.status!=='Dibatalkan'});
  if(!L.length)return fail('poInvForm','Pilih PO.');
  var p=L[0],dpp=sum(L,function(x){return Math.round(x.diterima*x.harga)}),ppn=Math.round(dpp*ppnEff(S.tax)),fk=nextNo(S.data.pembelian,'faktur','PB-'+TODAY.getFullYear()+'-',4);
  if(!(dpp>0))return fail('poInvForm','Nilai faktur 0, periksa jumlah diterima dan harga PO.');
  var ups=[];L.forEach(function(x){ups.push({sheet:'PO',obj:x,field:'faktur',value:fk});if(x.status==='Diterima Sebagian'){ups.push({sheet:'PO',obj:x,field:'qty',value:x.diterima});ups.push({sheet:'PO',obj:x,field:'status',value:'Diterima'})}});
  commit('poInvForm',{appends:[['Pembelian',[{tgl:TODAY,faktur:fk,pemasok:p.pemasok,ket:'Pembelian '+p.no,dpp:dpp,ppn:ppn,jatuhTempo:addDays(TODAY,supTermin(p.pemasok)),dibayar:0,fp:v('iFp').trim()}]],['Jurnal',jLines(TODAY,'Pembelian '+fk+' - '+p.pemasok,[['2150',dpp,0],['1500',ppn,0],['2100',0,dpp+ppn]])]],updates:ups,ok:'Faktur '+fk+' dari '+p.no+' ('+L.length+' barang, '+rp(dpp+ppn)+') dibuat.'});
}
function onSup(){
  var kode=v('sKode').trim(),nama=v('sNama').trim();
  if(!kode||!nama)return fail('supForm','Isi kode dan nama pemasok.');
  if(S.data.pemasok.some(function(x){return x.kode===kode||x.nama.toLowerCase()===nama.toLowerCase()}))return fail('supForm','Kode atau nama pemasok sudah ada.');
  var hut=Math.max(0,Math.round(num(v('sHutang')))),tp=Math.max(0,Math.floor(+v('sHutangTempo')||0)),ap=[['Pemasok',[{kode:kode,nama:nama,kontak:v('sKontak').trim(),telp:v('sTelp').trim(),email:v('sEmail').trim(),alamat:v('sAlamat').trim(),termin:Math.floor(+v('sTermin'))||0}]]];
  if(hut>0){
    var fk='SA-'+kode;
    if(S.data.pembelian.some(function(b){return b.faktur===fk}))return fail('supForm','Faktur saldo awal '+fk+' sudah ada.');
    ap.push(['Pembelian',[{tgl:TODAY,faktur:fk,pemasok:nama,ket:'Saldo awal hutang',dpp:hut,ppn:0,jatuhTempo:addDays(TODAY,tp),dibayar:0,fp:''}]]);
    ap.push(['Jurnal',jLines(TODAY,'Saldo awal hutang '+nama,[['3200',hut,0],['2100',0,hut]])]);
  }
  commit('supForm',{appends:ap,ok:'Pemasok '+nama+' ditambahkan'+(hut>0?', sisa hutang awal '+rp(hut)+' tercatat sebagai faktur SA-'+kode:'')+'.'});
}

/* ---------- Hapus beserta data terkait ---------- */
function relatedOf(sheet,o){
  var r={jurnal:[],kas:[],piutang:[],mutasi:[],po:[],lacak:[]},f=o.faktur;
  if(sheet==='Paket'||sheet==='Iklan'){
    var ky=sheet==='Paket'?o.resi:o.no,pn={};S.data.jurnal.forEach(function(l){if(hasRef(String(l.ket),ky))pn[l.no]=1});
    r.jurnal=S.data.jurnal.filter(function(l){return pn[l.no]});r.kas=S.data.kas.filter(function(k){return hasRef(String(k.ket),ky)});if(sheet==='Paket')r.lacak=S.data.lacak.filter(function(l){return l.resi===o.resi});return r;
  }
  if(!f||(sheet!=='Penjualan'&&sheet!=='Pembelian'))return r;
  var nos={};S.data.jurnal.forEach(function(l){if(hasRef(String(l.ket),f))nos[l.no]=1});
  r.jurnal=S.data.jurnal.filter(function(l){return nos[l.no]});
  r.kas=S.data.kas.filter(function(k){return hasRef(String(k.ket),f)});
  if(sheet==='Penjualan'){r.piutang=S.data.piutang.filter(function(p){return p.faktur===f});r.mutasi=S.data.mutasi.filter(function(m){return m.no===f})}
  else r.po=S.data.po.filter(function(p){return p.faktur===f});
  return r;
}
function relatedText(sheet,o){
  var r=relatedOf(sheet,o),parts=[];
  var nj=Object.keys(r.jurnal.reduce(function(a,l){a[l.no]=1;return a},{})).length;
  if(nj)parts.push(nj+' jurnal ('+r.jurnal.length+' baris)');
  if(r.kas.length)parts.push(r.kas.length+' transaksi kas');
  if(r.piutang.length)parts.push(r.piutang.length+' piutang');
  if(r.mutasi.length)parts.push(r.mutasi.length+' mutasi gudang');
  if(r.lacak&&r.lacak.length)parts.push(r.lacak.length+' riwayat pelacakan');
  var t=parts.length?parts.join(', '):'tidak ada data terkait';
  if(sheet==='Penjualan')t+='. Stok dikembalikan sebesar jumlah penjualan';
  if(sheet==='Pembelian'&&r.po.length)t+='. '+r.po.length+' PO dilepas dari faktur ini (tanda faktur dikosongkan)';
  return t;
}
function onEdDeleteAll(){
  if(!canDelete()){S.ed.confirm=false;renderEditor();return delDenied('edForm')}
  var sh=S.ed.sheet,o=S.ed.obj,r=relatedOf(sh,o),dl=DOCS[sh]?docRows(sh,o):[o],dels=[{sheet:sh,objs:dl}],ups=[];
  if(r.jurnal.length)dels.push({sheet:'Jurnal',objs:r.jurnal});
  if(r.kas.length)dels.push({sheet:'Kas',objs:r.kas});
  if(r.piutang.length)dels.push({sheet:'Piutang',objs:r.piutang});
  if(r.mutasi.length)dels.push({sheet:'Mutasi',objs:r.mutasi});
  if(r.lacak&&r.lacak.length)dels.push({sheet:'Lacak',objs:r.lacak});
  if(sh==='Penjualan'){var stk={};dl.forEach(function(ln){var p=S.data.stok.find(function(s){return s.nama===ln.produk});if(p){stk[p.kode]=stk[p.kode]||{p:p,q:0};stk[p.kode].q+=ln.qty}});Object.keys(stk).forEach(function(k){ups.push({sheet:'Stok',obj:stk[k].p,field:'stok',value:stk[k].p.stok+stk[k].q})})}
  if(sh==='Pembelian')r.po.forEach(function(p){ups.push({sheet:'PO',obj:p,field:'faktur',value:''})});
  commit('edForm',{deletes:dels,updates:ups,ok:'Data dan transaksi terkait dihapus.',after:function(){closeEditor();toast('Data dan transaksi terkait dihapus.')}});
}

/* ---------- Alur proses dan keterhubungan ---------- */
function flowCair(){
  var D=S.data,piutOpen=D.piutang.filter(function(p){return sisaPiut(p)>0}).length,piutLunas=D.piutang.length-piutOpen;
  var jn={};D.jurnal.forEach(function(l){jn[l.no]=1});
  var W=168,H=60,LX=function(c){return 10+c*206},RY=function(r){return 40+r*96};
  var N={
    jual:[0,1,'Penjualan','penjualan',D.penjualan.length+' faktur','Input form atau impor export'],
    piut:[1,0,'Piutang','piutang',piutOpen+' belum lunas',''],
    paket:[1,2,'Monitoring Paket','pkdaftar',D.paket.length+' paket',''],
    imp:[2,1,'Impor file pencairan','pkimpor','Cocokkan per no. resi',''],
    sync:[3,1,'Sinkron data','pkcair',D.pencairan.length+' pencairan','Lunas, piutang dibayar'],
    jur:[4,0,'Jurnal otomatis','jurnal',Object.keys(jn).length+' jurnal','Dr 1250, 6400; Cr 1300'],
    sal:[4,2,'Saldo Kurir','pksaldo',D.saldok.length+' mutasi','Kas / bank setelah penarikan']
  };
  function R(id,side){var n=N[id];return side==='l'?[LX(n[0]),RY(n[1])+H/2]:[LX(n[0])+W,RY(n[1])+H/2]}
  function ed(a,b,cls){
    var p1=R(a,'r'),p2=R(b,'l'),dx=Math.max(24,Math.abs(p2[0]-p1[0])*.45);
    return'<path class="fe'+(cls?' '+cls:'')+'" d="M'+p1[0]+','+p1[1]+' C'+(p1[0]+dx)+','+p1[1]+' '+(p2[0]-dx)+','+p2[1]+' '+p2[0]+','+p2[1]+'"'+(cls==='post'?'':' marker-end="url(#ah2)"')+'/>';
  }
  var E=ed('jual','piut')+ed('jual','paket')+ed('piut','imp')+ed('paket','imp')+ed('imp','sync')+ed('sync','jur','post')+ed('sync','sal');
  var nodes=Object.keys(N).map(function(k){
    var n=N[k],x=LX(n[0]),y=RY(n[1]);
    return'<a href="#'+n[3]+'" class="fn"><title>'+esc(n[2]+': '+n[4]+(n[5]?'. '+n[5]:''))+'</title><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" rx="8"/><text x="'+(x+10)+'" y="'+(y+21)+'" class="fl">'+esc(n[2])+'</text><text x="'+(x+10)+'" y="'+(y+38)+'" class="fs">'+esc(n[4])+'</text>'+(n[5]?'<text x="'+(x+10)+'" y="'+(y+52)+'" class="fs">'+esc(n[5])+'</text>':'')+'</a>';
  }).join('');
  var heads=['PENJUALAN MASUK','PIUTANG DAN PAKET','IMPOR','SINKRON','HASIL'].map(function(t,i){return'<text x="'+LX(i)+'" y="22" class="fh">'+t+'</text>'}).join('');
  var svg='<div class="flowwrap"><svg class="flow" viewBox="0 0 1040 '+(RY(2)+H+20)+'" role="img" aria-label="Alur Penjualan ke Piutang dan Monitoring Paket, lalu impor pencairan menyinkronkan data dan jurnal"><defs><marker id="ah2" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="fa"/></marker></defs>'+heads+E+nodes+'</svg></div>';
  var steps=[
    ['1','Penjualan masuk','Faktur dari form atau impor export. Tiap faktur membuat piutang (COD) dan, bila ada nomor resi, satu baris paket.'],
    ['2','Impor file pencairan','Unggah DATA_PAKET_CAIR, Riwayat Saldo, atau Data Pencairan JNE di Monitoring Paket, tab Impor. Baris dicocokkan lewat nomor resi; duplikat dilewati.'],
    ['3','Sinkron otomatis','Penjualan menjadi Lunas, piutang terbayar sebesar nilai cair, status paket Selesai, tanggal cair tercatat.'],
    ['4','Jurnal otomatis','Cair: Dr Saldo Kurir (1250), Dr Ongkir/Biaya (6400), Cr Piutang (1300). Impor ulang file yang sama tidak menggandakan jurnal.']
  ];
  var ol='<ol class="flowsteps">'+steps.map(function(s){return'<li><span class="n">'+s[0]+'</span><div><b>'+esc(s[1])+'</b><span>'+esc(s[2])+'</span></div></li>'}).join('')+'</ol>';
  return'<section class="card s12"><div class="cardhead ctl"><h2>Alur Penjualan, Piutang, Paket, dan Pencairan</h2><span class="hint">'+piutLunas+' piutang lunas dari '+D.piutang.length+'</span></div>'+svg+
    '<p class="hint" style="margin-top:8px"><span class="lg solid"></span> alur data &nbsp; <span class="lg dash"></span> posting jurnal otomatis &nbsp; Klik kotak untuk membuka menunya.</p>'+ol+'</section>';
}


/* ---------- Tutup Buku ---------- */
function tbMissing(){return!S.demo&&!S.idx.TutupBuku}
function tbSetupCard(){
  if(!tbMissing())return'';
  return'<section class="card s12"><h2>Sheet TutupBuku belum ada</h2><p class="hint">Status tutup buku disimpan di sheet <b>TutupBuku</b> pada Google Sheets Anda. Sheet lain tidak diubah.</p><div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-act="mk-tb"'+(S.busy||!isAdm()?' disabled':'')+'>Buat sheet TutupBuku</button></div>'+(isAdm()?'':'<p class="hint">Hanya Admin yang dapat membuatnya.</p>')+'</section>';
}
async function makeTbSheet(){
  if(S.busy||needAdmin())return;
  S.busy=true;renderSource();renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var meta=payloadOf(await call(m,'get_spreadsheet',{spreadsheetId:S.sheetId,fields:['sheets.properties.title']}));
    var titles=((meta&&meta.sheets)||[]).map(function(s){return s.properties&&s.properties.title}).filter(Boolean);
    if(!titles.some(function(t){return norm(t)==='tutupbuku'}))await call(m,'update_spreadsheet',{spreadsheetId:S.sheetId,requests:[{addSheet:{properties:{title:'TutupBuku'}}}]});
    await writeChunks(m,'TutupBuku',rowsFor('TutupBuku',[]));
    toast('Sheet TutupBuku siap.');
  }catch(e){toast((isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e),true)}
  finally{S.busy=false}
  await loadAll(true);renderAll();
}
function tbCanClose(){var A=access();return!!(isAdm()||(A.mode==='ok'&&!roHere()&&canGroup('accounting')))}
function viewTutupBuku(){
  var D=S.data,cm=closedMap(D),yrs={},now=TODAY.getFullYear();
  yrs[now]=1;D.jurnal.forEach(function(l){if(l.tgl instanceof Date)yrs[l.tgl.getFullYear()]=1});(D.tutupbuku||[]).forEach(function(x){var y=+String(x.periode).slice(0,4);if(y)yrs[y]=1});
  var ys=Object.keys(yrs).map(Number).sort(function(a,b){return b-a});
  if(!S.tbYear||!yrs[S.tbYear])S.tbYear=now;
  var y=S.tbYear,can=tbCanClose()&&!tbMissing(),adm=isAdm(),rows='',openN=0;
  for(var m=1;m<=12;m++){
    var ym=y+'-'+pad(m),sm=periodSummary(D,ym),closed=!!cm[ym],future=new Date(y,m-1,1)>TODAY;
    if(!closed&&(sm.n||!future))openN+=sm.n?1:0;
    var act='';
    if(closed)act=adm&&!tbMissing()?'<button type="button" class="btn sm" data-tb="reopen|'+ym+'"'+(S.busy?' disabled':'')+'>Buka kembali</button>':'';
    else if(can&&!future)act='<button type="button" class="btn sm primary" data-tb="tutup|'+ym+'"'+(S.busy?' disabled':'')+'>Tutup buku</button>';
    var bad=sm.tidakSeimbang.length?' <span class="dim">('+sm.tidakSeimbang.length+' jurnal tidak seimbang)</span>':'';
    rows+='<tr><th scope="row">'+ymLabel(ym)+'</th><td class="r">'+nf.format(sm.n)+'</td><td class="r">'+rp(sm.pend)+'</td><td class="r">'+rp(sm.hpp+sm.beban)+'</td><td class="r'+(sm.laba<0?' neg':'')+'">'+rp(sm.laba)+'</td><td>'+(closed?chip('Ditutup','ok'):future?chip('Belum berjalan',''):chip('Terbuka','warn'))+bad+'</td><td>'+act+'</td></tr>';
  }
  var conf='';
  if(S.tbConfirm){
    var cf=S.tbConfirm.split('|'),k=cf[0],ym2=cf[1];
    if(k==='tutup'){
      var s=periodSummary(D,ym2),prev=new Date(+ym2.slice(0,4),+ym2.slice(5)-2,1),pk=ymOf(prev),warn=[];
      var okC=!s.tidakSeimbang.length;
      if(!okC)warn.push('Jurnal tidak seimbang: '+s.tidakSeimbang.slice(0,8).join(', ')+(s.tidakSeimbang.length>8?' dan '+(s.tidakSeimbang.length-8)+' lainnya':'')+'. Perbaiki dulu.');
      if(s.akunTakDikenal.length)warn.push('Kode akun belum ada di Bagan Akun: '+s.akunTakDikenal.join(', ')+'. Tetap bisa ditutup, tetapi tidak masuk hitungan laba.');
      var older=Object.keys(D.jurnal.reduce(function(o,l){if(l.tgl instanceof Date&&ymOf(l.tgl)<ym2&&!cm[ymOf(l.tgl)])o[ymOf(l.tgl)]=1;return o},{}));
      if(older.length)warn.push('Periode sebelumnya masih terbuka: '+older.sort().map(ymLabel).join(', ')+'.');
      conf='<section class="card s12"><h2>Tutup buku '+ymLabel(ym2)+'</h2><div class="kpis">'+kpi('Jurnal',nf.format(s.n))+kpi('Pendapatan',rp(s.pend))+kpi('HPP dan beban',rp(s.hpp+s.beban))+kpi('Laba bersih',rp(s.laba),'',s.laba<0)+'</div>'+
        '<ul class="checks" style="margin-top:12px"><li><div><b>Semua jurnal seimbang</b><span>Debit sama dengan kredit pada setiap nomor jurnal.</span></div>'+(okC?chip('Lolos','ok'):chip('Gagal','crit'))+'</li></ul>'+
        warn.map(function(w){return'<p class="hint" style="margin-top:8px">• '+esc(w)+'</p>'}).join('')+
        '<div class="form-grid" style="margin-top:12px">'+inp('tbCat','Catatan (opsional)','autocomplete="off"','wide')+'</div>'+
        '<p class="hint" style="margin-top:8px">Setelah ditutup, Jurnal, Kas, Penjualan, Pembelian, Piutang, Pajak, Aset, Mutasi, dan PO pada tanggal di bulan ini tidak bisa ditambah, diubah, atau dihapus. Hanya Admin yang dapat membukanya kembali.</p>'+
        '<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-tb="ok|'+ym2+'"'+(okC&&!S.busy?'':' disabled')+'>Ya, tutup periode</button><button type="button" class="btn" data-tb="batal|">Batal</button></div></section>';
    }else if(k==='reopen'){
      conf='<section class="card s12"><h2>Buka kembali '+ymLabel(ym2)+'?</h2><p class="hint">Periode akan terbuka dan transaksinya bisa diubah lagi. Tindakan ini dicatat di sheet TutupBuku.</p><div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-tb="reok|'+ym2+'"'+(S.busy?' disabled':'')+'>Ya, buka kembali</button><button type="button" class="btn" data-tb="batal|">Batal</button></div></section>';
    }
  }
  var yrBtn=can&&openN>1&&!S.tbConfirm?'<button type="button" class="btn" data-tb="tahun|'+y+'"'+(S.busy?' disabled':'')+'>Tutup semua bulan berjalan di '+y+'</button>':'';
  var msg=S.msg.tbForm;
  return'<div class="grid">'+tbSetupCard()+conf+'<section class="card s12"><div class="sumline"><label class="inl">Tahun <select id="tbYear">'+ys.map(function(v){return'<option'+(v===y?' selected':'')+'>'+v+'</option>'}).join('')+'</select></label>'+yrBtn+'</div>'+
    '<p class="msg'+(msg&&msg.err?' err':'')+'" data-for="tbForm" style="margin:8px 0">'+esc(msg?msg.t:'')+'</p>'+
    '<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Periode</th><th class="r">Jurnal</th><th class="r">Pendapatan</th><th class="r">HPP dan beban</th><th class="r">Laba bersih</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="hint" style="margin-top:10px">Tutup buku mengunci transaksi bulan tersebut. Saldo awal bulan berikutnya otomatis mengikuti saldo akhir dari jurnal.</p></section></div>';
}
async function onTb(act,ym){
  if(act==='batal'){S.tbConfirm='';renderView();return}
  if(act==='tutup'||act==='reopen'||act==='tahun'){
    if(act==='reopen'&&needAdmin())return;
    if(act!=='reopen'&&!tbCanClose()){toast('Anda tidak punya akses menutup buku.',true);return}
    if(act==='tahun'){onTbYear(+ym);return}
    S.tbConfirm=act+'|'+ym;renderView();return;
  }
  var A=access(),who=whoName(A);
  if(act==='ok'){
    if(!tbCanClose())return;
    var s=periodSummary(S.data,ym);if(s.tidakSeimbang.length){toast('Masih ada jurnal tidak seimbang.',true);return}
    S.tbConfirm='';
    commit('tbForm',{appends:[['TutupBuku',[{periode:ym,status:'Tutup',tgl:TODAY,oleh:who,cat:v('tbCat').trim()}]]],ok:'Periode '+ymLabel(ym)+' ditutup buku.'});
  }else if(act==='reok'){
    if(needAdmin())return;
    S.tbConfirm='';
    commit('tbForm',{appends:[['TutupBuku',[{periode:ym,status:'Buka',tgl:TODAY,oleh:who,cat:'Dibuka kembali'}]]],ok:'Periode '+ymLabel(ym)+' dibuka kembali.'});
  }
}
function onTbYear(y){
  var D=S.data,cm=closedMap(D),list=[],bad=[];
  for(var m=1;m<=12;m++){
    var ym=y+'-'+pad(m),s=periodSummary(D,ym);
    if(cm[ym]||!s.n)continue;
    if(s.tidakSeimbang.length)bad.push(ymLabel(ym));else list.push(ym);
  }
  if(bad.length){toast('Jurnal tidak seimbang di '+bad.join(', ')+'. Perbaiki dulu.',true);return}
  if(!list.length){toast('Tidak ada bulan terbuka yang berisi transaksi.');return}
  var who=whoName(access());
  commit('tbForm',{appends:[['TutupBuku',list.map(function(ym){return{periode:ym,status:'Tutup',tgl:TODAY,oleh:who,cat:'Tutup tahun '+y}})]],ok:list.length+' periode ditutup: '+list.map(ymLabel).join(', ')+'.'});
}

/* ---------- Backup, pulihkan, reset ---------- */
function bkState(){
  if(!S.bk)S.bk={withUser:true,file:null,items:null,word:'',rs:{trx:true,gdg:false,kirim:false,mkt:false,setuju:false,master:false,tutup:false,set:false,akun:false},auto:true,restoreAuto:true};
  return S.bk;
}
/* Perkiraan pemakaian sel Google Sheets (batas 10 juta sel per berkas) */
function kapasitasCard(){
  var LIM=10000000,rows=SHEETS.map(function(n){var c=SCHEMA[n].cols.length,r=(S.data[SCHEMA[n].key]||[]).length;return{n:n,r:r,c:r*c}}).filter(function(x){return x.r>0}).sort(function(a,b){return b.c-a.c});
  var cells=rows.reduce(function(t,x){return t+x.c},0),pct=cells/LIM*100,big=rows.slice(0,5);
  var st=pct>=80?chip('Hampir penuh','crit'):pct>=50?chip('Perlu dipantau','warn'):chip('Lega','ok');
  return'<section class="card s12"><div class="cardhead ctl"><h2>Kapasitas penyimpanan</h2>'+st+'</div>'+
    '<div class="sumline"><span>Terpakai sekitar <b>'+nf.format(cells)+'</b> dari '+nf.format(LIM)+' sel ('+pct.toFixed(1)+'%)</span><span>Total <b>'+nf.format(rows.reduce(function(t,x){return t+x.r},0))+'</b> baris</span></div>'+
    '<div class="bar" style="margin:8px 0"><div class="tr"><i style="width:'+Math.min(100,Math.max(1,pct))+'%;background:'+(pct>=80?'var(--crit)':pct>=50?'var(--warn)':'var(--ok)')+'"></i></div></div>'+
    (big.length?'<p class="hint">Sheet terbesar: '+big.map(function(x){return esc(x.n)+' ('+nf.format(x.r)+' baris)'}).join(', ')+'.</p>':'')+
    '<p class="hint">Dasbor membaca data tanpa batas jumlah baris dan hanya mengambil baris baru saat sinkron, jadi puluhan ribu baris tetap lancar. Saat mendekati batas Google Sheets, unduh backup lalu kosongkan data tahun lama lewat Reset, atau Tutup Buku dan simpan berkasnya sebagai arsip.</p></section>';
}
function viewBackup(){
  if(!isAdm())return'<div class="grid"><section class="card s12"><h2>Backup dan Reset</h2><p class="hint">Menu ini hanya untuk Admin.</p></section></div>';
  var b=bkState(),D=S.data,tot=0;SHEETS.forEach(function(n){tot+=(D[SCHEMA[n].key]||[]).length});
  var last='';try{last=localStorage.getItem('dasbor.lastBackup')||''}catch(e){}
  var bm=S.msg.bkBackup,rm=S.msg.bkRestore,xm=S.msg.bkReset;
  var backup='<section class="card s12"><h2>Backup data</h2><p class="hint">Unduh seluruh isi dasbor ('+nf.format(tot)+' baris di '+SHEETS.length+' sheet) sebagai satu berkas Excel. Simpan di tempat aman.</p>'+
    '<label class="chk" style="margin-top:10px"><input type="checkbox" id="bkUser"'+(b.withUser?' checked':'')+'> Sertakan akun pengguna (User ID dan sandi terenkripsi)</label>'+
    '<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-bk="backup"'+(S.busy?' disabled':'')+'>Unduh backup (Excel)</button></div>'+
    '<p class="hint" style="margin-top:8px">'+(last?'Backup terakhir dari perangkat ini: '+esc(last)+'. ':'')+'Logo perusahaan tidak ikut karena terlalu besar untuk sel Excel; unggah ulang bila perlu. Berkas ini berisi data usaha, jangan dibagikan ke sembarang orang.</p><p class="msg'+(bm&&bm.err?' err':'')+'" data-for="bkBackup">'+esc(bm?bm.t:'')+'</p></section>';
  var items='';
  if(b.items){
    items='<div style="margin-top:12px"><b>'+esc(b.file||'')+'</b> berisi:</div><div class="chks" style="margin-top:6px">'+b.items.map(function(it,i){
      var dis=it.error||!(S.demo||S.idx[it.name]);
      return'<label class="chk"><input type="checkbox" id="bkIt_'+i+'"'+(it.on&&!dis?' checked':'')+(dis?' disabled':'')+'> '+esc(it.name)+' <span class="dim">('+(it.error?esc(it.error):dis?'sheet belum ada di Google Sheets ini':nf.format(it.n)+' baris')+')</span></label>';
    }).join('')+'</div>'+
    '<label class="chk" style="margin-top:10px"><input type="checkbox" id="bkRAuto"'+(b.restoreAuto?' checked':'')+'> Unduh backup kondisi sekarang sebelum memulihkan</label>'+
    '<div class="form-grid" style="margin-top:10px">'+inp('bkRWord','Ketik PULIHKAN untuk melanjutkan','autocomplete="off" value="'+esc(b.rword||'')+'"','wide')+'</div>'+
    '<p class="hint" style="margin-top:8px">Isi sheet yang dicentang akan <b>diganti</b> dengan isi berkas. Akun Pengguna tidak dicentang secara bawaan; mengganti akun bisa membuat Anda tidak bisa masuk.</p>'+
    '<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-bk="restore"'+(S.busy?' disabled':'')+'>Pulihkan data</button></div>';
  }
  var restore='<section class="card s12"><h2>Pulihkan dari backup</h2><p class="hint">Pilih berkas Excel hasil backup dari dasbor ini.</p>'+
    '<div class="form-grid" style="margin-top:10px"><label for="bkFile" class="wide">Berkas backup (.xlsx)<input id="bkFile" type="file" accept=".xlsx"></label></div>'+items+
    '<p class="msg'+(rm&&rm.err?' err':'')+'" data-for="bkRestore" style="margin-top:8px">'+esc(rm?rm.t:'')+'</p></section>';
  var gl=RESET_GROUPS.map(function(g){
    var n=0;g[2].forEach(function(s){n+=(D[SCHEMA[s].key]||[]).length});
    return'<label class="chk"><input type="checkbox" id="rsG_'+g[0]+'"'+(b.rs[g[0]]?' checked':'')+'> <b>'+esc(g[1])+'</b> <span class="dim">('+nf.format(n)+' baris) '+esc(g[3])+'</span></label>';
  }).join('')+'<label class="chk"><input type="checkbox" id="rsG_akun"'+(b.rs.akun?' checked':'')+'> <b>Bagan Akun</b> <span class="dim">('+nf.format(D.akun.length)+' akun) dikembalikan ke daftar bawaan</span></label>';
  var reset='<section class="card s12"><h2>Reset data</h2><p class="hint">Mengosongkan data yang dicentang di Google Sheets. <b>Tidak bisa dibatalkan</b> kecuali Anda memulihkan dari backup. Akun Pengguna tidak pernah dihapus.</p>'+
    '<div class="chks stack" style="margin-top:10px">'+gl+'</div>'+
    '<label class="chk" style="margin-top:10px"><input type="checkbox" id="rsAuto"'+(b.auto?' checked':'')+'> Unduh backup otomatis sebelum reset (disarankan)</label>'+
    '<div class="form-grid" style="margin-top:10px">'+inp('rsWord','Ketik RESET untuk melanjutkan','autocomplete="off" value="'+esc(b.word||'')+'"','wide')+'</div>'+
    '<div class="actions" style="margin-top:12px"><button type="button" class="btn danger" data-bk="reset"'+(S.busy?' disabled':'')+'>Reset data terpilih</button></div>'+
    '<p class="msg'+(xm&&xm.err?' err':'')+'" data-for="bkReset" style="margin-top:8px">'+esc(xm?xm.t:'')+'</p></section>';
  return'<div class="grid">'+kapasitasCard()+backup+restore+reset+'</div>';
}
function stamp(){var d=new Date();return iso(d)+'-'+pad(d.getHours())+pad(d.getMinutes())}
async function doBackup(withUser,fid){
  var name='backup-dasbor-'+stamp()+'.xlsx';
  var ok=await saveFile(name,xlsxBuild(backupSheets(S.data,withUser)));
  if(ok){try{localStorage.setItem('dasbor.lastBackup',fd(TODAY)+' '+hhmm(new Date()))}catch(e){}}
  return ok;
}
async function onBackup(){
  if(needAdmin())return;
  var ok=await doBackup(bkState().withUser);
  setMsg('bkBackup',ok?'Backup diunduh.':'Backup belum diunduh.',!ok);if(ok)logAdd('Backup data','Backup diunduh');
}
async function onPickBackup(file){
  if(needAdmin())return;
  var b=bkState();b.items=null;b.file=file?file.name:null;
  if(!file){renderView();return}
  try{
    var all=await readXlsxAll(await file.arrayBuffer()),items=parseBackup(all);
    if(!items.length)throw new Error('Tidak ada sheet yang cocok. Pastikan ini berkas backup dari dasbor.');
    items.forEach(function(it){it.on=!it.error&&it.name!=='Pengguna'&&it.n>0});
    b.items=items;setMsg('bkRestore','',false);
  }catch(e){b.items=null;setMsg('bkRestore',(e&&e.message)||'Berkas tidak bisa dibaca.',true)}
  renderView();
}
async function onRestore(){
  if(needAdmin()||S.busy)return;
  var b=bkState();if(!b.items){setMsg('bkRestore','Pilih berkas backup dulu.',true);return}
  var pick=b.items.filter(function(it){return it.on&&!it.error});
  if(!pick.length){setMsg('bkRestore','Centang minimal satu sheet.',true);return}
  if(String(($('bkRWord')||{}).value||'').trim().toUpperCase()!=='PULIHKAN'){setMsg('bkRestore','Ketik PULIHKAN untuk melanjutkan.',true);return}
  if(b.restoreAuto&&!S.demo){if(!await doBackup(true)){setMsg('bkRestore','Dibatalkan: backup kondisi sekarang belum diunduh.',true);return}}
  if(S.demo){
    pick.forEach(function(it){S.data[SCHEMA[it.name].key]=it.objs.map(function(o){var c=Object.assign({},o);delete c._row;return c})});
    setMsg('bkRestore','Dipulihkan sementara (belum terhubung ke Google Sheets).',false);renderAll();return;
  }
  S.busy=true;renderSource();setMsg('bkRestore','Memulihkan '+pick.length+' sheet…',false);
  var done=[];
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    for(var i=0;i<pick.length;i++){
      var it=pick[i];
      await call(m,'batch_clear_values',{spreadsheetId:S.sheetId,ranges:[sheetRef(it.name)+'!A2:AZ']});
      var objs=it.objs;
      if(it.name==='Pengaturan'){var lg=(S.data.pengaturan||[]).filter(function(o){return o.kunci==='logo'});if(lg.length&&!objs.some(function(o){return o.kunci==='logo'}))objs=objs.concat(lg)}
      await writeChunks(m,it.name,rowsFor(it.name,objs));
      done.push(it.name);
    }
    setMsg('bkRestore','Selesai. Dipulihkan: '+done.join(', ')+'.',false);logAdd('Pulihkan data','Sheet: '+done.join(', '));
  }catch(e){setMsg('bkRestore',(isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e)+(done.length?' Sudah dipulihkan: '+done.join(', ')+'.':''),true)}
  finally{S.busy=false}
  b.items=null;b.file=null;var keep=S.msg.bkRestore;await loadAll(true);S.msg.bkRestore=keep;renderAll();
}
async function onReset(){
  if(needAdmin()||S.busy)return;
  var b=bkState(),sheets=[],labels=[];
  RESET_GROUPS.forEach(function(g){if(b.rs[g[0]]){g[2].forEach(function(s){sheets.push(s)});labels.push(g[1])}});
  if(!sheets.length&&!b.rs.akun){setMsg('bkReset','Centang data yang ingin direset.',true);return}
  if(String(($('rsWord')||{}).value||'').trim().toUpperCase()!=='RESET'){setMsg('bkReset','Ketik RESET untuk melanjutkan.',true);return}
  if(b.auto&&!S.demo){if(!await doBackup(true)){setMsg('bkReset','Dibatalkan: backup belum diunduh.',true);return}}
  if(b.rs.akun)labels.push('Bagan Akun');
  if(S.demo){
    sheets.forEach(function(s){S.data[SCHEMA[s].key]=[]});
    if(b.rs.akun)S.data.akun=defaultAkun();
    setMsg('bkReset','Direset sementara (belum terhubung ke Google Sheets).',false);renderAll();return;
  }
  S.busy=true;renderSource();setMsg('bkReset','Mereset…',false);
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var rs=sheets.filter(function(n){return S.titleMap[n]&&n!=='Pengguna'}).map(function(n){return sheetRef(n)+'!A2:AZ'});
    if(b.rs.akun&&S.titleMap.Akun)rs.push(sheetRef('Akun')+'!A2:AZ');
    for(var i=0;i<rs.length;i+=6)await call(m,'batch_clear_values',{spreadsheetId:S.sheetId,ranges:rs.slice(i,i+6)});
    if(b.rs.akun&&S.titleMap.Akun)await writeChunks(m,'Akun',rowsFor('Akun',defaultAkun()));
    setMsg('bkReset','Selesai. Direset: '+labels.join(', ')+'.',false);logAdd('Reset data','Direset: '+labels.join(', '));
  }catch(e){setMsg('bkReset',(isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e),true)}
  finally{S.busy=false}
  b.word='';var keep=S.msg.bkReset;await loadAll(true);S.msg.bkReset=keep;renderAll();
}

/* ---------- Master Data: ringkasan, agregator, ekspor ---------- */
var MD_LINK={barang:'stok',pemasok:'pemasok',brand:'mkbrand',akun:'akun',agregator:'mdagregator',pelanggan:'pkplg'};
function agrMissing(){return!S.demo&&!S.idx.Agregator}
function agSetupCard(){
  if(!agrMissing())return'';
  return'<section class="card s12"><h2>Sheet Agregator belum ada</h2><p class="hint">Master agregator disimpan di sheet <b>Agregator</b> pada Google Sheets Anda. Sheet lain tidak diubah.</p><div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-act="mk-ag"'+(S.busy?' disabled':'')+'>Buat sheet Agregator</button></div></section>';
}
async function makeAgSheet(){
  if(S.busy)return;
  S.busy=true;renderSource();renderView();
  try{
    var m=await getMcp();if(!m)throw{code:'capability_disabled'};
    var meta=payloadOf(await call(m,'get_spreadsheet',{spreadsheetId:S.sheetId,fields:['sheets.properties.title']}));
    var titles=((meta&&meta.sheets)||[]).map(function(s){return s.properties&&s.properties.title}).filter(Boolean);
    if(!titles.some(function(t){return norm(t)==='agregator'}))await call(m,'update_spreadsheet',{spreadsheetId:S.sheetId,requests:[{addSheet:{properties:{title:'Agregator'}}}]});
    await writeChunks(m,'Agregator',rowsFor('Agregator',defaultAgregator()));
    toast('Sheet Agregator siap dengan daftar bawaan.');
  }catch(e){toast((isAmbiguous(e)?'Hasil belum pasti, periksa sheet. ':'')+errMsg(e),true)}
  finally{S.busy=false}
  await loadAll(true);renderAll();
}
function agStats(){
  var f=agregatorMap(S.data),st={};
  S.data.penjualan.forEach(function(x){var a=f(x.faktur).ag,e=st[norm(a)]||(st[norm(a)]={n:0,tot:0,nama:a});e.n++;e.tot+=x.total});
  return st;
}
function dataAgNames(){
  var st=agStats();return Object.keys(st).map(function(k){return st[k].nama});
}
function syncAgregator(){
  if(S.busy)return;
  var nm=dataAgNames().filter(function(n){return n!==NO_AGR});
  (S.data.pengiriman||[]).forEach(function(x){nm.push(x.sumber==='Data Pengiriman'?(x.eks||''):x.sumber)});
  var nw=agregatorBaru(S.data,nm);
  if(!nw.length){toast('Semua agregator sudah ada di master.');return}
  commit('agForm',{appends:[['Agregator',nw]],ok:nw.length+' agregator ditambahkan ke master: '+nw.map(function(x){return x.nama}).join(', ')+'.'});
}
function viewMdHome(){
  var D=S.data,sets=MASTER_SETS.map(function(s){
    var n=Math.max(0,masterTable(s[0],D).length-1);
    return'<tr><th scope="row">'+esc(s[1])+'</th><td class="r">'+nf.format(n)+'</td><td><a class="btn sm" href="#'+MD_LINK[s[0]]+'">Buka</a> <button type="button" class="btn sm" data-mdx="'+s[0]+'|xlsx">Excel</button> <button type="button" class="btn sm" data-mdx="'+s[0]+'|csv">CSV</button></td></tr>';
  }).join('');
  var nm=dataAgNames().filter(function(n){return n!==NO_AGR&&!(D.agregator||[]).some(function(a){return norm(a.nama)===norm(n)})});
  var sync=nm.length?'<div class="banner warn"><span>Agregator di data yang belum ada di master: <b>'+esc(nm.join(', '))+'</b>.</span><button type="button" class="btn sm" data-act="ag-sync"'+(S.busy?' disabled':'')+'>Daftarkan ke master</button></div>':'';
  var flow='<section class="card s12"><h2>Tersinkron dengan alur</h2><ul class="checks"><li><div><b>Impor Data</b><span>File KiriminAja, JNE, dan rekap pengiriman masuk ke Paket, Penjualan, Piutang, Kas, dan Jurnal sesuai Alur. Agregator baru dari file otomatis masuk master.</span></div><a class="btn sm" href="#pkimpor">Buka</a></li>'+
    '<li><div><b>Agregator</b><span>Dipakai untuk memilah Ekspor Data Penjualan dan sebagai acuan ekspedisi pada Paket.</span></div><a class="btn sm" href="#mdagregator">Buka</a></li>'+
    '<li><div><b>Barang, Pemasok, Brand, Akun</b><span>Tetap dikelola di menu masing-masing; Master Data hanya mengumpulkan dan mengekspornya.</span></div><a class="btn sm" href="#alur">Alur</a></li></ul></section>';
  return'<div class="grid">'+agSetupCard()+'<section class="card s12"><h2>Data master</h2>'+sync+'<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Master</th><th class="r">Baris</th><th>Aksi</th></tr></thead><tbody>'+sets+'</tbody></table></div></section>'+flow+'</div>';
}
function viewMdAgregator(){
  var st=agStats(),rows=S.data.agregator.filter(function(a){return qmatch(a.kode,a.nama,a.jenis,a.ket)});
  var cols=[
    {k:'kode',l:'Kode',v:function(a){return a.kode},nw:1},{k:'nama',l:'Nama Agregator',v:function(a){return a.nama}},{k:'jenis',l:'Jenis',v:function(a){return a.jenis},nw:1},
    {k:'aktif',l:'Aktif',v:function(a){return a.aktif},f:function(a){return String(a.aktif||'Ya').toLowerCase()==='tidak'?chip('Nonaktif','crit'):chip('Aktif','ok')},nw:1},
    {k:'n',l:'Faktur',al:'r',n:1,v:function(a){return(st[norm(a.nama)]||{n:0}).n},f:function(a){return nf.format((st[norm(a.nama)]||{n:0}).n)}},
    {k:'tot',l:'Total penjualan',al:'r',n:1,v:function(a){return(st[norm(a.nama)]||{tot:0}).tot},f:function(a){return rp((st[norm(a.nama)]||{tot:0}).tot)}},
    {k:'ket',l:'Keterangan',v:function(a){return a.ket}},
    {k:'_e',l:'',ns:1,v:function(){return 0},f:function(a){var i=S.data.agregator.indexOf(a);return i<0?'':'<button type="button" class="btn sm" data-edit="Agregator|'+i+'">Ubah</button>'}}
  ];
  var form=formCard('agForm','Tambah agregator',
    inp('agKode','Kode','required autocomplete="off" value="'+esc(nextNo(S.data.agregator,'kode','AGR-',3))+'"')+inp('agNama','Nama agregator','required autocomplete="off"')+
    sel('agJenis','Jenis','<option>Agregator</option><option>Ekspedisi</option><option>Marketplace</option><option>Manual</option>')+inp('agKet','Keterangan','autocomplete="off"','wide'),
    'Simpan','Tulis nama persis seperti di file impor (mis. KiriminAja, JNE) agar penjualan terpilah dengan benar.','s12');
  var seed=!S.data.agregator.length&&!agrMissing()?'<div class="actions" style="margin:10px 0"><button type="button" class="btn primary" data-act="ag-seed"'+(S.busy?' disabled':'')+'>Isi daftar bawaan (KiriminAja, JNE, Data Pengiriman)</button></div>':'';
  return'<div class="grid">'+agSetupCard()+'<section class="card s12"><div class="sumline"><span><b>'+rows.length+'</b> agregator</span></div>'+seed+table('agregator',cols,rows,{empty:'Belum ada agregator. Isi daftar bawaan atau tambahkan lewat formulir di bawah.'})+'</section>'+(agrMissing()?'':form)+'</div>';
}
function onAg(){
  var kode=v('agKode').trim(),nama=v('agNama').trim();
  if(!kode||!nama)return fail('agForm','Isi kode dan nama agregator.');
  if(agrMissing())return fail('agForm','Sheet Agregator belum ada. Tekan "Buat sheet Agregator" di atas halaman ini.');
  if(S.data.agregator.some(function(x){return x.kode===kode||norm(x.nama)===norm(nama)}))return fail('agForm','Kode atau nama agregator sudah ada.');
  commit('agForm',{appends:[['Agregator',[{kode:kode,nama:nama,jenis:v('agJenis'),aktif:'Ya',ket:v('agKet').trim()}]]],ok:'Agregator '+nama+' ditambahkan.'});
}
/* Ekspor */
function xjNames(){
  var a=agregatorNames(S.data).slice();
  dataAgNames().forEach(function(n){if(n!==NO_AGR&&!a.some(function(x){return norm(x)===norm(n)}))a.push(n)});
  a.push(NO_AGR);return a;
}
function xjState(){
  if(!S.xj){var r=range()||[];S.xj={ag:{},from:iso(r[0]||new Date(TODAY.getFullYear(),0,1)),to:iso(r[1]?addDays(r[1],-1):TODAY)}}
  xjNames().forEach(function(n){if(S.xj.ag[n]===undefined)S.xj.ag[n]=true});
  return S.xj;
}
function xjSel(){var s=xjState();return xjNames().filter(function(n){return s.ag[n]})}
function xjData(){
  var s=xjState(),f=pdate(s.from),t=pdate(s.to);
  return penjualanExport(S.data,xjSel(),f,t?addDays(t,1):null);
}
function viewMdEkspor(){
  var s=xjState(),names=xjNames(),inM={};agregatorNames(S.data).forEach(function(n){inM[norm(n)]=1});
  var all=names.every(function(n){return s.ag[n]}),X=xjData();
  var cks=names.map(function(n,i){return'<label class="chk"><input type="checkbox" id="xjAg_'+i+'" data-n="'+esc(n)+'"'+(s.ag[n]?' checked':'')+'> '+esc(n)+(n!==NO_AGR&&!inM[norm(n)]?' <span class="dim">(belum di master)</span>':'')+'</label>'}).join('');
  var master='<section class="card s6"><h2>Ekspor data master</h2><div class="form-grid" style="margin-top:12px">'+
    sel('mxSet','Data master','<option value="all">Semua master (Excel, satu sheet per master)</option>'+MASTER_SETS.map(function(x){return'<option value="'+x[0]+'"'+(S.mxSet===x[0]?' selected':'')+'>'+esc(x[1])+'</option>'}).join(''),'wide')+'</div>'+
    '<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-mdx="sel|xlsx">Unduh Excel</button><button type="button" class="btn" data-mdx="sel|csv">Unduh CSV</button></div>'+
    '<p class="hint" style="margin-top:10px">Isi sama dengan data di dasbor saat ini. Tanggal ditulis dd-mm-yyyy. CSV memakai pemisah titik koma dan bisa dibuka langsung di Excel. Untuk CSV pilih satu master.</p></section>';
  var jual='<section class="card s6"><h2>Ekspor data penjualan</h2>'+
    '<fieldset class="wide chks" style="margin-top:12px"><legend>Agregator</legend><label class="chk"><input type="checkbox" id="xjAll"'+(all?' checked':'')+'> <b>Semua agregator</b></label>'+cks+'</fieldset>'+
    '<div class="form-grid" style="margin-top:12px">'+inp('xjFrom','Dari tanggal','type="date" value="'+esc(s.from)+'"')+inp('xjTo','Sampai tanggal','type="date" value="'+esc(s.to)+'"')+'</div>'+
    '<div class="sumline" style="margin-top:12px"><span><b>'+nf.format(X.n)+'</b> faktur</span><span>Total <b>'+rp(X.total)+'</b></span></div>'+
    '<div class="actions" style="margin-top:12px"><button type="button" class="btn primary" data-xj="xlsx"'+(X.n?'':' disabled')+'>Unduh Excel</button><button type="button" class="btn" data-xj="csv"'+(X.n?'':' disabled')+'>Unduh CSV</button></div>'+
    '<p class="hint" style="margin-top:10px">Agregator sebuah faktur dibaca dari rekap pengiriman (lewat No Resi pada Paket). Faktur tanpa paket masuk "(Tanpa agregator)".</p></section>';
  return'<div class="grid">'+agSetupCard()+master+jual+(isAdm()||canGroup('accounting')?acxCard():'')+'</div>';
}
async function saveFile(name,data){
  var dl=await getDl();
  if(!dl){toast('Unduhan tidak tersedia di tampilan ini.',true);return false}
  try{await dl.save({filename:name,data:data});toast('File siap: '+name);return true}
  catch(e){var c=e&&e.code;toast(c==='declined'?'Unduhan dibatalkan.':c==='rate_limited'?'Ada permintaan unduhan lain yang terbuka. Tunggu sebentar lalu coba lagi.':'Unduhan tidak bisa dilakukan di tampilan ini ('+(c||'galat')+').',c!=='declined');return false}
}
async function exportMaster(id,fmt){
  if(id==='sel')id=S.mxSet||'all';
  var d=iso(TODAY);
  if(id==='all'){
    if(fmt==='csv'){toast('Untuk CSV pilih satu master. Semua master tersedia di Excel.',true);return}
    await saveFile('master-data-'+d+'.xlsx',xlsxBuild(MASTER_SETS.map(function(x){return{name:x[1],rows:masterTable(x[0],S.data)}})));return;
  }
  var set=MASTER_SETS.filter(function(x){return x[0]===id})[0];if(!set)return;
  var rows=masterTable(id,S.data);
  if(rows.length<2){toast('Master '+set[1]+' masih kosong.',true);return}
  await saveFile('master-'+id+'-'+d+'.'+fmt,fmt==='csv'?rowsToCsv(rows):xlsxBuild([{name:set[1],rows:rows}]));
}
async function exportJual(fmt){
  var X=xjData();if(!X.n){toast('Tidak ada penjualan pada pilihan ini.',true);return}
  var sel=xjSel(),tag=sel.length===xjNames().length?'semua':sel.length===1?sel[0].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''):sel.length+'-agregator';
  var name='penjualan-'+tag+'-'+iso(TODAY)+'.'+fmt;
  await saveFile(name,fmt==='csv'?rowsToCsv(X.rows):xlsxBuild([{name:'Penjualan',rows:X.rows}]));
}

function viewAlur(){return viewAlur0()+fulfillFlowCard()}
function viewAlur0(){
  var ck=integritas(S.data,TODAY),gagal=ck.filter(function(c){return!c.ok}),bad={};
  gagal.forEach(function(c){bad[c.tab]=c.level});
  var poOp=S.data.po.filter(poOpen).length,notInv=S.data.po.filter(function(p){return p.diterima>0&&!p.faktur&&p.status!=='Dibatalkan'}).length;
  var lanes=['Purchasing','Warehouse dan Master','Penjualan dan Finance','Accounting','Hasil'],LX=function(i){return 10+i*204};
  var N={
    rekom:[0,0,'Rekomendasi Pesan','rekom',reorderList(S.data).length+' perlu dipesan'],
    po:[0,1,'Purchase Order','po',poOp+' terbuka'],
    terima:[0,2,'Penerimaan Barang','terimapo',S.data.mutasi.filter(function(m){return m.jenis==='Penerimaan'}).length+' penerimaan'],
    fakpo:[0,3,'Faktur Pembelian','terimapo',notInv+' PO belum difaktur'],
    gudang:[1,1,'Stok dan Mutasi Gudang','stokgudang',S.data.stok.length+' barang, '+gudangList(S.data).length+' gudang'],
    master:[1,0,'Master Data','mdhome',S.data.agregator.length+' agregator, '+S.data.stok.length+' barang'],
    impor:[1,2,'Impor Data','pkimpor',S.data.pengiriman.length+' pengiriman'],
    jual:[2,0,'Penjualan','penjualan',S.data.penjualan.length+' faktur'],
    piut:[2,1,'Piutang','piutang',S.data.piutang.filter(function(p){return sisaPiut(p)>0}).length+' belum lunas'],
    kas:[2,2,'Kas dan Bank','kas',S.data.kas.length+' transaksi'],
    hut:[2,3,'Hutang','hutang',S.data.pembelian.filter(function(b){return sisaHut(b)>0}).length+' belum lunas'],
    buku:[4,0,'Buku Besar dan Saldo','bukubesar','Otomatis dari jurnal'],
    lap:[4,1,'Laporan Keuangan','laporan','Laba rugi, neraca, kas'],
    pajak:[4,2,'PPN dan PPh','ppn','Dari faktur dan jurnal'],
    kal:[4,3,'Kalender Pajak','kalender','Tenggat dan status']
  };
  var W=150,H=52,RY=function(r){return 52+r*86};
  var jx=LX(3),jy=RY(0),jh=RY(3)+H-RY(0);
  function pos(id,side){
    if(id==='jurnal')return side==='l'?[jx,0]:[jx+W,0];
    var n=N[id];return side==='l'?[LX(n[0]),RY(n[1])+H/2]:[LX(n[0])+W,RY(n[1])+H/2];
  }
  function edge(a,b,post){
    var na=N[a],nb=N[b],p1,p2,d;
    if(a!=='jurnal'&&b!=='jurnal'&&na[0]===nb[0]){
      var down=nb[1]>na[1],x=LX(na[0])+W/2;
      p1=[x,RY(na[1])+(down?H:0)];p2=[x,RY(nb[1])+(down?0:H)];
      return'<path class="fe" d="M'+p1[0]+','+p1[1]+' L'+p2[0]+','+p2[1]+'" marker-end="url(#ah)"/>';
    }
    var back=a!=='jurnal'&&b!=='jurnal'&&nb[0]<na[0];
    p1=back?pos(a,'l'):pos(a,'r');p2=back?pos(b,'r'):pos(b,'l');
    if(a==='jurnal')p1=[jx+W,p2[1]];
    if(b==='jurnal')p2=[jx,p1[1]];
    var dx=Math.max(24,Math.abs(p2[0]-p1[0])*0.45)*(back?-1:1);
    return'<path class="fe'+(post?' post':'')+'" d="M'+p1[0]+','+p1[1]+' C'+(p1[0]+dx)+','+p1[1]+' '+(p2[0]-dx)+','+p2[1]+' '+p2[0]+','+p2[1]+'"'+(post?'':' marker-end="url(#ah)"')+'/>';
  }
  var E=[['rekom','po'],['po','terima'],['terima','fakpo'],['terima','gudang'],['jual','gudang'],['master','jual'],['master','gudang'],['impor','jual'],['jual','piut'],['piut','kas'],['fakpo','hut'],['hut','kas']].map(function(e){return edge(e[0],e[1],false)}).join('')+edge('gudang','rekom',false);
  E+=['terima','fakpo','gudang','jual','kas','piut','hut'].map(function(a){return edge(a,'jurnal',true)}).join('');
  E+=['buku','lap','pajak','kal'].map(function(b){return edge('jurnal',b,true)}).join('');
  var nodes=Object.keys(N).map(function(k){var n=N[k],x=LX(n[0]),y=RY(n[1]);return'<a href="#'+n[3]+'" class="fn'+(bad[n[3]]?' '+bad[n[3]]:'')+'"><title>'+esc(n[2]+': '+n[4])+'</title><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" rx="8"/><text x="'+(x+10)+'" y="'+(y+21)+'" class="fl">'+esc(n[2])+'</text><text x="'+(x+10)+'" y="'+(y+39)+'" class="fs">'+esc(n[4])+'</text></a>'}).join('');
  var jn='<a href="#jurnal" class="fn j'+(bad.jurnal?' '+bad.jurnal:'')+'"><title>Jurnal Umum</title><rect x="'+jx+'" y="'+jy+'" width="'+W+'" height="'+jh+'" rx="8"/><text x="'+(jx+10)+'" y="'+(jy+jh/2-4)+'" class="fl">Jurnal Umum</text><text x="'+(jx+10)+'" y="'+(jy+jh/2+14)+'" class="fs">'+S.data.jurnal.length+' baris, posting otomatis</text></a>';
  var lh=lanes.map(function(l,i){return'<text x="'+LX(i)+'" y="26" class="fh">'+esc(l.toUpperCase())+'</text>'}).join('');
  var svg='<div class="flowwrap"><svg class="flow" viewBox="0 0 1020 '+(RY(3)+H+20)+'" role="img" aria-label="Diagram alur antar menu"><defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="fa"/></marker></defs>'+lh+E+jn+nodes+'</svg></div>';
  var legend='<p class="hint" style="margin-top:8px"><span class="lg solid"></span> alur proses &nbsp; <span class="lg dash"></span> posting jurnal otomatis &nbsp; Kotak bergaris merah punya pemeriksaan yang belum lolos. Klik kotak untuk membuka menunya.</p>';
  var rows=[
    ['Impor data pengiriman',['Paket dan riwayat pelacakan diperbarui','Penjualan dan piutang dibuat untuk paket selesai','Kas atau pencairan COD diposting','Agregator baru masuk master'],'Dr Piutang atau Kas, Cr Penjualan. Pencairan: Dr Kas, Cr Piutang','pkimpor'],
    ['Master Data agregator',['Daftar agregator dipakai Ekspor Data Penjualan','Penjualan terpilah lewat Paket dan rekap pengiriman'],'Tanpa jurnal','mdagregator'],
    ['Penjualan',['Stok berkurang di gudang terpilih','Mutasi Pengeluaran tercatat','Piutang atau kas masuk','PPN keluaran'],'Dr Kas atau Piutang, Cr Penjualan dan PPN Keluaran. Dr HPP, Cr Persediaan','penjualan'],
    ['Pelunasan piutang',['Kas masuk','Sisa piutang berkurang','Status penjualan menjadi Lunas'],'Dr Kas atau Bank, Cr Piutang','piutang'],
    ['Rekomendasi Pesan',['Barang di bawah minimum, dikurangi yang sudah dipesan','Tombol Buat PO mengisi formulir PO'],'Belum ada jurnal sampai barang diterima','rekom'],
    ['Terima barang dari PO',['Mutasi Penerimaan','Stok bertambah','Harga pokok dihitung rata-rata','Status PO dan jumlah diterima diperbarui'],'Dr Persediaan, Cr Barang Diterima Belum Ditagih (2150)','terimapo'],
    ['Faktur dari PO',['Pembelian dan hutang tercatat','PO ditandai sudah difakturkan','Jatuh tempo mengikuti termin pemasok','PPN masukan'],'Dr 2150 dan PPN Masukan, Cr Hutang Usaha','terimapo'],
    ['Pembayaran hutang',['Kas keluar','Sisa hutang berkurang'],'Dr Hutang Usaha, Cr Kas atau Bank','hutang'],
    ['Pengeluaran dan stok opname',['Mutasi gudang','Stok disesuaikan'],'Dr atau Cr Beban Selisih Persediaan lawan Persediaan','opname'],
    ['Transfer antar gudang',['Dua mutasi (keluar dan masuk)','Stok total tetap'],'Tanpa jurnal','transfer'],
    ['Atur target brand',['Target penjualan, spending, dan ROAS per brand per bulan','Realisasi dihitung otomatis dari Penjualan (lewat kategori) dan Spending Iklan','Capaian muncul di Ringkasan Marketing dan laporan'],'Tanpa jurnal','mktarget'],
    ['Catat spending iklan',['Baris iklan dengan omzet iklan (ROAS)','Kas keluar tercatat','Realisasi spending brand bertambah'],'Dr Beban Pemasaran dan Iklan (6800), Cr Kas atau Bank','mkiklan'],
    ['Paket pengiriman (otomatis dari Fulfillment)',['Paket dan riwayat pelacakan tercatat','Estimasi tiba dihitung dari layanan','Claim paket bermasalah lewat Input Claim Paket'],'Dr Kas atau Bank, Cr Beban Transportasi (6400) saat claim cair','pkdaftar'],
    ['Perbarui status paket',['Status dan tanggal terima di sheet Paket','Satu baris riwayat pelacakan','Terlambat dan bermasalah muncul di Ringkasan Paket'],'Tanpa jurnal','pklacak'],
    ['Ajukan persetujuan',['Antrean Manager Operasional','Lalu General Manager mengetahui','Nama dan tanggal masuk ke form PDF'],'Tanpa jurnal, hanya status dokumen','antrean'],
    ['Semua jurnal',['Buku Besar dan Neraca Saldo','Laba Rugi, Neraca, Arus Kas','PPN dan taksiran PPh Badan','Kalender Pajak'],'Dihitung ulang otomatis dari sheet Jurnal','laporan'],
    ['Hapus penjualan atau pembelian',['Pilihan Hapus beserta data terkait','Jurnal, kas, piutang, dan mutasi ikut dibersihkan','Stok penjualan dikembalikan'],'Jurnal terkait dihapus agar saldo tetap cocok','penjualan']
  ];
  var tbl='<div class="tablewrap"><table class="rtbl2"><thead><tr><th>Kalau Anda</th><th>Otomatis terjadi</th><th>Jurnal</th></tr></thead><tbody>'+rows.map(function(r){return'<tr><th scope="row"><a href="#'+r[3]+'">'+esc(r[0])+'</a></th><td>'+r[1].map(function(x){return'<span class="tg">'+esc(x)+'</span>'}).join(' ')+'</td><td>'+esc(r[2])+'</td></tr>'}).join('')+'</tbody></table></div>';
  var cks='<ul class="checks">'+ck.map(function(c){return'<li>'+chip(c.ok?'Cocok':c.level==='warn'?'Periksa':'Tidak cocok',c.ok?'ok':c.level==='warn'?'warn':'crit')+'<div><b>'+esc(c.judul)+'</b><span>'+esc(c.detail)+'</span></div>'+(c.ok?'':'<a class="btn sm" href="#'+c.tab+'">Buka</a>')+'</li>'}).join('')+'</ul>';
  return'<div class="grid">'+flowCair()+'<section class="card s12"><div class="cardhead ctl"><h2>Alur antar menu</h2><span class="hint">'+(gagal.length?gagal.length+' dari '+ck.length+' pemeriksaan perlu perhatian':'Semua '+ck.length+' pemeriksaan cocok')+'</span></div>'+svg+legend+'</section>'+
    '<section class="card s12"><h2>Pemeriksaan keterhubungan data</h2><p class="hint" style="margin-bottom:10px">Membandingkan sheet rincian (Stok, Piutang, Pembelian, PO) dengan akun di Jurnal. Selisih biasanya berasal dari data yang diisi atau diubah langsung di sheet tanpa lewat menu.</p>'+cks+'</section>'+
    '<section class="card s12"><h2>Apa yang terjadi otomatis</h2>'+tbl+'</section></div>';
}

