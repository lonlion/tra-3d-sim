// ===== 貨車（2026-12-29，分支 freight-cars）：只給測試頁和除錯版用，正式版不帶，選單和對向車都沒有 =====
// 全部自己畫：外形看維基共享資源和部落格照片，貼字、公司標誌都是照樣子用畫布重畫，沒有貼任何照片。尺寸來源見 src/SOURCES.md「貨車」。
// 座標：車頭朝 +z、軌面 y=0、公尺。s＝面對那一側車身時從車中心往右（右側 z=-s、左側 z=s，跟 e500n.js 一樣）。
// 用法：FRT.car('P35BH2000',{load:1,no:2044})、FRT.train([['P35BH2000',20,{load:1}]])、FRT.lod(車,距離)
const FRT=(()=>{
 const V3=THREE.Vector3,cc=h=>{if(Array.isArray(h))return h;const c=new THREE.Color(h);return[c.r,c.g,c.b]};
 let sd=1;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,seed=n=>{sd=n||1};
 // ---- 共用材質：頂點色 × 一張自己算的髒污灰階圖 ----
 let MAT,DM;const dirtTex=()=>{seed(77);const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#e9e9e9';g.fillRect(0,0,512,512);
  for(let i=0;i<700;i++){const x=rnd()*512,y=rnd()*512,r=10+rnd()*60,a=.01+rnd()*.022,q=rnd()<.5?0:255,G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,`rgba(${q},${q},${q},${a})`);G.addColorStop(1,`rgba(${q},${q},${q},0)`);g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)}
  for(let i=0;i<240;i++){const q=rnd()<.6?255:20;g.fillStyle=`rgba(${q},${q},${q},${.02+rnd()*.07})`;g.fillRect(rnd()*512,rnd()*512,.6+rnd()*2,20+rnd()*90)}
  for(let i=0;i<5000;i++){const q=rnd()<.5?255:0;g.fillStyle=`rgba(${q},${q},${q},${rnd()*.09})`;g.fillRect(rnd()*512,rnd()*512,1+rnd()*2,1+rnd()*2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
 // 石料：碎石子灰階圖
 let LM;const lmat=()=>{if(LM)return LM;seed(31);const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#8c8c8c';g.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const x=rnd()*256,y=rnd()*256,r=1.5+rnd()*4.5,v=Math.round(120+rnd()*135);for(const[dx,dy]of[[0,0],[256,0],[0,256],[-256,0],[0,-256]]){if(x+dx<-8||x+dx>264||y+dy<-8||y+dy>264)continue;g.fillStyle='rgba(30,30,30,.55)';g.beginPath();g.ellipse(x+dx+.8,y+dy+1,r,r*.75,rnd()*3,0,7);g.fill();g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.ellipse(x+dx,y+dy,r*.9,r*.68,rnd()*3,0,7);g.fill()}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return LM=new THREE.MeshLambertMaterial({vertexColors:true,map:t})};
 const mat=()=>MAT??=new THREE.MeshLambertMaterial({vertexColors:true,map:dirtTex(),side:THREE.DoubleSide});
 // ---- 造形 ----
 const K=()=>{const P=[],N=[],C=[],U=[],I=[];let oz=0,mz=1;const Z=z=>oz+mz*z;
  const tri=(v,n,c,idx)=>{const b=P.length/3,a=n.map(Math.abs);for(const p of v){P.push(...p);N.push(...n);C.push(...c);if(a[0]>=a[1]&&a[0]>=a[2])U.push(p[2]*.4,p[1]*.4);else if(a[1]>=a[2])U.push(p[2]*.4,p[0]*.4);else U.push(p[0]*.4,p[1]*.4)}for(const i of idx)I.push(b+i)};
  const nor=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l)};
  const o={P,N,C,I,at(z,m=1){oz=z;mz=m;return o},
   // 四邊形（點照順序繞）、多邊形
   Q(a,b,c,d,col){const v=[a,b,c,d].map(p=>[p[0],p[1],Z(p[2])]);tri(v,nor(...v),cc(col),[0,1,2,0,2,3])},
   F(L,col){const v=L.map(p=>[p[0],p[1],Z(p[2])]),ix=[];for(let i=1;i<v.length-1;i++)ix.push(0,i,i+1);tri(v,nor(v[0],v[1],v[2]),cc(col),ix)},
   // 方塊；skip：不畫的面（省面數）'t','b','l','r','f','k'
   B(x0,x1,y0,y1,z0,z1,col,skip=''){const c=cc(col);let a=Z(z0),b=Z(z1);if(a>b)[a,b]=[b,a];if(x0>x1)[x0,x1]=[x1,x0];const f=(k,v,n)=>{if(!skip.includes(k))tri(v,n,c,[0,1,2,0,2,3])};
    f('k',[[x1,y0,a],[x0,y0,a],[x0,y1,a],[x1,y1,a]],[0,0,-1]);f('f',[[x0,y0,b],[x1,y0,b],[x1,y1,b],[x0,y1,b]],[0,0,1]);f('l',[[x0,y0,a],[x0,y0,b],[x0,y1,b],[x0,y1,a]],[-1,0,0]);f('r',[[x1,y0,b],[x1,y0,a],[x1,y1,a],[x1,y1,b]],[1,0,0]);f('t',[[x0,y1,b],[x1,y1,b],[x1,y1,a],[x0,y1,a]],[0,1,0]);f('b',[[x0,y0,a],[x1,y0,a],[x1,y0,b],[x0,y0,b]],[0,-1,0])},
   // 任意方向的方條：w 粗細
   R(a,b,w,col,w2=w){const p=new V3(a[0],a[1],Z(a[2])),q=new V3(b[0],b[1],Z(b[2])),d=q.clone().sub(p).normalize(),u=(Math.abs(d.y)>.95?new V3(1,0,0):new V3(0,1,0)).cross(d).normalize(),v=d.clone().cross(u),c=cc(col),g=[];for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])g.push(u.clone().multiplyScalar(i*w/2).addScaledVector(v,j*w2/2));
    for(let i=0;i<4;i++){const j=(i+1)%4,A=[p.clone().add(g[i]),p.clone().add(g[j]),q.clone().add(g[j]),q.clone().add(g[i])].map(t=>[t.x,t.y,t.z]);tri(A,nor(A[0],A[1],A[2]),c,[0,1,2,0,2,3])}for(const e of[p,q]){const A=g.map(t=>{const k=e.clone().add(t);return[k.x,k.y,k.z]});tri(A,e===p?[-d.x,-d.y,-d.z]:[d.x,d.y,d.z],c,[0,1,2,0,2,3])}},
   L(pts,w,col){for(let i=1;i<pts.length;i++)o.R(pts[i-1],pts[i],w,col)},
   // 圓柱：ax 軸向 x／y／z，c 中心起點，h 長；cap 兩端
   Y(ax,x,y,z,r,h,col,n=12,cap=3,r1=r){const c=cc(col),k=ax=='x'?0:ax=='y'?1:2,zz=Z(z),hh=ax=='z'?h*mz:h,pt=(a,t,q)=>{const u=Math.cos(a)*q,v=Math.sin(a)*q;return k==0?[x+t,y+u,zz+v]:k==1?[x+u,y+t,zz+v]:[x+u,y+v,zz+t]},nn=a=>{const u=Math.cos(a),v=Math.sin(a);return k==0?[0,u,v]:k==1?[u,0,v]:[u,v,0]};
    const b=P.length/3;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;for(const[t,q]of[[0,r],[hh,r1]]){const p=pt(a,t,q);P.push(...p);N.push(...nn(a));C.push(...c);U.push(i/n*1.2,t*.4)}}for(let i=0;i<n;i++){const j=b+i*2;I.push(j,j+1,j+2,j+1,j+3,j+2)}
    for(const[f,t,q]of[[1,0,r],[2,hh,r1]])if(cap&f){const v=[];for(let i=0;i<n;i++)v.push(pt(i/n*Math.PI*2,t,q));const m=[0,0,0];m[k]=(f==1?-1:1)*(hh<0?-1:1);const ix=[];for(let i=1;i<n-1;i++)ix.push(0,i,i+1);tri(v,m,c,ix)}},
   // 側面輪廓板：O 外框、H 洞 [[s,y]…]，x0～x1 厚
   X(O,H,x0,x1,col,edge=col){const s=new THREE.Shape(O.map(p=>new THREE.Vector2(...p)));for(const h of H)s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));const g=new THREE.ShapeGeometry(s),a=g.attributes.position.array,ix=[...g.index.array];for(const x of[x0,x1]){const v=[];for(let i=0;i<a.length;i+=3)v.push([x,a[i+1],Z(a[i])]);tri(v,[Math.sign(x)*(Math.abs(x)==Math.max(Math.abs(x0),Math.abs(x1))?1:-1),0,0],cc(col),ix)}
    for(const q of[O,...H])for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length];o.Q([x0,p[1],p[0]],[x1,p[1],p[0]],[x1,r[1],r[0]],[x0,r[1],r[0]],edge)}},
   // f(x,y,z)→明暗倍率
   shade(f){for(let i=0;i<P.length;i+=3){const k=f(P[i],P[i+1],P[i+2]);C[i]*=k;C[i+1]*=k;C[i+2]*=k}return o},
   tint(col,f){const c=cc(col);for(let i=0;i<P.length;i+=3){const k=Math.max(0,Math.min(1,f(P[i],P[i+1],P[i+2])));for(let j=0;j<3;j++)C[i+j]+=(c[j]-C[i+j])*k}return o},
   geo(){// 繞向跟法線對齊（材質畫兩面，背面會把法線反過來）
    for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,u=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],w=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]];if((u[1]*w[2]-u[2]*w[1])*N[a]+(u[2]*w[0]-u[0]*w[2])*N[a+1]+(u[0]*w[1]-u[1]*w[0])*N[a+2]<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}};return o};
 // ---- 貼字：一張畫布全車種共用，字、標誌第一次用到才畫進去 ----
 const AW=2048,AH=2048,PX=190;let AC,AG,ax_=4,ay_=4,ah_=0;const LB={};
 const FONT='"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
 const cell=(k,w,h,f)=>{if(LB[k])return LB[k];if(!AC){AC=document.createElement('canvas');AC.width=AW;AC.height=AH;AG=AC.getContext('2d')}const W=Math.ceil(w*PX),H=Math.ceil(h*PX);if(ax_+W+4>AW){ax_=4;ay_+=ah_+4;ah_=0}if(ay_+H>AH)console.warn('貨車貼字圖滿了',k);const g=AG;g.save();g.beginPath();g.rect(ax_,ay_,W,H);g.clip();g.translate(ax_,ay_);g.scale(PX,PX);f(g,w,h);g.restore();const r=LB[k]={u0:ax_/AW,u1:(ax_+W)/AW,v0:1-(ay_+H)/AH,v1:1-ay_/AH,w,h};ax_+=W+4;ah_=Math.max(ah_,H);if(DM)DM.map.needsUpdate=true;return r};
 // 文字：h 字高、sp 字距倍率、v 直排
 const word=(t,h,col,o={})=>{const k='t|'+t+'|'+h+'|'+col+'|'+(o.sp||1)+(o.v?'v':'')+(o.w||700);if(LB[k])return LB[k];const m=document.createElement('canvas').getContext('2d');m.font=`${o.w||700} 100px ${FONT}`;const S=[...t],sp=o.sp||1,W=S.map(c=>o.v?1:m.measureText(c).width/100*sp);const tw=o.v?h*1.15:W.reduce((a,b)=>a+b,0)*h*1.0+h*.1,th=o.v?S.length*h*1.12:h*1.16;
  return cell(k,tw,th,g=>{g.fillStyle=col;g.textBaseline='middle';g.textAlign='center';g.scale(h/100,h/100);g.font=`${o.w||700} 100px ${FONT}`;if(o.v)S.forEach((c,i)=>g.fillText(c,57,(i+.52)*112));else{let x=5;S.forEach((c,i)=>{g.fillText(c,x+W[i]*50,61);x+=W[i]*100})}})};
 const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 const ART={
  // 高壓電警告牌
  warn:()=>cell('warn',.13,.2,(g,w,h)=>{g.fillStyle='#e8c21a';g.fillRect(0,0,w,h);g.strokeStyle='#c2281f';g.lineWidth=.014;g.beginPath();g.moveTo(.085,.02);g.lineTo(.045,.095);g.lineTo(.09,.085);g.lineTo(.045,.16);g.stroke()}),
  // 空的票插框、檢查日期框
  box:c=>cell('box'+c,.3,.15,(g,w,h)=>{g.strokeStyle=c;g.lineWidth=.016;g.strokeRect(.02,.02,w-.04,h-.04)}),
  sq:c=>cell('sq'+c,.15,.18,(g,w,h)=>{g.strokeStyle=c;g.lineWidth=.016;g.strokeRect(.02,.02,w-.04,h-.04)}),
  insp:c=>cell('insp'+c,.19,.19,(g,w,h)=>{g.strokeStyle=c;g.lineWidth=.012;g.strokeRect(.01,.01,w-.02,h-.02);g.fillStyle=c;for(const y of[.045,.085,.125])g.fillRect(.035,y,.12,.012)}),
  c1:c=>cell('c1'+c,.12,.12,(g,w,h)=>{g.strokeStyle=c;g.lineWidth=.01;g.beginPath();g.arc(.06,.06,.05,0,7);g.stroke();g.fillRect(.054,.03,.012,.06);g.fillStyle=c;g.fillRect(.055,.032,.011,.056)}),
  c2:c=>cell('c2'+c,.12,.12,(g,w,h)=>{g.strokeStyle=c;g.lineWidth=.01;g.beginPath();g.arc(.06,.06,.05,0,7);g.stroke();g.fillStyle=c;g.font=`700 .075px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.save();g.translate(.06,.063);g.scale(.01,.01);g.font=`700 7.5px ${FONT}`;g.fillText('2',0,0);g.restore()}),
  line:(w,c)=>cell('ln'+w+c,w,.03,(g,W,h)=>{g.fillStyle=c;g.fillRect(.01,.006,W-.02,.018)}),
  // 幸福水泥：屋形外框、圓圈裡一個「福」
  fu:(h,c)=>cell('fu'+h+c,h*1.1,h,(g)=>{g.scale(h,h);g.fillStyle=c;g.beginPath();g.moveTo(.55,0);g.lineTo(1.08,.36);g.lineTo(1.03,.46);g.lineTo(.55,.14);g.lineTo(.07,.46);g.lineTo(.02,.36);g.fill();g.beginPath();g.moveTo(.55,.2);g.lineTo(.98,.5);g.lineTo(.98,.99);g.lineTo(.12,.99);g.lineTo(.12,.5);g.fill();g.globalCompositeOperation='destination-out';g.lineWidth=.035;g.beginPath();g.arc(.55,.65,.27,0,7);g.stroke();g.translate(.55,.665);g.scale(.004,.004);g.font=`900 95px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('福',0,0)}),
  // 台泥舊標：圓角框裡三個相連的方塊
  tc0:(h,c)=>cell('tc0'+h+c,h,h,g=>{g.scale(h,h);g.strokeStyle=c;g.lineWidth=.05;rr(g,.04,.04,.92,.92,.27);g.stroke();g.lineWidth=.055;g.strokeRect(.41,.2,.18,.36);g.strokeRect(.23,.5,.2,.28);g.strokeRect(.57,.5,.2,.28)}),
  // 台泥 2016 前後：三個直橢圓
  tc1:(h,c)=>cell('tc1'+h+c,h*1.05,h,g=>{g.scale(h,h);g.strokeStyle=c;g.lineWidth=.085;for(const[x,y]of[[.525,.27],[.23,.73],[.82,.73]]){rr(g,x-.12,y-.2,.24,.4,.12);g.stroke()}}),
  // 台泥企業團：三圈相連的符號＋TCC
  tc2:(h,c)=>cell('tc2'+h+c,h*2.5,h,g=>{g.scale(h,h);g.strokeStyle=c;g.lineCap='round';g.lineWidth=.1;g.beginPath();g.arc(.2,.75,.14,0,7);g.stroke();g.beginPath();g.arc(.78,.75,.14,0,7);g.stroke();g.beginPath();g.moveTo(.34,.72);g.lineTo(.34,.24);g.arc(.48,.22,.14,Math.PI,0);g.lineTo(.62,.55);g.stroke();g.fillStyle=c;g.translate(1.72,.62);g.scale(.01,.01);g.font=`600 78px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText('TCC',0,4)})};
 ART.bow=c=>cell('bow'+c,.08,.05,(g,w,h)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.lineTo(w,h);g.lineTo(w,0);g.lineTo(0,h);g.fill()});ART.blk=c=>cell('blk'+c,.08,.13,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#b9bdbe';for(const y of[.025,.06,.095])g.fillRect(.015,y,.05,.012)});
 const dmat=()=>{if(!DM){const t=new THREE.CanvasTexture(AC);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;DM=new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}return DM};
 // 貼字幾何：L=[圖塊, s 中心, y 中心, 面]；面：1／-1 兩側，或 {x:f(y)} 斜面
 const decal=(L,X)=>{const P=[],N=[],U=[],I=[];for(const[r,s,y,e,z0,dx=0]of L){const b=P.length/3;if(z0===undefined){for(const[a,c,u,v]of[[-1,-1,r.u0,r.v0],[1,-1,r.u1,r.v0],[1,1,r.u1,r.v1],[-1,1,r.u0,r.v1]]){const yy=y+c*r.h/2;P.push(e*(X(yy)+dx+.006),yy,-e*(s+a*r.w/2));N.push(e,0,0);U.push(u,v)}}else for(const[a,c,u,v]of[[-1,-1,r.u0,r.v0],[1,-1,r.u1,r.v0],[1,1,r.u1,r.v1],[-1,1,r.u0,r.v1]]){P.push(e*(s+a*r.w/2),y+c*r.h/2,e*(typeof z0=='function'?z0(y+c*r.h/2):z0));N.push(0,0,e);U.push(u,v)}I.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
 // 一串字靠左排（車號用單字，所有車共用同一組字）
 const run=(t,h,col,s,y,e,sp=1,w=700,mid=1)=>{const G=[...t].map(c=>word(c,h,col,{w})),W=G.reduce((a,g)=>a+(g.w-h*.1)*sp,0);let x=mid?s-W/2:s;return G.map(g=>{const q=(g.w-h*.1)*sp,r=[g,x+q/2,y,e];x+=q;return r})};

 // 把一段字撐到照片上量的寬度：[字, 字高, 整段寬, 中心 s, 中心 y]；一個字一塊、所有車共用
 const fit=(t,h,wd,s,y,e,c,x)=>{const n=[...t].length,p=n>1?wd/(n-.3):wd;return[...t].map((g,i)=>{const r=word(g,h,c,{w:800}),w=t.length==1?wd:p*1.05;return[{...r,w:'1.I'.includes(g)?r.w:w},s-wd/2+p*(i+.35),y,e,...(x||[])]})};
 const shd=(c,m)=>[16,8,0].reduce((a,b)=>a|Math.min(255,Math.round((c>>b&255)*m))<<b,0);
 // ---- 走行部 ----
 const DUST=0x77736b,IRON=0x3b3834,DARK=0x1d1c1b,TREAD=0x5e5a54;
 const wheelset=(k,z,o={})=>{const r=o.r||.41,c=o.wc||0x55514b,n=o.lo?10:22;for(const e of[-1,1]){k.Y('x',e*.51,.0+r,z,r,e*.125,o.lo?c:TREAD,n,o.lo?2:0);if(!o.lo){k.Y('x',e*.485,r,z,r+.028,e*.028,TREAD,n,3);k.Y('x',e*.63,r,z,r*.86,e*.002,c,n,2);k.Y('x',e*.6,r,z,.12,e*.075,c,10,2)}}if(!o.lo)k.Y('x',-.5,r,z,.075,1,IRON,8,0)};
 // 三片式轉向架（鑄鋼側架、中央兩組圈簧）：石斗車、平車、敞車、篷車、水泥斗車都是這一類，照 P35BH2044、P35BH1519、35F1082 的正側面描
 const SF_O=[[-1.04,.665],[-1.06,.5],[-1.02,.29],[-.72,.29],[-.66,.33],[-.3,.115],[.3,.115],[.66,.33],[.72,.29],[1.02,.29],[1.06,.5],[1.04,.665]],SF_H=[[[-.62,.59],[-.68,.44],[-.32,.24],[-.28,.3],[-.28,.59]].map(p=>p),[[-.2,.165],[.2,.165],[.2,.6],[-.2,.6]],[[.62,.59],[.28,.59],[.28,.3],[.32,.24],[.68,.44]]];
 const bogie=(k,d,z,o={})=>{const wb=o.wb||1.65,f=wb/1.65,c=o.c||DUST,sc=L=>L.map(([a,b])=>[a*f,b]);
  if(o.lo){for(const s of[-1,1])k.at(z).Y('x',-.64,.41,s*wb/2,.41,1.28,0x4a4742,9,3);for(const e of[-1,1])k.at(z).F([[e*1.05,.66,-1.04*f],[e*1.05,.3,-1.0*f],[e*1.05,.12,0],[e*1.05,.3,1.0*f],[e*1.05,.66,1.04*f]],c);k.at(0);return}
  for(const s of[-1,1])wheelset(k,z+s*wb/2,o);
  for(const e of[-1,1]){k.at(z).X(sc(SF_O),SF_H.map(sc),e*.93,e*1.06,c,shd(c,.92));k.at(0);
   for(const s of[-1,1]){k.Y('x',e*.9,.41,z+s*wb/2,.115,e*.22,c,10,2);if(d){d.at(z+s*wb/2);d.B(e*1.02,e*1.1,.5,.6,-.13,.13,c);if(!o.dot)for(const a of[0,2.09,4.19])d.Y('x',e*1.12,.41+Math.cos(a)*.05,Math.sin(a)*.05,.026,e*.025,shd(c,1.6),6,2);d.at(0)}}
   // 圈簧、承樑端
   for(const s of[-.09,.09]){k.Y('x',e*.99,.0,0,.001,0,c,3,0);if(d)for(let i=0;i<5;i++)d.Y('y',e*1.0,.185+i*.055,z+s,.078,.03,shd(c,1.35),9,3,.078);k.Y('y',e*.99,.165,z+s,.055,.29,0x35322e,8,0)}
   k.B(e*.9,e*1.09,.455,.585,z-.17,z+.17,c);if(d)d.B(e*1.085,e*1.095,.49,.55,z-.11,z+.11,DARK)}
  k.B(-.95,.95,.4,.6,z-.16,z+.16,IRON);if(d)for(const s of[-1,1]){d.B(-.72,.72,.3,.36,z+s*.36-.03,z+s*.36+.03,IRON);for(const e of[-1,1])d.B(e*.5,e*.62,.27,.56,z+s*(wb/2-.47)-.03,z+s*(wb/2-.47)+.03,0x4a4039)}};
 // 自動連結器、開放軟管。z：連結面，dir：朝外
 const coupler=(k,d,z,dir,o={})=>{const c=o.c||0x45423e,y=.88;k.at(z,dir);k.B(-.09,.09,y-.1,y+.1,-.5,-.17,c);k.B(-.15,.15,y-.14,y+.14,-.2,-.06,c);k.B(-.15,-.03,y-.13,y+.13,-.06,.05,c);k.B(.05,.14,y-.11,y+.11,-.06,.02,c);
  if(d){d.at(z,dir);d.B(-.2,.2,y-.2,y-.12,-.42,-.32,IRON);d.L([[.3,.82,-.45],[.32,.74,-.25],[.33,.52,-.12],[.3,.42,-.04],[.24,.42,.0]],.036,DARK);d.R([.28,.84,-.5],[.3,.84,-.42],.05,0xb23a2a);d.L([[-.95,.74,-.42],[-.45,.74,-.42],[-.18,.86,-.3],[-.1,1.02,-.12]],.022,IRON);d.R([-.95,.74,-.42],[-.95,.56,-.36],.022,IRON);d.at(0)}k.at(0)};
 // 手軔輪：軸向 ax，中心 x,y,z
 const brakeWheel=(d,ax,x,y,z,r,c)=>{const n=16,p=(a,q)=>ax=='x'?[x,y+Math.cos(a)*q,z+Math.sin(a)*q]:ax=='z'?[x+Math.cos(a)*q,y+Math.sin(a)*q,z]:[x+Math.cos(a)*q,y,z+Math.sin(a)*q];for(let i=0;i<n;i++)d.R(p(i/n*6.2832,r),p((i+1)/n*6.2832,r),.03,c);for(let i=0;i<5;i++)d.R(p(i*1.2566,.02),p(i*1.2566,r),.022,c);d.Y(ax,...(ax=='x'?[x-.03,y,z]:ax=='y'?[x,y-.03,z]:[x,y,z-.03]),.045,.06,c,8)};
 // 煞車缸、風缸、三動閥、主管（底架下）
 const airgear=(k,d,z,o={})=>{const y=o.y||.62,c=o.c||0x4a4641;k.Y('z',-.52,y,z-.62,.17,.5,c,12);k.Y('z',.45,y-.02,z-.35,.15,.72,c,12);if(d){d.B(-.1,.12,y-.12,y+.12,z+.2,z+.42,c);d.R([-.52,y,z-.12],[-.52,y,z+.5],.045,IRON);d.R([-.52,y,z+.5],[.1,y,z+.72],.05,IRON);d.B(.75,.95,y-.2,y+.02,z-.1,z+.12,c);d.R([.95,y-.08,z],[1.15,y-.08,z],.025,0xc9c6bd)}};
 const pipe=(d,L,y=.72)=>{for(const x of[.3])d.R([x,y,-L/2+.3],[x,y,L/2-.3],.034,IRON)};
 // 扶手（面在 x=±X，s0～s1 橫桿或直桿）
 const grab=(d,x,e,p,q,c)=>{const t=.06;d.L([[e*x,p[1],p[0]],[e*(x+t),p[1],p[0]],[e*(x+t),q[1],q[0]],[e*x,q[1],q[0]]],.019,c)};

 // ---- 石斗車、黏土斗車：上半固定側板、下半兩片往外開的側卸底門（上緣鉸鏈），斗內一道縱向人字脊 ----
 // 尺寸都是照片估的（P35BH2044 近正側面照，用軸距 1.65 m 當尺；連結器中心量出 0.87 m，跟標準 0.88 m 相符）
 const HOP={L:10.5,B:9.5,bc:6.06,hw:1.32,yT:2.34,yS:1.5,yD:1.37,yB:.69,xb:1.1,g:.23};
 const hopper=o=>{const H={...HOP,...o.H},k=K(),d=K(),l=K(),{B:Lb,hw,yT,yS,yD,yB,xb,g}=H,h=Lb/2,c=o.body,mx=(a,b,k)=>{const p=cc(a),q=cc(b);return p.map((v,i)=>v+(q[i]-v)*k)},ci=cc(o.inner).map(v=>v*.8),cl=cc(o.inner).map(v=>v*.55),cr=mx(c,o.dust||0x9a958a,o.rb??.2),cd=o.under,lnc=shd(o.body,.72),ce=mx(o.end||c,o.dust||0x9a958a,o.dE||.12),dX=y=>hw-.03-(hw-.03-xb)*(yD-y)/(yD-yB);
  for(const e of[-1,1]){
   // 上側板（外、內）、上緣角鋼、鉸鏈樑
   k.Q([e*hw,yS,-h],[e*hw,yS,h],[e*hw,yT,h],[e*hw,yT,-h],c);k.Q([e*(hw-.012),yS-.03,-h],[e*(hw-.012),yS-.03,h],[e*(hw-.012),yT,h],[e*(hw-.012),yT,-h],ci);
   k.B(e*(hw-.03),e*(hw+.055),yT-.045,yT+.012,-h,h,o.rim||c);k.B(e*(hw-.05),e*(hw+.045),yS-.035,yS+.02,-h,h,cr);k.B(e*(hw-.12),e*(hw-.05),yD-.02,yS-.03,-h,h,o.beam||DARK);
   for(const s of o.ribU)k.B(e*hw,e*(hw+.055),yS+.02,yT-.045,s-.014,s+.014,cr,'l');for(const s of o.ribU)for(const t of[-1,1])k.Q([e*(hw+.004),yS+.02,s+t*.018],[e*(hw+.004),yS+.02,s+t*.034],[e*(hw+.004),yT-.05,s+t*.034],[e*(hw+.004),yT-.05,s+t*.018],lnc);
   // 底門：兩片，外緣框、肋、下緣角鋼
   for(const a of[-1,1]){const z0=a*.012,z1=a*(h-.02);k.Q([e*dX(yB),yB,z0],[e*dX(yB),yB,z1],[e*dX(yD),yD,z1],[e*dX(yD),yD,z0],c);
    k.Q([e*(dX(yB)-.015),yB,z0],[e*(dX(yB)-.015),yB,z1],[e*(dX(yD)-.015),yD,z1],[e*(dX(yD)-.015),yD,z0],cl);
    k.B(e*(dX(yD)-.02),e*(dX(yD)+.075),yD-.012,yD+.012,z0,z1,cr);k.B(e*(dX(yB)-.03),e*(dX(yB)+.09),yB-.02,yB+.012,z0,z1,cr);
    for(const s of[.03,...o.ribD,h-.045]){const z=a*s,w=.01,A=[[dX(yD),yD],[dX(yD)+.065,yD],[dX(yB)+.08,yB],[dX(yB),yB]];for(const t of[-w,w])k.F(A.map(p=>[e*p[0],p[1],z+t]),cr);for(const t of[-1,1])k.Q([e*(dX(yB)+.004),yB+.01,z+t*.012],[e*(dX(yB)+.004),yB+.01,z+t*.03],[e*(dX(yD)+.004),yD-.01,z+t*.03],[e*(dX(yD)+.004),yD-.01,z+t*.012],lnc);k.Q([e*A[1][0],yD,z-w],[e*A[1][0],yD,z+w],[e*A[2][0],yB,z+w],[e*A[2][0],yB,z-w],cr)}}
   // 鉸鏈座
   for(const s of o.hinge){k.B(e*(hw-.03),e*(hw+.06),yD+.0,yS-.03,s-.045,s+.045,o.hc||DARK);d.B(e*(hw+.0),e*(hw+.075),yD+.02,yD+.09,s-.03,s+.03,o.hc||DARK);d.B(e*(hw+.0),e*(hw+.07),yS+.018,yS+.035,s-.1,s+.1,c)}
   // 端部扶手、腳踏
   for(const s of[-1,1]){const z=s*(h-.22);grab(d,hw,e,[z-.16,yS+.22],[z+.16,yS+.22],o.hr||c);grab(d,hw,e,[s*(h-.025),yT-.38],[s*(h-.025),yT-.1],o.hr||c);for(const y of[yD-.13,yD-.4])grab(d,dX(y),e,[z-.17,y],[z+.17,y],o.hr||c);d.L([[e*1.16,yB,z-.13],[e*1.16,yB-.27,z-.13],[e*1.16,yB-.27,z+.13],[e*1.16,yB,z+.13]],.024,o.st||cd)}}
  // 端板：中間高、兩角斜下來；外面兩根立柱、橫樑
  for(const a of[-1,1]){const z=a*h,x1=hw-.5,E=(q,r)=>[[-hw,yS-.08],[-xb-.03,yB],[xb+.03,yB],[hw,yS-.08],[hw,yT],[x1,yT+g],[-x1,yT+g],[-hw,yT]].map(p=>[p[0],p[1],q]);k.F(E(z),ce);k.F(E(z-a*.014),ci);
   for(const e of[-1,1]){k.R([e*hw,yT+.0,z],[e*x1,yT+g,z],.05,o.rim||ce);k.B(e*.45-.04,e*.45+.04,yB,yT+g,z,z+a*.1,ce);k.B(e*(hw-.16),e*(hw-.02),.52,1.08,z,z+a*.16,ce)}
   k.B(-x1,x1,yT+g-.03,yT+g+.02,z-a*.02,z+a*.05,o.rim||ce);k.B(-1.15,1.15,yS+.1,yS+.16,z,z+a*.12,ce);k.B(-1.12,1.12,.76,1.02,z-a*.1,z+a*.17,ce);d.B(-.6,.6,1.12,1.16,z+a*.1,z+a*.36,ce);
   coupler(k,d,a*H.L/2,a,{c:o.cp})}
  // 人字脊、三角隔板（P35BH1413 斗內照片）
  const ry=1.6;for(const e of[-1,1])k.Q([0,ry,-h],[0,ry,h],[e*(xb-.05),yB+.02,h],[e*(xb-.05),yB+.02,-h],o.floor||ci);
  for(const s of o.ribU)for(const e of[-1,1])k.F([[e*(hw-.02),yT-.1,s],[e*(hw-.02),yS-.03,s],[e*(xb-.02),yB+.05,s],[e*.5,yB+.6,s]],ci);
  // 中樑、枕樑、煞車
  k.B(-.17,.17,.7,1.0,-h,h,cd);for(const a of[-1,1])k.B(-1.0,1.0,.62,.78,a*H.bc/2-.18,a*H.bc/2+.18,cd);
  for(const a of[-1,1])bogie(k,d,a*H.bc/2,{c:o.bg,wc:o.wc});airgear(k,d,.65,{c:shd(o.bg,.9)});pipe(d,Lb,.6);
  // ①端（z=-h）：平台、斜撐、設備箱、手軔。台泥車是直立搖把（P35BH1519），幸福車是高處的圓輪、輪面朝側（P35BH2112、2205、2213）
  {const z=-h,yp=o.hb=='w'?yS-.03:yS+.2,xp=-.42;k.B(-.98,.2,yp-.03,yp+.015,z-.46,z-.02,ce);for(const x of[-.9,.12])d.R([x,yp-.03,z-.42],[x,yp-.36,z-.03],.03,ce);
   k.B(-1.16,-.72,.5,1.03,z-.5,z-.17,ce);k.B(-1.18,-.7,1.0,1.045,z-.52,z-.15,ce);d.B(-1.06,-.82,.72,.92,z-.515,z-.495,shd(o.body,.8));d.L([[-1.19,.98,z-.34],[-1.23,.9,z-.3],[-1.22,.66,z-.2],[-1.1,.6,z-.1]],.03,ce);
   if(o.hb=='w'){const y=yT+g-.2;d.B(xp-.13,xp+.13,y-.1,y+.1,z-.24,z-.02,ce);d.R([xp-.3,y,z-.3],[xp+.1,y,z-.3],.04,IRON);k.at(0);brakeWheel(d,'x',xp-.3,y,z-.34,.225,0x3f4143);d.R([xp,y-.1,z-.2],[xp,yp,z-.2],.022,IRON);
    // 另一端②側車身旁的白圓輪（P35BH2020、2109、30BH1017）
    d.at(h,1);d.B(.95,1.25,1.3,1.36,0,.3,ce);d.B(1.0,1.14,1.36,1.72,.1,.22,ce);d.at(0);brakeWheel(d,'x',1.27,1.72-(2.34-yT),h+.28,.225,0xc9c7c0);d.R([1.1,1.72-(2.34-yT),h+.28],[1.27,1.72-(2.34-yT),h+.28],.035,IRON)}
   else{d.R([xp,.95,z-.26],[xp,yT+g+.1,z-.26],.07,ce);d.B(xp-.09,xp+.09,yT+g-.12,yT+g-.04,z-.3,z,ce);d.R([xp,yT+g+.08,z-.26],[xp,yT+g+.24,z-.26],.04,ce);d.R([xp+.1,yT+g+.17,z-.26],[xp-.13,yT+g+.21,z-.26],.028,ce);d.R([xp-.13,yT+g+.21,z-.26],[xp-.15,yT+g+.38,z-.26],.028,ce)}}
  // 車端斜角上的扶手
  for(const a of[-1,1])for(const e of[-1,1])d.L([[e*(hw-.1),yT+.05,a*h],[e*(hw-.08),yT+.1,a*(h+.07)],[e*(hw-.42),yT+g-.02,a*(h+.07)],[e*(hw-.44),yT+g-.06,a*h]],.019,o.hr||ce);
  d.R([1.2,1.0,-h-.14],[1.22,1.32,-h-.14],.03,0xd8d6cf);
  // 遠看用
  {const q=l;for(const e of[-1,1]){q.Q([e*hw,yS,-h],[e*hw,yS,h],[e*hw,yT,h],[e*hw,yT,-h],c);q.Q([e*xb,yB,-h],[e*xb,yB,h],[e*hw,yS,h],[e*hw,yS,-h],c);q.Q([0,ry,-h],[0,ry,h],[e*hw,yS-.1,h],[e*hw,yS-.1,-h],cl);
    const x=hw+.03,w=.022;for(const s of o.ribU)q.Q([e*x,yS,s-w],[e*x,yS,s+w],[e*x,yT,s+w],[e*x,yT,s-w],cr);for(const a of[-1,1])for(const s of o.ribD)q.Q([e*(xb+.05),yB,a*s-w],[e*(xb+.05),yB,a*s+w],[e*x,yS,a*s+w],[e*x,yS,a*s-w],cr);q.Q([e*x,yD-.02,-h],[e*x,yD-.02,h],[e*x,yS+.02,h],[e*x,yS+.02,-h],o.beam||DARK);q.Q([e*x,yT-.05,-h],[e*x,yT-.05,h],[e*x,yT+.01,h],[e*x,yT+.01,-h],o.rim||c)}
   for(const a of[-1,1]){q.F([[-hw,yS],[-xb,yB],[xb,yB],[hw,yS],[hw,yT],[hw-.5,yT+g],[.5-hw,yT+g],[-hw,yT]].map(p=>[p[0],p[1],a*h]),ce);q.B(-.12,.12,.76,1.0,a*h,a*H.L/2,cd);bogie(q,null,a*H.bc/2,{lo:1,c:o.bg})}}
  const sh=(x,y,z)=>y<.62?.86:Math.abs(x)>1&&y<yD-.01&&y>yB?.86:1;
  k.shade(sh);l.shade(sh);for(const q of[k,d,l])q.tint(o.dust||0x9a958a,(x,y,z)=>(Math.abs(z)>h+.004?o.dE||.12:0)+(y<yD&&y>.6?(o.dD||.08)*(1-(y-.6)/.8):0)+(y<.7?o.dB||.12:0));
  return{hi:k,near:d,lo:l,X:y=>y>yS?hw:dX(y)}};
 // 斗車裡的料：每 1/3 車長一堆
 const heap=(o)=>{const H=HOP,nx=o.nx||8,nz=o.nz||36,h=(o.h||H.B/2)-.03,w=(o.w||H.hw)-.02,n=o.n||3,P=[],C=[],U=[],I=[],c=cc(o.c);seed(o.seed||5);for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/nz*2-1,p=Math.abs(n%2?Math.cos(v*Math.PI*n/2):Math.sin(v*Math.PI*n/2)),e=Math.max(0,1-Math.pow(Math.abs(v),10)),y=(o.y||H.yT)-(o.low||.12)+(o.up||.34)*(1-Math.pow(Math.abs(u),1.7))*(.45+.55*p)*e+(rnd()-.5)*(o.rough||.05),m=(.86+rnd()*.24)*1.25;P.push(u*w,y,v*h);U.push(v*h*.4,u*w*.4);C.push(...c.map(x=>x*m));if(j<nz&&i<nx){const q=j*(nx+1)+i;I.push(q,q+nx+1,q+nx+2,q,q+nx+2,q+1)}}
  return{geo(){const g=new THREE.BufferGeometry;for(const[k,a,d]of[['position',P,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,d));g.setIndex(I);g.computeVertexNormals();return g}}};

 // ---- 車種表：尺寸、重量、來源另列在 ref/freight.json ----
 const RU=[-3.5,-1.31,1.29,3.46],RD=[1.1,1.98,2.84,3.68],HG=[-4.5,-3.66,-2.83,-1.95,-1.12,-.28,.28,1.12,1.95,2.83,3.66,4.5];
 const RU2=[-3.42,-2.28,-1.14,0,1.14,2.28,3.42],RD2=[1.14,2.2,3.0,3.8];
 const RT=[-3.33,-1.29,1.29,3.33],LUCKY={body:0x312f31,inner:0x4a443d,under:0x32302d,floor:0x5a534a,bg:0x504e4b,wc:0x35332f,hb:'w',dE:.12,ribU:RU,ribD:RD,hinge:HG},TCC={body:0xb7beb8,inner:0x7d4a40,under:0x57534c,beam:0x7d827c,floor:0x6d5046,rim:0xa9aea8,hc:0x24221f,bg:0x8f938c,wc:0x5a5750,cp:0x5c5a54,hr:0xb9beb8,st:0xb9beb8,end:0x9da39d,ribU:RT,ribD:RD,hinge:HG,dust:0x7d776b,dD:.12},TCCK={body:0x23242a,inner:0x4c443c,under:0x35332f,floor:0x7a6d5b,bg:0x45433f,wc:0x393733,ribU:RT,ribD:RD,hinge:HG,dE:.16};
 const W='#e8e6df',KK='#2a2b2e',RED='#b5382c';
 // 石斗車車側字，照正側面照的位置
 // 兩側不一樣（照片對出來的）：①在一側的左端、②在另一側的右端，是同一個車端；檢查標、形式的位置兩側也不同。e=1 是②側
 const hopDecals=(t,no,e)=>{const y1=1.98,T0=TYPES[t],T={...T0,...(T0.ov||{})[no]},L=[],tcc=T.lv=='tcc',q=tcc||T.lv=='tcc1'?KK:W,p=t.match(/^P?\d+[A-Z]+/)[0],ph=T.ph,ty=T.form,two=e>0;
  const N1=(x,cap,wd,s,y,c)=>L.push(...fit(x,cap/.73,wd,s,y,e,c)),C1=(x,cap,wd,s,y,c)=>L.push(...fit(x,cap/.9,wd,s,y,e,c)),put=(r,s,y)=>L.push([r,s,y,e]);
  const ta=T.tare==Math.round(T.tare)&&T.lv=='lucky2'?T.tare+'':T.tare.toFixed(2),fc=q==KK?'#5a5d5b':'#55555a';
  const wts=(s,y,dy=.095)=>{C1('重'+T.wt[0],.075,.215,s,y,q);C1('空'+T.wt[1],.075,.215,s,y-dy,q)},ln=(c,y,...a)=>{for(const[u,v]of a)put(ART.line(+(v-u).toFixed(2),c),(u+v)/2,y)};
  // 右端那組小標：i 檢查標、m 小框、b 蝴蝶形、k 白牌、d 黑點、s 票插框、w 白色票卡
  const marks=o=>{for(const[n,s,y]of o)put(n=='i'?ART.insq(q):n=='m'?ART.mini(q):n=='b'?ART.bow(q):n=='k'?ART.tkt(q==KK?'#f4f5f2':W,.05,.075):n=='d'?ART.tkt(KK,.035,.035):n=='w'?ART.tkt('#ece9e2',.12,.16):ART.sq(fc),s,y)};
  // 軸蓋的白色三角框（P35BH2044、P35AH1012、30BH1017 都有）
  const axw=(bc,yD,yB)=>{for(const x of FRT.axl(bc,0,0,'#c9c8c4')(e)){x[5]-=1.29-.19*(yD-x[2])/(yD-yB);L.push(x)}};
  if(T.lv=='tra'){put(ART.warn(),-4.41,1.95);put(ART.warn(),4.42,2.04);put(word('禁止攀登',.11,W,{v:1}),-4.66,1.89);put(word('禁止攀登',.11,W,{v:1}),4.64,1.93);
   C1('皮重16.74公噸',.075,.72,-4.0,1.755,W);C1('載重30.00公噸',.075,.72,-4.0,1.655,W);C1('容積22.22立方公尺',.07,.88,-3.97,1.52,W);put(ART.box(fc),-2.47,1.605);put(ART.sq(fc),-1.535,1.61);wts(-1.96,1.71,.105);
   if(no){N1(p,.105,.44,-.15,1.95,W);N1(''+no,.175,.65,-.12,1.74,W)}C1(ph,.06,.255,.255,1.95,W);C1('形式1000',.075,.58,3.96,1.86,W);marks([['b',3.42,1.53],['k',3.535,1.55],['m',3.64,1.55],['i',3.82,1.6],['w',4.05,1.6]]);if(two)put(ART.c2(W),4.41,1.55);else put(ART.c1(W),-4.55,1.53);axw(6.2,1.31,.6);return L}
  put(ART.warn(),q==KK?-4.36:-4.4,2.09);put(ART.warn(),4.3,2.1);put(word('禁止攀登',.115,q,{v:1}),-4.57,1.95);put(word('禁止攀登',.115,q,{v:1}),4.54,1.95);
  if(T.lv=='lucky2'){put(ART.fu(.42,'#b0281f'),-3.92,1.98);put(word(`皮重 ${ta} 公噸`,.075,W),-3.9,1.7);put(word(`載重 ${T.cap} 公噸`,.075,W),-3.9,1.6);put(word('幸福水　泥公司',.14,'#8f8c84'),.0,2.15);if(no){L.push(...run(p,.115,W,-.72,1.88,e));L.push(...run(''+no,.125,W,-.72,1.73,e,1.08))}put(word(ph,.055,W),-.33,1.88);put(word('重 '+T.wt[0],.07,W),.65,1.85);put(word('空 '+T.wt[1],.07,W),.65,1.76);put(ART.tkt('#e4e2dc',.2,.13),-2.8,1.7);put(ART.sq(fc),-2.4,1.7);put(ART.tkt('#b0281f',.09,.12),-1.86,1.7);put(word('形式 2200',.075,W),3.75,2.12);if(no)L.push(...run(p+no,.09,W,3.95,1.68,e));put(ART.insp(W),2.85,1.72);if(!two)put(ART.c1(W),-4.55,1.6);else put(ART.c2(W),4.6,1.6);return L}
  C1(`皮重${ta}公噸`,.075,.64,-3.87,1.72,q);C1(`載重${T.c0?T.cap.toFixed(2):T.cap}公噸`,.075,T.c0?.64:.55,T.c0?-3.87:-3.91,1.61,q);if(!two)put(ART.c1(q),-4.29,1.6);
  if(T.lv=='lucky'){put(ART.fu(.4,'#a5301f'),-3.74,2.02);C1('司公泥水福幸',.17,1.76,-2.38,1.695,W);if(no){N1(p,.095,.62,-.02,1.9,W);N1(''+no,.175,.62,.02,1.69,W)}C1(ph,.06,.3,.47,1.9,W);put(ART.box(fc),-1.03,1.68);put(ART.sq(fc),-.72,1.68);
   if(T.low)wts(T.low,1.12,.085);else wts(.62,1.78,.12);
   if(ty==2100){ln('#e6e4dd',2.17,[-3.2,-1.5],[-1.1,1.05],[1.55,3.1]);C1('形式2100',.075,.44,3.98,1.87,W);marks([['m',3.5,1.84],['k',3.5,1.58],['s',3.65,1.66],['i',4.0,1.64]]);if(two)put(ART.c2(W),4.2,1.58)}
   else{ln('#e6e4dd',2.18,[-3.36,-1.4],[-1.18,1.2],[1.4,3.36],[3.55,4.1]);
    if(two){C1('形式2000',.075,.44,3.98,1.86,W);marks([['k',3.62,1.58],['s',3.78,1.63],['m',3.94,1.67],['b',3.93,1.56],['i',4.11,1.63]]);put(ART.c2(W),4.27,1.58)}
    else if(no==2044){C1('形式2000',.075,.44,3.885,1.74,W);marks([['b',2.58,1.58],['i',2.74,1.68],['m',2.91,1.74],['k',2.91,1.62],['s',3.1,1.68]])}
    else{C1('形式2000',.075,.44,3.88,1.86,W);marks([['i',3.68,1.63],['m',3.85,1.68],['b',3.85,1.56],['s',4.02,1.64]])}}
   axw(HOP.bc,HOP.yD,HOP.yB);return L}
  if(T.lv=='tcc0'){put(ART.tc0(.52,W),-2.93,1.95);if(no){N1(p,.1,.58,-.07,2.13,W);N1(''+no,.17,.51,0,1.95,W)}C1(ph,.06,.3,.46,2.13,W);C1('司公泥水灣臺',.16,1.6,-.03,1.655,W);put(ART.box(fc),-2.16,1.68);put(ART.sq(fc),-1.45,1.67);wts(-1.77,1.72,.095);
   if(ph==zh.BH)ln('#e6e4dd',2.17,[-3.82,-3.36],[-2.15,-1.32],[-1.18,-.61],[.72,1.24],[1.35,3.28],[3.42,3.95]);
   C1('形式'+ty,.075,.45,3.73,1.85,W);marks([['b',3.37,1.67],['k',3.45,1.6],['m',3.56,1.61],['i',3.74,1.65],['s',3.95,1.66]]);if(two)put(ART.c2(W),4.15,1.58);axw(HOP.bc,HOP.yD,HOP.yB);return L}
  // 灰白車
  const rl='#a8392e',o1=tcc?ph==zh.AH:0;if(no){if(tcc){N1(p,.115,.5,-.14,2.14,KK);N1(''+no,.205,.755,.01,1.94,KK)}else{N1(p,.105,.55,-.25,2.14,KK);N1(''+no,.17,.5,-.12,1.96,KK)}}C1(ph,.06,.32,tcc?.29:.2,2.14,KK);
  const bx=tcc?[-2.07,-1.74,-1.46]:ty==1300?[-2.65,-2.06,-1.555]:[-2.26,-1.86,-1.57];put(ART.box(fc),bx[0],1.66);wts(bx[1],1.74,.1);put(ART.sq(fc),bx[2],1.66);
  if(tcc){put(ART.tc2(.38,RED),2.42,2.05);put(word('THE FUTURE IS WORTH IT',.052,'#8a6a60',{w:400}),2.44,1.775);C1('台泥企業團',.125,.73,2.44,1.63,RED)}else{put(ART.tc1(.55,'#a5492e'),1.6,1.95);C1('台湾水泥',.24,1.15,2.54,1.81,KK)}
  if(!o1)ln(rl,2.17,...(tcc?[[-4.16,-3.42],[-3.1,-1.61],[3.35,4.09]]:[[-4.36,-3.44],[-3.12,-1.64],[1.97,3.01],[3.34,4.3]]));
  if(!tcc)marks([['b',3.34,1.82],['m',3.43,1.81],['k',3.39,1.59],...(ty==1300?[['s',3.69,1.65],['i',3.94,1.65]]:[['i',3.64,1.66],['s',3.91,1.66]])]);
  else if(o1)marks([['m',3.41,1.73],['b',3.54,1.69],['k',3.475,1.58],['d',3.57,1.59],['i',3.73,1.64],['s',3.97,1.65]]);else marks([['d',3.41,1.72],['b',3.33,1.6],['k',3.42,1.6],['m',3.52,1.61],['i',3.68,1.65],['s',3.9,1.65]]);
  C1('形式'+ty,.075,o1?.54:.41,tcc?o1?3.93:3.77:ty==1300?3.94:3.87,tcc?o1?1.92:1.86:1.87,KK);C1('煜翔機械',.065,.28,tcc?o1?4.5:4.42:-4.52,1.57,rl);if(two)put(ART.c2(KK),4.17,1.58);return L};
 const TYPES={};
 const def=(k,o)=>TYPES[k]={k,...o};
 const hopT=(k,p,o)=>def(k,{kind:'hop',cat:o.cat||'石斗車',L:HOP.L,geo:'hop-'+(o.gk||p.body)+(p.ribU==RU2?'b':''),make:()=>hopper(p),decals:hopDecals,loads:{stone:['stone',{c:0xb4b5b2,up:.36,rough:.05,seed:5}],clay:['clay',{c:0x7d684c,up:.42,rough:.1,seed:9}],gravel:['gravel',{c:0x6d6f6e,up:.3,rough:.04,seed:3}]},...o});
 const zh={BH:'ㄗㄕㄊㄍ',AH:'ㄗㄊㄨㄍ'};
 hopT('P35BH2000',LUCKY,{name:'P35BH2000 石斗車（黑）',form:2000,ph:zh.BH,no:[2001,2065,[2015]],tare:16.7,cap:35,wt:[53,18],ov:{2044:{low:.33}},lv:'lucky',load:'stone',gk:'L'});
 hopT('P35BH2100',LUCKY,{name:'P35BH2100 石斗車（黑）',form:2100,ph:zh.BH,no:[2101,2115],tare:17.2,cap:35,c0:1,low:.2,wt:[53,18],lv:'lucky',load:'stone',gk:'L'});
 hopT('P35BH2200',{...LUCKY,ribU:RU2,ribD:RD2,dE:.7},{name:'P35BH2200 石斗車（黑）',form:2200,ph:zh.BH,no:[2201,2240],tare:19,cap:35,wt:[54,19],lv:'lucky2',load:'stone',gk:'L2'});
 return{K,TYPES,def,hopT,LUCKY,TCC,TCCK,HOP,RU,RD,HG,zh,bogie,wheelset,coupler,brakeWheel,airgear,pipe,grab,word,run,ART,cell,decal,heap,mat,lmat,dmat,cc,seed,rnd,W,KK,RED,DUST,IRON,DARK,TREAD,hopper,FONT,fit,shd}})();
// ---- 組車、編組、遠近切換 ----
{const F=FRT,GC={},geo=(k,f)=>GC[k]??=f().geo();
 const parts=t=>{const T=F.TYPES[t],k=T.geo||t;if(!GC[k+'#']){const m=T.make();GC[k+'#']={hi:m.hi.geo(),near:m.near.geo(),lo:m.lo.geo(),X:m.X}}return GC[k+'#']};
 // 車號：該型真實號碼範圍內隨機；範圍查不到就不顯示
 F.pick=(t,rng=Math.random)=>{const n=F.TYPES[t].no;if(!n)return 0;const[a,b,x=[],only]=n;if(only)return only[Math.floor(rng()*only.length)];for(;;){const v=a+Math.floor(rng()*(b-a+1));if(!x.includes(v))return v}};
 // o.load：true＝該型預設的貨、字串＝指定、falsy＝空車；o.no：指定車號、0＝不顯示
 F.car=(t,o={})=>{const T=F.TYPES[t];if(!T)throw new Error('沒有這型貨車 '+t);const p=parts(t),g=new THREE.Group,add=(n,G,m,s)=>{const q=new THREE.Mesh(G,m);q.name=n;q.castShadow=!!s;g.add(q);return q};const no=o.no??F.pick(t,o.rng);
  add('hi',p.hi,F.mat(),1);add('near',p.near,F.mat());add('lo',p.lo,F.mat(),1).visible=false;
  const L=[];for(const e of[1,-1])L.push(...T.decals(t,no,e));const D=F.decal(L,p.X);add('decal',D,F.dmat());
  const ld=o.load===true||o.load===1?T.load:o.load;if(ld&&T.loads&&T.loads[ld]){const[k,q]=T.loads[ld];const m=(T.mkLoad||F.heap),kk='load-'+(T.lk||T.kind)+'-'+k;add('load',geo(kk,()=>m(q)),T.mkLoad?F.mat():F.lmat(),1);add('loadlo',geo(kk+'-lo',()=>m({...q,lo:1,nx:4,nz:12})),T.mkLoad?F.mat():F.lmat(),1).visible=false;if(T.loadDecal){const x=T.loadDecal(ld,o);if(x)add('ldecal',F.decal(x[0],x[1]),F.dmat())}}
  g.userData={L:T.L-.55,key:t,freight:1,no,load:ld||'',type:T};return g};
 // 遠近：近 25 m 看小零件、55 m 內看完整車體，再遠換簡化模型（肋條、鉸鏈線畫成平的條子）
 F.lod=(c,d)=>{const L=c.children.some(m=>m.name=='loadlo');for(const m of c.children){const n=m.name;m.visible=n=='near'?d<25:n=='hi'?d<55:n=='decal'||n=='ldecal'?d<110:n=='lo'||n=='loadlo'?d>=55:n=='load'&&L?d<55:true}};
 // S=[[型, 輛數, 選項]…]；回傳跟 trainOf 一樣的 {cars,len}，連結面對連結面。userData.L 已扣掉遊戲固定加的 0.55 m 間隙
 F.train=(S,o={})=>{const cars=[];let d=0;const used=new Set;for(const[t,n,q={}]of S)for(let i=0;i<n;i++){let no=q.no;if(no===undefined){for(let k=0;k<40;k++){no=F.pick(t,o.rng);if(!no||!used.has(t+no))break}used.add(t+no)}const c=F.car(t,{...q,no}),l=c.userData.L;Object.assign(c.userData,{d:d+l/2,flip:false});d+=l+.55;cars.push(c)}return{cars,len:d-.55,type:'frt'}};
 F.tris=c=>{let n=0;c.traverse(m=>{if(m.isMesh&&m.visible)n+=m.geometry.index.count/3});return n};
}
