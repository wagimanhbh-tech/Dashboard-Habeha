/* ---------- Pengaturan > Database: panel sumber data dipindah dari bagian atas semua halaman ---------- */
/* Panel (#srcDetails) adalah satu elemen yang dipertahankan. Selain di tab Database ia disimpan di penampung tersembunyi (#srcHold),
   supaya kode yang memakai id-nya tetap bekerja dan elemen tidak ikut terhapus saat tampilan digambar ulang. */
function srcStash(){var d=$('srcDetails'),h=$('srcHold');if(d&&h&&d.parentNode!==h)h.appendChild(d)}
function srcPlace(){var d=$('srcDetails'),s=$('srcSlot');if(d&&s){s.appendChild(d);if(!S._srcSeen){d.open=true;S._srcSeen=1}}}
function viewSetDb(){
  var c=S.conn,st=c.state==='ok'?'Terhubung':c.state==='loading'?'Memuat':c.state==='error'?'Gagal terhubung':S.demo?'Mode contoh (belum terhubung)':'Belum terhubung';
  var miss=(S.missing||[]).length,prob=(S.problems||[]).length;
  var info='<section class="card s12"><div class="cardhead"><h2>Database dan sumber data</h2><span class="note">Hanya Admin</span></div>'+
    '<dl class="kv"><dt>Status</dt><dd>'+esc(st)+'</dd><dt>Google Sheets</dt><dd>'+esc(S.title||'-')+'</dd><dt>Sheet belum ada</dt><dd>'+(miss?esc(S.missing.join(', ')):'Tidak ada')+'</dd><dt>Catatan data</dt><dd>'+(prob?prob+' catatan, lihat pesan di panel di bawah':'Tidak ada')+'</dd></dl>'+
    '<p class="hint" style="margin-top:10px">Pengaturan penting ini sebelumnya ada di bagian atas semua halaman dan terlihat oleh semua pengguna. Sekarang hanya bisa dibuka Admin lewat menu ini. Di sini Anda menghubungkan tautan Web App Apps Script atau Google Sheets, memuat ulang data, menyiapkan sheet kosong, mengosongkan data, dan memutuskan koneksi. Tombol <b>Kosongkan data</b> menghapus isi sheet, jadi gunakan dengan hati-hati dan buat backup lebih dulu di <a href="#setbackup">Backup dan Reset</a>.</p></section>';
  return'<div class="grid">'+info+'<div class="s12" id="srcSlot"></div></div>';
}
