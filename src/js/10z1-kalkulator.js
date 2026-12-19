/* ===== Menu Kalkulator: Kalkulator Pajak dan Kalkulator Bisnis (hitung langsung saat mengetik) ===== */
BN_ICON.kalk='M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8.5 7h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01';
BN_ICON.ai='M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z';
TSUB.kalk=[['Pajak',['kalpajak']],['Usaha',['kalusaha','kalbisnis']]];
TSUB.ai=[['Konsultan',['aikonsul','aimasukan']]];
['kalpajak','kalusaha','aikonsul','aimasukan','rekonperiode','mphub'].forEach(function(t){TF[t]=''});
S.calc=S.calc||{};

function kcNum(x){var n=parseFloat(x);return isFinite(n)?n:0}
function kcVal(c,f){var v=S.calc[c+'_'+f.k];if(v==null)v=(typeof f.def==='function'?f.def():f.def);return v}
function kcGet(c,fields){var o={};fields.forEach(function(f){var v=kcVal(c,f);o[f.k]=f.t==='s'?String(v):kcNum(v)});return o}
function kcField(c,f){
  var id='kc_'+c+'_'+f.k,v=kcVal(c,f);
  if(f.t==='s'){
    return'<label for="'+id+'">'+esc(f.l)+'<select id="'+id+'" data-kc="'+c+'" data-k="'+f.k+'">'+f.o.map(function(o){return'<option value="'+esc(o[0])+'"'+(String(v)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select></label>';
  }
  return'<label for="'+id+'">'+esc(f.l)+'<input id="'+id+'" type="number" step="any" inputmode="decimal" data-kc="'+c+'" data-k="'+f.k+'" value="'+esc(v)+'"></label>';
}
function kcRows(rows){
  return'<div class="tbl"><table><tbody>'+rows.map(function(r){
    if(r.h)return'<tr><th colspan="2" class="ns" style="text-align:left">'+esc(r.h)+'</th></tr>';
    return'<tr'+(r.b?' class="b"':'')+'><td>'+esc(r.l)+'</td><td class="r n">'+(r.b?'<b>'+esc(r.v)+'</b>':esc(r.v))+'</td></tr>';
  }).join('')+'</tbody></table></div>';
}
function kcOutHtml(def,c){
  var res;
  try{res=def.calc(kcGet(c,def.f))}catch(e){res={rows:[{l:'Perhitungan gagal',v:String(e&&e.message||e)}],notes:[]}}
  var kp=(res.kpi||[]).map(function(k){return kpi(k[0],k[1],k[2]||'',k[3])}).join('');
  return(kp?'<div class="kpis" style="margin-bottom:10px">'+kp+'</div>':'')+kcRows(res.rows)+
    (res.notes&&res.notes.length?'<ul class="hint" style="margin:8px 0 0 18px">'+res.notes.map(function(n){return'<li>'+esc(n)+'</li>'}).join('')+'</ul>':'');
}
function kcView(list,tabKey,intro){
  var cur=S.calc[tabKey]||list[0].id,def=list.find(function(x){return x.id===cur})||list[0];cur=def.id;
  var opts=list.map(function(x){return'<option value="'+x.id+'"'+(x.id===cur?' selected':'')+'>'+esc(x.l)+'</option>'}).join('');
  return'<div class="grid">'+
    '<section class="card s12"><h2>Pilih kalkulator</h2><div class="form-grid"><label for="kcPilih">Jenis perhitungan<select id="kcPilih" data-kcpilih="'+tabKey+'">'+opts+'</select></label></div>'+
    '<p class="hint" style="margin-top:8px">'+esc(intro)+'</p></section>'+
    '<section class="card s6"><h2>'+esc(def.l)+'</h2><p class="hint" style="margin-bottom:8px">'+esc(def.d)+'</p><div class="form-grid">'+def.f.map(function(f){return kcField(cur,f)}).join('')+'</div></section>'+
    '<section class="card s6"><h2>Hasil</h2><div id="kcOut" data-kcout="'+cur+'">'+kcOutHtml(def,cur)+'</div></section></div>';
}
var KC_LIST=[];
function kcRun(){
  var o=document.getElementById('kcOut');if(!o)return;
  var c=o.getAttribute('data-kcout'),def=KC_LIST.find(function(x){return x.id===c});
  if(def)o.innerHTML=kcOutHtml(def,c);
}
document.addEventListener('input',function(e){
  var t=e.target;if(!t||!t.getAttribute)return;
  var c=t.getAttribute('data-kc');if(!c)return;
  S.calc[c+'_'+t.getAttribute('data-k')]=t.value;kcRun();
});
document.addEventListener('change',function(e){
  var t=e.target;if(!t||!t.getAttribute)return;
  var c=t.getAttribute('data-kc');
  if(c){S.calc[c+'_'+t.getAttribute('data-k')]=t.value;kcRun();return}
  var p=t.getAttribute('data-kcpilih');
  if(p){S.calc[p]=t.value;renderView()}
});
function kcPct(x,d){return(Math.round(x*Math.pow(10,d==null?2:d))/Math.pow(10,d==null?2:d)).toLocaleString('id-ID')+'%'}
function kcRpf(x){return rp(Math.round(x))}

/* ---------- Kalkulator Pajak ---------- */
var PTKP_TH=54000000,PTKP_KAWIN=4500000,PTKP_ISTRI=54000000;
function kcPtkp(st){
  var m=/^(TK|K|KI)(\d)$/.exec(st);if(!m)return PTKP_TH;
  var n=+m[2],v=PTKP_TH+n*PTKP_KAWIN;
  if(m[1]!=='TK')v+=PTKP_KAWIN;
  if(m[1]==='KI')v+=PTKP_ISTRI;
  return v;
}
/* Tarif Pasal 17 UU PPh (OP): 5% s.d. 60 jt, 15% s.d. 250 jt, 25% s.d. 500 jt, 30% s.d. 5 M, 35% di atasnya. */
function pph17(pkp){
  var L=[[60e6,.05],[190e6,.15],[250e6,.25],[4500e6,.30],[Infinity,.35]],rest=Math.max(0,pkp),t=0,rows=[];
  L.forEach(function(l){var x=Math.min(rest,l[0]);if(x>0){t+=x*l[1];rows.push([x,l[1]])}rest-=x});
  return{tax:Math.round(t),rows:rows};
}
function kcPph21(g){
  var bruto=(g.gaji+g.tunj)*g.bulan+g.bonus,bj=Math.min(bruto*0.05,500000*Math.min(12,g.bulan||12)),iur=g.iuran*g.bulan;
  var neto=Math.max(0,bruto-bj-iur),ptkp=kcPtkp(g.ptkp),pkp=Math.floor(Math.max(0,neto-ptkp)/1000)*1000,r=pph17(pkp),tax=r.tax;
  if(g.npwp==='tidak')tax=Math.round(tax*1.2);
  return{bruto:bruto,bj:bj,iur:iur,neto:neto,ptkp:ptkp,pkp:pkp,tax:tax,dasar:r.tax};
}
var PTKP_OPS=[];['TK','K','KI'].forEach(function(p){for(var i=0;i<=3;i++)PTKP_OPS.push([p+i,(p==='TK'?'TK/':p==='K'?'K/':'K/I/')+i])});
var KC_PAJAK=[
 {id:'ppn',l:'PPN (Pajak Pertambahan Nilai)',d:'Hitung DPP dan PPN dari harga, atau selisih PPN keluaran dan masukan. Tarif memakai pengaturan di menu Pajak.',
  f:[{k:'nilai',l:'Nilai transaksi (Rp)',def:11100000},{k:'mode',l:'Nilai tersebut',t:'s',def:'in',o:[['ex','Belum termasuk PPN (DPP)'],['in','Sudah termasuk PPN']]},
     {k:'tarif',l:'Tarif PPN (%)',def:function(){return S.tax.ppn}},{k:'dpp',l:'Dasar pengenaan',t:'s',def:'n',o:[['n','DPP nilai lain 11/12 (umum)'],['p','Harga penuh (barang mewah)']]},
     {k:'keluar',l:'PPN keluaran sebulan (Rp, opsional)',def:0},{k:'masuk',l:'PPN masukan sebulan (Rp, opsional)',def:0}],
  calc:function(g){
    var eff=g.tarif/100*(g.dpp==='p'?1:S.tax.dpp),base=g.mode==='in'?g.nilai/(1+eff):g.nilai,ppn=base*eff,rows=[{l:'Tarif efektif PPN',v:kcPct(eff*100,3)},{l:'Harga sebelum PPN',v:kcRpf(base)},{l:'PPN',v:kcRpf(ppn),b:1},{l:'Harga termasuk PPN',v:kcRpf(base+ppn),b:1}];
    if(g.keluar||g.masuk){rows.push({h:'Kurang atau lebih bayar bulan ini'});rows.push({l:'PPN keluaran dikurangi masukan',v:kcRpf(g.keluar-g.masuk),b:1})}
    return{kpi:[['PPN',kcRpf(ppn)],['Harga sebelum PPN',kcRpf(base)]],rows:rows,notes:['Pengusaha Kena Pajak memungut PPN. Jika belum PKP, PPN tidak boleh dipungut.','Tarif 12% dengan DPP nilai lain 11/12 berarti beban efektif 11% untuk barang dan jasa non-mewah.']};
  }},
 {id:'pph21',l:'PPh 21 (gaji karyawan, setahun)',d:'Perkiraan PPh 21 setahun dengan tarif Pasal 17. Pemotongan bulanan di perusahaan memakai tarif efektif (TER), hasil akhir tahun tetap mengikuti hitungan ini.',
  f:[{k:'gaji',l:'Gaji pokok per bulan (Rp)',def:8000000},{k:'tunj',l:'Tunjangan tetap per bulan (Rp)',def:2000000},{k:'bulan',l:'Jumlah bulan bekerja',def:12},
     {k:'bonus',l:'Bonus, THR, dan lainnya setahun (Rp)',def:10000000},{k:'iuran',l:'Iuran pensiun/JHT karyawan per bulan (Rp)',def:0},
     {k:'ptkp',l:'Status PTKP',t:'s',def:'TK0',o:PTKP_OPS},{k:'npwp',l:'Punya NPWP?',t:'s',def:'ya',o:[['ya','Ya'],['tidak','Tidak (tarif lebih tinggi 20%)']]}],
  calc:function(g){
    var r=kcPph21(g),rows=[{l:'Penghasilan bruto setahun',v:kcRpf(r.bruto)},{l:'Biaya jabatan (5%, maks Rp500.000 per bulan)',v:'- '+kcRpf(r.bj)},{l:'Iuran pensiun/JHT',v:'- '+kcRpf(r.iur)},{l:'Penghasilan neto',v:kcRpf(r.neto)},
      {l:'PTKP ('+g.ptkp+')',v:'- '+kcRpf(r.ptkp)},{l:'PKP (dibulatkan ribuan)',v:kcRpf(r.pkp)},{l:'PPh 21 tarif Pasal 17',v:kcRpf(r.dasar)}];
    if(g.npwp==='tidak')rows.push({l:'Tambahan 20% karena tanpa NPWP',v:kcRpf(r.tax-r.dasar)});
    rows.push({l:'PPh 21 terutang setahun',v:kcRpf(r.tax),b:1},{l:'Rata-rata per bulan',v:kcRpf(r.tax/Math.max(1,g.bulan)),b:1});
    return{kpi:[['PPh 21 setahun',kcRpf(r.tax)],['Rata-rata per bulan',kcRpf(r.tax/Math.max(1,g.bulan))]],rows:rows,notes:['PTKP: TK/0 Rp54 juta, tambah Rp4,5 juta untuk status kawin dan tiap tanggungan (maks 3), K/I menambah Rp54 juta penghasilan istri.','Lapisan tarif: 5% sampai Rp60 jt, 15% sampai Rp250 jt, 25% sampai Rp500 jt, 30% sampai Rp5 M, 35% di atasnya.','Ini perkiraan. Untuk pemotongan resmi gunakan ketentuan DJP terbaru.']};
  }},
 {id:'pph23',l:'PPh 23 (jasa, sewa, royalti)',d:'Pajak yang dipotong pembeli jasa dari penyedia jasa. Tarif jasa memakai pengaturan di menu Pajak.',
  f:[{k:'dpp',l:'Nilai jasa sebelum PPN (Rp)',def:10000000},{k:'jenis',l:'Jenis penghasilan',t:'s',def:'jasa',o:[['jasa','Jasa (teknik, manajemen, konsultan, dll.)'],['sewa','Sewa harta selain tanah dan bangunan'],['bunga','Dividen, bunga, royalti, hadiah (15%)']]},
     {k:'npwp',l:'Penerima punya NPWP?',t:'s',def:'ya',o:[['ya','Ya'],['tidak','Tidak (tarif lebih tinggi 100%)']]},{k:'ppn',l:'Tagihan memuat PPN (Rp, opsional)',def:0}],
  calc:function(g){
    var t=g.jenis==='bunga'?15:(S.tax.pph23||2);if(g.npwp==='tidak')t*=2;var pj=g.dpp*t/100;
    return{kpi:[['PPh 23 dipotong',kcRpf(pj)],['Dibayarkan ke penyedia',kcRpf(g.dpp+g.ppn-pj)]],rows:[{l:'Tarif',v:kcPct(t)},{l:'Dasar pengenaan (DPP)',v:kcRpf(g.dpp)},{l:'PPh 23 dipotong',v:kcRpf(pj),b:1},{l:'PPN (jika ada)',v:kcRpf(g.ppn)},{l:'Dibayar ke penyedia',v:kcRpf(g.dpp+g.ppn-pj),b:1}],
      notes:['Pemotong wajib menyetor paling lambat tanggal 10 bulan berikutnya dan memberi bukti potong.','Tarif jasa 2%, sewa dan royalti dapat berbeda sesuai jenisnya. Cocokkan dengan aturan terbaru.']};
  }},
 {id:'pph42',l:'PPh Pasal 4 ayat 2 (final)',d:'PPh final atas sewa tanah dan bangunan serta penjualan tanah atau bangunan.',
  f:[{k:'jenis',l:'Jenis',t:'s',def:'sewa',o:[['sewa','Sewa tanah dan/atau bangunan (10%)'],['jual','Penjualan tanah/bangunan (2,5%)'],['rs','Penjualan rumah sederhana (1%)'],['lain','Tarif lain (isi sendiri)']]},
     {k:'nilai',l:'Nilai bruto (Rp)',def:120000000},{k:'lain',l:'Tarif lain (%)',def:0}],
  calc:function(g){
    var t=g.jenis==='sewa'?(S.tax.pph42||10):g.jenis==='jual'?2.5:g.jenis==='rs'?1:g.lain,pj=g.nilai*t/100;
    return{kpi:[['PPh final',kcRpf(pj)]],rows:[{l:'Tarif',v:kcPct(t)},{l:'Nilai bruto',v:kcRpf(g.nilai)},{l:'PPh final',v:kcRpf(pj),b:1},{l:'Diterima bersih',v:kcRpf(g.nilai-pj),b:1}],notes:['Sifatnya final, tidak dikreditkan lagi pada SPT Tahunan.','Tarif penjualan tanah dan bangunan dapat berbeda untuk kondisi khusus. Periksa aturan terbaru.']};
  }},
 {id:'umkm',l:'PPh Final UMKM (0,5%)',d:'Untuk usaha dengan omzet sampai Rp4,8 miliar setahun. Orang pribadi mendapat bagian omzet Rp500 juta setahun bebas pajak.',
  f:[{k:'bulan',l:'Omzet bulan ini (Rp)',def:80000000},{k:'kum',l:'Omzet kumulatif tahun ini sampai bulan lalu (Rp)',def:400000000},
     {k:'wp',l:'Jenis wajib pajak',t:'s',def:'op',o:[['op','Orang pribadi (bebas Rp500 jt)'],['badan','Badan (CV, PT, firma)']]},{k:'tarif',l:'Tarif (%)',def:function(){return S.tax.umkm}}],
  calc:function(g){
    var bebas=g.wp==='op'?500000000:0,after=g.kum+g.bulan,kena=Math.max(0,after-bebas)-Math.max(0,g.kum-bebas),pj=kena*g.tarif/100;
    var rows=[{l:'Omzet kumulatif setelah bulan ini',v:kcRpf(after)},{l:'Bagian omzet bebas pajak',v:kcRpf(bebas)},{l:'Omzet kena pajak bulan ini',v:kcRpf(kena)},{l:'PPh final bulan ini',v:kcRpf(pj),b:1}];
    var notes=['Disetor paling lambat tanggal 15 bulan berikutnya.'];
    if(after>4800000000){rows.push({l:'Peringatan',v:'Omzet melewati Rp4,8 miliar'});notes.push('Omzet di atas Rp4,8 miliar: mulai tahun berikutnya wajib PPh normal dan wajib dikukuhkan sebagai PKP.')}
    return{kpi:[['PPh final bulan ini',kcRpf(pj)],['Sisa batas omzet',kcRpf(Math.max(0,4800000000-after))]],rows:rows,notes:notes};
  }},
 {id:'badan',l:'PPh Badan dan angsuran PPh 25',d:'Perkiraan PPh Badan setahun dengan tarif 22% dan fasilitas Pasal 31E (diskon 50% untuk omzet sampai Rp50 miliar).',
  f:[{k:'omzet',l:'Peredaran bruto setahun (Rp)',def:3000000000},{k:'laba',l:'Laba sebelum pajak menurut akuntansi (Rp)',def:300000000},
     {k:'pos',l:'Koreksi fiskal positif (Rp)',def:20000000},{k:'neg',l:'Koreksi fiskal negatif (Rp)',def:0},{k:'rugi',l:'Kompensasi rugi tahun lalu (Rp)',def:0},
     {k:'tarif',l:'Tarif PPh Badan (%)',def:function(){return S.tax.pphBadan}},{k:'kredit',l:'Kredit pajak: PPh 22, 23, 25 yang sudah dibayar (Rp)',def:0}],
  calc:function(g){
    var pkp=Math.max(0,Math.floor((g.laba+g.pos-g.neg-g.rugi)/1000)*1000),t=g.tarif/100,pj,fas=0,rows=[],notes=[];
    if(g.omzet<=4800000000){pj=pkp*t*0.5;fas=pkp*t-pj;notes.push('Omzet sampai Rp4,8 miliar: seluruh PKP mendapat diskon 50% tarif.')}
    else if(g.omzet<=50000000000){var part=pkp*(4800000000/g.omzet),full=pkp-part;pj=part*t*0.5+full*t;fas=pkp*t-pj;notes.push('Omzet Rp4,8 sampai Rp50 miliar: diskon 50% hanya untuk bagian PKP sebanding Rp4,8 miliar dibagi omzet.')}
    else{pj=pkp*t;notes.push('Omzet di atas Rp50 miliar: tidak ada fasilitas Pasal 31E.')}
    pj=Math.round(pj);var sisa=pj-g.kredit;
    rows=[{l:'Penghasilan kena pajak (PKP)',v:kcRpf(pkp)},{l:'PPh Badan terutang',v:kcRpf(pj),b:1},{l:'Fasilitas Pasal 31E',v:kcRpf(fas)},{l:'Kredit pajak',v:'- '+kcRpf(g.kredit)},
      {l:sisa>=0?'Kurang bayar (PPh 29)':'Lebih bayar',v:kcRpf(Math.abs(sisa)),b:1},{h:'Angsuran PPh 25 tahun berikutnya'},{l:'Angsuran per bulan (kira-kira)',v:kcRpf(Math.max(0,sisa<0?pj:pj-g.kredit)/12+0),b:1}];
    rows[rows.length-1].v=kcRpf(Math.max(0,pj-g.kredit)/12);
    notes.push('Angsuran PPh 25 dihitung dari pajak terutang dikurangi kredit pajak, dibagi 12 bulan.');
    return{kpi:[['PPh Badan',kcRpf(pj)],[sisa>=0?'Kurang bayar':'Lebih bayar',kcRpf(Math.abs(sisa))]],rows:rows,notes:notes};
  }},
 {id:'denda',l:'Denda dan bunga keterlambatan',d:'Perkiraan sanksi administrasi telat lapor SPT dan telat bayar pajak.',
  f:[{k:'jenis',l:'Jenis SPT',t:'s',def:'masa',o:[['masa','SPT Masa (Rp100.000)'],['op','SPT Tahunan Orang Pribadi (Rp100.000)'],['badan','SPT Tahunan Badan (Rp1.000.000)']]},{k:'telatLapor',l:'Terlambat lapor SPT?',t:'s',def:'ya',o:[['ya','Ya'],['tidak','Tidak']]},
     {k:'pajak',l:'Pajak yang telat dibayar (Rp)',def:10000000},{k:'bulan',l:'Terlambat berapa bulan (sebagian bulan dihitung penuh)',def:2},{k:'bunga',l:'Tarif bunga per bulan (%)',def:1}],
  calc:function(g){
    var adm=g.telatLapor==='ya'?(g.jenis==='badan'?1000000:100000):0,bln=Math.min(24,Math.max(0,Math.ceil(g.bulan))),b=g.pajak*g.bunga/100*bln;
    return{kpi:[['Total sanksi',kcRpf(adm+b)]],rows:[{l:'Denda administrasi telat lapor',v:kcRpf(adm)},{l:'Bunga keterlambatan ('+bln+' bulan)',v:kcRpf(b)},{l:'Total sanksi',v:kcRpf(adm+b),b:1},{l:'Pajak ditambah sanksi',v:kcRpf(g.pajak+adm+b),b:1}],
      notes:['Tarif bunga ditetapkan Menteri Keuangan tiap bulan (acuan suku bunga ditambah tambahan). Isi dengan tarif terbaru dari DJP.','Bunga dihitung paling lama 24 bulan.']};
  }}
];

/* ---------- Kalkulator Bisnis ---------- */
function kcAnuitas(p,r,n){if(!n)return 0;if(!r)return p/n;return p*r/(1-Math.pow(1+r,-n))}
var KC_USAHA=[
 {id:'harga',l:'Harga jual dan margin',d:'Cari harga jual yang aman setelah fee marketplace, iklan, dan target margin.',
  f:[{k:'hpp',l:'HPP per unit (Rp)',def:50000},{k:'lain',l:'Biaya tetap per unit: kemasan, ongkir subsidi (Rp)',def:3000},{k:'fee',l:'Fee marketplace dan pembayaran (% dari harga)',def:10},
     {k:'iklan',l:'Biaya iklan (% dari harga)',def:5},{k:'margin',l:'Target laba bersih (% dari harga)',def:20},{k:'ppn',l:'Harga jual dikenai PPN (%)',def:0},{k:'cek',l:'Atau cek harga jual pilihan Anda (Rp, opsional)',def:0}],
  calc:function(g){
    var sisa=1-(g.fee+g.iklan+g.margin)/100,rows=[],notes=[];
    if(sisa<=0)return{rows:[{l:'Hasil',v:'Fee, iklan, dan margin melebihi 100%'}],notes:['Turunkan target margin atau biaya.']};
    var h=(g.hpp+g.lain)/sisa,lb=h*g.margin/100;
    rows=[{l:'Harga jual minimum (sebelum PPN)',v:kcRpf(h),b:1},{l:'Harga jual dibulatkan ke atas (ratusan)',v:kcRpf(Math.ceil(h/100)*100)},{l:'Laba bersih per unit',v:kcRpf(lb)},{l:'Markup atas HPP',v:kcPct((h/g.hpp-1)*100)}];
    if(g.ppn)rows.push({l:'Harga tampil di toko termasuk PPN '+g.ppn+'%',v:kcRpf(h*(1+g.ppn/100)),b:1});
    if(g.cek>0){var lc=g.cek-g.hpp-g.lain-g.cek*(g.fee+g.iklan)/100;rows.push({h:'Jika harga jual '+kcRpf(g.cek)},{l:'Laba bersih per unit',v:kcRpf(lc),b:1},{l:'Margin laba bersih',v:kcPct(lc/g.cek*100)})}
    notes.push('Margin dihitung dari harga jual, markup dihitung dari HPP.');
    return{kpi:[['Harga jual minimum',kcRpf(h)],['Laba per unit',kcRpf(lb)]],rows:rows,notes:notes};
  }},
 {id:'bep',l:'Titik impas (BEP)',d:'Berapa unit dan omzet yang harus terjual agar tidak rugi.',
  f:[{k:'tetap',l:'Biaya tetap per bulan: gaji, sewa, dll. (Rp)',def:30000000},{k:'harga',l:'Harga jual per unit (Rp)',def:100000},{k:'var',l:'Biaya variabel per unit: HPP, fee, kemasan (Rp)',def:65000},{k:'jual',l:'Penjualan bulan ini (unit, opsional)',def:0},{k:'laba',l:'Target laba per bulan (Rp, opsional)',def:0}],
  calc:function(g){
    var cm=g.harga-g.var;if(cm<=0)return{rows:[{l:'Hasil',v:'Harga jual harus lebih besar dari biaya variabel'}],notes:[]};
    var bu=Math.ceil(g.tetap/cm),rows=[{l:'Kontribusi per unit',v:kcRpf(cm)},{l:'Rasio kontribusi',v:kcPct(cm/g.harga*100)},{l:'Titik impas (unit per bulan)',v:nf.format(bu)+' unit',b:1},{l:'Titik impas (omzet per bulan)',v:kcRpf(bu*g.harga),b:1}];
    if(g.laba>0){var tu=Math.ceil((g.tetap+g.laba)/cm);rows.push({l:'Unit untuk laba '+kcRpf(g.laba),v:nf.format(tu)+' unit',b:1},{l:'Omzet untuk target laba',v:kcRpf(tu*g.harga)})}
    if(g.jual>0){rows.push({l:'Margin keamanan',v:kcPct((g.jual-bu)/g.jual*100)},{l:'Laba/rugi dengan '+nf.format(g.jual)+' unit',v:kcRpf(g.jual*cm-g.tetap),b:1})}
    return{kpi:[['BEP unit',nf.format(bu)],['BEP omzet',kcRpf(bu*g.harga)]],rows:rows,notes:['Margin keamanan: seberapa jauh penjualan boleh turun sebelum mulai rugi.']};
  }},
 {id:'roi',l:'Balik modal dan ROI',d:'Hitung lama balik modal dan imbal hasil sebuah investasi (alat, cabang, stok awal).',
  f:[{k:'modal',l:'Nilai investasi (Rp)',def:100000000},{k:'laba',l:'Tambahan laba bersih per bulan (Rp)',def:5000000},{k:'sisa',l:'Nilai sisa di akhir (Rp, opsional)',def:0},{k:'umur',l:'Umur manfaat (bulan)',def:36}],
  calc:function(g){
    if(g.laba<=0)return{rows:[{l:'Hasil',v:'Laba per bulan harus lebih dari nol'}],notes:[]};
    var pb=g.modal/g.laba,tot=g.laba*g.umur+g.sisa,roi=(tot-g.modal)/g.modal*100;
    return{kpi:[['Balik modal',pb.toFixed(1).replace('.',',')+' bulan'],['ROI total',kcPct(roi,1)]],rows:[{l:'Lama balik modal',v:pb.toFixed(1).replace('.',',')+' bulan',b:1},{l:'Imbal hasil per tahun',v:kcPct(g.laba*12/g.modal*100,1)},{l:'Total hasil selama umur manfaat',v:kcRpf(tot)},{l:'Keuntungan bersih',v:kcRpf(tot-g.modal),b:1},{l:'ROI total',v:kcPct(roi,1),b:1}],notes:pb>g.umur?['Balik modal lebih lama dari umur manfaat. Investasi ini berisiko rugi.']:[]};
  }},
 {id:'cicilan',l:'Cicilan pinjaman',d:'Hitung cicilan bulanan dan total bunga untuk pinjaman bank atau pembiayaan.',
  f:[{k:'pokok',l:'Pokok pinjaman (Rp)',def:200000000},{k:'bunga',l:'Bunga per tahun (%)',def:12},{k:'tenor',l:'Tenor (bulan)',def:36},{k:'metode',l:'Metode bunga',t:'s',def:'anuitas',o:[['anuitas','Anuitas (menurun)'],['flat','Flat']]},{k:'adm',l:'Biaya provisi dan administrasi (%)',def:1}],
  calc:function(g){
    var n=Math.max(1,Math.round(g.tenor)),c=g.metode==='flat'?(g.pokok+g.pokok*g.bunga/100*n/12)/n:kcAnuitas(g.pokok,g.bunga/1200,n),tot=c*n,adm=g.pokok*g.adm/100;
    var efek=g.metode==='flat'?(g.bunga*2*n/(n+1)):g.bunga;
    return{kpi:[['Cicilan per bulan',kcRpf(c)],['Total bunga',kcRpf(tot-g.pokok)]],rows:[{l:'Cicilan per bulan',v:kcRpf(c),b:1},{l:'Total pembayaran',v:kcRpf(tot)},{l:'Total bunga',v:kcRpf(tot-g.pokok),b:1},{l:'Biaya provisi dan administrasi',v:kcRpf(adm)},{l:'Total biaya pinjaman',v:kcRpf(tot-g.pokok+adm),b:1},{l:'Perkiraan bunga efektif per tahun',v:kcPct(efek,1)}],notes:g.metode==='flat'?['Bunga flat terlihat murah tetapi bunga efektifnya hampir dua kali lipat.']:[]};
  }},
 {id:'modalkerja',l:'Kebutuhan modal kerja',d:'Perkiraan uang yang tertahan di piutang dan stok dikurangi hutang usaha.',
  f:[{k:'omzet',l:'Penjualan setahun (Rp)',def:2400000000},{k:'hpp',l:'HPP setahun (Rp)',def:1700000000},{k:'dPiutang',l:'Rata-rata hari tagihan piutang',def:20},{k:'dStok',l:'Rata-rata hari stok tersimpan',def:45},{k:'dHutang',l:'Rata-rata hari bayar ke pemasok',def:30},{k:'kas',l:'Kas minimum yang dijaga (Rp)',def:50000000}],
  calc:function(g){
    var p=g.omzet/365*g.dPiutang,s=g.hpp/365*g.dStok,h=g.hpp/365*g.dHutang,siklus=g.dPiutang+g.dStok-g.dHutang,mk=p+s-h+g.kas;
    return{kpi:[['Modal kerja',kcRpf(mk)],['Siklus kas',Math.round(siklus)+' hari']],rows:[{l:'Piutang',v:kcRpf(p)},{l:'Persediaan',v:kcRpf(s)},{l:'Hutang usaha',v:'- '+kcRpf(h)},{l:'Kas minimum',v:kcRpf(g.kas)},{l:'Kebutuhan modal kerja',v:kcRpf(mk),b:1},{l:'Siklus konversi kas',v:Math.round(siklus)+' hari',b:1}],notes:['Makin pendek siklus kas, makin kecil modal yang tertahan. Percepat tagihan atau minta tempo lebih panjang ke pemasok.']};
  }},
 {id:'promo',l:'Dampak diskon dan promo',d:'Cek apakah diskon masih untung dan berapa penjualan tambahan yang dibutuhkan.',
  f:[{k:'harga',l:'Harga normal (Rp)',def:100000},{k:'hpp',l:'HPP dan biaya variabel per unit (Rp)',def:65000},{k:'diskon',l:'Diskon (%)',def:15},{k:'unit',l:'Penjualan normal per bulan (unit)',def:500}],
  calc:function(g){
    var hp=g.harga*(1-g.diskon/100),cm0=g.harga-g.hpp,cm1=hp-g.hpp;
    var rows=[{l:'Harga setelah diskon',v:kcRpf(hp)},{l:'Laba per unit normal',v:kcRpf(cm0)},{l:'Laba per unit setelah diskon',v:kcRpf(cm1),b:1},{l:'Laba bulanan normal',v:kcRpf(cm0*g.unit)}];
    if(cm1<=0)return{rows:rows.concat([{l:'Hasil',v:'Diskon membuat rugi di setiap unit'}]),notes:['Kurangi diskon sampai harga lebih tinggi dari HPP.']};
    var need=cm0*g.unit/cm1,tambah=(need/g.unit-1)*100;
    rows.push({l:'Unit yang harus terjual agar laba sama',v:nf.format(Math.ceil(need))+' unit',b:1},{l:'Kenaikan penjualan yang dibutuhkan',v:kcPct(tambah,1),b:1});
    return{kpi:[['Butuh kenaikan',kcPct(tambah,1)],['Laba/unit',kcRpf(cm1)]],rows:rows,notes:['Jika diskon tidak menaikkan penjualan sebesar itu, laba total turun.']};
  }}
];
KC_LIST=KC_PAJAK.concat(KC_USAHA);

function viewKalPajak(){return kcView(KC_PAJAK,'jenisPajak','Perhitungan membantu perkiraan. Tarif dan batas mengikuti aturan yang berlaku saat ini dan dapat berubah, jadi cocokkan dengan ketentuan DJP atau konsultasikan dengan konsultan pajak sebelum melapor.')}
function viewKalUsaha(){return kcView(KC_USAHA,'jenisUsaha','Isi angka di kiri, hasil langsung muncul di kanan. Semua angka hanya perkiraan untuk membantu keputusan.')}
VIEWS.kalpajak=viewKalPajak;VIEWS.kalusaha=viewKalUsaha;
window.__kc={pph17:pph17,pph21:kcPph21,ptkp:kcPtkp,list:function(){return KC_LIST}};
