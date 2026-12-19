/* ===== Pusat Integrasi Marketplace: Shopee, TikTok Shop/Tokopedia, Lazada (berbasis impor laporan) ===== */
var MPH=[
 {id:'Shopee',nama:'Shopee',chs:['Shopee'],plat:/shopee/i,tabP:'mpshopee',
  lang:['Buka Seller Centre Shopee > Pesanan Saya > Semua > Ekspor. Unduh berkas Excel pesanan.','Buka Keuangan Saya > Penghasilan Saya > Telah Dilepas > Unduh Laporan Income (Excel).','Opsional: Keuangan Saya > Saldo Saya, unduh riwayat transaksi untuk audit mutasi saldo.']},
 {id:'TikTok',nama:'TikTok Shop dan Tokopedia',chs:['TikTok','Tokopedia'],plat:/tiktok|tokopedia/i,tabP:'mptiktok',
  lang:['Buka TikTok Shop Seller Center > Pesanan > Ekspor pesanan (CSV atau Excel).','Buka Keuangan > Penarikan atau Penghasilan > Ekspor laporan penyelesaian pesanan.','Pesanan Tokopedia kini dikelola di Seller Center yang sama dan masuk ke menu yang sama.']},
 {id:'Lazada',nama:'Lazada',chs:['Lazada'],plat:/lazada/i,tabP:'mplazada',
  lang:['Buka Seller Center Lazada > Pesanan > Semua > Ekspor. Unduh berkas Excel pesanan.','Buka Keuangan > Pembayaran > Laporan Transaksi, unduh laporan pencairan (Excel).']}
];
function mphStat(P){
  var D=S.data,t0=TODAY.getTime(),old=t0-14*864e5,r30=t0-30*864e5;
  var ord=(D.mpp||[]).filter(function(x){return P.chs.indexOf(x.ch)>=0});
  var cair=(D.mpc||[]).filter(function(x){return P.chs.indexOf(x.ch)>=0});
  var mut=(D.mpm||[]).filter(function(x){return P.chs.indexOf(x.ch)>=0});
  var ck={};cair.forEach(function(x){ck[x.ch+'|'+x.no]=1});
  var o30=0,v30=0,blm=0,blmN=0,lastO='',lastC='';
  ord.forEach(function(x){
    var d=pdate(String(x.waktu||'').slice(0,10)),tm=d?d.getTime():0;
    if(tm>=r30&&x.status!=='Dibatalkan'){o30++;v30+=x.total}
    if(x.status==='Selesai'&&tm&&tm<old&&!ck[x.ch+'|'+x.no]){blm++;blmN+=x.total}
    if(x.imp&&String(x.imp)>lastO)lastO=String(x.imp);
  });
  cair.forEach(function(x){if(x.imp&&String(x.imp)>lastC)lastC=String(x.imp)});
  var toko=(D.toko||[]).filter(function(x){return P.plat.test(x.plat||'')&&String(x.status||'').toLowerCase()!=='nonaktif'});
  return{ord:ord.length,cair:cair.length,mut:mut.length,o30:o30,v30:v30,blm:blm,blmN:blmN,lastO:lastO,lastC:lastC,toko:toko};
}
function mphCard(P){
  var s=mphStat(P),ada=s.ord||s.cair,link=function(t,l){return TABS.indexOf(t)>=0&&canTab(t)?'<a class="btn sm" href="#'+t+'">'+l+'</a>':''};
  var imp=function(x){return x?esc(String(x).slice(0,16).replace('T',' ')):'belum pernah'};
  return'<section class="card s4"><div class="cardhead"><h2>'+esc(P.nama)+'</h2>'+chip(ada?'Data masuk':'Belum ada data',ada?'ok':'warn')+'</div>'+
   '<div class="tbl"><table><tbody>'+
   '<tr><td>Toko terdaftar</td><td class="r">'+(s.toko.length?esc(s.toko.map(function(t){return t.alias}).join(', ')):'<span class="dim">belum ada</span>')+'</td></tr>'+
   '<tr><td>Pesanan diimpor</td><td class="r n">'+nf.format(s.ord)+'</td></tr>'+
   '<tr><td>Pesanan 30 hari terakhir</td><td class="r n">'+nf.format(s.o30)+' ('+rp(s.v30)+')</td></tr>'+
   '<tr><td>Impor pesanan terakhir</td><td class="r">'+imp(s.lastO)+'</td></tr>'+
   '<tr><td>Laporan pencairan</td><td class="r n">'+nf.format(s.cair)+' baris, terakhir '+imp(s.lastC)+'</td></tr>'+
   '<tr><td>Selesai tetapi belum cair (lebih 14 hari)</td><td class="r n">'+(s.blm?'<b style="color:var(--crit)">'+nf.format(s.blm)+' pesanan ('+rp(s.blmN)+')</b>':'0')+'</td></tr></tbody></table></div>'+
   '<h3 style="margin:12px 0 6px">Cara mengambil laporan</h3><ol class="hint" style="margin-left:18px">'+P.lang.map(function(l){return'<li>'+esc(l)+'</li>'}).join('')+'</ol>'+
   '<div class="actions" style="margin-top:10px">'+link(P.tabP,'Impor pesanan')+link('mpcair','Impor pencairan')+link('mprekon','Rekonsiliasi')+'</div></section>';
}
function viewMpHub(){
  var all=MPH.map(mphStat),tot=all.reduce(function(a,s){return{o:a.o+s.o30,v:a.v+s.v30,b:a.b+s.blm,n:a.n+s.blmN}},{o:0,v:0,b:0,n:0});
  var kp='<div class="s12"><div class="kpis">'+kpi('Pesanan 30 hari',nf.format(tot.o),'<span>Semua marketplace</span>',false)+kpi('Nilai pesanan 30 hari',rp(tot.v),'<span>Tidak termasuk batal</span>',false)+kpi('Belum cair',String(tot.b),'<span>'+rp(tot.n)+' tertahan</span>',tot.b>0)+kpi('Marketplace aktif',String(all.filter(function(s){return s.ord||s.cair}).length)+' dari 3','<span>Punya data impor</span>',false)+'</div></div>';
  var info='<section class="card s12"><h2>Cara kerja integrasi</h2><p>Dasbor terhubung ke Shopee, TikTok Shop, Tokopedia, dan Lazada lewat <b>impor laporan resmi</b> dari Seller Center masing-masing. Cara ini aman, tidak butuh kata sandi toko, dan sudah berjalan: pesanan, pencairan dana, mutasi saldo, rekonsiliasi, serta penjualan ke jurnal.</p>'+
   '<p class="hint" style="margin-top:8px">Sinkronisasi otomatis lewat API marketplace (tanpa impor manual) membutuhkan aplikasi developer yang disetujui tiap platform dan kunci akses toko Anda. Ini belum aktif di dasbor. Bila nanti Anda sudah punya persetujuan dan kuncinya, sambungan dapat ditambahkan lewat Supabase tanpa mengubah cara kerja menu yang sudah ada. Kunci jangan dikirim lewat chat.</p>'+
   '<h3 style="margin:12px 0 6px">Alur rutin yang disarankan</h3><ol class="hint" style="margin-left:18px"><li>Tiap hari atau tiap pagi: unduh laporan pesanan, lalu impor di menu pesanan platform.</li><li>Tiap minggu: unduh laporan penghasilan atau pencairan dan impor di Pencairan Dana.</li><li>Tiap bulan: buka Rekonsiliasi marketplace dan Rekonsiliasi Bulanan untuk memastikan semua pesanan selesai sudah cair.</li></ol></section>';
  return'<div class="grid">'+mpBanner()+kp+MPH.map(mphCard).join('')+info+'</div>';
}
VIEWS.mphub=viewMpHub;
