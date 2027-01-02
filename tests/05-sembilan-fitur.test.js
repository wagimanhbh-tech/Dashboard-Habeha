const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:1300}});pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept('tidak tersedia'));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess()});
const go=async h=>{await pg.evaluate(h=>{location.hash='#'+h},h);await pg.waitForTimeout(450)};
const st=()=>pg.evaluate(()=>{const S=window.__T.S;return JSON.stringify({gs:S.data.gastok.slice(-1)[0],gm:S.data.gamutasi.slice(-1)[0],gq:S.data.gaminta.map(x=>x.no+':'+x.status),jur:S.data.jurnal.slice(-2).map(l=>l.akun+' '+l.debit+'/'+l.kredit),jt:S.msg&&Object.values(S.msg).filter(m=>m&&m.err).map(m=>m.t)})});
// 1. masuk with harga+jurnal
await go('gamasuk');await pg.selectOption('#gmBrg',{index:0});await pg.fill('#gmQty','10');await pg.fill('#gmHarga','50000');await pg.selectOption('#gmAkun',{index:1});await pg.click('#gmForm .btn.primary');await pg.waitForTimeout(500);console.log('masuk',await st());
// 2. keluar seragam twice -> jatah blocks
await go('gakeluar');await pg.selectOption('#gkBrg','SRG-001');await pg.fill('#gkQty','1');await pg.fill('#gkPen','Karyawan Baru');await pg.click('#gkForm .btn.primary');await pg.waitForTimeout(500);
await pg.fill('#gkQty','1');await pg.click('#gkForm .btn.primary');await pg.waitForTimeout(500);console.log('keluar2',await st());
// 3. permintaan approve
await go('gaminta');await pg.screenshot({path:SP+'gaminta.png'});await pg.click('[data-act=gq-ok]');await pg.waitForTimeout(500);console.log('minta',await st());
await go('gajatah');await pg.screenshot({path:SP+'gajatah.png'});
// 4. gagal antar list + bukti
await go('pklacak');await pg.screenshot({path:SP+'pk_bad.png'});
await pg.click('[data-act=pk-pick]');await pg.waitForTimeout(300);await pg.selectOption('#tSt','Transit');await pg.fill('#tBukti','https://contoh.com/foto.jpg');await pg.click('#pkTrackForm .btn.primary');await pg.waitForTimeout(500);
console.log('lacak',await pg.evaluate(()=>JSON.stringify(window.__T.S.data.lacak.slice(-1))));
await go('pkkurir');await pg.screenshot({path:SP+'pkkurir.png'});
console.log('rep',await pg.evaluate(()=>{const T=window.__T;return T.reportToCsv(T.buildReport('kurir',T.S.data,T.repOpts('kurir'))).split('\n').slice(3,6).join('|')}));
// 5. non cod file rekon
await pg.evaluate(()=>{const T=window.__T,S=T.S;const x=S.data.penjualan.find(p=>p.faktur===('INV-'+new Date().getFullYear()+'-0001'));S.data.penjualan.filter(p=>p.faktur===x.faktur).forEach(p=>{p.metode='Non COD';p.status='Belum Lunas'});const pi=S.data.piutang.find(p=>p.faktur===x.faktur)||(S.data.piutang.push({faktur:x.faktur,pelanggan:x.pelanggan,tglFaktur:x.tgl,jatuhTempo:x.tgl,jumlah:1000000,dibayar:0}),S.data.piutang.slice(-1)[0]);pi.dibayar=0;window.__nnF=x.faktur;window.__nnJ=pi.jumlah});
const [f,j]=await pg.evaluate(()=>[window.__nnF,window.__nnJ]);
require('fs').writeFileSync(SP+'fixtures/nn.csv','No Faktur,Jumlah Diterima,Biaya Admin,Tgl Cair\n'+f+','+(j-10000)+',10000,2026-12-09\n');
await go('rekonnon');await pg.setInputFiles('#nnFile',SP+'fixtures/nn.csv');await pg.waitForTimeout(600);await pg.screenshot({path:SP+'nnfile.png',fullPage:true});
await pg.click('#nnfForm .btn.primary');await pg.waitForTimeout(600);
console.log('nnf',await pg.evaluate(f=>JSON.stringify({pi:window.__T.S.data.piutang.find(p=>p.faktur===f),pj:window.__T.S.data.penjualan.find(p=>p.faktur===f).status,j:window.__T.S.data.jurnal.slice(-3).map(l=>l.akun+' '+l.debit+'/'+l.kredit)}),f));
// notifications
console.log('notif',await pg.evaluate(()=>{document.getElementById('btnNotif').click();return Array.from(document.querySelectorAll('#notifPanel li, #notifPanel a')).map(e=>e.textContent.trim().slice(0,70)).slice(0,12).join(' || ')}));
console.log('ERR',errs.join('|')||'none');await b.close()})();
