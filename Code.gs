/**
 * Jembatan data Dasbor Usaha <-> Google Sheets.
 * Cara pasang: buka Google Sheets Anda > Ekstensi > Apps Script > hapus isi bawaan > tempel seluruh kode ini.
 * Ganti KUNCI di bawah dengan kata acak panjang (opsional tetapi disarankan), simpan, lalu:
 * Deploy > Deployment baru > jenis "Aplikasi web" > Jalankan sebagai: Saya > Yang memiliki akses: Siapa saja > Deploy.
 * Salin URL berakhiran /exec. Jika memakai KUNCI, tambahkan di belakangnya: ...exec?key=KATA_ACAK
 */
var KUNCI = '';

function doGet() { return out_({ ok: true, payload: { status: 'Dasbor Usaha siap' } }); }

var SECURE_ = false, SESI_ = null;
var BACA_ = { get_spreadsheet: 1, get_values: 1, get_many: 1, get_version: 1 };

/* Penanda versi per sheet: naik setiap ada penulisan (dari dasbor atau edit manual), dipakai dasbor untuk sinkron cepat. */
function ver_() {
  var p = PropertiesService.getScriptProperties().getProperty('VER');
  try { return p ? JSON.parse(p) : {}; } catch (x) { return {}; }
}
function updMap_() {
  var p = PropertiesService.getScriptProperties().getProperty('UPD');
  try { return p ? JSON.parse(p) : {}; } catch (x) { return {}; }
}
/* names = sheet yang berubah; upd = sheet yang barisnya DIUBAH atau DIHAPUS (bukan sekadar ditambah di bawah).
   Dasbor memakai pembedaan ini: kalau hanya ada baris baru, ia cukup mengambil baris baru itu (cepat walau data puluhan ribu baris). */
function bump_(names, upd) {
  if (!names || !names.length) return;
  var props = PropertiesService.getScriptProperties(), v = ver_();
  names.forEach(function (n) { v[n] = (v[n] || 0) + 1; });
  var o = { VER: JSON.stringify(v) };
  if (upd && upd.length) {
    var u = updMap_();
    upd.forEach(function (n) { u[n] = (u[n] || 0) + 1; });
    o.UPD = JSON.stringify(u);
  }
  props.setProperties(o);
}
function rows_(ss) {
  var o = {};
  ss.getSheets().forEach(function (s) { o[s.getName()] = s.getLastRow(); });
  return o;
}
/* Edit manual langsung di Google Sheets juga ikut menaikkan versi. */
function onEdit(e) {
  try {
    var l = LockService.getScriptLock();
    if (l.tryLock(3000)) { try { var nm = e.range.getSheet().getName(); bump_([nm], [nm]); } finally { l.releaseLock(); } }
  } catch (x) {}
}

/* Pemicu terpasang (dipasang sekali lewat pasangSinkron): menangkap edit manual, tempel data, sisip atau hapus baris,
   dan perubahan lewat API yang tidak ditangkap onEdit sederhana di atas. Dasbor lalu menyegarkan data dalam hitungan detik. */
function sinkronEdit_(e) { onEdit(e); }
function sinkronUbah_(e) {
  try {
    var l = LockService.getScriptLock();
    if (!l.tryLock(3000)) return;
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet(), props = PropertiesService.getScriptProperties(), rows = rows_(ss), old = {};
      try { old = JSON.parse(props.getProperty('ROWS') || '{}'); } catch (x) {}
      var nm = [];
      Object.keys(rows).forEach(function (k) { if (old[k] !== rows[k]) nm.push(k); });
      Object.keys(old).forEach(function (k) { if (rows[k] === undefined && nm.indexOf(k) < 0) nm.push(k); });
      if (e && e.changeType !== 'FORMAT') {
        try { var a = ss.getActiveSheet().getName(); if (nm.indexOf(a) < 0) nm.push(a); } catch (x) {}
      }
      props.setProperty('ROWS', JSON.stringify(rows));
      bump_(nm, nm);
    } finally { l.releaseLock(); }
  } catch (x) {}
}
/* Jalankan SEKALI dari editor Apps Script. Aman diulang: pemicu lama diganti. */
function pasangSinkron() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var h = t.getHandlerFunction();
    if (h === 'sinkronEdit_' || h === 'sinkronUbah_') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('sinkronEdit_').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('sinkronUbah_').forSpreadsheet(ss).onChange().create();
  PropertiesService.getScriptProperties().setProperty('ROWS', JSON.stringify(rows_(ss)));
  Logger.log('Sinkron otomatis terpasang: setiap perubahan di spreadsheet akan langsung muncul di dasbor.');
}
function matikanSinkron() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var h = t.getHandlerFunction();
    if (h === 'sinkronEdit_' || h === 'sinkronUbah_') ScriptApp.deleteTrigger(t);
  });
}

