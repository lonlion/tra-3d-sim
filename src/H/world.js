// ============= 3D 世界：只負責畫面，操作全部由原版模擬器決定 =============
const st={k:'S',s:0,v:0,view:0,run:true,ox:-1e6,ov:0};let trip={k:'S',stops:[]},demoS=0,shT=null,H=null;
const bellNear=()=>{};
let tf=0,okp=false,look=[0,0];
// 車外視角的搖桿：上下拉近拉遠、左右平移；跟著車走。不會鑽進地面或車身
const XC={f:0,r:0,t:0};
function extMove(k,T,ext,L){const n=performance.now(),dt=Math.min(.1,(n-XC.t)/1000);XC.t=n;if(WK.sx||WK.sy){const v=11*dt,m=Math.hypot(WK.sx,WK.sy);XC.f=Math.max(-70,Math.min(60,XC.f+WK.sy*m*v));XC.r=Math.max(-90,Math.min(90,XC.r+WK.sx*m*v))}if(!XC.f&&!XC.r)return;
 const p=cam.position,y=cam.rotation.y,q=cam.rotation.x,c=Math.cos(q);p.x+=-Math.sin(y)*c*XC.f+Math.cos(y)*XC.r;p.y+=Math.sin(q)*XC.f;p.z+=-Math.cos(y)*c*XC.f-Math.sin(y)*XC.r;
 const t=cameraTrack(k,T),g=at(k,t);
 const portal=Math.max(portalClearance(t),S_of(k,t)<251000&&g.h<-5?1:0);
 p.y=Math.max(g.h+.9,Math.min(g.h+45-40.1*portal,p.y));
 const v=(p.x-g.x)*g.nx+(p.z-g.z)*g.nz,limit=95-92.5*portal;
 const o=Math.max(-limit,Math.min(limit,v));p.x+=g.nx*(o-v);p.z+=g.nz*(o-v);
 if(t<T+3.5&&t>T-L-3.5&&Math.abs(o)<2.35&&p.y<g.h+5.6){const s=(o<0?-2.35:2.35)-o;p.x+=g.nx*s;p.z+=g.nz*s}
 return t;
}
function cameraTrack(k,t){
  const p=cam.position,clampT=u=>Math.max(5,Math.min(PA[k].L-5,u));
  for(let i=0;i<4;i++){
    t=clampT(t);
    const g=at(k,t),e=at(k,t+1),dx=e.x-g.x,dz=e.z-g.z;
    t+=((p.x-g.x)*dx+(p.z-g.z)*dz)/(Math.hypot(dx,dz)||1);
  }
  return clampT(t);
}
const W3=window.W3={ok:false,fail:null,view:0,
 kOf:s=>H.kOf(s),sOfK:k=>H.sOfK(k),p2t:p=>H.p2t(p),items:()=>H.items,curves:()=>H.curves,
 resetTrip(unload=false){
  rayLight.reset();
  tileFailures.clear();clearTrains();this.cab?.reset?.();SIDX.clear();altA=[];altO=[];altM=0;slow=0;fps=40;st.ox=-1e6;st.ov=0;
  if(unload){for(const[k,t]of[...TILES])drop(k,t);job=null}
 },
 tileMessage,
 roadContact,
 sameRoad(T,path,other){
   const k=st.k,q=other?(k==='S'?'N':'S'):k,t=other?T_of(q,S_of(k,T)):T;
   const me=at(k,T),x=SIDX.size?sideAt(T):0,y=path?sdOff(path)?.(t)??0:0;
   const save=altM;altM=1;
   try{
     const p=at(q,t);
     return Math.hypot(me.gx+me.nx*x-p.gx-p.nx*y,me.gz+me.nz*x-p.gz-p.nz*y)<3;
   }finally{altM=save}
 },
 crosses(k,a,b){return Math.abs(SW(a,k)-SW(b,k))>1},
 line(h){this.resetTrip(true);H=h;okp=false;st.k=trip.k=h.k;if(LI)own()},
 tick(T,ms,ext,dt){st.s=Math.max(20,Math.min(PA[st.k].L-20,T));st.view=ext?2:0;recenter(S_of(st.k,st.s));if((wT+=Math.max(dt,.008))>.35||!TILES.size){wT=0;want()}pump(ms)},
 ready(T){return ready(S_of(st.k,Math.max(20,Math.min(PA[st.k].L-20,T))))},
 prog(T){const L=needKey(S_of(st.k,T));return(L.filter(j=>TILES.get(j)?.state=='on').length+.4)/(L.length+.4)},
 covers(T){return true},
 drag(x,y){look[0]-=x*.004;look[1]=Math.max(-.7,Math.min(.8,look[1]+y*.003))},nolook(){look=[0,0];WK.x=WK.z=0;XC.f=XC.r=0},stick(x,y){WK.sx=x;WK.sy=y},walkAt(){return[WK.x,WK.z]},
 alt(l,o){const f=l=>(l||[]).map(n=>ALTP[n]).filter(Boolean);altA=f(l);altO=f(o)},altOf:n=>ALTP[n],sOf:T=>S_of(st.k,T),tOf:s=>T_of(st.k,s),side(q){return sideAt(q)},hasSide:s=>{const m=SIDX.get(s);return m?(m.ok||true):false},draw,era:setEra,sigs:()=>SIG,tun:()=>tf};
