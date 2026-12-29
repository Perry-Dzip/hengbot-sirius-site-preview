// Sirius GLB positions are integer quantized. Work in its bind space, never weld
// actual UV, material, or bone seams. All originals remain in their original order.
export function normalField(mesh, Vector3, creaseDegrees=28) {
  const geo=mesh.geometry, attr=geo.attributes, P=attr.position, N=attr.normal, ix=geo.index.array;
  const count=P.count, next=i=>i%3===2?i-2:i+1;
  const threshold=Math.cos(creaseDegrees*Math.PI/180);
  const weld=new Map(), edge=new Map(), twin=new Int32Array(ix.length).fill(-1);
  const same=new Int32Array(count), parent=new Int32Array(count);
  const F=new Float32Array(ix.length), sum=new Float32Array(3*count);
  const normal=new Float32Array(3*count);
  const a=new Vector3(), b=new Vector3(), c=new Vector3(), v=new Vector3(), w=new Vector3();
  const read=(dest,i)=>dest.fromBufferAttribute(P,i);
  const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};
  const join=(i,j)=>{parent[root(i)]=root(j)};
  // Use exact position and rigid skin identity. Coincident screws stay separate.
  for(let i=0;i<count;i++){
    const id=P.getX(i)+65536*(P.getY(i)+65536*P.getZ(i));
    if(!weld.has(id))weld.set(id,i);
    same[i]=weld.get(id);
    parent[i]=i;
  }
  const rigid=(i,j)=>attr.skinIndex.getX(i)===attr.skinIndex.getX(j)&&
    attr.skinWeight.getX(i)>.999&&attr.skinWeight.getX(j)>.999;
  for(let f=0;f<ix.length;f+=3){
    read(a,ix[f]);read(b,ix[f+1]);read(c,ix[f+2]);
    v.crossVectors(b.sub(a),c.sub(a)).normalize().toArray(F,f);
    for(let k=f;k<f+3;k++){
      const i=ix[k], j=ix[next(k)], u=same[i], z=same[j];
      if(u===z)continue;
      const key=Math.min(u,z)*count+Math.max(u,z);
      const other=edge.get(key);
      if(other===undefined){edge.set(key,k);continue}
      if(twin[other]!==-1||same[ix[other]]!==z)continue;
      const ii=ix[next(other)], jj=ix[other];
      if(!rigid(i,ii)||!rigid(j,jj))continue;
      twin[k]=other;twin[other]=k;
      if(v.dot(w.fromArray(F,other-other%3))>threshold){
        join(i,ii);join(j,jj);
      }
    }
  }
  // Angle weighting is independent of the diagonals of a cylinder's quad strips.
  for(let k=0;k<ix.length;k++){
    const i=ix[k], j=next(k);
    read(a,i);read(b,ix[j]).sub(a);read(c,ix[next(j)]).sub(a);
    const area2=v.crossVectors(b,c).length();
    const angle=Math.atan2(area2,b.dot(c))*Math.pow(area2,.36);
    const off=3*root(i), f=k-k%3;
    for(let t=0;t<3;t++)sum[off+t]+=F[f+t]*angle;
  }
  for(let i=0;i<count;i++){
    v.fromArray(sum,3*root(i));
    if(v.lengthSq()<1e-9)v.fromBufferAttribute(N,i);
    v.normalize().toArray(normal,3*i);
  }
  return {normal,twin};
}
