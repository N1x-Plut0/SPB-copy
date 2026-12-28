// Static city geometry in world metres. Only visit bins along the camera boom.
function cityClearance(){
  const bins=new Map(),size=6;
  const cell=x=>Math.floor(x/size);
  const key=(x,z)=>x+z*4096;
  function add(x0,z0,x1,z1,height,base=0,solid=false){
    const box={x0,z0,x1,z1,height,base,solid};
    for(let z=cell(z0);z<=cell(z1);z++)for(let x=cell(x0);x<=cell(x1);x++){
      const id=key(x,z);
      if(!bins.has(id))bins.set(id,[]);
      bins.get(id).push(box);
    }
    return box;
  }
  function facade(x,z,dx,dz,width,back,front,height,base=0){
    const a=x+dx*back,b=x+dx*front,c=z+dz*back,d=z+dz*front;
    const w=Math.abs(dz)*width*.5,h=Math.abs(dx)*width*.5;
    add(Math.min(a,b)-w,Math.min(c,d)-h,Math.max(a,b)+w,Math.max(c,d)+h,height,base,base<1.7);
  }
  function fits(x,z,r){
    for(let j=cell(z-r);j<=cell(z+r);j++)for(let i=cell(x-r);i<=cell(x+r);i++){
      const boxes=bins.get(key(i,j));
      if(!boxes)continue;
      for(const b of boxes){
        if(!b.solid||b.hidden)continue;
        const dx=Math.max(b.x0-x,0,x-b.x1),dz=Math.max(b.z0-z,0,z-b.z1);
        if(dx*dx+dz*dz<r*r)return false;
      }
    }
    return true;
  }
  // Intersect the complete segment against expanded boxes. The margin includes
  // the corners of the camera near plane, even when skimming along a facade.
  function limit(x,y,z,dx,dy,dz,length,r){
    const ex=x+dx*length,ez=z+dz*length;
    const i0=cell(Math.min(x,ex)-r),i1=cell(Math.max(x,ex)+r);
    const j0=cell(Math.min(z,ez)-r),j1=cell(Math.max(z,ez)+r);
    const ax=1/(dx||1e-12),ay=1/(dy||1e-12),az=1/(dz||1e-12);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const boxes=bins.get(key(i,j));
      if(!boxes)continue;
      for(const b of boxes){
        if(b.hidden)continue;
        const u=(b.x0-r-x)*ax,v=(b.x1+r-x)*ax;
        const p=(b.z0-r-z)*az,q=(b.z1+r-z)*az;
        const a=(b.base-r-y)*ay,c=(b.height+r-y)*ay;
        const start=Math.max(Math.min(u,v),Math.min(p,q),Math.min(a,c));
        const end=Math.min(Math.max(u,v),Math.max(p,q),Math.max(a,c));
        if(end>=start&&start>=0&&start<length)length=Math.max(0,start-.015);
      }
    }
    return length;
  }
  return {add,facade,fits,limit};
}
