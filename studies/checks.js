// File structure and actual page decoding are distinct. The latter requires a user action.
async function indexedRecord(row,valid){
  const record=await inspect(row.file,valid,true);
  verify(valid() && !record.issues.size && record.pages===row.pages && record.planes.length===record.pages,
    'Sayfa dizini görüntülemeye uygun değil. Bu tek başına bozulma göstergesi değildir.');
  record.planes.forEach(p=>validatePlane(p,record));
  return record;
}

async function checkRecord(record,valid,progress){
  const failed=[],zeros=[],total=record.pages;
  for(let i=0;i<total;i++){
    if(!valid())return;
    const id='Z'+(Math.floor(i/3)+1)+' C'+(i%3+1);
    progress(i+1);
    try{
      const bytes=await readPlane(record,i,valid);
      if(!valid())return;
      let j=0;
      while(j<bytes.length && bytes[j]===0)j++;
      if(j===bytes.length)zeros.push(id);
    }catch{if(!valid())return;failed.push(id);}
    if(i%4===3)await new Promise(resolve=>setTimeout(resolve,0));
  }
  return {total,failed,zeros};
}
const locations=list=>list.length?' ('+list.slice(0,5).join(', ')+(list.length>5?'…':'')+')':'';
function describeCheck({total,failed,zeros}){
  return (total-failed.length)+' / '+total+' sayfa okundu.'+
    (failed.length?' Okunamayan '+failed.length+locations(failed)+'.':'')+
    ' Tamamı sıfır olan sayfa sayısı '+zeros.length+locations(zeros)+'.';
}

let batchToken=0,busy=false;
function batchState(running){
  busy=running;
  $('openViewer').disabled=running;
  $('batch').textContent=running?'Kontrolü durdur':options.length+' seriyi kontrol et';
}
function clearBatch(){
  batchToken++;
  batchState(false);
  $('batchStatus').textContent=$('checkedText').value='';
  $('checked').hidden=true;
  $('copyChecked').textContent='Kontrol sonucunu kopyala';
}
async function runAll(){
  if(busy){
    clearBatch();
    $('batchStatus').textContent='Kontrol durduruldu. Klasör seçimin hâlâ geçerli.';
    return;
  }
  if(!options.length)return;
  clearBatch();batchState(true);
  const key=batchToken, valid=()=>key===batchToken;
  const rows=options, count=rows.length, total=rows.reduce((s,r)=>s+r.pages,0);
  let read=0,skipped=0,zeros=0;
  const lines=[];
  try{
    for(let i=0;i<count;i++){
      if(!valid())return;
      const row=rows[i];
      const label=(i+1)+'. seri · '+depthOf(row)+' kesit · ';
      const progress=page=>{
        if(page===0 || page%5===0 || page===row.pages)
          $('batchStatus').textContent=(i+1)+' / '+count+' seri · '+page+' / '+row.pages+' sayfa kontrol ediliyor…';
      };
      progress(0);
      let record;
      try{record=await indexedRecord(row,valid);}
      catch{
        if(!valid())return;
        skipped+=row.pages;
        lines.push(label+'Biçim veya erişim nedeniyle kontrol edilemedi.');
        continue;
      }
      const result=await checkRecord(record,valid,progress);
      if(!valid())return;
      lines.push(label+describeCheck(result));
      read+=result.total-result.failed.length;
      zeros+=result.zeros.length;
    }
    const headline=read+' / '+total+' sayfa okundu · '+(total-read-skipped)+' okunamadı · '+skipped+' denenemedi · '+zeros+' sayfa tamamen sıfır';
    $('batchStatus').textContent=headline;
    $('checkedText').value=['Sayfa kontrolü · '+count+' seri · 3 kanal',headline,...lines].join('\n');
    $('checkedText').rows=Math.min(13,count*2+2);
    $('checked').hidden=false;
  }catch{
    if(valid())$('batchStatus').textContent='Kontrol tamamlanamadı. Kesitleri incele menüsünden tek bir seri seçebilirsin.';
  }finally{
    if(valid())batchState(false);
  }
}
$('batch').onclick=runAll;
