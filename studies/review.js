const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
let run=0, urls=[];
function reset(){
  run++;
  $('directory').value=$('files').value='';
  $('list').replaceChildren();$('grid').removeAttribute('src');$('save').removeAttribute('href');
  for(const url of urls)URL.revokeObjectURL(url);
  urls=[];
  $('ready').hidden=$('instructions').hidden=$('save').hidden=$('clear').hidden=$('progress').hidden=true;
  $('empty').hidden=$('pick').hidden=false;$('choose').hidden=!('webkitdirectory' in $('directory'));
  $('notice').textContent=$('summary').textContent='';
}
function local(blob){
  const url=URL.createObjectURL(blob);urls.push(url);return url;
}
function sheet(title,cols,rows,side) {
  const canvas=document.createElement('canvas');
  canvas.width=cols*(side+12)+12;
  canvas.height=rows*(side+42)+64;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.fillStyle='#111110';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#faf9f6';ctx.font='22px Albert, sans-serif';ctx.fillText(title,14,36,canvas.width-28);
  return {canvas,ctx,cols,side};
}
// Pixel values are kept on one linear 0–255 scale. Box averages avoid aliasing in the overview.
// The detail plate uses a 1:1 centre crop before JPEG encoding.
function addPlane(target,slot,data,w,h,label,crop=false){
  const {ctx,cols,side}=target;
  const x0=12+slot%cols*(side+12),y0=54+Math.floor(slot/cols)*(side+42);
  const scale=crop?1:Math.min(side/w,side/h,1);
  const width=crop?side:Math.max(1,Math.floor(w*scale)), height=crop?side:Math.max(1,Math.floor(h*scale));
  const image=ctx.createImageData(width,height),out=image.data;
  const left=Math.floor((w-width)/2),top=Math.floor((h-height)/2);
  const edge=Uint32Array.from({length:width+1},(_,i)=>Math.floor(i*w/width));
  let k=0;
  for(let y=0;y<height;y++){
    const a=Math.floor(y*h/height),b=Math.floor((y+1)*h/height);
    for(let x=0;x<width;x++){
      let value;
      if(crop) value=data[(top+y)*w+left+x];
      else {
        const start=edge[x],end=edge[x+1];
        let sum=0;
        for(let j=a;j<b;j++){
          const offset=j*w;
          for(let i=start;i<end;i++)sum+=data[offset+i];
        }
        value=sum/((end-start)*(b-a));
      }
      out[k++]=value;out[k++]=value;out[k++]=value;out[k++]=255;
    }
  }
  ctx.putImageData(image,x0+Math.floor((side-width)/2),y0+Math.floor((side-height)/2));
  ctx.font='17px Albert, sans-serif';ctx.fillText(label,x0+1,y0+side+23);
}
async function jpeg(target,budget){
  const canvas=target.canvas;
  let blob;
  for(const quality of [.94,.84,.7,.54,.40]){
    blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    verify(blob);if(blob.size<=budget)break;
  }
  canvas.width=canvas.height=1;
  verify(blob && blob.size<=budget);
  return new Uint8Array(await blob.arrayBuffer());
}
function usable(r) {
  const dims=r.info?.series[0];
  return r.info?.type==='ImageJ' && !r.issues.size && !r.varied && r.bits===8 && r.samples===1 &&
    dims.Z>=3 && dims.Z<=32 && dims.C===3 && (!dims.T || dims.T===1) && r.pages===3*dims.Z &&
    (!r.info.images || r.info.images===r.pages) && Math.min(r.w,r.h)>=128 &&
    Math.max(r.w,r.h)<=8000 && r.w*r.h<=24000000;
}
async function makeSheets(row,index,budget,valid,advance){
  const r=await inspect(row.file,valid,true);
  verify(valid() && usable(r) && r.pages===row.pages && r.planes.length===r.pages);
  r.planes.forEach(p=>validatePlane(p,r));
  const z=r.pages/3,mid=Math.floor((z-1)/2),cols=Math.ceil(Math.sqrt(z*1.25));
  const id='S'+pad(index), title=id+'   /   '+r.w+' × '+r.h;
  const side=Math.min(480,r.w,r.h);
  const detail=sheet(title+'   ·   Orta alan, 1:1   ·   '+side+' × '+side+' px',3,3,side);
  const result=[];
  for(let c=0;c<3;c++){
    const key='C'+(c+1);
    const page=sheet(title+'   ·   '+key+'   ·   '+z+' kesit   ·   8 bit',cols,Math.ceil(z/cols),336);
    for(let d=0;d<z;d++){
      verify(valid());
      const raw=await readPlane(r,d*3+c,valid);
      verify(valid());
      const tag='Z '+pad(d+1);
      addPlane(page,d,raw,r.w,r.h,tag);
      if(Math.abs(d-mid)<=1)addPlane(detail,c*3+d-mid+1,raw,r.w,r.h,key+'   ·   '+tag,true);
      advance();
      if(d%3===0)await new Promise(resolve=>setTimeout(resolve,0));
    }
    result.push({name:id+'-'+key+'.jpg',label:id+' · '+key+' · '+z+' kesit',data:await jpeg(page,budget)});
  }
  result.push({name:id+'-ayrinti.jpg',label:id+' · Orta alan, 1:1',data:await jpeg(detail,budget)});
  return result;
}
async function prepare(input) {
  if(!input.files.length)return;
  const files=Array.from(input.files).filter(f=>!f.name.startsWith('._') && /\.(tiff?|btf|tf2|tf8)$/i.test(f.name));
  reset();
  const id=run,valid=()=>id===run;
  $('choose').hidden=$('pick').hidden=true;
  $('clear').hidden=$('progress').hidden=false;$('clear').textContent='Durdur';
  const endError=msg=>{if(valid()){reset();$('notice').textContent=msg;}};
  try{
    if(files.length>100)return endError('Yalnızca incelemek istediğin serileri içeren küçük bir klasör seç.');
    const rows=[];
    $('progress').max=files.length||1;
    for(const [i,f] of files.entries()){
      if(!valid())return;
      $('notice').textContent='TIFF başlıkları okunuyor…';
      $('progress').value=i;
      const row=await inspect(f,valid);
      if(usable(row))rows.push(row);
    }
    if(!valid())return;
    rows.sort((a,b)=>b.pages-a.pages);
    if(!rows.length)return endError('Üç kanallı, 8 bit ve Z bilgisi olan uyumlu bir ImageJ serisi bulunamadı.');
    if(rows.length>10)return endError('Paketin küçük kalması için tek seferde en fazla 10 seri seç.');
    const total=rows.reduce((s,r)=>s+r.pages,0);
    $('progress').max=total;$('progress').value=0;
    const items=[],failed=[];
    let completed=0,done=0;
    const budget=Math.floor(26*1024*1024/(rows.length*4));
    await document.fonts.ready;
    for(const [idx,row] of rows.entries()){
      if(!valid())return;
      let step=0;
      const update=()=>{
        $('progress').value=done+step;
        $('notice').textContent='Seri '+(idx+1)+' / '+rows.length+' · '+(done+step)+' / '+total+' sayfa';
      };
      update();
      try {
        const sheets=await makeSheets(row,idx+1,budget,valid,()=>{step++;update()});
        if(!valid())return;
        items.push(...sheets);completed++;
      }catch{if(!valid())return;failed.push('S'+pad(idx+1));}
      done+=row.pages;
    }
    if(!items.length)return endError('Önizlemeler oluşturulamadı. Desteklenmeyen bir TIFF biçimi veya tarayıcı bellek sınırı buna neden olabilir.');
    const zip=archive(items);
    $('save').href=local(zip);
    for(const item of items)$('list').add(new Option(item.label,local(new Blob([item.data],{type:'image/jpeg'}))));
    $('grid').src=$('list').value;
    $('progress').hidden=$('empty').hidden=true;
    $('ready').hidden=$('save').hidden=$('instructions').hidden=false;
    $('clear').textContent='Temizle';
    $('notice').textContent=completed+' seri · '+items.length+' JPEG · '+(zip.size/1e6).toLocaleString('tr-TR',{maximumFractionDigits:1})+' MB';
    $('summary').textContent=(files.length-rows.length? (files.length-rows.length)+' TIFF, Z serisi koşullarına uymadığı için dışarıda kaldı. ':'')+
      (failed.length?'Önizleme oluşturulamadı — '+failed.join(', ')+'.':'');
  }catch{endError('Paket oluşturulamadı. Tek bir seri seçerek yeniden deneyebilirsin.');}
}
$('list').onchange=()=>{$('grid').src=$('list').value};
$('clear').onclick=reset;
$('choose').onclick=()=>$('directory').click();
$('pick').onclick=()=>$('files').click();
for(const key of ['files','directory'])$(key).onchange=()=>prepare($(key));
window.addEventListener('pagehide',reset);
reset();
