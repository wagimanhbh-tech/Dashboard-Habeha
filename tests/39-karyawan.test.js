const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1400,height:1000}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#karyawan'});
await pg.waitForTimeout(800);
const txt=()=>pg.evaluate(()=>document.getElementById('view').innerText);
console.log('baris aktif',await pg.locator('tr[data-act="kry-open"]').count());
await pg.locator('tr[data-act="kry-open"]').first().click();await pg.waitForTimeout(400);
console.log('tab form',await pg.locator('.kytab').allInnerTexts());
let t=await txt();console.log('detail',/Inventaris kantor yang dibawa/.test(t),/Seragam dan ATK yang diterima/.test(t),/Riwayat serah terima/.test(t));
await pg.click('.kytab[data-k="rek"]');console.log('tab rekening terbuka',await pg.locator('.kypane[data-pane="rek"]').isVisible());
const who=await pg.evaluate(()=>document.getElementById('kyNama').value);console.log('nama',who);
// serah terima
const n0=await pg.evaluate(w=>window.__T.S.data.aset.filter(a=>(a.pic||'')===w).length,who);
const free=await pg.evaluate(w=>{const a=window.__T.S.data.aset.find(a=>a.status!=='Dilepas'&&(a.pic||'')!==w);return a&&a.kode},who);
await pg.selectOption('#kyStAset',free);await pg.click('[data-act="kry-serah"]');await pg.waitForTimeout(500);
console.log('inventaris bertambah',await pg.evaluate(w=>window.__T.S.data.aset.filter(a=>(a.pic||'')===w).length,who)===n0+1,'| riwayat',await pg.evaluate(()=>window.__T.S.data.serahterima.length));
// kembalikan
await pg.locator('[data-act="kry-ret"]').first().click();await pg.waitForTimeout(400);
console.log('setelah kembali',await pg.evaluate(w=>window.__T.S.data.aset.filter(a=>(a.pic||'')===w).length,who));
// karyawan baru
await pg.click('[data-act="kry-new"]');await pg.waitForTimeout(300);
await pg.fill('#kyNama','Tono Baru');await pg.fill('#kyJab','Staf Gudang');await pg.fill('#kyDept','Warehouse');
await pg.click('.kytab[data-k="pjk"]');await pg.selectOption('#kyPtkp','K/2');
await pg.evaluate(()=>document.getElementById('kryForm').requestSubmit());await pg.waitForTimeout(500);
console.log('karyawan baru',await pg.evaluate(()=>{const k=window.__T.S.data.karyawan.find(x=>x.nama==='Tono Baru');return k&&k.nik+'|'+k.ptkp+'|'+k.dept}));
// duplikat
await pg.click('[data-act="kry-new"]');await pg.waitForTimeout(300);await pg.fill('#kyNama','tono baru');await pg.evaluate(()=>document.getElementById('kryForm').requestSubmit());await pg.waitForTimeout(300);
console.log('duplikat ditolak',await pg.evaluate(()=>document.querySelector('[data-for=kryForm]').textContent.slice(0,40)));
// nonaktif saat memegang aset
const holder=await pg.evaluate(()=>{const a=window.__T.S.data.aset.find(a=>a.pic);return a&&a.pic});
await pg.evaluate(w=>{location.hash='#karyawan'},holder);
await pg.evaluate(w=>{const k=window.__T.S.data.karyawan.find(x=>x.nama===w);window.__T.S.kry.id=k.nik;window.__T.renderAll()},holder);await pg.waitForTimeout(300);
await pg.selectOption('#kySt','Nonaktif');await pg.evaluate(()=>document.getElementById('kryForm').requestSubmit());await pg.waitForTimeout(300);
console.log('nonaktif diblokir',await pg.evaluate(()=>document.querySelector('[data-for=kryForm]').textContent.slice(0,45)));
// GA form terhubung
await pg.evaluate(()=>location.hash='#gakeluar');await pg.waitForTimeout(500);
console.log('GA penerima terhubung',await pg.evaluate(()=>(document.getElementById('gkPen')||{}).getAttribute&&document.getElementById('gkPen').getAttribute('list')));
// laporan
const rp=await pg.evaluate(()=>{const T=window.__T;const a=T.buildReport('karyawan',T.S.data,T.repOpts('karyawan'));const b=T.buildReport('kryinv',T.S.data,T.repOpts('kryinv'));return a.sections.length+'|'+b.sections.length+'|'+b.sections[0].rows.length});
console.log('laporan',rp);
await pg.evaluate(()=>location.hash='#karyawan');await pg.waitForTimeout(400);await pg.screenshot({path:SP+'karyawan.png'});
console.log('ERR',errs.join('|')||'none');await b.close()})();
