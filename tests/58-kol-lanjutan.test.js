const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#koldash'});
await pg.waitForTimeout(800);
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const v=()=>pg.evaluate(()=>document.getElementById('view').innerText);
const go=async h=>{await pg.evaluate(h=>{location.hash=h},h);await pg.waitForTimeout(500)};
const sub=async id=>{await pg.evaluate(id=>{document.getElementById(id).requestSubmit()},id);await pg.waitForTimeout(900)};
let d0=await v();chk('ringkasan: sasaran baru',/Perlu tindakan/.test(d0)&&/Peringkat performa KOL/.test(d0)&&/Tren 6 bulan/.test(d0)&&/Per platform/.test(d0));
await go('#koldata');
await pg.fill('#kdNama','Rina Beauty');await pg.fill('#kdFol','250000');await pg.fill('#kdEr','4.5');await pg.fill('#kdNiche','beauty');await pg.fill('#kdKota','Jakarta');
await pg.fill('#kdKa',new Date(Date.now()+10*864e5).toISOString().slice(0,10));await pg.selectOption('#kdRate','5');await pg.fill('#kdFee','2000000');await pg.fill('#kdKom','10');
await sub('kolDataForm');
await pg.fill('#kdNama','Dodi Kuliner');await pg.fill('#kdFol','8000');await pg.selectOption('#kdRate','3');await pg.fill('#kdKa','2020-01-01');await sub('kolDataForm');
let r=await pg.evaluate(()=>window.__T.S.data.koldata.map(x=>x.kode+'|'+x.nama+'|'+x.followers+'|'+x.rating));console.log(JSON.stringify(r));
chk('dua KOL tersimpan dengan profil',r.length===2&&/250000\|5/.test(r[0]));
const t1=await v();chk('tier Mid dan Nano tampil',/Mid/.test(t1)&&/Nano/.test(t1));chk('kontrak berakhir ditandai',/Berakhir/.test(t1)&&/hari lagi/.test(t1));
chk('tombol Ubah tersedia',/Ubah/.test(t1));
// kampanye
await go('#kolkamp');
await pg.selectOption('#kkKol','KOL-001');await pg.fill('#kkNama','Promo Gajian');await pg.fill('#kkFee','0');await pg.fill('#kkKom','0');
await sub('kolKampForm');
let k=await pg.evaluate(()=>window.__T.S.data.kolkamp.map(x=>({no:x.no,fee:x.fee,kom:x.komisi,st:x.status})));console.log(JSON.stringify(k));
chk('fee dan komisi otomatis dari data KOL',k.length===1&&k[0].fee===2000000&&k[0].kom===10);
await pg.selectOption('#kuNo',k[0].no);await pg.selectOption('#kuSt','Tayang');await pg.fill('#kuOm','30000000');await pg.fill('#kuPes','150');await pg.fill('#kuVw','100000');await pg.fill('#kuKl','5000');await pg.fill('#kuLk','4000');await pg.fill('#kuKm','300');await pg.fill('#kuSh','200');
await sub('kolKampUpd');
let u=await pg.evaluate(()=>{const x=window.__T.S.data.kolkamp[0];return{st:x.status,om:x.omzet,ps:x.pesanan,vw:x.views,ty:!!x.tayang}});console.log(JSON.stringify(u));
chk('status dan metrik tersimpan',u.st==='Tayang'&&u.om===30000000&&u.ps===150&&u.vw===100000&&u.ty);
const t2=await v();chk('CPA dan ER tampil',/CPA/.test(t2)&&/ER 4,5%/.test(t2));
// komisi otomatis di biaya
await go('#kolbiaya');
await pg.selectOption('#kbKol','KOL-001');await pg.selectOption('#kbKamp',k[0].no);await pg.selectOption('#kbJenis','Komisi Penjualan');await pg.waitForTimeout(300);
chk('jumlah komisi terhitung otomatis 3.000.000',(await pg.inputValue('#kbJml'))==='3000000');
await sub('kolBiayaForm');
const bb=await pg.evaluate(()=>{const x=window.__T.S.data.kolbiaya[0];return{no:x&&x.no,j:x&&x.jumlah}});chk('biaya komisi tersimpan',bb.j===3000000);
const pdf=await pg.evaluate(no=>{try{const s=window.__T.kolKuitansiPdf?window.__T.kolKuitansiPdf(no):null;return s?s.length:-1}catch(e){return 'ERR '+e.message}},bb.no);console.log('pdf',pdf);chk('PDF bukti pembayaran dibuat',typeof pdf==='number'&&pdf>500);
chk('tombol Bukti PDF ada',/Bukti PDF/.test(await v()));
// pengingat
await go('#koldash');const t3=await v();chk('pengingat kontrak KOL kedua (berakhir) muncul',/Dodi Kuliner sudah berakhir/.test(t3)&&/Rina Beauty berakhir/.test(t3));
chk('peringkat menampilkan Rina',/Rina Beauty/.test(t3)&&/Bintang|Baik/.test(t3));
// profil
await go('#kolprofil');const t4=await v();chk('profil KOL tampil lengkap',/Rina Beauty/.test(t4)&&/beauty/.test(t4)&&/Kampanye/.test(t4)&&/Riwayat biaya/.test(t4)&&/Unduh PDF/.test(t4));
await pg.selectOption('#kolSel','KOL-002');await pg.waitForTimeout(500);chk('ganti KOL di profil',/Dodi Kuliner/.test(await v()));
// laporan
const rp=await pg.evaluate(()=>{const T=window.__T;const out={};['kolprofilrpt','kolrankrpt'].forEach(k=>{const o=T.repOpts(k);o.to=new Date(2100,0,1);o.from=null;const rep=T.buildReport(k,T.S.data,o);out[k]=rep.sections.reduce((a,s)=>a+s.rows.length,0)+'|'+(rep.sections.some(s=>s.rows.some(r=>r.c.length!==s.head.length))?'BAD':'ok')+'|'+T.reportToCsv(rep,'PT',[]).length});return out});console.log(JSON.stringify(rp));
chk('laporan profil dan peringkat terbentuk',/\|ok\|/.test(rp.kolprofilrpt)&&/\|ok\|/.test(rp.kolrankrpt));
// ubah via editor
await go('#koldata');await pg.evaluate(()=>document.querySelector('[data-edit^="KolData|"]').click());await pg.waitForTimeout(500);chk('editor Ubah terbuka untuk KOL',/Followers/.test(await pg.evaluate(()=>document.body.innerText)));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