let wT=0;
// 入出庫：終點站到車輛基地／機九的實際股道（圖資配線），行駛時取代正線位置
const ALTP={};let altA=[],altO=[],altM=0;   // altA＝自己走的側線、altO＝別的車走的（altM=1 時用）
// 側線（高雄 1A／2B、機廠進出線）：頭尾用真實座標投影回正線接起來，中間照軌道實際弧長走。
// 只有機廠那一端沒有正線可接，才沿切線延伸給車身用；高雄站兩端都接正線，不延伸（以前出站後會直走 400 m 穿牆再跳回來）
function altInit(){for(const n in window.R3ALT||{}){const a=window.R3ALT[n],X=[],Z=[];let x=0,z=0;for(let i=0;i<a.x.length;i++){x+=a.x[i]/50;z+=a.z[i]/50;X.push(x);Z.push(z)}const m=X.length-1,C=[0];for(let i=1;i<=m;i++)C.push(C[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]));
 const e0=/out$/.test(n),e1=/in$/.test(n),foot=(i,T)=>{for(let k=0;k<12;k++){const q=gat(a.k,T),d=(X[i]-q.gx)*q.dx+(Z[i]-q.gz)*q.dz;T+=d;if(Math.abs(d)<1e-4)break}return T};
 let T0=a.T0+(a.k=='N'?PA.N.L-window.R3ALT_NL:0),T1=T0+m*2;if(e0){T1=foot(m,T1);T0=T1-m*2}else if(e1){T0=foot(0,T0);T1=T0+m*2}else{T0=foot(0,T0);T1=foot(m,T1)}
 ALTP[n]={out:e0,ext0:e0?400:0,ext1:e1?400:0,k:a.k,T0,T1,X,Z,C,s:a.s}}}
