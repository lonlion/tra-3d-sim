// EMU3000 客室。車體座標和 e3000n 共用，+z 為車體前端，+x 為朝此前端的左手。
// 車序逆轉時由 trainOf 決定 flip。各室按車體端定位，不跟著行車方向搬家。
{
 const F=1.15,H=1.34,C=3.325,scale=mob?1:2;
 const layouts=[null,
  {seats:40,first:0,rows:10,wc:-1,rack:1,cab:true}, // ED1
  {seats:52,first:0,rows:13,wc:1,rack:-1}, // EM1
  {seats:38,first:2,rows:10,wc:1,rack:-1,access:true}, // EP1
  {seats:52,first:0,rows:13,wc:1,rack:-1}, // EM2
  {seats:52,first:0,rows:13,wc:1,rack:-1}, // ET1
  {seats:30,first:0,rows:10,wc:1,rack:-1,rackSide:1,business:true,dark:true,service:true}, // EM3
  {seats:26,first:3,rows:7,wc:1,rack:-1,rackSide:1,access:true,family:true,service:true}, // EP2
  {seats:52,first:0,rows:13,wc:1,rack:-1}, // EM4
  {seats:52,first:0,rows:13,wc:1,rack:-1}, // EM5
  {seats:52,first:0,rows:13,wc:1,rack:-1}, // EP3
  {seats:52,first:0,rows:13,wc:1,rack:-1}, // EM6
  {seats:40,first:0,rows:10,wc:-1,rack:1,cab:true}, // ED2
 ];
 // 以兩側車窗中心的平均值定位每一排，避免透視量測的左右誤差造成椅背一高一低。
 function plan(n){
  const a=layouts[n],L=a.cab?LE30:L30,Z=(e,u)=>e*(L/2-u);
  const sides=[1,-1].map(e=>{
   const v=X3.V30(n,e),map=([u,w])=>[Z(e,u),w];
   return {e,doors:v.dr.map(u=>Z(e,u)).sort((x,y)=>y-x),windows:v.w.map(map).sort((x,y)=>y[0]-x[0]),hall:v.mw&&map(v.mw)};
  });
  const rows=[],left=sides[0].windows,right=sides[1].windows;
  for(let i=a.first;i<a.first+a.rows;i++){
   const z=(left[a.family?i-1:i][0]+right[i][0])/2;
   rows.push({z,index:i,counts:a.business?[2,1]:a.access&&i===a.first?[1,1]:[2,2]});
  }
  const [d0,d1]=sides[0].doors;
  return {...a,n,L,sides,rows,front:d0-.68,rear:d1+(a.service?2.86:.68),hi:a.cab?d0+.66:L/2-.05,lo:-L/2+.05};
 }
 const rgb=li8,shade=(c,l)=>c.map(x=>x*l),white=rgb(0xe3dfd8),silver=rgb(0xbcb9b2),metal=rgb(0x838384),
  black=rgb(0x17171b),coal=rgb(0x29282c),trim=rgb(0x535157),floor=rgb(0x26262a),lit=rgb(0xffffff),
  glass=()=>new THREE.MeshBasicMaterial({color:0x273137,transparent:true,side:THREE.DoubleSide,opacity:.15,depthWrite:false});
 function geo(b){
  // 間接光、座下陰影。側面的亮帶沿零件變化，讓黑椅背輪廓也能辨識。
  for(let i=0;i<b.P.length;i+=3){
   const y=b.P[i+1]-F,x=b.P[i],ny=b.N[i+1];
   const l=(.53+.47*Math.min(1,Math.max(0,y/.92)))*(.87+.16*ny-.085*b.N[i]*Math.sign(x)+.055*Math.abs(b.N[i+2]));
   for(let j=0;j<3;j++)b.C[i+j]*=l;
  }
  return b.geo();
 }
 function make(n,dir=1){
  const a=plan(n),{sides,front,rear,hi,lo,rows,cab}=a,g=new THREE.Group,b=X8.mk(),{B,cy,rod}=b;
  const mats=new Map,doors=[],gates=[],blocks=[],seats=[],belts=[];
  const mat=(key,fn)=>{if(!mats.has(key))mats.set(key,fn());return mats.get(key)};
  const ink=mat('ink',()=>new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
  function art(key,w,h,draw,alpha=false){
   return mat(key,()=>{
    const t=ctex(w*scale,h*scale,c=>{c.scale(scale,scale);draw(c,w,h)});
    t.anisotropy=8;
    return new THREE.MeshBasicMaterial({map:t,alphaTest:alpha?.45:0,toneMapped:false});
   });
  }
  function put(parent,geometry,m,x=0,y=0,z=0,ry=0,rx=0){
   const q=new THREE.Mesh(geometry,m);q.position.set(x,y,z);q.rotation.set(rx,ry,0,'YXZ');parent.add(q);return q;
  }
  const plane=(m,w,h,x,y,z,ry=0,rx=0,parent=g)=>put(parent,new THREE.PlaneGeometry(w,h),m,x,y,z,ry,rx),
   panel=(e,m,w,h,x,y,z,p=g)=>plane(m,w,h,e*x,y,z,-e*Math.PI/2,0,p),
   tag=(s,m,w,h,x,y,z,p=g)=>plane(m,w,h,x,y,z,s<0?Math.PI:0,0,p),
   txt=(c,str,x,y,size,col,w,wt=500)=>{c.font=wt+' '+size+'px "Noto Sans CJK TC",'+LCF8;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,w)},
   rect=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},
   block=(x,X,z,Z)=>blocks.push([Math.min(x,X)-.125,Math.max(x,X)+.125,Math.min(z,Z)-.125,Math.max(z,Z)+.125]),
   pane=mat('glass',glass);
  const floorMap=art('地板',640,312,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,w,0);
   for(const [k,v] of [[0,'#262629'],[.34,'#131317'],[.381,'#25252a'],[.432,'#736e67'],[.5,'#968e83'],[.568,'#736e67'],[.619,'#25252a'],[.66,'#131317'],[1,'#262629']])grad.addColorStop(k,v);
   c.fillStyle=grad;c.fillRect(0,0,w,h);const R=rnd8(41);
   for(let i=0;i<18000;i++){c.fillStyle=R()<.5?'#ffffff0d':'#0000000c';c.fillRect(R()*w,R()*h,.6,R()*3)}
   c.fillStyle='#100e1022';c.fillRect(w/2,0,.8,h);
  });
  floorMap.map.wrapT=THREE.RepeatWrapping;floorMap.map.repeat.y=(front-rear)/1.3;
  plane(floorMap,2*H,front-rear,0,F,(front+rear)/2,0,-Math.PI/2);
  for(const [z,Z] of [[lo,rear],[front,hi]])B(-H,H,F-.05,F,z,Z,rgb(0x434247));
  B(-H,H,C,C+.02,lo,rear,white);B(-H,H,C,C+.02,front,hi,white);
  // 走道上兩道間接光、外側分段燈，封閉式行李架、成對的閱讀燈。
  for(const {e,doors:D,windows,hall} of sides){
   const X=x=>e*x,wall=(z,Z,y,Y,col=white)=>{if(Z>z)B(X(H),X(1.367),y,Y,z,Z,col)};
   const holes=[...windows,...(hall?[hall]:[])].map(([z,w])=>[z-w/2,z+w/2,z,w]);
   for(const z of D)holes.push([z-.47,z+.47,z,0]);
   let last=lo;
   function solid(z,Z){if(Z<=z)return;wall(z,Z,F,1.995);wall(z,Z,1.995,2.633);wall(z,Z,2.633,C);B(X(H-.009),X(H),F,F+.085,z,Z,trim)}
   for(const [p,q,z,w] of holes.sort((l,r)=>l[0]-r[0])){
    solid(last,p);last=q;
    if(!w){wall(p,q,3.05,C);continue}
    wall(p,q,F,1.995);wall(p,q,2.633,C);B(X(H-.009),X(H),F,F+.085,p,q,trim);
    const frame=art('窗'+w,400,346,(c,W,J)=>{
     for(const [t,col] of [[0,'#e4dfd6'],[8,'#b4afa8'],[13,'#363437'],[18,'#131215'],[24,'#000']]){
      if(t===24)c.globalCompositeOperation='destination-out';rect(c,t,t,W-2*t,J-2*t,49-t,col);
     }
    },true);
    panel(e,frame,w+.032,.68,H-.003,2.314,z);
    panel(e,pane,w,.64,H+.045,2.314,z);
    if(hall&&z===hall[0])continue;
    const dent=art('窗下凹板'+w,256,192,(c,W,J)=>{const u=(o,col,t)=>{c.strokeStyle=col;c.lineWidth=t;c.beginPath();c.moveTo(10+o,-5);c.lineTo(10+o,J-62-o);c.quadraticCurveTo(12+o,J-12-o,62,J-10-o);c.lineTo(W-62,J-10-o);c.quadraticCurveTo(W-12-o,J-12-o,W-10-o,J-62-o);c.lineTo(W-10-o,-5);c.stroke()};
      c.fillStyle='#d3cfc8';u(0,'#e2ded7',7);u(6,'#b9b5ae',5)},true);
    panel(e,dent,w+.02,.6,H-.0025,1.655,z);
    B(X(H-.056),X(H),1.959,1.993,p-.025,q+.025,white);B(X(H-.052),X(H),1.95,1.959,p-.02,q+.02,rgb(0x8d8982));
    B(X(H-.018),X(H),2.593,2.609,p+.07,q-.07,silver);
    B(X(H-.012),X(H),2.435,2.505,q+.057,q+.077,silver);
   }
   solid(last,hi);
   const slot=art('窗間槽',64,16,(c,w,h)=>{
    const k=c.createLinearGradient(0,0,w,0);for(const [x,col] of [[0,'#d8d3cb'],[.12,'#57534f'],[.3,'#75716c'],[.7,'#7b7772'],[.88,'#5c5854'],[1,'#d8d3cb']])k.addColorStop(x,col);
    c.fillStyle=k;c.fillRect(0,0,w,h);
   });
   for(let i=1;i<windows.length;i++){
    const [p,u]=windows[i-1],[q,v]=windows[i],gap=p-u/2-q-v/2;
    if(gap>.16&&gap<1.1){const m=(p-u/2+q+v/2)/2;if(a.business)panel(e,slot,Math.min(.105,gap*.4),1.5,H-.0015,F+.835,m);else B(X(H-.0015),X(H),F+.085,2.72,m-.002,m+.002,rgb(0x8f8b84));B(X(H-.012),X(H),2.435,2.505,p-u/2-.077,p-u/2-.057,silver)}
   }
   // 使用者全景等比寬 1060，y=24 時左側長燈 x=366～419、短燈 x=332～343。
   // LED 為間接光，中央平板向兩邊漸亮。灰色轉角連到行李架，接縫不做成黑槽。
   const cove=art('天花板',560,32,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,w,0);
    for(const [x,col] of [[0,'#c3bfb8'],[.07,'#c8c4bd'],[.13,'#dbd6cd'],[.17,'#f0ebe1'],
     [.2,'#fffdf7'],[.274,'#ffffff'],[.284,'#fbf8f1'],[.294,'#a5a19c'],[.33,'#8f8c89'],
     [.45,'#83817f'],[.655,'#8b8987'],[.662,'#2b2a2c'],[.674,'#2b2a2c'],[.677,'#8d8b89'],[.684,'#8d8b89'],[.687,'#3a393b'],[.694,'#3a393b'],[.7,'#8d8b89'],[1,'#8d8b89']])grad.addColorStop(x,col);
    c.fillStyle=grad;c.fillRect(0,0,w,h);
   });
   // 同一張橫向亮度圖沿型板折彎，不會在彎折處突然變暗。
   const section=[[0,C],[.27,C],[.30,C-.007],[.39,C-.028],[.424,C-.06],[.53,C-.074],[.62,C-.079],[.76,C-.089],[.94,C-.114],[1.34,C-.12]];
   for(let i=1;i<section.length;i++){
    const [x,y]=section[i-1],[u,v]=section[i],z=(rear+front)/2;
    const m=plane(cove,Math.hypot(u-x,v-y),front-rear,X((x+u)/2),(y+v)/2,z);
    m.rotation.order='ZXY';m.rotation.x=Math.PI*.5;m.rotation.z=e*Math.atan2(v-y,u-x);
    const uv=m.geometry.attributes.uv;
    for(let j=0;j<4;j++)uv.setX(j,((e>0)===!!uv.getX(j)?u:x)/1.34);
   }
   const segments=art('間接光外側短燈',96,640,(c,w,h)=>{
    const grd=c.createLinearGradient(0,0,w,0);
    for(const [t,color] of [[0,'#ffffff00'],[.28,'#ffe6b040'],[.4,'#fffaf2'],[.6,'#fffaf2'],[.72,'#ffe6b040'],[1,'#ffffff00']])grd.addColorStop(t,color);
    rect(c,0,4,w,h-8,24,grd);
   });
   segments.transparent=true;segments.depthWrite=false;
   for(let p=rear+.04;p<front-.25;p+=1.02){
    const q=Math.min(front-.028,p+.923);
    plane(segments,.086,q-p,X(.49),C-.086,(p+q)/2,0,Math.PI/2);
   }
   // 行李架下方整片淺灰。前緣只有細銀邊，側面有弧度和稀疏的蓋板縫。
   const bottom=art('架底',160,24,(c,w,h)=>{
    const k=c.createLinearGradient(0,0,w,0);
    k.addColorStop(0,'#8b8a89');k.addColorStop(.5,'#838281');k.addColorStop(1,'#757473');
    c.fillStyle=k;c.fillRect(0,0,w,h);
   });
   const underside=plane(bottom,Math.hypot(.575,.098),front-rear,X(1.0525),2.775,(front+rear)/2,0,Math.PI/2);
   underside.rotation.order='ZXY';underside.rotation.z=-e*Math.atan2(.098,.575);
   const lid=art('架面',160,24,(c,w,h)=>{
    const k=c.createLinearGradient(0,0,w,0);
    for(const [x,col] of [[0,'#b9b5b0'],[.04,'#efe9e0'],[.1,'#f4eee5'],[.115,'#cfcac3'],[.27,'#d3cec7'],[.42,'#c3bfb9'],[.6,'#aba8a4'],[.8,'#989593'],[1,'#878583']])k.addColorStop(x,col);
    c.fillStyle=k;c.fillRect(0,0,w,h);
   });
   lid.side=THREE.DoubleSide;
   const prof=[[.765,2.824],[.744,2.832],[.738,2.845],[.744,2.854],[.76,2.86],[.795,2.952],[.86,3.075],[.94,C-.114]],along=[0];
   for(let j=1;j<prof.length;j++)along.push(along[j-1]+Math.hypot(prof[j][0]-prof[j-1][0],prof[j][1]-prof[j-1][1]));
   for(let j=0;j<prof.length-1;j++){
    const [x,y]=prof[j],[u,v]=prof[j+1],m=plane(lid,1,front-rear,0,0,0),q=m.geometry.attributes.position,t=m.geometry.attributes.uv;
    // 平面四點：0、1 是遠端，2、3 是近端；偶數靠下緣，奇數靠上緣
    for(let i=0;i<4;i++){const top=i%2;q.setXYZ(i,X(top?u:x),top?v:y,i<2?front:rear);t.setXY(i,along[j+top]/along.at(-1),i<2?1:0)}
   }
   for(let p=rear+.03;p<front-.25;p+=2.06){
    rod([X(.76),2.86,p],[X(.795),2.952,p],.0013,metal);
    rod([X(.795),2.952,p],[X(.817),2.99,p],.0013,metal);
   }
   for(const [z] of windows){
    if(z<=rear||z>=front)continue;
    B(X(1.03),X(1.14),2.757,2.777,z-.1,z+.1,rgb(0xa9a6a2));
    for(const dz of [-.044,.044]){cy(X(1.085),z+dz,.026,2.742,2.752,coal,8);cy(X(1.085),z+dz,.014,2.740,2.742,metal,8)}B(X(1.075),X(1.095),2.752,2.757,z-.012,z+.012,coal);
   }
  }
  for(let z=rear+.64;z<front-.36;z+=2.55){
   const vent=art('出風口',200,216,(c,w,h)=>{
     c.fillStyle='#c6c2bb';c.fillRect(0,0,w,h);
     for(let y=0;y<4;y++)for(let x=0;x<20;x++)rect(c,5+x*9.6,6+y*53,5,46,2.5,'#6d6a68');
    });
    for(const e of [-1,1])plane(vent,.2,.216,.14*e,C-.003,z+.105,0,Math.PI/2);
    B(-.26,.26,C-.002,C,z-.19,z-.185,metal);
   B(-.095,.095,C-.01,C,z+.31,z+.423,white);
   cy(0,z+.61,.072,C-.026,C,white,16);cy(0,z+.61,.05,C-.04,C-.026,silver,16,.066);cy(0,z+.61,.018,C-.058,C-.04,coal,12,.03);
  }
  // 用不同高度的截面收出靠背、坐墊、腰部和頭枕。每個截面為四個圓角。
  const cloth=X8.mk();
  function cushion(x,z,levels,col,mesh=cloth){
   const rings=[],N=mob?2:3;
   for(const [y,d,w,l,r,t] of levels){
    const ring=[];
    for(let k=0;k<4;k++)for(let j=0;j<=N;j++){
     const angle=(k+j/N)*Math.PI/2,dx=(k==0||k==3?1:-1)*(w-r)+r*Math.cos(angle),dz=(k<2?1:-1)*(l-r)+r*Math.sin(angle);
     ring.push([x+dx,F+y,z+dir*(d+dz)]);
     if(j===N&&k%2===0)ring.push([x,F+y+.002,z+dir*(d+dz*1.06)]);
    }
    const prev=rings.at(-1);
    if(prev)for(let j=0;j<ring.length;j++){
     const k=(j+1)%ring.length;
     mesh.q([prev[j],prev[k],ring[k],ring[j]],shade(col,t*(.83+.18*Math.abs((ring[j][2]-z)*dir-d)/l+.03)));
    }
    rings.push(ring);
   }
   for(const r of [rings[0],rings.at(-1)])for(let i=1;i<r.length-1;i++)mesh.q([r[0],r[i],r[i+1],r[0]],col);
  }
  const tr=art('頭枕布',192,156,(c,w,h)=>{
   const k=c.createLinearGradient(0,0,0,h);
   k.addColorStop(0,'#a3a5a2');k.addColorStop(.5,'#949693');k.addColorStop(1,'#858784');c.fillStyle=k;c.beginPath();c.moveTo(3,0);c.lineTo(w-3,0);c.lineTo(w,h-22);c.quadraticCurveTo(w-3,h-15,w-17,h-1);c.lineTo(17,h-1);c.quadraticCurveTo(3,h-15,0,h-22);c.closePath();c.fill();
   const R=rnd8(674);for(let i=0;i<2000;i++){c.fillStyle=R()<.5?'#ffffff11':'#0000000e';c.fillRect(R()*w,R()*h,2,1)}
   for(const line of [X3.FR.tr,X3.FR.tl]){
    c.beginPath();for(const [u,v] of line)c.lineTo(w*.5+u*78,h-14+(1.95-v)*78);c.closePath();c.fillStyle='#252527';c.fill();
   }
  },true);
  // 圖示：桌板和車內配置說明牌共用
  const ICON=(c,ink,bg,FT,bare='')=>(k,x,y,k1=31)=>{c.save();c.translate(x,y);c.scale(k1/16,k1/16);
    const inv=k==='f'||k==='a',fg=inv?bg:ink,W=k==='u'||k==='w'||k==='v'?33:16,V=k==='u'?33:16;
    const R=(x,y,w,h,r=0)=>rect(c,x,y,w,h,r,fg),ln=(w,...p)=>{c.lineWidth=w;c.strokeStyle=fg;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()},O=(x,y,q)=>{c.fillStyle=fg;c.beginPath();c.arc(x,y,q,0,7);c.fill()};
    if(inv)rect(c,0,0,16,16,1.8,ink);else if(!bare.includes(k)){c.lineWidth=.6;c.strokeStyle=ink;c.beginPath();c.roundRect(.3,.3,W-.6,V-.6,1.8);c.stroke()}
    const man=(x,y)=>{O(x,y+2.9,1.25);R(x-1.9,y+4.4,3.8,5,.9);R(x-1.35,y+8,1.2,6,.3);R(x+.15,y+8,1.2,6,.3)},
     lady=(x,y)=>{O(x,y+2.9,1.25);c.fillStyle=fg;c.beginPath();c.moveTo(x-1.2,y+4.4);c.lineTo(x+1.2,y+4.4);c.lineTo(x+2.6,y+10);c.lineTo(x-2.6,y+10);c.fill();R(x-1.2,y+9.6,1,4.4,.3);R(x+.2,y+9.6,1,4.4,.3)},
     care=(x,y)=>{O(x+8.6,y+3.1,1.35);ln(2.1,x+9.6,y+5.4,x+11.3,y+9.4,x+11.5,y+13.4);ln(1.1,x+9,y+6,x+5.6,y+8.4);R(x+2.6,y+10.6,6.2,1.5);ln(1.3,x+3.6,y+9.5,x+6.6,y+8.6)},
     bin=(x,y)=>{O(x+9.6,y+3,1.3);ln(1.9,x+9.8,y+5.2,x+11.2,y+9,x+12.2,y+14);ln(1.2,x+10.4,y+9,x+9.6,y+14);ln(1,x+9.2,y+5.8,x+6.6,y+7.6);c.lineWidth=.8;c.strokeStyle=fg;c.beginPath();c.moveTo(x+3.4,y+8.4);c.lineTo(x+4.2,y+13.8);c.lineTo(x+7.4,y+13.8);c.lineTo(x+8.2,y+8.4);c.closePath();c.stroke()};
    if(k==='l'){R(2.6,5.4,10.8,8,.8);c.lineWidth=.9;c.strokeStyle=fg;c.strokeRect(6,3.4,4,2);for(const x of[5,10.6])rect(c,x,5.4,.5,8,0,bg)}
    else if(k==='f'){R(5.8,5,4.4,9,1.2);R(7.2,2.6,1.8,2.6,.4);ln(.9,7.4,2.8,5.4,4.2)}
    else if(k==='t')bin(0,0);else if(k==='m')man(8,0);
    else if(k==='w'){lady(5,0);man(11,0);care(17,0)}
    else if(k==='v'){care(0,0);lady(21,0);man(27,0)}
    else if(k==='u'){lady(5,1);man(11,1);care(1,17);O(23.4,19,1.4);ln(1.5,23.4,20.8,23.6,25,28,25.2,29.4,29);ln(1,23.5,22.6,27,22.6);c.lineWidth=1.2;c.beginPath();c.arc(23.6,26.6,3.7,-.2,4.3);c.stroke()}
    else if(k==='b'){O(4.6,3.6,1);R(2.4,5,4.4,1.5,.7);c.lineWidth=.8;c.strokeStyle=fg;c.beginPath();c.arc(4.6,8,1.5,0,7);c.stroke();c.beginPath();c.roundRect(9,6.6,4.4,7,.8);c.stroke();c.fillStyle=fg;c.beginPath();c.moveTo(9.4,6.2);c.lineTo(11.2,2.6);c.lineTo(13,6.2);c.fill()}
    else if(k==='h'){O(6.4,2.4,1.3);ln(1.4,6.4,4,6.6,8.6,11,8.8,12.4,13);ln(.9,6.5,5.8,10,5.8);c.lineWidth=1.1;c.strokeStyle=fg;c.beginPath();c.arc(6.6,10.4,3.6,-.2,4.3);c.stroke()}
     else if(k==='c'){ln(1.9,3,4.6,13.4,6);c.fillStyle=fg;c.beginPath();c.moveTo(3.6,7.4);c.lineTo(12.6,8);c.quadraticCurveTo(12.4,13,8.4,13.2);c.quadraticCurveTo(4.6,12.6,3.6,7.4);c.fill()}
    else if(k==='a'){c.font='800 5px '+FT;c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText('AED',8,3.8,13);c.beginPath();c.moveTo(8,14.4);c.bezierCurveTo(-1,7.6,6,5,8,8.2);c.bezierCurveTo(10,5,17,7.6,8,14.4);c.fill();c.strokeStyle=ink;c.lineWidth=.9;c.beginPath();c.moveTo(8.6,7.6);c.lineTo(7.2,10.4);c.lineTo(8.8,10.4);c.lineTo(7.6,12.8);c.stroke()}
    c.restore()};
  // 桌板配置圖：照使用者 2026-12-31 第 8 車那張拉正（2000×912）後的位置重畫。騰雲座艙同一張，黑底白字（2022-02 照片）。
  // 「僅限…的插頭」和下面三句：6 車黑底近拍可讀（sisiwander 2023-12）。
  const map=()=>art('配置',1000,560,c=>{
   const ink=a.dark?'#d9d7d3':'#262428',bg=a.dark?'#2c2b30':'#b9b5b9',num=a.dark?'#bdbab6':'#6d696e',edge=a.dark?'#8d8a88':'#7c787c',FT='"Noto Sans CJK TC","Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif',X=v=>v/2,Y=v=>v*.614;
   rect(c,0,0,1000,560,10,bg);c.lineCap='round';c.lineJoin='round';
   const T=(t,x,y,z,col=ink,w=999,wt=600)=>{c.font=wt+' '+z+'px '+FT;c.textAlign='left';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,X(x),Y(y),w)};
   // 圖示：每格 16，w、u 是兩格寬
   const icon=ICON(c,ink,bg,FT);
   // 十二節：[列,左,右,號碼中心,[圖示,左,上排0／下排1]…]
   const N2=x=>[['m',x,0],['t',x+70,0],['w',x,1],['f',x+138,1]],N9=x=>[['l',x,1],['f',x+171,0],['v',x+239,0],['t',x+237,1],['m',x+305,1]];
   [[0,45,599,333,[['l',222,1],['f',385,0],['v',454,0],['m',522,1]]],[0,611,997,871,[...N2(622),['l',925,0]]],[0,1008,1450,1326,[['t',1018,1],['u',1087,0],['f',1217,1],['l',1380,0]]],[0,1460,1828,1706,[...N2(1471),['l',1758,0]]],
    [1,104,493,369,[...N2(117),['l',419,0]]],[1,505,952,763,[...N2(518),['l',812,1],['c',879,1]]],[1,963,1526,1343,[['t',974,1],['u',1042,0],['f',1172,1],['b',1237,1],['l',1390,1],['a',1457,0],['c',1454,1]]],[1,1536,1892,1776,[...N2(1548),['l',1824,0]]],
    [2,257,647,384,N9(268)],[2,657,1040,785,N9(670)],[2,1050,1422,1172,[['l',1061,1],['f',1225,0],['v',1287,0],['t',1286,1],['m',1351,1]]],[2,1432,1935,1692,[['m',1447,0],['w',1444,1],['f',1571,1],['l',1751,0]]]].forEach(([g,x0,x1,nx,L],i)=>{
     const y=36+g*96,h=78,l=X(x0),q=X(x1);c.lineWidth=1.1;c.strokeStyle=edge;c.beginPath();
     if(i===0){c.moveTo(q,y);c.lineTo(l+66,y);c.ellipse(l+66,y+h/2,66,h/2,0,-Math.PI/2,Math.PI/2,true);c.lineTo(q,y+h);c.closePath();c.moveTo(X(208),y+7);c.lineTo(X(208),y+h-7)}
     else if(i===11){c.moveTo(l,y);c.lineTo(q-58,y);c.ellipse(q-58,y+h/2,58,h/2,0,-Math.PI/2,Math.PI/2);c.lineTo(l,y+h);c.closePath();c.moveTo(X(1817),y+7);c.lineTo(X(1817),y+h-7)}
     else c.rect(l,y,q-l,h);
     c.stroke();c.font='500 25px '+FT;c.textAlign='center';c.textBaseline='middle';c.fillStyle=num;c.fillText(i+1,X(nx),y+h/2);
     for(const [k,x,d] of L)icon(k,X(x),y+(k==='u'?6:d?42:6),31);
    });
   const LG=(k,x,y,z,tx,zh,en,w)=>{icon(k,X(x),Y(y),z);const m=Y(y)+(k==='u'||k==='w'?z*(k==='u'?1:.5):z*.5);c.textAlign='left';c.textBaseline='middle';c.fillStyle=ink;c.font='600 15.5px '+FT;c.fillText(zh,X(tx),m-8,w);c.font='600 11.2px '+FT;c.fillText(en,X(tx),m+10,w)};
   LG('u',67,556,37,252,'多功能無障礙廁所','Universal Access Toilet',128);LG('w',67,716,37,252,'一般廁所','General Toilet',128);
   LG('m',538,550,37,632,'男用廁所','Gentlemen Toilet',112);LG('b',538,630,37,632,'哺(集)乳室','Breastfeeding Room',112);LG('c',538,710,37,632,'車長/服務員室','Conductor Room',112);
   LG('l',883,550,37,976,'大件行李間','Baggage Storage',98);LG('t',883,630,37,976,'垃圾箱','Trash Box',98);LG('f',1184,550,37,1274,'滅火器','Fire Extinguisher',98);LG('a',1184,630,37,1274,'自動體外心臟','',98);
   T('去顫器',1274,674,15.5);T('AED',1406,676,11.2);
   c.strokeStyle=edge;c.lineWidth=1.1;c.beginPath();c.moveTo(X(1500),Y(545));c.lineTo(X(1500),Y(766));c.moveTo(X(54),Y(810));c.lineTo(X(1900),Y(810));c.stroke();
   T('電源',1547,563,15.5);T('Power Socket',1546,594,11.2);rect(c,X(1541),Y(628),69,25,2,ink);rect(c,X(1572),Y(637),4,14,0,bg);for(const y of[638,656])rect(c,X(1622),Y(y),11,2.4,0,bg);rect(c,X(1652),Y(645),4,5,2,bg);
   T('USB',1555,685,11);T('110V',1617,685,11);T('僅限電腦和手機的插頭',1540,724,12.4,num);T('For computer and cell phone only.',1540,752,10.2,num,172);
   // 座椅線稿和指到插座的箭頭
   c.strokeStyle=num;c.lineWidth=1.2;const PL=(...p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(X(p[i]),Y(p[i+1]));c.stroke()};
   PL(1797,625,1797,560,1815,552,1856,575,1848,630,1836,640,1797,618);PL(1848,630,1848,585,1862,572,1908,596,1912,640,1896,672,1848,648);PL(1797,618,1760,640,1764,660,1845,700,1902,668,1902,655);PL(1760,640,1838,678,1896,646);PL(1758,612,1797,590);PL(1758,612,1760,620,1797,600);PL(1845,700,1845,712,1880,700,1880,682);
   c.strokeStyle=ink;c.beginPath();c.moveTo(X(1786),Y(666));c.quadraticCurveTo(X(1740),Y(684),X(1704),Y(675));c.stroke();c.fillStyle=ink;c.beginPath();c.moveTo(X(1698),Y(673));c.lineTo(X(1716),Y(666));c.lineTo(X(1713),Y(686));c.fill();
   T('在旋轉座椅前請將桌子復歸原位',76,848,13.2,ink,190);T('Please put away folding table before turning the seat around.',76,878,10.6,ink,334);
   T('桌面請勿乘坐或放置重物',815,842,13.2,ink,143);T('限重:10kg',1125,842,13.2,ink,66);T('Please do not place heavy object on table',815,872,10.6,ink,220);T('Maximum weight: 10kg.',1274,872,10.6,ink,122);
   T('行李架上設有閱讀燈',1585,842,13.2,ink,112);T('Reading light above the seat.',1585,872,10.6,ink,146);
  },true);
  function seat(e,x,z,w,outer){
   const Z=d=>z+dir*d,back=a.dark?0x2c2c33:0x38363b,pad=a.dark?0x6c6b75:0xa19da3;
   seats.push({x,z,w});
   cushion(x,z,[[.34,.028,w-.03,.217,.041,.7],[.376,.04,w,.24,.045,.75],[.448,.04,w,.246,.048,.92],[.465,.032,w-.017,.228,.042,1.04]],rgb(pad));
   cushion(x,z,[[.43,-.18,w-.021,.069,.04,.62],[.58,-.197,w-.006,.086,.048,.85],[.81,-.243,w-.006,.065,.04,1.34],[1.073,-.27,w,.066,.045,1.22],[1.161,-.275,w-.012,.06,.038,1.1],[1.186,-.275,w-.034,.047,.026,.9]],rgb(back));
   const face=tag(dir,tr, .30,.239,x,F+1.068,Z(-.19));face.rotation.order='YXZ';face.rotation.x=-.124;
   B(x-.146,x+.146,F+1.182,F+1.19,Z(-.308),Z(-.202),rgb(0xaaaca9));
   // 椅背折桌、杯槽、置物網。
   const A=(w,y0,y1,d,h,c)=>B(x-w,x+w,F+y0,F+y1,Z(d),Z(d+h),c);
   A(w-.05,.75,1.015,-.343,.039,a.dark?coal:silver);
   const board=art('桌板'+(a.dark?1:0),256,190,(c,W,J)=>{rect(c,1,1,W-2,J-2,15,a.dark?'#4a484d':'#939a94');rect(c,3,3,W-6,J-6,13,a.dark?'#35343a':'#bfc5bf')},true);
   tag(-dir,board,(w-.041)*2,.285,x,F+.882,Z(-.3472));
   A(w-.05,.706,.722,-.338,.014,silver);
   // 暫存 039、乘車照片 224655。圓形桌扣、折桌、底下的插袋。
   tag(-dir,map(),(w-.041)*1.61,.173,x,F+.862,Z(-.3485));
   const lock=art('桌扣',96,96,c=>{
    rect(c,1,1,94,94,47,a.dark?'#1f1e22':'#7f8680');rect(c,5,5,86,86,43,a.dark?'#3b3a40':'#aeb5af');
    rect(c,41,26,18,67,9,a.dark?'#17161a':'#79807a');rect(c,39,22,16,65,8,a.dark?'#4b4950':'#c3cac4');
   },true);
   tag(-dir,lock,.093,.093,x,F+1.025,Z(-.35));
   for(const s of [-1,1])B(x+s*(w-.048),x+s*(w-.035),F+.345,F+.785,Z(-.342),Z(-.315),metal);
   A(w-.06,.423,.64,-.351,.08,rgb(0x8d8a90));for(let i=0;i<6;i++)A(w-.055,.42+i*.036,.449+i*.036,-.359,.01,coal);A(w-.055,.636,.674,-.359,.01,coal);
   A(w-.036,.29,.34,-.24,.48,black);A(.055,.085,.29,-.085,.126,trim);
   A(.125,0,.085,-.115,.207,black);
   // 224648 與 06574：白色插座、USB 插口在前緣下方。
   if(!a.business){
    const socket=art('插座',218,92,c=>{
     rect(c,0,0,218,92,21,'#222125');
     rect(c,40,13,53,64,4,'#c4c1be');rect(c,119,13,45,64,4,'#b9b6b2');
     for(const y of [29,55])rect(c,65,y,14,5,1,'#242329');
     rect(c,48,39,9,11,3,'#131315');rect(c,135,28,12,34,2,'#298dfc');rect(c,139,31,5,28,1,'#172341');
    },true);
    B(x-.081,x+.081,F+.244,F+.331,Z(.18),Z(.237),black);
    tag(dir,socket,.155,.065,x,F+.29,Z(.242));
   }
   if(outer){
    const p=x+outer*(w-.041);
    cy(p,Z(-.27),.018,F+1.18,F+1.202,black,8);cy(p,Z(-.27),.024,F+1.202,F+1.22,coal,10,.036);
   }
  }
  for(const [j,row] of rows.entries())for(const [k,e] of [1,-1].entries()){
   const {z,counts}=row,num=counts[k],pitch=a.business?(e>0?.544:.624):.484,start=H-.037;
   for(let i=0;i<num;i++)seat(e,e*(start-(i+.5)*pitch),z,pitch/2-.009,i===0?e:i===num-1?-e:0);
   for(let i=0;i<=num;i++){
    const x=e*(start-i*pitch),d=i===num?-.049:-.03;
    if(a.business&&i===num){
     B(x-.032,x+.032,F+.365,F+.594,z-dir*.20,z+dir*.233,coal);
     cy(x,z-dir*.18,.013,F+.622,F+.628,rgb(0xe9ae3b),8);
    }
    B(x-.019,x+.019,F+.295,F+.602,z-dir*.13,z-dir*.075,trim);
    const D=d+.068;cushion(x,z,[[.58,D,.024,.238,.018,.8],[.59,D,.029,.245,.022,1],[.61,D,.029,.245,.022,1.35],[.621,D,.022,.238,.016,2.1]],black,b);
   }
   block(e*(start-num*pitch-.03),e*H,z-.36,z+.36);
   // 一般座號的兩個數字取自車內全景及 4-5-3。特殊座艙座號另待近拍。
   if(!a.business){
    const m=art('座號',704,320,c=>{
     for(let r=0;r<13;r++)for(const [col,s] of [1,-1].entries()){
      const b=4*r+(s>0?1:2),list=a.access&&!r?[b]:s>0?[b,b+2]:[b+2,b];
      const v=r*2+col,Y=Math.floor(v/4)*44,X=v%4*176;
      list.forEach((v,i)=>{txt(c,v,X+32+i*85,Y+17,23,'#252527',43,600);rect(c,X+59+i*85,Y+13,7,7,2,'#373635')});
     }
    },true);
    m.transparent=true;m.alphaTest=.015;m.depthWrite=false;
    const v=j*2+k,u0=(v%4)/4,v0=1-(Math.floor(v/4)*44)/320;
    const uv=panel(e,m,.157,.031,H-.008,2.706,z).geometry.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,u0+uv.getX(i)/4,v0-(1-uv.getY(i))*35/320);
   }
  }
  const fabric=geo(cloth),uv=[],p=fabric.attributes.position;
  for(let i=0;i<p.count;i++){const nx=Math.abs(fabric.attributes.normal.getX(i)),ny=Math.abs(fabric.attributes.normal.getY(i));uv.push((nx>.7?p.getZ(i):p.getX(i))*9,(ny>.7?p.getZ(i):p.getY(i))*9)};
  fabric.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  // 絨面坐墊的明暗取自使用者全景，避開人影及亮邊。
  const color=fabric.attributes.color;
  for(let i=0;i<p.count;i++){
   const x=Math.abs(p.getX(i)),y=p.getY(i)-F,dx=((x-.093)%.484)-.242,light=.53+.67*Math.exp(-dx*dx*14-(y-.76)**2*21);
   if(y>.5)color.setXYZ(i,color.getX(i)*light,color.getY(i)*light,color.getZ(i)*light);
  }
  const weave=art('絨布',128,128,(c,w,h)=>{
   // 一張約 11 公分見方，24×24 點，點距約 4.6 公釐（由坐墊寬度推算）
   c.fillStyle='#d2cfd5';c.fillRect(0,0,w,h);const n=24,p=w/n;
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    c.fillStyle='#8f8b95';c.fillRect(x*p,y*p,p,p*.24);c.fillRect(x*p,y*p,p*.24,p);
    c.fillStyle=(x*7+y*5)%3?'#fbf9fd':'#e9e6ee';c.fillRect(x*p+p*.34,y*p+p*.34,p*.52,p*.52);
   }
  });
  weave.map.wrapS=weave.map.wrapT=THREE.RepeatWrapping;weave.vertexColors=true;weave.side=THREE.DoubleSide;
  put(g,fabric,weave);
  // 上下台門 4-10-1、4-10-2。內外共用同一個開度，窗洞和車外門扇對齊。
  const leaf=art('門',480,960,(c,w,h)=>{
   const paint=c.createLinearGradient(0,0,0,h);paint.addColorStop(0,'#2c2b33');paint.addColorStop(.5,'#535157');paint.addColorStop(1,'#403e45');
   c.fillStyle=paint;c.fillRect(0,0,w,h);rect(c,108,26,264,374,77,'#353538');rect(c,114,32,252,362,71,'#101013');
   c.globalCompositeOperation='destination-out';rect(c,127.5,46,225,325,60,'#000');
  },true);
  const warning=art('門貼',100,309,c=>{
   rect(c,0,0,100,309,6,'#666367');c.strokeStyle=c.fillStyle='#eeeae6';c.lineWidth=3;
   c.beginPath();c.moveTo(4,105);c.lineTo(96,105);c.moveTo(41,16);c.lineTo(41,93);c.moveTo(48,16);c.lineTo(48,93);c.stroke();
   c.beginPath();for(const [x,y] of [[35,37],[23,33],[29,44],[16,45],[26,54],[12,62],[27,63],[19,75],[34,70]])c.lineTo(x,y);c.stroke();
   rect(c,50,42,36,27,3,'#eeeae6');for(let i=0;i<4;i++)rect(c,31,45+i*7,42,4,2,'#eeeae6');
   c.beginPath();c.arc(48,156,29,0,7);c.moveTo(21,128);c.lineTo(74,183);c.stroke();rect(c,64,118,5,75,1,'#eeeae6');rect(c,29,126,12,12,6,'#eeeae6');
   c.beginPath();c.lineWidth=6;c.moveTo(39,142);c.lineTo(51,167);c.lineTo(36,188);c.moveTo(46,158);c.lineTo(57,187);c.stroke();
   ['行駛中勿','靠近車門','Do not lean','on the door'].forEach((t,i)=>txt(c,t,50,[213,238,263,282][i],i<2?23:15,'#f3f0ee',91));
  });
  for(const {e,doors:D} of sides){
   const p=new THREE.Group;g.add(p);p.name='dr';doors.push({e,p});
   for(const z of D){
    panel(e,leaf,.96,1.92,1.392,2.096,z,p);
    panel(e,warning,.052,.164,1.388,2.194,z-e*.384,p);
    panel(e,pane,.45,.65,1.399,2.64,z,p);
    for(const s of [-1,1]){
     const q=z+s*.487;B(e*1.283,e*1.378,F,3.05,q-s*.017,q+s*.022,metal);
     rod([e*1.217,F+.36,q],[e*1.217,F+1.19,q],.015,trim);
     B(e*1.201,e*1.202,F+.36,F+1.19,q-.006,q+.006,lit);
     for(const y of [F+.36,F+1.19])rod([e*1.217,y,q],[e*1.288,y,q],.014,silver);
     block(e*1.23,e*H,q-.026,q+.026);
    }
    B(e*1.27,e*1.37,3.05,C,z-.56,z+.56,white);
    const lamps=art('門上指示燈',1120,160,c=>{
     c.scale(2,2);const o=(x,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,40,r,0,7);c.fill()};
     c.strokeStyle='#29262b';c.lineWidth=4.5;c.beginPath();c.moveTo(30,40);c.lineTo(60,40);c.moveTo(47,26);c.lineTo(61,40);c.lineTo(47,54);c.stroke();
     o(118,20,'#8f8c88');o(118,16.5,'#c9c5be');o(118,13.5,'#7d1f24');o(278,20,'#8f8c88');o(278,16.5,'#a9bfae');o(278,13.5,'#1f4a34');
     o(402,29,'#77746f');o(402,27,'#1d1c1f');c.strokeStyle='#8a8784';c.lineWidth=3;for(let i=0;i<6;i++){const q=i*Math.PI/3;c.beginPath();c.moveTo(402+8*Math.cos(q),40+8*Math.sin(q));c.lineTo(402+17*Math.cos(q),40+17*Math.sin(q));c.stroke()}
    },true);
    panel(e,lamps,.56,.08,1.267,3.179,z);
    B(e*1.328,e*1.48,F-.02,F,z-.47,z+.47,metal);
    B(e*1.318,e*1.346,F,F+.004,z-.441,z+.441,rgb(0xe0b740));
   }
  }
  function gate(z,w,double,end){
   const list=[],low=end?.15:.21;
   for(const side of double?[-1,1]:[1]){
    const group=new THREE.Group,frame=X8.mk(),width=double?w:w*2,x=double?side*w/2:0;
    g.add(group);group.name='通道門';group.position.set(x,0,z);list.push({group,x,dx:side*(width-.02)});
    for(const s of [-1,1]){
     const u=s*width/2;
     frame.B(u,u-s*.065,F,F+1.93,-.019,.019,silver);
     frame.B(u-s*.065,u-s*.073,F+low,F+1.86,-.012,.012,black);
    }
    frame.B(-width/2+.039,width/2-.039,F,F+low,-.018,.018,silver);
    if(!end)for(const d of [-1,1])for(let i=0;i<9;i++)frame.B(-width/2+.05,width/2-.05,F+.04+i*.0145,F+.0445+i*.0145,d*.018,d*.0188,rgb(0x77746f));
    frame.B(-width/2+.039,width/2-.039,F+1.86,F+1.93,-.018,.018,metal);
    for(const d of [-1,1]){frame.B(-side*(width/2-.017),-side*(width/2-.048),F+.805,F+.95,d*.019,d*.0198,silver);frame.B(-side*(width/2-.022),-side*(width/2-.043),F+.812,F+.943,d*.0198,d*.0206,rgb(0x6b6862))}
    put(group,geo(frame),ink);
    // P1390057：雙扇貼在左扇直框上；P1390005：單扇貼在把手旁玻璃
    if(!end&&(!double||side<0)){
     const au=art('自動門',90,180,c=>{const w='#f3f1ee';rect(c,0,0,90,180,8,'#2d2a30');txt(c,'自動門',45,23,23,w,76,700);txt(c,'Auto Door',45,43,12.5,w,76,500);
      rect(c,31,82,27,34,10,w);for(const [x,y,h] of [[31,66,26],[38,58,30],[45,60,30],[52,67,26]])rect(c,x,y,5.8,h,2.9,w);c.save();c.translate(29,98);c.rotate(-.75);rect(c,-3,-14,6.5,24,3.2,w);c.restore();
      txt(c,'感應區',45,133,16,w,60,600);txt(c,'Please',45,150,11.5,w,60,500);txt(c,'approach',45,163,11.5,w,66,500)});
     for(const d of [-1,1])plane(au,.045,.09,double?-side*(width/2-.0325):-side*(width/2-.115),double?F+1.045:F+.85,d*(double?.0212:.004),d<0?Math.PI:0,0,group);
    }
    plane(pane,width-.146,1.86-low,0,F+(1.86+low)/2,0,0,0,group);
   }
   gates.push({z,w,list,t:0,v:0,end});
  }
  // 客室深色門楣。032 圖中數字、LED 及廁所圖示分別位於 x=136、174～530、585～603。
  const display=art('客室資訊',1112,116,()=>{}),header=art('車序',240,148,c=>{c.fillStyle='#17171b';c.fillRect(0,0,240,148);
   txt(c,n,120,74,91,'#bcbab8',155,400);
  });
  const wcPic=art('盥洗室燈',160,116,c=>{
   c.fillStyle='#17171b';c.fillRect(0,0,160,116);
   for(const [x,woman] of [[43,1],[104,0]]){
    const v='#858484';rect(c,x-8,9,16,16,8,v);
    rect(c,x-11,28,22,39,6,v);for(const s of [-1,1]){
     rect(c,x+s*6-4,62,8,40,2,v);rect(c,x+s*15-3,30,6,34,3,v);
    }
    if(woman){c.fillStyle=v;c.beginPath();c.moveTo(x,20);c.lineTo(x-23,77);c.lineTo(x+23,77);c.fill()}
   }
  });
  const sos=art('緊急對講機',138,310,c=>{
   rect(c,0,0,138,310,3,'#c8c7bf');rect(c,2,2,134,306,2,'#deddd5');
   for(const [x,y] of [[10,10],[123,10],[19,297],[128,297]])rect(c,x-4,y-4,8,8,4,'#4a4744');
   c.fillStyle='#b4b2aa';c.fillRect(3,26,132,1);c.fillRect(3,71,132,1);c.fillRect(7,220,124,1);
   const knob=(x,y,r)=>{rect(c,x-r,y-r,2*r,2*r,r,'#5a5753');rect(c,x-r*.55,y-r*.75,r*.9,r*.9,r*.45,'#cfccc6')};
   knob(38,49,7);knob(56,49,7);knob(93,43,9);knob(56,255,13);
   for(let i=-3;i<=3;i++){const w=Math.sqrt(20**2-(i*5.6)**2);rect(c,69-w,91+i*5.6,w*2,3,1,'#5b5a58')}
   rect(c,53,129,37,37,3,'#b3231d');txt(c,'SOS',71.5,137,13,'#fff',31,700);
   rect(c,69,144,4,10,2,'#fff');rect(c,66,151,13,11,3,'#fff');
   txt(c,'緊急對講機',71,178,11,'#241e1c',54,700);txt(c,'Emergency Intercom',71,191,6,'#241e1c',52,500);txt(c,n+'號車廂',56,206,7,'#241e1c',30,600);txt(c,'Car No.'+n,90,206,5.5,'#241e1c',28,500);
   rect(c,95,246,15,15,8,'#bdbbb4');
  });
  // 清潔通報貼紙（使用者實拍）和廣告：共用 R3AD 那張大圖
  const pic=(s,k,w,h,x,y,z)=>{const q=tag(s,R3AD.m(),w,h,x,y,z),u=q.geometry.attributes.uv,[a,b,c,d]=R3AD.uv(k,w,h);for(let i=0;i<4;i++)u.setXY(i,u.getX(i)?c:a,u.getY(i)?d:b);return q};
  const led=mat('led',()=>{const c=document.createElement('canvas');c.width=384;c.height=48;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.anisotropy=8;return new THREE.MeshBasicMaterial({map:t,toneMapped:false})});
  // 輪椅區2：捲收固定帶、插座、圓鎖、地上標線
  const knob=(ring,close)=>art('開門鈕'+ring+close,160,160,c=>{
   const o=(r,k)=>rect(c,80-r,80-r,2*r,2*r,r,k);o(79,ring?ring:'#8f8b83');o(76,ring||'#cfcbc2');if(!ring||ring==='#454345'){const E=ring?'#2b2a2c':'#a9a59c';c.strokeStyle=E;c.lineWidth=2.4;c.lineJoin='round';
    for(const t of [0,2.1,4.18]){c.save();c.translate(80,80);c.rotate(t);for(const d of [-1,1]){c.beginPath();c.moveTo(d*3,-70);c.lineTo(d*11,-62);c.lineTo(d*3,-54);c.stroke()}c.restore()}
    c.fillStyle=E;for(const d of [-1,1])for(let i=0;i<5;i++)for(let j=0;j<2;j++){if((i*3+j*2+(d>0))%4===0)continue;const t=-Math.PI/2+d*(.72+i*.12),r=58+j*7;c.beginPath();c.arc(80+r*Math.cos(t),80+r*Math.sin(t),1.7,0,7);c.fill()}}
   o(47,'#1c1b1d');o(39,'#e9e7e1');c.strokeStyle='#242225';c.lineWidth=4.2;c.lineCap=c.lineJoin='round';
   for(const d of [-1,1]){c.beginPath();if(close){c.moveTo(80+d*22,64);c.lineTo(80+d*6,80);c.lineTo(80+d*22,96)}else{c.moveTo(80+d*5,63);c.lineTo(80+d*22,80);c.lineTo(80+d*5,97)}c.stroke()}
   c.fillStyle='#5a575a';for(let i=0;i<8;i++){const t=i*Math.PI/4+.39;c.fillRect(80+33*Math.cos(t)-3,80+33*Math.sin(t)-1.2,6,2.4)}
  },true);
  const lock=(x,y,z,d=-1,ring='',close='')=>tag(d,knob(ring,close),.088,.088,x,y,z+d*.004);
  // 車內配置說明牌。版面照 3、6、7 車實照；其他車的內容依該車配置套同一版面（推定）
  const carSign=(flip=false)=>art('配置牌'+flip,640,848,c=>{
   const ink='#29262d',FT='"Noto Sans CJK TC","Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif',wh='#e9e7e2',red='#c5202b';
   rect(c,0,0,640,848,12,wh);
   const T=(t,x,y,z,al='left',wt=600,w=999)=>{c.font=wt+' '+z+'px '+FT;c.textAlign=al;c.textBaseline='middle';c.fillStyle=ink;c.fillText(t,x,y,w)},L=(w,...p)=>{c.lineWidth=w;c.strokeStyle=ink;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()};
   const I=ICON(c,ink,wh,FT,'umwcbh'),F1=ICON(c,red,'#fff',FT);
   const S=(x,y,k)=>{rect(c,x,y,k,k,k*.1,red);txt(c,'SOS',x+k/2,y+k*.24,k*.34,'#fff',k*.84,900);rect(c,x+k*.43,y+k*.44,k*.13,k*.3,k*.06,'#fff');rect(c,x+k*.34,y+k*.64,k*.36,k*.25,k*.07,'#fff')};
   const D=(k,x,y,z)=>k==='s'?S(x,y,z):k==='f'?F1('f',x,y,z):k==='a'?F1('a',x,y,z):I(k,x,y,z);
   T('車內配置說明',320,36,30,'center',700);T('Car Information',320,67,17,'center',500);L(1.4,15,94,625,94);
   T('圖例',22,160,21);T('Legend',72,162,13,'left',500);L(1.2,15,178,322,178);
   const G=[['l','大件行李間','Baggage Storage'],...(cab?[]:[['t','垃圾桶','Trash Box']]),['s','緊急用對講機','Emergency Intercom'],['f','滅火器','Fire Extinguisher']];
   if(a.family)G.push(['a','自動體外心臟去顫器','AED']);if(a.service)G.push(['c','車長／服務員室','Conductor Room']);if(a.access)G.push(['h','無障礙空間','Wheelchair Space']);if(a.family)G.push(['b','哺(集)乳室','Breastfeeding Room']);
   if(a.access)G.push(['u','多功能無障礙廁所','Universal Access Toilet']);else G.push(['m','男用廁所','Gentlemen Toilet'],['w','一般廁所 坐式','Western style Toilet']);
   const st=G.length>8?51:52.5;G.forEach(([k,z,e],i)=>{const y=200+i*st,W=k==='w'||k==='u'?78:0;D(k,20,y,k==='u'?30:35);T(z,68+(W?W-42:0),y+9,18.5,'left',600,250);T(e,68+(W?W-42:0),y+29,13,'left',500,250)});
   L(1.2,15,702,322,702);
   c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(39,741,16,0,7);c.stroke();L(3,28,730,50,752);rect(c,28,741,20,4,1,ink);T('車內全面禁菸',68,732,18.5);T('No smoking in the train.',68,753,13,'left',500);
   rect(c,29,776,20,34,3,ink);rect(c,31.5,781,15,22,1,wh);T('行動電話請至上下車門旁走道使用',68,782,17,'left',600,256);T('Please use mobile phone on the deck',68,803,13,'left',500,256);T('between cars.',68,819,13,'left',500);
   // 平面圖：廁所在下。7 車的牌子在後端玄關，整張轉 180 度
   const mx=490,hw=105,e0=a.wc,ct=a.service?278:206,cb=a.access?571:633,wt=a.access?641:700,top=125,bot=822,
    X=x=>mx+(flip?-1:1)*e0*x*hw,Y=y=>flip?top+bot-y:y,box=(x0,x1,y0,y1,col)=>{const p=X(x0),q=X(x1),r=Y(y0),v=Y(y1);if(col){c.fillStyle=col;c.fillRect(Math.min(p,q),Math.min(r,v),Math.abs(p-q),Math.abs(r-v))}else{c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(Math.min(p,q),Math.min(r,v),Math.abs(p-q),Math.abs(r-v))}},
    at=(k,x,y,z=32)=>D(k,X(x)-(k==='w'?z*1.03:k==='u'?z*1.03:z/2),Y(y)-(k==='u'?z*1.03:z/2),z),ln=(w,...p)=>L(w,...p.map((v,i)=>i%2?Y(v):X(v)));
   ln(1.3,-1,top,-1,bot);ln(1.3,1,top,1,bot);for(const x of [-1,1]){ln(5,x,ct,x,cb);ln(5,x,wt,x,bot)}
   for(const y of [top,ct,cb]){ln(5,-1,y,-.32,y);ln(5,.32,y,1,y);ln(1.3,-.32,y,.32,y)}ln(5,-1,bot,-.32,bot);ln(5,.32,bot,1,bot);
   for(const y of [165,(cb+wt)/2])for(const x of [-1,1]){const p=X(x),d=Math.sign(p-mx);c.fillStyle=ink;c.beginPath();c.moveTo(p+d*5,Y(y));c.lineTo(p+d*16,Y(y)-7);c.lineTo(p+d*16,Y(y)+7);c.fill()}
   const v=e0;// 站在車內面向該端，對講機在右手邊；玄關那面在牆的另一側
   at('s',-v*.62,cb-17);at('s',-v*.62,cb+17);
   if(a.service){ln(5,.3,200,.3,ct);ln(5,.3,200,1,200);ln(5,-1,200,-.76,200);at('c',.65,238);at('s',a.family?-.44:-.62,ct-17);if(a.family)at('a',-.77,ct-17);at('s',.62,ct+17)}
   else{at('s',v*.62,ct-17);at('s',v*.62,ct+17)}
   {const x=a.rackSide||a.rack,far=(a.rack===1?1:-1)!==e0;at('l',x*.62,far?ct+(a.service&&x>0?52:30):cb-30)}
   const seat=(x,y,k)=>{c.lineWidth=1.6;c.strokeStyle='#77737a';const w=k===2?40:20;c.beginPath();c.roundRect(X(x)-w/2,Y(y)-11,w,22,3);c.moveTo(X(x)-w/2,Y(y)-6);c.lineTo(X(x)+w/2,Y(y)-6);if(k===2){c.moveTo(X(x),Y(y)-6);c.lineTo(X(x),Y(y)+11)}c.stroke()};
   if(a.access){for(let i=a.family?2:0;i<5;i++)for(const x of [-.64,.64])seat(x,a.family?375+(i-2)*31:322+i*31,i===4?1:2)}
   else for(let i=0;i<6;i++)for(const x of [-.64,.64])seat(x,402+i*30,a.business&&x<0?1:2);
   if(a.access){
    const w=a.family?-1:1;c.setLineDash([4,5]);ln(1.5,w*.3,cb,w*.3,cb-86);ln(1.5,w*.3,cb-86,w*.95,cb-86);c.setLineDash([]);at('h',w*.62,cb-60,30);at('s',w*(a.family?-.62:.62),a.family?cb-104:cb-17);
    if(a.family){box(.3,1,cb-84,cb);at('b',.65,cb-60);at('s',.7,cb-19)}
    box(.3,1,wt,wt+36,ink);at('f',.45,wt+18,30);box(.3,1,bot-36,bot,ink);rect(c,X(.46)-16,Y(bot-18)-16,32,32,3,wh);at('t',.46,bot-18,30);
    c.lineWidth=4;c.strokeStyle=ink;c.beginPath();c.roundRect(Math.min(X(.14),X(1)),Math.min(Y(wt+38),Y(bot-38)),Math.abs(X(1)-X(.14)),bot-wt-76,14);c.stroke();at('u',.6,(wt+bot)/2-10,24);at('s',.76,bot-56,26);
    c.fillStyle=ink;c.beginPath();for(const [x,y] of [[-1,bot-68],[-.32,bot-18],[-.32,bot],[-1,bot]])c.lineTo(X(x),Y(y));c.fill();
   }else{
    // 一般廁所在 x>0；駕駛車相反，且沒有垃圾桶（桌板圖）
    const w=cab?-1:1;box(w*.3,w,wt,wt+40,ink);at('f',w*.46,wt+20,32);box(w*.3,w,wt+40,bot);at('w',w*.65,wt+64,25);at('s',w*.65,bot-19,28);
    box(-w*.3,-w,wt,wt+52,cab?null:ink);if(!cab){rect(c,X(-w*.65)-17,Y(wt+18)-17,34,34,3,wh);at('t',-w*.65,wt+18)}box(-w*.3,-w,wt+52,bot);at('m',-w*.65,wt+88,36);
   }
   {const y=flip?ct:cb,d=flip?-1:1,x=flip?-.52:v*.52,yy=flip?ct-46:cb+30;c.fillStyle=red;c.beginPath();c.arc(X(x),Y(y+d*8),8,0,7);c.fill();if(flip){T('現在位置',X(-.5),Y(ct-32),15,'center');T('You are here',X(-.5),Y(ct-32)+15,11,'center',500)}else{T('現在位置',X(x),yy,17,'center');T('You are here',X(x),yy+18,13,'center',500)}}
  });
  const outlet=(x,y,z,d)=>{B(x-.032,x+.032,y-.045,y+.045,Math.min(z,z+d*.004),Math.max(z,z+d*.004),coal);for(const t of [-.018,.018])B(x-.018,x+.018,y+t-.011,y+t+.011,Math.min(z,z+d*.006),Math.max(z,z+d*.006),black)};
  const pair=(x,y,z)=>{
   for(const t of [-1,1]){
    const X=x+t*.062;
    B(X-.038,X+.038,y-.036,y+.04,z-.05,z,black);rod([X,y,z-.066],[X,y,z-.012],.043,black);rod([X,y,z-.0675],[X,y,z-.066],.022,coal);
    B(X-.019,X+.019,y+.04,y+.056,z-.034,z-.006,coal);B(x+t*.006,x+t*.026,y-.012,y+.012,z-.056,z-.03,metal);
   }
   B(x-.009,x+.009,y-.014,y+.004,z-.058,z-.05,rgb(0xb3231d));
  };
  const spot=(e,x0,x1,p,q,back)=>{
   if(back){B(e*x0,e*x1,F+.0008,F+.002,p,q,rgb(0x57525c));B(e*x0,e*(x0+.009),F+.002,F+.0032,p,q,lit)}
   // 單座旁：圓角蓋板，靠走道那邊一條白線，線兩端不到邊
   else plane(art('單座地標'+e,120,300,c=>{rect(c,0,0,120,300,14,'#4b474f');c.fillStyle='#d6d3cf';c.fillRect(e>0?9:107,8,4,284)},true),x1-x0,q-p,e*(x0+x1)/2,F+.0022,(p+q)/2,0,-Math.PI/2);
   if(back)B(e*x0,e*x1,F+.002,F+.0032,p,p+.009,lit);
   const m=art('輪椅地標'+e,128,128,c=>{
    c.translate(64,64);c.rotate(e*Math.PI/2);c.translate(-64,-64);c.strokeStyle='#cfccc8';c.fillStyle='#cfccc8';c.lineCap=c.lineJoin='round';c.lineWidth=9;
    c.beginPath();c.arc(56,17,9,0,7);c.fill();
    c.beginPath();c.moveTo(57,34);c.lineTo(60,68);c.lineTo(88,68);c.lineTo(100,102);c.lineTo(111,98);c.stroke();c.beginPath();c.moveTo(59,49);c.lineTo(82,49);c.stroke();
    c.beginPath();c.arc(60,83,30,-2.0,1.0,true);c.stroke();
   },true);
   plane(m,back?.1:.085,back?.1:.085,e*(back?x0+.1:x0+(x1-x0)*.38),F+.0035,back?q-(q-p)*.42:(p+q)/2,0,-Math.PI/2);
  };
  const frontWall=z=>{
   // 右邊（x<0）：廣告框、求助面板、圓鎖；左邊（x>0）只有 3 車看得到，7 車被哺集乳室擋住
   B(-.715,-.645,F+1.79,F+1.87,z-.075,z-.053,white);
   const box=(x,y,red)=>{B(x-.042,x+.042,y-.062,y+.062,z-.085,z-.053,white);B(x-(red?.0425:.031),x+(red?.0425:.031),y+.018,y+.046,z-.0865,z-.085,red?rgb(0x9c1a24):black);B(x-.008,x+.012,y-.034,y-.014,z-.087,z-.085,trim)};
   const eye=(x,y)=>{B(x-.015,x+.015,y-.034,y+.034,z-.057,z-.053,metal);B(x-.007,x+.007,y-.007,y+.007,z-.058,z-.057,black)};
   lock(-.75,F+(a.family?.94:1.02),z-.054);
   if(a.family){box(-1.21,F+1.51);eye(-1.31,F+1.4);pair(-.99,F+.52,z-.054);pair(-.99,F+.17,z-.054);outlet(-1.15,F+.15,z-.054,-1)}
   else{eye(-1.31,F+1.52);outlet(-1.13,F+.15,z-.054,-1);box(1.13,F+1.5,true);tag(-1,sos,.135,.301,1.13,F+1.17,z-.055);pair(.92,F+.58,z-.054);pair(.92,F+.21,z-.054);outlet(1.2,F+.17,z-.054,-1)}
  };
  for(const s of [-1,1]){
   const z=s>0?front:rear,dbl=a.access&&s>0,w=dbl?.594:.4,wall=a.dark?rgb(0x49423d):white;
   for(const e of [-1,1]){
    // 門袋留空，玻璃拉門沿中心槽收進去。
    for(const t of [-1,1])B(e*w,e*H,F,F+1.93,z+t*.026,z+t*.053,t===s?white:wall);
    for(const t of [-1,1])B(e*w,e*(w+.023),F,F+1.93,z+t*.023,z+t*.026,metal);
    block(e*w,e*H,z-.055,z+.055);
   }
   B(-H,H,F+1.93,F+2.1,Math.min(z,z-s*.054),Math.max(z,z-s*.054),black);B(-H,H,F+1.93,F+2.1,Math.min(z,z+s*.054),Math.max(z,z+s*.054),white);B(-H,H,F+2.1,C,z-.05,z+.05,rgb(0xfff6e8)); // 1231_02、玉里：黑色只到顯示器上面約 5 cm，再上去是白色端面
   gate(z,w,dbl,false);
   tag(-s,display,1.09,.127,s*.09,F+2.016,z-s*.056);tag(-s,led,1.041,.116,s*.1027,F+2.016,z-s*.0572);
   tag(-s,header,.19,.133,s*.745,F+2.016,z-s*.057);
   tag(-s,wcPic,.128,.093,-s*.60,F+2.016,z-s*.057);
   B(-s*.70,-s*.79,F+1.97,F+2.062,z-s*.054,z-s*.0565,rgb(0x1a1210)); // 使用中燈，沒亮
   const fr=s>0&&a.access,x=fr?-1.21:-s*(w+.215); // 032：面板中心離門中心約 .61 m
   {
    const id=art('車號',324,105,()=>{});
    tag(-s,id,.26,.083,-s*1.03,F+2.018,z-s*.057);
   }
   if(!a.dark){
    const grain=art('端牆',512,1024,c=>{c.fillStyle='#cdc7be';c.fillRect(0,0,512,1024);let h=11;const q=()=>(h=(h*1103515245+12345)%2147483648)/2147483648;
     for(let i=0;i<1000;i++){const v=q(),x=q()*512,y=q()*1024,l=60+q()*420;c.fillStyle=v>.45?'rgba(250,246,240,'+(.04+q()*.09)+')':'rgba(128,112,98,'+(.03+q()*.09)+')';for(const d of [0,-1024])c.fillRect(x,y+d,.7+q()*1.6,l)}});
    grain.map.wrapS=THREE.RepeatWrapping;grain.map.repeat.x=2;
    for(const e of [-1,1]){const x0=w+.024,W=H-x0;tag(-s,grain,W,1.93,e*(x0+W/2),F+.965,z-s*.0535)}
   }
   {
    const rs=a.rackSide||a.rack,re=(a.rack===1?1:-1)===s,left=re&&rs===s,X=fr?-.885:left?-s*(w+.56):s*(w+.40),y=F+(fr?a.family?1.41:1.46:1.365),fc=a.dark?rgb(0x39322e):white;
    for(const d of [-1,1]){B(X+d*.265,X+d*.241,y-.185,y+.185,z-s*.053,z-s*.064,fc);B(X-.265,X+.265,y+d*.185,y+d*.161,z-s*.053,z-s*.064,fc)}
    pic(-s,(n+(s>0))%4,.482,.322,X,y,z-s*.0622);
   }
   tag(-s,sos,.135,.301,x,F+(fr?a.family?1.13:1.49:1.4),z-s*.055);
   {const rs=a.rackSide||a.rack,left=(a.rack===1?1:-1)===s&&rs===s;pic(-s,'s',.115,.1587,fr?-.95:left?s*(w+.099):x+s*.128,F+(fr?1.12:left?1.25:1.33),z-s*.0545)}
   if(fr)frontWall(z);else{
   B(x+s*.072,x+s*.102,F+1.68,F+1.748,z-s*.053,z-s*.057,metal);B(x+s*.080,x+s*.094,F+1.712,F+1.726,z-s*.057,z-s*.058,black);
   B(x-.045,x+.045,F+1.63,F+1.815,z-s*.053,z-s*.096,a.dark?coal:white);
   for(let j=0;j<6;j++)B(x-.022,x+.022,F+1.663+j*.011,F+1.667+j*.011,z-s*.096,z-s*.097,metal);
   }
   if(a.business&&s>0){
    // 騰雲座艙玄關側的黑色標記，依 225333 與 KASHIWA 3-12。
    const mark=art('騰雲',300,166,c=>{
     c.fillStyle='#1b1a1e';
     c.beginPath();for(const [x,y] of [[94,12],[203,12],[191,51],[240,51],[228,93],[123,93],[133,51],[81,51]])c.lineTo(x,y);
     c.closePath();c.fill();rect(c,158,62,17,17,9,'#6a6764');
     txt(c,'騰雲座艙',150,129,56,'#19191d',283,900);
    },true);
    tag(1,mark,.29,.16,.67,F+1.735,z+.057);
   }
   tag(-s,art('兒童票',40,130,c=>{const w='#e9e4e6';rect(c,0,0,40,130,3,'#5d4c58');['兒','童','票'].forEach((t,i)=>txt(c,t,20,15+i*22,19,w,34,600));c.fillStyle=w;c.fillRect(8,78,24,2.5);txt(c,'Child',20,94,12.5,w,34,500);txt(c,'Ticket',20,110,12.5,w,34,500)}),.019,.062,-s*(w+.0125),F+1.15,z-s*.0542);
   if(!fr)lock(x,F+1,z-s*.0545,-s,a.dark?'#454345':'');
   {
    // sisiwander 6 車玄關、224045：對講機面板中心約 1.47 m，鑰匙開關在上、開門鈕在下偏門側
    const srv=a.service&&s<0,X=srv?-.6:-s*(w+.215),k=X+(srv?1:s)*.07,d=z+s*.053;
    if(!(cab&&s>0)){
     if(!(a.family&&s<0)){tag(s,sos,.135,.301,X,F+1.47,z+s*.0555);B(k-.015,k+.015,F+1.765,F+1.83,Math.min(d,d+s*.004),Math.max(d,d+s*.004),metal);B(k-.007,k+.007,F+1.79,F+1.806,Math.min(d,d+s*.006),Math.max(d,d+s*.006),black)}
     lock(k,F+1.03,z+s*.0545,s);
     if(a.wc===s)tag(s,carSign(),.275,.364,s*(w+(dbl?.33:.27)),F+1.465,z+s*.0555);
    }
   }
   if(cab&&s>0){
    B(-H,H,F,C,hi,hi+.038,silver);B(-.421,.421,F,F+2,hi-.025,hi,metal);
    B(-.4,.4,F+.017,F+1.99,hi-.041,hi-.025,white);
    rod([-.355,F+.92,hi-.058],[-.235,F+.92,hi-.058],.014,metal);
    const eye=art('貓眼',100,100,c=>{
     for(const [r,col] of [[50,'#dfdfdf'],[46,'#737474'],[41,'#121011'],[25,'#202328'],[17,'#0a0a0b']])rect(c,50-r,50-r,2*r,2*r,r,col);
     rect(c,32,22,11,11,5,'#e7e7e2');
    },true);
    tag(-1,eye,.032,.032,0,F+1.445,hi-.045);
    const m=art('駕駛室',410,100,c=>{
     rect(c,0,0,410,100,5,'#d6d4cf');txt(c,'駕駛重地閒人勿進',205,37,31,'#201f20',307,700);
     txt(c,'Staff Only - Driver Cab',205,75,22,'#201f20',292);
    });
    tag(-1,m,.154,.038,0,F+1.514,hi-.043);
    continue;
   }
   const end=s>0?hi:lo,c=end-s*.025;
   for(const e of [-1,1]){
    B(e*.443,e*H,F,C,c-s*.024,c,white);block(e*.443,e*H,c,end);
    for(let i=0;i<9;i++){
     const Z=end+s*(.05+i*.028);
     B(e*.465,e*(i%2?.54:.502),F,F+1.95,Z,Z+s*.028,rgb(i%2?0x5d7376:0x8ba3a5));
    }
   }
   B(-.45,.45,F+1.93,C,c,end,silver);
   B(-.45,.45,F-.04,F,end,end+s*.30,metal);B(-.43,.43,F,F+.004,end+s*.08,end+s*.30,rgb(0x1d1c1e));B(-.45,.45,F,F+.002,end+s*.045,end+s*.05,rgb(0x6a6864));
   B(-.465,.465,F+1.95,F+1.976,end,end+s*.30,trim);
   gate(end,.421,false,true);
  }
  // 旅客用廁所只建外部。一般車兩間，車端小窗位置對應 e3000n。
  const wz=a.wc>0?hi:lo,ws=a.wc,entry=wz-ws*2.34;
  const fire=()=>art('滅火器標示',160,80,c=>{rect(c,0,0,160,80,4,'#e4e3cf');rect(c,0,0,80,80,4,'#c5202b');ICON(c,'#c5202b','#fff','sans-serif')('f',8,8,64);c.strokeStyle='#29262b';c.lineWidth=6;c.lineCap='butt';c.beginPath();c.moveTo(120,14);c.lineTo(120,62);c.moveTo(101,44);c.lineTo(120,64);c.lineTo(139,44);c.stroke()});
  function room(e,x,z,Z,family=false,kind=''){
   const mid=(z+Z)/2-(family?.2:0)+(kind==='m'||kind==='w'?ws*.25:0),X=e*(x-.008),u=Math.min(.39,Math.abs(z-Z)*.41);
   B(e*x,e*H,F,C,z,Z,white);block(e*x,e*H,z,Z);
   B(X,e*x,F+.012,F+1.96,mid-u,mid+u,metal);
   B(X-e*.012,X,F+.022,F+1.95,mid-u+.012,mid+u-.012,rgb(family?0x696e72:kind==='w'?0x5f6167:kind==='m'?0x57555c:0xd3d0cb));
   if(family){
    // sisiwander 7 車：門板下緣銀色踢板、內嵌把手；門右邊由上而下是警示燈、鑰匙開關、兩格燈號、綠開紅關
    B(X-e*.0135,X,F+.022,F+.19,mid-u+.03,mid+u-.075,silver);B(X-e*.0135,X,F+.022,F+1.95,mid+u-.07,mid+u-.012,silver);
    B(X-e*.0145,X,F+.92,F+1.08,mid+u-.054,mid+u-.03,metal);
    const face=(m,w,h,y,z,d)=>plane(m,w,h,X-e*d,y,z,-e*Math.PI/2),E=mid+u;
    face(art('哺集乳室牌',560,420,c=>{
     rect(c,0,0,560,420,10,'#7b7578');const V='#ece8e0';rect(c,113,16,50,50,25,V);c.fillStyle=V;c.beginPath();c.moveTo(104,76);c.lineTo(172,76);c.quadraticCurveTo(200,96,202,142);c.quadraticCurveTo(194,166,146,178);c.lineTo(143,160);c.lineTo(136,160);c.lineTo(130,178);c.quadraticCurveTo(84,166,74,142);c.quadraticCurveTo(76,96,104,76);c.fill();
     c.fillStyle='#7b7578';c.beginPath();c.arc(169,126,18,0,7);c.fill();c.beginPath();for(const [x,y] of [[128,106],[136,108],[152,146],[146,158],[128,150],[100,138],[124,132]])c.lineTo(x,y);c.fill();
     txt(c,'哺(集)乳室',375,88,41,V,220,700);txt(c,'Breastfeeding Room',375,138,22,V,212,600);c.fillStyle=V;c.fillRect(18,197,524,3);
     const K='#2b282b',l=(t,x,y,z,w)=>{c.font='600 '+z+'px "Noto Sans CJK TC","Noto Sans TC","Microsoft JhengHei",sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillStyle=K;c.fillText(t,x,y,w)};
     l('1.',26,232,24,20);l('本室僅供哺(集)乳的人使用，其他旅客請勿佔用',50,232,24,488);l('2.',26,268,24,20);l('請有哺(集)乳需求的旅客速洽乘務人員',50,268,24,400);
     l('1.',28,304,19,18);l('This room is only for breastfeeding, other passengers',48,304,19,488);l('should not occupy.',48,328,19,170);l('2.',28,358,19,18);l('Passengers in need of breastfeeding please contact the',48,358,19,488);l('service crew.',48,382,19,120);
    }),.14,.105,F+1.56,mid-.05,.0145);
    for(const y of [1.71,1.55]){const y0=F+y;B(X-e*.007,X+e*.004,y0-.069,y0+.069,E+.185,E+.307,black)}
    B(X-e*.075,X+e*.008,F+1.945,F+2.055,E+.105,E+.235,white);B(X-e*.078,X+e*.008,F+2.03,F+2.075,E+.115,E+.225,rgb(0x8d1622));B(X-e*.003,X+e*.008,F+1.925,F+2.09,E+.09,E+.25,rgb(0xb9b6af));for(let i=0;i<5;i++)B(X-e*.0765,X-e*.075,F+1.968+i*.009,F+1.972+i*.009,E+.152+Math.abs(i-2)*.004,E+.188-Math.abs(i-2)*.004,black);
    B(X-e*.004,X+e*.008,F+1.79,F+1.855,E+.235,E+.265,metal);
    face(knob('#17704f',''),.088,.088,F+.98,E+.08,-.0035);face(knob('#c01f2d','1'),.088,.088,F+.885,E+.08,-.0035);
    return;
   }
   if(kind){
    const face=(m,w,h,y,z,d)=>plane(m,w,h,X-e*d,y,z,-e*Math.PI/2),L=kind==='c'?e:-ws,E=mid+L*u,K='#6c6370',w0='#ebe6e4',
     bx=(p,q,y,Y,d,D,col)=>B(X-e*D,X-e*d,F+y,F+Y,Math.min(p,q),Math.max(p,q),col);
    // 圖示直接用桌板那套，不畫外框
    const sign=(k,w)=>art('門牌'+k,w,60,c=>{rect(c,0,0,w,60,5,K);ICON(c,w0,K,'sans-serif','umwcbh')(k,k==='w'?6:9,9,42)});
    const lamp=(z,y)=>{bx(z-.05,z+.05,y-.06,y+.06,-.002,.006,black)};
    if(kind==='m'){
     // P1390012、P1390014、P1390009：長條霧玻璃、男廁圖示、拉、空 VACANCY、直把手
     bx(E-L*.16,E-L*.33,1.18,1.76,.012,.0165,silver);bx(E-L*.168,E-L*.322,1.188,1.752,.0165,.0172,rgb(0xd9dcd3));
     face(sign('m',60),.07,.07,F+1.39,E-L*.066,.0135);
     face(art('拉',60,78,c=>{rect(c,0,0,60,78,6,K);txt(c,'拉',30,30,36,w0,46,700);txt(c,'Pull',30,62,15,w0,44,600)}),.046,.06,F+1.125,E-L*.066,.0135);
     face(art('空門鎖',110,146,c=>{rect(c,0,0,110,146,9,'#3b3a3d');rect(c,2,2,106,142,8,'#a7a49e');rect(c,10,36,46,26,3,'#1d62b8');txt(c,'空',33,43,14,'#fff',30,700);txt(c,'VACANCY',33,55,8.5,'#fff',42,700);rect(c,48,86,46,46,23,'#77746f');rect(c,53,91,36,36,18,'#c9c6c0');rect(c,61,99,20,20,10,'#55524f');rect(c,68,105,6,8,1,'#1b1a1c')}),.107,.142,F+.975,E-L*.085,.0137);
     rod([X-e*.055,F+.5,E-L*.085],[X-e*.055,F+.83,E-L*.085],.013,metal);for(const y of [.5,.83])rod([X-e*.055,F+y,E-L*.085],[X-e*.01,F+y,E-L*.085],.013,metal);
     lamp(E+L*.19,1.53);
     // P1390005、onsenshouyou：面向玄關的白櫃，下扇有銀色投入口。駕駛車沒有垃圾桶（桌板圖）
     const zf=ws>0?Math.min(z,Z):Math.max(z,Z),ln=(p,q,y,Y,o=.0012)=>B(e*p,e*q,F+y,F+Y,Math.min(zf,zf-ws*o),Math.max(zf,zf-ws*o),rgb(0x6d6963));
     for(const [y,Y] of [[.1,.86],[.88,1.93]]){ln(x+.04,x+.043,y,Y);ln(x+.62,x+.623,y,Y);ln(x+.04,x+.623,y,y+.003);ln(x+.04,x+.623,Y-.003,Y)}
     B(e*(x+.012),e*H,F,F+.085,Math.min(zf,zf-ws*.003),Math.max(zf,zf-ws*.003),metal);
     // KASHIWA 4-11-2、4-10-4：走道側白色雙門櫃和黑色把扣，垃圾桶下扇右側也有把扣
     {const p=zf+ws*.07,q=zf+ws*.69,m=(p+q)/2,li=(p,q,y,Y)=>bx(p,q,y,Y,-.008,-.0068,rgb(0x5c5a5a));
      for(const t of [p,m,q])li(t-.0015,t+.0015,.1,1.93);li(p,q,.1,.103);li(p,q,1.927,1.93);
      for(const d of [-1,1]){bx(m+d*.075-.024,m+d*.075+.024,.97,1.045,-.008,-.005,black);bx(m+d*.075-.013,m+d*.075+.013,1.0,1.038,-.005,-.0042,trim)}}
     if(!cab){const v=(x0,x1,y,Y,o,col)=>B(e*x0,e*x1,F+y,F+Y,Math.min(zf,zf-ws*o),Math.max(zf,zf-ws*o),col);v(x+.325,x+.385,.425,.505,.003,black);v(x+.339,x+.371,.455,.498,.0038,trim)}
     if(!cab)tag(-ws,art('垃圾桶投入口',180,110,c=>{rect(c,0,0,180,110,6,'#8d897f');rect(c,2,2,176,106,5,'#a5a196');c.strokeStyle='#4f4c47';c.lineWidth=1.5;c.strokeRect(13,13,154,86);rect(c,14,14,152,84,1,'#98948a');rect(c,80,40,24,24,1,'#2b292c');ICON(c,'#efece6','#2b292c','sans-serif','t')('t',82,42,20)}),.36,.22,e*(x+.24),F+.69,zf-ws*.0025);
    }else if(kind==='w'){
     // P1390069、navi：灰色滑門，上方白色門箱有警示燈、使用中燈，靠玄關側不鏽鋼門框
     bx(E+L*.1,mid-L*(u+.02),1.955,2.2,-.004,.075,white);
     face(sign('w',112),.112,.06,F+1.4,E-L*.17,.0135);
     bx(E,E+L*.05,0,1.955,-.004,.014,metal);bx(E-L*.028,E-L*.05,.86,1.0,.012,.0135,silver);bx(E-L*.032,E-L*.046,.868,.992,.0135,.0142,rgb(0x4d4b4e));
     bx(E+L*.014,E+L*.036,1.08,1.13,.014,.017,rgb(0x3e8a5c));
     bx(E+L*.05,E-L*.02,2.03,2.135,.075,.12,white);bx(E+L*.045,E-L*.015,2.095,2.13,.12,.123,rgb(0x8d1622));
     bx(E-L*.06,E-L*.16,2.02,2.15,.075,.08,black);bx(E-L*.2,E-L*.3,2.02,2.15,.075,.08,black);
     // 滅火器：玄關轉角到門之間，紅標＋箭頭，下面一扇齊平小門
     const zf=ws>0?Math.min(z,Z):Math.max(z,Z),p=zf+ws*.07,q=zf+ws*.44,ln=(p,q,y,Y)=>bx(p,q,y,Y,-.008,-.0068,rgb(0x5c5a5a)),X0=.0068;
     for(const [y,Y] of [[.76,1.32],[.09,.5]]){ln(p,p+ws*.003,y,Y);ln(q-ws*.003,q,y,Y);ln(p,q,y,y+.003);ln(p,q,Y-.003,Y)}
     face(fire(),.112,.056,F+1.41,(p+q)/2,-.0072);
    }else{
     // P1390067：車長室／服務員室。灰白門、銀框霧玻璃、圓鎖、把手、門牌
     bx(E-L*.23,E-L*.42,1.3,1.8,.012,.02,silver);bx(E-L*.262,E-L*.388,1.335,1.765,.02,.0206,rgb(0xd8d6c6));
     face(art('車長室牌',300,76,c=>{rect(c,0,0,300,76,6,'#d9d7d3');txt(c,'車長室／服務員室',150,28,30,'#2b292d',268,700);txt(c,'Conductor Room / Service Room',150,57,17,'#2b292d',268,600)}),.16,.0405,F+1.19,E-L*.33,.0135);
     face(art('車長室鎖',60,60,c=>{rect(c,0,0,60,60,30,'#8b8882');rect(c,2,2,56,56,28,'#b9b6af');rect(c,20,9,20,8,4,'#2f7d56');rect(c,25,26,10,10,2,'#262427')},true),.052,.052,F+1.32,E-L*.052,.0145);
     rod([X-e*.012,F+.9,E-L*.055],[X-e*.05,F+.9,E-L*.055],.013,metal);rod([X-e*.05,F+.9,E-L*.055],[X-e*.05,F+1.02,E-L*.04],.012,metal);
    }
    return;
   }
   const q=mid+u-.074;
   rod([X-e*.041,F+.91,q],[X-e*.041,F+1.18,q],.014,metal);
   for(const y of [F+.91,F+1.18])rod([X-e*.041,y,q],[X-e*.012,y,q],.014,metal);
  }
  {
   const gr=art('玄關格柵',128,128,c=>{rect(c,0,0,128,128,2,'#d2cec7');c.fillStyle='#4b4946';for(let i=0;i<11;i++)for(let j=0;j<11;j++)c.fillRect(8+i*10.4,8+j*10.4,6.2,6.2)}),vx=a.access?-.8:0;
   const up=(m,w,h,x,z)=>plane(m,w,h,x,C-.002,z,0,Math.PI/2);
   if(!a.access)for(const d of [-1,1])up(gr,.27,.27,d*.2,entry+ws*.95);
   for(const z of [entry+ws*(a.access?1.2:1.55),(front+Math.min(hi,front+1.1))/2])cy(vx*(z>entry-.1&&ws>0||z<entry+.1&&ws<0?1:0),z,.05,C-.006,C-.0005,rgb(0xffffff),14);
  }
  if(!a.access)for(const e of [-1,1]){
   // 06555：駕駛車一般廁所在 x<0 側，其餘在 x>0 側，男用在對側。
   room(e,.476,entry,wz-ws*.12,false,e===(cab?-1:1)?'w':'m');
  }
  else{
   // 3、7 車。大窗是旁通走道，另一側小窗在弧形盥洗室內。4-13-1、4-17-2。
   const r=.68,z=hi-3.16,t=hi-.93,x=-.31;
   const path=[[H,z]];
   for(let i=0;i<=12;i++){
    const angle=i*Math.PI/24;path.push([x+r-r*Math.sin(angle),z+r-r*Math.cos(angle)]);
   }
   path.push([x,t],[H,t]);
   for(let i=1;i<path.length;i++){
    const [x1,z1]=path[i-1],[x2,z2]=path[i];
    for(const [y,Y,col] of [[F,F+.06,trim],[F+.06,3.08,i>6?rgb(0x737a80):white],[3.08,C,white]]){
     b.q([[x1,y,z1],[x2,y,z2],[x2,Y,z2],[x1,Y,z1]],col);
    }
    block(x1,x2,z1,z2);
   }
   block(x,H,z+r,t);block(x+r,H,z,z+r);
   {
    // 弧形門：深灰門板接到直牆 .42 m，門柱在弧面中間
    B(x-.004,x,F+.06,3.08,z+r,z+r+.42,rgb(0x737a80));B(x-.007,x,F,3.08,z+r+.42,z+r+.45,metal);
    const an=5.5*Math.PI/24,nx=-Math.sin(an),nz=-Math.cos(an),px=x+r+r*nx,pz=z+r+r*nz,ry=Math.atan2(nx,nz),
     on=(m,w,h,y,o)=>plane(m,w,h,px+nx*o,F+y,pz+nz*o,ry);
    on(art('廁所門柱',100,560,c=>{
     rect(c,0,0,100,560,4,'#dedad4');rect(c,18,6,64,46,4,'#efece6');rect(c,18,6,64,24,4,'#9c1a24');rect(c,46,64,8,12,2,'#242327');
     rect(c,22,120,56,92,3,'#242327');rect(c,22,222,56,92,3,'#242327');c.strokeStyle='#6d6963';c.lineWidth=2;c.strokeRect(36,326,28,22);
    }),.1,.98,1.36,.004);
    on(knob('#17704f',''),.088,.088,.98,.0075);on(knob('#c01f2d','1'),.088,.088,.885,.0075);
    const l=(p,q,y,Y)=>B(p,q,F+y,F+Y,z-.0015,z,rgb(0x5c5a5a)),box=(p,q,y,Y)=>{l(p,p+.003,y,Y);l(q-.003,q,y,Y);l(p,q,y,y+.003);l(p,q,Y-.003,Y)};
    box(.5,1.16,.1,1.93);box(.53,.83,.1,.88);
    const clip=art('櫃門把扣',78,82,c=>{rect(c,0,0,78,82,6,'#55555a');rect(c,2,2,74,78,5,'#77777b');rect(c,9,10,60,62,3,'#2c2b2e');rect(c,11,12,38,58,2,'#4a494d');rect(c,30,55,6,6,3,'#1c1b1e');rect(c,50,60,17,8,1,'#b9b6b0')});
    tag(-1,fire(),.112,.056,.74,F+1.41,z-.002);tag(-1,clip,.075,.08,.93,F+.97,z-.003);tag(-1,clip,.06,.066,.72,F+.42,z-.003);
    tag(-1,fire(),.09,.045,.73,F+.68,z-.002);B(.575,.605,F+.52,F+.8,z-.003,z,black);
    // 旁通走道：兩段扶手，前段上方一塊素框
    const [hz]=sides[1].hall,rail=(p,q)=>{const X=-H+.065,y=F+.73;rod([X,y,p],[X,y,q],.017,metal);for(const v of [p,q])rod([X,y,v],[-H,y,v],.015,metal)};
    rail(hz-.5,hz+.55);rail(hz-1.42,hz-.58);
    panel(-1,art('走道素框',256,220,c=>{c.strokeStyle='#b4afa7';c.lineWidth=3;c.strokeRect(4,4,248,212)},true),.84,.7,H-.003,F+1.2,hz-1.0);
   }
   const e0=a.family?-1:1,Zf=front-.058,p0=rows[0].z+.42;
   spot(e0,.56,1.25,Math.max(p0+.02,Zf-1.05),Zf,true);
   // 窗下置物板：4-17-2 兩側都有，7 車第二扇窗改扶手
   const near=e=>sides[e>0?0:1].windows.filter(([z])=>z<front-.2&&z>rows[0].z-.3);
   for(const e of [1,-1])near(e).forEach(([z,w],i)=>{
    if(a.family&&(e>0&&z>front-2.1||e<0&&i===1))return;
    B(e*(H-.15),e*(H-.05),1.973,1.993,z-w/2-.02,z+w/2+.02,white);B(e*(H-.146),e*(H-.05),1.966,1.973,z-w/2-.016,z+w/2+.016,rgb(0x8d8982));
   });
   for(const e of [1,-1])spot(e,.33,.57,p0,p0+.6,false);
   {
    // 廁所和連結處之間的白櫃，面向通道：上扇只有把扣，下扇是銀色投入口。投入口寬度比照一般車
    const X=.455,E=hi-.041,q=E-.05,p=q-.485,face=(m,w,h,y,z,d)=>plane(m,w,h,X-d,F+y,z,-Math.PI/2),
     li=(p,q,y,Y)=>B(X-.0012,X,F+y,F+Y,p,q,rgb(0x5c5a5a));
    B(X,H,F,C,t,E,white);block(X,H,t,E);B(X-.003,X,F,F+.085,t,E,metal);
    for(const [y,Y] of [[.1,.88],[.9,1.93]]){li(p,p+.003,y,Y);li(q-.003,q,y,Y);li(p,q,y,y+.003);li(p,q,Y-.003,Y)}
    face(art('垃圾桶投入口2',180,138,c=>{rect(c,0,0,180,138,6,'#8d897f');rect(c,2,2,176,134,5,'#a5a196');c.strokeStyle='#4f4c47';c.lineWidth=1.5;c.strokeRect(21,17,138,104);rect(c,22,18,136,102,1,'#98948a');rect(c,79,58,23,25,1,'#2b292c');ICON(c,'#efece6','#2b292c','sans-serif','t')('t',81,60.5,19)}),.36,.276,.69,(p+q)/2,.0025);
    const clip=art('櫃門把扣',78,82,c=>{rect(c,0,0,78,82,6,'#55555a');rect(c,2,2,74,78,5,'#77777b');rect(c,9,10,60,62,3,'#2c2b2e');rect(c,11,12,38,58,2,'#4a494d');rect(c,30,55,6,6,3,'#1c1b1e');rect(c,50,60,17,8,1,'#b9b6b0')});
    face(clip,.078,.082,.45,p+.115,.003);face(clip,.078,.082,1.4,p+.115,.003);
    // 對面旁通走道末端的斜面雙門白櫃（桌板平面圖的斜角，2021-12 影片 7 車），兩扇門把扣靠中間
    {const A=[-H,hi-1.19],Q=[-.45,hi-.32],dx=Q[0]-A[0],dz=Q[1]-A[1],D=Math.hypot(dx,dz),at=(u,o)=>[A[0]+dx*u+dz/D*o,A[1]+dz*u-dx/D*o],ry=Math.atan2(dz,-dx),
      fc=(m,w,h,y,u,o)=>{const [X,Z]=at(u,o);plane(m,w,h,X,F+y,Z,ry)};
     for(const [y,Y,o,col] of [[F,C,0,white],[F,F+.085,.003,metal]]){const [x1,z1]=at(0,o),[x2,z2]=at(1,o);b.q([[x1,y,z1],[x2,y,z2],[x2,Y,z2],[x1,Y,z1]],col)}
     B(-H,-.45,F,C,hi-.32,E,white);block(-H,-.45,hi-.32,E);for(let i=0;i<10;i++)block(-H,at((i+1)/10,0)[0],A[1]+dz*i/10,A[1]+dz*(i+1)/10);
     fc(art('斜櫃門',400,732,c=>{c.strokeStyle='#5c5a5a';c.lineWidth=2.4;c.strokeRect(2,2,396,728);c.beginPath();c.moveTo(200,2);c.lineTo(200,730);c.stroke()},true),1,1.83,1.015,.5,.0025);
     for(const d of [-1,1])fc(clip,.07,.085,1.0,.5+d*.085/D,.004)}
    // 廁所後牆下方檢修口
    const v=(p,q,y,Y)=>B(p,q,F+y,F+Y,t,t+.0012,rgb(0x8a8780));v(.03,.033,.1,.48);v(.327,.33,.1,.48);v(.03,.33,.477,.48);v(.03,.33,.1,.103);
   }
   if(!a.family){
    // 3 車輪椅格那側，前兩扇窗中間的小圖示
    const [w0,w1]=near(1),A=w1[0]+w1[1]/2,Q=w0[0]-w0[1]/2;
    panel(1,art('窗柱輪椅',128,128,c=>{
     c.strokeStyle='#4d4a4b';c.fillStyle='#4d4a4b';c.lineCap=c.lineJoin='round';c.lineWidth=9;c.beginPath();c.arc(56,17,9,0,7);c.fill();
     c.beginPath();c.moveTo(57,34);c.lineTo(60,68);c.lineTo(88,68);c.lineTo(100,102);c.lineTo(111,98);c.stroke();c.beginPath();c.moveTo(59,49);c.lineTo(82,49);c.stroke();
     c.beginPath();c.arc(60,83,30,-2.0,1.0,true);c.stroke();
    },true),.055,.055,H-.004,2.49,A+(Q-A)*.36);
   }
   if(a.family){
    // 7 車前端 x>0 是哺集乳室，靠座椅那面牆上只有求助面板（4-18-2），沒有固定帶
    const mid=front-2.04;
    room(1,.402,mid,front-.056,true);
    tag(-1,sos,.135,.301,1.13,F+1.3,mid-.009);
    // 臺鐵第7車配置、06563、040：1、2 號單座走道側各一塊
    const [z,w]=near(-1)[1],y=F+.739,r=.055,l=w/2+.01;
    const path=[[-H,z-l],[-1.275,z-l+.004],[-1.247,z-l+r],[-1.247,z+l-r],[-1.275,z+l-.004],[-H,z+l]];
    for(let i=1;i<path.length;i++)rod([path[i-1][0],y,path[i-1][1]],[path[i][0],y,path[i][1]],.017,metal);
    B(-H,-1.306,y+.008,y+.052,z-.022,z+.022,black);B(-1.306,-1.302,y+.02,y+.04,z-.01,z+.01,silver);
    // 下垂束帶，尾端黑扣帶黃標。用加減速和目前車位的軌道曲率算擺幅
    const belt=X8.mk();
    belt.B(-.004,.004,-.34,0,-.02,.02,black);belt.B(-.012,.012,-.4,-.33,-.025,.025,coal);belt.B(-.013,.008,-.395,-.345,-.04,-.025,rgb(0xd8b516));
    belts.push(put(g,belt.geo(),ink,-1.29,y+.02,z));
   }
  }
  // 大件行李架與橫向扶條。駕駛車靠駕駛室，普通中間車在另一端。
  const rack=a.rackSide||a.rack,rz=a.rack===1?front-.065:rear+.065,depth=a.business?.83:.64,drack=a.rack;
  const rackEnd=rz-drack*depth;
  // K_4-12-1、224848、032、1231_01：開口朝走道，圓角側板兩片，橫桿前後向，頂面不封。
  {
   const wr=a.dark?rgb(0x312d2c):white,xf=a.rackSide?.7:.58,xb=1.3,top=1.3,R=.15,TH=.026,zi=rz-drack*TH,zo=rackEnd+drack*TH;
   const arc=t=>[rack*(xf+R-R*Math.cos(t)),F+top-R+R*Math.sin(t)];
   // 客室側：整片。端牆側：只有白框，中間露出牆面
   B(rack*xf,rack*xb,F,F+top-R,rackEnd,zo,wr);B(rack*(xf+R),rack*xb,F+top-R,F+top,rackEnd,zo,wr);
   for(let i=0;i<20;i++){const x=xf+R*(i+.5)/20,y=Math.sqrt(R*R-(xf+R-x)**2);B(rack*(xf+R*i/20),rack*(xf+R*(i+1)/20),F+top-R,F+top-R+y,rackEnd,zo,wr)}
   B(rack*xf,rack*(xf+.034),F,F+top-R,rz,zi,wr);B(rack*(xf+R),rack*xb,F+top-.034,F+top,rz,zi,wr);
   for(const z of [rz-drack*.017,zo-drack*.013])for(let i=0;i<12;i++)rod([...arc(i*Math.PI/24),z],[...arc((i+1)*Math.PI/24),z],.0132,wr);
   for(const y of [.28,.51,.74,1.01])for(const z of [zi,zo])B(rack*(xf+.05),rack*xb,F+y-.024,F+y+.02,z,z+(z===zi?-drack:drack)*.016,wr);
   if(a.dark)B(rack*(xb-.012),rack*xb,F,F+top-.05,zi,zo,rgb(0x2b2c32));
   const bar=(x,y)=>rod([rack*x,F+y,zi],[rack*x,F+y,zo],.012,a.dark&&y<.6?rgb(0x4a443d):metal);
   bar(xf+R,top-.01);bar(xb-.05,top-.01);bar(xb-.05,1.02);bar(xb-.05,.75);
   for(let i=0;i<11;i++)bar(xf+.035+i*(xb-xf-.085)/10,.53);
   B(rack*(xf+.02),rack*xb,F+.002,F+.055,zi,zo,rgb(0x3b3530));B(rack*(xf+.012),rack*(xf+.02),F+.002,F+.06,zi,zo,metal);if(a.dark){B(rack*(xf+.012),rack*(xf+.03),F+.5,F+.545,zi,zo,metal)}
   block(rack*(xf-.005),rack*1.34,rz,rackEnd);
  }
  if(a.service){
   const q=sides[0].doors[1]+.622;
   room(1,.35,rear-.075,q,false,'c');
   rod([.291,F+.911,q+.064],[.291,F+.911,q+.631],.014,metal);
   for(const z of [q+.064,q+.631])rod([.291,F+.911,z],[.35,F+.911,z],.014,metal);
  }
  if(a.family){
   // 06555、4-11-4、224045，7 車靠車長室的玄關，右側大窗旁。
   const z=rear-.055,x=-.935,y=F+1.01;
   B(x-.25,x+.25,y-.245,y+.245,z-.157,z,rgb(0xce621a));block(x-.25,x+.25,z-.157,z);
   const heart=(c,x,y,k)=>{c.beginPath();c.moveTo(x,y+k);c.bezierCurveTo(x-k*1.5,y,x-k*.8,y-k*1.1,x,y-k*.35);c.bezierCurveTo(x+k*.8,y-k*1.1,x+k*1.5,y,x,y+k);c.fill()};
   const bolt=(c,x,y,k)=>{c.beginPath();for(const [u,v] of [[.15,-.6],[-.35,.1],[0,.1],[-.12,.65],[.38,-.08],[.04,-.08]])c.lineTo(x+u*k,y+v*k);c.closePath();c.fill()};
   const red=(c,x,y,k)=>{rect(c,x,y,k,k,k*.06,'#c5202b');txt(c,'AED',x+k/2,y+k*.2,k*.27,'#fff',k*.8,900);c.fillStyle='#fff';heart(c,x+k/2,y+k*.63,k*.27);c.fillStyle='#c5202b';bolt(c,x+k/2,y+k*.62,k*.3)};
   const aid=art('AED',600,588,c=>{
    rect(c,0,0,600,588,6,'#ee7a12');rect(c,28,28,544,532,8,'#efe9dc');
    rect(c,78,42,58,36,7,'#ee7a12');rect(c,102,58,10,20,1,'#efe9dc');
    txt(c,'自動體外心臟去顫器',330,58,31,'#3a3632',370,700);txt(c,'Automated External Defibrillator',330,88,17,'#6a655f',370,500);
    rect(c,142,112,352,262,26,'#26202a');rect(c,150,118,296,250,20,'#c2134a');rect(c,150,118,296,60,20,'#ad0f40');rect(c,214,124,96,20,9,'#3b1526');
    c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(222,318);c.bezierCurveTo(160,268,186,232,222,258);c.bezierCurveTo(252,232,280,262,236,308);c.stroke();txt(c,'AED',300,292,52,'#fff',120,800);
    rect(c,72,196,38,104,8,'#8f8d88');rect(c,80,204,22,88,8,'#c9c7c1');
    red(c,70,402,84);
    c.strokeStyle='#57524c';c.lineWidth=2.5;c.strokeRect(176,408,318,96);
    c.lineWidth=5;c.beginPath();c.arc(236,456,24,2.3,5.6);c.stroke();c.beginPath();c.arc(335,440,12,0,7);c.stroke();c.beginPath();c.moveTo(310,488);c.quadraticCurveTo(335,440,360,488);c.stroke();
    rect(c,416,428,54,52,10,'#26231f');txt(c,'AED',443,456,20,'#fff',46,800);
   });
   tag(-1,aid,.5,.49,x,y,z-.158);
   // 224045：上方是車內配置說明牌（內容同 7 車前端那張，圖轉 180 度是推定）、AED 標與箭頭
   tag(-1,carSign(true),.27,.33,-.865,F+1.5,z-.0055);
   const mk=art('AED標',200,100,c=>{red(c,4,8,84);c.strokeStyle='#2b2826';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(148,16);c.lineTo(148,80);c.moveTo(124,56);c.lineTo(148,80);c.lineTo(172,56);c.stroke()},true);
   tag(-1,mk,.17,.085,-1.11,F+1.37,z-.006);
   {
    // 224045：窗邊置物檯，接著端牆，外緣圓角
    const Q=sides[1].windows.concat(sides[1].hall?[sides[1].hall]:[]).filter(([v])=>v<rear).sort((u,v)=>v[0]-u[0])[0];
    if(Q){const p=Q[0]-Q[1]/2-.05,q=rear-.056;for(let i=0;i<10;i++){const u=(i+.5)/10,d=.2*Math.sqrt(1-(1-Math.min(1,u*2.2))**2)+.02;B(-H,-H+d,1.965,1.99,p+(q-p)*i/10,p+(q-p)*(i+1)/10,white)}}
   }
   outlet(-1.07,F+.13,z-.0045,-1);
   B(-.545,-.515,F+1.765,F+1.83,z-.008,z-.004,metal);B(-.537,-.523,F+1.79,F+1.806,z-.009,z-.008,black);
   cy(x,z-.065,.045,y+.245,y+.275,rgb(0x932025),12,.032);
   tag(-1,sos,.135,.301,-.6,F+1.47,z-.006);
  }
  if(seats.length!==a.seats)throw Error('EMU3000 車內座數 '+n);
  put(g,geo(b),ink);merge8(g);
  const u=g.userData={a,dir,seats,doors,gates,display,mats,blocks,belts,cam:[a.business?-.2:0,rows[dir>0?0:rows.length-1].z+dir*.57]};
  u.wk=(x,z)=>Math.abs(x)>1.105||(cab&&z>hi-.185)||((z>hi-.15||z<lo+.15)&&Math.abs(x)>.27)||
   blocks.some(([l,r,p,q])=>x>=l&&x<=r&&z>=p&&z<=q)||
   gates.some(d=>Math.abs(z-d.z)<.155&&(d.list.length===1?x>d.w*d.t*2-d.w-.151:Math.abs(x)>d.w*d.t-.15));
  return g;
 }
 // ---------- 車內顯示器 ----------
 // 依據（都是實車）：377 次高雄、438 次花蓮、5214 次鳳林、127 次台中和台南進站影片，騰雲座艙 2022-02 的照片，使用者 2026-12-31 第 8 車照片。
 // 384×48 點，中文 32 點、英文 16 點。一頁放得下就停 3 秒，放不下從右邊捲進來，每秒約 70 點（量 5214 次影片）。
 // 左邊白框 5 秒換一次中英文，往上翻。捲長句和車速那頁不顯示時鐘。
 // 停站：本站→This Stop→下一站→Next。開車後：下一站→Next→誤點、歡迎詞和各站時刻（一次）；之後下一站→Next→（100 km/h 以上）車速→下一站→Next→宣導。
 // 未確認：宣導句的英文後半、第 3 車有的影片顯示「多功能」有的是「對號座」（這裡照 2021-12 試乘影片用多功能，跟車外一致）。
 const LED={k:'',L:[],i:0,t:0,C:new Map},MONO='"Noto Sans Mono","DejaVu Sans Mono",Consolas,Menlo,monospace',CJK='"Noto Sans CJK TC","Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
 const cw=c=>c>'\u00ff'?32:16,lw=s=>{let n=0;for(const c of s)n+=cw(c);return n};
 // 每個字放進固定寬的格子，跟點陣字一樣等寬
 const cell=(o,ch,x,y,size,pitch,font,wt)=>{o.font=wt+' '+size+'px '+font;o.save();o.translate(x+pitch/2,y);o.scale(Math.min(1,pitch/(o.measureText(ch).width||1)),1);o.fillText(ch,0,0);o.restore()};
 const dots=(o,w)=>{const I=o.getImageData(0,0,w,48),D=I.data;for(let i=3;i<D.length;i+=4){const v=D[i]>105;D[i]=v?255:0;D[i-3]=246;D[i-2]=243;D[i-1]=255}o.putImageData(I,0,0)};
 const pen=(c,w)=>{c.width=w;c.height=48;const o=c.getContext('2d',{willReadFrequently:true});o.textAlign='center';o.textBaseline='alphabetic';o.fillStyle='#fff';return o};
 // 長句切成 1024 點一段，用到才畫
 function strip(s,j){const k=j+'|'+s;let c=LED.C.get(k);if(c)return c;c=document.createElement('canvas');const o=pen(c,1024);let x=-j*1024;
  for(const ch of s){const p=cw(ch);if(x>-32&&x<1024)p===32?cell(o,ch,x,35,31,32,CJK,400):cell(o,ch,x,36,29,16,MONO,500);x+=p}
  dots(o,1024);LED.C.set(k,c);if(LED.C.size>8)LED.C.delete(LED.C.keys().next().value);return c}
 function pages(q,st,first){
  const L=q.led||{},cur=st?L.c||q.cur||q.show:'',nx=st?L.c?L.n1:q.nx:q.led?q.nx||L.n1:q.show||q.nx,e=n=>n&&(en8L(n)||(n===L.c?L.cE:n===L.n1?L.n1E:n===q.nx?q.nxE:n===q.show?q.en:q.curE))||'';
  const two=(z,x,n)=>n?[{s:z+n,c:1},...(e(n)?[{s:x+e(n),c:1}]:[])]:[],N=two('下一站：','Next: ',nx);
  if(st)return[...two('本站：','This Stop: ',cur),...N];
  if(first)return[...N,{f:()=>q0?.wel?.()}];
  const v=()=>q0.v>=100?Math.round(q0.v/5)*5/* 給旅客看的車速以 5 為單位（使用者 2026-12-31） */+'km/h':'';
  return[...N,{f:()=>v()&&'目前車速 '+v(),m:1},{f:()=>v()&&'Train Speed '+v(),m:1},...N,{s:'※敬請將電子用品轉成靜音模式，使用手機請輕聲通話。'}];
 }
 let q0=null;
 function ledStep(q){
  q0=q;const L=q.led||{},ph=L.ph,st=!!q.at||ph===1||ph===4,now=q.tn??q.t??0,k=(st?'S':'R')+(L.c||q.cur||'')+(q.led?'':q.show);
  if(LED.k!==k){LED.k=k;LED.first=!st;LED.L=pages(q,st,LED.first);LED.i=0;LED.t=now}
  if(now<LED.t)LED.t=now;
  for(let n=0;n<14;n++){
   const p=LED.L[LED.i];
   if(!p){LED.first=false;LED.L=pages(q,st,false);LED.i=0;LED.t=now;if(!LED.L.length)return null;continue}
   if(p.f&&(p.m||p.s===undefined))p.s=p.f()||'';
   const R=p.c?327:380,w=lw(p.s),roll=!p.m&&w>R-88,d=!p.s?0:roll?1+(R-88+w)/70:3;
   if(now-LED.t<d)return{s:p.s,c:p.c,m:p.m,R,w,x:roll?Math.round((R-70*(now-LED.t-(p.c?1:0)))/2)*2:null};
   LED.i++;LED.t=now;
  }
  return null;
 }
 function ledDraw(u,q,clock){
  const p=ledStep(q),now=q.tn??q.t??0,b=now%10,roll=Math.max(0,Math.min(1,(b%5)/.8)),bx=Math.round((b<5?1:2)*48+(roll<1?roll*48-48:0)),k=p?[p.s,p.x,p.c?clock:'',bx].join('|'):'';
  if(k===u.key)return;u.key=k;
  const t=u.mats.get('led').map,o=t.image.getContext('2d');o.setTransform(1,0,0,1,0,0);o.fillStyle='#3c3b40';o.fillRect(0,0,384,48);
  if(p&&p.s){o.save();o.beginPath();o.rect(88,0,p.R-88,48);o.clip();let x=p.x??90,sx=1;
   if(p.m){sx=Math.min(1,292/p.w);x=88+(296-p.w*sx)/2}
   for(let j=0;j*1024<p.w;j++){const X=x+j*1024*sx;if(X<384&&X+1024*sx>88)o.drawImage(strip(p.s,j),X,0,1024*sx,48)}
   o.restore()}
  if(p&&p.c){const K='#'+clock;let c=LED.C.get(K);if(!c){c=document.createElement('canvas');const a=pen(c,64);[...clock].forEach((h,i)=>cell(a,h,i*10.6,18,19,10.6,CJK,350));dots(a,64);LED.C.set(K,c)}o.drawImage(c,330,0)}
  // 白框：對號座／RESERVED，騰雲座艙 商務艙／BUSINESS（花蓮、松山兩張照片），第 3、7 車 多功能／MULTI FUNCTION 兩行
  o.save();o.beginPath();o.rect(0,0,86,48);o.clip();o.fillStyle='#f4f1f8';o.fillRect(0,0,86,48);o.fillStyle='#5d5768';o.textAlign='center';o.textBaseline='alphabetic';
  const m7=u.a.n===7||u.a.n===3,Z=u.a.business?'商務艙':m7?'多功能':'對號座',X=u.a.business?'BUSINESS':'RESERVED';
  for(let n=0;n<4;n++){const y=n*48-bx;if(y>-48&&y<48)n%2?[...Z].forEach((h,i)=>cell(o,h,6+i*25,y+33,24,25,CJK,400)):m7?['MULTI','FUNCTION'].forEach((w,j)=>[...w].forEach((h,i)=>cell(o,h,2+i*10.3,y+20+j*22,18,10.3,MONO,300))):[...X].forEach((h,i)=>cell(o,h,2+i*10.3,y+31,18,10.3,MONO,300))}
  o.restore();t.needsUpdate=true;
 }
 X3.LED=LED;
 function update(g,q,z,dt,set){
  const u=g.userData,{a,dir,display}=u;
  for(const d of u.gates){
   // 感應門採阻尼回復。開啟距離、阻尼未量到實車值。
   const target=Math.abs(z-d.z)<1.03?1:0;
   for(let t=dt;t>0;t-=.016){
    const h=Math.min(.016,t);
    d.v+=h*(95*(target-d.t)-18*d.v);d.t=Math.max(0,Math.min(1,d.t+h*d.v));
   }
   for(const l of d.list)l.group.position.x=l.x+l.dx*d.t;
  }
  if(set&&u.set!==set){
   u.set=set;
   const t=u.mats.get('車號').map,c=t.image.getContext('2d');
   c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#17171b';c.fillRect(0,0,324,105);
   c.font='500 28px Arial';c.fillStyle='#9e9b99';c.fillText(['ED','EM','EP','EM','ET','EM','EP','EM','EM','EP','EM','ED'][a.n-1]+set+[1,1,1,2,1,3,2,4,5,3,6,2][a.n-1],9,59);
   c.strokeStyle=c.fillStyle='#9e9b99';c.lineWidth=4;c.beginPath();c.arc(242,49,29,0,7);
   c.moveTo(222,28);c.lineTo(262,70);c.stroke();c.fillRect(225,54,34,5);t.needsUpdate=true;
  }
  const tm=q.t||0,pad=i=>String(i).padStart(2,'0'),clock=pad(Math.floor(tm/3600)%24)+':'+pad(Math.floor(tm/60)%60);
  if(!u.frame){u.frame=1;const t=display.map,c=t.image.getContext('2d'),w=1112,h=116;
   c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#17171b';c.fillRect(0,0,w,h);c.fillStyle='#3c3b40';c.fillRect(12,5,1062,h-10);
   // 右邊窄條三個小孔，中間亮綠燈（照片 032）
   c.fillStyle='#4a4a4e';c.fillRect(1078,5,26,h-10);
   for(const[y,v]of[[30,'#1b1b1d'],[56,'#9bd35a'],[84,'#8b8b8b']]){c.fillStyle=v;c.beginPath();c.arc(1091,y,4,0,7);c.fill()}
   t.needsUpdate=true}
  ledDraw(u,q,clock);
 }
 function dispose(g){
  if(!g)return;
  g.removeFromParent();g.traverse(m=>m.geometry?.dispose());
  for(const m of g.userData.mats.values()){m.map?.dispose();m.dispose()}
  if(WK.g===g)WK.g=null;
 }
 Object.assign(X3,{plan,make,update,dispose});
}

