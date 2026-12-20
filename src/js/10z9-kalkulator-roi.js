/* ===== Kalkulator ROI + analisis otomatis (menu Kalkulator) ===== */
TF.kalroi='p';
TSUB.kalk=[['Pajak',['kalpajak']],['Usaha',['kalusaha','kalroi','kalbisnis']]];
function roiVerdict(roi){return roi>=1?['Sangat baik','ok']:roi>=0.3?['Baik','ok']:roi>=0?['Tipis','warn']:['Rugi','crit']}
function roiIrr(cf0,cf,n,salv){
  var f=function(r){var t=-cf0,i;for(i=1;i<=n;i++)t+=cf/Math.pow(1+r,i);return t+salv/Math.pow(1+r,n)},lo=-0.99,hi=10;
  if(f(lo)<0||f(hi)>0)return null;
  for(var i=0;i<80;i++){var m=(lo+hi)/2;if(f(m)>0)lo=m;else hi=m}
  return(lo+hi)/2;
}
var KC_ROI=[
 {id:'roiinvest',l:'ROI investasi (alat, ekspansi, toko baru)',d:'Menilai apakah uang yang ditanam kembali dan berapa lama balik modalnya.',
  f:[{k:'modal',l:'Modal investasi (Rp)',def:50000000},{k:'laba',l:'Tambahan laba bersih per tahun (Rp)',def:18000000},{k:'umur',l:'Umur manfaat (tahun)',def:5},{k:'sisa',l:'Nilai sisa di akhir (Rp)',def:5000000},{k:'diskon',l:'Bunga/target pengembalian (% per tahun)',def:12}],
  calc:function(g){
    var n=Math.max(1,Math.round(g.umur)),tot=g.laba*n+g.sisa-g.modal,roi=g.modal>0?tot/g.modal:0,roiTh=roi/n,pb=g.laba>0?g.modal/g.laba:Infinity;
    var r=g.diskon/100,npv=-g.modal,i;for(i=1;i<=n;i++)npv+=g.laba/Math.pow(1+r,i);npv+=g.sisa/Math.pow(1+r,n);
    var irr=roiIrr(g.modal,g.laba,n,g.sisa),vd=roiVerdict(roiTh),notes=[];
    if(!(pb<Infinity))notes.push('Laba tambahan nol atau negatif: investasi tidak akan kembali.');
    else if(pb>n)notes.push('Balik modal ('+pb.toFixed(1)+' tahun) lebih lama dari umur manfaat ('+n+' tahun): tidak layak.');
    else notes.push('Balik modal '+pb.toFixed(1)+' tahun, sekitar '+Math.ceil(pb*12)+' bulan, dari umur manfaat '+n+' tahun.');
    notes.push(npv>=0?'NPV positif: setelah memperhitungkan nilai waktu uang pada '+g.diskon+'% per tahun, investasi masih menambah nilai.':'NPV negatif: lebih menguntungkan menaruh uang itu di alternatif berbunga '+g.diskon+'% per tahun.');
    if(irr!=null)notes.push('IRR '+kcPct(irr*100,1)+(irr*100>=g.diskon?', di atas':', di bawah')+' target '+g.diskon+'%.');
    return{kpi:[['ROI total',kcPct(roi*100,1)],['ROI per tahun',kcPct(roiTh*100,1)],['Balik modal',pb<Infinity?pb.toFixed(1)+' thn':'-']],
      rows:[{l:'Total laba sepanjang umur',v:kcRpf(g.laba*n)},{l:'Nilai sisa',v:kcRpf(g.sisa)},{l:'Keuntungan bersih',v:kcRpf(tot),b:1},{l:'ROI total',v:kcPct(roi*100,1),b:1},{l:'ROI rata-rata per tahun',v:kcPct(roiTh*100,1)},{l:'Periode balik modal',v:pb<Infinity?pb.toFixed(1)+' tahun':'tidak kembali'},{l:'NPV pada '+g.diskon+'%',v:kcRpf(npv),b:1},{l:'IRR',v:irr==null?'-':kcPct(irr*100,1)},{l:'Penilaian',v:vd[0],b:1}],notes:notes};
  }},
 {id:'roiiklan',l:'ROI iklan (ROAS dan titik impas)',d:'Cek apakah belanja iklan menghasilkan laba setelah dikurangi HPP dan biaya lain.',
  f:[{k:'spend',l:'Belanja iklan (Rp)',def:10000000},{k:'omzet',l:'Omzet dari iklan (Rp)',def:60000000},{k:'hpp',l:'HPP (% dari omzet)',def:55},{k:'lain',l:'Biaya lain: admin, ongkir, dll (% dari omzet)',def:12},{k:'order',l:'Jumlah pesanan dari iklan',def:600}],
  calc:function(g){
    var m=1-(g.hpp+g.lain)/100,roas=g.spend>0?g.omzet/g.spend:0,laba=g.omzet*m-g.spend,roi=g.spend>0?laba/g.spend:0,bep=m>0?1/m:Infinity,cpa=g.order>0?g.spend/g.order:0,vd=roiVerdict(roi),notes=[];
    notes.push(m<=0?'HPP dan biaya lain sudah memakan seluruh omzet, iklan tidak akan pernah untung.':'ROAS titik impas '+bep.toFixed(2)+'x. ROAS Anda '+roas.toFixed(2)+'x, '+(roas>=bep?'di atas batas sehingga iklan menghasilkan laba.':'di bawah batas sehingga setiap rupiah iklan merugi.'));
    if(g.order>0)notes.push('Biaya per pesanan Rp'+nf.format(Math.round(cpa))+'. Laba kotor per pesanan sebelum iklan Rp'+nf.format(Math.round(g.omzet*m/g.order))+(cpa>g.omzet*m/g.order?', jadi iklan lebih mahal daripada labanya.':'.'));
    if(roi<0&&m>0)notes.push('Untuk impas, naikkan omzet iklan menjadi minimal '+kcRpf(g.spend*bep)+' atau turunkan belanja iklan.');
    return{kpi:[['ROAS',roas.toFixed(2)+'x'],['ROI iklan',kcPct(roi*100,1)],['ROAS impas',bep<Infinity?bep.toFixed(2)+'x':'-']],
      rows:[{l:'Omzet iklan',v:kcRpf(g.omzet)},{l:'Margin sebelum iklan',v:kcPct(m*100,1)},{l:'Laba sebelum iklan',v:kcRpf(g.omzet*m)},{l:'Belanja iklan',v:'- '+kcRpf(g.spend)},{l:'Laba bersih iklan',v:kcRpf(laba),b:1},{l:'ROI iklan',v:kcPct(roi*100,1),b:1},{l:'ROAS',v:roas.toFixed(2)+'x'},{l:'Biaya per pesanan',v:kcRpf(cpa)},{l:'Penilaian',v:vd[0],b:1}],notes:notes};
  }},
 {id:'roikol',l:'ROI KOL, influencer, dan affiliate',d:'Hitung untung rugi kampanye KOL dari fee, komisi, sampel, dan omzet yang dihasilkan.',
  f:[{k:'fee',l:'Fee tetap KOL (Rp)',def:3000000},{k:'kom',l:'Komisi penjualan (%)',def:8},{k:'sampel',l:'Nilai sampel/endorse barang (Rp)',def:500000},{k:'omzet',l:'Omzet dihasilkan (Rp)',def:25000000},{k:'hpp',l:'HPP (% dari omzet)',def:55},{k:'lain',l:'Biaya lain: admin, ongkir (% dari omzet)',def:12}],
  calc:function(g){
    var kom=g.omzet*g.kom/100,biaya=g.fee+g.sampel+kom,m=1-(g.hpp+g.lain)/100,laba=g.omzet*m-biaya,roi=biaya>0?laba/biaya:0,roas=biaya>0?g.omzet/biaya:0;
    var den=m-g.kom/100,bep=den>0?(g.fee+g.sampel)/den:Infinity,vd=roiVerdict(roi),notes=[];
    notes.push(den<=0?'Komisi ditambah HPP dan biaya lain melebihi omzet: kampanye tidak bisa untung berapa pun omzetnya.':'Omzet impas kampanye '+kcRpf(bep)+'. Omzet Anda '+(g.omzet>=bep?'melewatinya.':'belum mencapainya.'));
    notes.push('Total biaya KOL '+kcPct(g.omzet>0?biaya/g.omzet*100:0,1)+' dari omzet kampanye.');
    if(roi<0)notes.push('Pertimbangkan fee lebih kecil dengan komisi lebih besar agar risiko ditanggung bersama.');
    return{kpi:[['ROI KOL',kcPct(roi*100,1)],['ROAS',roas.toFixed(2)+'x'],['Omzet impas',bep<Infinity?kcRpf(bep):'-']],
      rows:[{l:'Fee tetap',v:kcRpf(g.fee)},{l:'Komisi penjualan',v:kcRpf(kom)},{l:'Sampel/endorse',v:kcRpf(g.sampel)},{l:'Total biaya KOL',v:kcRpf(biaya),b:1},{l:'Laba kotor dari omzet',v:kcRpf(g.omzet*m)},{l:'Laba bersih kampanye',v:kcRpf(laba),b:1},{l:'ROI',v:kcPct(roi*100,1),b:1},{l:'Penilaian',v:vd[0],b:1}],notes:notes};
  }},
 {id:'roigmroi',l:'ROI persediaan (GMROI dan perputaran stok)',d:'Mengukur laba kotor yang dihasilkan setiap rupiah uang yang tertanam di stok.',
  f:[{k:'omzet',l:'Penjualan setahun (Rp)',def:2400000000},{k:'hpp',l:'HPP setahun (Rp)',def:1700000000},{k:'stok',l:'Rata-rata nilai stok (Rp)',def:280000000},{k:'biaya',l:'Biaya simpan stok setahun, % dari nilai stok',def:10}],
  calc:function(g){
    var gp=g.omzet-g.hpp,gm=g.stok>0?gp/g.stok:0,per=g.stok>0?g.hpp/g.stok:0,hari=per>0?365/per:0,simpan=g.stok*g.biaya/100,net=g.stok>0?(gp-simpan)/g.stok:0,notes=[];
    notes.push(gm>=3?'GMROI '+gm.toFixed(2)+': setiap Rp1 stok menghasilkan laba kotor Rp'+gm.toFixed(2)+', sangat sehat.':gm>=1.5?'GMROI '+gm.toFixed(2)+': cukup sehat, masih bisa ditingkatkan.':'GMROI '+gm.toFixed(2)+' rendah: stok terlalu besar atau margin tipis.');
    notes.push('Stok berputar '+per.toFixed(1)+' kali per tahun, rata-rata tersimpan '+Math.round(hari)+' hari.');
    if(hari>90)notes.push('Stok tersimpan lebih dari 90 hari. Pertimbangkan promo atau berhenti membeli barang yang lambat.');
    return{kpi:[['GMROI',gm.toFixed(2)],['Perputaran',per.toFixed(1)+'x'],['Hari stok',Math.round(hari)+' hari']],rows:[{l:'Laba kotor',v:kcRpf(gp)},{l:'Margin kotor',v:kcPct(g.omzet>0?gp/g.omzet*100:0,1)},{l:'GMROI',v:gm.toFixed(2),b:1},{l:'Perputaran stok',v:per.toFixed(1)+' kali'},{l:'Lama stok tersimpan',v:Math.round(hari)+' hari'},{l:'Biaya simpan stok',v:kcRpf(simpan)},{l:'Laba kotor setelah biaya simpan per Rp1 stok',v:net.toFixed(2),b:1}],notes:notes};
  }}
];
KC_LIST=KC_LIST.concat(KC_ROI);