const altNear=(x,z,t)=>{let m=99;x+=t.o[0];z+=t.o[1];for(const n in ALTP){const a=ALTP[n];for(let i=0;i<a.X.length;i++){const d=Math.abs(a.X[i]-x)+Math.abs(a.Z[i]-z);if(d<12){const e=Math.hypot(a.X[i]-x,a.Z[i]-z);if(e<m)m=e}}}return m};
function altAt(k,T){for(const a of altM?altO:altA){if(a.k!=k||T<a.T0-a.ext0||T>a.T1+a.ext1)continue;const n=a.X.length,ix=t=>{const A=(t-a.T0)/(a.T1-a.T0)*a.C[n-1];if(A<=0||A>=a.C[n-1])return A<=0?A/2:n-1+(A-a.C[n-1])/2;let l=0,h=n-1;while(h-l>1){const m=(l+h)>>1;a.C[m]<=A?l=m:h=m}return l+(A-a.C[l])/(a.C[h]-a.C[l])},u=ix(T),g=v=>{if(v<0||v>n-1.001){const e=v<0?0:n-1.001,b=v<0?6:n-7,q=g(e),r=g(b),m=(v-e)/(b-e);return[q[0]+(r[0]-q[0])*m,q[1]+(r[1]-q[1])*m]}const i=Math.floor(v),f=v-i;return[a.X[i]+(a.X[i+1]-a.X[i])*f,a.Z[i]+(a.Z[i+1]-a.Z[i])*f]},p=g(u),b=g(u-1.5),c=g(u+1.5);let dx=c[0]-b[0],dz=c[1]-b[1];const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const w=Math.max(0,Math.min(a.s.length-1.001,u/10)),i=Math.floor(w),S=a.s[i]+((a.s[i+1]??a.s[i])-a.s[i])*(w-i);return{gx:p[0],gz:p[1],dx,dz,nx:-dz,nz:dx,h:HhS(S),x:p[0]-OO[0],z:p[1]-OO[1]}}return null}
// 待避線：從圖資的真實側線算橫移量
const SIDX=new Map;
const SDT=new Map;function sdt(n){let m=SDT.get(n);if(m===undefined){const q=(window.R3SIDE||{})[n];m=null;if(q){m=new Map;m.start=q[0]/2;const V=q[1];for(let i=0;i<V.length;i++){m.set(m.start+i*2,V[i]/100);if(i<V.length-1)m.set(m.start+i*2+1,(V[i]+V[i+1])/200)}m.ok=[q[3]==1]}SDT.set(n,m)}return m}
// 每格 2 m，但第三股起點可能在奇數公尺。要從該表的起點取整，否則整條路徑都會讀成 0。
function sideSample(m,T){
 const t=T/2,start=m.start??0,i=start+Math.floor(t-start),a=m.get(i),b=m.get(i+1);
 if(a==null&&b==null)return;
 return (a??0)*(1-(t-i))+(b??0)*(t-i);
}
const sdOff=n=>{if(n[0]==='~'){const f=sdOff(n.slice(1)),A=n[2]==='f'?'S':'N',B=A==='S'?'N':'S';return f?T=>-f(T_of(A,S_of(B,T))):null}const m=sdt(n);return m?T=>sideSample(m,T)??0:null};
function sideOf(key,Tstop,a,nm){let r=SIDX.get(key);if(r!==undefined&&(r||a==null))return r;if(nm&&sdt(nm)){SIDX.set(key,sdt(nm));return sdt(nm)}const S0=S_of(st.k,Tstop),i0=Math.floor((S0-520)/LI.TL),i1=Math.floor((S0+520)/LI.TL),ts=[];for(let i=i0;i<=i1;i++){const t=TILES.get(i);if(!t||t.state!='on')return null;ts.push(t)}
 const seg=[];for(const t of ts)for(const p of t.tr||[])for(let i=0;i<p.length-1;i++)seg.push([p[i][0]+t.o[0],p[i][1]+t.o[1],p[i+1][0]+t.o[0],p[i+1][1]+t.o[1]]);
 const cand=T=>{const q=gat(st.k,T),o=[];for(const[x0,z0,x1,z1]of seg){if(Math.abs(x0-q.gx)>70||Math.abs(z0-q.gz)>70)continue;const u=(x0-q.gx)*q.dx+(z0-q.gz)*q.dz,v=(x1-q.gx)*q.dx+(z1-q.gz)*q.dz;if(u*v>0||u==v)continue;const f=u/(u-v),X=x0+(x1-x0)*f,Z=z0+(z1-z0)*f;o.push((X-q.gx)*q.nx+(Z-q.gz)*q.nz)}return o};
 const want_=-a,c0=cand(Tstop-60).filter(o=>Math.sign(o)==Math.sign(want_)&&Math.abs(o)>2.4&&Math.abs(o)<17).sort((p,q)=>Math.abs(p-want_)-Math.abs(q-want_));if(!c0.length){SIDX.set(key,false);return false}
 // 沿真實側線往兩端走：分歧處一律選「往正線靠」的那股，走到併入正線為止。走偏（貨場線、安全側線、死路）就退回最靠近正線的點再順順地接回去
 const out=new Map,lim=Math.abs(c0[0])+5,walk=d=>{let v=c0[0],sl=0,miss=0,ok=false,best=[0,Math.abs(v)];const R=[];for(let i=0;i<330;i++){const T=Tstop-60+d*i*2,C=cand(T);let b=null;for(const o of C)if(Math.abs(o-v-sl)<.42&&Math.sign(o||want_)==Math.sign(want_)&&(b==null||Math.abs(o)<Math.abs(b)))b=o;if(b==null){for(const o of C)if(Math.abs(o)<.3&&Math.abs(v)<.75)b=o}
   if(b!=null){sl=sl*.7+(b-v)*.3;v=b;miss=0}else{miss++;v+=sl;if(miss>8)break}if(Math.sign(v)!=Math.sign(want_)||Math.abs(v)<.12){R.push(0);ok=true;break}if(Math.abs(v)>lim)break;R.push(v);if(i>70&&Math.abs(v)<=best[1]-.02)best=[i,Math.abs(v)]}
   if(!ok){let n=best[0]||Math.min(R.length-1,120);R.length=n+1;const v0=R[n],m=Math.ceil(Math.abs(v0)/.16)+14;for(let i=1;i<=m;i++){const u=i/m;R.push(v0*(1-u*u*(3-2*u)))}}
   for(let q=0;q<2;q++){const A=R.slice();for(let i=1;i<R.length-1;i++){let a=0,w=0;for(let j=-4;j<=4;j++){const g=5-Math.abs(j);a+=g*(A[i+j]??(i+j<0?A[0]:0));w+=g}R[i]=a/w}}
   R.forEach((x,i)=>out.set(Math.round((Tstop-60+d*i*2)/2),x));R.ok=ok;return ok};out.ok=[walk(1),walk(-1)];
 SIDX.set(key,out);return out}
const sideAt=T=>{for(const m of SIDX.values())if(m){const v=sideSample(m,T);if(v!=null)return v}return 0};
// 列車
const TR_=new Map;function train(slot,key,opt){let r=TR_.get(slot);if(r&&r.key==key)return r;if(r)releaseTrain(r);r=trainOf(key.split('|')[0],opt||{});r.key=key;r.cars.forEach(c=>scene.add(c));const base=r.cars.map(c=>c.children.length);const gl=(p,col,x,y,z,s)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:col,depthWrite:false,transparent:true,fog:false,blending:THREE.AdditiveBlending}));m.position.set(x,y,z);m.scale.setScalar(s);p.add(m);return m};
 const f=r.cars[0],b=r.cars[r.cars.length-1],[lx,ly,lq]=lampPos(f.userData.key||'emu800'),lz=f.userData.L/2+lq;r.hl=[gl(f,0xfff4cf,-lx,ly,lz,1),gl(f,0xfff4cf,lx,ly,lz,1)];const bag=b.userData.type&&(b.userData.type.kind=='pbk'||b.userData.type.kind=='mbk'),bz=(b.userData.flip?1:-1)*(b.userData.L/2+(bag?.16:.06)),tly=bag?1.6:b.userData.freight?1.15:ly,tlx=bag?1.12:.8;r.tl=[gl(b,0xff2418,-tlx,tly,bz,.7),gl(b,0xff2418,tlx,tly,bz,.7)];lamp9(r,gl,f,b);r.lights=r.cars.flatMap((c,i)=>c.children.slice(base[i]));TR_.set(slot,r);return r}
