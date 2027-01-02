
// ===== 3D 駕駛室：板金、錶、燈、把手都是立體的，螢幕內容即時畫（依實車照片排版） =====
W3.cab=(()=>{const sc=new THREE.Scene,cc=new THREE.PerspectiveCamera(50,1,.03,12),V3=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
 const hem=new THREE.HemisphereLight(0xe6edf5,0x39342e,1),key=new THREE.DirectionalLight(0xfff3e0,2.4),fil=new THREE.DirectionalLight(0xdfe8f2,.8),scl=new THREE.PointLight(0xa9c4ff,0,1.7,1.4),dome=new THREE.PointLight(0xe3e8f1,0,1.16,1.4);
 key.position.set(.75,1.35,-2.1);key.target.position.set(0,-.4,-.8);fil.position.set(-1.6,.9,1.2);fil.target.position.set(.1,-.3,-1);scl.position.set(.05,-.1,-.62);dome.position.set(.238,.024,-.589);sc.add(hem,key,key.target,fil,fil.target,scl,dome);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.5,right:1.5,top:1.1,bottom:-1.1,near:.2,far:5});key.shadow.bias=-.0012;key.shadow.normalBias=.004;
 let envT=null;const mkEnv=()=>{const s=new THREE.Scene,b=(c,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c[0],c[1],c[2]),side:THREE.DoubleSide}));m.position.set(x,y,z);s.add(m)};b([.16,.16,.165],0,0,0,8,5,8);b([5,5.4,6],0,.9,-3.6,4.4,1.5,.1);b([2.6,2.8,3],-3.7,.6,.6,.1,1.3,1.8);b([1.4,1.5,1.6],3.7,.6,.6,.1,1.2,1.5);b([.05,.05,.05],0,-2.3,0,8,.1,8);b([.7,.68,.62],0,2.35,.5,2.6,.05,.7);const p=new THREE.PMREMGenerator(ren);envT=p.fromScene(s,.03).texture;p.dispose()};
 let TT=[],root=null,cur='',upd=[],scr=[],bk=null,at=null,dirty=2,hole=null,view={},mats=null,lastN='',hits=[],lvw=1,lvh=1;
 // ---- 貼圖冊（錶面、銘牌、鍵盤） ----
 const AW=2048,AH=2048,PPM=2300;let aC,aX,aY,aR,aM;
 const alloc=(w,h,fn,k,ppm=PPM)=>{if(k&&aM.has(k))return aM.get(k);const W=Math.ceil(w*ppm),H=Math.ceil(h*ppm);if(aX+W+4>AW){aX=2;aY+=aR+4;aR=0}if(aY+H>AH)return[0,.001,0,.001];const c=aC;c.save();c.translate(aX,aY);c.beginPath();c.rect(0,0,W,H);c.clip();fn(c,W,H);c.restore();const r=[aX/AW,(aX+W)/AW,1-(aY+H)/AH,1-aY/AH];aX+=W+4;aR=Math.max(aR,H);if(k)aM.set(k,r);return r};
 const FNT='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',tx=(c,s,x,y,z,col,wt=700,al='center',mw)=>{c.font=wt+' '+z+'px '+FNT;c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';mw?c.fillText(s,x,y,mw):c.fillText(s,x,y)};
 // ---- 幾何工具 ----
 const Mx=(p,r,s)=>new THREE.Matrix4().compose(V3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),V3(...(s||[1,1,1])));
 const lin=c=>new THREE.Color(c);
 const put=(m,g,F,p,c,r,s,B=bk)=>{const q=g.clone();q.applyMatrix4(Mx(p,r,s));if(F)q.applyMatrix4(F);const n=q.attributes.position.count,a=new Float32Array(n*3),k=lin(c||'#fff');for(let i=0;i<n;i++){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}q.setAttribute('color',new THREE.BufferAttribute(a,3));(B[m]=B[m]||[]).push(q)};
 const merge=L=>{let n=0,k=0;for(const g of L){n+=g.attributes.position.count;k+=g.index?g.index.count:g.attributes.position.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2),I=new Uint32Array(k);let a=0,b=0;for(const g of L){const v=g.attributes.position.count;P.set(g.attributes.position.array.subarray(0,v*3),a*3);N.set(g.attributes.normal.array.subarray(0,v*3),a*3);C.set(g.attributes.color.array,a*3);if(g.attributes.uv)U.set(g.attributes.uv.array.subarray(0,v*2),a*2);if(g.index)for(let i=0;i<g.index.count;i++)I[b++]=g.index.array[i]+a;else for(let i=0;i<v;i++)I[b++]=a+i;a+=v;g.dispose()}const o=new THREE.BufferGeometry;o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute('normal',new THREE.BufferAttribute(N,3));o.setAttribute('color',new THREE.BufferAttribute(C,3));o.setAttribute('uv',new THREE.BufferAttribute(U,2));o.setIndex(new THREE.BufferAttribute(I,1));return o};
 // 霧面烤漆和拉絲金屬的紋理固定在零件上。全台共用一張 128²，
 // 以合批後的座標投影，旋轉把手不用重建紋理或材質。
 function finishMap(){
  const size=128,p=new Uint8Array(size*size*4);
  let seed=901;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let y=0;y<size;y++){
   const line=random()*9;
   for(let x=0;x<size;x++){
    const v=216+line+29*random(),i=(y*size+x)*4;
    p[i]=p[i+1]=p[i+2]=v;p[i+3]=255;
   }
  }
  const map=new THREE.DataTexture(p,size,size);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
  return map;
 }
 function surfaceUV(geo,metal){
  const {position:p,normal:n,uv}=geo.attributes;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
   uv.setXY(i,(nx>ny&&nx>nz?z:x)*(metal?.83:3.3),(ny>nx&&ny>nz?z:y)*(metal?6.4:3.3));
  }
 }
 const flush=(B,par)=>{for(const k in B){const m=new THREE.Mesh(merge(B[k]),mats[k]);
  if(k==='me'||k==='pl'||k==='wa'||k==='deck')surfaceUV(m.geometry,k==='me');
  m.castShadow=!/at|gs/.test(k);m.receiveShadow=true;m.renderOrder=k=='at'?1:k=='gs'?4:0;par.add(m)}};
 const rs=(w,h,r,S=new THREE.Shape)=>{const x=w/2,y=h/2;r=Math.min(r,x-1e-4,y-1e-4);S.moveTo(-x+r,-y);S.lineTo(x-r,-y);S.absarc(x-r,-y+r,r,-PI/2,0);S.lineTo(x,y-r);S.absarc(x-r,y-r,r,0,PI/2);S.lineTo(-x+r,y);S.absarc(-x+r,y-r,r,PI/2,PI);S.lineTo(-x,-y+r);S.absarc(-x+r,-y+r,r,PI,PI*1.5);return S};
 const GC=new Map,gc=(k,f)=>{let g=GC.get(k);if(!g)GC.set(k,g=f());return g};
 const plG=(w,h,d,r=.006,b=.0015)=>gc('p'+[w,h,d,r,b],()=>new THREE.ExtrudeGeometry(rs(w-2*b,h-2*b,r),{depth:Math.max(1e-4,d-b),bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5}));
 const frG=(w,h,iw,ih,d,r,ir,b=.0025)=>gc('f'+[w,h,iw,ih,d,r,ir],()=>{const S=rs(w-2*b,h-2*b,r);S.holes.push(rs(iw+2*b,ih+2*b,ir,new THREE.Path));return new THREE.ExtrudeGeometry(S,{depth:d-b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:5})});
 const cy=(r,h,n=24,r2=r)=>gc('c'+[r,h,n,r2],()=>new THREE.CylinderGeometry(r2,r,h,n).rotateX(PI/2).translate(0,0,h/2)),bxG=gc('b',()=>new THREE.BoxGeometry(1,1,1)),spG=(r,n=16)=>gc('s'+[r,n],()=>new THREE.SphereGeometry(r,n,n>>1)),dm=(r,f=.45,n=18)=>gc('d'+[r,f,n],()=>new THREE.SphereGeometry(r,n,6,0,PI*2,0,PI/2).rotateX(PI/2).scale(1,1,f)),to=(r,t,n=28)=>gc('t'+[r,t,n],()=>new THREE.TorusGeometry(r,t,8,n));
 const box=(m,F,x,y,z,w,h,d,c,r)=>put(m,bxG,F,[x,y,z],c,r,[w,h,d]);
 const dq=(F,x,y,w,h,uv,z=.0006,B=bk,k='at')=>{const g=new THREE.PlaneGeometry(w,h);const a=g.attributes.uv.array;a.set([uv[0],uv[3],uv[1],uv[3],uv[0],uv[2],uv[1],uv[2]]);put(k,g,F,[x,y,z],'#ffffff',0,0,B)};
 // ---- 零件 ----
 const scw=(F,x,y,z=0,r=.0032)=>{put('me',cy(r,.0016,8),F,[x,y,z],'#8d9094');box('pl',F,x,y,z+.0017,r*1.5,r*.3,.0004,'#1a1b1c',[0,0,x*97%3])};
 const plate=(F,x,y,w,h,c,o={})=>{put(o.m||'pl',plG(w,h,o.d||.003,o.r??.006),F,[x,y,0],c);if(o.s!==0){const q=o.i||.009;for(const a of[-1,1])for(const b of[-1,1])scw(F,x+a*(w/2-q),y+b*(h/2-q),o.d||.003)}return(o.d||.003)};
 let NLB=0;const lab=(F,x,y,w,h,s,o={})=>{if(NLB)return;const uv=alloc(w,h,(c,W,H)=>{if(o.bg){c.fillStyle=o.bg;c.beginPath();c.roundRect(0,0,W,H,H*.12);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.5;c.strokeRect(1,1,W-2,H-2)}const L=String(s).split('|'),z=Math.min(H/L.length*.78,W/Math.max(...L.map(q=>[...q].reduce((a,k)=>a+(k.charCodeAt()>255?1:.58),0)))*.94);L.forEach((q,i)=>tx(c,q,W/2,H*(i+.54)/L.length,z,o.fg||'#dcdcd6',o.wt||700))},'L'+[w,h,s,o.bg,o.fg]);dq(F,x,y,w,h,uv,o.z||.0036)};
 const nk=(F,x,y,s,w=.036)=>lab(F,x,y,w,.0095,s,{bg:'#b9b7b0',fg:'#1b1b1b'}),wk=(F,x,y,s,w=.034,h=.008)=>lab(F,x,y,w,h,s,{fg:'#d9d9d4'});
 const lamp=(F,x,y,r,c,f,z=.003,sq)=>{put('me',sq?frG(r*2.7,r*2.7,r*1.9,r*1.9,.005,.002,.001,.001):to(r*1.12,r*.2,22),F,[x,y,z+(sq?0:.001)],sq?'#c9ccce':'#b4b8bb');const m=new THREE.MeshStandardMaterial({color:c,roughness:.28,envMapIntensity:.7,emissive:c,emissiveIntensity:0});const M=new THREE.Mesh(sq?plG(r*1.95,r*1.95,.004,.001,.0008):dm(r,.42),m);M.applyMatrix4(Mx([x,y,z]));M.applyMatrix4(F);root.add(M);const b=lin(c),lo=b.clone().multiplyScalar(.36);upd.push(s=>{const on=!!(f&&f(s));if(M.userData.o!==on){M.userData.o=on;m.emissiveIntensity=on?1.5:0;m.color.copy(on?b:lo)}})};
 const btn=(F,x,y,r,c,z=.003)=>{put('me',cy(r*1.32,.004,26,r*1.24),F,[x,y,z],'#c4c7ca');put('gl',cy(r,.0085,22,r*.97),F,[x,y,z],c);put('gl',dm(r*.97,.12),F,[x,y,z+.0085],c)};
 const mush=(F,x,y,r,c='#c3201c',z=.003,ring)=>{if(ring)put('gl',cy(r*1.5,.003,30),F,[x,y,z],ring);put('me',cy(r*.75,.012,20),F,[x,y,z],'#85898c');put('gl',cy(r*.8,.008,24,r),F,[x,y,z+.012],c);put('gl',dm(r,.42,24),F,[x,y,z+.02],c)};
 const tog=(F,x,y,a=.35,z=.003)=>{put('me',cy(.0058,.004,6),F,[x,y,z],'#a7abae');put('me',cy(.0026,.017,8,.0036),F,[x,y,z+.003],'#d3d6d8',[-a,0,0])};
 const rot=(F,x,y,r,a=0,o={})=>{const z=o.z||.003;if(o.pl){put('pl',plG(r*3.4,r*3.4,.0025,.003),F,[x,y,0],o.pl);for(const i of[-1,1])for(const j of[-1,1])scw(F,x+i*r*1.45,y+j*r*1.45,.0025,.0022)}put('gl',cy(r,.006,24),F,[x,y,z],'#121314');put('gl',plG(r*.62,r*2.1,.016,r*.25,.0015),F,[x,y,z+.004],'#17181a',[0,0,a]);box('at0',F,x-Math.sin(a)*r*.7,y+Math.cos(a)*r*.7,z+.0208,r*.12,r*.5,.0004,'#f2f2f0',[0,0,a])};
 const brk=(F,x,y,n,w=.0155,h=.05,c='#1f8fbf')=>{for(let i=0;i<n;i++){const X=x+(i-(n-1)/2)*w;put('pl',plG(w*.94,h*.55,.014,.001,.0008),F,[X,y,.003],c);put('gl',plG(w*.5,h*.22,.008,.001,.0008),F,[X,y+h*.06,.016],i%3==2?'#101112':'#e9ecec');lab(F,X,y+h*.78,w*.62,h*.85,'電|源|斷|路',{bg:'#e6e6e0',fg:'#222',z:.0042});wk(F,X,y-h*.42,['燈','空調','ATP','無線','雨刷','廣播'][i%6],w*.95,.006)}};
 const gFace=(kind,r)=>alloc(r*2,r*2,(c,W)=>{const R=W/2,dk=kind=='dk'||kind=='da'||kind=='ld'||kind=='m9'||kind=='b9';c.fillStyle=dk?'#0f1011':'#f1efe6';c.beginPath();c.arc(R,R,R-.5,0,7);c.fill();const g=c.createRadialGradient(R,R,R*.6,R,R,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.22)');c.fillStyle=g;c.fill();const [mx,st,sub,u,l1,l2]={mr:[12,2,5,'bar','RED-MAIN RESERVOIR','BLACK-BRAKE PIPE'],bc:[12,2,5,'bar','RED-BRAKE CYLINDER 1','BLACK-CYLINDER 2'],bc6:[6,1,5,'bar','BRAKE CYLINDER',''],dk:[12,2,5,'bar','',''],kv:[30,5,5,'kV','',''],a:[6,2,4,'×100 A','',''],v:[150,25,5,'V','',''],sp:[120,20,4,'km/h','',''],rpm:[25,5,5,'×100 rpm','',''],da:[12,2,5,'','',''],ld:[15,5,5,'','',''],m9:[12,1,5,'bar','',''],b9:[10,1,5,'bar','',''],ca:[4,1,5,'A','','']}[kind];const A=v=>PI*.75+v/mx*PI*1.5,k=dk?'#f0f0ea':'#161616';c.strokeStyle=k;for(let i=0;i<=mx/st*sub;i++){const a=A(i*st/sub),b=i%sub==0;c.lineWidth=b?R*.03:R*.013;c.beginPath();c.moveTo(R+Math.cos(a)*R*.92,R+Math.sin(a)*R*.92);c.lineTo(R+Math.cos(a)*R*(b?.78:.85),R+Math.sin(a)*R*(b?.78:.85));c.stroke();if(b&&kind!='da'&&kind!='ld')tx(c,kind=='ca'?['200','100','0','100','200'][i/sub]:String(Math.round(i*st/sub)),R+Math.cos(a)*R*.62,R+Math.sin(a)*R*.62,R*.2,k,700)}c.lineWidth=R*.012;c.beginPath();c.arc(R,R,R*.92,PI*.75,PI*2.25);c.stroke();if(l1){tx(c,'PRESSURE GAUGE',R,R*.62,R*.085,k,700);tx(c,l1,R,R*.72,R*.085,'#b5221c',700);tx(c,l2,R,R*.81,R*.085,k,700)}tx(c,u,R,R*1.42,R*.17,k,700);if(kind=='mr'||kind=='bc')tx(c,'Nabtesco',R,R*1.62,R*.13,'#1c4e8e',800)},'G'+kind+r,2300);
 const ndl=(r,c,w=1)=>{const S=new THREE.Shape;S.moveTo(-r*.24,-r*.05*w);S.lineTo(-r*.24,r*.05*w);S.lineTo(r*.42,r*.042*w);S.lineTo(r*.8,0);S.lineTo(r*.42,-r*.042*w);const m=new THREE.Mesh(new THREE.ShapeGeometry(S),new THREE.MeshStandardMaterial({color:c,roughness:.5,side:THREE.DoubleSide}));return m};
 const gauge=(F,x,y,r,kind,fs,o={})=>{const mx={mr:12,bc:12,bc6:6,dk:12,kv:30,a:6,v:150,sp:120,rpm:25,da:12,ld:15,m9:12,b9:10,ca:4}[kind],z=.002;put('gl',cy(r*1.16,.009,40,r*1.12),F,[x,y,0],o.ring||'#0d0e0f');put('gl',to(r*1.06,r*.075,40),F,[x,y,.0095],o.ring||'#141516');const f=new THREE.Mesh(new THREE.CircleGeometry(r*1.02,40),mats.gf);{const uv=gFace(kind,r),a=f.geometry.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,uv[0]+a.getX(i)*(uv[1]-uv[0]),uv[2]+a.getY(i)*(uv[3]-uv[2]))}f.applyMatrix4(Mx([x,y,.0098]));f.applyMatrix4(F);f.receiveShadow=true;root.add(f);
  fs.forEach(([g,c],i)=>{const p=new THREE.Group,n=ndl(r,c,1.2);p.applyMatrix4(Mx([x,y,.0112+i*.0008]));p.applyMatrix4(F);p.add(n);root.add(p);let v=0;upd.push(s=>{v+=((g(s)||0)-v)*.2;n.rotation.z=-(PI*.75+Math.max(0,Math.min(1,v/mx))*PI*1.5)})});put('gl',cy(r*.09,.004,14),F,[x,y,.0118],'#202122');put('gs',new THREE.CircleGeometry(r*1.02,32),F,[x,y,.016],'#ffffff')};
 const scrn=(F,x,y,w,h,name,ms,o={})=>{const m=o.m??.014,z=o.z||0,d=o.d||.014;put(o.mt||'pl',frG(w+m*2+(o.mx||0),h+m*2,w,h,d,o.r??.008,.003,Math.min(.0025,m/5)),F,[x,y,z],o.c||'#101112');if(o.s!==0)for(const a of[-1,1])for(const b of[-1,1])scw(F,x+a*(w/2+m*.55),y+b*(h/2+m*.55),z+d,.0026);const c=document.createElement('canvas'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(4,an);const M=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));M.applyMatrix4(Mx([x,y,z+.004]));M.applyMatrix4(F);root.add(M);put('gs',new THREE.PlaneGeometry(w,h),F,[x,y,z+.0062],'#ffffff');scr.push({c,t,M,w,h,name,ms,next:0,first:1,pos:V3(0,0,0).applyMatrix4(M.matrix)})};
 const pabox=(F,x,y,w=.13)=>{const h=w*.62;put('pl',plG(w,h,.02,.004),F,[x,y,0],'#c9ae63');const uv=alloc(w*.96,h*.94,(c,W,H)=>{c.fillStyle='#cdb268';c.fillRect(0,0,W,H);c.fillStyle='#20231f';c.fillRect(W*.07,H*.08,W*.33,H*.2);c.fillStyle='#8a937a';c.fillRect(W*.1,H*.11,W*.27,H*.14);c.fillStyle='#b3261d';c.fillRect(W*.27,H*.38,W*.29,H*.54);c.fillStyle='#e6cf9a';c.beginPath();c.arc(W*.415,H*.65,H*.2,0,7);c.fill();c.fillStyle='#b3261d';c.beginPath();c.arc(W*.415,H*.65,H*.08,0,7);c.fill();for(let i=0;i<5;i++)for(let j=0;j<5;j++){c.fillStyle='#3a321c';c.beginPath();c.arc(W*(.63+i*.035),H*(.4+j*.075),H*.018,0,7);c.fill()}tx(c,'列車廣播',W*.6,H*.14,H*.1,'#2a2413',700);tx(c,'音量',W*.68,H*.86,H*.075,'#2a2413');tx(c,'電源',W*.88,H*.86,H*.075,'#2a2413')},'pa'+w);dq(F,x,y,w*.96,h*.94,uv,.0207);for(const a of[.18,.38])put('gl',cy(w*.035,.011,16),F,[x+w*a,y-h*.22,.02],'#131414');put('gl',cy(w*.018,.003,10),F,[x+w*.2,y+h*.3,.02],'#46c95a')};
 const keypad=(F,x,y,w=.2,h=.1)=>{put('pl',plG(w,h,.03,.004),F,[x,y,0],'#3b8fc0');const uv=alloc(w*.97,h*.95,(c,W,H)=>{c.fillStyle='#3e95c7';c.fillRect(0,0,W,H);c.fillStyle='#d9e4e6';c.fillRect(W*.03,H*.03,W*.94,H*.1);tx(c,'列車無線電話　行調　通話',W*.5,H*.085,H*.075,'#b3261d',700);c.fillStyle='#26332d';c.fillRect(W*.16,H*.24,W*.3,H*.34);c.fillStyle='#5f7f63';c.fillRect(W*.18,H*.27,W*.26,H*.28);for(let i=0;i<4;i++){c.fillStyle='#e6762a';c.beginPath();c.arc(W*.08,H*(.3+i*.17),H*.045,0,7);c.fill();c.fillStyle='#e8ecec';c.beginPath();c.arc(W*(.17+i*.1),H*.8,H*.05,0,7);c.fill()}for(let r=0;r<4;r++)for(let q=0;q<4;q++){const X=W*(.6+q*.1),Y=H*(.26+r*.19);c.fillStyle=q==3?(r==2?'#c9352b':'#e6762a'):'#f0f2f0';c.beginPath();c.arc(X,Y,H*.062,0,7);c.fill();tx(c,'123A456B789C*0#D'[r*4+q],X,Y+1,H*.085,q==3?'#fff':'#23435a',800)}},'kp'+w);dq(F,x,y,w*.97,h*.95,uv,.0307)};
 const speed=(F,x,y,w=.13,h=.13)=>{plate(F,x,y,w,h,'#101215',{d:.004});scrn(F,x,y+h*.04,w*.82,h*.66,'rec',240,{m:.004,s:0,d:.007,r:.004,z:.004});put('gl',cy(.0055,.004,14),F,[x-w*.34,y-h*.38,.004],'#35c562')};
 const paper=(F,x,y,w,h,c,s,z=.002,r=0)=>{const uv=alloc(w,h,(k,W,H)=>{k.fillStyle=c;k.fillRect(0,0,W,H);tx(k,s,W/2,H*.16,H*.12,'#222',800,'center',W*.9);k.fillStyle='rgba(0,0,0,.55)';for(let i=0;i<8;i++){k.fillRect(W*.08,H*(.3+i*.08),W*.84,1);tx(k,(TT[i]||[''])[0],W*.24,H*(.265+i*.08),H*.055,'#222',600);tx(k,(TT[i]||['',''])[1],W*.7,H*(.265+i*.08),H*.055,'#222',600)}},'pp'+s+c);const g=new THREE.PlaneGeometry(w,h);g.attributes.uv.array.set([uv[0],uv[3],uv[1],uv[3],uv[0],uv[2],uv[1],uv[2]]);put('at',g,F,[x,y,z],'#ffffff',[0,0,r])};
 // 單手主控制器（銀色刻度鼓＋黑色橫桿）；軸向＝面板左右
 const drum=(F,x,y,o={})=>{const w=o.w||.16,h=o.h||.12,dw=o.dw||.07;put('me',plG(w,h,.005,.005),F,[x,y,0],o.pc||'#b7bbbe');for(const a of[-1,1])for(const b of[-1,1])scw(F,x+a*(w/2-.009),y+b*(h/2-.009),.005);const X=x+(o.dx??-w*.16),R=.034;const g=new THREE.CylinderGeometry(R,R,dw,30,1,false,-PI*.55,PI*1.1).rotateZ(PI/2).rotateX(0);for(let i=0;i<(o.nd||2);i++){const ww=dw/(o.nd||2);const q=new THREE.CylinderGeometry(R,R,ww-.003,36).rotateZ(PI/2);put('me',q,F,[X+(i-((o.nd||2)-1)/2)*ww,y,.004],'#d8dbdd');for(let k=-6;k<=8;k++){const a=k*.13;box('at0',F,X+(i-((o.nd||2)-1)/2)*ww,y+Math.sin(a)*R*1.003,.004+Math.cos(a)*R*1.003,ww*(k%3?.35:.6),.0008,.0006,'#1b1c1d',[-a,0,0])}}
  const P=new THREE.Group;P.applyMatrix4(Mx([X,y,.004]));P.applyMatrix4(F);const B={},L=o.L||.085;put('me',cy(.0045,L-R,10),null,[0,0,R],'#cfd2d4',0,0,B);const hb=new THREE.CapsuleGeometry(.0135,o.bw||.1,5,16).rotateZ(PI/2);put('gl',hb,null,[0,0,L],'#0c0d0e',0,0,B);const J=new THREE.Group;flush(B,J);P.add(J);root.add(P);let v=0;upd.push(s=>{const t=o.f?o.f(s):-s.power*.48;v+=(t-v)*.3;if(Math.abs(t-v)>.002)dirty=1;J.rotation.x=v});
  const kx=x+w*.31;put('gl',cy(.019,.006,24),F,[kx,y-h*.08,.005],'#101112');const K=new THREE.Group;K.applyMatrix4(Mx([kx,y-h*.08,.011]));K.applyMatrix4(F);const C={};put('gl',plG(.016,.05,.016,.007),null,[0,.006,0],'#131415',0,0,C);const kj=new THREE.Group;flush(C,kj);K.add(kj);root.add(K);upd.push(s=>{const t=s.e5Dyn?1:s.dir>0?.5:s.dir<0?-.5:0;if(kj.rotation.z!=t){kj.rotation.z=t;dirty=1}});if(!o.plain){wk(F,kx-.017,y+h*.32,'前',.012,.01);wk(F,kx,y+h*.36,'0',.012,.01);wk(F,kx+.017,y+h*.32,'後',.012,.01)}put('me',cy(.0075,.008,16),F,[kx+w*.01,y+h*.2,.005],'#8a8d90')};
 const brk7=s=>s.notch<=-9||s.eb?9:Math.min(7,Math.max(0,-s.notch));// 司軔閥在第幾格
 // 銅軔機閥＋長把手（黑球）
 const brass=(F,x,y,o={})=>{if(o.steel){put('me',cy(.036,.004,32),F,[x,y,0],'#b9bab6');put('me',cy(.021,.034,24,.0205),F,[x,y,.004],'#77766e');put('me',cy(.0215,.016,6),F,[x,y,.036],'#a5a294');put('me',cy(.0135,.012,18),F,[x,y,.052],'#8b887c');put('me',dm(.0135,.9),F,[x,y,.064],'#a9a698')}else{put('me',cy(.036,.006,32),F,[x,y,0],'#8f6d2e');put('me',cy(.026,.026,24,.02),F,[x,y,.006],'#b98f45');put('me',cy(.017,.03,20,.015),F,[x,y,.03],'#caa156');put('me',cy(.0085,.014,6),F,[x,y,.058],'#d8b56b')}const P=new THREE.Group;P.applyMatrix4(Mx([x,y,.044]));P.applyMatrix4(F);const B={},L=o.L||.15;put('me',cy(.0058,L,12,.0048),null,[0,0,0],'#c9cccf',[0,-PI/2+.32,0],0,B);put('gl',spG(.0165,20),null,[-Math.cos(.32)*L,0,Math.sin(.32)*L],'#0c0d0e',0,0,B);const J=new THREE.Group;flush(B,J);P.add(J);root.add(P);let v=0;upd.push(s=>{const t=o.f?o.f(s):s.notch<=-9||s.eb?-1:(o.a||0)-s.brake*.8;v+=(t-v)*.2;if(Math.abs(t-v)>.003)dirty=1;J.rotation.z=v})};
 // 球頭直桿（前後扳）
 const stick=(F,x,y,o={})=>{put('pl',plG(.05,.09,.004,.006),F,[x,y,0],'#1b1c1e');put('gl',cy(.017,.012,20,.012),F,[x,y,.004],'#0e0f10');const P=new THREE.Group;P.applyMatrix4(Mx([x,y,.01]));P.applyMatrix4(F);const B={},L=o.L||.11;put('me',cy(.0058,L,12,.005),null,[0,0,0],'#cfd2d5',0,0,B);put('gl',spG(o.r||.019,20),null,[0,0,L],o.c||'#0c0d0e',0,0,B);const J=new THREE.Group;flush(B,J);P.add(J);root.add(P);let v=0;upd.push(s=>{const t=(o.f||(q=>-q.power*.42))(s);v+=(t-v)*.3;if(Math.abs(t-v)>.002)dirty=1;J.rotation.x=v})};
 const goose=(F,x,y,p,r=.0055)=>{put('gl',cy(.02,.014,20,.014),F,[x,y,0],'#141516');const c=new THREE.CatmullRomCurve3([V3(x,y,.01),...p.map(q=>V3(x+q[0],y+q[1],q[2]))]);put('gl',new THREE.TubeGeometry(c,24,r*.7,8),F,[0,0,0],'#17181a');const e=c.getPoint(1),d=c.getTangent(1),q=new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),d),u=new THREE.Euler().setFromQuaternion(q);put('gl',cy(r*1.5,.045,14,r*1.8),F,[e.x,e.y,e.z],'#0e0f10',[u.x,u.y,u.z])};
 const phone=(F,x,y,r=0)=>{const c='#111213';put('pl',plG(.05,.05,.01,.004),F,[x,y,0],'#55595c');put('gl',plG(.045,.19,.02,.018),F,[x,y,.018],c,[0,0,r]);put('gl',plG(.055,.05,.034,.018),F,[x-Math.sin(r)*.075,y+Math.cos(r)*.075,.014],c,[0,0,r]);put('gl',plG(.055,.05,.034,.018),F,[x+Math.sin(r)*.075,y-Math.cos(r)*.075,.014],c,[0,0,r]);const k=[];for(let i=0;i<=60;i++){const t=i/60;k.push(V3(x+Math.sin(r)*.09+Math.cos(i*1.25)*.008+t*.03,y-Math.cos(r)*.1-Math.sin(t*PI)*.12,.02+Math.sin(i*1.25)*.008))}put('gl',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(k),120,.0025,5),F,[0,0,0],'#151617')};
 const wbox=(F,x,y,n,c='#d8d6cc')=>{put('wa',plG(.13,.1*n+.04,.045,.006),F,[x,y,0],c);[['kv',s=>s.kv],['a',s=>Math.abs(s.amp)/100],['v',s=>104]].slice(0,n).forEach(([k,f],i)=>{gauge(F_off(F,[0,0,.045]),x+.012,y+(n-1)*.05-i*.1,.034,k,[[f,'#161616']],{});lab(F,x-.041,y+(n-1)*.05-i*.1-.02,.036,.011,['架線電壓','牽引電流','控制電壓'][i],{bg:'#24262a',fg:'#e8e8e2',z:.0457})})};
 const F_off=(F,p,r)=>F.clone().multiply(Mx(p,r));
 // 可以點的設備：記四個角，點的時候投影回畫面比對
 const hitQ=(F,x,y,w,h,z,name)=>hits.push([name,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>V3(x+a*w/2,y+b*h/2,z).applyMatrix4(F))]);
 const quad=n=>{const h=hits.find(k=>k[0]==n);if(!h)return null;const q=proj([h[1]],{vw:1,vh:1})[0];return q?[q[3],q[2],q[1],q[0]]:null};/* 左上、右上、右下、左下，0～1 */
 const hit=(n,u,v)=>hits.some(([k,P])=>{if(k!=n)return false;const q=proj([P],{vw:1,vh:1})[0];let c=0;for(let i=0,j=3;i<4;j=i++){const a=q[i],b=q[j];if((a[1]>v)!=(b[1]>v)&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])c^=1}return!!c});
 // ---- 車體內裝 ----
 const rpath=(P,r)=>{const out=[],n=P.length;for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],R=b[2]??r,u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),d=Math.min(R,lu*.48,lv*.48),p=[b[0]+u[0]/lu*d,b[1]+u[1]/lu*d],q=[b[0]+v[0]/lv*d,b[1]+v[1]/lv*d];for(let k=0;k<=8;k++){const t=k/8;out.push([(1-t)*(1-t)*p[0]+2*t*(1-t)*b[0]+t*t*q[0],(1-t)*(1-t)*p[1]+2*t*(1-t)*b[1]+t*t*q[1]])}}return out};
 const front=(holes,o)=>{const z=o.z??-1.38,S=new THREE.Shape;const X0=o.x0??-2.4,X1=o.x1??2.4;S.moveTo(X0,-1.4);S.lineTo(X1,-1.4);S.lineTo(X1,1.3);S.lineTo(X0,1.3);const T=o.t||.1,HP=holes.map(h=>rpath(h,o.r??.07)),EV=h=>{if(!o.cl)return h;const q=[];h.forEach((a,i)=>{const b=h[(i+1)%h.length],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.03));for(let k=0;k<n;k++)q.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])});return q};for(const h of HP)S.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));put('wa',new THREE.ExtrudeGeometry(S,{depth:T,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelOffset:-.012,bevelSegments:3}),null,[0,0,z],o.c);for(const h of HP){const c=new THREE.CatmullRomCurve3(EV(h).map(p=>V3(p[0],p[1],z+(o.gz??.012))),true,'catmullrom',o.cl?.5:.1);put('gl',new THREE.TubeGeometry(c,220,o.g||.013,7,true),null,[0,0,0],o.gc||'#0f1011');if(o.trim){const E=EV(h),e=E.map((p,i)=>{const a=E[(i+E.length-1)%E.length],b=E[(i+1)%E.length];let nx=b[1]-a[1],ny=-(b[0]-a[0]);const l=Math.hypot(nx,ny)||1;return V3(p[0]+nx/l*.03,p[1]+ny/l*.03,z+T+.012)});put('gl',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(e,true,'catmullrom',o.cl?.5:.1),220,.006,6,true),null,[0,0,0],o.trim)}}hole=[HP.map(h=>h.map(p=>V3(p[0],p[1],z+T))),HP.map(h=>h.map(p=>V3(p[0],p[1],z)))]};
 const sideWindows=[];
 const side=(sg,o)=>{const x=sg*(o.x||1.3),S=new THREE.Shape;S.moveTo(-.6,-1.5);S.lineTo(1.5,-1.5);S.lineTo(1.5,1.3);S.lineTo(-.6,1.3);if(o.win){sideWindows.push({x,points:o.win});S.holes.push(new THREE.Path(rpath(o.win,.08).map(p=>new THREE.Vector2(...p))))}put('wa',new THREE.ExtrudeGeometry(S,{depth:.03,bevelEnabled:false}),null,[x,0,0],o.c,[0,PI/2,0]);if(o.win){const h=rpath(o.win,.08);put('me',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h.map(p=>V3(x-sg*.004,p[1],-p[0])),true,'catmullrom',.1),160,.016,7,true),null,[0,0,0],o.wc||'#a9adb0')}};
 const ceil=(y,c,o={})=>{box('wa',null,0,y,-.35,2.7,.03,2.2,c);box('wa',null,0,y-.05,-1.2,2.7,.13,.12,o.c2||c,[.35,0,0]);if(o.visor){const [a,b,vy,vh,vc]=o.visor;put('gl',plG(b-a,vh*.62,.006,.012),null,[(a+b)/2,vy+.035,-1.2],vc||'#1b1d20',[.12,0,0]);for(const q of[a+.05,b-.05])put('me',cy(.006,.1,8),null,[q,vy+vh/2,-1.2],'#8c8f92',[-PI/2,0,0])}};
 // 操縱台：plan＝面板下緣折線（x,z），面板高 h、後仰 th，桌面往司機側延伸 dd
 const desk=(pl,o)=>{const yb=o.yb??-.43,h=o.h??.3,th=o.th??.38,c=o.c,ct=o.ct||c,m=o.m||'pl';const n=pl.length,nr=[];for(let i=0;i<n-1;i++){const a=pl[i],b=pl[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);nr.push([(b[1]-a[1])/l,-(b[0]-a[0])/l])}
  const off=(d,y)=>pl.map((p,i)=>{const a=nr[Math.max(0,i-1)],b=nr[Math.min(n-2,i)],mx=a[0]+b[0],my=a[1]+b[1],k=2/(mx*mx+my*my)*d;return V3(p[0]+mx*k,y,p[1]+my*k)});
  const B=off(0,yb),Tp=off(h*Math.sin(th),yb+h*Math.cos(th)),N=o.nz?pl.map(p=>V3(p[0],yb-(o.dy??.02),o.nz)):off(-(o.dd||.36),yb-(o.dy??.02)),R=[];
  const quad=(mt,a,b,cc_,d,col)=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute([...a.toArray(),...b.toArray(),...cc_.toArray(),...d.toArray()],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));put(mt,g,null,[0,0,0],col)};
  for(let i=0;i<n-1;i++){quad(m,B[i],B[i+1],Tp[i+1],Tp[i],c);const x=B[i+1].clone().sub(B[i]).normalize(),mt=Tp[i].clone().add(Tp[i+1]).multiplyScalar(.5),mb=B[i].clone().add(B[i+1]).multiplyScalar(.5);let y=mt.clone().sub(mb);y.addScaledVector(x,-y.dot(x)).normalize();const z=x.clone().cross(y).normalize(),F=new THREE.Matrix4().makeBasis(x,y,z);F.setPosition(mb);F.w=B[i].distanceTo(B[i+1]);R.push(F);
   if(i<n-2)put('gl',new THREE.TubeGeometry(new THREE.LineCurve3(B[i+1],Tp[i+1]),1,.0035,6),null,[0,0,0],c)}
  // 上緣遮光簷、頂蓋、桌邊圓角
  const lip=(P,r,col,mm='gl')=>{const cv=new THREE.CurvePath;for(let i=0;i<P.length-1;i++)cv.add(new THREE.LineCurve3(P[i],P[i+1]));put(mm,new THREE.TubeGeometry(cv,Math.max(24,n*10,P.length),r,8),null,[0,0,0],col)};
  const up=Tp.map((p,i)=>p.clone().add(V3(0,.012,o.hood?.05:0))),bk_=Tp.map(p=>V3(p.x*1.02,p.y+(o.sl??.0),Math.min(p.z-.05,-1.3)));
  for(let i=0;i<n-1;i++){
    quad(m,Tp[i],Tp[i+1],up[i+1],up[i],o.hc||c);
    quad(m,up[i],up[i+1],bk_[i+1],bk_[i],o.tc||c);
  }
  // 桌面、包邊和下方面板共用同一條前緣。900 的弧面在軔閥前方加寬。
  const edge=o.edge?o.edge(N,yb):N,tm=o.tm||m;
  if(o.edge){
    const loop=B.concat(edge.slice().reverse()).map(p=>new THREE.Vector2(p.x,-p.z));
    put(tm,new THREE.ShapeGeometry(new THREE.Shape(loop)),null,[0,yb,0],ct,[-PI/2,0,0]);
  }else for(let i=0;i<n-1;i++)quad(tm,N[i],N[i+1],B[i+1],B[i],ct);
  const lower=edge.map(p=>p.clone().add(V3(0,-.05,0)));
  const apron=edge.map(p=>p.clone().add(V3(0,-.5,-.02)));
  for(let i=0;i<edge.length-1;i++){
    quad(tm,lower[i],lower[i+1],edge[i+1],edge[i],o.ec||ct);
    quad(m,apron[i],apron[i+1],lower[i+1],lower[i],'#0b0c0d');
  }
  lip(up,.009,o.hc||c);
  lip(edge.map(p=>p.clone().add(V3(0,-.006,0))),.008,o.ec||ct,o.em||'gl');
  lip(B,.0035,'#08090a','pl');
  const DF=(x)=>{let i=0;while(i<n-2&&x>pl[i+1][0])i++;const X=B[i+1].clone().sub(B[i]).normalize(),nn=N[i].clone().add(N[i+1]).multiplyScalar(.5).sub(B[i].clone().add(B[i+1]).multiplyScalar(.5));nn.addScaledVector(X,-nn.dot(X)).normalize();const Y=nn.negate(),Z=X.clone().cross(Y).normalize(),F=new THREE.Matrix4().makeBasis(X,Y,Z);const a=B[i],b=B[i+1],t=(x-a.x)/(b.x-a.x);F.setPosition(a.clone().lerp(b,t));return F};
  return{P:R,D:DF}};
 const tri=(...L)=>L;
 const CAB={},rnd9=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
