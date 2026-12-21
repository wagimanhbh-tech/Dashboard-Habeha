const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#kolbiayarpt'});
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
const r=await pg.evaluate(()=>{const T=window.__T,S=T.S,D=S.data,d=s=>new Date(s+'T00:00:00');
 D.pemasok=[{kode:'A-1',nama:'PT AAA',termin:30},{kode:'A-2',nama:'PT BBB',termin:30}];
 D.pembelian=[{tgl:d('2026-11-10'),faktur:'F1',pemasok:'PT AAA',ket:'x',dpp:1000000,ppn:110000,jatuhTempo:d('2026-12-10'),dibayar:400000},
  {tgl:d('2026-12-05'),faktur:'F2',pemasok:'PT AAA',ket:'x',dpp:500000,ppn:55000,jatuhTempo:d('2027-01-05'),dibayar:0},
  {tgl:d('2026-12-07'),faktur:'F3',pemasok:'PT BBB',ket:'x',dpp:2000000,ppn:220000,jatuhTempo:d('2027-01-07'),dibayar:2220000},
  {tgl:d('2026-12-01'),faktur:'SA-1',pemasok:'PT BBB',ket:'Saldo awal hutang',dpp:300000,ppn:0,jatuhTempo:d('2027-01-01'),dibayar:0}];
 D.returbeli=[{no:'NK-1',tgl:d('2026-12-10'),faktur:'F2',pemasok:'PT AAA',kode:'X',gudang:'G',qty:1,harga:100000,ppn:11000,ket:''}];
 D.pembelian[1].dibayar=111000; /* retur mengurangi hutang via dibayar */
 D.jurnal=[{tgl:d('2026-12-02'),no:'J1',ket:'Pembayaran F1 - PT AAA',akun:'2100',debit:400000,kredit:0}];
 const mk=(f,t)=>{const o=T.repOpts('hutangmutasi');o.from=f?d(f):null;o.to=d(t);const rep=T.buildReport('hutangmutasi',D,o);return rep.sections[0].rows.map(x=>x.c)};
 return{all:mk(null,'2027-01-01'),des:mk('2026-12-01','2027-01-01'),sisa:D.pembelian.reduce((s,b)=>s+Math.max(0,b.dpp+b.ppn-b.dibayar),0)}});
console.log(JSON.stringify(r));
const tot=r.all[r.all.length-1],n=s=>+String(s).replace(/\./g,'').replace('-','0');
chk('judul kolom dan dua pemasok + total',r.all.length===3&&tot[1]==='Total');
chk('saldo akhir total = sisa hutang',n(tot[8])===r.sisa);
chk('retur tercatat',n(r.all[0][5])===100000);
const des=r.des[r.des.length-1];
chk('periode Desember: saldo awal = faktur November dikurangi bayar? (1.110.000-0 sebelum bayar 02-12)',n(des[2])===1110000+300000);
chk('periode Desember: saldo akhir sama',n(des[8])===r.sisa);
const kp=await pg.evaluate(()=>{const T=window.__T,o=T.repOpts('hutangmutasi');o.to=new Date(2027,0,1);return JSON.stringify(T.buildReport('hutangmutasi',T.S.data,o).kpis)});console.log(kp);chk('KPI berformat [nilai, LABEL]',/^\[\["[\d.\-]+","SALDO AWAL HUTANG"\]/.test(kp));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
