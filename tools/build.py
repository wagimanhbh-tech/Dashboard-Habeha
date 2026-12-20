#!/usr/bin/env python3
"""Merakit aplikasi dari src/. Jalankan: python3 tools/build.py
Hasil (semua di folder utama, di-commit bersama src/):
  index.html          halaman kecil (+-100 KB): CSS di dalam, kode dimuat dari app-kode-N.txt. Aman untuk hosting yang
                      menghapus berkas HTML/JS di atas 1 MB (InfinityFree) dan untuk GitHub Pages.
  app-kode-N.txt      kode aplikasi dipecah per 600 ribu karakter (wajib diunggah bersama index.html).
  dasbor-lengkap.html satu berkas utuh (+-1,6 MB) untuk tes, dibuka dari komputer (file://), dan tampilan terbenam.
Edit di src/ (style.css dan js/*.js), lalu jalankan skrip ini. Berkas js/ digabung berurutan nama (NN-...) ke dalam satu IIFE."""
import glob, hashlib, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p):
    with open(os.path.join(R, p), encoding='utf-8', newline='') as f: return f.read()
tpl = rd('src/index.template.html')
css = rd('src/style.css')
js = ''.join(rd(p) for p in sorted(os.path.relpath(x, R) for x in glob.glob(os.path.join(R, 'src/js/*.js'))))
PART = 600000
parts = [js[i:i + PART] for i in range(0, len(js), PART)]
names = ['app-kode-%d.txt' % (i + 1) for i in range(len(parts))]
ver = hashlib.sha1(js.encode('utf-8')).hexdigest()[:8]
loader = ("window.DASBOR_VER='" + ver + "';(function(){var N=" + repr(names).replace('"', "'") + ";Promise.all(N.map(function(n){return fetch(n+'?v=" + ver +
  "').then(function(r){if(!r.ok)throw new Error(n);return r.text()})}))"
  ".then(function(a){var e=document.createElement('script');e.text=a.join('');document.body.appendChild(e)})"
  ".catch(function(){document.body.insertAdjacentHTML('afterbegin','<p style=padding:24px>Gagal memuat aplikasi. Pastikan semua berkas app-kode-*.txt ada di folder yang sama dengan index.html, lalu muat ulang (Ctrl+F5).</p>')})})();")
outs = {
    'index.html': tpl.replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', loader),
    'dasbor-lengkap.html': tpl.replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js),
}
outs.update(dict(zip(names, parts)))
outs['versi.txt'] = ver + '\n'
if '--check' in sys.argv:
    bad = [n for n, c in outs.items() if not os.path.exists(os.path.join(R, n)) or rd(n) != c]
    old = [os.path.basename(x) for x in glob.glob(os.path.join(R, 'app-kode-*.txt')) if os.path.basename(x) not in names]
    if bad or old:
        sys.exit('Tidak sesuai dengan src/: ' + ', '.join(bad + old) + '. Jalankan: python3 tools/build.py')
    print('index.html dan berkas turunannya sesuai dengan src/'); sys.exit(0)
for x in glob.glob(os.path.join(R, 'app-kode-*.txt')): os.remove(x)
for n, c in outs.items():
    with open(os.path.join(R, n), 'w', encoding='utf-8', newline='') as f: f.write(c)
    print(n, len(c.encode('utf-8')), 'byte')
