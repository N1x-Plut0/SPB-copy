// Character models are stored losslessly: byte planes, deltas and raw deflate.
// tools/pack-models.cjs writes this format, tests/models.cjs compares every byte
// with the Blender export. The unpacked layout is described in varya-rig.js.
function inflateRaw(src,size){
  const out=new Uint8Array(size);
  let at=0,hold=0,bits=0,pos=0;
  const need=n=>{
    while(bits<n){hold|=src[at++]<<bits;bits+=8}
    const value=hold&(1<<n)-1;
    hold>>>=n;bits-=n;
    return value;
  };
  // Canonical Huffman table: count per length and symbols in code order.
  const table=lengths=>{
    const count=new Uint16Array(16),start=new Uint16Array(16),symbol=new Uint16Array(lengths.length);
    for(const n of lengths)count[n]++;
    count[0]=0;
    for(let i=1;i<16;i++)start[i]=start[i-1]+count[i-1];
    lengths.forEach((n,i)=>{if(n)symbol[start[n]++]=i});
    // The first nine bits resolve almost every symbol in one step.
    const quick=new Uint16Array(512);
    for(let n=1,code=0,index=0;n<10;n++){
      for(let i=0;i<count[n];i++,code++,index++){
        let turned=0;
        for(let k=0;k<n;k++)turned|=(code>>k&1)<<n-1-k;
        for(let k=turned;k<512;k+=1<<n)quick[k]=symbol[index]<<4|n;
      }
      code<<=1;
    }
    return {count,symbol,quick};
  };
  const read=({count,symbol,quick})=>{
    while(bits<15&&at<src.length){hold|=src[at++]<<bits;bits+=8}
    const hit=quick[hold&511];
    if(hit){hold>>>=hit&15;bits-=hit&15;return hit>>4}
    let code=0,first=0,index=0;
    for(let n=1;n<16;n++){
      code|=hold>>>n-1&1;
      if(code-first<count[n]){hold>>>=n;bits-=n;return symbol[index+code-first]}
      index+=count[n];first=first+count[n]<<1;code<<=1;
    }
    throw new Error('Damaged model data');
  };
  const LENGTH=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const DISTANCE=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  const extra=(i,step)=>i<2*step?0:Math.floor(i/step)-1;
  let fixed,last;
  do{
    last=need(1);
    const type=need(2);
    if(type===0){
      at-=bits>>3;hold=bits=0;
      const n=src[at]|src[at+1]<<8;
      at+=4;out.set(src.subarray(at,at+n),pos);at+=n;pos+=n;
      continue;
    }
    let symbols,distances;
    if(type===1){
      fixed??=[table(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)),table(Array(30).fill(5))];
      [symbols,distances]=fixed;
    }else{
      const a=need(5)+257,b=need(5)+1,c=need(4)+4,order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
      const lengths=Array(19).fill(0);
      for(let i=0;i<c;i++)lengths[order[i]]=need(3);
      const codes=table(lengths),all=[];
      while(all.length<a+b){
        const k=read(codes);
        if(k<16){all.push(k);continue}
        const value=k===16?all[all.length-1]:0;
        for(let n=k===16?3+need(2):k===17?3+need(3):11+need(7);n;n--)all.push(value);
      }
      symbols=table(all.slice(0,a));distances=table(all.slice(a));
    }
    for(;;){
      const k=read(symbols);
      if(k<256){out[pos++]=k;continue}
      if(k===256)break;
      const i=k-257,n=LENGTH[i]+(i===28?0:need(extra(i,4)));
      const j=read(distances),back=DISTANCE[j]+need(extra(j,2));
      for(let q=0;q<n;q++,pos++)out[pos]=out[pos-back];
    }
  }while(!last);
  if(pos!==size)throw new Error('Damaged model data');
  return out;
}
const unpackedActors=new WeakMap();
// Returns {part:[parent,position,vertex bytes,index bytes,region bytes]}.
function actorParts(model){
  if(unpackedActors.has(model))return unpackedActors.get(model);
  const text=atob(model.data),packed=new Uint8Array(text.length);
  for(let i=0;i<text.length;i++)packed[i]=text.charCodeAt(i);
  const raw=inflateRaw(packed,model.size),result={},list=Object.entries(model.parts);
  let at=0;
  for(const [name,[parent,position,n]] of list){
    result[name]=[parent,position,'','',''];
    if(n)result[name][2]=new Uint8Array(12*n);
  }
  for(const [name,[,,n=0]] of list){
    const out=result[name][2];
    for(let k=0;k<3;k++){
      for(let v=0,value=0;v<n;v++){
        const e=raw[at+v]|raw[at+n+v]<<8;
        value+=e>>>1^-(e&1);
        out[12*v+2*k]=value;out[12*v+2*k+1]=value>>8;
      }
      at+=2*n;
    }
  }
  for(const offset of [6,9])for(const [name,[,,n=0]] of list){
    const out=result[name][2];
    for(let k=0;k<3;k++)for(let v=0,value=0;v<n;v++)out[12*v+offset+k]=value+=raw[at++];
  }
  for(const [name,[,,,n=0]] of list){
    if(!n)continue;
    const out=result[name][3]=new Uint8Array(2*n);
    for(let i=0,next=0;i<n;i++){
      const value=next-(raw[at+i]|raw[at+n+i]<<8)&65535;
      if(value>=next)next=value+1;
      out[2*i]=value;out[2*i+1]=value>>8;
    }
    at+=2*n;
  }
  for(const [name,[,,,,n=0]] of list){
    if(n)result[name][4]=raw.slice(at,at+n);
    at+=n;
  }
  unpackedActors.set(model,result);
  return result;
}
