#!/usr/bin/env python3
"""Merakit index.html dari src/. Jalankan: python3 tools/build.py
index.html tetap satu berkas utuh agar GitHub Pages dan tampilan terbenam bisa memakainya langsung.
Edit di src/ (style.css dan js/*.js), lalu jalankan skrip ini dan commit index.html bersama src/.
Berkas js/ digabung berurutan nama (NN-...) ke dalam satu IIFE; jangan menambah tanda penutup di tengah."""
import glob, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p):
    with open(os.path.join(R, p), encoding='utf-8', newline='') as f: return f.read()
tpl = rd('src/index.template.html')
js = ''.join(rd(p) for p in sorted(os.path.relpath(x, R) for x in glob.glob(os.path.join(R, 'src/js/*.js'))))
out = tpl.replace('/*@@CSS@@*/', rd('src/style.css')).replace('/*@@JS@@*/', js)
dst = os.path.join(R, 'index.html')
if '--check' in sys.argv:
    cur = rd('index.html')
    if cur != out:
        sys.exit('index.html tidak sesuai dengan src/. Jalankan: python3 tools/build.py')
    print('index.html sesuai dengan src/'); sys.exit(0)
with open(dst, 'w', encoding='utf-8', newline='') as f: f.write(out)
print('index.html dibangun:', len(out), 'karakter')
