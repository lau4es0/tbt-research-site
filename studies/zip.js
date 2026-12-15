// JPEGs are already compressed. Write a small, uncompressed ZIP with neutral timestamps.
function archive(items) {
  const table=Uint32Array.from({length:256},(_,index)=>{
    for(let j=0;j<8;j++)index=(index&1)?(0xedb88320^(index>>>1)):index>>>1;
    return index;
  });
  const body=[],directory=[];
  let at=0, size=0;
  function field(n){return new DataView(new ArrayBuffer(n))}
  for(const {name,data} of items) {
    const file=new TextEncoder().encode(name);
    let crc=0xffffffff;
    for(let i=0;i<data.length;i++)crc=(crc>>>8)^table[(crc^data[i])&255];
    const header=field(30);
    header.setUint32(0,0x04034b50,true);header.setUint16(4,20,true);
    header.setUint16(12,33,true);header.setUint32(14,crc^0xffffffff,true);
    header.setUint32(18,data.length,true);header.setUint32(22,data.length,true);
    header.setUint16(26,file.length,true);
    body.push(header,file,data);
    const entry=field(46);entry.setUint32(0,0x02014b50,true);entry.setUint16(4,20,true);
    new Uint8Array(entry.buffer,6,26).set(new Uint8Array(header.buffer,4,26));
    entry.setUint32(42,at,true);directory.push(entry,file);
    size+=46+file.length;at+=30+file.length+data.length;
  }
  const end=field(22);
  end.setUint32(0,0x06054b50,true);end.setUint16(8,items.length,true);end.setUint16(10,items.length,true);
  end.setUint32(12,size,true);end.setUint32(16,at,true);
  return new Blob([...body,...directory,end],{type:'application/zip'});
}
