/* Menjalankan semua *.test.js. Sebuah tes dianggap gagal bila keluar dengan kode bukan 0 atau barisan "ERR" tidak berisi "none". */
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
require('./mk-test.js');
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort();
let bad = 0;
for (const f of files) {
  const r = spawnSync('node', [path.join(__dirname, f)], { encoding: 'utf8', timeout: 240000 });
  const out = (r.stdout || '') + (r.stderr || '');
  const errLine = out.split('\n').filter(l => /^ERR\b/.test(l)).pop() || '';
  const ok = r.status === 0 && /^ERR\s*(none)?\s*$/.test(errLine.trim() || 'ERR none') && !/TimeoutError|Error:/.test(r.stderr || '');
  console.log((ok ? 'LULUS  ' : 'GAGAL  ') + f);
  if (!ok) { bad++; console.log(out.split('\n').slice(-12).join('\n')); }
}
console.log(bad ? bad + ' tes gagal' : 'Semua ' + files.length + ' tes lulus');
process.exit(bad ? 1 : 0);