function placeTrain(r,k,T,off,cull=2600){const c0=cam.position,nw=performance.now()/1000;if(r.pt!=null&&nw-r.pt>.2){const sp=Math.abs(T-r.pv)/(nw-r.pt);if(sp<60)r.spd=(r.spd||0)*.6+sp*.4;r.pv=T;r.pt=nw}else if(r.pt==null){r.pv=T;r.pt=nw;r.spd=0}for(const c of r.cars){const u=c.userData,s=T-u.d;if(s<4||s>PA[k].L-4){c.visible=false;continue}const q=at(k,s),o=off?off(s):0,X=q.x+q.nx*o,Z=q.z+q.nz*o;c.visible=Math.abs(X-c0.x)+Math.abs(Z-c0.z)<cull;if(!c.visible)continue;const a=at(k,Math.min(PA[k].L-2,s+u.L*.35)),b=at(k,Math.max(2,s-u.L*.35)),oa=off?off(s+u.L*.35):0,ob=off?off(s-u.L*.35):0,dx=a.x+a.nx*oa-b.x-b.nx*ob,dz=a.z+a.nz*oa-b.z-b.nz*ob;c.position.set((a.x+a.nx*oa+b.x+b.nx*ob)/2,(a.h+b.h)/2,(a.z+a.nz*oa+b.z+b.nz*ob)/2);if(u.freight&&typeof FRT!=='undefined')FRT.lod(c,Math.hypot(c.position.x-c0.x,c.position.z-c0.z));let rl=0;const tm=/^(taroko|puyuma)/.exec(r.key);if(tm){const p1=at(k,Math.min(PA[k].L-2,s+45)),p0=at(k,Math.max(2,s-45)),w=p0.dx*p1.dz-p0.dz*p1.dx,vv=r.pv&&r.pt!=null?r.spd||0:0;rl=Math.sign(w)*Math.min(tm[1]=='puyuma'?2:5,vv*vv*Math.abs(w)/90/.9*5)*Math.PI/180}u.rl=(u.rl||0)+(rl-(u.rl||0))*.06;/* 上下坡車體跟著軌道傾（以前每節都水平，坡道上會變階梯） */const pt=Math.atan2(a.h-b.h,Math.hypot(dx,dz)),sv=Math.min(35,r.spd||0),ks=off?Math.max(-.012,Math.min(.012,(off(s+5)-2*o+off(s-5))/25)):0,tw=ks*sv*sv*.02+.0032*Math.min(1,sv/25)*(Math.sin(s/4.1+u.d)+.6*Math.sin(s/2.7));u.sw=(u.sw||0)+(tw-(u.sw||0))*.14;c.rotation.set((u.flip?1:-1)*pt,Math.atan2(dx,dz)+(u.flip?Math.PI:0),(u.flip?-1:1)*(u.rl-u.sw),'YXZ')}}
const hideTrain=s=>{const r=TR_.get(s);if(r)r.cars.forEach(c=>c.visible=false)};
// 光線與天色
const DARK=new THREE.Color(0x14171a),hc=new THREE.Color,HAZE0=HAZE.clone(),TOPC=new THREE.Color(0x3f7fcf),spot=new THREE.SpotLight(0xfff0d2,0,260,.42,.75,1.15);scene.add(spot,spot.target);
const uN={value:0},BLZ=new THREE.Color(0x86c0ee);let eCl=0;
function env(o,S,viewT){
 // 高程低於海面不等於在洞內。臺南與高雄地下化沿用地下結構的高程。
 const h=HhS(S_of(st.k,viewT));
 tf=Math.max(S<251000&&h<-5?Math.min(1,(-5-h)/1.7):0,portalLight(viewT));
 const L_=o.light,cl=o.cloud,n=o.night?1:0,day=Math.max(0,Math.min(1,(L_-.9)/.09)),w=day*(1-cl*.85),dk=Math.pow(Math.max(.02,L_),1.6);
 hc.set(o.bot);HAZE.copy(HAZE0).lerp(hc,1-w);if(n)HAZE.multiplyScalar(.5);SKYU.w.value=w;{const u=Math.max(0,Math.min(1,(S-196000)/7000));SKYU.bl.value=u;if(u>0)HAZE.lerp(BLZ,.68*u*w)}SKYU.top.value.set(o.top);SKYU.dim.value=1;
 hemi.intensity=(1.62*(.12+.88*dk)+cl*.35*L_)*(1-tf)+.66*tf;M.track.color.setRGB(1.6-.75*tf,1.5-.64*tf,1.42-.54*tf);if(S>283000){M.track.color.r*=1.3;M.track.color.g*=1.24;M.track.color.b*=1.17}else M.track.color.multiplyScalar(1.13);hemi.color.setHex(0xdde4ec);if(!day)hemi.color.lerp(hc,.45);sun.intensity=3.3*(n?.07:dk)*(1-.8*cl)*(1-tf);sun.color.setHex(n?0x9fb4ff:0xfff3e2);if(!n&&w<1)sun.color.lerp(hc,.5*(1-w)*(1-cl));
 const vis=o.fogD/2300,far=(Q>0?2700:2000)*Math.min(1,.25+.75*vis);scene.fog.color.copy(HAZE).lerp(DARK,tf);scene.fog.far=far*(1-tf)+520*tf;scene.fog.near=(60*vis)*(1-tf)+20*tf;{const u=Math.max(0,Math.min(1,(S-252500)/5000))*(1-tf);scene.fog.far+=((westKey?3600:9500)*vis-scene.fog.far)*u;scene.fog.near+=(260*vis-scene.fog.near)*u}if(FAR){
 if(FAR.m.uniforms.reach){const g=st.k==='N'?-1:1;let i=Math.floor(S/2400);while(TILES.get(i)?.state==='on')i+=g;FAR.m.uniforms.reach.value=Math.max(0,g>0?i*2400-S:S-(i+1)*2400)}
 if(FAR.m.uniforms.north217)FAR.m.uniforms.north217.value=brOn?0:Math.max(0,Math.min(1,(S-500608)/250,(580134-S)/250));
 FAR.visible=tf<.9&&!n&&(!westKey||S>=672000&&S<710400);FAR.m.uniforms.dk.value=.35+.65*L_}
 {const e=.12+.88*L_;M.paddy.envMapIntensity=.42*e*e*(n?.25:1);M.water.envMapIntensity=.55*e*e*(n?.25:1);M.pond.envMapIntensity=.5*e*e*(n?.25:1);M.rail.envMapIntensity=.9*(n?.3:e)}uN.value=n?1:Math.max(0,(.8-L_)*1.6);M.sea.emissive.setRGB(.0032*L_*L_+.0002,.0176*L_*L_+.0006,.0296*L_*L_+.0015);M.tent.emissive.setRGB(.34*L_*L_,.255*L_*L_,.14*L_*L_);M.plat.emissive.setHex(0x1c1b17).multiplyScalar(uN.value);M.corr.emissive.setHex(0x2a2a26).multiplyScalar(uN.value);M.yel.emissive.setHex(0x141208).multiplyScalar(uN.value);
 lights(o,null,st.s,st.k,n);ren.toneMappingExposure=1}
