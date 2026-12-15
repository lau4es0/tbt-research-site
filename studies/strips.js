// Only the plane explicitly requested by the viewer is decoded. All output sizes are bounded.
function verify(ok, reason='Şerit verisi eksik veya geçersiz.') {
  if (!ok) throw new Error(reason);
}
function unpackRuns(src, dst) {
  let i=0, j=0;
  while(i<src.length && j<dst.length) {
    const code=src[i++];
    if(code===128)continue;
    const n=code>128?257-code:code+1;
    verify(j+n<=dst.length && i+(code>128?1:n)<=src.length);
    if(code>128)dst.fill(src[i++],j,j+n);
    else {dst.set(src.subarray(i,i+n),j);i+=n;}
    j+=n;
  }
  verify(j===dst.length);
}
function unpackLzw(src,dst) {
  // TIFF LZW is MSB-first and grows the code width one slot early.
  const parent=new Uint16Array(4096),last=new Uint8Array(4096),tmp=new Uint8Array(4096);
  let i=0, j=0, next=258, width=9, previous=-1, first=0, bits=0, word=0;
  while(j<dst.length) {
    while(bits<width) {verify(i<src.length);word=(word<<8)|src[i++];bits+=8;}
    bits-=width;
    const code=(word>>>bits)&((1<<width)-1);
    if(code===256){width=9;next=258;previous=-1;continue;}
    if(code===257)break;
    verify(code<next || (code===next && previous>=0));
    let cur=code, n=0;
    if(cur===next) {tmp[n++]=first;cur=previous;}
    while(cur>=258){verify(n<4095);tmp[n++]=last[cur];cur=parent[cur];}
    first=cur;tmp[n++]=first;
    verify(j+n<=dst.length);
    while(n)dst[j++]=tmp[--n];
    if(previous>=0 && next<4096) {
      parent[next]=previous;last[next++]=first;
      if(width<12 && next===(1<<width)-1)width++;
    }
    previous=code;
  }
  verify(j===dst.length);
}
async function inflateStrip(blob, dst) {
  verify(typeof DecompressionStream==='function','Bu tarayıcı Deflate açamıyor.');
  const reader=blob.stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  let j=0;
  try{
    while(true) {
      const {done,value}=await reader.read();
      if(done)break;
      verify(j+value.length<=dst.length);
      dst.set(value,j);j+=value.length;
    }
    verify(j===dst.length);
  }finally{await reader.cancel().catch(()=>{});}
}
function validatePlane(p,record) {
  verify(p.w===record.w && p.h===record.h && p.bits===8 && p.samples===1 && p.format===1 &&
    [0,1,3].includes(p.photo) && p.order===1 && p.fill===1 && [1,2].includes(p.predict),
    'Yalnızca standart yönlü, 8 bit tek örnekli TIFF sayfaları destekleniyor.');
  verify([1,5,8,32946,32773].includes(p.codec),'Bu TIFF sıkıştırması desteklenmiyor.');
}
async function readPlane(record, index, current) {
  const p=record.planes[index], n=p.w*p.h;
  const plane=new Uint8Array(n);
  let write=0;
  for(let i=0;i<p.strips.length;i++) {
    verify(current());
    const strip=p.strips[i], count=Math.min(n-write,p.w*p.rows);
    verify(strip.at>0 && strip.bytes>0 && strip.bytes<=count*3+65536);
    const blob=record.file.slice(strip.at,strip.at+strip.bytes);
    const dst=plane.subarray(write,write+count);
    if(p.codec===1) {
      verify(blob.size===count);
      dst.set(new Uint8Array(await blob.arrayBuffer()));
    } else if(p.codec===5)unpackLzw(new Uint8Array(await blob.arrayBuffer()),dst);
    else if(p.codec===32773)unpackRuns(new Uint8Array(await blob.arrayBuffer()),dst);
    else await inflateStrip(blob,dst);
    write+=count;
  }
  verify(write===n);
  if(p.predict===2) {
    for(let row=0;row<n;row+=p.w)
      for(let col=1;col<p.w;col++)plane[row+col]+=plane[row+col-1];
  }
  return plane;
}
