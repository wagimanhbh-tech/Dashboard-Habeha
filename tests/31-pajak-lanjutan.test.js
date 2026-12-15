const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();
 S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}
 const y=new Date().getFullYear();S.data.pajak=[{tgl:new Date(y,0,5),jenis:'PPh 23',masaB:12,masaT:y-1,dasar:1e6,tarif:2,jumlah:20000,status:'Belum Disetor',ket:'x'},{tgl:new Date(y,1,20),jenis:'PPh 25',masaB:1,masaT:y,dasar:0,tarif:0,jumlah:500000,status:'Sudah Disetor',ket:''}];
 S.data.pembelian=[{tgl:new Date(y,0,10),faktur:'B1',pemasok:'PT A',ket:'Jasa konsultan',dpp:1e6,ppn:110000,jatuhTempo:null,dibayar:0,fp:''},{tgl:new Date(y,1,10),faktur:'B2',pemasok:'PT B',ket:'Barang',dpp:2e6,ppn:220000,jatuhTempo:null,dibayar:0,fp:'0100024001234567'},{tgl:new Date(y,2,10),faktur:'B3',pemasok:'PT C',ket:'Barang',dpp:2e6,ppn:220000,jatuhTempo:null,dibayar:0,fp:'0100024001234567'}];
 T.afterAccess();location.hash='#taxplan'});await pg.waitForTimeout(800);
console.log('plan teks',await pg.evaluate(()=>/Perbandingan skema PPh Badan/.test(document.getElementById('view').innerText)&&/Peluang dan hal/.test(document.getElementById('view').innerText)));
console.log('KPI',await pg.evaluate(()=>[].map.call(document.querySelectorAll('.kpi'),k=>k.innerText.replace(/\n/g,' ')).join(' | ')));
await pg.fill('#txpExtra','50000000');await pg.fill('#txpAset','100000000');await pg.click('#txpForm button[type=submit],#txpForm .btn.primary');await pg.waitForTimeout(700);
console.log('tersimpan',await pg.evaluate(()=>{const y=new Date().getFullYear();try{return JSON.parse(window.__T.S.data&&document.getElementById('txpExtra').value?'{"e":"'+document.getElementById('txpExtra').value+'"}':'{}').e}catch(e){return 'err'}}));
console.log('KPI2',await pg.evaluate(()=>[].map.call(document.querySelectorAll('.kpi'),k=>k.innerText.replace(/\n/g,' ')).slice(2).join(' / ')));console.log('tips',await pg.evaluate(()=>document.querySelectorAll('.tips li').length));
await pg.evaluate(()=>location.hash='#taxcomp');await pg.waitForTimeout(600);
console.log('kepatuhan',await pg.evaluate(()=>{const t=document.getElementById('view').innerText;return[/Skor kepatuhan/.test(t),/tanpa nomor faktur pajak/.test(t),/ganda/.test(t),/belum disetor lewat jatuh tempo/.test(t)].join()}));
await pg.evaluate(()=>location.hash='#taxmasa');await pg.waitForTimeout(600);
console.log('masa',await pg.evaluate(()=>/Rekap SPT Masa PPh/.test(document.getElementById('view').innerText)));
await pg.click('[data-act=tm-yr]:nth-child(2)');await pg.waitForTimeout(300);
await pg.fill('#txbBunga','1.5');await pg.click('#txbForm button[type=submit],#txbForm .btn.primary');await pg.waitForTimeout(500);
for(const k of ['taxplan','taxkepatuhan','taxmasa']){console.log('laporan',k,await pg.evaluate(k=>{const T=window.__T;const r=T.buildReport(k,T.S.data,T.repOpts(k));return r.sections.length+'|'+T.reportToCsv(r).length},k))}
console.log('ERR',errs.join('|')||'none');await b.close()})();
