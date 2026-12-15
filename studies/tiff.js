// Read only the TIFF directories and selected tags. Never decode pixel buffers.
const maxIFDs = 16000, maxBytes = 12 * 1024 * 1024;
const number = s => /^\d{1,9}$/.test(s) && +s > 0 ? +s : null;
function axes(text) {
  if (/<(?:\w+:)?OME\b/i.test(text)) {
    const series = [];
    for (const entry of text.matchAll(/<(?:\w+:)?Pixels\b[^>]{0,4096}>/gi)) {
      const sizes = {};
      for (const m of entry[0].matchAll(/\bSize([ZCT])\s*=\s*["'](\d+)["']/gi))
        sizes[m[1].toUpperCase()] = number(m[2]);
      if (sizes.Z || sizes.C || sizes.T) series.push(sizes);
      if (series.length >= 64) break;
    }
    if (series.length) return {type:'OME', series};
  }
  if (/^ImageJ=/mi.test(text)) {
    const val = key => number(text.match(new RegExp('^'+key+'=(\\d+)\\s*$','mi'))?.[1]);
    const Z = val('slices'), C = val('channels'), T = val('frames');
    return {type:'ImageJ', series:[{Z,C,T}], images:val('images')};
  }
  return null;
}

async function inspect(file, current, indexPages=false) {
  const result = {file, pages:0, issues:new Set(), inspected:0};
  if (indexPages) result.planes=[];
  const note = text => result.issues.add(text);
  const stop = message => { note(message); throw new Error('stop'); };
  const limit = 'Tarama sınırına ulaşıldı';
  function bounds(at, length) {
    if (!Number.isSafeInteger(at) || !Number.isSafeInteger(length) || at < 0 || length < 0 || at > file.size - length)
      stop('Dosya sınırını aşan adres');
  }
  async function read(at, size) {
    if (!current()) throw new Error('cancel');
    bounds(at,size);
    if (result.inspected + size > maxBytes) stop(limit);
    result.inspected += size;
    const view = new DataView(await file.slice(at, at+size).arrayBuffer());
    if (view.byteLength !== size) stop('Eksik okuma');
    return view;
  }
  try {
    if (file.size < 8) stop('Eksik başlık');
    const h = await read(0,8), order=h.getUint16(0);
    if (order !== 0x4949 && order !== 0x4d4d) stop('TIFF başlığı tanınmadı');
    const le=order===0x4949;
    const num = (view,i,size) => size===1 ? view.getUint8(i) : size===2 ? view.getUint16(i,le)
      : size===4 ? view.getUint32(i,le) : Number(view.getBigUint64(i,le));
    const version=num(h,2,2), big=version===43;
    if (version!==42 && !big) stop('TIFF sürümü tanınmadı');
    if (big && (num(h,4,2)!==8 || num(h,6,2)!==0)) stop('BigTIFF başlığı tanınmadı');
    result.format=big?'BigTIFF':'TIFF';
    const off=big?8:4, countBytes=big?8:2, stride=4+2*off;
    let pos=big ? num(await read(8,8),0,8) : num(h,4,4);
    if (!pos) stop('Sayfa dizini yok');
    const visited = new Set();
    while (pos) {
      if (visited.has(pos)) stop('Döngüsel sayfa bağlantısı');
      if (visited.size>=maxIFDs) stop(limit);
      visited.add(pos);
      const n=num(await read(pos,countBytes),0,countBytes);
      if (!n) stop('Boş sayfa dizini');
      if (n>4096) stop(limit);
      const block=await read(pos+countBytes, n*stride+off);
      const tags=new Map();
      for(let i=0;i<n;i++){
        const p=i*stride, id=num(block,p,2), type=num(block,p+2,2);
        const size=({1:1,2:1,3:2,4:4,16:8})[type];
        if (!size) continue;
        const count=num(block,p+4,off), bytes=count*size, addr=p+4+off;
        if (!count || !Number.isSafeInteger(bytes)) continue;
        const inline=bytes<=off, offset=inline ? addr : num(block,addr,off);
        const tag={count,size,type,inline,offset,bytes};
        if (id===270 && !result.info && !result.pages && type===2) {
          if(bytes>2097152) note('Açıklama kısmen tarandı');
          const len=Math.min(bytes,2097152);
          const v=inline?new DataView(block.buffer,addr,len):await read(offset,len);
          result.info=axes(new TextDecoder().decode(v));
        }
        if (type!==2) tags.set(id,tag);
      }
      const first = async id=>{
        const t=tags.get(id);
        if(!t) return null;
        return t.inline ? num(block,t.offset,t.size) : num(await read(t.offset,t.size),0,t.size);
      };
      const w=await first(256), h=await first(257);
      if(!w || !h) stop('Sayfa boyutu bulunamadı');
      if(!result.pages) {
        result.w=w; result.h=h; result.bits=await first(258) || 1;
        result.samples=await first(277) || 1;
      } else if(w!==result.w || h!==result.h) result.varied=true;
      // Validate strip/tile address tables without reading the data they point to.
      const tiled=tags.has(324);
      const starts=tags.get(tiled?324:273), lengths=tags.get(tiled?325:279);
      const strips=indexPages?[]:null;
      if (starts && lengths) {
        if(starts.count!==lengths.count) note('Blok sayıları uyuşmuyor');
        else if(starts.count<=8192 && result.inspected+starts.bytes+lengths.bytes < maxBytes/2) {
          const values=async t=>{
            const data=t.inline?block:await read(t.offset,t.bytes);
            return i=>num(data, (t.inline?t.offset:0)+i*t.size,t.size);
          };
          const start=await values(starts), length=await values(lengths);
          for(let i=0;i<starts.count;i++){
            if (indexPages) strips.push({at:start(i),bytes:length(i)});
            if (start(i)>file.size-length(i)) { note('Dosya dışına taşan veri bloğu'); break; }
          }
        } else result.skipped=true;
      } else result.skipped=true;
      if (indexPages) {
        // Build a strip map for this one selected ImageJ file, not for the entire folder.
        if (tiled || !starts || !lengths || result.skipped || result.issues.size || result.pages>=1024)
          stop('Bu TIFF sayfa düzeni görüntülenemiyor');
        const page={
          w,h, bits:await first(258), samples:await first(277)??1, format:await first(339)??1,
          codec:await first(259)??1, photo:await first(262), order:await first(274)??1,
          fill:await first(266)??1, predict:await first(317)??1, rows:await first(278)??h
        };
        if (!page.rows || starts.count!==Math.ceil(h/page.rows)) stop('Şerit sayısı tutarsız');
        page.strips=strips;
        result.planes.push(page);
      }
      result.pages++;
      pos=num(block,n*stride,off);
    }
  } catch(err) {
    if(err.message!=='stop' && current()) note('Dosyaya erişilemedi');
  }
  return result;
}