function many_(ss, ranges) {
  var byName = {};
  var titles = ss.getSheets().map(function (s) { byName[String(s.getName()).trim().toLowerCase()] = s.getName(); return s.getName(); });
  var vals = (ranges || []).map(function (a1) {
    var i = a1.lastIndexOf('!'), nm = byName[a1.slice(0, i).replace(/^'(.*)'$/, '$1').trim().toLowerCase()];
    return nm ? getValues_(ss, "'" + nm.replace(/'/g, "''") + "'!" + a1.slice(i + 1)) : null;
  });
  return { title: ss.getName(), titles: titles, values: vals };
}

/* Menjalankan satu perintah tulis, mengembalikan daftar nama sheet yang berubah. */
function exec_(ss, tool, inp) {
  if (SECURE_ && SESI_ && SESI_.peran !== 'Admin') {
    var rs = tool === 'batch_clear_values' ? (inp.ranges || []) : (inp.range ? [inp.range] : []);
    rs.forEach(function (a1) { if (split_(a1).name.trim().toLowerCase() === 'pengguna') throw new Error('Hanya Admin yang boleh mengubah data Pengguna.'); });
  }
  if (SECURE_ && SESI_ && SESI_.peran !== 'Admin' && inp.range && split_(inp.range).name.trim().toLowerCase() === 'tutupbuku') {
    /* Hanya Admin yang boleh membuka kembali periode yang sudah ditutup (status Buka) atau mengubah/menghapus riwayat. */
    if (tool !== 'append_values') throw new Error('Hanya Admin yang boleh mengubah riwayat Tutup Buku.');
    (inp.values || []).forEach(function (r) { if (String(r[1] || '').trim().toLowerCase() !== 'tutup') throw new Error('Hanya Admin yang dapat membuka kembali periode yang sudah ditutup.'); });
  }
  switch (tool) {
    case 'update_values': setValues_(ss, inp.range, inp.values, false); return { n: [split_(inp.range).name], u: true };
    case 'append_values': setValues_(ss, inp.range, inp.values, true); return { n: [split_(inp.range).name], u: false };
    case 'update_spreadsheet': {
      var t = [];
      (inp.requests || []).forEach(function (r) {
        if (r.addSheet && !ss.getSheetByName(r.addSheet.properties.title)) { ss.insertSheet(r.addSheet.properties.title); t.push(r.addSheet.properties.title); }
      });
      return { n: t, u: false };
    }
    case 'batch_clear_values': {
      var n = [];
      (inp.ranges || []).forEach(function (a1) { var r = range_(ss, a1); if (r) { r.clearContent(); n.push(split_(a1).name); } });
      return { n: n, u: true };
    }
    default: throw new Error('Perintah tidak dikenal: ' + tool);
  }
}

function doPost(e) {
  var lock = null;
  try {
    var req = JSON.parse(e.postData.contents);
    if (KUNCI && req.key !== KUNCI) return out_({ ok: false, message: 'Kunci salah' });
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var inp = req.input || {};
    SECURE_ = PropertiesService.getScriptProperties().getProperty('WAJIB_LOGIN') === '1';
    SESI_ = null;
    if (req.tool === 'auth_salt') return out_(authSalt_(ss, inp));
    if (req.tool === 'auth_login') return out_(authLogin_(ss, inp));
    if (SECURE_ && req.tool !== 'get_version') {
      SESI_ = sesi_(req.token);
      if (!SESI_) return out_({ ok: false, code: 'login_wajib', message: 'Masuk dulu dengan User ID dan sandi.' });
    }
    /* Membaca tidak memakai kunci, jadi cepat dan tidak saling menunggu. Hanya penulisan yang antre. */
    if (!BACA_[req.tool]) { lock = LockService.getScriptLock(); lock.waitLock(30000); }
    switch (req.tool) {
      case 'get_version': return out_({ ok: true, payload: { ver: ver_(), upd: updMap_(), rows: rows_(ss), secure: SECURE_ } });
      case 'get_spreadsheet':
        return out_({ ok: true, payload: { properties: { title: ss.getName() },
          sheets: ss.getSheets().map(function (s) { return { properties: { title: s.getName() } }; }) } });
      case 'get_values': return out_({ ok: true, payload: { values: getValues_(ss, inp.range) } });
      case 'get_many': return out_({ ok: true, payload: many_(ss, inp.ranges) });
      case 'batch': {
        /* Beberapa penulisan sekaligus dalam satu panggilan, lalu baca ulang sheet yang berubah. Satu antrean, satu perjalanan jaringan. */
        var touched = {}, updd = {}, done = 0;
        try {
          (inp.ops || []).forEach(function (op) {
            var r = exec_(ss, op.tool, op.input || {});
            (r.n || []).forEach(function (t) { touched[t] = 1; if (r.u) updd[t] = 1; });
            done++;
          });
        } catch (err) {
          bump_(Object.keys(touched), Object.keys(updd));
          return out_({ ok: false, message: String(err && err.message || err) + ' (' + done + ' dari ' + (inp.ops || []).length + ' langkah sudah tersimpan)' });
        }
        SpreadsheetApp.flush();
        bump_(Object.keys(touched), Object.keys(updd));
        return out_({ ok: true, payload: { ver: ver_(), upd: updMap_(), read: (inp.reads && inp.reads.length) ? many_(ss, inp.reads) : null } });
      }
      default: {
        var r1 = exec_(ss, req.tool, inp);
        bump_(r1.n, r1.u ? r1.n : []);
        return out_({ ok: true, payload: {} });
      }
    }
  } catch (err) {
    return out_({ ok: false, message: String(err && err.message || err) });
  } finally { if (lock) { try { lock.releaseLock(); } catch (x) {} } }
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function split_(a1) {
  var i = a1.lastIndexOf('!');
  var name = a1.slice(0, i).replace(/^'(.*)'$/, '$1').replace(/''/g, "'");
  return { name: name, ref: a1.slice(i + 1) };
}
function range_(ss, a1) {
  var p = split_(a1), sh = ss.getSheetByName(p.name);
  return sh ? sh.getRange(p.ref) : null;
}
function getValues_(ss, a1) {
  var r = range_(ss, a1);
  if (!r) return [];
  var sh = r.getSheet(), last = Math.max(sh.getLastRow(), 1), lastC = Math.max(sh.getLastColumn(), 1);
  var rows = Math.min(r.getNumRows(), Math.max(last - r.getRow() + 1, 0));
  var cols = Math.min(r.getNumColumns(), Math.max(lastC - r.getColumn() + 1, 0));
  if (rows < 1 || cols < 1) return [];
  var tz = ss.getSpreadsheetTimeZone();
  var v = sh.getRange(r.getRow(), r.getColumn(), rows, cols).getValues().map(function (row) {
    return row.map(function (c) {
      return Object.prototype.toString.call(c) === '[object Date]' ? Utilities.formatDate(c, tz, 'yyyy-MM-dd') : c;
    });
  });
  while (v.length && v[v.length - 1].every(function (c) { return c === ''; })) v.pop();
  if (SECURE_ && sh.getName().trim().toLowerCase() === 'pengguna') v = maskSandi_(v);
  return v;
}
/* Mode login server: hash sandi tidak pernah dikirim ke peramban. Kolom Sandi diganti tanda '*' (cukup untuk tahu sudah terisi). */
function maskSandi_(v) {
  if (!v.length) return v;
  var h = v[0].map(function (x) { return String(x).trim().toLowerCase(); }), i = h.indexOf('sandi');
  if (i < 0) return v;
  return v.map(function (r, n) { if (!n || r[i] === '' || r[i] == null) return r; var c = r.slice(); c[i] = '*'; return c; });
}
function setValues_(ss, a1, values, append) {
  if (!values || !values.length) return;
  var p = split_(a1), sh = ss.getSheetByName(p.name);
  if (!sh) sh = ss.insertSheet(p.name);
  var n = values.length, w = 0;
  values.forEach(function (r) { if (r.length > w) w = r.length; });
  var row, col = 1;
  if (append) row = sh.getLastRow() + 1;
  else { var m = p.ref.match(/^([A-Z]+)(\d+)/); row = +m[2]; col = colNum_(m[1]); }
  if (sh.getMaxRows() < row + n - 1) sh.insertRowsAfter(sh.getMaxRows(), row + n - 1 - sh.getMaxRows());
  if (sh.getMaxColumns() < col + w - 1) sh.insertColumnsAfter(sh.getMaxColumns(), col + w - 1 - sh.getMaxColumns());
  var fm = [], data = [];
  values.forEach(function (r) {
    var fr = [], dr = [];
    for (var j = 0; j < w; j++) {
      var c = j < r.length ? r[j] : '';
      if (typeof c === 'string' && c.charAt(0) === "'") { fr.push('@'); dr.push(c.slice(1)); }
      else { fr.push(typeof c === 'string' ? '@' : 'General'); dr.push(c); }
    }
    fm.push(fr); data.push(dr);
  });
  var rg = sh.getRange(row, col, n, w);
  rg.setNumberFormats(fm);
  rg.setValues(data);
}
function colNum_(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n; }

/* ===== Laporan bulanan terjadwal lewat email =====
 * Cara pakai: di dasbor buka Pengaturan > Laporan Terjadwal, isi email dan tanggal kirim, lalu simpan.
 * Di editor Apps Script jalankan fungsi pasangJadwalLaporan SEKALI dan setujui izin email.
 * Setiap hari pukul 07.00 skrip memeriksa tanggal. Pada tanggal kirim, ringkasan bulan lalu dikirim ke email tujuan.
 * Untuk mencoba langsung, jalankan kirimLaporanUji. */
function pasangJadwalLaporan() {
  hapusJadwalLaporan();
  ScriptApp.newTrigger('kirimLaporanBulanan').timeBased().everyDays(1).atHour(7).create();
  ScriptApp.newTrigger('kirimRingkasanHarian').timeBased().everyDays(1).atHour(7).create();
}
function hapusJadwalLaporan() {
  ScriptApp.getProjectTriggers().forEach(function (t) { var f = t.getHandlerFunction(); if (f === 'kirimLaporanBulanan' || f === 'kirimRingkasanHarian') ScriptApp.deleteTrigger(t); });
}
function kirimLaporanUji() { kirimLaporanBulanan(true); }
function kirimRingkasanHarianUji() { kirimRingkasanHarian(true); }

function tabel_(ss, nama) {
  var sh = ss.getSheetByName(nama);
  if (!sh || sh.getLastRow() < 2) return [];
  var v = sh.getDataRange().getValues(), h = v[0].map(function (x) { return String(x).trim(); });
  return v.slice(1).map(function (r) { var o = {}; h.forEach(function (k, i) { o[k] = r[i]; }); return o; });
}
function tgl_(x) {
  if (Object.prototype.toString.call(x) === '[object Date]') return x;
  var s = String(x || ''), m = /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/.exec(s);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
function rp_(n) { return 'Rp ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

function kirimLaporanBulanan(paksa) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), tz = ss.getSpreadsheetTimeZone();
  var set = {};
  tabel_(ss, 'Pengaturan').forEach(function (r) { set[String(r['Kunci'])] = r['Nilai']; });
  var cfg = {};
  try { cfg = JSON.parse(set['lap.jadwal'] || '{}'); } catch (e) {}
  if (paksa !== true) {
    if (!cfg.aktif) return;
    var hariIni = new Date();
    if (hariIni.getDate() !== (+cfg.hari || 1)) return;
  }
  var to = String(cfg.email || '').replace(/[;\s]+/g, ',').replace(/^,|,$/g, '');
  if (!to) { if (paksa === true) throw new Error('Email tujuan belum diisi di Pengaturan > Laporan Terjadwal'); return; }
  var now = new Date(), a = new Date(now.getFullYear(), now.getMonth() - 1, 1), b = new Date(now.getFullYear(), now.getMonth(), 1);
  var inM = function (d) { return d && d >= a && d < b; };
  var jual = 0, fk = {};
  tabel_(ss, 'Penjualan').forEach(function (r) {
    if (String(r['Status']) === 'Retur') return;
    if (inM(tgl_(r['Tanggal']))) { jual += +r['Total'] || 0; fk[r['No Faktur']] = 1; }
  });
  var tipe = {};
  tabel_(ss, 'Akun').forEach(function (r) { tipe[String(r['Kode'])] = String(r['Tipe']); });
  var pend = 0, hpp = 0, beban = 0;
  tabel_(ss, 'Jurnal').forEach(function (r) {
    if (!inM(tgl_(r['Tanggal']))) return;
    var t = tipe[String(r['Kode Akun'])], d = +r['Debit'] || 0, k = +r['Kredit'] || 0;
    if (t === 'Pendapatan') pend += k - d; else if (t === 'HPP') hpp += d - k; else if (t === 'Beban') beban += d - k;
  });
  var piut = 0, telat = 0;
  tabel_(ss, 'Piutang').forEach(function (r) {
    var s = (+r['Jumlah'] || 0) - (+r['Dibayar'] || 0);
    if (s <= 0) return;
    piut += s;
    var jt = tgl_(r['Jatuh Tempo']);
    if (jt && jt < now) telat += s;
  });
  var bln = Utilities.formatDate(a, tz, 'MMMM yyyy'), nama = ss.getName();
  var row = function (l, v) { return '<tr><td style="padding:6px 14px 6px 0;color:#555">' + l + '</td><td style="padding:6px 0;text-align:right"><b>' + v + '</b></td></tr>'; };
  var html = '<div style="font-family:Arial,sans-serif;max-width:520px"><h2 style="margin:0 0 4px">Ringkasan ' + bln + '</h2><p style="margin:0 0 14px;color:#666">' + nama + '</p><table style="border-collapse:collapse;width:100%">' +
    row('Penjualan (faktur)', rp_(jual)) + row('Jumlah faktur', Object.keys(fk).length) + row('Pendapatan menurut jurnal', rp_(pend)) + row('HPP', rp_(hpp)) + row('Beban', rp_(beban)) +
    row('Laba bersih menurut jurnal', rp_(pend - hpp - beban)) + row('Piutang beredar saat ini', rp_(piut)) + row('Piutang lewat jatuh tempo', rp_(telat)) +
    '</table><p style="color:#888;font-size:12px;margin-top:16px">Dikirim otomatis dari Dasbor Usaha. Buka dasbor untuk laporan lengkap dan PDF.</p></div>';
  MailApp.sendEmail({ to: to, subject: 'Ringkasan bulanan ' + bln + ' - ' + nama, htmlBody: html });
}

/* ===== Ringkasan harian lewat email =====
 * Aktifkan kotak "Kirim ringkasan harian" di Pengaturan > Laporan Terjadwal, simpan, lalu jalankan pasangJadwalLaporan sekali.
 * Isi: paket gagal antar yang belum di-follow up, faktur Non COD sudah diterima tapi belum direkon Finance, dan stok GA menipis.
 * Email hanya dikirim bila ada hal yang perlu ditindaklanjuti (kecuali dijalankan lewat kirimRingkasanHarianUji). */
function kirimRingkasanHarian(paksa) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), nama = ss.getName(), now = new Date();
  var set = {};
  tabel_(ss, 'Pengaturan').forEach(function (r) { set[String(r['Kunci'])] = r['Nilai']; });
  var cfg = {};
  try { cfg = JSON.parse(set['lap.jadwal'] || '{}'); } catch (e) {}
  if (paksa !== true && !cfg.harian) return;
  var to = String(cfg.email || '').replace(/[;\s]+/g, ',').replace(/^,|,$/g, '');
  if (!to) { if (paksa === true) throw new Error('Email tujuan belum diisi di Pengaturan > Laporan Terjadwal'); return; }
  var hari = function (d) { return d ? Math.floor((now - d) / 86400000) : 0; };
  /* paket gagal antar */
  var gagal = {};
  tabel_(ss, 'Lacak').forEach(function (r) {
    if (String(r['Status']) !== 'Bermasalah') return;
    var d = tgl_(r['Tanggal']), k = String(r['No Resi']);
    if (d && (!gagal[k] || d > gagal[k])) gagal[k] = d;
  });
  var paket = tabel_(ss, 'Paket'), pk = paket.filter(function (r) { return String(r['Status']) === 'Bermasalah'; });
  var pkTelat = pk.filter(function (r) { return hari(gagal[String(r['No Resi'])]) >= 2; });
  /* Non COD belum direkon */
  var sisa = {}, nonCod = {};
  tabel_(ss, 'Piutang').forEach(function (r) { var s = (+r['Jumlah'] || 0) - (+r['Dibayar'] || 0); if (s > 0.5) sisa[String(r['No Faktur'])] = s; });
  tabel_(ss, 'Penjualan').forEach(function (r) { if (String(r['Metode Bayar']) === 'Non COD' && String(r['Status']) === 'Belum Lunas') nonCod[String(r['No Faktur'])] = 1; });
  var terima = {};
  paket.forEach(function (r) { if (String(r['Status']) === 'Diterima') terima[String(r['No Faktur'])] = tgl_(r['Tgl Diterima']); });
  var nn = Object.keys(nonCod).filter(function (f) { return sisa[f] && terima[f] && hari(terima[f]) >= 3; });
  var nnTot = nn.reduce(function (a, f) { return a + sisa[f]; }, 0);
  /* stok GA */
  var ga = tabel_(ss, 'GaStok').filter(function (r) { return (+r['Stok'] || 0) <= (+r['Stok Minimum'] || 0); });
  var gq = tabel_(ss, 'GaMinta').filter(function (r) { return String(r['Status']) === 'Diajukan'; }).length;
  if (paksa !== true && !pkTelat.length && !nn.length && !ga.length && !gq) return;
  var row = function (l, v) { return '<tr><td style="padding:6px 14px 6px 0;color:#555">' + l + '</td><td style="padding:6px 0;text-align:right"><b>' + v + '</b></td></tr>'; };
  var daftar = pkTelat.slice(0, 10).map(function (r) { return '<li>' + r['No Resi'] + ' - ' + r['Pelanggan'] + ' (' + r['Kurir'] + ')</li>'; }).join('');
  var gaDaf = ga.slice(0, 10).map(function (r) { return '<li>' + r['Nama Barang'] + (r['Ukuran'] ? ' ' + r['Ukuran'] : '') + ': stok ' + r['Stok'] + ', minimum ' + r['Stok Minimum'] + '</li>'; }).join('');
  var html = '<div style="font-family:Arial,sans-serif;max-width:540px"><h2 style="margin:0 0 4px">Ringkasan harian</h2><p style="margin:0 0 14px;color:#666">' + nama + ' - ' + Utilities.formatDate(now, ss.getSpreadsheetTimeZone(), 'dd-MM-yyyy') + '</p><table style="border-collapse:collapse;width:100%">' +
    row('Paket gagal antar (total)', pk.length) + row('Gagal antar belum di-follow up lebih dari 1 hari', pkTelat.length) +
    row('Non COD diterima pelanggan, belum direkon Finance', nn.length + ' (' + rp_(nnTot) + ')') + row('Barang GA di bawah stok minimum', ga.length) + row('Permintaan barang GA menunggu', gq) +
    '</table>' + (daftar ? '<h3 style="margin:16px 0 4px;font-size:14px">Paket yang perlu di-follow up</h3><ul style="margin:0;padding-left:18px">' + daftar + '</ul>' : '') +
    (gaDaf ? '<h3 style="margin:16px 0 4px;font-size:14px">Stok GA perlu dibeli</h3><ul style="margin:0;padding-left:18px">' + gaDaf + '</ul>' : '') +
    '<p style="color:#888;font-size:12px;margin-top:16px">Dikirim otomatis dari Dasbor Usaha.</p></div>';
  MailApp.sendEmail({ to: to, subject: 'Ringkasan harian - ' + nama, htmlBody: html });
}


/* ===== Login terverifikasi server (opsional) =====
 * Bawaan: login dicek di peramban, sehingga hash sandi ikut terbaca siapa pun yang bisa memanggil Web App ini.
 * Dengan mode ini, sandi dicek DI SERVER: hash tidak pernah dikirim, semua pembacaan dan penulisan wajib membawa token sesi (berlaku 6 jam),
 * salah sandi 5 kali dikunci 10 menit per User ID, dan hanya Admin yang bisa mengubah sheet Pengguna.
 * Cara aktif: pastikan sudah ada akun Admin yang punya User ID dan Sandi, lalu jalankan aktifkanLoginServer SEKALI. Untuk mematikan: matikanLoginServer.
 * Setelah aktif, pendaftaran mandiri dimatikan; Admin membuat akun karyawan dari menu Pengguna. */
function hex_(b) { return b.map(function (x) { return ((x & 255) + 256).toString(16).slice(1); }).join(''); }
function pengguna_(ss, uid) {
  uid = String(uid || '').trim().toLowerCase();
  var r = tabel_(ss, 'Pengguna').filter(function (x) { return String(x['User ID'] || '').trim().toLowerCase() === uid; });
  return uid && r.length ? r[0] : null;
}
function authSalt_(ss, inp) {
  var u = pengguna_(ss, inp.userId), p = u ? String(u['Sandi'] || '').split('$') : [];
  if (p.length === 4 && p[0] === 'pbkdf2') return { ok: true, payload: { iter: +p[1], salt: p[2] } };
  /* User tidak ada: kembalikan garam palsu yang konsisten agar User ID yang valid tidak bisa ditebak dari jawaban. */
  var props = PropertiesService.getScriptProperties(), k = props.getProperty('GARAM_PALSU');
  if (!k) { k = Utilities.getUuid(); props.setProperty('GARAM_PALSU', k); }
  var sig = Utilities.computeHmacSha256Signature(String(inp.userId || '').trim().toLowerCase(), k);
  return { ok: true, payload: { iter: 100000, salt: Utilities.base64Encode(sig.slice(0, 16)) } };
}
function authLogin_(ss, inp) {
  var uid = String(inp.userId || '').trim().toLowerCase(), cache = CacheService.getScriptCache(), fk = 'gagal_' + uid;
  var n = +(cache.get(fk) || 0);
  if (n >= 5) return { ok: false, message: 'Terlalu banyak percobaan. Coba lagi 10 menit lagi.' };
  var u = pengguna_(ss, uid), p = u ? String(u['Sandi'] || '').split('$') : [], good = false;
  if (u && p.length === 4 && p[0] === 'pbkdf2' && String(u['Aktif'] || 'Ya').trim().toLowerCase() !== 'tidak') {
    var a = String(inp.hash || ''), b = p[3], d = a.length ^ b.length;
    for (var i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    good = d === 0;
  }
  if (!good) { cache.put(fk, String(n + 1), 600); return { ok: false, message: 'User ID atau sandi salah.' }; }
  cache.remove(fk);
  var tok = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, '');
  var s = { u: String(u['User ID']).trim().toLowerCase(), peran: String(u['Peran'] || ''), nama: String(u['Nama'] || '') };
  cache.put('sesi_' + tok, JSON.stringify(s), 21600);
  return { ok: true, payload: { token: tok, user: s.u, peran: s.peran } };
}
function sesi_(tok) {
  if (!tok) return null;
  var j = CacheService.getScriptCache().get('sesi_' + tok);
  try { return j ? JSON.parse(j) : null; } catch (e) { return null; }
}
function aktifkanLoginServer() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ada = tabel_(ss, 'Pengguna').some(function (x) {
    return String(x['Peran']) === 'Admin' && String(x['User ID'] || '').trim() && String(x['Sandi'] || '').indexOf('pbkdf2$') === 0 && String(x['Aktif'] || 'Ya').trim().toLowerCase() !== 'tidak';
  });
  if (!ada) throw new Error('Buat dulu akun Admin yang punya User ID dan Sandi lewat dasbor, baru aktifkan mode ini.');
  PropertiesService.getScriptProperties().setProperty('WAJIB_LOGIN', '1');
}
function matikanLoginServer() { PropertiesService.getScriptProperties().deleteProperty('WAJIB_LOGIN'); }

