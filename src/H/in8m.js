// ===== EMU800 車內的材質（2026-12-29 第二輪，照使用者 n14、n15）：地板、黃地板 =====
// 全部執行時自己畫，沒有拿照片當貼圖。數字是把 n14 地板拉正成 1 mm/px 量的：
// 藍底 136,152,165、碎片每平方公尺約 5,500 片、佔 8% 左右、多數 3～5 mm、長寬比 1.5 上下、會成群；黃底 232,177,88，深色細點佔 3% 以下
const FL8=1.24,YF8=.98;// 貼圖一格是幾公尺（兩個都不是座椅、門距的整數倍，重複才不明顯）
const rnd8=s=>()=>(s=s*16807%2147483647)/2147483647;
const chips8=(c,W,R,n,ar,col,cl)=>{// 碎片：不規則小多邊形；cl＝成群的比例。靠邊的在對面再畫一次，接起來沒有縫
 const G=[];for(let i=0;i<n*.05;i++)G.push([R()*W,R()*W,W*(.012+.03*R())]);
 for(let i=0;i<n;i++){let x,y;if(R()<cl){const g=G[R()*G.length|0],a=R()*6.283,d=g[2]*Math.sqrt(R());x=g[0]+Math.cos(a)*d;y=g[1]+Math.sin(a)*d}else{x=R()*W;y=R()*W}
  const r=ar*Math.exp((R()+R()+R()-1.5)*.8),e=1+R()*R()*1.3,t=R()*3.1416,k=5+(R()*3|0),ca=Math.cos(t),sa=Math.sin(t),P=[];for(let j=0;j<k;j++){const a=(j+R()*.7)/k*6.283,q=r*(.72+.5*R()),u=Math.cos(a)*q*Math.sqrt(e),v=Math.sin(a)*q/Math.sqrt(e);P.push([u*ca-v*sa,u*sa+v*ca])}
  c.fillStyle=col(R);const m=r*2.2;for(const ox of x<m?[0,W]:x>W-m?[0,-W]:[0])for(const oy of y<m?[0,W]:y>W-m?[0,-W]:[0]){c.beginPath();P.forEach((p,j)=>j?c.lineTo(x+ox+p[0],y+oy+p[1]):c.moveTo(x+ox+p[0],y+oy+p[1]));c.fill()}}};
const wash8=(c,W,R,n,cols)=>{for(let i=0;i<n;i++){const x=R()*W,y=R()*W,r=W*(.1+.16*R()),f=cols[i%cols.length];for(const ox of[-W,0,W])for(const oy of[-W,0,W]){if(x+ox+r<0||x+ox-r>W||y+oy+r<0||y+oy-r>W)continue;const g=c.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);g.addColorStop(0,f+',.05)');g.addColorStop(1,f+',0)');c.fillStyle=g;c.fillRect(0,0,W,W)}}};
const rep8=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=mob?2:4;return t};
const blueF8=()=>T8M.flr??=new THREE.MeshBasicMaterial({toneMapped:false,map:rep8(ctex(mob?768:1024,mob?768:1024,(c,W)=>{c.fillStyle='rgb(135,151,164)';c.fillRect(0,0,W,W);const R=rnd8(4177),K=W/FL8/1000;wash8(c,W,R,26,['rgba(112,130,146','rgba(158,174,188']);
 chips8(c,W,R,FL8*FL8*1700,1.25*K,R=>{const q=R()*14;return`rgba(${168+q|0},${183+q|0},${192+q|0},.55)`},.4);// 半透明、比較淡的
 chips8(c,W,R,FL8*FL8*7000,1.75*K,R=>{const q=R();return R()<.4?`rgb(${206+q*16|0},${210+q*12|0},${203+q*10|0})`:`rgb(${184+q*24|0},${199+q*20|0},${206+q*16|0})`},.42)}))});
