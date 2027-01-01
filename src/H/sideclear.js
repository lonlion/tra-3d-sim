// 依實際行車的側線建立圖磚內索引。高架、地下段一併納入，不讓所在圖磚
// 的邊界切斷檢查。里程與號誌控制點不動，調整的是設備相對於軌道的橫距。
const sideClear=(()=>{
  const key=(x,z)=>Math.floor(x/12)*8192+Math.floor(z/12);
  function prepare(t){
    if(t.running)return;
    const segments=new Map(),paths=[];
    t.running={segments,paths};
    for(const [name,[first,values]] of Object.entries(R3SIDE)){
      const active=westKey==='L'?'J':westKey;
      if(active?name[0]!==active:/^[MCJ]/.test(name))continue;
      const k=name[1]==='f'?'S':'N';
      if(brOn&&name.includes('蘇澳新'))continue;
      const last=first+4*(values.length-1);
      if(last<T_of(k,k==='S'?t.s[0]:t.s[1])-120||first>T_of(k,k==='S'?t.s[1]:t.s[0])+120)continue;
      const line=[];
      for(let i=0;i<values.length;i++){
        const T=first+i*4,q=swp(gat(k,T),k,T),v=values[i]/100;
        const x=q.gx-t.o[0]+q.nx*v,z=q.gz-t.o[1]+q.nz*v;
        line.push([x,z,q.h]);
      }
      index(line);
    }
    // 西部副線旁的號誌和電箱也要查同高度的鋼軌，不列入行車路徑。
    for(const r of t.visibleRails||[])index(r.p.map(([x,z],i)=>[x,z,r.h[i]]),true);
    // 汐科往七堵時，左邊的第三股在圖磚 R 中，未必有列車取用的 R3SIDE。
    // 只索引同層的可見鋼軌，不寫入班表、行車進路或列車座標。
    if(t.s[0]>=672000&&t.s[0]<681600){
      for(const r of t.R){
        if(r.g||r.h||r.p.length<2)continue;
        index(r.p.map(([x,z])=>[x,z,0]),true);
      }
    }
    function index(line,scenery=false){
      if(!scenery)paths.push(line);
      for(let i=1;i<line.length;i++){
        const [a,b,h]=line[i-1],[x,z,y]=line[i];
        const u=x-a,w=z-b,len=Math.hypot(u,w);
        if(len<.001)continue;
        const seg=[a,b,h,u,w,y-h,len];
        const bx=Math.floor((a+x)/24),bz=Math.floor((b+z)/24);
        for(let j=-1;j<=1;j++)for(let l=-1;l<=1;l++){
          const id=(bx+j)*8192+bz+l;
          let list=segments.get(id);
          if(!list)segments.set(id,list=[]);
          list.push(seg);
        }
      }
    }
  }
  function query(t,x,z,level=null){
    const rows=t?.running?.segments.get(key(x,z));
    if(!rows)return null;
    let best=121,match=null;
    for(const [a,b,h,u,w,r,len] of rows){
      const f=Math.min(1,Math.max(0,((x-a)*u+(z-b)*w)/(len*len))),y=h+r*f;
      if(level!=null&&Math.abs(y-level)>1.2)continue;
      const dx=x-a-f*u,dz=z-b-f*w,d=dx*dx+dz*dz;
      if(d>=best)continue;
      best=d;match={x:dx,z:dz,d:Math.sqrt(d),y};
    }
    return match;
  }

  // 保持在同側，沿當地法線找最近可放置整組本體和支架的位置。
  function post(t,x,z,nx,nz,offset,gap,along=0){
    const q=query(t,x+nx*offset,z+nz*offset);
    if(!q||(!along&&q.d>=gap))return offset;
    const td=trackDist(t),dir=offset<0?-1:1;
    function safe(o){
      if(o*dir<1.68)return false;
      const X=x+nx*o,Z=z+nz*o;
      return td(X,Z)>=gap&&(!along||td(X+nx*along,Z+nz*along)>=gap);
    }
    if(safe(offset))return offset;
    for(let i=1;i<=110;i++)for(const d of [dir,-dir]){
      const v=offset+.1*i*d;
      if(safe(v))return v;
    }
    return offset;
  }
  function place(t,q,o,margin=.41,arm=0){
    return post(t,q.gx-t.o[0],q.gz-t.o[1],q.nx,q.nz,o,1.56+margin,arm);
  }
  function plant(x,y,z,w,h){
    const a=query(CTX?.d,x,z);
    return !!a&&a.d<w*.5+1.62&&y<a.y+4.55&&y+h>a.y+.21;
  }

  // 道岔沿線兩側的外緣。用各線與當地斷面的實際交點，避免把相鄰股道
  // 不同的弧長直接相減。跨層的橋與地下段各算各的淨空。
  function extent(t,x,z,nx,nz,level){
    let lo=Infinity,hi=-Infinity;
    for(const line of t.running.paths){
      let a=line[0],u=(a[0]-x)*nz-(a[1]-z)*nx;
      for(let i=1;i<line.length;i++){
        const b=line[i],v=(b[0]-x)*nz-(b[1]-z)*nx;
        if(u*v<=0&&u!==v){
          const f=u/(u-v),h=a[2]+(b[2]-a[2])*f;
          if(Math.abs(h-level)<1.2){
            const o=(a[0]+(b[0]-a[0])*f-x)*nx+(a[1]+(b[1]-a[1])*f-z)*nz;
            if(Math.abs(o)<40){lo=Math.min(lo,o);hi=Math.max(hi,o)}
          }
        }
        a=b;u=v;
      }
    }
    return [lo,hi];
  }
  // 橋側設備和欄杆共用橋面外緣。五堵站及汐止站的渡線不能用中正線加固定偏移。
  function width(t,a,b,o){
    if(!t.westWidth)return o;
    for(const [s,r] of t.westWidth)if(s>=a-1&&s<=b+1)o=Math.max(o,r);
    return o;
  }
  function bridgeSide(t,s,o){
    if(t.s[0]<676800||t.s[0]>=681600)return o;
    const row=LI.bw?.find(r=>s>=r[0]&&s<r[1]);
    if(!row)return o;
    return Math.max(o,width(t,row[0],row[1],row[3])-.35);
  }
  function outer(t,s,o,margin=2){
    if(!t.running?.paths.length)return o;
    const q=gat('S',s),[l,r]=extent(t,q.gx-t.o[0],q.gz-t.o[1],q.nx,q.nz,q.h);
    return o<0?Math.min(l-margin,o):Math.max(r+margin,o);
  }
  function trim(t,p,h){
    const q=query(t,p[0],p[2],h);
    if(q&&q.d>.1&&q.d<1.62){
      p[0]+=q.x*(1.62-q.d)/q.d;
      p[2]+=q.z*(1.62-q.d)/q.d;
    }
    return p;
  }

  // 路徑彎進月台端部時，把圖資裡過長的直線邊細分；月台、飾面與邊線一起內收。
  function rim(t){
    if(!t.running?.paths.length)return;
    for(const p of t.sec){
      if(!p||Math.abs(p[6])<.3)continue;
      const [l,r]=extent(t,p[0],p[1],p[2],p[3],p[6]);
      // 地下通道有 85 cm 電纜走道，高架有 25 cm 護牆。
      const gap=p[6]<0?2.66:2.12;
      p[4]=Math.min(p[4],l-gap);
      p[5]=Math.max(p[5],r+gap);
    }
    // 月台棚緣、燈帶和隔牆取自月台斷面，需和表面多邊形一起留出淨空。
    for(const c of t.can)for(const p of c.c)for(const j of [4,5]){
      const x=p[0]+p[2]*p[j],z=p[1]+p[3]*p[j],q=query(t,x,z,c.h);
      if(q&&q.d>.5&&q.d<1.7){
        const shift=(1.7-q.d)*(p[2]*q.x+p[3]*q.z)/q.d;
        if((j===4?1:-1)*shift>0)p[j]+=shift;
      }
    }
    for(const r of [...t.plat,...t.tact,...t.edge]){
      const out=[],p=r.p;
      for(let i=0;i<p.length;i++){
        const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1];
        const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/4));
        for(let j=0;j<n;j++){
          const x=a[0]+dx*j/n,z=a[1]+dz*j/n;
          const q=query(t,x,z,r.h);
          if(!q||q.d>2.1||q.d<.7){
            if(!j)out.push(a);
            continue;
          }
          const scale=Math.max(0,1.61-q.d)/q.d;
          out.push([x+scale*q.x,z+scale*q.z]);
        }
      }
      r.p=out;
    }
  }
  return {prepare,query,post,place,plant,rim,outer,trim,bridgeSide,width};
})();
