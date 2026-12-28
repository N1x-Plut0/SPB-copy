// One articulated umbrella for each traveller.
function createTailor(THREE) {
  function umbrella(u,shade,hero){
    const ribs=12, geo=new THREE.LatheGeometry([[.69,-.137],[.603,-.012],[.42,.106],[.18,.17],[0,.181]]
      .map(([x,y])=>new THREE.Vector2(x,y)),ribs*3);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++)if(i%5===0&&Math.floor(i/5)%3!==0)pos.setY(i,pos.getY(i)+.036);
    geo.computeVertexNormals();
    const mat=new THREE.MeshPhongMaterial({color:shade,flatShading:true,side:THREE.DoubleSide,specular:0x302532});
    const fabric=new THREE.Mesh(geo,mat);
    fabric.castShadow=true;
    u.add(fabric);
    const brass=new THREE.MeshLambertMaterial({color:0xbc864e});
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.011,.014,1.13,8),brass);
    stem.position.y=-.356;u.add(stem);
    u.position.set(.061,2.067,.085);
    u.rotation.set(-.21,0,.17);
    if(hero){
      const trim=new THREE.Group();
      for(let i=0;i<ribs;i++){
        const a=i*Math.PI*2/ribs;
        const path=new THREE.CatmullRomCurve3([[0,.185],[.18,.174],[.42,.11],[.603,-.008],[.69,-.133]]
          .map(([r,y])=>new THREE.Vector3(r*Math.sin(a),y,r*Math.cos(a))));
        trim.add(new THREE.Mesh(new THREE.TubeGeometry(path,8,.004,4,false),brass));
      }
      const tip=new THREE.Mesh(new THREE.CylinderGeometry(.011,.021,.115,8),brass);
      tip.position.y=.215;trim.add(tip);u.add(trim);
    }
  }
  return {umbrella};
}