/* ===== Cadangan otomatis ke Google Drive =====
 * Jalankan pasangCadangan SEKALI (setujui izin Drive). Setiap hari pukul 02.00 skrip menyalin seluruh spreadsheet ke folder
 * "Cadangan Dasbor Usaha" di Drive Anda dan menghapus salinan yang lebih tua dari 30 hari (ubah HARI_SIMPAN bila perlu).
 * Pemulihan: buka salinan terbaru, lalu salin sheet yang rusak, atau unduh sebagai Excel dan pakai menu Backup dan Reset di dasbor.
 * Uji langsung: jalankan cadanganHarian. */
var HARI_SIMPAN = 30;
function pasangCadangan() {
  hapusCadangan();
  ScriptApp.newTrigger('cadanganHarian').timeBased().everyDays(1).atHour(2).create();
}
function hapusCadangan() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'cadanganHarian') ScriptApp.deleteTrigger(t); });
}
function cadanganHarian() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), nama = 'Cadangan Dasbor Usaha';
  var it = DriveApp.getFoldersByName(nama), dir = it.hasNext() ? it.next() : DriveApp.createFolder(nama);
  var tz = ss.getSpreadsheetTimeZone(), stamp = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd_HHmm');
  DriveApp.getFileById(ss.getId()).makeCopy(ss.getName() + ' - ' + stamp, dir);
  var batas = new Date().getTime() - HARI_SIMPAN * 86400000, fs = dir.getFiles();
  while (fs.hasNext()) { var f = fs.next(); if (f.getDateCreated().getTime() < batas) f.setTrashed(true); }
}


