/* ===== KOL, Influencer, dan Affiliate: data, kampanye, biaya, pembayaran, dan komisi dari marketplace ===== */
BN_ICON.kol='M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1M19 4v4M17 6h4';
TSUB.kol=[['Ringkasan',['koldash']],['Data',['koldata','kolkamp']],['Biaya',['kolbiaya','kolmp']]];
TF.koldash='p';TF.kolbiaya='p';TF.kolmp='p';TF.koldata='';TF.kolkamp='';
var KOL_TIPE=['KOL / Influencer','Affiliate','Live Host','Brand Ambassador','Endorser Lainnya'],KOL_PLAT=['TikTok','Instagram','YouTube','Shopee','Lazada','Facebook','Lainnya'];
var KOL_JENIS={'Fee Tetap':'6830','Komisi Penjualan':'6840','Bonus / Insentif':'6830','Sampel / Endorse Barang':'6850','Biaya Lain':'6830'};
var KOL_SHEETS=['KolData','KolKampanye','KolBiaya'];
function kD(k){return S.data[k]||(S.data[k]=[])}
/* Menambahkan akun baru (bagan akun bawaan) ke sheet Akun bila belum ada, agar laporan keuangan menggolongkan dengan benar. */
function akunBaruRows(kodes){
  if(!S.data.akun||!S.data.akun.length)return[];
  var have=acctMap(S.data.akun),out=[];
  kodes.forEach(function(k){if(have[k])return;var c=COA.find(function(x){return x[0]===k});if(c)out.push({kode:c[0],nama:c[1],tipe:c[2],normal:c[3]})});
  return out.length?[['Akun',out]]:[];
}
function kolMissingBanner(){
  return nxMissing(KOL_SHEETS)?'<section class="card s12"><h2>Sheet KOL dan Affiliate belum ada</h2><p class="hint">Datanya disimpan di sheet <b>KolData</b>, <b>KolKampanye</b>, dan <b>KolBiaya</b>. Sheet lain tidak diubah.</p><div class="actions"><button type="button" class="btn primary" data-act="mk-sheets" data-n="'+KOL_SHEETS.join(',')+'"'+(S.busy?' disabled':'')+'>Buat sheet KOL</button></div></section>':'';
}
function kolAktif(){return kD('koldata').filter(function(x){return String(x.status||'Aktif').toLowerCase()!=='nonaktif'})}
function kolBy(kode){return kD('koldata').find(function(x){return x.kode===kode})}
function kolSisa(b){return Math.max(0,b.jumlah-(b.pphJml||0)-(b.dibayar||0))}
function kolMpAgg(from,to){
  var by={},tot={omzet:0,admin:0,lain:0,aff:0,cair:0,n:0,belum:0};
  (S.data.mpc||[]).forEach(function(x){
    var d=pdate(x.tgl);if(!d||(from&&d<from)||(to&&d>=to))return;
    var k=x.ch+'|'+(x.toko||''),o=by[k]||(by[k]={ch:x.ch,toko:x.toko||'',omzet:0,admin:0,lay:0,aff:0,cair:0,n:0,belum:0});
    var af=x.aff||0;o.omzet+=x.omzet;o.admin+=x.admin;o.lay+=x.lain-af;o.aff+=af;o.cair+=x.cair;o.n++;if(!x.jr)o.belum++;
    tot.omzet+=x.omzet;tot.admin+=x.admin;tot.lain+=x.lain-af;tot.aff+=af;tot.cair+=x.cair;tot.n++;if(!x.jr)tot.belum++;
  });
  return{rows:Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return b.aff-a.aff}),tot:tot};
}
function kolBiayaIn(from,to){return kD('kolbiaya').filter(function(b){return(!from||b.tgl>=from)&&(!to||b.tgl<to)})}
/* ---------- Ringkasan ---------- */
function viewKolDash(){
  var r=range(),B=kolBiayaIn(r[0],r[1]),M=kolMpAgg(r[0],r[1]),manual=sum(B,function(b){return b.jumlah}),aff=M.tot.aff,hut=sum(kD('kolbiaya'),kolSisa);
  var kamp=kD('kolkamp').filter(function(k){return k.tgl&&(!r[0]||k.tgl>=r[0])&&(!r[1]||k.tgl<r[1])}),om=sum(kamp,function(k){return k.omzet}),bk=sum(kamp,function(k){return k.fee+k.sampel});
  var kp='<div class="s12"><div class="kpis">'+kpi('Biaya KOL dan affiliate',rp(manual+aff),'<span>'+periodName()+'</span>')+kpi('Dicatat manual',rp(manual),'<span>Fee, komisi, sampel</span>')+kpi('Komisi affiliate marketplace',rp(aff),'<span>Dari import pencairan</span>')+kpi('Belum dibayar',rp(hut),'<span>Hutang ke KOL (akun 2700)</span>',hut>0)+kpi('ROI kampanye',bk>0?dec(om/bk)+'x':'-','<span>Omzet hasil '+rpShort(om)+' dari biaya '+rpShort(bk)+'</span>')+'</div></div>';
  var by={};B.forEach(function(b){var o=by[b.kode]||(by[b.kode]={kode:b.kode,nama:b.nama,biaya:0,sisa:0,n:0,omzet:0});o.biaya+=b.jumlah;o.sisa+=kolSisa(b);o.n++});
  kD('kolkamp').forEach(function(k){if(by[k.kode]&&k.tgl&&(!r[0]||k.tgl>=r[0])&&(!r[1]||k.tgl<r[1]))by[k.kode].omzet+=k.omzet});
  var rows=Object.keys(by).map(function(k){return by[k]});
  var cols=[{k:'n',l:'KOL / Affiliate',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b><br><small class="dim">'+esc(x.kode)+'</small>'}},{k:'c',l:'Transaksi',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},
    {k:'b',l:'Total biaya',al:'r',n:1,v:function(x){return x.biaya},f:function(x){return rp(x.biaya)}},{k:'s',l:'Belum dibayar',al:'r',n:1,v:function(x){return x.sisa},f:function(x){return x.sisa>0?'<b style="color:var(--warn)">'+rp(x.sisa)+'</b>':'-'}},
    {k:'o',l:'Omzet hasil kampanye',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return x.omzet?rp(x.omzet):'-'}},{k:'r',l:'ROI',al:'r',n:1,v:function(x){return x.biaya?x.omzet/x.biaya:0},f:function(x){return x.omzet&&x.biaya?dec(x.omzet/x.biaya)+'x':'-'}}];
  return'<div class="grid">'+kolMissingBanner()+kp+'<section class="card s12"><h2>Biaya per KOL dan affiliate</h2>'+table('koldash',cols,rows,{empty:'Belum ada biaya pada periode ini. Catat di Biaya dan Pembayaran.'})+'<p class="hint" style="margin-top:8px">Biaya manual dijurnal ke akun 6830, 6840, atau 6850 dan masuk Laba Rugi. Komisi affiliate dari import marketplace dijurnal lewat menu Penjualan Marketplace > Jurnal Marketplace (akun 6840).</p></section></div>';
}
/* ---------- Data KOL ---------- */
function viewKolData(){
  var opt=function(a){return a.map(function(x){return'<option>'+esc(x)+'</option>'}).join('')};
  var form=formCard('kolDataForm','Tambah KOL atau affiliate',
    inp('kdNama','Nama','required autocomplete="off"','wide')+sel('kdTipe','Tipe',opt(KOL_TIPE))+sel('kdPlat','Platform utama',opt(KOL_PLAT))+inp('kdAkun','Akun sosmed / username','autocomplete="off"')+inp('kdHp','No HP / WhatsApp','autocomplete="off"')+
    inp('kdRek','Rekening (bank, nomor, atas nama)','autocomplete="off"','wide')+inp('kdNpwp','NPWP (bila ada)','autocomplete="off"')+inp('kdFee','Tarif fee standar (Rp)','type="number" min="0" step="1" value="0"')+inp('kdKom','Komisi (% dari penjualan)','type="number" min="0" step="0.1" value="0"')+inp('kdRef','Kode referral / voucher','autocomplete="off"')+inp('kdCat','Catatan','autocomplete="off"','wide'),
    'Simpan','Tarif dan komisi hanya sebagai acuan; nilai sebenarnya diisi per kampanye dan per biaya.','s12');
  var cols=[{k:'k',l:'Kode',v:function(x){return x.kode},nw:1},{k:'n',l:'Nama',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b><br><small class="dim">'+esc(x.akun||'')+'</small>'}},{k:'t',l:'Tipe',v:function(x){return x.tipe}},{k:'p',l:'Platform',v:function(x){return x.platform}},
    {k:'f',l:'Tarif fee',al:'r',n:1,v:function(x){return x.tarifFee},f:function(x){return rp(x.tarifFee||0)}},{k:'km',l:'Komisi',al:'r',n:1,v:function(x){return x.komisi},f:function(x){return dec(x.komisi||0)+'%'}},{k:'r',l:'Kode referral',v:function(x){return x.ref}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status||'Aktif',String(x.status||'Aktif').toLowerCase()==='nonaktif'?'warn':'ok')}}];
  return'<div class="grid">'+kolMissingBanner()+form+'<section class="card s12"><h2>Daftar KOL dan affiliate</h2>'+table('koldata',cols,kD('koldata'),{empty:'Belum ada data.'})+'</section></div>';
}
function onKolData(){
  var nama=v('kdNama').trim();if(!nama)return fail('kolDataForm','Isi nama.');
  if(!mkReady('kolDataForm',['KolData']))return;
  if(kD('koldata').some(function(x){return String(x.nama).toLowerCase()===nama.toLowerCase()}))return fail('kolDataForm','Nama itu sudah ada.');
  commit('kolDataForm',{appends:[['KolData',[{kode:nextNo(kD('koldata'),'kode','KOL-',3),nama:nama,tipe:v('kdTipe'),platform:v('kdPlat'),akun:v('kdAkun').trim(),hp:v('kdHp').trim(),rek:v('kdRek').trim(),npwp:v('kdNpwp').trim(),tarifFee:Math.max(0,Math.round(num(v('kdFee')))),komisi:Math.max(0,parseFloat(v('kdKom'))||0),ref:v('kdRef').trim(),status:'Aktif',cat:v('kdCat').trim()}]]],ok:nama+' tersimpan.'});
}
/* ---------- Kampanye ---------- */
var KOL_ST=['Rencana','Berjalan','Selesai','Batal'];
function kolOpts(){return kolAktif().map(function(k){return'<option value="'+esc(k.kode)+'">'+esc(k.nama)+' ('+esc(k.tipe||'')+')</option>'}).join('')}
function viewKolKamp(){
  var br=(S.data.brand||[]).map(function(b){return'<option value="'+esc(b.nama)+'">'}).join('');
  var form=formCard('kolKampForm','Buat kampanye atau kontrak',
    sel('kkKol','KOL / affiliate',kolOpts(),'wide')+inp('kkNama','Nama kampanye','required autocomplete="off"','wide')+inp('kkMulai','Mulai','type="date" required value="'+iso(TODAY)+'"')+inp('kkSelesai','Selesai','type="date"')+
    '<label for="kkBrand">Brand<input id="kkBrand" list="kkBrandL" autocomplete="off"><datalist id="kkBrandL">'+br+'</datalist></label>'+inp('kkDeliv','Deliverable (mis. 3 video, 5 story)','autocomplete="off"')+
    inp('kkFee','Fee tetap (Rp)','type="number" min="0" step="1" value="0"')+inp('kkKom','Komisi (%)','type="number" min="0" step="0.1" value="0"')+inp('kkSampel','Nilai sampel produk (Rp)','type="number" min="0" step="1" value="0"')+inp('kkLink','Link konten / brief','autocomplete="off"','wide'),
    'Simpan kampanye','Kontrak hanya mencatat kesepakatan. Biaya baru masuk jurnal setelah dicatat di Biaya dan Pembayaran.','s12');
  var upd=formCard('kolKampUpd','Perbarui hasil kampanye',
    sel('kuNo','Kampanye',kD('kolkamp').map(function(k){return'<option value="'+esc(k.no)+'">'+esc(k.no)+' - '+esc(k.kampanye)+' ('+esc(k.nama)+')</option>'}).join(''),'wide')+sel('kuSt','Status',KOL_ST.map(function(s){return'<option>'+s+'</option>'}).join(''))+inp('kuOm','Omzet hasil (Rp)','type="number" min="0" step="1"'),
    'Perbarui','Omzet hasil dipakai menghitung ROI kampanye di Ringkasan.','s12');
  var cols=[{k:'no',l:'No',v:function(x){return x.no},nw:1},{k:'k',l:'Kampanye',v:function(x){return x.kampanye},f:function(x){return'<b>'+esc(x.kampanye)+'</b><br><small class="dim">'+esc(x.nama)+(x.brand?' | '+esc(x.brand):'')+'</small>'}},{k:'t',l:'Periode',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))+(x.selesai?' s.d. '+esc(fd(x.selesai)):'')}},
    {k:'f',l:'Fee',al:'r',n:1,v:function(x){return x.fee},f:function(x){return rp(x.fee)}},{k:'km',l:'Komisi',al:'r',n:1,v:function(x){return x.komisi},f:function(x){return dec(x.komisi||0)+'%'}},{k:'o',l:'Omzet hasil',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return x.omzet?rp(x.omzet):'-'}},
    {k:'s',l:'Status',v:function(x){return x.status},f:function(x){return chip(x.status||'Rencana',x.status==='Selesai'?'ok':x.status==='Batal'?'crit':'warn')}}];
  return'<div class="grid">'+kolMissingBanner()+form+upd+'<section class="card s12"><h2>Daftar kampanye</h2>'+table('kolkamp',cols,kD('kolkamp').slice().sort(function(a,b){return b.tgl-a.tgl}),{empty:'Belum ada kampanye.'})+'</section></div>';
}
function onKolKamp(){
  var kode=v('kkKol'),k=kolBy(kode),nama=v('kkNama').trim(),tgl=pdate(v('kkMulai'));
  if(!k||!nama||!tgl)return fail('kolKampForm','Pilih KOL dan isi nama kampanye serta tanggal mulai.');
  if(!mkReady('kolKampForm',['KolKampanye']))return;
  commit('kolKampForm',{appends:[['KolKampanye',[{no:nextNo(kD('kolkamp'),'no','KMP-'+TODAY.getFullYear()+'-',3),tgl:tgl,selesai:pdate(v('kkSelesai')),kode:kode,nama:k.nama,brand:v('kkBrand').trim(),kampanye:nama,deliv:v('kkDeliv').trim(),fee:Math.max(0,Math.round(num(v('kkFee')))),komisi:Math.max(0,parseFloat(v('kkKom'))||0),sampel:Math.max(0,Math.round(num(v('kkSampel')))),omzet:0,status:'Rencana',link:v('kkLink').trim(),cat:''}]]],ok:'Kampanye tersimpan.'});
}
function onKolKampUpd(){
  var k=kD('kolkamp').find(function(x){return x.no===v('kuNo')});if(!k)return fail('kolKampUpd','Pilih kampanye.');
  if(!mkReady('kolKampUpd',['KolKampanye']))return;
  var ups=[{sheet:'KolKampanye',obj:k,field:'status',value:v('kuSt')}];if(v('kuOm')!=='')ups.push({sheet:'KolKampanye',obj:k,field:'omzet',value:Math.max(0,Math.round(num(v('kuOm'))))});
  commit('kolKampUpd',{updates:ups,ok:'Kampanye '+k.no+' diperbarui.'});
}
/* ---------- Biaya dan pembayaran ---------- */
function kolPphSaran(){
  var j=v('kbPph'),bruto=Math.round(num(v('kbJml')));
  var p=j==='PPh 23'?0.02:j==='PPh 21'?0.025:0;
  var el=$('kbPphJml');if(el)el.value=p?Math.round(bruto*p):0;
}
function viewKolBiaya(){
  var r=range(),B=kolBiayaIn(r[0],r[1]).slice().sort(function(a,b){return b.tgl-a.tgl||(a.no<b.no?1:-1)});
  var gud=gudangList(S.data);
  var form=formCard('kolBiayaForm','Catat biaya KOL atau affiliate',
    sel('kbKol','KOL / affiliate',kolOpts(),'wide')+inp('kbTgl','Tanggal','type="date" required value="'+iso(TODAY)+'"')+
    sel('kbKamp','Kampanye (opsional)','<option value="">-</option>'+kD('kolkamp').map(function(k){return'<option value="'+esc(k.no)+'">'+esc(k.no)+' - '+esc(k.kampanye)+'</option>'}).join(''))+
    sel('kbJenis','Jenis biaya',Object.keys(KOL_JENIS).map(function(j){return'<option>'+j+'</option>'}).join(''))+inp('kbJml','Jumlah bruto (Rp)','type="number" min="0" step="1"')+
    sel('kbPph','Pemotongan pajak','<option value="">Tidak ada</option><option>PPh 23</option><option>PPh 21</option>')+inp('kbPphJml','PPh dipotong (Rp)','type="number" min="0" step="1" value="0"')+
    sel('kbBrg','Barang sampel (khusus jenis Sampel)','<option value="">-</option>'+S.data.stok.map(function(s){return'<option value="'+esc(s.kode)+'">'+esc(s.nama)+' (stok '+nf.format(s.stok)+')</option>'}).join(''),'wide')+
    inp('kbQty','Qty sampel','type="number" min="1" step="1" value="1"')+sel('kbGud','Gudang sampel',gud.map(function(g){return'<option>'+esc(g)+'</option>'}).join(''))+inp('kbKet','Keterangan','autocomplete="off"','wide'),
    'Simpan biaya','Fee dan komisi: beban (6830 atau 6840) didebit, PPh yang dipotong dan hutang ke KOL (2700) dikredit. Sampel: beban 6850 didebit sebesar HPP, persediaan (1400) dikredit, stok berkurang. Saran PPh hanya perkiraan: PPh 23 sebesar 2%, PPh 21 sebesar 2,5% dari bruto (5% atas 50% penghasilan); sesuaikan dengan ketentuan yang berlaku.','s12');
  var out=kD('kolbiaya').filter(function(b){return kolSisa(b)>0.5});
  var pay=formCard('kolBayarForm','Bayar KOL atau affiliate',
    sel('kyNo','Biaya yang dibayar',out.map(function(b){return'<option value="'+esc(b.no)+'">'+esc(b.no)+' - '+esc(b.nama)+' - sisa '+rp(kolSisa(b))+'</option>'}).join(''),'wide')+inp('kyTgl','Tanggal bayar','type="date" required value="'+iso(TODAY)+'"')+inp('kyJml','Jumlah dibayar (Rp, kosong = seluruh sisa)','type="number" min="0" step="1"')+
    sel('kyAkun','Dibayar dari',cashAccts(S.data.akun).map(function(a){return'<option value="'+esc(a.kode)+'">'+esc(a.nama)+'</option>'}).join('')),
    'Catat pembayaran','Hutang KOL (2700) didebit, kas atau bank dikredit, dan kas keluar tercatat.','s12');
  var cols=[{k:'t',l:'Tanggal',v:function(x){return x.tgl},f:function(x){return esc(fd(x.tgl))},nw:1},{k:'no',l:'No',v:function(x){return x.no},nw:1},{k:'n',l:'KOL / affiliate',v:function(x){return x.nama},f:function(x){return'<b>'+esc(x.nama)+'</b>'+(x.kampanye?'<br><small class="dim">'+esc(x.kampanye)+'</small>':'')}},
    {k:'j',l:'Jenis',v:function(x){return x.jenis}},{k:'b',l:'Bruto',al:'r',n:1,v:function(x){return x.jumlah},f:function(x){return rp(x.jumlah)}},{k:'p',l:'PPh',al:'r',n:1,v:function(x){return x.pphJml},f:function(x){return x.pphJml?rp(x.pphJml)+'<br><small class="dim">'+esc(x.pph)+'</small>':'-'}},
    {k:'d',l:'Dibayar',al:'r',n:1,v:function(x){return x.dibayar},f:function(x){return rp(x.dibayar||0)}},{k:'s',l:'Sisa',al:'r',n:1,v:function(x){return kolSisa(x)},f:function(x){return kolSisa(x)>0.5?'<b style="color:var(--warn)">'+rp(kolSisa(x))+'</b>':chip('Lunas','ok')}},{k:'jr',l:'Jurnal',v:function(x){return x.jr},nw:1},{k:'kui',l:'',ns:1,v:function(){return 0},f:function(x){return'<button type="button" class="btn sm" data-kol-kui="'+esc(x.no)+'">Bukti PDF</button>'}}];
  return'<div class="grid">'+kolMissingBanner()+form+pay+'<section class="card s12"><h2>Riwayat biaya ('+periodName()+')</h2>'+table('kolbiaya',cols,B,{empty:'Belum ada biaya pada periode ini.'})+'</section></div>';
}
function onKolBiaya(){
  var k=kolBy(v('kbKol')),tgl=pdate(v('kbTgl')),jenis=v('kbJenis'),ket=v('kbKet').trim();
  if(!k||!tgl)return fail('kolBiayaForm','Pilih KOL dan isi tanggal.');
  if(!mkReady('kolBiayaForm',['KolBiaya']))return;
  var no=nextNo(kD('kolbiaya'),'no','KB-'+TODAY.getFullYear()+'-',4),ups=[],apps=[],bruto,akunB=KOL_JENIS[jenis]||'6830',lines,ketJ='Biaya '+jenis+' '+k.nama+' ('+no+')'+(ket?' - '+ket:'');
  if(jenis==='Sampel / Endorse Barang'){
    var s=stokOf(v('kbBrg')),q=Math.floor(+v('kbQty')||0),g=v('kbGud')||GUDANG0;
    if(!s)return fail('kolBiayaForm','Pilih barang sampel.');if(!(q>0))return fail('kolBiayaForm','Qty sampel harus lebih dari 0.');
    if(q>s.stok)return fail('kolBiayaForm','Stok '+s.nama+' hanya '+nf.format(s.stok)+'.');
    if(q>stokDi(s.kode,g))return fail('kolBiayaForm','Stok '+s.nama+' di '+g+' hanya '+nf.format(stokDi(s.kode,g))+'.');
    bruto=Math.round(q*s.hpp);if(!(bruto>0))return fail('kolBiayaForm','HPP barang belum terisi.');
    ups.push({sheet:'Stok',obj:s,field:'stok',value:s.stok-q});apps.push(['Mutasi',[mutObj(no,'Pengeluaran',s.kode,g,-q,'Sampel KOL '+k.nama+' ('+no+')',tgl)]]);
    lines=[['6850',bruto,0],['1400',0,bruto]];ket=(ket?ket+' | ':'')+s.nama+' x'+q;
    apps.push(['KolBiaya',[{tgl:tgl,no:no,kode:k.kode,nama:k.nama,kampanye:v('kbKamp'),jenis:jenis,jumlah:bruto,pph:'',pphJml:0,dibayar:bruto,sumber:'Manual',ket:ket,jr:''}]]);
  }else{
    bruto=Math.round(num(v('kbJml')));if(!(bruto>0))return fail('kolBiayaForm','Isi jumlah biaya.');
    var pj=v('kbPph'),pp=Math.max(0,Math.min(bruto,Math.round(num(v('kbPphJml'))))),ak=pj==='PPh 21'?'2300':'2400';
    if(!pj)pp=0;
    lines=[[akunB,bruto,0],[ak,0,pp],['2700',0,bruto-pp]];
    apps.push(['KolBiaya',[{tgl:tgl,no:no,kode:k.kode,nama:k.nama,kampanye:v('kbKamp'),jenis:jenis,jumlah:bruto,pph:pj,pphJml:pp,dibayar:0,sumber:'Manual',ket:ket,jr:''}]]);
  }
  var jl=jLines(tgl,ketJ,lines);apps.push(['Jurnal',jl]);
  apps.find(function(a){return a[0]==='KolBiaya'})[1][0].jr=jl[0]?jl[0].no:'';
  commit('kolBiayaForm',{appends:akunBaruRows([akunB,'2700']).concat(apps),updates:ups,ok:'Biaya '+no+' ('+rp(bruto)+') tercatat dan dijurnal.'});
}
function onKolBayar(){
  var b=kD('kolbiaya').find(function(x){return x.no===v('kyNo')}),tgl=pdate(v('kyTgl')),ak=v('kyAkun');
  if(!b||!tgl||!ak)return fail('kolBayarForm','Pilih biaya, tanggal, dan sumber dana.');
  if(!mkReady('kolBayarForm',['KolBiaya']))return;
  var sisa=kolSisa(b),jm=v('kyJml')===''?sisa:Math.round(num(v('kyJml')));
  if(!(jm>0)||jm>sisa+0.5)return fail('kolBayarForm','Jumlah harus lebih dari 0 dan paling banyak '+rp(sisa)+'.');
  var ket='Bayar '+b.nama+' ('+b.no+')';
  commit('kolBayarForm',{appends:[['Kas',[{tgl:tgl,ket:ket,jenis:'Keluar',akun:accName(ak),jumlah:jm}]],['Jurnal',jLines(tgl,ket,[['2700',jm,0],[ak,0,jm]])]],updates:[{sheet:'KolBiaya',obj:b,field:'dibayar',value:(b.dibayar||0)+jm}],ok:'Pembayaran '+rp(jm)+' tercatat.'});
}
document.addEventListener('change',function(e){var t=e.target;if(t&&(t.id==='kbPph'))kolPphSaran()});
document.addEventListener('input',function(e){var t=e.target;if(t&&t.id==='kbJml')kolPphSaran()});
/* ---------- Komisi dari marketplace ---------- */
function viewKolMp(){
  var r=range(),A=kolMpAgg(r[0],r[1]);
  var ban=nxColBanner('MpCair','Kolom Komisi Affiliate dan No Jurnal diperlukan agar komisi affiliate tercatat terpisah dari biaya lain.');
  var kp='<div class="s12"><div class="kpis">'+kpi('Komisi affiliate',rp(A.tot.aff),'<span>'+periodName()+'</span>')+kpi('Biaya admin marketplace',rp(A.tot.admin),'<span>Komisi platform</span>')+kpi('Biaya layanan dan lain',rp(A.tot.lain),'<span>Selain affiliate</span>')+kpi('Belum dijurnal',nf.format(A.tot.belum)+' baris','<span>Lihat Jurnal Marketplace</span>',A.tot.belum>0)+'</div></div>';
  var cols=[{k:'c',l:'Saluran',v:function(x){return x.ch+x.toko},f:function(x){return'<b>'+esc(x.ch)+'</b>'+(x.toko?'<br><small class="dim">'+esc(x.toko)+'</small>':'')}},{k:'n',l:'Pesanan',al:'r',n:1,v:function(x){return x.n},f:function(x){return nf.format(x.n)}},
    {k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},{k:'a',l:'Biaya admin',al:'r',n:1,v:function(x){return x.admin},f:function(x){return rp(x.admin)}},{k:'l',l:'Layanan dan lain',al:'r',n:1,v:function(x){return x.lay},f:function(x){return rp(x.lay)}},
    {k:'f',l:'Komisi affiliate',al:'r',n:1,v:function(x){return x.aff},f:function(x){return x.aff?'<b>'+rp(x.aff)+'</b>':'-'}},{k:'p',l:'% affiliate',al:'r',n:1,v:function(x){return x.omzet?x.aff/x.omzet:0},f:function(x){return x.omzet?dec(x.aff/x.omzet*100)+'%':'-'}},{k:'d',l:'Dana cair',al:'r',n:1,v:function(x){return x.cair},f:function(x){return rp(x.cair)}},{k:'b',l:'Belum dijurnal',al:'r',n:1,v:function(x){return x.belum},f:function(x){return x.belum?chip(nf.format(x.belum),'warn'):chip('Selesai','ok')}}];
  return'<div class="grid">'+ban+kp+'<section class="card s12"><h2>Rincian potongan marketplace per saluran</h2>'+table('kolmp',cols,A.rows,{empty:'Belum ada data pencairan pada periode ini. Import laporan penghasilan di Penjualan Marketplace > Pencairan Dana.'})+
    '<p class="hint" style="margin-top:8px">Komisi affiliate dibaca dari kolom komisi afiliasi pada laporan penghasilan Shopee, TikTok Shop, dan Lazada bila tersedia. Bila laporan tidak punya kolom itu, nilainya nol dan biaya masuk ke layanan dan lain. Setelah import, buka Jurnal Marketplace untuk memposting ke akun 6840 (komisi affiliate), 6860 (admin), dan 6870 (layanan).</p></section></div>';
}
VIEWS.koldash=viewKolDash;VIEWS.koldata=viewKolData;VIEWS.kolkamp=viewKolKamp;VIEWS.kolbiaya=viewKolBiaya;VIEWS.kolmp=viewKolMp;
