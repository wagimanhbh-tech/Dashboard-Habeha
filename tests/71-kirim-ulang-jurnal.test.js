const {chromium}=require('playwright');const SP=__dirname+'/';
(async()=>{const b=await chromium.launch();const errs=[];
const pg=await b.newPage({viewport:{width:1300,height:900}});pg.on('pageerror',e=>errs.push(e.message));
await pg.route('**/script.google.com/**',r=>r.abort());await pg.route('**/fonts.*/**',r=>r.abort());
await pg.goto('file://'+SP+'test.html');await pg.waitForTimeout(800);
await pg.evaluate(()=>{const T=window.__T,S=T.S;S.data=Object.assign({},S.data,T.genData(new Date(),31337));S.data.akun=T.defaultAkun();S.data.pengguna=[{nama:'Admin',userId:'admin',peran:'Admin',akses:'',mode:'Edit',aktif:'Ya',sandi:'demo'}];S.who={u:'admin'};S.period='semua';try{localStorage.setItem('dasbor.tour.admin','1')}catch(e){}T.afterAccess();location.hash='#kirimulang'});
let ok=true;const chk=(n,c)=>{console.log(c?'OK ':'GAGAL',n);if(!c)ok=false};
await pg.waitForTimeout(700);
const K=await pg.evaluate(()=>{const D=window.__T.S.data,s=D.stok[0];s.hpp=10000;s.stok+=50;D.mutasi.push({tgl:new Date(),no:'GR-7001',jenis:'Penerimaan',kode:s.kode,gudang:'Gudang Utama',qty:50,ket:'uji'});return{k:s.kode,st:s.stok}});
await pg.evaluate(()=>{location.hash='#fpdaftar'});await pg.waitForTimeout(300);await pg.evaluate(()=>{location.hash='#kirimulang'});await pg.waitForTimeout(700);
async function ajukan(cust,biaya,ong){
  await pg.fill('#kuSales','Heni');await pg.fill('#kuCust',cust);await pg.fill('#kuAlamat','Jl Mawar 1');await pg.selectOption('#kuKode',K.k);await pg.fill('#kuQty','3');await pg.selectOption('#kuBiaya',biaya);await pg.fill('#kuOngkir',ong);await pg.keyboard.press('Tab');
  await pg.evaluate(()=>document.getElementById('kuForm').requestSubmit());await pg.waitForTimeout(900);
  await pg.evaluate(()=>{const e=document.getElementById('kuAsk');if(e&&!e.hidden)document.querySelector('[data-ku-ask="tidak"]').click()});
}
async function proses(no){
  await pg.evaluate(n=>document.querySelector('[data-ku="setuju|'+n+'"]').click(),no);await pg.waitForTimeout(600);
  await pg.evaluate(n=>document.querySelector('[data-ku="kirim|'+n+'"]').click(),no);await pg.waitForTimeout(300);
  await pg.fill('#kkResi','RESI-1');await pg.fill('#kkOngkir','25000');
  await pg.evaluate(()=>document.querySelector('[data-ku-k="ok"]').click());await pg.waitForTimeout(1000);
}
const sel0=()=>pg.evaluate(()=>{const c=window.__T.integritas(window.__T.S.data,new Date()).find(x=>x.id==='persediaan');return(c.detail.match(/selisih ([^.]*)/)||['','nol'])[1]});
const d0=await sel0();
await ajukan('Cust A','Perusahaan','25000');await proses('KU-2026-0001');
const r=await pg.evaluate(()=>{const D=window.__T.S.data,x=D.kirimulang[0],jl=D.jurnal.filter(j=>j.no===x.jr);return{st:x.status,jr:x.jr,nomut:x.nomut,ong:x.ongkir,jl:jl.map(j=>j.akun+':'+j.debit+'/'+j.kredit),mut:D.mutasi.find(m=>m.no===x.nomut),kas:D.kas[D.kas.length-1],stok:D.stok[0].stok,akun:D.akun.map(a=>a.kode).filter(k=>k==='6710'||k==='6410')}});
console.log(JSON.stringify(r));
chk('status Dikirim ulang dan nomor jurnal terisi',r.st==='Dikirim ulang'&&/^JU-/.test(r.jr));
chk('jurnal HPP: 6710 debit 30.000 dan 1400 kredit 30.000',r.jl.includes('6710:30000/0')&&r.jl.includes('1400:0/30000'));
chk('jurnal ongkir: 6410 debit 25.000 dan kas/bank kredit 25.000',r.jl.includes('6410:25000/0')&&r.jl.some(l=>/^1[12]\d\d:0\/25000$/.test(l)));
chk('jurnal seimbang',r.jl.reduce((a,l)=>{const[p,q]=l.split(':')[1].split('/');return a+(+p)-(+q)},0)===0);
chk('mutasi Pengeluaran -3 tercatat',r.mut&&r.mut.jenis==='Pengeluaran'&&r.mut.qty===-3);
chk('stok berkurang 3',r.stok===K.st-3);
chk('kas keluar ongkir tercatat',r.kas&&r.kas.jenis==='Keluar'&&r.kas.jumlah===25000);
chk('akun baru 6710 dan 6410 ditambahkan',r.akun.length===2);
await pg.evaluate(()=>{const b=document.querySelector('[data-ku="del|KU-2026-0001"]');b&&b.click()});await pg.waitForTimeout(400);
chk('pengajuan yang sudah dijurnal tidak bisa dihapus',await pg.evaluate(()=>window.__T.S.data.kirimulang.length===1&&/sudah dijurnal/.test(document.getElementById('view').innerText)));
await ajukan('Cust B','Ekspedisi','');await proses('KU-2026-0002');
const r2=await pg.evaluate(()=>{const D=window.__T.S.data,x=D.kirimulang[1];return D.jurnal.filter(j=>j.no===x.jr).map(j=>j.akun)});
chk('ongkir ditanggung ekspedisi: hanya jurnal HPP',r2.length===2&&r2.includes('6710')&&r2.includes('1400'));
await ajukan('Cust C','Perusahaan','');
await pg.evaluate(()=>document.querySelector('[data-ku="setuju|KU-2026-0003"]').click());await pg.waitForTimeout(600);
await pg.evaluate(()=>document.querySelector('[data-ku="kirim|KU-2026-0003"]').click());await pg.waitForTimeout(300);
await pg.fill('#kkGud','Gudang Kosong');await pg.evaluate(()=>document.querySelector('[data-ku-k="ok"]').click());await pg.waitForTimeout(500);
chk('stok gudang tidak cukup ditolak dengan pesan',/hanya 0/.test(await pg.evaluate(()=>document.getElementById('kuKMsg').textContent))&&await pg.evaluate(()=>window.__T.S.data.kirimulang[2].status==='Disetujui'));
chk('rekonsiliasi Persediaan (Stok vs akun 1400) selisihnya tidak berubah oleh kirim ulang',(await sel0())===d0);
chk('rekonsiliasi kirim ulang lulus',await pg.evaluate(()=>{const c=window.__T.integritas(window.__T.S.data,new Date()).find(x=>x.id==='kirimulang');return !!c&&c.ok}));
console.log(ok?'SEMUA OK':'ADA GAGAL');console.log('ERR',errs.join('|')||'none');await b.close()})();
