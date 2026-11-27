/**
 * Jembatan data Dasbor Usaha <-> Google Sheets.
 * Cara pasang: buka Google Sheets Anda > Ekstensi > Apps Script > hapus isi bawaan > tempel seluruh kode ini.
 * Ganti KUNCI di bawah dengan kata acak panjang (opsional tetapi disarankan), simpan, lalu:
 * Deploy > Deployment baru > jenis "Aplikasi web" > Jalankan sebagai: Saya > Yang memiliki akses: Siapa saja > Deploy.
 * Salin URL berakhiran /exec. Jika memakai KUNCI, tambahkan di belakangnya: ...exec?key=KATA_ACAK
 */
var KUNCI = '';

function doGet() { return out_({ ok: true, payload: { status: 'Dasbor Usaha siap' } }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    var req = JSON.parse(e.postData.contents);
    if (KUNCI && req.key !== KUNCI) return out_({ ok: false, message: 'Kunci salah' });
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var inp = req.input || {};
    switch (req.tool) {
      case 'get_spreadsheet':
        return out_({ ok: true, payload: { properties: { title: ss.getName() },
          sheets: ss.getSheets().map(function (s) { return { properties: { title: s.getName() } }; }) } });
      case 'get_values': return out_({ ok: true, payload: { values: getValues_(ss, inp.range) } });
      case 'update_values': setValues_(ss, inp.range, inp.values, false); return out_({ ok: true, payload: {} });
      case 'append_values': setValues_(ss, inp.range, inp.values, true); return out_({ ok: true, payload: {} });
      case 'update_spreadsheet':
        (inp.requests || []).forEach(function (r) {
          if (r.addSheet && !ss.getSheetByName(r.addSheet.properties.title)) ss.insertSheet(r.addSheet.properties.title);
        });
        return out_({ ok: true, payload: {} });
      case 'batch_clear_values':
        (inp.ranges || []).forEach(function (a1) { var r = range_(ss, a1); if (r) r.clearContent(); });
        return out_({ ok: true, payload: {} });
      default: return out_({ ok: false, message: 'Perintah tidak dikenal: ' + req.tool });
    }
  } catch (err) {
    return out_({ ok: false, message: String(err && err.message || err) });
  } finally { try { lock.releaseLock(); } catch (x) {} }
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
