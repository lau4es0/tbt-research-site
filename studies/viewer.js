// Local-only viewer for 8-bit ImageJ hyperstacks. In ImageJ, C changes fastest.
const dialog=$('viewer'), image=$('image'), frame=$('window');
const ctx=image.getContext('2d',{alpha:false});
const channels=[...dialog.querySelectorAll('[data-c]')];
const initialCheck=$('checkText').textContent;
let options=[], active=null, session=0, request=0, checking=0, checkRunning=false;
let z=1, channel=0, cache=[], gain=1, zoom=1, cx=.5, cy=.5, dragPoint=null;
let timer, delayed, playing=false, direction=1, shown=false;
const depthOf=row=>row.info.series[0].Z;
function offerViewer(records) {
  options=records.filter(row=>{
    if(row.info?.type!=='ImageJ' || row.issues.size || row.varied || row.bits!==8 || row.samples!==1)return false;
    const {Z,C,T}=row.info.series[0];
    return Z>1 && C===3 && (!T || T===1) && row.pages===3*Z &&
      (!row.info.images || row.info.images===row.pages) && row.pages<=1024 &&
      row.w*row.h<=24000000 && row.w<=12000 && row.h<=12000;
  }).sort((a,b)=>depthOf(b)-depthOf(a));
  batchState(false);
  $('baseSummary').open=!options.length;
  const pages=options.reduce((sum,row)=>sum+row.pages,0);
  $('eligible').textContent=pages+' sayfa bu cihazda sırayla okunur. '+
    (records.length>options.length?(records.length-options.length)+' TIFF bu kontrolün dışında.':'');
  $('viewerAction').hidden=!options.length;
  options.forEach((r,i)=>$('series').add(new Option((i+1)+'. seri · '+depthOf(r)+' kesit · '+r.w+' × '+r.h,String(i))));
}
function pause() {
  playing=false;clearTimeout(timer);$('play').textContent='Oynat';
}
function stopCheck() {
  checking++;checkRunning=false;$('check').textContent='Seriyi kontrol et';
}
function clearSelection() {
  session++;request++;clearTimeout(delayed);pause();stopCheck();
  active=null;cache=[];shown=false;dragPoint=null;image.width=image.height=1;image.hidden=true;
  image.setAttribute('aria-busy','false');$('viewTools').disabled=true;$('caption').textContent=$('waiting').textContent='';
  $('identity').open=false;$('filename').textContent='';$('fatal').hidden=true;
  $('checkText').textContent=initialCheck;$('copyOne').hidden=true;
}
function resetViewer() {
  clearBatch();
  if(dialog.open)dialog.close();
  clearSelection();options=[];$('series').replaceChildren();$('viewerAction').hidden=true;
}
function syncChannel() {
  channels.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===channel)));
  $('channelNote').textContent=channel===3
    ?'Karşılaştırma renkleri C1 kırmızı, C2 yeşil, C3 mavi. Bu atama boyaları tanımlamaz.'
    :'Ham kanal değerleri gri tonlarda. Parlaklık ayarı yalnızca ekranı etkiler ve kesitler arasında sabit kalır.';
}
async function openSeries() {
  clearSelection();
  const row=options[Number($('series').value)];
  if(!row || !dialog.open)return;
  const stamp=session, valid=()=>stamp===session && dialog.open;
  $('filename').textContent=localPath(row.file);
  $('waiting').textContent='Sayfalar açılıyor…';
  let record;
  try{
    record=await indexedRecord(row,valid);
  } catch(err){
    if(!valid())return;
    $('waiting').textContent='Bu seri açılamadı.';$('fatal').hidden=false;$('fatal').textContent=err.message;
    return;
  }
  if(!valid())return;
  active=record;z=Math.ceil(depthOf(active)/2);channel=0;direction=1;gain=zoom=1;cx=cy=.5;
  $('depth').max=depthOf(active);$('zoom').value=$('gain').value='1';
  $('viewTools').disabled=false;syncChannel();schedule();
}
function schedule() {
  if(!active)return;
  clearTimeout(delayed);clearTimeout(timer);
  const key=++request;
  $('position').textContent='Z '+z+' / '+depthOf(active);
  $('depth').value=z;$('prev').disabled=z===1;$('next').disabled=z===depthOf(active);
  $('fatal').hidden=true;
  // Keep the last finished plane and its caption in place while the next one is read.
  shown=false;image.setAttribute('aria-busy','true');$('waiting').textContent='';
  delayed=setTimeout(()=>display(key),12);
}
async function display(key) {
  const valid=()=>key===request && !!active && dialog.open;
  if(!valid())return;
  try{
    const which=channel===3?[0,1,2]:[channel];
    for (const c of which) {
      if(!cache[c]) {
        const data=await readPlane(active,3*(z-1)+c,valid);
        if(!valid())return;
        cache[c]=data;
      }
    }
    shown=true;image.hidden=false;draw();image.setAttribute('aria-busy','false');
    $('caption').textContent='Z '+z+' / '+depthOf(active)+' · '+(channel===3?'C1 + C2 + C3':'C'+(channel+1))+' · '+gain+'× parlaklık';
    if(playing)playNext();
  } catch {
    if(!valid())return;
    pause();shown=false;image.hidden=true;image.setAttribute('aria-busy','false');$('caption').textContent='';$('waiting').textContent='Bu kesit görüntülenemedi.';
    $('fatal').hidden=false;$('fatal').textContent='Okuma ya da biçim sorunu olabilir. Başka bir kanal veya kesit dene.';
  }
}
// Sample only the visible field, with fixed 0–255 mapping across all Z levels.
// At higher zoom the original plane is resampled directly. No generated slices.
function draw(){
  if(!active || !shown)return;
  const {w,h}=active, scale=Math.min(1,1650*zoom/Math.max(w,h));
  const cw=Math.max(1,Math.floor(w/zoom*scale)), ch=Math.max(1,Math.floor(h/zoom*scale));
  const half=.5/zoom;
  cx=Math.max(half,Math.min(1-half,cx));cy=Math.max(half,Math.min(1-half,cy));
  if(image.width!==cw || image.height!==ch){image.width=cw;image.height=ch;}
  const buf=ctx.createImageData(cw,ch), dest=buf.data, xs=new Uint32Array(cw);
  const rgb=channel===3, r=cache[rgb?0:channel],g=cache[rgb?1:channel],b=cache[rgb?2:channel];
  for(let x=0;x<cw;x++)xs[x]=Math.floor(w*(cx-half+(x+.5)/cw/zoom));
  let p=0;
  for(let y=0;y<ch;y++){
    const row=w*Math.floor(h*(cy-half+(y+.5)/ch/zoom));
    for(let x=0;x<cw;x++){
      const k=row+xs[x];dest[p++]=r[k]*gain;dest[p++]=g[k]*gain;dest[p++]=b[k]*gain;dest[p++]=255;
    }
  }
  ctx.putImageData(buf,0,0);
  image.classList.toggle('movable',zoom>1);image.tabIndex=zoom>1?0:-1;
  image.setAttribute('aria-label','Z '+z+' · '+(rgb?'Üç kanal birlikte':'Kanal '+(channel+1)));
  $('tip').textContent=zoom>1?'Sürükle veya ok tuşlarını kullan':'Yalnızca bu cihazda';
}
function move(next){
  if(!active)return;
  const target=Math.min(depthOf(active),Math.max(1,next));
  if(target===z)return;
  cache=[];z=target;schedule();
}
function playNext(){
  clearTimeout(timer);
  timer=setTimeout(()=>{
    if(!playing || !active || document.hidden)return pause();
    if(z===depthOf(active))direction=-1;
    if(z===1)direction=1;
    move(z+direction);
  },400);
}
async function checkPages(){
  if(checkRunning){
    stopCheck();$('checkText').textContent='Kontrol durduruldu.';return;
  }
  if(!active)return;
  pause();checkRunning=true;$('check').textContent='Kontrolü durdur';
  const key=++checking, valid=()=>key===checking && dialog.open;
  $('copyOne').hidden=true;
  const record=active;
  const result=await checkRecord(record,valid,n=>{
    $('checkText').textContent=n+' / '+record.pages+' sayfa kontrol ediliyor…';
  });
  if(!valid())return;
  $('checkText').textContent=(Number($('series').value)+1)+'. seri · '+depthOf(record)+' kesit · '+
    describeCheck(result)+' Netlik ve hizalama bu testin dışında.';
  $('copyOne').hidden=false;$('copyOne').textContent='Kontrol sonucunu kopyala';
  stopCheck();
}
$('openViewer').onclick=()=>{dialog.showModal();dialog.scrollTop=0;openSeries()};
$('back').onclick=()=>dialog.close();
dialog.onclose=()=>{if(!dialog.open)clearSelection()};
$('series').onchange=openSeries;
$('depth').oninput=()=>{pause();move(+$('depth').value)};
$('prev').onclick=()=>{pause();move(z-1)};
$('next').onclick=()=>{pause();move(z+1)};
$('play').onclick=()=>{
  if(playing)return pause();
  playing=true;$('play').textContent='Duraklat';playNext();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
channels.forEach((b,i)=>b.onclick=()=>{channel=i;syncChannel();schedule()});
$('gain').onchange=()=>{gain=+$('gain').value;draw();if(shown)$('caption').textContent=$('caption').textContent.replace(/\d+× parlaklık$/,gain+'× parlaklık')};
$('zoom').onchange=()=>{zoom=+$('zoom').value;draw()};
$('check').onclick=checkPages;
image.onkeydown=e=>{
  if(zoom<=1 || !active || !shown)return;
  const k=.15/zoom;
  if(e.key==='ArrowRight')cx+=k;
  else if(e.key==='ArrowLeft')cx-=k;
  else if(e.key==='ArrowUp')cy-=k;
  else if(e.key==='ArrowDown')cy+=k;
  else return;
  e.preventDefault();draw();
};
image.onpointerdown=e=>{
  if(zoom<=1 || !active || !shown)return;
  image.setPointerCapture(e.pointerId);
  const k=zoom*Math.min(frame.clientWidth/active.w,frame.clientHeight/active.h);
  dragPoint={x:e.clientX,y:e.clientY,cx,cy,w:active.w*k,h:active.h*k};
};
image.onpointermove=e=>{
  if(!dragPoint)return;
  cx=dragPoint.cx-(e.clientX-dragPoint.x)/dragPoint.w;
  cy=dragPoint.cy-(e.clientY-dragPoint.y)/dragPoint.h;
  draw();
};
image.onpointerup=image.onpointercancel=image.onlostpointercapture=()=>dragPoint=null;
