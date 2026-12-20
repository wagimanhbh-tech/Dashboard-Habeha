const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#kalroi'});
await pg.waitForTimeout(800);
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const v=()=>pg.evaluate(()=>document.getElementById('view').innerText);
chk('tab Kalkulator ROI tampil',/ROI investasi/.test(await v())&&/Analisis ROI dari data usaha/.test(await v()));
// default invest: modal 50jt laba 18jt/thn 5 thn sisa 5jt => untung 45jt => ROI 90%
chk('ROI total 90%',/90%/.test(await pg.evaluate(()=>document.getElementById('kcOut').innerText)));
chk('ada NPV dan IRR',/NPV/.test(await pg.evaluate(()=>document.getElementById('kcOut').innerText))&&/IRR/.test(await pg.evaluate(()=>document.getElementById('kcOut').innerText)));
await pg.selectOption('#kcPilih','roiiklan');await pg.waitForTimeout(400);
let o=await pg.evaluate(()=>document.getElementById('kcOut').innerText);
chk('ROI iklan: ROAS 6.00x',/6\.00x/.test(o));chk('ROAS impas muncul',/impas/i.test(o));
await pg.fill('#kc_roiiklan_omzet','10000000');await pg.waitForTimeout(200);
o=await pg.evaluate(()=>document.getElementById('kcOut').innerText);chk('iklan rugi terdeteksi',/Rugi/.test(o));
await pg.selectOption('#kcPilih','roikol');await pg.waitForTimeout(400);
o=await pg.evaluate(()=>document.getElementById('kcOut').innerText);chk('ROI KOL tampil',/Omzet impas/.test(o)&&/Total biaya KOL/.test(o));
await pg.selectOption('#kcPilih','roigmroi');await pg.waitForTimeout(400);
o=await pg.evaluate(()=>document.getElementById('kcOut').innerText);chk('GMROI tampil',/GMROI/.test(o)&&/Perputaran/.test(o));
// analisis dari data
await pg.evaluate(()=>{const S=window.__T.S,D=S.data,d=new Date();S.period='semua';D.iklan=[{tgl:d,no:'I1',brand:'A',platform:'Shopee',spend:1000000,omz:9000000,ket:''},{tgl:d,no:'I2',brand:'A',platform:'TikTok',spend:5000000,omz:6000000,ket:''}];
 D.koldata=[{kode:'KOL-001',nama:'Rina',tipe:'KOL',tarifFee:0,komisi:0,status:'Aktif'}];D.kolkamp=[{no:'K1',tgl:d,kode:'KOL-001',nama:'Rina',kampanye:'x',fee:500000,komisi:5,sampel:0,omzet:10000000,status:'Selesai'}];location.hash='#kalusaha'});
await pg.waitForTimeout(300);await pg.evaluate(()=>{location.hash='#kalroi'});await pg.waitForTimeout(600);
const vv=await v();chk('analisis memuat Shopee dan TikTok dan KOL',/Shopee/.test(vv)&&/TikTok/.test(vv)&&/Rina/.test(vv));
chk('TikTok ditandai rugi',/Rugi/.test(vv));chk('narasi paling menguntungkan',/Paling menguntungkan/.test(vv));
// banner versi baru
await pg.evaluate(()=>window.__upd.show('abcdef12'));
chk('banner versi baru tampil',await pg.evaluate(()=>!!document.getElementById('updBar')&&/Versi baru/.test(document.getElementById('updBar').innerText)));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