/* analisis dari data usaha sendiri */
function roiMargin(D){var m=margin((D||S.data).penjualan);return m!=null&&m>0&&m<1?m:null}
function roiAnalisis(D,r){
  D=D||S.data;r=r||range();
  var mg=roiMargin(D),mm=mg==null?0.3:mg,rows=[],per={};
  D.iklan.filter(function(x){return inR(x.tgl,r)}).forEach(function(x){var k=x.platform||'Lainnya',o=per[k]||(per[k]={s:0,o:0});o.s+=x.spend;o.o+=x.omz});
  Object.keys(per).forEach(function(k){var o=per[k];if(!(o.s>0))return;var laba=o.o*mm-o.s;rows.push({grp:'Iklan',nama:k,biaya:o.s,omzet:o.o,laba:laba,roi:laba/o.s,roas:o.o/o.s,bep:1/mm})});
  var kamp=(D.kolkamp||[]).filter(function(x){return x.tgl&&(!r[0]||x.tgl>=r[0])&&(!r[1]||x.tgl<r[1])&&x.omzet>0}),kp={};
  kamp.forEach(function(x){var b=x.fee+x.sampel+x.omzet*x.komisi/100,o=kp[x.nama]||(kp[x.nama]={b:0,o:0});o.b+=b;o.o+=x.omzet});
  Object.keys(kp).forEach(function(k){var o=kp[k];if(!(o.b>0))return;var laba=o.o*mm-o.b;rows.push({grp:'KOL',nama:k,biaya:o.b,omzet:o.o,laba:laba,roi:laba/o.b,roas:o.o/o.b,bep:1/mm})});
  var aff=0,affOm=0;
  D.mpc.filter(function(x){var d=pdate(x.tgl);return d&&(!r[0]||d>=r[0])&&(!r[1]||d<r[1])&&(x.aff||0)>0}).forEach(function(x){affOm+=x.omzet;aff+=x.aff});
  if(aff>0&&affOm>0){var lb=affOm*mm-aff;rows.push({grp:'Affiliate',nama:'Komisi affiliate marketplace',biaya:aff,omzet:affOm,laba:lb,roi:lb/aff,roas:affOm/aff,bep:1/mm})}
  rows.sort(function(a,b){return b.roi-a.roi});
  return{rows:rows,mg:mg,mm:mm};
}
function roiAnalisisHtml(){
  var A=roiAnalisis(),rows=A.rows;
  var cols=[{k:'g',l:'Jenis',v:function(x){return x.grp}},{k:'n',l:'Saluran / kampanye',v:function(x){return x.nama}},{k:'b',l:'Biaya',al:'r',n:1,v:function(x){return x.biaya},f:function(x){return rp(x.biaya)}},{k:'o',l:'Omzet',al:'r',n:1,v:function(x){return x.omzet},f:function(x){return rp(x.omzet)}},
    {k:'rs',l:'ROAS',al:'r',n:1,v:function(x){return x.roas},f:function(x){return x.roas.toFixed(2)+'x'}},{k:'l',l:'Laba setelah biaya',al:'r',n:1,v:function(x){return x.laba},f:function(x){return rp(x.laba)}},{k:'r',l:'ROI',al:'r',n:1,v:function(x){return x.roi},f:function(x){return kcPct(x.roi*100,1)}},{k:'s',l:'Penilaian',v:function(x){return roiVerdict(x.roi)[0]},f:function(x){var d=roiVerdict(x.roi);return chip(d[0],d[1])}}];
  var tx=[];
  if(rows.length){
    var best=rows[0],worst=rows[rows.length-1],rugi=rows.filter(function(x){return x.roi<0}),tb=sum(rows,function(x){return x.biaya}),tl=sum(rows,function(x){return x.laba});
    tx.push('Seluruh biaya promosi pada periode ini '+rp(tb)+' dengan laba setelah biaya '+rp(tl)+' (ROI gabungan '+kcPct(tb>0?tl/tb*100:0,1)+').');
    tx.push('Paling menguntungkan: '+best.grp+' '+best.nama+' (ROI '+kcPct(best.roi*100,1)+'). '+(best.roi>0.3?'Pertimbangkan menambah anggaran bertahap di sini dan pantau apakah ROI bertahan.':''));
    if(rows.length>1&&worst.roi<best.roi)tx.push('Paling lemah: '+worst.grp+' '+worst.nama+' (ROI '+kcPct(worst.roi*100,1)+'). '+(worst.roi<0?'Kurangi atau hentikan sampai ada perbaikan.':'Perbaiki materi, target, atau tawar ulang biayanya.'));
    if(rugi.length)tx.push(rugi.length+' dari '+rows.length+' pos merugi: '+rugi.slice(0,4).map(function(x){return x.nama}).join(', ')+'. ROAS impas dengan margin '+kcPct(A.mm*100,1)+' adalah '+(1/A.mm).toFixed(2)+'x.');
  }else tx.push('Belum ada data iklan, kampanye KOL (dengan omzet), atau komisi affiliate pada periode ini. Isi data di menu Marketing dan KOL dan Affiliate.');
  tx.push(A.mg==null?'Margin kotor belum bisa dihitung dari penjualan, jadi dipakai asumsi 30%.':'Margin kotor dari penjualan Anda '+kcPct(A.mm*100,1)+' dan dipakai sebagai dasar menghitung laba. ROI di sini dihitung dari laba kotor, belum memperhitungkan biaya tetap seperti gaji dan sewa. Omzet iklan dan kampanye adalah angka yang Anda catat sendiri, bukan hasil pelacakan pasti.');
  return'<section class="card s12"><h2>Analisis ROI dari data usaha Anda ('+esc(periodName())+')</h2>'+table('roidata',cols,rows,{empty:'Belum ada data iklan, KOL, atau affiliate pada periode ini.'})+'<ul class="hint" style="margin:10px 0 0 18px">'+tx.map(function(t){return'<li>'+esc(t)+'</li>'}).join('')+'</ul></section>';
}
function viewKalRoi(){
  var h=kcView(KC_ROI,'jenisRoi','Isi angka di kiri, hasil dan penilaian langsung muncul di kanan. Bagian bawah menganalisis ROI nyata dari data iklan, KOL, dan affiliate yang sudah Anda catat.');
  return h.replace(/<\/div>$/,roiAnalisisHtml()+'</div>');
}
VIEWS.kalroi=viewKalRoi;