/* ===== Cek status kurir otomatis (opsional, butuh akun BinderByte) =====
 * Dasbor tidak menulis status paket otomatis, karena status Diterima dikunci dan harus dicatat staf Monitoring Paket.
 * Skrip ini hanya MEMERIKSA: paket yang di dasbor masih Dikirim/Transit/Bermasalah tetapi sudah DELIVERED menurut kurir,
 * lalu mengirim daftarnya lewat email ke alamat di Pengaturan > Laporan Terjadwal agar staf segera memperbaruinya.
 * Cara pakai: daftar di binderbyte.com, simpan API key di Project Settings > Script Properties dengan nama BINDERBYTE_KEY,
 * lalu jalankan pasangCekKurir SEKALI (setiap hari pukul 10.00 dan 16.00). Uji langsung: cekStatusKurirUji.
 * Batas paket per eksekusi dijaga 40 supaya kuota API tidak habis. Kode kurir ada di KODE_KURIR_ (sesuaikan bila perlu). */
var KODE_KURIR_ = { 'jne': 'jne', 'j&t': 'jnt', 'jnt': 'jnt', 'sicepat': 'sicepat', 'anteraja': 'anteraja', 'ninja': 'ninja', 'ninja xpress': 'ninja', 'id express': 'ide', 'pos': 'pos', 'pos indonesia': 'pos', 'wahana': 'wahana', 'tiki': 'tiki', 'lion parcel': 'lion', 'sap': 'sap' };
function pasangCekKurir() {
  hapusCekKurir();
  ScriptApp.newTrigger('cekStatusKurir').timeBased().everyDays(1).atHour(10).create();
  ScriptApp.newTrigger('cekStatusKurir').timeBased().everyDays(1).atHour(16).create();
}
function hapusCekKurir() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'cekStatusKurir') ScriptApp.deleteTrigger(t); });
}
function cekStatusKurirUji() { cekStatusKurir(true); }
function cekStatusKurir(paksa) {
  var key = PropertiesService.getScriptProperties().getProperty('BINDERBYTE_KEY');
  if (!key) { if (paksa === true) throw new Error('Isi BINDERBYTE_KEY di Script Properties lebih dulu.'); return; }
  var ss = SpreadsheetApp.getActiveSpreadsheet(), set = {};
  tabel_(ss, 'Pengaturan').forEach(function (r) { set[String(r['Kunci'])] = r['Nilai']; });
  var cfg = {}; try { cfg = JSON.parse(set['lap.jadwal'] || '{}'); } catch (e) {}
  var to = String(cfg.email || '').replace(/[;\s]+/g, ',').replace(/^,|,$/g, '');
  if (!to) { if (paksa === true) throw new Error('Email tujuan belum diisi di Pengaturan > Laporan Terjadwal'); return; }
  var buka = tabel_(ss, 'Paket').filter(function (r) { var s = String(r['Status']); return s === 'Dikirim' || s === 'Transit' || s === 'Bermasalah'; }).slice(0, 40);
  var selesai = [], galat = 0;
  buka.forEach(function (r) {
    var kode = KODE_KURIR_[String(r['Kurir'] || '').trim().toLowerCase()], resi = String(r['No Resi'] || '').trim();
    if (!kode || !resi) return;
    try {
      var res = UrlFetchApp.fetch('https://api.binderbyte.com/v1/track?api_key=' + encodeURIComponent(key) + '&courier=' + kode + '&awb=' + encodeURIComponent(resi), { muteHttpExceptions: true });
      var j = JSON.parse(res.getContentText()), st = j && j.data && j.data.summary && String(j.data.summary.status || '').toUpperCase();
      if (st === 'DELIVERED') selesai.push(r);
    } catch (e) { galat++; }
  });
  if (!selesai.length && paksa !== true) return;
  var li = selesai.map(function (r) { return '<li>' + r['No Resi'] + ' - ' + r['Pelanggan'] + ' (' + r['Kurir'] + '), status di dasbor: ' + r['Status'] + '</li>'; }).join('');
  MailApp.sendEmail({ to: to, subject: 'Paket sudah diterima menurut kurir - ' + ss.getName(), htmlBody: '<div style="font-family:Arial,sans-serif;max-width:540px"><h2 style="margin:0 0 8px">Perlu diperbarui di Monitoring Paket</h2>' +
    (selesai.length ? '<p>Menurut kurir, paket berikut sudah DELIVERED tetapi di dasbor belum berstatus Diterima:</p><ul>' + li + '</ul>' : '<p>Tidak ada paket yang perlu diperbarui.</p>') +
    (galat ? '<p style="color:#888">' + galat + ' pengecekan gagal (kuota atau kode kurir).</p>' : '') + '<p style="color:#888;font-size:12px">Dikirim otomatis dari Dasbor Usaha.</p></div>' });
}