const yelF8=()=>T8M.yfl??=new THREE.MeshBasicMaterial({toneMapped:false,map:rep8(ctex(mob?512:768,mob?512:768,(c,W)=>{yelD8(c,W)}))});
const yelD8=(c,W)=>{c.fillStyle='rgb(233,178,88)';c.fillRect(0,0,W,W);const R=rnd8(911),K=W/YF8/1000;wash8(c,W,R,22,['rgba(214,158,66','rgba(243,196,116']);chips8(c,W,R,YF8*YF8*7500,.88*K,R=>R()<.3?'rgba(128,92,44,.85)':'rgba(170,126,62,.8)',.25)};
// ===== 紅、藍椅布 =====
// 紅布：tex/e8red2（由使用者的椅布照片做，底色換成 n14、n15 亮處量到的正紅，小人粉白）。優先席所有編組都用這一種（使用者指定）
// 藍布：素面，只有直的細絨條；條距照 blue_back.png 量到的約 5 px（一張椅子寬約 26 條），沒有別的花紋
const blueC8=()=>T8M.blu??=rep8(ctex(256,64,(c,w,h)=>{const R=rnd8(77),q=c.createImageData(w,h),A=[];for(let x=0;x<w;x++)A.push(Math.sin(x/w*26*6.2832)*.75+.35*Math.sin(x/w*13*6.2832+1)+.5*(R()-.5));for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4,v=1+.115*A[x]+.07*(R()-.5);q.data[k]=25*v;q.data[k+1]=47*v;q.data[k+2]=89*v;q.data[k+3]=255}c.putImageData(q,0,0)}));
// ===== 亮面不鏽鋼：圓管用「看方向查圖」的材質，圖自己畫（亮帶、暗帶照 n15 扶手的樣子） =====
// 查圖的座標在頂點算好（比內建的 MeshMatcapMaterial 省很多）
const stl8=()=>T8M.stl??=(()=>{const M=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,map:(()=>{const t=ctex(128,128,(c,w,h)=>{const q=c.createImageData(w,h),g=(x,m,s)=>Math.exp(-(((x-m)/s)**2));for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x+.5)/w*2-1,Y=1-(y+.5)/h*2,r=Math.hypot(X,Y);let v=.60+.38*g(X,-.38,.13)+.30*g(X,.16,.07)+.22*g(X,.62,.13)-.22*g(X,-.08,.1)-.30*g(X,.4,.1)-.26*g(X,-.72,.12);v=v*(1-.45*Math.abs(Y)**1.5)+.45*Math.abs(Y)**1.5*(.58+.34*Y);v+=.34*g(Y,.5,.14)-.16*g(Y,.12,.12)*Math.abs(Y)*4-.14*g(Y,-.42,.16);if(r>.86)v-=.5*(r-.86)/.14;v=Math.max(.16,Math.min(1,v));const k=(y*w+x)*4;q.data[k]=v*250;q.data[k+1]=v*250;q.data[k+2]=v*252;q.data[k+3]=255}c.putImageData(q,0,0)});return t})()});M.metal=1;M.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec3 n8=normalize(normalMatrix*normal),e8=normalize(-mvPosition.xyz),x8=normalize(vec3(e8.z,0.,-e8.x)),y8=cross(e8,x8);vMapUv=vec2(dot(x8,n8),dot(y8,n8))*.495+.5;`)};return M})();
// 圓管：pts 是折線，sub＞1 時照平滑曲線加點；r 可以給陣列
function tube8(S,pts,r,n=6,sub=1,c=1,closed=0){let Q=pts;if(sub>1){Q=[];const m=pts.length;for(let i=0;i<m-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(m-1,i+2)];for(let j=0;j<sub;j++){const t=j/sub,t2=t*t,t3=t2*t;Q.push([0,1,2].map(k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t2+(3*b[k]-a[k]-3*d[k]+e[k])*t3)))}}Q.push(pts[m-1])}
 const m=Q.length,cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},b0=S.p.length/3;let U=null;
 for(let i=0;i<m;i++){const p=closed?Q[(i-1+m)%m]:Q[Math.max(0,i-1)],q=closed?Q[(i+1)%m]:Q[Math.min(m-1,i+1)],T=nm([q[0]-p[0],q[1]-p[1],q[2]-p[2]]);if(!U)U=nm(cr(T,Math.abs(T[1])<.9?[0,1,0]:[1,0,0]));else{const d=U[0]*T[0]+U[1]*T[1]+U[2]*T[2];U=nm([U[0]-T[0]*d,U[1]-T[1]*d,U[2]-T[2]*d])}const V=cr(T,U),R=r.length?r[i]:r;
  for(let j=0;j<=n;j++){const a=j/n*6.2832,x=Math.cos(a),y=Math.sin(a),N=[0,1,2].map(k=>U[k]*x+V[k]*y);S.p.push(Q[i][0]+N[0]*R,Q[i][1]+N[1]*R,Q[i][2]+N[2]*R);S.n.push(...N);S.c.push(c,c,c)}}
 for(let i=0;i<m-1+(closed?1:0);i++){const A=b0+i*(n+1),B=b0+((i+1)%m)*(n+1);for(let j=0;j<n;j++)S.i.push(A+j,A+j+1,B+j,A+j+1,B+j+1,B+j)}}
// 髮絲紋不鏽鋼板（座椅下面板、椅墊前緣的亮條）：上 1/4 是亮條，下 3/4 是面板，越下面越映到地板的黃褐色（n14、朋友拍第 5 張）
const panI8=()=>T8M.pan??=new THREE.MeshBasicMaterial({toneMapped:false,side:THREE.DoubleSide,map:rep8(ctex(128,256,(c,w,h)=>{const a=c.createLinearGradient(0,0,0,64);a.addColorStop(0,'#8f8c86');a.addColorStop(.25,'#cfcdc8');a.addColorStop(.7,'#b4b1ab');a.addColorStop(1,'#6f6b64');c.fillStyle=a;c.fillRect(0,0,w,64);const g=c.createLinearGradient(0,64,0,h);g.addColorStop(0,'#5d5a55');g.addColorStop(.14,'#8f8b84');g.addColorStop(.5,'#9b958a');g.addColorStop(.86,'#857660');g.addColorStop(.95,'#6b5c46');g.addColorStop(.955,'#2e2a26');g.addColorStop(1,'#26221f');c.fillStyle=g;c.fillRect(0,64,w,h-64);const R=rnd8(31);for(let i=0;i<150;i++){c.fillStyle=R()<.5?'rgba(255,255,255,.05)':'rgba(30,25,20,.05)';c.fillRect(0,R()*h*.95,w,1)}}))});
// ===== 拉環：雙股帶子繞過橫桿、長方形套子、圓角三角環。一種樣子一批（白、黃 × 近中遠），在著色器裡擺動 =====
const SW8={s:[0,1,2].map(()=>({value:new THREE.Vector2})),t:{value:0},j:{value:0}};
const strG8=(yw,lv)=>T8M['st'+yw+lv]??=(()=>{const P=[],N=[],C=[],I=[],B=yw?[.80,.52,.03]:[.36,.365,.37],K=yw?[.86,.56,.035]:[.70,.685,.65],
 lit=(n,c,o=1)=>{const v=(.62+.30*Math.max(0,n[1])-.16*Math.max(0,-n[1])+.12*Math.abs(n[2])+(n[1]>.45&&n[1]<.9?.22:0))*o;return c.map(q=>Math.min(1,q*v))},
 loop=(Q,a,b,k,col,closed)=>{const m=Q.length,b0=P.length/3;for(let i=0;i<m;i++){const p=closed?Q[(i-1+m)%m]:Q[Math.max(0,i-1)],q=closed?Q[(i+1)%m]:Q[Math.min(m-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/l,ny=(q[0]-p[0])/l;for(let j=0;j<=k;j++){const t=(j+(k==4?.5:0))/k*6.2832,x=Math.cos(t),z=Math.sin(t),A=typeof a=='function'?a(Q[i]):a,n=[nx*x,ny*x,z];P.push(Q[i][0]+nx*x*A,Q[i][1]+ny*x*A,z*b);N.push(...n);C.push(...lit(n,col))}}
  for(let i=0;i<m-1+(closed?1:0);i++){const u=b0+i*(k+1),v=b0+((i+1)%m)*(k+1);for(let j=0;j<k;j++)I.push(u+j,v+j,u+j+1,u+j+1,v+j,v+j+1)}};
 {const V=[[0,-.222,.016],[.0655,-.361,lv?.017:.022],[-.0655,-.361,lv?.017:.022]],k=[4,2,1][lv],Q=[];V.forEach(([x,y,r],i)=>{const a=V[(i+2)%3],b=V[(i+1)%3],u=[a[0]-x,a[1]-y],v=[b[0]-x,b[1]-y],lu=Math.hypot(...u),lw=Math.hypot(...v),d=r*1.55;const p=[x+u[0]/lu*d,y+u[1]/lu*d],q=[x+v[0]/lw*d,y+v[1]/lw*d];for(let j=0;j<=k;j++){const t=j/k,s=1-t;Q.push([s*s*p[0]+2*s*t*x+t*t*q[0],s*s*p[1]+2*s*t*y+t*t*q[1]])}});loop(Q,q=>q[1]<-.345?.0115:.0092,.0125,[6,4,3][lv],K,1)}
 {const w=.0225,d=.011,n=[12,8,4][lv],y0=-.232,y1=-.148,b=P.length/3;for(let j=0;j<=n;j++){const t=(j+.5)/n*6.2832,x=Math.cos(t),z=Math.sin(t),e=.45,X=Math.sign(x)*Math.abs(x)**e*w,Z=Math.sign(z)*Math.abs(z)**e*d,m=[x*.5,0,z];for(const y of[y0,y1]){P.push(X,y,Z);N.push(...m);C.push(...lit(m,K,y==y1?1.12:.98))}}for(let j=0;j<n;j++){const k=b+j*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
 {const L=lv==2?[[-.008,-.15],[-.018,.012],[.018,.012],[.008,-.15]]:lv?[[-.006,-.15],[-.016,-.09],[-.021,-.025],[0,.02],[.021,-.025],[.016,-.09],[.006,-.15]]:[[-.006,-.15],[-.0095,-.122],[-.015,-.092],[-.0205,-.055],[-.0215,-.02],[-.0165,.006],[-.009,.017],[0,.0205],[.009,.017],[.0165,.006],[.0215,-.02],[.0205,-.055],[.015,-.092],[.0095,-.122],[.006,-.15]];loop(L,lv?.0042:.0032,.0105,lv?3:4,B)}
 return cg8(P,N,C,I)})();
const strM8=()=>T8M.stm??=(()=>{const m=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});m.onBeforeCompile=s=>{SW8.s.forEach((u,i)=>s.uniforms['uS'+i]=u);s.uniforms.uSt=SW8.t;s.uniforms.uSj=SW8.j;s.vertexShader='uniform vec2 uS0,uS1,uS2;uniform float uSt,uSj;\n'+s.vertexShader.replace('#include <project_vertex>',`vec3 o8=instanceMatrix[3].xyz,v8=mat3(instanceMatrix)*transformed;float h8=fract(sin(dot(o8.xz,vec2(12.9898,78.233)))*43758.5453);
  vec2 a8=mix(mix(uS0,uS1,clamp(h8*2.,0.,1.)),uS2,clamp(h8*2.-1.,0.,1.))+uSj*vec2(sin(uSt*(5.1+h8*1.7)+h8*41.),sin(uSt*(5.9+h8*1.3)+h8*97.));
  vec2 c8=cos(a8),s8=sin(a8);v8=vec3(v8.x,v8.y*c8.x+v8.z*s8.x,v8.z*c8.x-v8.y*s8.x);v8=vec3(v8.x*c8.y-v8.y*s8.y,v8.y*c8.y+v8.x*s8.y,v8.z);
  vec4 mvPosition=modelViewMatrix*vec4(o8+v8,1.);gl_Position=projectionMatrix*mvPosition;`)};return m})();
// L：[x,y,z,是不是黃色,轉向,離鏡頭多遠]
function straps8(G,L){const Q={};for(const[x,y,z,yw,a,d]of L){const lv=d<(mob?1.7:2.4)?0:d<(mob?4.5:6.5)?1:2;(Q[(yw?1:0)+','+lv]??=[]).push([x,y,z,a])}const m=new THREE.Matrix4;for(const k in Q){const[yw,lv]=k.split(',').map(Number),s=new THREE.InstancedMesh(strG8(yw,lv),strM8(),Q[k].length);Q[k].forEach(([x,y,z,a],i)=>s.setMatrixAt(i,m.makeRotationY(a).setPosition(x,y,z)));s.name='strap';G.add(s)}}
// ===== 燈光：貼圖、頂點顏色都是本色，車內每種材質最後乘同一個燈色（只有 EMU800）。螢幕、LED、綠燈自己發光，不乘 =====
// 色調參考 n15 白牆 243,223,196，但那是手機拍的，只取一部分：白牆偏暖但還是白的。地板給少一點，才看得出淺藍
const WARM8=[1.05,.905,.72],LM8=new Map;
function reg8(G,skip){G.traverse(o=>{if(!o.isMesh)return;for(const m of[].concat(o.material))if(!skip.has(m)&&!LM8.has(m))LM8.set(m,{c:m.color.clone().multiplyScalar(m===iM8?1.6:1),w:m===T8M.flr||m===T8M.sm?.38:m===T8M.yfl?.6:m===T8M.tub?1.5:1})});L8k=''}
let L8k='';function light8(n,wm=1){const k=n+','+wm+','+LM8.size;if(k===L8k)return;L8k=k;for(const[m,{c,w}]of LM8){const f=i=>n*(WARM8[i]**(w*wm));m.color.setRGB(c.r*f(0),c.g*f(1),c.b*f(2),THREE.LinearSRGBColorSpace)}}
// ===== 優先席貼紙：使用者 2026-12-29 給的正式圖樣（公告附件三，n15c；「現在都統一這個了」），自己照樣子描座標重畫 =====
// 藍底 2,109,181、寬高約 2：1、圓角；白字「優先席 Priority Seat」；白框裡 5 個藍色坐姿人形：手杖、孕婦、拐杖、抱小孩、胸前愛心加十字。EMU800、EMU500 同一張
const PRW=727,PRH=363;
function priS8(c,x,y,w,h,head){const B='rgb(2,109,181)',W='#fff';c.save();c.translate(x,y);c.scale(w/PRW,h/PRH);const R=(x,y,a,b,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()};
 R(0,0,PRW,PRH,B,20);R(20,137,687,208,W);
 c.fillStyle=W;if(head)head(c);else{c.textBaseline='middle';c.textAlign='left';c.font='700 77px '+LCF8;c.fillText('優先席',55,72,230);c.font='600 57px "Segoe UI","Noto Sans","Open Sans","Helvetica Neue",Arial,sans-serif';c.fillText('Priority Seat',320,80,353)}
 c.translate(20,150);c.scale(1/3,1/3);c.fillStyle=B;c.strokeStyle=B;// 以下是照圖放大 3 倍量的座標
 const el=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()},P=(s,o=0)=>{c.save();c.translate(o,0);c.fill(new Path2D(s));c.restore()},L=(s,l)=>{c.lineWidth=l;c.lineCap='butt';c.lineJoin='round';c.stroke(new Path2D(s))};
 for(const x of[367,713,1134,1498,1874]){el(x,100,39);R(x-83,383,158,26,B)}
 const sit='M367,153Q412,153 412,200L405,310Q400,362 345,362L243,362L215,495L177,495L200,330Q206,300 240,300L300,300L305,262L192,262L192,230L268,220L330,165Q345,153 367,153Z';P(sit);P(sit,767);
 L('M117,495V240A27,27 0 0 1 171,240V270',13);
 P('M707,153Q760,153 760,205L752,310Q745,362 692,362L590,362L563,495L524,495L547,330Q552,308 572,300Q575,200 662,193Q672,153 707,153Z');
 R(852,152,104,15,B);L('M875,167V268L905,322L936,268V167',14);L('M905,318V495',14);
 P('M1495,153Q1543,153 1543,205L1536,310Q1530,362 1478,362L1376,362L1348,495L1310,495L1334,330Q1340,300 1375,300L1436,300L1447,195Q1452,153 1495,153Z');el(1405,146,30);P('M1330,193L1395,182Q1428,182 1428,215L1422,262Q1418,285 1380,285L1345,284L1315,300L1304,285L1330,258L1372,248L1372,214L1330,214Z');
 P('M1873,153Q1920,153 1920,200L1912,310Q1907,362 1852,362L1750,362L1722,495L1684,495L1708,330Q1714,300 1748,300L1812,300L1815,268L1712,290L1707,260L1785,238L1835,165Q1850,153 1873,153Z');
 c.fillStyle=W;P('M1861,274C1800,235 1808,192 1836,192Q1854,192 1861,208Q1868,192 1886,192C1914,192 1922,235 1861,274Z');R(1839,229,44,12,B);R(1855,213,12,44,B);c.restore()}
// ===== 吊環晃動：三個單擺（週期略有不同，每個吊環取不同比例，不會整排一樣），著色器一次轉整批 =====
// 受力＝列車的加減速＋彎道離心力＋過岔橫移，都用遊戲裡的速度和軌道座標算。加速往車尾、煞車往車頭、過彎往外側
const SWP={g:9.8,w:[5.2,5.8,6.4],z:.11,// 擺動頻率（弧度／秒，帶子加環約 0.3 m）、阻尼：停車後約 5～8 秒看不出來
 cant:.45,// 彎道有超高，車裡感覺到的只剩一部分；遊戲沒有超高資料，先當 45%（假設）
 max:.24};
const SWS={a:[0,1,2].map(()=>[0,0,0,0]),ck:null,v:0,al:0};
function swing8(c,o,ck,mu=1){const S=SWS,v=o.v||0,T=st.s-(c.userData.d||0),k=st.k;let dt=S.ck==null?99:ck-S.ck;if(!o.run||dt===0){S.ck=ck;return}S.ck=ck;const jump=dt<0||dt>1.5;
 if(jump){S.al=0;S.v=v;dt=0}else{S.al+=(Math.max(-3,Math.min(3,(v-S.v)/dt))-S.al)*Math.min(1,dt*6);S.v=v}
 const L=PA[k].L-3,A=t=>at(k,Math.max(2,Math.min(L,t))),p=A(T-7),q=A(T+7),m=A(T);let cx=(q.dx-p.dx)/14,cz=(q.dz-p.dz)/14;// 曲率向量（指向彎道內側）
 if(SIDX.size){const f=t=>sideAt(t),b=(f(T+5)-2*f(T)+f(T-5))/25;cx+=m.nx*Math.max(-.012,Math.min(.012,b));cz+=m.nz*Math.max(-.012,Math.min(.012,b))}
 const kl=Math.hypot(cx,cz),kk=v*v*SWP.cant*(kl>.012?.012/kl:1),nz=.03*Math.min(1,Math.abs(v)/22),s=T,n1=nz*(Math.sin(s/3.1)+.8*Math.sin(s/4.7+1.3)+.6*Math.sin(s/8.9)),n2=nz*(Math.sin(s/3.6+2.1)+.7*Math.sin(s/5.3+.4));
 const ax=m.dx*(S.al+n1)+cx*kk+m.nx*n2,az=m.dz*(S.al+n1)+cz*kk+m.nz*n2,e=c.matrixWorld.elements,fz=-(ax*e[8]+az*e[10])/SWP.g,fx=-(ax*e[0]+az*e[2])/SWP.g;
 S.f=[fz,fx];S.a.forEach((a,i)=>{const w=SWP.w[i],W=w*w,Z=2*SWP.z*w;if(jump){a[0]=fz;a[1]=0;a[2]=fx;a[3]=0}else{const n=Math.max(1,Math.ceil(dt/mu/.008)),h=dt/mu/n;/* 加快時間時受力照算，擺動仍照平常的快慢 */for(let j=0;j<n;j++){a[1]+=(W*(fz-a[0])-Z*a[1])*h;a[0]+=a[1]*h;a[3]+=(W*(fx-a[2])-Z*a[3])*h;a[2]+=a[3]*h}}
  const M=SWP.max;SW8.s[i].value.set(M*Math.tanh(a[0]/M),M*Math.tanh(a[2]/M))});
 SW8.t.value=ck%3600;SW8.j.value=.0035*Math.min(1,Math.abs(v)/25)}
// 同一種材質的小片（窗框、玻璃、螢幕、貼紙、綠燈…）併成一批，減少繪製次數。車門扇會動、拉環是整批的，不併
function merge8(G){const M=new Map;for(const m of[...G.children])if(m.isMesh&&!m.isInstancedMesh&&m.geometry.index&&m.geometry.attributes.uv&&!m.geometry.attributes.color&&!m.name){let L=M.get(m.material);if(!L)M.set(m.material,L=[]);L.push(m)}
 const v=new THREE.Vector3;for(const[mat,L]of M){if(L.length<2)continue;const P=[],U=[],I=[];for(const m of L){m.updateMatrix();const g=m.geometry,p=g.attributes.position,u=g.attributes.uv,b=P.length/3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);P.push(v.x,v.y,v.z);U.push(u.getX(i),u.getY(i))}for(let i=0;i<g.index.count;i++)I.push(b+g.index.getX(i));G.remove(m)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const n=new THREE.Mesh(g,mat);n.renderOrder=L[0].renderOrder;G.add(n)}}