// 同時間只保留玩家所在節的精細客室。另一節的簡化內裝由車外模型提供。
{
 const leave=()=>{
  const g=X3.active;if(!g)return;
  const sh=g.parent?.children.find(m=>m.name==='sh');
  if(sh)sh.visible=true;
  X3.active=null;X3.dispose(g);
 };
 X3.leave=leave;
 const enter=(c)=>{
  const {t3,flip}=c.userData;
  leave();
  const g=X3.active=X3.make(t3,flip?-1:1);
  c.children.find(m=>m.name==='sh').visible=false;
  c.add(g);WK.g=g;WK.x=WK.z=0;WK.t=performance.now();
  return g;
 };
 // 點選實際擊中的椅面。用同一條視線測牆和門，不能隔牆選位。
 const tap=W3.wcTap;
 W3.wcTap=(x,y)=>{
  const g=X3.active;
  if(!g)return tap(x,y);
  const u=g.userData;
  if(u.sit){u.sit=null;look=[0,0];return true}
  const ray=new THREE.Raycaster;
  ray.setFromCamera(new THREE.Vector2(2*x-1,1-2*y),cam);
  ray.far=3.4;
  const hit=ray.intersectObject(g,true).find(h=>!h.object.material.transparent);
  if(!hit)return false;
  const p=g.worldToLocal(hit.point);
  const chair=u.seats.find(s=>Math.abs(s.x-p.x)<s.w+.006&&Math.abs(p.z-s.z)<.361&&p.y>1.44&&p.y<2.38);
  if(!chair)return false;
  u.sit=chair;look=[Math.PI,0];
  return true;
 };
 const base=in8;
 in8=function(r,o){
  if(!/^emu3000/.test(r.key)||o.ext<5){leave();return base(r,o)}
  let ci=Math.min(o.ext-5,r.cars.length-1),c=r.cars[ci];
  if(X3.active?.parent!==c){
   base(r,{...o,ext:0});
   enter(c);
  }
  let g=X3.active,u=g.userData;
  const q=o.in8||{},id=o.self.l3?.set,dt=Math.min(.12,Math.max(0,(performance.now()-WK.t)*.001));
  const heading=()=>look[0]+(u.dir===1?0:Math.PI);
  if(u.sit&&(WK.sx||WK.sy)){u.sit=null;look=[0,0]}
  walk8(g,...u.cam,heading());
  const x=u.cam[0]+WK.x,z=u.cam[1]+WK.z;
  X3.update(g,q,z,dt,id);
  const end=z>u.a.hi+.17?1:z<u.a.lo-.17?-1:0;
  if(end){
   const next=ci-end*u.dir,car=r.cars[next];
   if(car){
    const old=u.dir;
    c=car;g=enter(c);u=g.userData;
    const side=-end*old*u.dir;
    WK.x=x*old*u.dir-u.cam[0];
    WK.z=(side>0?u.a.hi:u.a.lo)+side*.1-u.cam[1];
    X3.update(g,q,u.cam[1]+WK.z,1,id);
    window.R3Walk30(next,c.userData.t3);
   }
  }
  c.visible=true;c.updateMatrixWorld(true);
  if(u.belts.length){
   swing8(c,o,q.t||0,q.mu);
   u.belts.forEach((b,i)=>{const v=SW8.s[i].value;b.rotation.set(-v.x,0,Math.max(-.176,v.y))});
  }
  const s=u.sit;
  cam.position.set(s?s.x:u.cam[0]+WK.x,s?2.344:2.68,s?s.z+.053*u.dir:u.cam[1]+WK.z).applyMatrix4(c.matrixWorld);
  cam.rotation.set(look[1]-(s?.04:.125),heading(),0,'YXZ');
  cam.quaternion.premultiply(c.quaternion);
  cam.updateMatrixWorld();
 };
}

