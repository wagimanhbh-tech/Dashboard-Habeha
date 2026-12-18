#!/usr/bin/env python3
"""Membuat dist/dasbor-hosting.zip: berkas statis siap unggah ke hosting PHP/Apache biasa
(InfinityFree, Hostinger, cPanel, dll). Jalankan setelah `python3 tools/build.py`."""
import os, sys, zipfile, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if subprocess.call([sys.executable, os.path.join(ROOT, 'tools', 'build.py'), '--check'], cwd=ROOT) != 0:
    sys.exit('index.html belum sinkron dengan src/. Jalankan python3 tools/build.py dulu.')
FILES = ['index.html', 'sw.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']
HTACCESS = """# Dasbor Usaha: pengaturan Apache untuk hosting biasa
<IfModule mod_rewrite.c>
RewriteEngine On
# Paksa HTTPS (wajib agar PWA dan service worker jalan)
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>
DirectoryIndex index.html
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
1. Buka File Manager hosting (atau FTP), masuk ke folder htdocs (InfinityFree) atau public_html (Hostinger/cPanel).
2. Unggah SEMUA isi zip ini (index.html, sw.js, manifest.webmanifest, ikon, dan .htaccess) langsung ke folder itu.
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
    print('folder:', d)
out = os.path.join(ROOT, 'dist', 'dasbor-hosting.zip')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in FILES:
        z.write(os.path.join(ROOT, f), f)
    z.writestr('.htaccess', HTACCESS)
    z.writestr('PANDUAN.txt', PANDUAN)
import shutil; os.makedirs(os.path.join(ROOT,'unduh'),exist_ok=True); shutil.copy(out, os.path.join(ROOT,'unduh','dasbor-hosting.zip'))
print('dibuat:', out, os.path.getsize(out) // 1024, 'KB')
