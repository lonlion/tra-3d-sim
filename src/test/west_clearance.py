"""DBG 西部場景淨空。載入遊戲實際圖磚，沿兩條正線與可行駛側線逐段檢查模型面。"""
import argparse,json,sys,time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'H'))
from t import sync_playwright,launch

SCAN="""async ([ti,prefix,branch])=>{
  const D=W3._(),{TILES,PA,LI,THREE}=D;
  const dir=D.st.k,lo=Math.max(PA.S.c[0],ti*LI.TL),hi=Math.min(PA.S.L,(ti+1)*LI.TL);
  const T=D.T_of(dir,(lo+hi)/2);
  for(let i=0;;i++){
    W3.tick(T,48,0,.15);
    if(i>=3&&TILES.get(ti)?.state==='on')break;
    if(i>1800||W3.tileMessage(T))throw Error('圖磚 '+ti+' '+W3.tileMessage(T));
    if(i%3===0)await new Promise(resolve=>setTimeout(resolve,3));
  }
  const t=TILES.get(ti),O=t.o,buckets=new Map,hits=new Map;
  const id=(x,z)=>Math.floor(x/7)*8192+Math.floor(z/7);
  let count=0,missing=0;
  function station(S,k,f,key){
    const u=D.T_of(k,S),q=D.gat(k,u),o=f?.(u)??0;
    const x=q.gx-O[0]+q.nx*o,z=q.gz-O[1]+q.nz*o;
    const cell=id(x,z);
    if(!buckets.has(cell))buckets.set(cell,[]);
    buckets.get(cell).push([x,z,q.h,q.nx,q.nz,key,S]);
    count++;
  }
  // 串流會預讀前兩塊。遠景與跨線橋有可能落在相鄰圖磚，連同該處行車空間一併檢查。
  const reach=2*LI.TL+25;
  for(const k of ['S','N']){
    for(let s=Math.max(lo-reach,PA.S.c[0]);s<Math.min(hi+reach,PA.S.L);s+=.6)station(s,k,null,k);
  }
  for(const [name,[start,V]] of Object.entries(R3SIDE)){
    if(name[0]!==prefix)continue;
    const k=name[1]==='r'?'N':'S',off=__yard.sdOff(name);
    const [a,b]=[D.S_of(k,start),D.S_of(k,start+4*(V.length-1))].sort((x,y)=>x-y);
    for(let s=Math.max(lo-reach,a);s<Math.min(hi+reach,b);s+=.6)
      if(Math.abs(off(D.T_of(k,s)))>.15)station(s,k,off,name);
  }
  // 鶯歌、新豐站外支線是圖磚景物，沒有可行車的 R3SIDE。另取實際鋼軌折線作斷面。
  if(branch){
    const [points,h]=branch;
    for(let i=1;i<h.length;i++){
      const j=i*2,x=points[j-2],z=points[j-1],dx=points[j]-x,dz=points[j+1]-z,len=Math.hypot(dx,dz);
      for(let d=0;d<len;d+=.6){
        const u=d/len,X=x+dx*u,Z=z+dz*u,cell=id(X,Z);
        if(!buckets.has(cell))buckets.set(cell,[]);
        buckets.get(cell).push([X,Z,h[i-1]+(h[i]-h[i-1])*u,-dz/len,dx/len,'支線',i]);
        count++;
      }
    }
  }
  // 將跨越斷面的三角形切成線段，再以局部軌頂高度求它落在車體界限內的部分。
  function intersect(a,b,c,q,material){
    const [x,z,h,nx,nz,key,s]=q;
    const da=(a[0]-x)*nz-(a[2]-z)*nx,db=(b[0]-x)*nz-(b[2]-z)*nx,dc=(c[0]-x)*nz-(c[2]-z)*nx;
    if(da>0&&db>0&&dc>0||da<0&&db<0&&dc<0)return;
    const points=[];
    function clip(u,v,d,e){
      if(d*e>0||d===e)return;
      const f=d/(d-e);
      points.push([(u[0]+(v[0]-u[0])*f-x)*nx+(u[2]+(v[2]-u[2])*f-z)*nz,u[1]+(v[1]-u[1])*f-h]);
    }
    clip(a,b,da,db);clip(b,c,db,dc);clip(c,a,dc,da);
    if(points.length<2)return;
    points.sort((p,r)=>p[1]-r[1]);
    const [[o,y],[p,v]]=[points[0],points.at(-1)];
    if(v<.28||y>4.45)return;
    const left=o+(p-o)*Math.max(0,(.28-y)/(v-y||1)),right=p-(p-o)*Math.max(0,(v-4.45)/(v-y||1));
    const min=left*right<=0?0:Math.min(Math.abs(left),Math.abs(right));
    // 沿用 clr23.py 在低月台面上 1.48 m、上方 1.50 m 的車體包絡。
    if(min>=(v<1.12?1.48:1.5))return;
    const label=key+' '+material+' '+Math.floor(s/10)*10;
    const prev=hits.get(label);
    if(!prev||min<prev[2])hits.set(label,[key,material,+min.toFixed(2),+s.toFixed(2),+y.toFixed(2),+v.toFixed(2)]);
  }
  t.g.updateWorldMatrix(true,true);
  const local=t.g.matrixWorld.clone().invert();
  t.g.traverse(o=>{
    if(!o.geometry||o.isLineSegments||o.isSprite)return;
    const mat=Object.keys(D.M).find(k=>D.M[k]===o.material)||o.material.type;
    const {attributes:{position:pos},index}=o.geometry;
    if(!pos?.array||index&&!index.array){missing++;return}
    const tr=local.clone().multiply(o.matrixWorld);
    for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
      let m=tr;
      if(o.isInstancedMesh){m=new THREE.Matrix4();o.getMatrixAt(j,m);m.premultiply(tr)}
      const e=m.elements,V=i=>{
        const k=index?index.getX(i):i,x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k);
        return [e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];
      };
      for(let i=0;i<(index?index.count:pos.count);i+=3){
        const a=V(i),b=V(i+1),c=V(i+2),y0=Math.min(a[1],b[1],c[1]),y1=Math.max(a[1],b[1],c[1]);
        const x0=Math.min(a[0],b[0],c[0])-1.6,x1=Math.max(a[0],b[0],c[0])+1.6;
        const z0=Math.min(a[2],b[2],c[2])-1.6,z1=Math.max(a[2],b[2],c[2])+1.6;
        if(!Number.isFinite(x0+x1+y0+y1+z0+z1))throw Error('非有限頂點 '+ti+' '+mat);
        for(let bx=Math.floor(x0/7);bx<=Math.floor(x1/7);bx++)for(let bz=Math.floor(z0/7);bz<=Math.floor(z1/7);bz++){
          const list=buckets.get(bx*8192+bz);
          if(list)for(const q of list)if(q[0]>=x0&&q[0]<=x1&&q[1]>=z0&&q[1]<=z1&&q[2]+4.45>=y0&&q[2]+.28<=y1)intersect(a,b,c,q,mat);
        }
      }
    }
  });
  if(missing)throw Error('未取得幾何 '+missing);
  return [count,[...hits.values()]];
}"""

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reverse',action='store_true')
    parser.add_argument('--line',choices=['north','sea','cheng'])
    parser.add_argument('--output',type=Path)
    parser.add_argument('--tiles',type=int,nargs='*')
    args=parser.parse_args()
    failures=[];count=tiles=0;start=time.monotonic()
    with sync_playwright() as pw:
        b,p,err=launch(pw,400,240)
        try:
            p.set_default_timeout(90000)
            p.evaluate('window.__keep=1;W3.draw=()=>{}')
            for line,prefix in [('north','M'),('sea','C'),('cheng','J')]:
                if args.line and line!=args.line:continue
                lo,n=p.evaluate("id=>{__ll(id);const l=W3._().LI;return [l.first,l.NT]}",line+('~r' if args.reverse else ''))
                for i in range(lo,n):
                    if args.tiles and i not in args.tiles:continue
                    if not args.line and line=='sea' and i<329:continue
                    size,rows=p.evaluate(SCAN,[i,prefix]);count+=size;tiles+=1
                    failures.extend([[line,i,*v]for v in rows])
                    print(line,i,size,len(rows),rows[:2],flush=True)
                if args.output:args.output.write_text(json.dumps(failures,ensure_ascii=False))
        finally:b.close()
        assert not err,err[:6]
    print('圖磚',tiles,'斷面',count,'侵入群組',len(failures),'耗時',round(time.monotonic()-start,1))
    if failures:sys.exit(1)
if __name__=='__main__':main()
