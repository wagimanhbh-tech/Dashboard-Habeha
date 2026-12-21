const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#koldash'});
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const v=()=>pg.evaluate(()=>document.getElementById('view').innerText);
const go=async h=>{await pg.evaluate(h=>{location.hash=h},h);await pg.waitForTimeout(500)};
const csv=(name,t)=>({name,mimeType:'text/csv',buffer:Buffer.from(t)});
await pg.evaluate(()=>{const S=window.__T.S;S.data.koldata=[{kode:'KOL-001',nama:'Rina Beauty',tipe:'Affiliate',platform:'TikTok',akun:'@rinabeauty',komisi:8,status:'Aktif',ref:''}];S.data.kolkamp=[]});
await go('#kolimport');
chk('halaman import tampil',/Import laporan platform/.test(await v()));
const f1=csv('order.csv','Order ID,Creator Username,Order Date,Order Status,GMV,Estimated Commission\n'+
'A1,rinabeauty,2026-12-05,Completed,1000000,100000\nA1,rinabeauty,2026-12-05,Completed,1000000,100000\nA2,rinabeauty,2026-12-06,Completed,500000,50000\nA3,rinabeauty,2026-12-07,Cancelled,900000,90000\nA4,rinabeauty,2026-11-20,Completed,700000,70000\nB1,@budi.jaya,2026-12-08,Completed,200000,20000\n');
await pg.setInputFiles('#kiFile',[f1]);await pg.waitForTimeout(600);
await pg.fill('#kiDari','2026-12-01');await pg.fill('#kiSampai','2026-12-31');await pg.fill('#kiNama','Affiliate TikTok Des');await pg.press('#kiNama','Tab');await pg.waitForTimeout(300);
let t=await v();console.log(t.slice(0,900));
chk('pratinjau: 2 kreator',/Pratinjau \(2 kreator\)/.test(t));chk('KOL terdaftar cocok',/KOL-001/.test(t)&&/belum ada di Data KOL/.test(t));
chk('total GMV 1.700.000 (duplikat, batal, luar periode dilewati)',/Total GMV\s*Rp\s?1\.700\.000/.test(t.replace(/\n/g,' ')));
await pg.evaluate(()=>document.querySelector('[data-ki-act="save"]').click());await pg.waitForTimeout(900);
let d=await pg.evaluate(()=>{const D=window.__T.S.data;return{kol:D.koldata.map(x=>x.kode+'|'+x.nama+'|'+x.tipe),k:D.kolkamp.map(x=>x.kode+'|'+x.kampanye+'|'+x.omzet+'|'+x.pesanan+'|'+x.komisi+'|'+x.status)}});console.log(JSON.stringify(d));
chk('KOL baru dibuat',d.kol.length===2&&/KOL-002\|@budi.jaya\|Affiliate/.test(d.kol[1]));
chk('dua kampanye tercatat',d.k.length===2&&d.k[0]==='KOL-001|Affiliate TikTok Des|1500000|2|10|Selesai');
// impor ulang: tidak menggandakan
await go('#kolimport');await pg.setInputFiles('#kiFile',[f1]);await pg.waitForTimeout(600);
await pg.fill('#kiDari','2026-12-01');await pg.fill('#kiSampai','2026-12-31');await pg.fill('#kiNama','Affiliate TikTok Des');await pg.press('#kiNama','Tab');await pg.waitForTimeout(300);
await pg.evaluate(()=>document.querySelector('[data-ki-act="save"]').click());await pg.waitForTimeout(900);
d=await pg.evaluate(()=>window.__T.S.data.kolkamp.map(x=>x.kode+'|'+x.omzet));chk('impor ulang tidak menggandakan kampanye',d.length===2&&d[0]==='KOL-001|1500000');
// laporan konten tanpa kolom kreator
await go('#kolimport');
const f2=csv('konten.csv','Total views,Likes,Comments,Shares,Clicks,Orders,GMV\n1000,50,5,3,40,4,300000\n');
await pg.setInputFiles('#kiFile',[f2]);await pg.waitForTimeout(600);
chk('tanpa kolom kreator diberi peringatan',/tidak punya kolom nama kreator/.test(await v()));
await pg.selectOption('#kiKol','KOL-001');await pg.fill('#kiNama','Konten Des');await pg.press('#kiNama','Tab');await pg.waitForTimeout(300);
await pg.evaluate(()=>document.querySelector('[data-ki-act="save"]').click());await pg.waitForTimeout(900);
d=await pg.evaluate(()=>window.__T.S.data.kolkamp.filter(x=>x.kampanye==='Konten Des').map(x=>x.kode+'|'+x.views+'|'+x.klik+'|'+x.pesanan+'|'+x.omzet));
chk('metrik konten masuk ke KOL terpilih',d.length===1&&d[0]==='KOL-001|1000|40|4|300000');
// format Shopee Indonesia agregat
await go('#kolimport');
const f3=csv('shopee.csv','Laporan Affiliate\n\nNama Affiliate,Penjualan,Komisi,Jumlah Pesanan,Klik\nrinabeauty,2000000,160000,10,500\nTotal,2000000,160000,10,500\n');
await pg.setInputFiles('#kiFile',[f3]);await pg.waitForTimeout(600);
t=await v();chk('header di baris ke-3 dan baris Total diabaikan',/Pratinjau \(1 kreator\)/.test(t));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