//@@CAB_HANDLES
 //@@CABS
 //@@WINDSHIELD
 // ---- 建造 ----
 // 返回選單後不再 render 駕駛室。螢幕、貼圖冊、儀表和燈具都屬於這一組，
 // 同批按鈕及錶面有共用幾何與材質。環境貼圖 envT 仍由所有車種共用。
 function free(){
  if(!root)return;
  sc.remove(root);
  const geometries=new Set(),materials=new Set(Object.values(mats)),textures=new Set([at]);
  root.traverse(o=>{
   if(o.geometry)geometries.add(o.geometry);
   if(o.material)materials.add(o.material);
  });
  for(const m of materials)if(m.map)textures.add(m.map);
  for(const x of geometries)x.dispose();
  for(const x of materials)x.dispose();
  for(const x of textures)x.dispose();
  GC.clear();
  root=mats=at=aM=aC=hole=pw=null;sideWindows.length=0;band=null;glass.reset();
  cur=vk='';upd=[];scr=[];
 }
 function reset(){
  if(!root)return;
  free();TT=[];
  if(key.shadow.map){key.shadow.map.dispose();key.shadow.map=null}
  // 上一次 render 保留的可見物件清單，要到下一次繪製同場景才會被覆寫。
  ren.renderLists.dispose();
 }
 function build(st){free();if(!envT)mkEnv();const cv=document.createElement('canvas');cv.width=AW;cv.height=AH;aC=cv.getContext('2d');aX=aY=2;aR=0;aM=new Map;const T=at=new THREE.CanvasTexture(cv);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=an;
  const S=o=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,envMap:envT},o));
  const finish=finishMap();
  mats={pl:S({roughness:.78,map:finish,roughnessMap:finish,envMapIntensity:.55}),deck:S({roughness:.82,map:finish,metalness:.24,envMapIntensity:.45}),gl:S({roughness:.24,envMapIntensity:.75}),me:S({roughness:.46,metalness:.82,map:finish,roughnessMap:finish,envMapIntensity:1.05}),wa:S({roughness:.82,map:finish,envMapIntensity:.5}),at0:S({roughness:.7,envMapIntensity:.3}),at:S({map:T,transparent:true,depthWrite:false,roughness:.7,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-1}),gf:S({map:T,vertexColors:false,roughness:.75,envMapIntensity:.3,emissive:0xffffff,emissiveMap:T,emissiveIntensity:0}),gs:S({transparent:true,opacity:.1,depthWrite:false,roughness:.06,envMapIntensity:1.6,color:0xffffff})};
  if(st==='emu800'||st==='emu900'||st==='e3000'||st==='emu500'||st==='emu600'){mats.at.emissive.set(0xffffff);mats.at.emissiveMap=T;mats.at.userData.e=1}
  root=new THREE.Group;root.matrixAutoUpdate=true;upd=[];scr=[];bk={};hits=[];hole=null;view={dy:0};(CAB[st]||CAB.emu800)(st);flush(bk,root);bk=null;root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial)o.castShadow=o.receiveShadow=true});sc.add(root);cur=st;dirty=2;vk=''}
 let rr=0,vk='',pw=null,ff=1,band=null;
 function screenKey(style,w,h,hz){
  return [w,h,hz|0,style,ren.getPixelRatio(),Q>1,W3.rayTracing()==='cinema'].join();
 }
 // 光追只略過駕駛室牆板遮住的上下區域。橫向仍留整幅，含多片前窗與側窗。
 // 只使用本車型和相同視口的投影，換車、改尺寸及首幀保守地繪製全幅。
 function windowBand(o){
   if(o.portrait||W3.rayTracing()!=='cinema')return null;
   let lo=o.vh,hi=0;
   for(const pair of pw)for(const edge of pair)for(const point of edge){
     lo=Math.min(lo,point[1]);hi=Math.max(hi,point[1]);
   }
   let left=0,right=1;
   for(const {x,points} of sideWindows){
     // 側窗可能比前窗低，只在確實可能看到側窗的螢幕邊緣保留全高。
     let depth=0;
     for(const point of points)depth=Math.max(depth,point[0]+.05);
     if(depth<=0)continue;
     const edge=Math.max(0,.5-(Math.abs(x-cc._x)-.07)*ff/(depth*o.vw));
     if(x<0)left=Math.max(left,edge);
     else right=Math.min(right,1-edge);
   }
   return hi>lo?[Math.max(0,1-hi/o.vh),Math.min(1,1-lo/o.vh),left,right]:null;
 }
 const visibleBand=(style,w,h,hz)=>vk===screenKey(style,w,h,hz)?band:null;
 // 窄螢幕在軔閥右側預留觸控列。只平移座位，路線消失點仍在正中央。
 const eyeX=(style,w,f,portrait)=>{
   if(portrait)return 0;
   const right=(w*.5-118)/f;
   if(style==='emu900')return Math.max(0,Math.min(.25,.59-.69*right));
   if(style==='emu500'||style==='emu600')return Math.max(0,Math.min(.085,.454-.68*right));
   return 0;
 };
 // 直式下，分窗車的地平線須留在司機窗可刮到的高度。玻璃與相機一起換位。
 const eyeY=portrait=>portrait?(hole[1].length>1?.188:.3):0;
 const focus=(style,w,h,portrait)=>{
   if(portrait)return h*1.02;
   // 寬螢幕仍要容得下前窗與司軔閥。
   if(style==='emu900')return Math.min(h*.915,w*.484);
   if(style==='emu500'||style==='emu600')return Math.min(h*.851,w*.493);
   return Math.min(h*(style==='e3000'?.916:1.1),w*.51);
 };
 const proj=(L,o)=>L.map(h=>h.map(p=>{const v=p.clone().project(cc);return[(v.x*.5+.5)*o.vw,(-v.y*.5+.5)*o.vh]}));
 // o: {style,vw,vh,hz,portrait,s:狀態,scr:{名稱:(ctx,w,h)=>},light,night,tun}
 function frame(o){if(!CAB[o.style])return null;const ck=o.style+'|'+(o.style=='t2000'?o.ttk:o.style=='r100'?W3.cabNo:o.style=='emu800'?W3.cabNo+o.ttk:o.style=='emu500'?W3.cabNo+W3.cabN:'');if(cur!=ck){TT=o.tt||[];build(o.style);cur=ck};const k=screenKey(o.style,o.vw,o.vh,o.hz);
  if(k!=vk){vk=k;ff=focus(o.style,o.vw,o.vh,o.portrait);cc.aspect=o.vw/o.vh;cc.fov=2*Math.atan(o.vh/2/ff)*180/PI;cc.setViewOffset(o.vw,o.vh,0,o.vh/2-o.hz,o.vw,o.vh);cc.rotation.set(0,0,0);cc.position.set(cc._x=eyeX(o.style,o.vw,ff,o.portrait),cc._y=eyeY(o.portrait),0);cc.updateProjectionMatrix();cc.updateMatrixWorld();cc.matrixWorldInverse.copy(cc.matrixWorld).invert();pw=null;
   const dpr=ren.getPixelRatio(),fine=W3.rayTracing()==='cinema'&&o.vw*dpr>=1920;
   const sample=fine?2.25:Q>1?1.75:1;
   for(const s of scr){const d=-s.pos.z,W=Math.round(s.w*ff/d),H=Math.round(s.h*ff/d),q=Math.max(sample,Math.min(3,dpr*1.25));s.W=W;s.H=H;s.c.width=Math.max(8,Math.round(W*q));s.c.height=Math.max(8,Math.round(H*q));s.q=q;s.t.dispose();s.first=1}
   const A=proj(hole[0],o),B=proj(hole[1],o);pw=A.map((h,i)=>[h,B[i]]);band=windowBand(o);glass.layout(o);dirty=2}
  const L=o.light,dk=Math.pow(Math.max(.02,L),1.5),t=o.tun||0,n=o.night?1:0,day=(n?.045:dk)*(1-t*.94);
  hem.intensity=.95*day+(o.style==='e3000'?.19:.035);key.intensity=3.1*day*(1-(o.cloud||0)*.75);fil.intensity=.95*day;scl.intensity=n||t>.5?.16:.02;
  // 車內儀表的弱反光，只照駕駛台，隧道和夜間也可辨認控制桿。
  dome.intensity=.018+.13*(1-Math.min(1,day*1.5));
  hem.intensity+=.066*(1-day);
  const e=Math.max(.11,day);mats.deck.envMapIntensity=.44*e;mats.pl.envMapIntensity=.6*e;mats.gl.envMapIntensity=.8*e;mats.me.envMapIntensity=.96*e;mats.wa.envMapIntensity=.5*e;mats.at.envMapIntensity=.35*e;mats.gs.envMapIntensity=1.5*e;mats.gf.emissiveIntensity=(1-Math.min(1,day*1.6))*.34;if(mats.at.userData.e)mats.at.emissiveIntensity=.12+(1-Math.min(1,day*1.6))*.3;
  if(W3.rayTracing()==='cinema'){
    // 駕駛台的散射天光、螢幕補光和金屬反光。ATP、TCMS 的繪圖內容不經後製。
    const diffuse=day*(.28+.42*(o.cloud||0));
    hem.intensity+=diffuse;fil.intensity+=.26*day;
    scl.intensity+=(1-Math.min(1,day))*.045;
    mats.gl.envMapIntensity+=.36*e;mats.me.envMapIntensity+=.43*e;
  }
  for(const f of upd)f(o.s);
  // 本幀的起點固定。若在遍歷中讀回已更新的 rr，換車時可能漏掉整面新螢幕。
  const now=performance.now(),start=rr;
  let b=0;
  // 直式也會露出部分儀表，不能留下未繪製的黑色螢幕。
  for(let i=0;i<scr.length;i++){
   const s=scr[(start+i)%scr.length];
   if(!s.first&&(now<s.next||b>=2))continue;
   if(++b===2)rr=(start+i+1)%scr.length;
   s.first=0;s.next=now+(o.portrait?Math.max(180,s.ms):s.ms);
   const g=s.c.getContext('2d');
   g.setTransform(s.q,0,0,s.q,0,0);g.clearRect(0,0,s.W,s.H);
   const f=o.scr[s.name];if(f)f(g,s.W,s.H);
   s.t.needsUpdate=true;
  }
  const br=n||t>.5?.82:1;for(const s of scr)s.M.material.color.setScalar(br);
  {const h=o.sh;/* 頭跟車體不是黏在一起：車體晃得比頭多，儀表台會相對視線微微移動 */if(h){cc.position.set(cc._x-.32*h.x,cc._y-.34*h.y,0);cc.rotation.set(-.3*h.p-.45*h.b,-.3*h.w,-.28*h.r)}}
  cc.updateMatrixWorld();
  glass.draw(o);
  ren.autoClear=false;ren.clearDepth();if(Q>0&&dirty){ren.shadowMap.needsUpdate=true;dirty--}else ren.shadowMap.needsUpdate=false;ren.render(sc,cc);ren.autoClear=true;return pw}
 return{frame,reset,hit,quad,visibleBand,wipers:glass.sweep,_scr:()=>scr,has:s=>!!CAB[s],win:()=>pw}})();
