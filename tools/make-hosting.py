#!/usr/bin/env python3
"""Membuat dist/dasbor-hosting.zip: berkas statis siap unggah ke hosting PHP/Apache biasa
(InfinityFree, Hostinger, cPanel, dll). Jalankan setelah `python3 tools/build.py`."""
import os, sys, zipfile, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if subprocess.call([sys.executable, os.path.join(ROOT, 'tools', 'build.py'), '--check'], cwd=ROOT) != 0:
    sys.exit('index.html belum sinkron dengan src/. Jalankan python3 tools/build.py dulu.')
# InfinityFree menghapus otomatis berkas HTML/PHP/JS di atas 1 MB. Untuk hosting, JS dipisah ke app-kode.txt
# (bukan .js) dan index.html hanya memuatnya, sehingga setiap berkas di bawah 1 MB.
import glob, hashlib
def _rd(p):
    with open(os.path.join(ROOT, p), encoding='utf-8', newline='') as f: return f.read()
_js = ''.join(_rd(os.path.relpath(x, ROOT)) for x in sorted(glob.glob(os.path.join(ROOT, 'src/js/*.js'))))
_ver = hashlib.sha1(_js.encode('utf-8')).hexdigest()[:8]
_PARTS = [_js[i:i + 600000] for i in range(0, len(_js), 600000)]
_names = ['app-kode-%d.txt' % (i + 1) for i in range(len(_PARTS))]
_loader = ("(function(){var N=" + repr(_names).replace('"', "'") + ";Promise.all(N.map(function(n){return fetch(n+'?v=" + _ver + "').then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.text()})}))"
  ".then(function(a){var e=document.createElement('script');e.text=a.join('');document.body.appendChild(e)})"
  ".catch(function(){document.body.insertAdjacentHTML('afterbegin','<p style=padding:24px>Gagal memuat aplikasi. Pastikan semua berkas app-kode-*.txt terunggah, lalu muat ulang halaman.</p>')})})();")
INDEX_HOSTING = _rd('src/index.template.html').replace('/*@@CSS@@*/', _rd('src/style.css')).replace('/*@@JS@@*/', _loader)
SW_HOSTING = _rd('sw.js').replace("'index.html',", "'index.html', " + ', '.join("'%s?v=%s'" % (n, _ver) for n in _names) + ",").replace("'dasbor-v1'", "'dasbor-h-" + _ver + "'")
FILES = ['manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']
GENERATED = {'index.html': INDEX_HOSTING, 'sw.js': SW_HOSTING}
GENERATED.update(dict(zip(_names, _PARTS)))
HTACCESS = """# Dasbor Usaha: pengaturan Apache untuk hosting biasa
<IfModule mod_rewrite.c>
RewriteEngine On
# Paksa HTTPS (wajib agar PWA dan service worker jalan)
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>
DirectoryIndex index.html
AddType text/plain .txt
AddType application/manifest+json .webmanifest
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json application/manifest+json image/svg+xml
</IfModule>
<IfModule mod_headers.c>
# Halaman dan service worker selalu dicek ulang agar pembaruan langsung terlihat
<FilesMatch "^(index\\.html|sw\\.js|manifest\\.webmanifest)$">
Header set Cache-Control "no-cache, must-revalidate"
</FilesMatch>
<FilesMatch "\\.(png|svg)$">
Header set Cache-Control "public, max-age=2592000"
</FilesMatch>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
"""
PANDUAN = """DASBOR USAHA - PASANG DI HOSTING
================================
0. InfinityFree menghapus otomatis berkas HTML/PHP/JS di atas 1 MB, jadi dasbor dipecah: index.html kecil + app-kode-1.txt dan app-kode-2.txt (kode aplikasi). SEMUANYA wajib diunggah.
1. Buka File Manager hosting (atau FTP), masuk ke folder htdocs (InfinityFree) atau public_html (Hostinger/cPanel).
2. Unggah SEMUA isi zip ini (index.html, app-kode-*.txt, sw.js, manifest.webmanifest, ikon, dan .htaccess) langsung ke folder itu.
   Pastikan .htaccess ikut terunggah (berkas tersembunyi).
3. Buka https://alamat-anda/ . Halaman masuk dasbor muncul; hubungkan ke Google Sheets seperti biasa (URL Apps Script).
4. Perbarui versi: unggah ulang index.html (dan sw.js bila ada perubahan) menimpa yang lama.
Catatan: data tetap di Google Sheets Anda; hosting hanya menyimpan halaman dasbor. Gunakan HTTPS.
"""
os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
if '--dir' in sys.argv:  # tulis juga sebagai folder (dipakai deploy otomatis lewat FTP)
    import shutil
    d = os.path.join(ROOT, 'dist', 'site')
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    for f in FILES:
        shutil.copy(os.path.join(ROOT, f), os.path.join(d, f))
    open(os.path.join(d, '.htaccess'), 'w').write(HTACCESS)
    for n, c in GENERATED.items():
        open(os.path.join(d, n), 'w', encoding='utf-8', newline='').write(c)
    print('folder:', d)
out = os.path.join(ROOT, 'dist', 'dasbor-hosting.zip')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in FILES:
        z.write(os.path.join(ROOT, f), f)
    z.writestr('.htaccess', HTACCESS)
    for n, c in GENERATED.items():
        z.writestr(n, c.encode('utf-8'))
    z.writestr('PANDUAN.txt', PANDUAN)
import shutil; os.makedirs(os.path.join(ROOT,'unduh'),exist_ok=True); shutil.copy(out, os.path.join(ROOT,'unduh','dasbor-hosting.zip'))
print('dibuat:', out, os.path.getsize(out) // 1024, 'KB')
