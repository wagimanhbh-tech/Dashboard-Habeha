/* ---------- Klik baris data untuk membuka rincian: ubah dan cetak tanpa tombol Ubah atau Form ---------- */
var RB_SEL='button[data-edit],button[data-print],button[data-apform],button[data-act="toko-edit"]';
function rowClickify(){
  var v=$('view');if(!v)return;
  Array.prototype.forEach.call(v.querySelectorAll('table'),function(tb){
    var hid={};
    Array.prototype.forEach.call(tb.querySelectorAll('tbody tr'),function(tr){
      var bs=tr.querySelectorAll(RB_SEL);if(!bs.length)return;
      Array.prototype.forEach.call(bs,function(b){b.classList.add('rowhid');b.tabIndex=-1;b.setAttribute('aria-hidden','true')});
      tr.classList.add('clk');tr.title='Klik untuk membuka rincian, mengubah, dan mencetak';tr.tabIndex=0;
      Array.prototype.forEach.call(tr.cells,function(td,i){
        var vis=false;Array.prototype.forEach.call(td.childNodes,function(n){
          if(n.nodeType===3){if(n.textContent.trim())vis=true}else if(n.nodeType===1&&!n.classList.contains('rowhid'))vis=true});
        if(!vis&&td.querySelector('.rowhid')){td.classList.add('rowact');hid[i]=(hid[i]||0)+1}else hid[i]=hid[i]||0;
      });
    });
    var nrows=tb.querySelectorAll('tbody tr.clk').length;
    Object.keys(hid).forEach(function(i){
      var cells=tb.querySelectorAll('tbody tr.clk');var all=true;
      Array.prototype.forEach.call(cells,function(tr){var td=tr.cells[i];if(td&&!td.classList.contains('rowact'))all=false});
      if(all&&nrows&&tb.tHead&&tb.tHead.rows[0]&&tb.tHead.rows[0].cells[i])tb.tHead.rows[0].cells[i].classList.add('rowact');
      else Array.prototype.forEach.call(cells,function(tr){var td=tr.cells[i];if(td)td.classList.remove('rowact')});
    });
    /* kolom tombol yang disembunyikan juga disembunyikan di baris lanjutan (mis. baris kredit jurnal) */
    if(tb.tHead&&tb.tHead.rows[0])Array.prototype.forEach.call(tb.tHead.rows[0].cells,function(th,i){
      if(th.classList.contains('rowact'))Array.prototype.forEach.call(tb.tBodies[0]?tb.tBodies[0].rows:[],function(tr){if(tr.cells[i]&&tr.cells.length===tb.tHead.rows[0].cells.length&&!tr.querySelector('td[colspan]'))tr.cells[i].classList.add('rowact')})});
  });
}
function rowClickGo(tr){
  var b=tr.querySelector('button.rowhid[data-edit]')||tr.querySelector('button.rowhid[data-act="toko-edit"]')||tr.querySelector('button.rowhid[data-apform]')||tr.querySelector('button.rowhid[data-print]');
  if(b)b.click();
}
$('view').addEventListener('click',function(e){
  var tr=e.target.closest&&e.target.closest('tr.clk');if(!tr)return;
  if(e.target.closest('a,button,input,select,textarea,label,summary'))return;
  var sel=window.getSelection&&window.getSelection();if(sel&&String(sel).length>0)return;
  rowClickGo(tr);
});
$('view').addEventListener('keydown',function(e){
  if(e.key!=='Enter'&&e.key!==' ')return;var tr=e.target.classList&&e.target.classList.contains('clk')?e.target:null;if(!tr)return;e.preventDefault();rowClickGo(tr);
});
