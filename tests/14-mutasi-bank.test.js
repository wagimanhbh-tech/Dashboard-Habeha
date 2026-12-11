const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';T.afterAccess()});
const info=await pg.evaluate(()=>{const D=window.__T.S.data;const p=D.piutang.filter(x=>x.jumlah-x.dibayar>1000)[0];const h=D.pembelian.filter(x=>x.dpp+x.ppn-x.dibayar>1000)[0];const d=new Date();const f=d=>String(d.getDate()).padStart(2,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+d.getFullYear();
 return{pf:p.faktur,ps:Math.round(p.jumlah-p.dibayar),pp:p.dibayar,pn:p.pelanggan,hf:h.faktur,hs:Math.round(h.dpp+h.ppn-h.dibayar),hn:h.pemasok,hd:h.dibayar,tgl:f(d)}});
const csv=['Tanggal;Keterangan;Debit;Kredit',
 `${info.tgl};TRF MASUK ${info.pf} A/N ${info.pn};0;${info.ps}`,
 `${info.tgl};BYR ${info.hf} KE ${info.hn};${info.hs};0`,
 `${info.tgl};BIAYA ADM BULANAN;7500;0`].join('\n');
await pg.evaluate(()=>{location.hash='#rekonbank'});await pg.waitForTimeout(500);
await pg.setInputFiles('#rbFile',{name:'mutasi.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});await pg.waitForTimeout(700);
console.log('kartu saran',await pg.locator('text=Saran pencocokan otomatis').count(),'baris',await pg.locator('input[data-act=rb-sg-ck]').count(),'tercentang',await pg.locator('input[data-act=rb-sg-ck]:checked').count());
const bal0=await pg.evaluate(()=>window.__T.S.data.jurnal.reduce((a,j)=>a+j.debit-j.kredit,0));
await pg.click('[data-act=rb-sg-post]');await pg.waitForTimeout(700);
const r=await pg.evaluate((i)=>{const D=window.__T.S.data;const p=D.piutang.find(x=>x.faktur===i.pf),h=D.pembelian.find(x=>x.faktur===i.hf);return{pi:p.dibayar-i.pp,hu:h.dibayar-i.hd,bal:Math.round(D.jurnal.reduce((a,j)=>a+j.debit-j.kredit,0))}},info);
console.log('piutang bertambah',r.pi===info.ps,'hutang bertambah',r.hu===info.hs,'seimbang',r.bal===0);
console.log('setelah posting kartu saran',await pg.locator('text=Saran pencocokan otomatis').count());
console.log('ERR',errs.join('|')||'none');await b.close()})();
