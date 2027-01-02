// EMU700。組內 +z 一律指向 EMC，+x 是面朝該端的左手。
// C11201844 圖 6-1、臺鐵設施配置圖 4-4。車門距依側照輪距換算，端部尺寸為估計。
const X7=(()=>{
 const cars=[
  ['EMC',52,3,7],['EP',50,2,7],['ET',42,7,0],['EM',60,7,7],
  ['EM',60,7,7],['ET',42,7,0],['EP',50,2,7],['EMC',52,3,7]
 ].map(([type,seats,front,rear],i)=>{
   const cab=type==='EMC',ep=type==='EP',et=type==='ET',n=i+1;
   const doors=cab?[-5.48,-.23,5.02]:[-5.41,0,5.41];
   return {n,type,seats,front,rear,cab,ep,et,doors,length:cab?20.45:19.75,
    high:cab?7.18:9.67,low:-9.67,unit:n>4?1:0};
 });
 const sides=[-1,1],floor=1.184,wall=1.334,ceil=2.15,cache=new Map,inks=new Map;
 const color=h=>{if(!inks.has(h))inks.set(h,new THREE.Color(h).toArray());return inks.get(h)};
 function windows(a,e){
  const [b,m,f]=a.doors;
  // 有上開小窗橫檔的一律在面朝車側時的左邊那扇，最右端一扇沒有（KASHIWA 八面側照，兩側成點對稱）
  const l=e>0?1:0,r=1-l;
  return [[b-(a.et?2.5:2.05),a.et&&e===1?2:r],[(b+m)/2-.693,r],[(b+m)/2+.693,l],[(m+f)/2-.693,r],[(m+f)/2+.693,l],
    ...a.cab?[]:[[f+(a.ep?(e>0?2.63:3.41):2.05),a.ep?2:l]]];
 }
 const mat=(name,make)=>{if(!cache.has(name))cache.set(name,make());return cache.get(name)};
 const basic=opts=>new THREE.MeshBasicMaterial({toneMapped:false,...opts});
 const canvas=(key,w,h,paint,opts={})=>mat(key,()=>{
   const scale=mob?.6:1,t=ctex(Math.round(w*scale),Math.round(h*scale),ctx=>{
    ctx.scale(ctx.canvas.width/w,ctx.canvas.height/h);paint(ctx,w,h)
   });t.anisotropy=mob?2:4;const {lit,...q}=opts;return lit?LAMB({map:t,...q}):basic({map:t,...q})
 });
 const glass=()=>mat('glass',()=>basic({color:0x76959a,transparent:true,opacity:.15,depthWrite:false,side:THREE.DoubleSide}));
 function mesh(g,geo,m,name=''){const p=new THREE.Mesh(geo,m);p.name=name;g.add(p);return p}
 function plane(g,m,w,h,x,y,z,yaw=0,tilt=0){
  const p=mesh(g,new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.set(tilt,yaw,0,'YXZ');return p
 }
 // 所有室內座標從地面量起。合併同材質，不替每個椅墊建立一個 draw call。
 function batch(g,lit=false){
  const b=X8.mk(),s={p:[],n:[],i:[],c:[]};
  function box(x,y,z,w,h,d,c){
   const i=b.P.length;b.B(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2,color(c));
   if(!lit)for(let j=i;j<b.P.length;j+=3){
    const v=b.N[j+1]>0?1.09:b.N[j+1]<0?(c===0xffffff?1:.62):b.N[j]?.94:.86;
    for(let k=0;k<3;k++)b.C[j+k]*=v
   }
  }
  function quad(v,c){b.q(v,color(c))}
  function tube(points,r=.015,smooth=1){tube8(s,points,r,mob?6:9,smooth)}
  function finish(){
   if(b.I.length)mesh(g,b.geo(),mat(lit?'ex':'in',()=>lit?LAMB({vertexColors:true}):basic({vertexColors:true,side:THREE.DoubleSide})));
   if(s.i.length)mesh(g,cg8(s.p,s.n,s.c,s.i),stl8());merge8(g)
  }
  return {box,quad,tube,finish,b}
 }
 function logo(g,key,w,h,x,y,z,yaw,tilt=0,lit=false){
  if(typeof SG7==='undefined'||!SG7[key])return;
  // 標示的繪圖座標照近照取，換成貼圖時每公尺最多 3000 點就夠看
  const [W,H,draw]=SG7[key],k=Math.min(1,3000*w/W);return plane(g,canvas('sg'+key+(lit?'o':''),W*k,H*k,draw,{alphaTest:.32,lit}),w,h,x,y,z,yaw,tilt)
 }
 // 會跟著車號變的牌。每種只留目前這一節，換車或換編組就把舊的貼圖收掉
 function plate(g,id,key,text,w,h,x,y,z,yaw){
  if(typeof SG7==='undefined')return;
  const had=cache.get(id);if(had&&had.text!==text){had.map.dispose();had.dispose();cache.delete(id)}
  const [W,H,fn]=SG7[key],k=Math.min(1,3000*w/W),m=canvas(id,W*k,H*k,(c,w,h)=>fn(c,w,h,text));m.text=text;return plane(g,m,w,h,x,y,z,yaw)
 }
 // 門、窗的圓角為真實透光開口。外側另有一片淡色玻璃。
 function frame(key,w,h,ww,wh,r,y,bg,edge=.035,lit=false){
  return canvas('frame'+key,Math.round(w*500),Math.round(h*500),(c,W,H)=>{
   c.scale(W/w,H/h);
   if(bg==='steel'||bg==='outer'){
    const gr=c.createLinearGradient(0,0,.08,h);
    (bg==='outer'?['#999a9c','#9e9fa1','#a7a8a9','#a1a2a3','#98999a','#8b8a8a']:['#7f7d7a','#c4c0b9','#999690','#ddd9d1','#a09e9b','#b8b5ae','#777676']).forEach((q,i)=>gr.addColorStop(i/(bg==='outer'?5:6),q));
    c.fillStyle=gr
   }else c.fillStyle=bg;
   c.fillRect(0,0,w,h);
   if(bg==='outer')for(const [l,q,f] of [[1.584,.071,'#f5993c'],[1.655,.109,'#efefed'],[1.764,.156,'#41549f']]){c.fillStyle=f;c.fillRect(0,h-l+floor-q,w,q)}
   for(const [v,f] of [[edge,'#8f908e'],[edge*.78,'#e4e2de'],[edge*.59,'#222328'],[0,'black']]){
    if(!v)c.globalCompositeOperation='destination-out';
    c.fillStyle=f;c.beginPath();c.roundRect((w-ww)/2-v,h-y-wh/2-v,ww+2*v,wh+2*v,r+v);c.fill()
   }
   if(bg==='outer'){
    c.globalCompositeOperation='source-over';
    c.fillStyle='rgba(18,25,28,.66)';c.fill();
    c.fillStyle='#333439';c.fillRect(0,0,.008,h);c.fillRect(w-.008,0,.008,h);
    const x=key==='outerR'?w-.075:.051;for(const q of [1.29,1.62]){c.fillStyle='#d5d1ca';c.beginPath();c.roundRect(x-.007,q-.008,.038,.122,.019);c.fill();c.fillStyle='#4b4844';c.beginPath();c.roundRect(x,q,.024,.106,.012);c.fill()}
   }
  },bg==='outer'?{transparent:true,lit:true}:{alphaTest:.48,lit})
 }
 // 一扇含四組零件。整側三扇同方向的門合批，行程跟遊戲的 doorOp 共用。
 function leaves(g,a,outer=false){
  const list=[];
  for(const e of sides)for(const s of sides){
   const leaf=new THREE.Group(),{box,tube,finish}=batch(leaf,outer),yaw=(outer?e:-e)*Math.PI/2;
   leaf.name='dr';leaf.userData={e,s};list.push(leaf);g.add(leaf);
   for(const d of a.doors){
    const z=d+s*.30,x=e*(outer?1.393:1.363);
    plane(leaf,frame(outer?(e*s>0?'outerR':'outerL'):'door',.596,1.826,.384,.616,.085,1.328,outer?'outer':'steel',.05),.596,1.826,x,.915,z,yaw);
    if(outer)plane(leaf,frame('back',.596,1.826,.384,.616,.085,1.328,'steel',.05,true),.596,1.826,x-e*.004,.915,z,yaw+Math.PI);
    if(outer){
     box(e*1.383,.914,d+s*.009,.026,1.827,.017,0x292829);
     logo(leaf,e*s>0?'outL':'outR',.53,.085,x+e*.006,1.7435,d+s*.33,yaw,0,true);
     logo(leaf,e*s>0?'stripR':'stripL',.56,.08,x-e*.012,.915,d+s*.308,yaw+Math.PI,0,true)
    }
    if(!outer){
     box(e*1.395,.914,d+s*.009,.064,1.827,.017,0x292829);
     // 換素色布以後的門貼：黃條在窗正下方，門縫兩側各一張「勿倚靠車門」，玻璃角落白色路徽
     const left=s*e<0;
     logo(leaf,left?'stripL':'stripR',.56,.08,x-e*.003,.915,d+s*.308,yaw);
     logo(leaf,'lean',.067,.084,x-e*.003,1.23,d+s*.058,yaw);
     plane(leaf,canvas('em7',64,64,(c,w)=>{c.translate(w/2,w/2);c.scale(w/2.1,w/2.1);emb8(c,'#dfe3e3')},{alphaTest:.4}),.034,.034,x-e*.002,1.066,d+s*(left?.206:.33),yaw);
     const h=d+s*.058;
     // 內側把手是直的長圓凹槽，外面一圈不鏽鋼框
     logo(leaf,'grip',.052,.13,x-e*.004,.79,h,yaw);
    }
   }
   finish();
   // 合批時會丟掉法線，外側門片要吃燈光，補算一次
   if(outer)for(const m of leaf.children)if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals()
  }
  return list
 }
 function slide(L,side,op){for(const l of L)l.position.z=l.userData.e===side?l.userData.s*.6*op:0}
 // 一般席寶藍素絨布（55、56、KASHIWA 車內照）。優先席用紅底白色小人布（使用者指定；2023-03、2026-03 實車，跟 EMU800 同一張 tex/e8red2）。
 // 2023-03 那組小人朝左；2026-03 影片和 2027-01 的 EM714 朝右，淺粉小人之間還夾著暗紅小人。照 EM714：貼圖左右翻、補暗紅小人、底色調深。
 // 布的一個循環是 466×340、橫向兩個小人。實車一席約 3.6 個，所以一個循環寬 .245 m，不是 EMU800 程式用的一席兩個。
 const RED=.245,RED_=[[170,37,46],[128,20,31],[228,142,146]];// 底、暗紅小人、淺粉小人
 function fabric(priority){
  if(priority)return mat('cloth7true',()=>{
   const t=ctex(466,340,(c,w,h)=>{
    c.save();c.translate(w,0);c.scale(-1,1);c.drawImage(IM8.e8red2,0,0,w,h);c.restore();
    const q=c.getImageData(0,0,w,h),d=q.data,n=w*h,f=new Float32Array(n),l=new Float32Array(n);
    for(let i=0;i<n;i++){f[i]=Math.min(1,Math.max(0,(d[4*i+1]-88)/80));l[i]=f[i]>.1?1:.55+.45*d[4*i]/191}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     // 暗紅小人＝同一排淺粉小人往左約半個間距、略高一點
     const i=y*w+x,s=f[(y+18)%h*w+(x+126)%w]*(1-f[i])*.8;
     for(let k=0;k<3;k++)d[4*i+k]=((RED_[0][k]*(1-s)+RED_[1][k]*s)*(1-f[i])+RED_[2][k]*f[i])*l[i]
    }
    c.putImageData(q,0,0)
   });
   rep8(t);t.repeat.set(.444/RED,.444*466/340/RED);t.anisotropy=mob?2:4;
   return basic({map:t,color:new THREE.Color().setScalar(1.06),vertexColors:true,side:THREE.DoubleSide})
  });
  const [base,hi,lo]=['#1f4592','70,118,205','10,26,70'];
  const m=canvas('cloth7'+priority,512,512,(c,w,h)=>{
   const R=rnd8(117);c.fillStyle=base;c.fillRect(0,0,w,h);
   // 絨毛倒向不同造成的大片明暗，邊界外從另一側補回來
   for(let i=0;i<46;i++){
    const x=R()*w,y=R()*h,r=34+R()*80,f=i%2?hi:lo;
    for(const X of [x-w,x,x+w])for(const Y of [y-h,y,y+h]){
     const g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba('+f+',.075)');g.addColorStop(1,'rgba('+f+',0)');c.fillStyle=g;c.fillRect(X-r,Y-r,2*r,2*r)
    }
   }
   for(let j=0;j<26000;j++){c.fillStyle='rgba('+(j%2?hi+',.11)':lo+',.16)');c.fillRect(R()*w,R()*h,1.1,3+R()*4)}
  },{side:THREE.DoubleSide,vertexColors:true});
  rep8(m.map);return m
 }
 function seats(g,a,batch,low){
  const {box,tube,b}=batch,counts=[],cloth=[X8.mk(),X8.mk()];
  for(const q of cloth)q.uv=[];
  // 白色 FRP 側板。top 是上緣 [前後, 高]，由前往後；axis=1 是橫向前後（長條椅），0 是車長方向。
  function flank(top,y0,at,axis){
   const t=.011,p=(v,y,o)=>axis?[at[0]-Math.sign(at[0])*v,y,at[2]+o]:[at[0]+o,y,at[2]+v],n=top.length;
   for(const o of [-t,t])for(let i=1;i<n;i++)b.q([p(top[i-1][0]*.94,y0,o),p(top[i][0]*.94,y0,o),p(top[i][0],top[i][1],o),p(top[i-1][0],top[i-1][1],o)],color(o<0?0xe6e4df:0xefede8));
   for(let i=1;i<n;i++)b.q([p(top[i-1][0],top[i-1][1],-t),p(top[i][0],top[i][1],-t),p(top[i][0],top[i][1],t),p(top[i-1][0],top[i-1][1],t)],color(0xf3f1ed));
   for(const i of [0,n-1])b.q([p(top[i][0]*.94,y0,-t),p(top[i][0]*.94,y0,t),p(top[i][0],top[i][1],t),p(top[i][0],top[i][1],-t)],color(0xd9d7d2))
  }
  function bank(e,z,dir,n,red=0,side=0){
   counts.push(n);const width=.444,x=e*(dir?.845:1.041),span=n*width,face=dir?e*dir:e;// face：坐在對面看過來，布紋往右的方向
   const pos=(u,h,v)=>dir?[x+e*u,h,z+dir*v]:[x-e*v,h,z+u];
   function base(h,v,w,H,d,c){box(...pos(0,h,v),dir?w:d,H,dir?d:w,c)}
   if(!low)base(.359,.003,span,.059,.488,0x36364a);
   if(low){
    for(let j=0;j<(red&&Math.abs(red)!==n?2:1);j++){
     const cut=red>0?n-red:-red,mid=(cut-n/2)*width,l=j?mid:-span/2,r=j||!red||Math.abs(red)===n?span/2:mid;
     const priority=red&&(Math.abs(red)===n||j===(red>0?1:0)),c=priority?0x9c2430:0x1d4189;
     for(const [v,h,q,y] of [[.226,.441,-.166,.441],[-.166,.441,-.228,.922],[-.228,.922,-.24,.379]]){
      b.q([pos(l,h,v),pos(r,h,v),pos(r,y,q),pos(l,y,q)],color(c))
     }
     // 兩端封起來，從車窗外看才不會只剩薄片
     for(const k of [l,r]){b.q([pos(k,.379,.226),pos(k,.441,.226),pos(k,.441,-.166),pos(k,.379,-.24)],color(c));b.q([pos(k,.441,-.166),pos(k,.922,-.228),pos(k,.379,-.24),pos(k,.379,-.24)],color(c))}
    }
    return
   }
   if(side){
    // 門旁雙人席：靠門那邊一個不鏽鋼箱，正面紅框小門；另一端是白色低側板
    const t=side*.15*span;
    box(...pos(t,.165,-.03),.40,.33,.40,0xa5a29c);
    logo(g,'hatch',.235,.147,...pos(t,.175,.176),-e*Math.PI/2);
    flank([[.262,.432],[.02,.452],[-.246,.47],[-.262,.47]],.334,pos(-side*(span/2+.012),0,0),1)
   }else for(const k of (dir?[.30]:[-.39,.39])){
    const p=k*span;
    box(...pos(p,.167,-.046),dir?.15:.362,.327,dir?.362:.15,0xa5a29c)
   }
   // 連續包覆的絨布輪廓，邊緣加深模擬接縫
   const shape=[[-.23,.39,.56],[.218,.39,.58],[.238,.403,.73],[.24,.444,.98],[.23,.46,1.23],[.18,.469,1.17],[-.14,.447,.78],[-.17,.46,.65],[-.163,.51,.8],[-.18,.83,1],[-.193,.91,1.13],[-.21,.924,1.32],[-.255,.92,1.08],[-.26,.9,.88],[-.245,.393,.55]];
   for(let j=0;j<n;j++){
    const b=cloth[+(red>0?j>=n-red:j< -red)],start=b.P.length/3;
    for(const [du,l] of [[-.221,.61],[-.211,.92],[-.195,1],[.195,1],[.211,.92],[.221,.61]]){
     let dist=0,prev=null;
     for(const [v,y,m] of shape){
      if(prev)dist+=Math.hypot(v-prev[0],y-prev[1]);prev=[v,y];
      const u=(j-(n-1)/2)*width+du;
      b.P.push(...pos(u,y+(y>.6?.92-y:y>.39?.39-y:0)*(1-l)*.32-(y>.9?.042*(1-l):0),v*l*.13+v*.87));
      b.N.push(0,1,0);b.C.push(l*m,l*m,l*m);b.uv.push(face*(du+j*width)/width,dist/width)
     }
    }
    const h=shape.length;
    for(let r=0;r<5;r++)for(let k=0;k<h;k++){
     const p=start+r*h+k,q=start+r*h+(k+1)%h;
     b.I.push(p,p+h,q,q,p+h,q+h)
    }
    // 側面另給一組頂點，布紋才不會沿著輪廓被拉長
    for(const side of [0,5]){
     const i=b.P.length/3,from=start+side*h;
     for(let k=0;k<h;k++){b.P.push(...b.P.slice(3*(from+k),3*(from+k)+3));b.N.push(0,1,0);const l=.8*shape[k][2];b.C.push(l,l,l);b.uv.push(shape[k][0]/width+.5,shape[k][1]/width)}
     for(const [p,q,r] of [[0,1,6],[1,2,6],[2,3,6],[3,4,6],[4,5,6],[0,6,14],[6,7,14],[7,8,14],[8,9,14],[9,13,14],[9,10,13],[10,11,13],[11,12,13]])b.I.push(i+p,i+q,i+r)
    }
   }
   if(dir>0)tube([pos(-.452,.93,-.262),pos(-.446,.985,-.262),pos(-.37,1.018,-.262),pos(-.28,.985,-.262),pos(-.268,.9,-.262)],.014,3)
  }
  const [b0,m,f]=a.doors;
  for(const e of sides){
   for(const [z,n,k] of [[b0,a.rear,-1],[f,a.front,1]])if(n)bank(e,z+k*(.697+n*.222),0,n,n===7?-k*2:0);
   for(const [left,right] of [[b0,m],[m,f]]){
    const mid=(left+right)/2;
    for(const k of sides){
     bank(e,mid+k*.267,k,2);
     if(!(a.et&&left===b0&&k===-1))bank(e,(k>0?right:left)-k*1.14,0,2,e===k?2:0,k);
    }
    if(!low){
     // 背對背橫椅走道側：倒 T 形白色側板，頂端黑色護套
     flank([[.535,.425],[.17,.468],[.125,.56],[.072,.915],[-.072,.915],[-.125,.56],[-.17,.468],[-.535,.425]],.33,[e*.389,0,mid],0);
     box(e*.394,.935,mid,.05,.055,.11,0x26272b);
     tube([[e*.742,0,mid+.88],[e*.742,1.77,mid+.88],[e*.675,1.9,mid+.88],[e*.5,1.973,mid+.88]],.016);
     tube([[e*.742,.688,mid+.88],[e*1.328,.688,mid+.88]],.013)
    }
   }
  }
  for(const [i,q] of cloth.entries())if(q.I.length){
   const geom=q.geo();geom.setAttribute('uv',new THREE.Float32BufferAttribute(q.uv,2));
   mesh(g,geom,fabric(!!i))
  }
  const n=counts.reduce((p,v)=>p+v,0);if(n!==a.seats)throw Error('EMU700 '+a.n+' 車座位 '+n);
  g.userData.seats=n
 }
 const white=0xe4e1dc,metal=0xaaa9a3,grey=0x686966;
 function arch(g,a,B,low){
  const {box,quad,tube}=B,[b,m,f]=a.doors,mid=(a.high+a.low)/2,len=a.high-a.low;
  box(0,-.033,mid,2.71,.066,len,0x828d90);
  box(0,ceil+.025,mid,2.69,.05,len,0xd4d3cd);
  if(low)return;
  const deck=canvas('deck'+a.type,320,2048,(c,w,h)=>{
   c.fillStyle='#8b9599';c.fillRect(0,0,w,h);const R=rnd8(71);
   const gl=c.createLinearGradient(0,0,w,0);
   for(const [pos,col] of [[0,'#5f6565'],[.18,'#747c7f'],[.36,'#8a9599'],[.48,'#a5b0b5'],[.54,'#929da2'],[.70,'#7d888d'],[1,'#5d6462']])gl.addColorStop(pos,col);
   c.fillStyle=gl;c.fillRect(0,0,w,h);
   c.save();c.scale(w/2.66,h/len);c.translate(1.33,-a.low);
   function shade(x,z,rx,rz,col){
    c.save();c.globalAlpha=col[1]<'8'?.6:1;c.translate(x,z);c.scale(rx,rz);const grad=c.createRadialGradient(0,0,.04,0,0,1);
    grad.addColorStop(0,col);grad.addColorStop(1,col+'00');c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
   }
   for(const e of sides){
    for(const z of a.doors)shade(1.22*e,z,.95,.803,'#dae4e6');
    for(const z of [(b+m)/2,(m+f)/2]){
     shade(.91*e,z,.856,1,'#222831');
     for(const k of sides)shade(e*1.021,z+k*1.53,.63,.936,'#363d43')
    }
    if(a.front)shade(e*1.083,f+1.54,.75,2.475,'#232632');
    if(a.rear)shade(e*1.083,b-1.94,.75,2.6,'#232632')
   }
   c.restore();
   for(let j=0;j<9000;j++){c.fillStyle=j%2?'#ffffff0d':'#0000000f';c.fillRect(R()*w,R()*h,.8,.8)}
  });
  plane(g,deck,2.66,len,0,.001,mid,0,-Math.PI/2);
  
  const n=Math.round(len/1.86),pitch=len/n;
  for(let j=0;j<n;j++){
   const z=a.low+pitch*(j+.5);
   for(const e of sides){
    box(e*.806,2.115,z,.27,.052,pitch-.008,0x878784);
    box(e*.806,2.082,z,.224,.018,pitch-.055,0xffffff);
    box(e*.618,2.126,z,.044,.019,pitch-.01,grey);
    box(e*1.135,2.119,z,.415,.052,pitch-.006,white);
    if(j%2===1){
     box(e*.206,2.138,z,.341,.018,.432,metal);
     for(let k=-7;k<=7;k++)box(e*.206,2.126,z+.025*k,.306,.01,.009,grey);
    }
   }
  }
  const ribs=canvas('ribs',512,256,(c,w,h)=>{
   c.fillStyle='#d6d6d0';c.fillRect(0,0,w,h);
   for(let i=0;i<h;i+=8){c.fillStyle='#bdbdb9';c.fillRect(0,i,w,1);c.fillStyle='#e1e0da';c.fillRect(0,i+1,w,1)}
  });
  for(let j=0;j<n;j++)plane(g,ribs,1.2,pitch-.004,0,2.149,a.low+pitch*(j+.5),0,Math.PI/2);
  // 門與窗之間的牆用實際留洞的分段，門袋淨空在 x=1.35～1.43
  for(const e of sides){
   const yaw=-e*Math.PI/2,x=e*wall;
   const holes=windows(a,e).map(([z,t])=>[z,t===2?.62:1.29,t]);
   for(const z of a.doors)holes.push([z,1.20,-1]);
   let at=a.low;
   for(const [z,w,k] of [...holes.sort((q,r)=>q[0]-r[0]),[a.high,0,-2]]){
    const end=z-w/2;
    if(end>at){
     box(x+e*.009,1.07,(at+end)/2,.018,2.14,end-at,white);
     box(x-e*.004,.051,(at+end)/2,.008,.102,end-at,metal)
    }
    at=z+w/2;
    if(k===-2)continue;
    if(k===-1){
     box(x-e*.024,1.985,z,.104,.31,1.204,white);
     box(x-e*.083,1.989,z,.02,.094,.654,0x26272a);
     plane(g,g.userData.screens[e].m,.64,.0808,e*1.238,1.99,z,yaw);
     logo(g,'noLean',.1,.1,e*1.256,1.94,z-e*.505,yaw);
     // 無階化門檻（17、2024-03 側面照）：車內側三溝鋁壓條、黃色提示板、不鏽鋼門軌、外側黑色踏面
     box(e*1.08,.004,z,.062,.008,1.21,0xb9b7b0);for(const o of [-.018,0,.018])box(e*(1.08+o),.0085,z,.006,.002,1.21,0x6d6b66);
     logo(g,'gap',1.2,.153,e*1.19,.004,z,yaw,-Math.PI/2);
     box(e*1.292,.005,z,.05,.01,1.20,metal);box(e*1.335,.003,z,.03,.006,1.20,0x3a3a3b);box(e*1.356,.006,z,.012,.012,1.20,metal);
     box(e*1.405,.004,z,.082,.008,1.20,0x262628);for(let i=0;i<4;i++)box(e*(1.376+.019*i),.009,z,.007,.003,1.19,0x3b3b3d);
     logo(g,'switch',.068,.188,e*1.279,1.495,z+e*.651,yaw);
     box(e*1.302,1.495,z+e*.651,.043,.192,.072,metal);
     const toward=a.cab||a.et?-1:1;
     logo(g,toward===e?'washR':'washL',.14,.066,e*1.253,1.891,z+e*.53,yaw);
     for(const k of sides){
      box(e*1.346,.917,z+k*.61,.052,1.834,.02,metal);
      if(a.et&&z===b){
       // ET 在輪椅區牆上，配鏈條牌（照片 4，門在左手邊）
       if(e<0&&k<0){logo(g,'noticeET',.645,.286,-1.326,1.531,z-1.03,yaw);logo(g,'chain',.28,.131,-1.326,1.315,z-.855,yaw)}
       continue
      }
      partition(g,B,e,z+k*.655,k);
      const end=(z===b&&k===-1)||(z===f&&k===1);
      // 緊急操作須知：EMC、EP 在中門旁、跟優先席和把手貼紙上下排（照片 1、2，門在右手邊）；EM 在中門另一側、只配把手貼紙（照片 10，門在左手邊）；EMC 前門外側另有一張配鏈條牌。
      // 一種車只拍到一面牆，同一節另一側照點對稱放，屬推定
      const sign=z===m&&!a.et&&k===(a.type==='EM'?e:-e),box2=sign&&a.type!=='EM',low7=sign?1.257:0;
      if(sign)logo(g,'notice'+a.type,a.cab?.59:.645,a.cab?.261:.286,e*1.326,1.531,z+k*(a.cab?.973:1.015),yaw);
      if(box2||(end?(z===b?a.rear:a.front)===7:k===-e)){
       // EM714 照片：兩張上緣都頂到行李架下的邊條，把手貼紙靠門、高一截；寬度比 .435
       const q=a.cab&&sign?.94:1;// EMC 門距較短，這一組略縮才不會壓到窗框
       logo(g,'priority',.44*q,.22*q,e*1.326,low7?low7+.016:1.628,z+k*(q<1?1.069:1.118),yaw);
       logo(g,'handle',.194*q,.252*q,e*1.326,low7||1.612,z+k*(q<1?.764:.79),yaw)
      }else if(sign)logo(g,'handle',.194,.252,e*1.326,low7,z+k*.79,yaw);
      if(z===f&&k===1&&a.cab){
       logo(g,'noticeEMC',.645,.286,e*1.326,1.531,z+1.015,yaw);logo(g,'chain',.28,.131,e*1.326,1.315,z+.84,yaw)
      }
     }
     continue
    }
    const small=k===2,cy=small?1.302:1.26,h=small?.512:.791;
    box(x+e*.009,(cy-h/2)/2,z,.018,cy-h/2,w,white);
    box(x+e*.009,(cy+h/2+2.14)/2,z,.018,2.14-cy-h/2,w,white);
    plane(g,frame('win'+small,w,h,w-.134,h-.13,small?.168:.135,h/2,'#e4e1dc',.064),w,h,x,cy,z,yaw);
    if(small)plane(g,mat('frost',()=>basic({color:0xacab9f})),w,h,x+e*.007,cy,z,yaw);
    else{
     if(k)box(x-e*.008,1.403,z,.022,.043,w-.13,metal);
     box(x-e*.012,.869,z,.027,.028,w+.015,0xc5c4be);
     box(x-e*.031,1.665,z,.064,.049,w+.01,0xbcbdb9);
     // K4-6、窗簾和行李架。預設捲起；觸控視窗讓捲簾依序停在半開、放下、收起。
     const shade=new THREE.Group();shade.position.set(x-e*.038,1.637,z);
     shade.name='blind';g.add(shade);
     const gauze=canvas('blind7',256,144,(c,w,h)=>{
      c.fillStyle='#c6beb0';c.fillRect(0,0,w,h);
      c.fillStyle='#a39c8d';for(let i=0;i<w;i+=3)c.fillRect(i,0,1,h)
     },{transparent:true,depthWrite:false,opacity:.73});
     const cloth=plane(shade,gauze,w-.074,.704,0,-.008,0,yaw);
     cloth.scale.y=.023;
     const bar=new THREE.Group();bar.position.y=-.019;shade.add(bar);
     const detail=batch(bar);
     detail.box(0,0,0,.024,.023,w-.076,0xe7e4db);
     for(const j of sides)detail.box(-e*.012,0,j*.254,.004,.011,.069,0x373536);
     detail.finish();
     g.userData.shades.push({e,z,step:0,depth:0,cloth,bar})
    }
   }
  }
 }
 function partition(g,{box,tube,quad},e,z,k){
  const x=v=>e*v;
  // 斜切 FRP 隔板，嵌透明玻璃，立桿延伸到行李架底
  const path=[[.766,.283],[1.318,.283],[1.318,1.087],[1.186,1.087],[.942,.667],[.766,.667]];
  const pt=(i,t)=>[x(path[i][0]),path[i][1],z+t];
  for(const t of [-.016,.016]){
   quad([0,1,4,5].map(i=>pt(i,t)),0xf0efeb);
   quad([1,2,3,4].map(i=>pt(i,t)),0xe9e7e4)
  }
  for(let i=0;i<6;i++){const j=(i+1)%6;quad([pt(i,-.016),pt(j,-.016),pt(j,.016),pt(i,.016)],metal)}
  for(let i=0;i<4;i++)tube([[x(.8),.56-i*.058,z-k*.018],[x(.938),.556-i*.058,z-k*.018],[x(1.12),.623-i*.058,z-k*.018],[x(1.287),.642-i*.058,z-k*.018]],.006,2);
  tube([[x(.782),.65,z],[x(.782),1.805,z],[x(.782),1.878,z],[x(.715),1.953,z],[x(.5),1.973,z]]);
  tube([[x(.786),1.758,z],[x(1.333),1.758,z]]);
  tube([[x(.786),.69,z],[x(.977),.69,z],[x(1.09),.588,z],[x(1.09),.375,z],[x(1.18),.375,z-k*.016]],.013);
  for(const h of [.672,1.713])box(x(.819),h,z,.109,.057,.049,h<1?0x302f31:metal);
  const gg=X8.mk();
  const p=(d,h)=>[x(d),h,z];gg.q([p(.801,.69),p(.932,.69),p(1.193,1.108),p(.801,1.108)],color(white));
  gg.q([p(.801,1.108),p(1.296,1.108),p(1.296,1.728),p(.801,1.728)],color(white));
  mesh(g,gg.geo(),glass())
 }
 function rails(g,a,{box,tube}){
  const [b,m,f]=a.doors,lo=a.et?b+.69:a.low+.18,hi=a.ep?f+1.68:a.high-.15;
  const rings=[];
  for(const e of sides){
   const x=e*.5,y=1.973;
   tube([[x,y,lo],[x,y,hi]],.016);
   const n=Math.round((hi-lo)/.349);
   for(let i=0;i<n;i++){
    const z=lo+(hi-lo)*(i+.5)/n;
    if(a.doors.some(d=>Math.abs(Math.abs(d-z)-.655)<.104))continue;
    rings.push([x,y,z,false,0,Math.abs(z-g.userData.cam[1])])
   }
   for(let z=lo+.12;z<hi;z+=1.47)tube([[x,y,z],[x,2.055,z],[x+e*.057,2.141,z]],.011);
   for(const [l,r] of [[lo,b-.686],[b+.686,m-.686],[m+.686,f-.686],[f+.686,hi]]){
    const w=r-l;if(w<.35)continue;
    // 只露出一根根柵條，留縫能透視
    const t=Math.round(w/.053);
    for(let j=0;j<t;j++)box(e*1.116,1.759,l+(j+.5)*w/t,.421,.021,.013,0xb9bcbd);
    box(e*.886,1.779,(l+r)/2,.038,.046,w,0x3d6697);
    box(e*1.302,1.77,(l+r)/2,.056,.047,w,metal);
    for(const z of [l+.012,(l+r)/2,r-.012]){
     box(e*1.108,1.791,z,.458,.059,.019,metal);
     box(e*1.291,1.856,z,.071,.157,.019,metal)
    }
   }
  }
  // 700 的帶是淺黃，環套為乳白；保留共用單擺的加速度與彎道輸入。
  straps8(g,rings);
  for(const o of g.children)if(o.name==='strap'){
   const src=o.geometry;
   o.geometry=mat('rings'+src.id,()=>{
    const geom=src.clone(),p=geom.attributes.position,c=geom.attributes.color;
    for(let i=0;i<p.count;i++)if(p.getY(i)>-.148)c.setXYZ(i,.64,.478,.215);
    return geom
   })
  }
 }
 // 車端牆上的設備。z0 是牆面，k 是牆朝哪一端；尺寸量自龍萊恩 2027-01-02 的 EP722、ET714、EM714 近照
 function fixtures(g,{box,tube},z0,k){
  const yaw=k>0?Math.PI:0,z=d=>z0-k*d;
  const slab=(x,y,w,h,d,c)=>box(x,y,z(d/2),w,h,d,c),at=(key,w,h,x,y,d=.002)=>logo(g,key,w,h,x,y,z(d),yaw);
  return {z,slab,at,
   ruler:x=>at('ruler',.0396,.48,x,1.367),
   step:(x,y,text,w=.158)=>plate(g,'step7','step',text,w,w*.76,x,y,z(.002),yaw),
   // 對講機：面板裝在牆上，或像 ET 那樣裝在凸出來的不鏽鋼盒上
   call(x,y,d=.008,on=false){
    if(d>.05){slab(x,y,.172,.214,d,0x8b8882);slab(x,y+.108,.172,.003,d+.002,0xb6b3ac)}
    slab(x,y,.162,.204,d+.006,0xc2c0b6);at(on?'intercomOn':'intercom',.162,.2025,x,y,d+.0075)
   },
   // 破窗器：不鏽鋼框、凹進去的紅色破窗器、外面一片透明蓋
   hammer(x,y){
    const w=.237,h=.38,d=.026;
    for(const [u,v,a,b] of [[0,h/2-.0235,w,.047],[0,-h/2+.0235,w,.047],[-w/2+.0225,0,.045,h-.094],[w/2-.0225,0,.045,h-.094]])slab(x+u,y+v,a,b,d,0xa9a59b);
    at('hammer',.149,.288,x,y,.003);plane(g,glass(),.147,.286,x,y,z(.02),yaw);
    for(const u of sides)for(const v of sides)slab(x+u*.107,y+v*.178,.009,.009,d+.003,0x5e5b55)
   }}
 }
 // 車端隔牆、可透視的通道門、駕駛室隔門及獨立防火箱。
 function ends(g,a,B,set,low){
  const {box,tube}=B;
  for(const k of sides){
   const cab=k===1&&a.cab,z=k>0?a.high:a.low,yaw=k>0?Math.PI:0;
   for(const e of sides)box(e*.868,1.071,z,.952,2.142,.046,white);
   box(0,2.015,z,.784,.27,.046,white);
   if(low)continue;
   for(const e of sides)box(e*.39,.942,z-k*.027,.032,1.884,.035,metal);
   box(0,1.877,z-k*.026,.813,.037,.034,metal);
   const leaf=new THREE.Group();leaf.name='gd';g.add(leaf);
   plane(leaf,frame('end'+cab,.748,1.855,cab?.383:.368,cab?.679:.782,.077,cab?1.245:1.339,cab?'#dbd7d0':'#e2dfda',.025),.748,1.855,0,.938,z,yaw);
   plane(leaf,cab?canvas('frostglass',256,430,(c,w,h)=>{
    const r=rnd8(57);c.fillStyle='#a89a82';c.fillRect(0,0,w,h);
    for(let i=0;i<2200;i++){const x=r()*w,y=r()*h;c.fillStyle='rgba(249,238,208,'+(.02+.44*(1-y/h)*r())+')';c.save();c.translate(x,y);c.rotate(r()*3);c.fillRect(-6,-5,13,16);c.restore()}
   }):glass(),.413,cab?.696:.809,0,cab?1.245:1.339,z+k*.012,yaw);
   if(cab){
    box(0,.366,z-.012,.438,.49,.022,0x898784);
    for(let j=0;j<30;j++)box(0,.15+j*.0148,z-.027,.385,.008,.017,0xb8b7b3);
    tube([[-.33,.729,z-.01],[-.33,.701,z-.051],[-.242,.673,z-.052]],.012);
    box(.23,1.825,z-.032,.215,.025,.063,grey);
    tube([[.29,1.823,z-.054],[.164,1.859,z-.12],[.101,1.893,z-.029]],.009);
    for(const e of sides){
     box(e*1.317,1.326,6.7,.022,.556,.621,metal);
     box(e*1.302,1.326,6.7,.01,.532,.598,0xd0cec8)
    }
    box(.872,1.3,z-.028,.807,.58,.019,metal);box(.872,1.3,z-.043,.773,.551,.012,0xd0cec8);
    // EMC705 隔牆實照的排法：靠走道是身高尺，再來步驟牌和對講機，下面破窗器牌和不鏽鋼盒
    const W=fixtures(g,B,z-.023,1);
    W.ruler(-.435);W.step(-.745,1.52,'EMC'+set);W.call(-.95,1.487);W.at('icName',.134,.045,-.95,1.617);
    W.at('breakTag',.168,.105,-.735,1.27);W.hammer(-.95,1.14);
    logo(g,'cab',.18,.09,0,1.759,z-.005,yaw);logo(g,'cabWarn',.17,.11,0,1.653,z-.005,yaw);
    logo(g,'cabTop'+a.n,.58,.116,0,1.988,z-.026,yaw);
    plate(g,'id7','num','EMC'+set,.228,.047,-.86,1.91,z-.026,yaw)
   }else{
    // KASHIWA 4-8：直立把手，向右推，放手後自動回位。
    // 2027-01 EM714 冷氣端（照片 6～9）是另一種：把手在右手邊、往左推，紅箭頭從門邊斜斜往左下。其他端沒有照片，照 4-8
    const dir=a.type==='EM'&&k<0?-1:1,u=k*dir,part=batch(leaf),x=u*.328;
    part.tube([[x,.87,z],[x,.884,z-k*.032],[x,1.039,z-k*.032],[x,1.053,z]],.009);
    const arrow=canvas('pass7',256,112,c=>{
     c.fillStyle='#be271e';c.fill(new Path2D('M0 34H158V0L254 56L158 112V78H0Z'))
    },{alphaTest:.5});
    if(dir>0)plane(leaf,arrow,.093,.041,u*.299,1.084,z-k*.002,yaw);
    else plane(leaf,arrow,.106,.041,u*.322,1.105,z-k*.002,yaw).rotation.z=Math.PI+.58;
    // 小心門縫貼在推開方向那側的門框邊（照片 7、8）
    logo(leaf,'pinch',.112,.082,-u*.303,.93,z-k*.003,yaw);
    part.finish();
    // 佇留牌在把手那側的牆（照片 6）；EP、ET 廁所端的牆被擋住，放不下
    const W=fixtures(g,B,z-k*.023,k);
    if(!((a.ep&&k>0)||(a.et&&k<0)))W.at('linger',.22,.144,u*.63,1.40);
    if(dir<0){
     // EM714 冷氣端隔牆。離走道邊 s 的位置從照片 8、9 量
     const X=s=>k*(.40+s);
     box(X(.50),1.06,z-k*.024,.006,2.1,.003,0x8f8d88);
     W.ruler(X(.046));W.at('hv',.133,.083,X(.238),1.64);W.at('acTag',.127,.048,X(.238),1.573);
     W.slab(X(.238),1.445,.337,.132,.006,0xf0eeea);W.at('lamps',.325,.12,X(.238),1.445,.0075);
     plane(g,glass(),.325,.12,X(.238),1.445,W.z(.012),yaw);
     W.slab(X(.12),1.136,.044,.076,.003,0xc9c6c0);W.slab(X(.12),1.136,.03,.062,.004,0x8d8a84);
     W.slab(X(.595),1.68,.077,.133,.024,0xc4c1b7);W.at('temp',.077,.133,X(.595),1.68,.0255);
     plate(g,'qr7','qr','45EM'+set,.04,.0415,X(.5285),1.675,W.z(.002),yaw);
     W.call(X(.615),1.487);W.at('icName',.118,.039,X(.757),1.570);W.step(X(.762),1.49,'EM'+set,.132);
     W.slab(X(.675),1.185,.212,.42,.004,0xbdbab4);W.slab(X(.675),1.185,.204,.412,.008,0xeae8e3);
     W.at('amp',.122,.065,X(.685),1.264,.0095);W.slab(X(.61),1.32,.026,.026,.011,0x54585a);W.slab(X(.61),1.32,.013,.013,.014,0x22262a)
    }
    leaf.userData={k,dir,t:0,op:0};
    g.userData.ends.push(leaf);
    box(0,.012,z-k*.012,.76,.021,.057,metal);
   }
  }
  // 2、7 靠駕駛端，3、6 靠兩組交界。EP 兩間的用途與左右未確證。
  if(a.et||a.ep)for(const e of sides){
   const k=a.et?-1:1,Z=k*9.635,accessible=a.et&&e>0,elec=a.et&&e<0;
   const len=accessible?2.42:elec?1.28:2.52,near=Z-k*len,edge=accessible?.324:elec?.707:.471;
   const w=wall-edge,x=e*(edge+w/2);
   box(x,1.068,near,w,2.136,.066,low?0x8d8a84:white);
   box(e*edge,1.068,near+k*len/2,.054,2.136,len-.064,low?0x8d8a84:white);
   if(low)continue;
   const d=accessible?1.015:.70,zc=near+k*(elec?.62:.932);
   box(e*(edge-.033),.941,zc,.017,1.876,d+.05,grey);
   box(e*(edge-.044),.941,zc,.012,1.838,d,elec?0xc3c2bb:0xd3d2cc);
   box(e*(edge-.053),.111,zc,.009,.17,d,metal);
   const t=zc-k*(d*.5-.093);
   tube([[e*(edge-.05),.805,t],[e*(edge-.088),.823,t],[e*(edge-.088),1.084,t],[e*(edge-.05),1.102,t]],.013);
   if(a.ep&&e<0){
    // EP722 廁所牆朝客室那面（照片 5）：身高尺兩條紅線當 1.5、1.15 m 來換算
    const W=fixtures(g,B,near-k*.033,k),X=px=>-.526-(px-35)*.00099;
    W.ruler(X(35));W.hammer(X(187),1.433);W.at('breakTag',.168,.105,X(193),1.677);W.at('carNo'+a.n,.114,.118,X(97),1.852);
    W.slab(X(100),1.984,.119,.137,.02,0x8f8c86);W.at('wcLamp',.119,.137,X(100),1.984,.0215);
    W.slab(X(235),1.975,.089,.139,.045,0x6d0c13);W.at('bell',.089,.139,X(235),1.975,.0465);W.at('bellTag',.088,.048,X(228),1.875);
    W.at('alarm',.243,.154,X(412),1.985);plate(g,'id7','num','EP'+set,.19,.042,X(392),2.092,W.z(.003),Math.PI);
    W.step(X(438),1.543,'EP'+set);W.call(X(597),1.497);W.at('icName',.134,.045,X(595),1.628)
   }
   if(a.et&&e<0){
    // ET714 輪椅區前牆（照片 3）：左邊靠窗，右邊是走道
    const W=fixtures(g,B,near-k*.033,k),X=px=>-1.334+(px-90)*.000965;
    W.at('alarm',.285,.18,X(405),1.935);W.at('give',.08,.064,X(155),1.826);W.at('wheel',.15,.15,X(195),1.716);
    W.at('icName',.145,.048,X(530),1.632);W.step(X(338),1.54,'ET'+set);W.call(X(522),1.475,.115,true)
   }
   if(a.et){
    for(const h of [.77,1.041])tube([[e*1.321,h,-4.68],[e*1.24,h,-4.6],[e*1.24,h,-3.694],[e*1.321,h,-3.608]],.016);
    if(e<0)tube([[-1.328,.83,-6.24],[-1.224,.83,-6.303],[-1.224,.83,-8.28],[-1.328,.83,-8.32]],.017)
   }
  }
 }
 // ---- 車門上方顯示器（SI）：240×32 點，三站各佔 80 點 ----
 // 字位、秒數逐格量自實車影片：2014-12（新竹→北新竹）、2017-04（豐富→苗栗）、2026-03（竹北→北新竹）、2026-04（山佳→南樹林），
 // 並對照 2013 竹北、九曲堂和 2023-03 新烏日照片。版本有差時照 2023～2026 的樣子，見 SOURCES.md。
 // 新、舊兩版同時存在（龍萊恩）。以 2014-12 那支「看板改版」影片為界：
 //  新版（2014-12、2017、2023、2026）：中文 2 點粗、英文無襯線、接近閃 0.5／0.5 秒，有「本站：」「本列車終點站：」兩頁和北新竹跑馬燈
 //  舊版（2011-05 社頭影片、2013-03 竹北照、九曲堂照）：中文 1 點細、英文有襯線、接近閃 0.25／0.25 秒；只拍到三站路線頁，其他頁不放
 // 哪一列實際是哪一版沒有紀錄，照編組順序一新一舊平均分：701、705、709… 新版，703、707、711… 舊版
 const oldSI=set=>(set-701>>1&1)===1;
 const SI={W:240,H:32,P:4,X:38,Y:2,
  route:1.8,stop:2.2,// 停站：路線頁與本站頁輪流（2014-12 唯一拍到完整輪替）
  dest:15,destFor:10,// 開車後 15 秒出現終點站頁（兩支都是 15 秒）；停留 9.8、14.9 秒，取較新那支
  mar:5,speed:48};// 北新竹的轉乘跑馬燈接在終點站頁之後
 const RED7=1,GRN7=2,SI_INK=['#ff4460','#8ee03a'];
 // 拆成兩行時的 5×7 點小字（九曲堂、北新竹、南樹林照片的字形）
 const SMALL={A:'0E11111F111111',B:'1E11111E11111E',C:'0E11101010110E',D:'1C12111111121C',E:'1F10101E10101F',F:'1F10101E101010',G:'0E11101711110F',H:'1111111F111111',I:'0E04040404040E',J:'0702020202120C',K:'11121418141211',L:'1010101010101F',M:'111B1515111111',N:'11111915131111',O:'0E11111111110E',P:'1E11111E101010',Q:'0E11111115120D',R:'1E11111E141211',S:'0F10100E01011E',T:'1F040404040404',U:'1111111111110E',V:'11111111110A04',W:'1111111515150A',X:'11110A040A1111',Y:'1111110A040404',Z:'1F01020408101F',
  a:'00000E010F110F',b:'1010161911111E',c:'00000E1010110E',d:'01010D1311110F',e:'00000E111F100E',f:'0609081C080808',g:'000F11110F010E',h:'10101619111111',i:'04000C0404040E',j:'0200060202120C',k:'10101214181412',l:'0C04040404040E',m:'00001A15151111',n:'00001619111111',o:'00000E1111110E',p:'00001E111E1010',q:'00000D130F0101',r:'00001619101010',s:'00000E100E011E',t:'08081C08080906',u:'0000111111130D',v:'00001111110A04',w:'0000111115150A',x:'0000110A040A11',y:'000011110F010E',z:'00001F0204081F','.':'00000000000C0C','-':'0000001F000000',"'":'0C040800000000','(':'02040808080402',')':'08040202020408','1':'040C040404040E'};
 // 英文大字：7×11 點、直畫 2 點。D e s t i n a o K l u g T h S p j 逐點讀自 2026-04 影片，其餘照同一套筆畫補。每列兩個十六進位字，從第 1 列起
 const LARGE={"'":'303030','(':'0C1830306060603030180C',')':'603018180C0C0C18183060',',':'00000000000000000000303060','-':'0000000000007C','.':'000000000000000000003030','0':'7CC6C6C6C6C6C6C6C6C67C','1':'30F03030303030303030FC',':':'0000000018180000001818',A:'386CC6C6C6FEC6C6C6C6C6',B:'FCC6C6C6C6FCC6C6C6C6FC',C:'7CC6C0C0C0C0C0C0C0C67C',D:'F8CCC6C6C6C6C6C6C6CCF8',E:'FEC0C0C0C0FCC0C0C0C0FE',F:'FEC0C0C0C0FCC0C0C0C0C0',G:'7CC6C0C0C0DEC6C6C6CE76',H:'C6C6C6C6C6FEC6C6C6C6C6',I:'7830303030303030303078',J:'1E0C0C0C0C0C0C0CCCCC78',K:'C6C6CCD8F0F0D8CCCCC6C6',L:'C0C0C0C0C0C0C0C0C0C0FE',M:'C6EEFED6D6C6C6C6C6C6C6',N:'C6E6E6F6F6DEDECECEC6C6',O:'7CC6C6C6C6C6C6C6C6C67C',P:'FCC6C6C6C6FCC0C0C0C0C0',Q:'7CC6C6C6C6C6C6C6DECC76',R:'FCC6C6C6C6FCD8CCCCC6C6',S:'7CC6C0C0701C0C06C6C67C',T:'FE18181818181818181818',U:'C6C6C6C6C6C6C6C6C6C67C',V:'C6C6C6C6C6C6C66C6C3810',W:'C6C6C6C6C6D6D6D6FEEEC6',X:'C6C66C6C3838386C6CC6C6',Y:'C6C6C66C3C181818181818',Z:'FE06060C18183060C0C0FE',a:'0000007CC6063E66C6CE76',b:'C0C0C0DCE6C6C6C6C6E6DC',c:'0000007CC6C0C0C0C0C67C',d:'06060676CEC6C6C6C6CE76',e:'0000007CC6C6FEC0C0C67C',f:'1C3030FC30303030303030',g:'00000076CEC6C6C6C6CE7606C67C',h:'C0C0C0DCE6C6C6C6C6C6C6',i:'3030003030303030303030',j:'0C0C000C0C0C0C0C0C0C0C0C1C30',k:'C0C0C0C6CCD8F0F0D8CCC6',l:'3030303030303030303030',m:'000000FCD6D6D6D6D6D6D6',n:'000000DCE6C6C6C6C6C6C6',o:'0000007CC6C6C6C6C6C67C',p:'000000DCE6C6C6C6C6E6DCC0C0C0',q:'00000076CEC6C6C6C6CE76060606',r:'000000DCE6C0C0C0C0C0C0',s:'0000007CC6C0701C06C67C',t:'003030FC3030303030301C',u:'000000C6C6C6C6C6C6CE76',v:'000000C6C6C6C66C6C3810',w:'000000C6C6C6D6D6D6FE6C',x:'000000C6C66C38386CC6C6',y:'000000C6C6C6C6C6C6CE7606C67C',z:'000000FE060C183060C0FE'};
 const siDot=(a,x,y,c)=>{if(x>=0&&x<SI.W&&y>=0&&y<SI.H)a[y*SI.W+x]=c};
 const siWide={};
 const siLarge=ch=>siWide[ch]??=(()=>{const s=LARGE[ch];if(!s)return null;const a=new Uint8Array(128);for(let j=0;j<s.length/2;j++){const v=parseInt(s.substr(j*2,2),16);for(let i=0;i<8;i++)a[(j+1)*8+i]=v>>7-i&1}return a})();
 // 實車的全形逗號、句號在格子正中間
 const MARK={'，':['.##.','####','####','.###','..#.','.#..'],'。':['.##.','#..#','#..#','.##.']};
 const siMark=ch=>siWide[ch]??=MARK[ch]?MARK[ch].reduce((a,s,j)=>{[...s].forEach((v,i)=>{if(v==='#')a[(6+j)*16+6+i]=1});return a},new Uint8Array(256)):0;
 const siGlyph=(ch,half,old)=>half?old&&gl8('v',ch,8,16)||siLarge(ch):siMark(ch)||gl8('m',ch,16,16)||gl8('q',ch,16,16);
 // 大字：中文 16×16（直畫 2 點），英文 8×16
 function siText(a,s,x,y,c,half,old){
  const w=half?8:16;
  for(const ch of s){const q=siGlyph(ch,half,old);if(q)for(let j=0;j<16;j++)for(let i=0;i<w;i++)if(q[j*w+i]||!half&&!old&&i&&q[j*w+i-1])siDot(a,x+i,y+j,c);x+=w}
  return x
 }
 function siSmall(a,s,x,y,c){
  for(const ch of s){const q=SMALL[ch];if(q)for(let j=0;j<7;j++){const v=parseInt(q.substr(j*2,2),16);for(let i=0;i<5;i++)if(v>>4-i&1)siDot(a,x+1+i,y+j,c)}x+=8}
 }
 // 超過 8 個字母拆兩行：有空格從空格拆，沒有就拆在最後一個音節前（實拍 Tian／zhong、Cheng／gong、Jioucyu／Tang）
 function siLines(en){
  if(en.length<=8)return [en];
  const i=en.indexOf(' ');if(i>0)return [en.slice(0,i),en.slice(i+1)];
  const m=en.match(/^(.+?)((?:zh|ch|sh|hs|[b-df-hj-np-tv-z])[aeiou]+(?:ng|n)?)$/i);return m?[m[1],m[2]]:[en]
 }
 function siEnglish(a,en,x,c,cell,old){
  const l=siLines(en);
  if(l.length>1)l.forEach((s,i)=>siSmall(a,s,x+(cell?8:0),16+8*i,c));
  else siText(a,en,x+(cell?8*Math.max(0,Math.floor((10-en.length)/2)):0),16,c,true,old)
 }
 // 箭頭 5 點高。紅色 8 點長，會在 16 點寬的格子裡往行車方向捲；綠色固定兩支，各 7 點長
 function siArrow(a,x,y,dir,c,off,n){
  const put=(u,v)=>{u=(u+off)%16;siDot(a,x+(dir>0?u:15-u),y+v,c)};
  for(const s of n>1?[0,8]:[0]){const tip=s+(n>1?6:7);for(let u=s;u<=tip;u++)put(u,0);for(const k of sides){put(tip-1,k);put(tip-2,2*k)}}
 }
 // names 依行車順序 [剛離開或本站, 下一站, 再下一站]；hot 是紅字那格；hide 時紅字站和紅箭頭一起滅
 function siRoute(a,names,dir,hot,off,hide,small,old){
  const at=i=>80*(dir>0?i:2-i),y=small?8:14;
  names.forEach((v,i)=>{
   if(!v)return;
   if(v===1){siText(a,'(',at(i)+8,8,RED7,true);siText(a,'終點站',at(i)+16,8,RED7);siText(a,')',at(i)+64,8,RED7,true);return}
   if(hide&&i===hot)return;
   const c=i===hot?RED7:GRN7,n=[...v[0]].length;
   siText(a,v[0],at(i)+(n===3?8:Math.max(0,40-8*n)),0,c,false,old);if(!small)siEnglish(a,v[1],at(i),c,true,old)
  });
  if(names[1]&&!hide)siArrow(a,dir>0?72:152,y,dir,RED7,off,1);
  if(names[2]&&names[2]!==1)siArrow(a,dir>0?152:72,y,dir,GRN7,0,2)
 }
 // 「本站：」「本列車終點站：」兩頁：全紅、靠左，站名中文放在 64 點寬的欄位裡置中
 function siPage(a,zh,en,names,on){
  const n=[...zh].length*16,m=(en.length+2)*8;
  siText(a,zh,0,0,RED7);siText(a,'：',siText(a,en,0,16,RED7,true),16,RED7);
  if(on){siText(a,names[0],n+Math.max(0,32-8*[...names[0]].length),0,RED7);siEnglish(a,names[1],m,RED7)}
 }
 // 2026-03 竹北往北新竹逐字抄錄。其他轉乘站沒有拍到，不套用
 const SI_MAR={北新竹:['各位旅客您好:下一站北新竹站，往內灣線與六家線搭乘高鐵的旅客，請在北新竹站換車。','Next stop : North Hsinchu. Passengers for Neiwan line, Liujia line and the high speed rail, please transfer at North Hsinchu station.']};
 let siInk=null,siBack=null,siStrip=null;
 const siInks=()=>siInk??=SI_INK.map(f=>{const c=document.createElement('canvas');c.width=c.height=SI.P;const x=c.getContext('2d');x.fillStyle=f;x.beginPath();x.arc(SI.P/2,SI.P/2,SI.P*.5,0,7);x.fill();return c});
 // 面板 285×36 點：左邊喇叭孔、電源開關、兩顆小燈、橘色按鈕，右邊是沒亮的點陣
 const siPanel=()=>siBack??=(()=>{
  const c=document.createElement('canvas'),P=SI.P;c.width=285*P;c.height=36*P;const x=c.getContext('2d');
  x.fillStyle='#131416';x.fillRect(0,0,c.width,c.height);
  x.fillStyle='#1d262c';x.fillRect(4,5,136,136);x.fillStyle='#2f3a41';x.fillRect(140,3,3,138);
  x.fillStyle='#07090a';for(let j=0;j<=5;j++)for(let i=0;i<Math.max(1,j*7);i++){const q=i*2*Math.PI/Math.max(1,j*7);x.beginPath();x.arc(74+8.6*j*Math.cos(q),62+8.6*j*Math.sin(q),2.5,0,7);x.fill()}
  x.fillStyle='#8e979b';x.font='600 9px sans-serif';x.textAlign='center';x.fillText('電源開關',28,121);
  x.fillStyle='#0a0c0d';x.fillRect(15,126,22,12);
  for(const [u,f] of [[56,'#6f777a'],[74,'#a6e07a']]){x.fillStyle='#31393d';x.beginPath();x.arc(u,133,6,0,7);x.fill();x.fillStyle=f;x.beginPath();x.arc(u,133,4.2,0,7);x.fill()}
  x.fillStyle='#e0703f';x.fillRect(92,125,15,15);
  const X=SI.X*P,Y=SI.Y*P;x.fillStyle='#1d1715';x.fillRect(X-5,Y-3,SI.W*P+10,SI.H*P+6);
  x.fillStyle='#2b2320';for(let j=0;j<SI.H;j++)for(let i=0;i<SI.W;i++){x.beginPath();x.arc(X+(i+.5)*P,Y+(j+.5)*P,1.25,0,7);x.fill()}
  return c
 })();
 function siMarquee(k){
  if(siStrip?.k===k)return siStrip;
  const [D]=siInks(),P=SI.P,part=SI_MAR[k].map((s,n)=>{
   const size=[...s].map(ch=>n||ch===':'?8:16),w=size.reduce((p,v)=>p+v,0),c=document.createElement('canvas');c.width=w*P;c.height=16*P;
   const x=c.getContext('2d');let u=0;
   [...s].forEach((ch,i)=>{const z=size[i],q=siGlyph(ch,z===8);if(q)for(let j=0;j<16;j++)for(let m=0;m<z;m++)if(q[j*z+m]||z>8&&m&&q[j*z+m-1])x.drawImage(D,(u+m)*P,j*P);u+=z});
   return [c,w]
  });
  // 中文接英文空 80 點；英文整句出去之後才從右邊重來
  return siStrip={k,part,at:[0,part[0][1]+80],w:part[0][1]+80+part[1][1]+SI.W}
 }
 function screen(){
  const t=ctex(285*SI.P,36*SI.P,c=>c.drawImage(siPanel(),0,0));
  t.anisotropy=mob?2:4;return {m:basic({map:t}),t,a:new Uint8Array(SI.W*SI.H)}
 }
 // ph 1 停妥、2 行駛、3 接近（該站閃）、4 停車前一兩秒
 function siState(q,old){
  const L=q.led||{ph:q.at?1:2,c:q.cur,cE:q.curE,n1:q.nx,n1E:q.nxE,n2:q.nx2,n2E:q.nx2E},ph=L.ph,tm=Math.max(0,DS8.t-DS8.p0);
  const pair=(z,en)=>z?[z,en8L(z)||en||'']:null,here=pair(L.c,L.cE),next=pair(L.n1,L.n1E),after=pair(L.n2,L.n2E);
  const S={page:'route',hot:0,off:8,hide:0,on:1,mar:null,x:0,here,next,after,dst:null};
  if(old){
   // 舊版只有路線頁。停站沒有拍到，放同一頁、本站紅字（推定）；行駛的紅箭頭兩張照片停在不同格，所以一樣會捲
   if(ph===1||ph===4)return S;
   S.hot=1;if(ph===3)S.hide=+(tm%.5>=.25);else S.off=Math.floor(tm*12)%16;
   return S
  }
  if(ph===1||ph===4){
   const r=ph===4||!next?tm:tm%(SI.route+SI.stop)-SI.route;
   if(r>=0){S.page='stop';S.on=+(ph===4?r%1<.5:r%1>=.5)}
   // 下一站就是終點時，停站中的第三格沒有拍到，留白
   return S
  }
  S.hot=1;if(next&&!after)S.after=1;
  if(ph===3){S.hide=+(tm%1>=.5);return S}
  S.off=Math.floor(tm*12)%16;
  const dst=pair(q.dst,q.dstE);
  if(dst&&tm>=SI.dest&&tm<SI.dest+SI.destFor){S.page='dest';S.dst=dst;S.off=0;return S}
  const m=tm-SI.dest-SI.destFor-SI.mar;
  if(next&&SI_MAR[next[0]]&&m>=0){S.page='marquee';S.mar=next[0];S.x=Math.floor(m*SI.speed/2)*2%siMarquee(S.mar).w}
  return S
 }
 function show(g,q,flip){
  const old=!!g.userData.old,S=siState(q,old),tag=JSON.stringify(S);
  for(const e of sides){
   const s=g.userData.screens[e],dir=e*flip>0?1:-1;
   if(s.key===tag+dir)continue;s.key=tag+dir;s.state=S;
   const a=s.a.fill(0),P=SI.P,c=s.t.image.getContext('2d');
   if(S.page==='stop')siPage(a,'本站：','This Stop',S.here||['',''],S.on);
   else if(S.page==='dest')siPage(a,'本列車終點站：','Destination',S.dst,1);
   else siRoute(a,[S.here,S.next,S.after],dir,S.hot,S.off,S.hide,S.mar,old);
   c.drawImage(siPanel(),0,0);
   const ink=siInks(),X=SI.X*P,Y=SI.Y*P;
   for(let i=0;i<a.length;i++)if(a[i])c.drawImage(ink[a[i]-1],X+i%SI.W*P,Y+Math.floor(i/SI.W)*P);
   if(S.mar){
    const M=siMarquee(S.mar);c.save();c.beginPath();c.rect(X,Y+16*P,SI.W*P,16*P);c.clip();
    M.part.forEach(([v,w],i)=>{const x=SI.W-S.x+M.at[i];if(x<SI.W&&x+w>0)c.drawImage(v,X+x*P,Y+16*P)});c.restore()
   }
   s.t.needsUpdate=true
  }
 }
 function interior(n,set=705){
  const a=cars[n-1],g=new THREE.Group(),B=batch(g);
  g.position.y=floor;g.userData={n,set,old:oldSI(set),ends:[],shades:[],cam:[.04,a.doors[2]-.55],screens:{1:screen(),[-1]:screen()}};
  arch(g,a,B);seats(g,a,B);ends(g,a,B,set+a.unit);rails(g,a,B);B.finish();
  g.userData.leaves=leaves(g,a);return g
 }
 function lightShell(a){
  const g=new THREE.Group(),B=batch(g);g.name='sh';g.position.y=floor;
  arch(g,a,B,true);seats(g,a,B,true);ends(g,a,B,0,true);B.finish();return g
 }
 return {invalidate:set=>{for(const [k,v] of cache)if(set.has(v))cache.delete(k)},cars,sides,color,mat,basic,mesh,plane,glass,frame,canvas,batch,windows,floor,interior,lightShell,leaves,slide,show,oldSI}
})();