// TCMS 監視鍵取當下客室快照。用獨立離屏目標，避免覆寫擋風玻璃外的場景。
W3.capture30=(n,k,q,set)=>{
 const scene=new THREE.Scene,dir=(n<=8)===(k==='S')?1:-1,g=X3.make(n,dir),{a,doors}=g.userData;
 const w=512,h=276,t=new THREE.WebGLRenderTarget(w,h,{colorSpace:THREE.SRGBColorSpace});
 const prev=ren.getRenderTarget(),auto=ren.autoClear,cam=new THREE.PerspectiveCamera(75,w/h,.04,40);
 try{
  scene.background=new THREE.Color(0x374147);scene.add(g);
  cam.position.set(0,3.03,a.front-.18);cam.lookAt(0,1.76,(a.front+a.rear)/2);
  X3.update(g,q,cam.position.z,0,set);
  for(const {e,p} of doors){const d=q.sd*dir===e?q.open:0;p.position.z=(a.cab?-1:1)*.957*d*d*(3-2*d)}
  ren.autoClear=true;ren.setRenderTarget(t);ren.render(scene,cam);
  const b=new Uint8Array(4*w*h);ren.readRenderTargetPixels(t,0,0,w,h,b);
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d'),data=x.createImageData(w,h);
  for(let i=0;i<h;i++)data.data.set(b.subarray((h-i-1)*w*4,(h-i)*w*4),i*w*4);
  x.putImageData(data,0,0);
  return c;
 }finally{ren.setRenderTarget(prev);ren.autoClear=auto;t.dispose();X3.dispose(g)}
};
