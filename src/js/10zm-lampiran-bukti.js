/* ===== Lampiran foto bukti (maksimal 2 foto per pengajuan), disimpan di sel sheet sebagai gambar JPEG kecil ===== */
function lbFromFile(file){
  return new Promise(function(res,rej){
    var url=URL.createObjectURL(file),im=new Image();
    im.onload=function(){
      try{
        var best=null,sizes=[1000,820,680,560,440,340,260];
        for(var i=0;i<sizes.length&&!best;i++){
          var sc=Math.min(1,sizes[i]/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*sc)),h=Math.max(1,Math.round(im.height*sc)),c=document.createElement('canvas');
          c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
          for(var q=.8;q>=.4;q-=.1){var u=c.toDataURL('image/jpeg',q);if(u.length<=46000){best=u;break}}
        }
        URL.revokeObjectURL(url);best?res(best):rej(new Error('Foto terlalu rumit untuk diperkecil. Coba foto lain.'));
      }catch(e){rej(e)}
    };
    im.onerror=function(){URL.revokeObjectURL(url);rej(new Error('File foto tidak bisa dibaca. Pakai file JPG atau PNG.'))};
    im.src=url;
  });
}
function lbInputs(p){
  return'<label for="'+p+'F1" class="wide">Foto bukti 1 (opsional)<input id="'+p+'F1" type="file" accept="image/*"></label><label for="'+p+'F2" class="wide">Foto bukti 2 (opsional)<input id="'+p+'F2" type="file" accept="image/*"></label>';
}
async function lbRead(id){
  var el=document.getElementById(id),f=el&&el.files&&el.files[0];if(!f)return'';
  if(!/^image\//.test(f.type))throw new Error('Lampiran harus berupa foto (JPG atau PNG).');
  return await lbFromFile(f);
}
function lbCount(o){return(o.bukti1?1:0)+(o.bukti2?1:0)}
function lbCell(sheet,o){
  var n=lbCount(o);
  return n?'<button type="button" class="btn sm" data-lb="'+sheet+'|'+esc(o.no)+'">Lihat bukti ('+n+')</button>':'<span class="dim">-</span>';
}
function lbShow(z){
  var a=z.split('|'),sheet=a[0],no=a.slice(1).join('|'),o=(S.data[keyOf(sheet)]||[]).find(function(x){return x.no===no});if(!o)return;
  var imgs=[o.bukti1,o.bukti2].filter(function(u){return/^data:image\//.test(String(u||''))});if(!imgs.length)return;
  var el=document.getElementById('lbDlg');if(!el){el=document.createElement('div');el.id='lbDlg';el.className='modal';document.body.appendChild(el)}
  el.hidden=false;
  el.innerHTML='<div class="modal-back" data-lb-close="1"></div><section class="modal-card wide" role="dialog" aria-modal="true" aria-label="Foto bukti '+esc(no)+'"><div class="cardhead"><h2 style="margin:0">Foto bukti <span class="mono">'+esc(no)+'</span></h2><button type="button" class="btn sm" data-lb-close="1" aria-label="Tutup">&times;</button></div><div class="lb-imgs">'+imgs.map(function(u,i){return'<figure><img alt="Foto bukti '+(i+1)+'" src="'+esc(u)+'"><figcaption>Bukti '+(i+1)+'</figcaption></figure>'}).join('')+'</div></section>';
  var c=el.querySelector('[data-lb-close]');if(c)c.focus();
}
function lbClose(){var el=document.getElementById('lbDlg');if(el){el.hidden=true;el.innerHTML=''}}
document.addEventListener('click',function(e){
  var t=e.target;if(!t.closest)return;
  var b=t.closest('[data-lb]');if(b){lbShow(b.getAttribute('data-lb'));return}
  if(t.closest('[data-lb-close]'))lbClose();
});
document.addEventListener('keydown',function(e){var el=document.getElementById('lbDlg');if(e.key==='Escape'&&el&&!el.hidden)lbClose()});
