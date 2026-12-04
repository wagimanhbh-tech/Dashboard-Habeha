/**
 * Jembatan data Dasbor Usaha <-> Google Sheets.
 * Cara pasang: buka Google Sheets Anda > Ekstensi > Apps Script > hapus isi bawaan > tempel seluruh kode ini.
 * Ganti KUNCI di bawah dengan kata acak panjang (opsional tetapi disarankan), simpan, lalu:
 * Deploy > Deployment baru > jenis "Aplikasi web" > Jalankan sebagai: Saya > Yang memiliki akses: Siapa saja > Deploy.
 * Salin URL berakhiran /exec. Jika memakai KUNCI, tambahkan di belakangnya: ...exec?key=KATA_ACAK
 */
var KUNCI = '';

function doGet() { return out_({ ok: true, payload: { status: 'Dasbor Usaha siap' } }); }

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
    /* Membaca tidak memakai kunci, jadi cepat dan tidak saling menunggu. Hanya penulisan yang antre. */
    if (!BACA_[req.tool]) { lock = LockService.getScriptLock(); lock.waitLock(30000); }
    switch (req.tool) {
      case 'get_version': return out_({ ok: true, payload: { ver: ver_(), upd: updMap_(), rows: rows_(ss) } });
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
  return v;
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