function shadow(cx,cz,force){if(Q>0&&(!shT||Math.hypot(shT[0]-cx,shT[1]-cz)>5||force)){shT=[cx,cz];const h=westKey?HhS(S_of(st.k,st.s)):0;sun.target.position.set(cx,h,cz);sun.position.set(cx+SD.x*200,h+SD.y*200,cz+SD.z*200);sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true}}
let vs='',fc=0;const obs=[];
// 3D 的平交道有斜交，也有公路中心與事件參考點不重合的情形。
// 顯示、碰撞共用同一中心和方向，判斷不依賴這一幀是否有繪圖。
function roadPose(T){
  const k=st.k;
  let tt=T,bd=240,g=null;
  for(const X of XS){
    const c=k==='S'?X.g.s:X.g.sn;
    if(Math.abs(c-T)<bd){bd=Math.abs(c-T);tt=c;g=X.g}
  }
  const p=at(k,tt),a=g?Math.atan2(g.dx,g.dz):Math.atan2(p.nx,p.nz);
  const s=Math.sign(Math.sin(a)*p.nx+Math.cos(a)*p.nz)||1;
  return {p,a,s,tt};
}
function roadContact(T,x,tail,head){
  // 車體外框取自 carGeo。列車側向淨空為既有 3 m 中心距檢查的一半。
  const {p,a,s,tt}=roadPose(T),vx=Math.sin(a)*s,vz=Math.cos(a)*s;
  const u=vx*p.dx+vz*p.dz,w=vx*p.nx+vz*p.nz;
  const y=x-.6,h=(head-tail)*.5,dx=(head+tail)*.5-tt-y*u,dz=(SIDX.size?sideAt(tt):0)-y*w;
  const U=Math.abs(u),W=Math.abs(w);
  return Math.abs(dx)<=h+2.2*U+.88*W && Math.abs(dz)<=1.5+2.2*W+.88*U &&
    Math.abs(dx*u+dz*w)<=2.2+h*U+1.5*W && Math.abs(dx*w-dz*u)<=.88+h*W+1.5*U;
}
// 取景用既有四個車外視角起步，與行車視角、車內走動和列車里程分開。
function photoCamera(o,k,T,viewT){
 const a=o.photo;
 if(!a.position){
  a.position=cam.position.clone();
  a.yaw=cam.rotation.y-look[0];a.pitch=cam.rotation.x-look[1];
 }
 a.yaw+=a.turn;a.pitch=Math.max(-1.56,Math.min(1.56,a.pitch+a.tilt));
 a.turn=a.tilt=0;
 const p=a.position,c=Math.cos(a.yaw),s=Math.sin(a.yaw);
 if(a.travel){
  const step=a.travel/Math.max(1,Math.hypot(a.right,a.forward,a.up));
  p.x+=step*(a.right*c-a.forward*s);
  p.z-=step*(a.right*s+a.forward*c);
  p.y+=step*a.up;a.travel=0;
 }
 // 近車取景範圍限制在已載入的路段，不要求載入遠方圖磚。
 const origin=at(k,T),d=Math.hypot(p.x-origin.x,p.z-origin.z),radius=Math.max(380,o.len+70);
 if(d>radius){
  p.x=origin.x+(p.x-origin.x)*radius/d;
  p.z=origin.z+(p.z-origin.z)*radius/d;
 }
 cam.position.copy(p);
 const t=cameraTrack(k,viewT),ground=at(k,t);
 p.y=Math.max(ground.h+.25,Math.min(ground.h+100,p.y));
 cam.position.copy(p);
 cam.rotation.set(a.pitch,a.yaw,0,'YXZ');
 const fov=2*Math.atan(Math.tan((o.vw<o.vh?33:25)*Math.PI/180)/a.zoom)*180/Math.PI;
 if(cam.fov!==fov||cam.near!==.075){
  cam.near=.075;cam.fov=fov;cam.updateProjectionMatrix();
 }
 return t;
}
function draw(o){const k=st.k,T=st.s,q=at(k,T),S=S_of(k,T);fc++;
 const key=[o.vw,o.vh,o.foc|0,o.hz|0,Q,qi,o.ext,!!o.photo].join();if(key!=vs){vs=key;ren.setPixelRatio(Math.min(devicePixelRatio||1,QLD[qi][1]));ren.setSize(o.vw,o.vh,true);cam.aspect=o.vw/o.vh;cam.near=o.ext>=5?(/^emu3000/.test(o.self?.key)?.035:.12):.4;if(o.ext){cam.fov=(o.vw<o.vh?66:50)+(o.ext>=5?8:0);cam.clearViewOffset()}else{cam.fov=2*Math.atan(o.vh/2/o.foc)*180/Math.PI;cam.setViewOffset(o.vw,o.vh,0,o.vh/2-o.hz,o.vw,o.vh)}cam.updateProjectionMatrix();shT=null}
 for(const g of o.sidings||[])if(Math.abs(g.T-T)<1500)sideOf(g.key,g.T,g.a,g.n);
 const off=SIDX.size?sideAt:null,oq=off?off(T):0,f=at(k,Math.min(PA[k].L-1,T+40)),of=off?off(T+40):0;const bx=q.x+q.nx*oq,bz=q.z+q.nz*oq;let yaw=Math.atan2(-(f.x+f.nx*of-bx),-(f.z+f.nz*of-bz))*.5+0,ya=Math.atan2(-q.dx,-q.dz),yb=Math.atan2(-(f.x+f.nx*of-bx),-(f.z+f.nz*of-bz));let d=yb-ya;d=Math.atan2(Math.sin(d),Math.cos(d));yaw=ya+d*.5;const pit=(f.h-q.h)/42;
 let viewT=T;
 if(!o.ext){{const h=o.sh||{x:0,y:0,r:0,p:0,w:0,b:0},X=o.camX+h.x;cam.position.set(bx+q.nx*X,q.h+o.camY+h.y,bz+q.nz*X);cam.rotation.set(pit+h.p+h.b*.7,yaw+h.w,o.roll+h.r,'YXZ')}}
 else{const L=o.len,V=[null,o.photo?[4.6,2.55,-10,0]:[8.5,4.2,-10,-.5],[0,9.5,24,0],[5.2,2.2,-38,0],[2.2,4.6,L+22,0]][o.ext]||[0,9.5,24,0];viewT=Math.min(PA[k].L-5,Math.max(5,T-V[2]));
 const u=at(k,viewT),uo=off?off(viewT):0;
 const w=Math.max(portalClearance(viewT),S<251000&&u.h<-5?1:0);
 let h=V[1]+(Math.min(V[1],4.9)-V[1])*w,x=V[0]+(Math.min(V[0],1.95)-V[0])*w;
 cam.position.set(u.x+u.nx*(x+uo),u.h+h,u.z+u.nz*(x+uo));const aim=o.ext===2?T+45:o.ext===4?T-L*.5:T-(o.photo&&o.ext===1?5:14);
 const tg=at(k,Math.max(5,Math.min(PA[k].L-5,aim))),to=off?off(aim):0;const ax=tg.x+tg.nx*to-cam.position.x,az=tg.z+tg.nz*to-cam.position.z;cam.rotation.set(Math.atan2(tg.h+1.9-cam.position.y,Math.hypot(ax,az))+look[1],Math.atan2(-ax,-az)+look[0],0,'YXZ');
 if(o.photo)viewT=photoCamera(o,k,T,viewT);
 else if(o.ext<=4)viewT=extMove(k,T,o.ext,L)??viewT;
 }
 if(o.ext>=5&&o.self){
   const c=train('me',o.self.key,o.self).cars[o.ext-5];
   if(c)viewT=T-c.userData.d;
 }
 spot.position.set(bx+q.dx*.5,q.h+2.4,bz+q.dz*.5);spot.target.position.set(bx+q.dx*60,q.h-1.2,bz+q.dz*60);spot.target.updateMatrixWorld();
 let dyn=false;altM=1;
 if(o.onc){const ot=k=='S'?'N':'S',HT=T_of(ot,S_of(k,o.onc.T));st.ox=HT;const r=train('on',o.onc.ty+'|'+o.onc.n+(o.onc.svc?'|'+o.onc.svc:''),o.onc.ty=='freight'?{loco:'r200',kind:'cont',n:o.onc.n}:{n:o.onc.n,svc:o.onc.svc});placeTrain(r,ot,HT,o.onc.k?sdOff(o.onc.k):null,2600);dyn=Math.abs(o.onc.T-T)<170||(o.onc.T<T&&o.onc.T+r.len>T-60)}else{hideTrain('on');st.ox=-1e6}
 if(o.onc2){const ot=k=='S'?'N':'S',HT=T_of(ot,S_of(k,o.onc2.T)),r=train('on2',o.onc2.ty+'|'+o.onc2.n+(o.onc2.svc?'|'+o.onc2.svc:''),{n:o.onc2.n,svc:o.onc2.svc});placeTrain(r,ot,HT,o.onc2.k?sdOff(o.onc2.k):null,2600);dyn=dyn||Math.abs(o.onc2.T-T)<170}else hideTrain('on2');
 if(o.ovt&&(oq||o.khs||o.ovt.k)){const r=train('ov',o.ovt.ty+(o.ovt.svc?'|'+o.ovt.svc:''),o.ovt.ty=='freight'?{loco:'r200',kind:'cont',n:16}:{n:o.ovt.n,svc:o.ovt.svc});placeTrain(r,k,o.ovt.T,o.ovt.k?sdOff(o.ovt.k):null,2600);dyn=true}else hideTrain('ov');
 if(o.wt){const r=train('wt',o.wt.ty+(o.wt.svc?'|'+o.wt.svc:''),{n:o.wt.n,svc:o.wt.svc});placeTrain(r,k,o.wt.T,sdOff(o.wt.k));dyn=dyn||Math.abs(o.wt.T-T)<260}else hideTrain('wt');
 altM=0;if(o.ext&&o.self){const r=train('me',o.self.key,o.self);placeTrain(r,k,T,off);r.hl.forEach(m=>m.visible=!!o.hl);wiperRig.drive(r,o.wipe||0,o.wipeTime);in8(r,o);dyn=true}else{X3.leave();hideTrain('me')}
 env(o,S,o.ext>=5?cameraTrack(k,viewT):viewT);
 // 平交道障礙車
 (o.obs||[]).forEach((e,i)=>{let m=obs[i];if(!m){m=obs[i]=new THREE.Mesh(CARG,new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=true;scene.add(m)}const {p,a,s}=roadPose(e.T);m.visible=true;m.material.color.set(e.c||'#c3c8cd');m.position.set(p.x+Math.sin(a)*s*(e.x-.6),p.h+.04,p.z+Math.cos(a)*s*(e.x-.6));m.rotation.y=a});for(let i=(o.obs||[]).length;i<obs.length;i++)obs[i].visible=false;
 const bl_=fc%16<8;for(const t of TILES.values())for(const x of t.xsg||[]){const on=x.S!=null?k=='S'&&(o.alarm||[]).length>0&&(o.obs||[]).some(e=>e.T-x.S>-20&&e.T-x.S<1500):(o.alarm||[]).some(z=>Math.abs(z-x.xz)<5);x.sp.forEach((s,i)=>s.visible=on&&(i%2==0)==bl_)}
 const fw=o.ext?(o.ext==2?10:-8):48;shadow(q.x+q.dx*fw,q.z+q.dz*fw,dyn&&fc%3==0);crossings(o.dt,performance.now()/1000);lampSet(o);glowT(o);pidTick(S,o.dt);redTick(k,S,o);rainPre(o,S,k,T);
 try{
   if(!rayLight.begin(o)){ren.render(scene,cam);rayLight.finish()}
 }finally{rayLight.detach()}
 // 駕駛室需等本幀相機定位，再畫玻璃和雨刷。
 if(!o.cabGlass)rainPost(o);
 if(!o.photo)tuneQ(o)}
// 自動畫質：一格一格升降，先動解析度，最後才關陰影（換 Q 要重編材質，會頓一下）。[Q, 解析度倍數]
// 降：連續 5 秒不到 22 格（不到 14 格時 3 秒、一次三格）；升：連續 15 秒超過 27 格（手機省電模式最多 30 格也升得上去）。
// 升完 10 秒內慢了四分之一以上就退回，3 分鐘內不再試。剛開始、暫停回來、載入時卡一下都不算
const QLD=[[0,1],[0,1.25],[0,1.5],[1,1.5],[1,1.75],[1,2],[2,2],[2,3]],qPix=i=>innerWidth*innerHeight*Math.min(devicePixelRatio||1,QLD[i][1])**2;
let fps=40,slow=0,up=0,cool=8,big=0,cap=9,capT=0,ref=0,refT=0,qi=Q>1?6:Q<1?2:5;if(mob)while(qi>3&&qPix(qi)>2.6e6)qi--;/* 平板畫面大，從低一點開始 */
// 玩家自己選的畫質（設定頁、暫停畫面）：自動以外就固定不動
const QM={low:1,mid:3,high:5,max:7},qi0=qi;let qm=QM[localGet('qm')]?localGet('qm'):'auto';if(QM[qm])qi=QM[qm];Q=QLD[qi][0];
W3.qm=v=>{if(v==null||v===qm)return qm;qm=QM[v]?v:'auto';localSet('qm',qm);qi=QM[qm]??qi0;slow=up=ref=0;cap=9;capT=0;cool=8;fps=40;vs='';if(QLD[qi][0]!=Q)setQ(QLD[qi][0]);return qm};
function stepQ(n){const pr=i=>Math.min(devicePixelRatio||1,QLD[i][1]),a=qi,top=mob?5:6,g=Math.sign(n);let i=qi;for(let k=Math.abs(n);k>0;k--){let j=i+g;while(j>0&&j<top&&QLD[j][0]==QLD[i][0]&&pr(j)==pr(i))j+=g;/* 螢幕本來就只有 1 倍時，倍數不同也一樣，跳過 */if(j<0||j>top)break;i=j}slow=up=0;cool=2;if(i==a)return false;qi=i;vs='';if(QLD[i][0]!=Q)setQ(QLD[i][0]);return true}
function tuneQ(o){if(qm!='auto')return;const d=o.dt;if(!o.run){cool=Math.max(cool,2);return}if(!(d>0))return;if(d>.2){if(++big<4)return}else big=0;
 fps+=(1/Math.max(d,.004)-fps)*.03;if(capT>0&&(capT-=d)<=0)cap=9;if(cool>0){cool-=d;slow=up=0;return}
 if(ref){refT+=d;if(refT>10)ref=0;else if(fps<ref*.75&&fps<45){ref=0;stepQ(-1);cap=qi;capT=180;return}}
 if(fps<22){up=0;slow+=d;if(slow>(fps<14?3:5)){if(ref){cap=qi-1;capT=180}ref=0;stepQ(fps<14?-3:-1)}}
 else{slow=0;if(fps>27&&qi<Math.min(cap,mob?5:6)){up+=d;if(up>15){const f=fps;if(stepQ(1)){ref=f;refT=0}}}else up=0}}
function setQ(q){Q=q;sun.castShadow=q>0;sun.shadow.mapSize.setScalar(q>1?2048:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}shT=null;for(const k in M)M[k].needsUpdate=true;vs=''}
(async()=>{try{const[l,f,f2,f3]=await Promise.all([initialData('t/line.json'),initialData('t/far.json'),initialData('t/far2.json'),initialData('t/far3.json')]);LI=l;LI.mt=window.R3DATA.mt;LI.tn=window.R3DATA.tn;LI.H=l.H.map(hRamp);PA={S:decode(l.S),N:decode(l.N)};if(l.dc)for(const k of['S','N']){const p=PA[k],D=l.dc[k];for(let i=0;i<p.n;i++){const j=Math.min(D.length-2,Math.floor(i/250)),f=Math.min(1,i/250-j);p.c[i]+=D[j]+(D[j+1]-D[j])*f}for(let i=1;i<p.n;i++)if(p.c[i]<=p.c[i-1])p.c[i]=p.c[i-1]+1e-4;p.L=p.c[p.n-1]}LI.L=[PA.S.L,PA.N.L];altInit();buildFar(f);buildFar2(f2);buildFar2(f3);while(loaded<pend)await new Promise(r=>setTimeout(r,40));initBld();setQ(Q);era=window.R3ERA||'old';if(W3.brW)W3.br(W3.brW);if(H)own();W3.ok=true;W3._=()=>({NOSE,noseGeo:d=>noseGeo(d),TILES,scene,ren,cam,SIG,XS,gat,at,S_of,T_of,PA,LI,trainOf,carOf,THREE,SIDX,st,sideOf,M})}catch(e){W3.fail=String(e&&e.message||e);console.warn('3D',e)}})();
