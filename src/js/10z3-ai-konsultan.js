/* ===== Konsultan AI: tanya jawab pajak (mesin lokal + Claude opsional) dan masukan otomatis dari data ===== */
S.ai=S.ai||{msgs:[],claude:null,pakai:true,ctx:true,busy:false};
function aiMonth(y,m){var a=new Date(y,m,1),b=new Date(y,m+1,1);return[a,b]}
function aiSales(a,b){var t=0;S.data.penjualan.concat(S.data.pnjres||[]).forEach(function(x){if(x.tgl>=a&&x.tgl<b&&x.status!=='Retur'&&!/batal/i.test(x.status||''))t+=x.total});return t}
function aiKas(){
  var b=glBal(S.data.jurnal,null,null),t=0,any=false;
  Object.keys(b).forEach(function(k){if(isCashCode(k)){t+=b[k].d-b[k].k;any=true}});
  if(!any)S.data.kas.forEach(function(x){t+=(String(x.jenis).toLowerCase()==='masuk'?1:-1)*x.jumlah});
  return t;
}
function aiFacts(D){
  D=D||S.data;var y=TODAY.getFullYear(),m=TODAY.getMonth(),cur=aiMonth(y,m),prv=aiMonth(y,m-1),f={};
  f.jualIni=aiSales(cur[0],cur[1]);f.jualLalu=aiSales(prv[0],prv[1]);
  f.plIni=plBetween(cur[0],cur[1]);f.plLalu=plBetween(prv[0],prv[1]);
  f.piut=0;f.piutLewat=0;f.piutBy={};D.piutang.forEach(function(p){var s=sisaPiut(p);f.piut+=s;if(s>0&&p.jatuhTempo&&p.jatuhTempo<TODAY){f.piutLewat+=s;f.piutBy[p.pelanggan]=(f.piutBy[p.pelanggan]||0)+s}});
  f.hut=0;f.hutSoon=0;D.pembelian.forEach(function(b){var s=sisaHut(b);f.hut+=s;if(s>0&&b.jatuhTempo&&b.jatuhTempo<=addDays(TODAY,7))f.hutSoon+=s});
  f.kas=aiKas();
  var out3=0,k3=addDays(TODAY,-90);D.kas.forEach(function(x){if(x.tgl>=k3&&String(x.jenis).toLowerCase()==='keluar')out3+=x.jumlah});f.keluarBulan=out3/3;
  f.stokMin=D.stok.filter(function(s){return s.min>0&&s.stok<=s.min});
  f.nilaiStok=sum(D.stok,function(s){return s.stok*s.hpp});
  var pel={},tot=0,y1=new Date(y,0,1);D.penjualan.forEach(function(x){if(x.tgl>=y1&&x.status!=='Retur'){pel[x.pelanggan]=(pel[x.pelanggan]||0)+x.total;tot+=x.total}});
  var top=Object.keys(pel).sort(function(a,b){return pel[b]-pel[a]})[0];f.topPel=top?{n:top,v:pel[top],p:tot?pel[top]/tot*100:0}:null;f.jualTahun=tot;
  var ret=0,all=0;D.penjualan.forEach(function(x){if(x.tgl>=addDays(TODAY,-90)){all+=x.total;if(x.status==='Retur')ret+=x.total}});f.retur=all?ret/all*100:0;
  var sp=0,om=0;D.iklan.forEach(function(x){if(x.tgl>=addDays(TODAY,-30)){sp+=x.spend;om+=x.omz}});f.spend=sp;f.roas=sp?om/sp:0;
  f.pkp=isPkp();var eff=ppnEff(S.tax),pk=0,pm=0;
  D.penjualan.forEach(function(x){if(x.tgl>=cur[0]&&x.tgl<cur[1]&&x.status!=='Retur')pk+=salePpn(x,eff)});D.pembelian.forEach(function(b){if(b.tgl>=cur[0]&&b.tgl<cur[1])pm+=b.ppn});
  f.ppnK=f.pkp?pk:0;f.ppnM=f.pkp?pm:0;
  return f;
}
function aiInsights(D){
  var f=aiFacts(D),L=[];
  function add(l,area,j,i,s,go){L.push({lvl:l,area:area,judul:j,isi:i,saran:s,go:go||''})}
  var gr=f.jualLalu?(f.jualIni/f.jualLalu-1)*100:null;
  if(f.jualLalu>0&&gr!==null){
    var dayF=TODAY.getDate()/new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0).getDate();
    var proy=dayF>0?f.jualIni/dayF:f.jualIni;
    add(proy<f.jualLalu*0.85?'warn':'ok','Keuangan','Penjualan bulan ini','Sampai hari ini '+rp(f.jualIni)+'. Dengan laju sekarang, perkiraan akhir bulan sekitar '+rp(proy)+' dibanding '+rp(f.jualLalu)+' bulan lalu.',proy<f.jualLalu*0.85?'Laju penjualan lebih lambat. Periksa promo, stok barang laris, dan kinerja iklan.':'Laju penjualan aman.','penjualan');
  }
  var mg=f.plIni.pend?f.plIni.laba/f.plIni.pend*100:null,mgL=f.plLalu.pend?f.plLalu.laba/f.plLalu.pend*100:null;
  if(mg!==null)add(f.plIni.laba<0?'crit':(mgL!==null&&mg<mgL-5?'warn':'ok'),'Keuangan','Laba bulan ini',(f.plIni.laba<0?'Rugi ':'Laba ')+rp(Math.abs(f.plIni.laba))+' (margin '+dec(mg)+'%)'+(mgL!==null?', bulan lalu '+dec(mgL)+'%':'')+'.',f.plIni.laba<0?'Beban lebih besar dari pendapatan. Tinjau biaya terbesar dan harga jual.':(mgL!==null&&mg<mgL-5?'Margin turun lebih dari 5 poin. Cek HPP, diskon, dan biaya iklan.':'Margin terjaga.'),'labarugi');
  var gm=f.plIni.pend?(f.plIni.pend-f.plIni.hpp)/f.plIni.pend*100:null;
  if(gm!==null&&f.plLalu.pend){var gmL=(f.plLalu.pend-f.plLalu.hpp)/f.plLalu.pend*100;if(gm<gmL-3)add('warn','Keuangan','Margin kotor turun','Margin kotor bulan ini '+dec(gm)+'% dibanding '+dec(gmL)+'% bulan lalu.','HPP naik atau diskon bertambah. Periksa harga beli terbaru dan kalkulator harga jual.','kalusaha')}
  if(f.piut>0){var pc=f.piutLewat/f.piut*100,tp=Object.keys(f.piutBy).sort(function(a,b){return f.piutBy[b]-f.piutBy[a]})[0];
    add(pc>40?'crit':pc>15?'warn':'ok','Keuangan','Piutang jatuh tempo',rp(f.piutLewat)+' dari total piutang '+rp(f.piut)+' sudah lewat jatuh tempo ('+dec(pc)+'%).'+(tp&&f.piutLewat?' Terbesar: '+tp+' '+rp(f.piutBy[tp])+'.':''),pc>15?'Jalankan penagihan dari menu Penagihan Piutang, mulai dari yang terbesar.':'Tagihan terkendali.','penagihan')}
  if(f.hutSoon>0)add('warn','Keuangan','Hutang pemasok jatuh tempo 7 hari ke depan',rp(f.hutSoon)+' harus dibayar dalam 7 hari atau sudah lewat.','Pastikan kas cukup dan jadwalkan pembayaran.','hutang');
  if(f.keluarBulan>0){var run=f.kas/f.keluarBulan;add(run<1?'crit':run<2?'warn':'ok','Keuangan','Ketahanan kas','Saldo kas dan bank '+rp(f.kas)+'. Rata-rata pengeluaran kas 3 bulan terakhir '+rp(f.keluarBulan)+' per bulan, cukup sekitar '+dec(run)+' bulan.',run<2?'Tahan pengeluaran yang tidak mendesak dan percepat tagihan.':'Kas cukup untuk beberapa bulan ke depan.','kasbank')}
  if(f.stokMin.length)add(f.stokMin.length>3?'warn':'ok','Keuangan','Stok di bawah batas minimum',f.stokMin.length+' barang di bawah batas: '+f.stokMin.slice(0,4).map(function(s){return s.nama}).join(', ')+'.','Buat pemesanan dari Rekomendasi Pesan agar tidak kehabisan.','rekom');
  if(f.roas&&f.spend>0)add(f.roas<2?'warn':'ok','Keuangan','Efisiensi iklan 30 hari','ROAS '+dec(f.roas)+'x dari belanja iklan '+rp(f.spend)+'.',f.roas<2?'ROAS di bawah 2x biasanya sulit menutup fee dan HPP. Kurangi iklan yang lemah.':'ROAS sehat.','mkkinerja');
  if(f.topPel&&f.topPel.p>40)add('warn','Keuangan','Ketergantungan pada satu pelanggan',f.topPel.n+' menyumbang '+dec(f.topPel.p)+'% penjualan tahun ini.','Cari pelanggan baru agar risiko tidak terpusat.','pelanggan');
  if(f.retur>5)add('warn','Keuangan','Tingkat retur tinggi','Retur '+dec(f.retur)+'% dari penjualan 90 hari terakhir.','Telusuri produk dan penyebab retur terbanyak.','returjual');
  /* pajak */
  try{var bi=pkpBatasInfo();add(bi.lvl,'Pajak','Batas PKP Rp4,8 miliar',bi.txt,bi.lvl==='ok'?'Belum perlu tindakan.':'Konsultasikan pengukuhan PKP dengan konsultan pajak.','setperusahaan')}catch(e){}
  if(f.pkp&&(f.ppnK||f.ppnM)){var kb=f.ppnK-f.ppnM;add('ok','Pajak','Perkiraan PPN bulan ini',kb>=0?'Kurang bayar sekitar '+rp(kb)+' (keluaran '+rp(f.ppnK)+', masukan '+rp(f.ppnM)+').':'Lebih bayar sekitar '+rp(-kb)+' (masukan melebihi keluaran).','Setor dan lapor paling lambat akhir bulan berikutnya.','ppn')}
  try{tcChecks(D).forEach(function(c){if(c.lvl!=='ok'&&!/Batas peredaran/.test(c.judul))add(c.lvl,'Pajak',c.area+': '+c.judul,c.hasil,'Ikuti petunjuk di menu terkait.',c.tab||'taxcomp')})}catch(e){}
  try{var dl=deadlines(S.tax,TODAY).filter(function(x){return!S.done[x.id]&&x.date>=TODAY}).slice(0,3);
    if(dl.length)add('ok','Pajak','Tenggat terdekat',dl.map(function(x){return x.label+' '+x.masa+' ('+fd(x.date)+')'}).join('; ')+'.','Tandai selesai di Kalender Pajak setelah dikerjakan.','kalender')}catch(e){}
  var sg=getSet('rkp_'+(function(){var p=new Date(TODAY.getFullYear(),TODAY.getMonth()-1,1);return p.getFullYear()+'-'+pad(p.getMonth()+1)})(),'');
  if(!sg)add('warn','Keuangan','Rekonsiliasi bulan lalu belum disahkan','Pencocokan bulan lalu belum ditandai selesai.','Buka Rekonsiliasi Bulanan, selesaikan selisih, lalu tandai selesai sebelum tutup buku.','rekonperiode');
  var q={crit:0,warn:1,ok:2};L.sort(function(a,b){return q[a.lvl]-q[b.lvl]});
  return L;
}
function aiSummaryText(){
  var f=aiFacts(),ln=[];
  ln.push('Bulan ini: penjualan '+rp(f.jualIni)+', laba '+rp(f.plIni.laba)+'. Bulan lalu: penjualan '+rp(f.jualLalu)+', laba '+rp(f.plLalu.laba)+'.');
  ln.push('Piutang '+rp(f.piut)+' (lewat jatuh tempo '+rp(f.piutLewat)+'). Hutang pemasok '+rp(f.hut)+'. Saldo kas dan bank '+rp(f.kas)+'. Nilai stok '+rp(f.nilaiStok)+'.');
  ln.push('Status: '+(f.pkp?'PKP':'belum PKP')+'. Peredaran bruto tahun ini '+rp(f.jualTahun)+'. PPN keluaran bulan ini '+rp(f.ppnK)+', masukan '+rp(f.ppnM)+'.');
  ln.push('ROAS iklan 30 hari: '+(f.roas?dec(f.roas)+'x':'tidak ada data')+'. Retur 90 hari: '+dec(f.retur)+'%.');
  return ln.join('\n');
}
/* ---------- basis pengetahuan pajak (ringkas, bersifat umum) ---------- */
var AI_KB=[
 {k:/\bpkp\b|pengusaha kena pajak|kukuh/,j:'Kapan wajib jadi PKP: bila peredaran bruto dalam satu tahun buku melebihi Rp4,8 miliar, pengusaha wajib melaporkan usahanya untuk dikukuhkan sebagai PKP paling lambat akhir bulan berikutnya setelah batas terlampaui. Setelah PKP, Anda wajib memungut PPN, menerbitkan faktur pajak, dan melapor SPT Masa PPN. Boleh mengajukan lebih awal secara sukarela.'},
 {k:/tarif ppn|ppn berapa|berapa ppn|ppn 12|ppn 11/,j:'PPN: tarif nominal 12%. Untuk barang dan jasa selain barang mewah, DPP dihitung dengan nilai lain 11/12 sehingga beban efektif 11% dari harga. Barang mewah memakai DPP penuh sehingga 12%. Hitung cepat ada di Kalkulator Pajak.'},
 {k:/faktur pajak|e-faktur|efaktur|coretax/,j:'Faktur pajak dibuat oleh PKP saat menyerahkan barang atau jasa kena pajak, memuat nomor 16 digit, DPP, dan PPN. Pembeli PKP hanya bisa mengkreditkan PPN masukan bila fakturnya lengkap dan sah. Penerbitan dilakukan lewat sistem DJP (Coretax). Periksa nomor faktur pembelian di menu Faktur Pajak dasbor.'},
 {k:/ppn masukan|kredit pajak masukan|mengkreditkan/,j:'PPN masukan boleh dikreditkan bila: pembelian terkait kegiatan usaha kena pajak, ada faktur pajak yang sah atas nama perusahaan, dan dikreditkan pada masa yang tepat (paling lambat tiga bulan setelah akhir masa faktur). Pembelian dari non-PKP tidak punya PPN masukan.'},
 {k:/lapor ppn|spt masa ppn|setor ppn|tenggat ppn|jatuh tempo ppn/,j:'PPN: setor dan lapor SPT Masa PPN paling lambat akhir bulan berikutnya setelah masa pajak. Kurang bayar disetor sebelum lapor. Lebih bayar dapat dikompensasikan ke masa berikutnya.'},
 {k:/pph 21|pph21|gaji karyawan|ter\b|tarif efektif/,j:'PPh 21 untuk karyawan tetap dipotong tiap bulan dengan tarif efektif rata-rata (TER) menurut kategori PTKP. Pada masa pajak terakhir (Desember) dihitung ulang dengan tarif Pasal 17 setahun penuh. Setor dan lapor paling lambat tanggal 10 dan 20 bulan berikutnya. Perkiraan tahunan ada di Kalkulator Pajak.'},
 {k:/pph 23|pph23|potong jasa|jasa konsultan|sewa alat/,j:'PPh 23: dipotong oleh pembeli jasa saat membayar penyedia jasa (misalnya jasa teknik, manajemen, konsultan), umumnya 2% dari nilai jasa tanpa PPN. Dividen, bunga, royalti, dan hadiah 15%. Tanpa NPWP tarifnya dua kali lipat. Setor paling lambat tanggal 10 bulan berikutnya dan beri bukti potong.'},
 {k:/pph 4|final|sewa tanah|sewa gedung|sewa bangunan/,j:'PPh Pasal 4 ayat 2 bersifat final. Contoh: sewa tanah dan bangunan 10% dari nilai sewa, dipotong penyewa badan atau dibayar sendiri. Penjualan tanah dan bangunan umumnya 2,5% dari nilai pengalihan. Karena final, tidak dikreditkan lagi di SPT Tahunan.'},
 {k:/umkm|0,5|0.5|final 0,5|omzet 4,8|pph final umkm/,j:'PPh final UMKM 0,5% dari omzet bruto bulanan untuk usaha dengan omzet sampai Rp4,8 miliar setahun. Orang pribadi mendapat bagian omzet Rp500 juta setahun bebas pajak. Disetor paling lambat tanggal 15 bulan berikutnya. Jangka waktu pemakaian dibatasi: orang pribadi 7 tahun, CV, koperasi, dan firma 4 tahun, PT 3 tahun. Cek status terbaru Anda di DJP.'},
 {k:/pph badan|tarif badan|22%|31e|diskon 50/,j:'PPh Badan tarif 22%. Badan dengan omzet sampai Rp50 miliar mendapat diskon 50% tarif atas bagian penghasilan kena pajak yang sebanding dengan omzet Rp4,8 miliar. Bila omzet sampai Rp4,8 miliar, seluruh penghasilan kena pajak mendapat diskon. Simulasinya ada di Kalkulator Pajak (PPh Badan).'},
 {k:/pph 25|angsuran|pph25/,j:'PPh 25 adalah angsuran bulanan PPh Badan tahun berjalan, dihitung dari pajak terutang tahun lalu dikurangi kredit pajak lalu dibagi 12. Disetor paling lambat tanggal 15 bulan berikutnya. Wajib pajak yang memakai PPh final UMKM tidak membayar PPh 25.'},
 {k:/pph 22|marketplace potong|shopee potong|tokopedia potong|tiktok potong|lazada potong/,j:'Sejak pertengahan 2025 platform marketplace tertentu ditunjuk untuk memungut PPh Pasal 22 sebesar 0,5% dari omzet pedagang dalam negeri. Pedagang dengan omzet sampai Rp500 juta setahun dapat menyampaikan surat pernyataan agar tidak dipungut. Pungutan itu bisa menjadi kredit pajak atau pembayaran PPh final Anda. Pastikan Anda menyimpan bukti potong dari platform. Aturan bisa berubah, cek DJP.'},
 {k:/spt tahunan|lapor tahunan|batas lapor spt/,j:'SPT Tahunan: orang pribadi paling lambat 31 Maret, badan paling lambat 30 April tahun berikutnya. Isi dengan laporan keuangan tahun pajak, rekonsiliasi fiskal, dan kredit pajak. Gunakan menu SPT Tahunan Badan dan Rekonsiliasi Tahunan untuk menyiapkannya.'},
 {k:/denda|sanksi|telat|terlambat|bunga keterlambatan/,j:'Sanksi umum: telat lapor SPT Masa Rp100.000, SPT Tahunan orang pribadi Rp100.000, SPT Tahunan badan Rp1.000.000. Telat bayar dikenai bunga per bulan (maksimal 24 bulan) dengan tarif yang ditetapkan Menteri Keuangan setiap bulan. Faktur pajak yang terlambat atau tidak sesuai dapat dikenai 1% dari DPP. Hitung dengan Kalkulator Pajak (Denda).'},
 {k:/npwp/,j:'NPWP wajib dimiliki usaha yang mempunyai penghasilan. Tanpa NPWP, pemotongan PPh 21 lebih tinggi 20% dan PPh 23 dua kali lipat. Isi NPWP perusahaan di Pengaturan > Perusahaan agar muncul di dokumen.'},
 {k:/biaya.*(fiskal|dikurangkan)|koreksi fiskal|non deductible|tidak boleh dibiayakan/,j:'Biaya yang boleh mengurangi penghasilan kena pajak harus terkait kegiatan usaha, nyata, dan didukung bukti. Yang dikoreksi positif antara lain: sumbangan tidak diizinkan, jamuan tanpa daftar nominatif, biaya pribadi pemilik, denda pajak, dan penyusutan yang melebihi ketentuan fiskal. Lihat menu SPT Tahunan Badan dan Perencanaan Pajak.'},
 {k:/penyusutan|aset tetap|depresiasi/,j:'Aset tetap disusutkan menurut kelompok umur manfaat fiskal (kelompok 1 sampai 4, 4, 8, 16, dan 20 tahun) dengan metode garis lurus atau saldo menurun. Pengeluaran di bawah Rp1 juta per unit boleh langsung dibiayakan secara akuntansi. Menu Penyusutan Fiskal menghitung ini.'},
 {k:/bukti potong|bupot/,j:'Bukti potong wajib diberikan pemotong kepada pihak yang dipotong paling lambat saat batas waktu pelaporan masa. Simpan bukti potong yang Anda terima (misalnya PPh 23 dari pelanggan) karena menjadi kredit pajak di SPT Tahunan.'},
 {k:/arsip|simpan dokumen|pemeriksaan pajak|diperiksa/,j:'Simpan dokumen pajak dan pembukuan minimal 10 tahun (pembukuan) dan bukti setor serta lapor sampai daluwarsa penetapan (umumnya 5 tahun). Dasbor mencatat register pajak, tetapi bukti NTPN dan BPE tetap perlu diarsipkan.'},
 {k:/tutup buku|rekonsiliasi/,j:'Sebelum tutup buku, jalankan Rekonsiliasi Bulanan: cocokkan penjualan, PPN, kas, hutang, piutang, dan stok dengan jurnal. Selesaikan selisih, tandai selesai, lalu tutup periode di menu Tutup Buku agar data tidak berubah lagi.'},
 {k:/hemat pajak|kurangi pajak|perencanaan pajak|tax planning/,j:'Penghematan pajak yang sah antara lain: memakai fasilitas tarif UMKM atau Pasal 31E bila memenuhi syarat, mencatat seluruh biaya usaha yang nyata dengan bukti, mengkreditkan PPN masukan secara lengkap, dan mengatur waktu pembelian aset. Hindari pencatatan fiktif. Lihat menu Perencanaan Pajak untuk simulasi.'}
];
function aiNorm(s){return String(s||'').toLowerCase()}
function aiKb(q){
  var best=null,bs=0,t=aiNorm(q);
  AI_KB.forEach(function(e){var m=t.match(e.k);if(m){var sc=m[0].length+1;if(sc>bs){bs=sc;best=e}}});
  return best;
}
function aiLocal(q){
  var t=aiNorm(q),f=aiFacts();
  if(/(berapa|total|ada).*(penjualan|omzet)|omzet bulan|penjualan bulan/.test(t))return'Penjualan bulan ini '+rp(f.jualIni)+' (bulan lalu '+rp(f.jualLalu)+'). Peredaran bruto tahun ini '+rp(f.jualTahun)+'.';
  if(/laba|rugi|profit|untung/.test(t)&&!/pajak|pph/.test(t))return'Bulan ini '+(f.plIni.laba<0?'rugi ':'laba ')+rp(Math.abs(f.plIni.laba))+' dari pendapatan '+rp(f.plIni.pend)+'. Bulan lalu '+(f.plLalu.laba<0?'rugi ':'laba ')+rp(Math.abs(f.plLalu.laba))+'. Berdasarkan jurnal.';
  if(/piutang|tagih/.test(t))return'Total piutang '+rp(f.piut)+', yang sudah lewat jatuh tempo '+rp(f.piutLewat)+'. Lihat menu Penagihan Piutang.';
  if(/hutang|utang/.test(t))return'Total hutang pemasok '+rp(f.hut)+', jatuh tempo dalam 7 hari atau lewat '+rp(f.hutSoon)+'.';
  if(/\bkas\b|saldo|rekening|bank/.test(t))return'Saldo kas dan bank menurut jurnal '+rp(f.kas)+'.';
  if(/stok|persediaan/.test(t))return'Nilai persediaan '+rp(f.nilaiStok)+'. Barang di bawah batas minimum: '+f.stokMin.length+'.';
  if(/ppn.*(bulan ini|kurang|lebih|saya)|ppn saya/.test(t)&&f.pkp)return'Perkiraan PPN bulan ini: keluaran '+rp(f.ppnK)+', masukan '+rp(f.ppnM)+', selisih '+rp(f.ppnK-f.ppnM)+(f.ppnK-f.ppnM>=0?' kurang bayar.':' lebih bayar.');
  if(/kalender|tenggat|deadline|jatuh tempo pajak|kapan.*(setor|lapor)/.test(t)){var dl=deadlines(S.tax,TODAY).filter(function(x){return!S.done[x.id]&&x.date>=TODAY}).slice(0,4);if(dl.length)return'Tenggat terdekat: '+dl.map(function(x){return x.label+' '+x.masa+' pada '+fd(x.date)}).join('; ')+'.'}
  if(/status pkp|sudah pkp|apakah.*pkp/.test(t))return(f.pkp?'Perusahaan tercatat berstatus PKP.':'Perusahaan belum PKP.')+' Peredaran bruto tahun ini '+rp(f.jualTahun)+' (batas Rp4,8 miliar).';
  var e=aiKb(q);if(e)return e.j;
  return null;
}
var AI_CONTOH=['Kapan wajib jadi PKP?','Berapa PPN bulan ini?','Apa itu PPh final UMKM 0,5%?','Bagaimana pemotongan PPh 23?','Apa sanksi telat lapor SPT?','Apa kabar piutang saya?'];
function aiRich(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
function aiChatHtml(){
  var A=S.ai;
  if(!A.msgs.length)return'<p class="hint">Tanya apa saja soal pajak atau kondisi usaha. Contoh di bawah bisa diklik.</p>';
  return A.msgs.map(function(m){return'<div style="margin:8px 0;display:flex;'+(m.r==='user'?'justify-content:flex-end':'')+'"><div style="max-width:86%;padding:10px 12px;border-radius:12px;'+(m.r==='user'?'background:var(--acc,#2563eb);color:#fff':'background:var(--card2,rgba(127,127,127,.12))')+'">'+aiRich(m.t)+(m.src?'<div class="hint" style="margin-top:6px;opacity:.8">'+esc(m.src)+'</div>':'')+'</div></div>'}).join('')+(A.busy?'<p class="hint">Sedang menjawab...</p>':'');
}
function aiRefresh(){var c=$('aiChat');if(c){c.innerHTML=aiChatHtml();c.scrollTop=c.scrollHeight}}
function aiBase(){return isSupabase()?S.apps.url.replace(/\/+$/,''):''}
async function aiCek(){
  if(S.ai.claude!==null)return;
  if(!isSupabase()||S.demo){S.ai.claude=false;return}
  try{var r=await fetch(aiBase()+'/functions/v1/konsultan-ai',{method:'POST',headers:{'Content-Type':'application/json',apikey:S.apps.key||''},body:JSON.stringify({cek:true})});var d=await r.json();S.ai.claude=!!(d&&d.aktif);S.ai.mesin=(d&&d.mesin)||''}catch(e){S.ai.claude=false}
  if(S.tab==='aikonsul')renderView();
}
async function aiClaude(q){
  var A=S.ai,hd={'Content-Type':'application/json',apikey:S.apps.key||''};
  var rw=A.msgs.slice(-7,-1).map(function(m){return{r:m.r==='user'?'user':'assistant',t:m.t}});
  var r=await fetch(aiBase()+'/functions/v1/konsultan-ai',{method:'POST',headers:hd,body:JSON.stringify({token:S.token||'',pesan:q,konteks:A.ctx?aiSummaryText():'',riwayat:rw})});
  return await r.json();
}
/* Mengambil jawaban AI secara bertahap (streaming): onT dipanggil setiap ada potongan teks. */
async function aiStream(q,onT){
  var A=S.ai,hd={'Content-Type':'application/json',apikey:S.apps.key||''};
  var rw=A.msgs.slice(-7,-1).map(function(m){return{r:m.r==='user'?'user':'assistant',t:m.t}});
  var ac=typeof AbortController==='function'?new AbortController():null,tm=ac?setTimeout(function(){ac.abort()},40000):0;
  try{
    var r=await fetch(aiBase()+'/functions/v1/konsultan-ai',{method:'POST',headers:hd,signal:ac?ac.signal:undefined,body:JSON.stringify({token:S.token||'',pesan:q,konteks:A.ctx?aiSummaryText():'',riwayat:rw,stream:true})});
    var ct=String(r.headers.get('content-type')||'');
    if(ct.indexOf('text/event-stream')<0||!r.body||!r.body.getReader){var d=await r.json();return d&&d.ok?{ok:true,teks:d.jawaban,mesin:d.mesin,sisa:d.sisa,utuh:true}:{ok:false,pesan:(d&&d.pesan)||'AI tidak bisa menjawab.'}}
    var rd=r.body.getReader(),dec=new TextDecoder(),buf='',all='',fin=null,err='';
    for(;;){
      var x=await rd.read();if(x.done)break;
      buf+=dec.decode(x.value,{stream:true});
      var i;while((i=buf.indexOf('\n'))>=0){
        var ln=buf.slice(0,i).trim();buf=buf.slice(i+1);if(ln.indexOf('data:')!==0)continue;
        try{var o=JSON.parse(ln.slice(5));if(o.t){all+=o.t;onT(all)}else if(o.done)fin=o;else if(o.err)err=o.err}catch(e){}
      }
    }
    if(all)return{ok:true,teks:all,mesin:fin&&fin.mesin,sisa:fin&&fin.sisa};
    return{ok:false,pesan:err||'AI tidak memberi jawaban.'};
  }finally{if(tm)clearTimeout(tm)}
}
async function aiKirim(q){
  var A=S.ai;q=String(q||'').trim();if(!q||A.busy)return;
  A.msgs.push({r:'user',t:q});A.busy=true;
  var l=aiLocal(q),LS='Jawaban dari panduan bawaan dasbor. Aturan bisa berubah, cek DJP untuk keputusan penting.';
  if(A.pakai&&A.claude){
    /* jawaban cepat dari panduan bawaan langsung tampil, lalu diganti jawaban AI begitu teks pertama tiba */
    var m={r:'ai',t:l||'Sedang menjawab…',src:l?'Jawaban cepat dari panduan bawaan. AI sedang menyusun jawaban yang lebih lengkap…':'Menghubungi AI…',wait:true};
    A.msgs.push(m);aiRefresh();
    try{
      var h=await aiStream(q,function(t){m.t=t;m.wait=false;m.src='AI sedang menulis…';aiRefresh()});
      if(h.ok){m.t=h.teks;m.src='Dijawab '+(h.mesin||'AI')+(h.sisa!=null?' ('+h.sisa+' pertanyaan tersisa hari ini)':'')+'. Bukan nasihat pajak resmi.'}
      else if(l){m.src=(h.pesan?h.pesan+' ':'')+LS}
      else{m.t='Maaf, AI belum bisa menjawab sekarang. '+(h.pesan||'')+' Coba lagi sebentar.';m.src=''}
    }catch(e){
      if(l)m.src=(e&&e.name==='AbortError'?'AI terlalu lama menjawab. ':'AI tidak terjangkau. ')+LS;
      else{m.t='AI tidak terjangkau atau terlalu lama menjawab. Coba lagi sebentar.';m.src=''}
    }
    delete m.wait;A.busy=false;aiRefresh();return;
  }
  var ans=null,src='';
  if(l){ans=l;src=LS}
  if(!ans){ans='Saya belum punya jawaban pasti untuk pertanyaan itu. Coba tulis dengan kata kunci seperti PPN, PPh 21, PPh 23, PKP, UMKM, SPT, denda, atau tanyakan angka usaha seperti penjualan, laba, piutang.'+(A.claude?'':' Untuk pertanyaan bebas, aktifkan AI (lihat petunjuk di bawah).')}
  A.msgs.push({r:'ai',t:ans,src:src});A.busy=false;aiRefresh();
}
function viewAiKonsul(){
  aiCek();var A=S.ai,st=A.claude===null?'Memeriksa...':A.claude?(A.mesin||'AI')+' aktif':'AI belum aktif';
  var chips=AI_CONTOH.map(function(c){return'<button type="button" class="btn sm" data-ai-q="'+esc(c)+'">'+esc(c)+'</button>'}).join(' ');
  var setup=A.claude?'':'<section class="card s12"><h2>Mengaktifkan AI (opsional)</h2><p class="hint">Tanpa AI, konsultan menjawab dari panduan pajak bawaan dan dari data Anda, gratis dan tanpa internet tambahan. Agar bisa menjawab pertanyaan bebas, pemilik perlu memasang kunci API di Supabase: buka Supabase > Edge Functions > Secrets, tambahkan secret bernama <b>GEMINI_API_KEY</b> (gratis dari Google AI Studio, aistudio.google.com/apikey) atau <b>ANTHROPIC_API_KEY</b> (berbayar), isi dengan kunci Anda sendiri, lalu simpan. Jangan kirim kunci itu ke siapa pun, termasuk lewat chat. Fitur ini juga mensyaratkan Penyimpanan Supabase dengan login server aktif, dan setiap pengguna dibatasi 30 pertanyaan per hari.</p></section>';
  return'<div class="grid"><section class="card s12"><div class="cardhead ctl"><h2>Konsultan Pajak AI</h2><span class="chip '+(A.claude?'ok':'')+'">'+st+'</span></div>'+
   '<p class="hint">Konsultasi ringan soal pajak dan keuangan usaha. Jawaban bersifat panduan umum, bukan pengganti konsultan pajak berlisensi.</p>'+
   '<div id="aiChat" style="min-height:160px;max-height:420px;overflow:auto;margin:10px 0">'+aiChatHtml()+'</div>'+
   '<div class="actions" style="margin-bottom:8px">'+chips+'</div>'+
   '<div class="form-grid"><label for="aiQ" style="grid-column:1/-1">Pertanyaan Anda<input id="aiQ" type="text" placeholder="Contoh: apakah usaha saya wajib PKP?" autocomplete="off"></label></div>'+
   '<div class="actions" style="margin-top:8px"><button type="button" class="btn primary" data-ai-act="kirim">Kirim</button><button type="button" class="btn" data-ai-act="hapus">Hapus percakapan</button></div>'+
   (A.claude?'<div style="margin-top:10px"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="aiPakai"'+(A.pakai?' checked':'')+'> Gunakan AI</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="aiCtx"'+(A.ctx?' checked':'')+'> Sertakan ringkasan angka usaha (total saja, tanpa nama pelanggan)</label></div>':'')+
   '</section>'+setup+'</div>';
}
function viewAiMasukan(){
  var L=aiInsights(),n=function(l){return L.filter(function(x){return x.lvl===l}).length};
  var kp='<div class="s12"><div class="kpis">'+kpi('Perlu tindakan segera',String(n('crit')),'<span>Berisiko</span>',n('crit')>0)+kpi('Perlu perhatian',String(n('warn')),'<span>Sebaiknya ditinjau</span>',false)+kpi('Aman',String(n('ok')),'<span>Tidak ada masalah</span>',false)+'</div></div>';
  var cards=['Keuangan','Pajak'].map(function(ar){
    var it=L.filter(function(x){return x.area===ar});
    return'<section class="card s6"><h2>Masukan '+(ar==='Keuangan'?'keuangan':'perpajakan')+'</h2>'+(it.length?it.map(function(x){return'<div style="padding:10px 0;border-bottom:1px solid rgba(127,127,127,.2)"><div>'+chip(x.lvl==='ok'?'Aman':x.lvl==='warn'?'Perhatian':'Segera',x.lvl==='ok'?'ok':x.lvl==='warn'?'warn':'crit')+' <b>'+esc(x.judul)+'</b></div><div style="margin-top:4px">'+esc(x.isi)+'</div><div class="hint" style="margin-top:4px">'+esc(x.saran)+(x.go&&TABS.indexOf(x.go)>=0&&canTab(x.go)?' <a href="#'+x.go+'">Buka menu</a>':'')+'</div></div>'}).join(''):'<p class="hint">Belum ada masukan.</p>')+'</section>';
  }).join('');
  var cl='<section class="card s12"><h2>Analisis lebih dalam dengan AI</h2>'+(S.ai.claude?'<p class="hint">AI membaca ringkasan angka usaha (total saja) dan masukan di atas, lalu memberi prioritas tindakan.</p><div class="actions"><button type="button" class="btn primary" data-ai-act="analisis"'+(S.ai.busy?' disabled':'')+'>Minta analisis AI</button></div><div id="aiAnalisis" style="margin-top:10px">'+(S.ai.analisis?aiRich(S.ai.analisis):'')+'</div>':'<p class="hint">Belum aktif. Lihat petunjuk di menu Konsultan Pajak AI. Masukan di atas tetap dihitung otomatis dari data Anda tanpa AI.</p>')+'</section>';
  return'<div class="grid">'+kp+cards+cl+'</div>';
}
VIEWS.aikonsul=viewAiKonsul;VIEWS.aimasukan=viewAiMasukan;
document.addEventListener('click',function(e){
  var t=e.target.closest?e.target.closest('[data-ai-q],[data-ai-act]'):null;if(!t)return;
  var q=t.getAttribute('data-ai-q');if(q){aiKirim(q);return}
  var a=t.getAttribute('data-ai-act');
  if(a==='kirim'){var i=$('aiQ');if(i&&i.value.trim()){var v=i.value;i.value='';aiKirim(v)}}
  else if(a==='hapus'){S.ai.msgs=[];aiRefresh()}
  else if(a==='analisis'){
    S.ai.busy=true;var o=$('aiAnalisis');if(o)o.textContent='Sedang menganalisis...';
    var L=aiInsights().filter(function(x){return x.lvl!=='ok'}).slice(0,8).map(function(x){return'- '+x.judul+': '+x.isi}).join('\n');
    aiClaude('Berdasarkan ringkasan dan temuan berikut, sebutkan 3 prioritas tindakan untuk bulan ini beserta alasannya.\n'+L).then(function(d){S.ai.busy=false;S.ai.analisis=d&&d.ok?d.jawaban:(d&&d.pesan)||'Gagal.';var o2=$('aiAnalisis');if(o2)o2.innerHTML=aiRich(S.ai.analisis)}).catch(function(){S.ai.busy=false;var o2=$('aiAnalisis');if(o2)o2.textContent='Claude tidak terjangkau.'});
  }
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target&&e.target.id==='aiQ'){e.preventDefault();var v=e.target.value;e.target.value='';aiKirim(v)}});
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.id)return;if(t.id==='aiPakai')S.ai.pakai=t.checked;if(t.id==='aiCtx')S.ai.ctx=t.checked});
window.__ai={local:aiLocal,insights:aiInsights,facts:aiFacts,summary:aiSummaryText};
