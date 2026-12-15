const $=id=>document.getElementById(id);
const localPath=f=>f.webkitRelativePath || f.name;
const size=bytes=>new Intl.NumberFormat('tr-TR',{style:'unit',unit:bytes>=1e9?'gigabyte':bytes>=1e6?'megabyte':'kilobyte',maximumFractionDigits:2}).format(bytes/(bytes>=1e9?1e9:bytes>=1e6?1e6:1e3));
const entryText=r=>{
  if(r.lif) return 'LIF · '+size(r.file.size)+' · İçerik okunmadı';
  const v=[r.format||'Başlık okunamadı'];
  if (r.w) v.push(r.w+' × '+r.h+(r.varied?' ve başka boyutlar':''),r.bits+' bit',r.samples+' örnek/piksel');
  if (r.pages) v.push(r.pages+' sayfa');
  if (r.info) {
    const dims=r.info.series.map(s=>'Z='+ (s.Z||'?')+' C='+(s.C||'?')+' T='+(s.T||'?'));
    v.push(r.info.type+' '+[...new Set(dims)].slice(0,4).join(' / '));
    if (r.info.images) v.push(r.info.images+' kayıtlı görüntü');
    if (dims.length>1) v.push(dims.length+' seri'+(dims.length===64?' veya daha fazla':''));
  }
  if (r.skipped) v.push('Blok kontrolü kısmi');
  return v.concat([...r.issues]).join(' · ');
};
function guessSeries(records) {
  const sets=new Map();
  for (const r of records) {
    if (!r.w || r.pages!==1 || r.issues.size) continue;
    const label=r.file.name.match(/(?:^|[ _.-])z[ =_-]*(\d{1,8})(?=[ _.-]|$)/i);
    if(!label)continue;
    const key=localPath(r.file).slice(0,-r.file.name.length)+r.file.name.replace(label[0],'_z*')+'|'+[r.w,r.h,r.bits,r.samples].join('/');
    if(!sets.has(key))sets.set(key,new Set());
    sets.get(key).add(+label[1]);
  }
  return [...sets.values()].map(s=>s.size).filter(n=>n>1);
}
let token=0, local=[], offset=0;
function reset() {
  resetViewer();
  token++;local=[];offset=0;
  $('report').value=$('files').value=$('directory').value='';
  $('items').replaceChildren();
  $('notice').textContent=$('title').textContent=$('findings').textContent='';
  $('details').open=false;$('empty').hidden=false;
  $('result').hidden=$('clear').hidden=$('line').hidden=$('more').hidden=true;
  $('copy').textContent='Klasör özetini kopyala';
}
function appendLocal() {
  const part=local.slice(offset,offset+80);
  for(const row of part){
    const div=document.createElement('div'),name=document.createElement('b'),text=document.createElement('p');
    name.textContent=localPath(row.file);
    text.textContent=entryText(row);
    div.append(name,text);$('items').append(div);
  }
  offset+=part.length;$('more').hidden=offset>=local.length;
}
function finish(lif, records) {
  const withZ=records.filter(r=>r.info?.series.some(d=>d.Z>1));
  const unknownMulti=records.filter(r=>r.pages>1 && !r.info?.series.some(d=>d.Z));
  const zNames=guessSeries(records);
  const issues=records.filter(r=>r.issues.size).length;
  const summary=[records.length+' TIFF · '+lif.length+' LIF · '+issues+' uyarılı TIFF'];
  const facts=[];
  if(lif.length) facts.push('Dosya listesinin başında LIF kayıtlarının bu cihazdaki konumunu görebilirsin.');
  if(withZ.length) {
    let max=0;
    for (const r of withZ)for (const s of r.info.series)max=Math.max(max,s.Z||0);
    summary.push('Z > 1 bildiren TIFF sayısı '+withZ.length+' · En yüksek Z '+max);
    facts.push(withZ.length+' dosyada birden fazla Z düzlemi kayıtlı. Serinin tüm kesitlerinin mevcut olduğu ayrıca kontrol edilmeli.');
  } else if(records.length) {
    summary.push('Okunan başlıklarda Z > 1 bulunamadı.');
    if(!zNames.length) facts.push('Başlıklardan bir Z serisi doğrulanamadı. Bu, dosyaların bozuk olduğu anlamına gelmez.');
  }
  if(zNames.length) {
    const max=zNames.reduce((a,b)=>Math.max(a,b),0);
    summary.push('Yalnızca adlara göre '+zNames.length+' olası Z grubu · En fazla '+max+' farklı Z numarası');
    facts.push('Dosya adlarında aynı gruba ait olabilecek '+max+' farklı Z numarası var. Bu bir tahmin.');
  }
  if(unknownMulti.length) summary.push(unknownMulti.length+' çok sayfalı TIFF için Z belirsiz.');
  if(issues)facts.push(issues+' dosyada okuma veya yapı uyarısı var. Ayrıntılar dosya listesinde.');
  const groups=new Map();
  for (const r of records) {
    const desc=entryText(r);
    groups.set(desc,(groups.get(desc)||0)+1);
  }
  const ordered=[...groups].sort((a,b)=>b[1]-a[1]);
  for(const [key,n] of ordered.slice(0,12))summary.push(n+' dosya · '+key);
  if(groups.size>12)summary.push('Diğer '+(groups.size-12)+' farklı yapı özete sığmadı.');
  $('title').textContent=lif.length?lif.length+' LIF dosyası bulundu.':withZ.length?'Z bilgisi bulundu.':zNames.length?'Kesitler ayrı dosyalarda olabilir.':'Z bilgisi belirsiz.';
  $('findings').textContent=facts.join(' ');
  $('report').value=summary.join('\n');
  local=[...lif.map(file=>({file,lif:true})),...records];
  offerViewer(records);
  $('empty').hidden=true;$('result').hidden=false;$('line').hidden=true;
  $('listing').textContent='Dosya adlarını göster ('+local.length+')';
  $('notice').textContent=local.length+' dosya incelendi · '+size(local.reduce((n,r)=>n+r.file.size,0));
  $('clear').textContent='Temizle';
}
async function scan(input) {
  const list=Array.from(input.files);
  if (!list.length) return;
  reset();
  const currentToken=token;
  const current=()=>token===currentToken;
  const tif=[], lif=[];
  for (const f of list) {
    if (f.name.startsWith('._')) continue;
    if (/\.lif$/i.test(f.name)) lif.push(f);
    else if (/\.(tiff?|btf|tf2|tf8)$/i.test(f.name)) tif.push(f);
  }
  if(!tif.length&&!lif.length) {
    $('notice').textContent='Seçimde TIFF veya LIF bulunamadı. Sıkıştırılmış arşivler taranmaz.';
    return;
  }
  $('clear').hidden=false;$('clear').textContent='Durdur';
  $('bar').style.width='0%';$('line').hidden=false;
  const records=[];
  for (let i=0;i<tif.length;i++) {
    if(!current())return;
    if(i%8===0 || i===tif.length-1){
      $('notice').textContent=(i+1)+' / '+tif.length+' TIFF başlığı taranıyor · '+lif.length+' LIF';
      $('bar').style.width=(i/tif.length*100)+'%';
    }
    const row=await inspect(tif[i],current);
    if(!current())return;
    records.push(row);
    if (i%40===39) await new Promise(resolve=>setTimeout(resolve,0));
  }
  if(current()) finish(lif,records);
}
$('choose').onclick=()=>$('directory').click();
if(!('webkitdirectory' in $('directory'))) {
  $('choose').hidden=true;$('pick').textContent='Dosyaları seç';
  $('notice').textContent='Klasör seçimi için masaüstünde Chrome veya Edge kullanabilirsin.';
}
$('pick').onclick=()=>$('files').click();
for(const id of ['directory','files']) $(id).onchange=()=>scan($(id)).catch(()=>{
  reset();$('notice').textContent='Tarama tamamlanamadı. Daha küçük bir alt klasör seçmeyi dene.';
});
$('clear').onclick=()=>{reset();$('choose').focus()};
$('details').ontoggle=()=>{if($('details').open && !offset)appendLocal()};
$('more').onclick=appendLocal;
async function copyField(field,button) {
  const run=token, text=field.value??field.textContent;
  if(!text)return;
  try {
    await navigator.clipboard.writeText(text);
    if(run===token && text===(field.value??field.textContent))button.textContent='Kopyalandı';
  } catch {
    if(run!==token || text!==(field.value??field.textContent))return;
    if(field.select){field.focus();field.select();}
    else{
      const range=document.createRange();range.selectNodeContents(field);
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    }
    button.textContent='Ctrl+C veya ⌘C ile kopyala';
  }
}
$('copy').onclick=()=>copyField($('report'),$('copy'));
$('copyChecked').onclick=()=>copyField($('checkedText'),$('copyChecked'));
$('copyOne').onclick=()=>copyField($('checkText'),$('copyOne'));
window.addEventListener('pagehide',reset);
window.addEventListener('pageshow',()=>{if(!local.length)$('report').value=''});
