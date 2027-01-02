// ===== EMU500 車內視角（2026-12-29）：照「優化」後的樣子（淺藍地板、紅藍布椅、深色弧形隔板、藍邊行李架、門上弧罩顯示器）。
// 看 EMU566（2023-10-28）、第 2／3 車和先頭車的照片（2025-02）、改造廠樣車（2018）的形狀和顏色，全部自己畫，沒有拿照片當貼圖。
// 門窗位置跟車外同一組數字；座位數採 KASHIWA 優化編組表，排法參照照片，間距、地板高度推定 =====
const IN5S=new Map;let IN5=null,mkIn5;
{const F=X5.floor,HW=1.33,CE=F+2.13,DW=X5.half,HD0=F+X5.height,scale=mob?.6:1,
 bas=(k,w,h,f,o={})=>T8M['i5'+k]??=(()=>{const t=ctex(Math.round(w*scale),Math.round(h*scale),(c)=>{c.scale(scale,scale);f(c,w,h)});t.anisotropy=mob?2:4;return new THREE.MeshBasicMaterial({map:t,...o})})(),
 rr=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},tt=(c,s,x,y,z,f,al='center',wt=700,mw)=>{c.fillStyle=f;c.font=`${wt} ${z}px ${LCF8}`;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y,mw)},
 rnd=s=>()=>(s=s*16807%2147483647)/2147483647,
 // 椅布：藍底黃圈和白色煙火、紅底白色坐著的小人
 cloth=red=>bas('c'+red,256,256,(c,w,h)=>{c.fillStyle=red?'#a31429':'#243576';c.fillRect(0,0,w,h);const R=rnd(red?7:11);for(let i=0;i<900;i++){c.fillStyle=`rgba(${red?'60,0,10':'5,8,40'},${.1+.1*R()})`;c.fillRect(R()*w,R()*h,2,2)}
  const P=[[34,40],[98,24],[166,44],[226,30],[62,104],[130,92],[196,110],[24,168],[92,160],[158,172],[228,164],[58,226],[126,232],[192,222]];P.forEach(([x,y],i)=>{c.save();c.translate(x,y);c.scale(1.06,1.06);if(red){c.rotate((i%3-1)*.25);c.scale(i%2?1:-1,1);c.strokeStyle=c.fillStyle='#e27a8c';c.lineWidth=5;c.lineCap=c.lineJoin='round';c.beginPath();c.arc(-3,-15,4,0,7);c.fill();c.beginPath();c.moveTo(-3,-8);c.lineTo(-1,4);c.lineTo(9,4);c.lineTo(11,15);c.stroke();c.lineWidth=2.4;c.beginPath();c.moveTo(-4,-7);c.lineTo(2,-1);c.lineTo(8,-2);c.moveTo(-6,0);c.lineTo(-6,7);c.lineTo(5,7);c.lineTo(7,15);c.stroke()}
   else if(i%2){c.strokeStyle='#d9b43a';c.lineWidth=4;c.lineCap='round';c.beginPath();c.arc(0,3,8,-.6,4.4);c.stroke();c.beginPath();c.arc(8,-6,13,2.6,4);c.stroke()}else{for(let a=0;a<12;a++){const q=a/12*6.283;c.strokeStyle=['#a4b795','#e9d78e','#769cc1','#b5d4e7'][a%4];c.lineWidth=2;c.beginPath();c.moveTo(Math.cos(q)*3,Math.sin(q)*3);c.quadraticCurveTo(Math.cos(q)*12,Math.sin(q)*12,Math.cos(q+.24)*18,Math.sin(q+.24)*18);c.stroke()}}c.restore()})},{vertexColors:true}),
 floorM=()=>{const m=bas('fl',384,384,(c,w,h)=>{c.fillStyle='#a2b5c3';c.fillRect(0,0,w,h);const R=rnd(5);for(let i=0;i<3600;i++){c.fillStyle=R()<.5?'rgba(255,255,255,.10)':'rgba(30,60,90,.10)';c.fillRect(R()*w,R()*h,1+R()*3,1+R()*2)}},{color:0xcbd9e1});m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;return m},
 // 70，門窗、腰帶及凹把。小字與兩端警告圖尚未讀清，留空。
 leaf=fl=>bas('leaf'+fl,520,1595,c=>{
  c.scale(520/240,1595/744);
  const m=c.createLinearGradient(0,0,240,0);
  for(const [p,v]of [[0,'#3a393a'],[.12,'#6c6d6d'],[.5,'#94928e'],[1,'#58595b']])m.addColorStop(p,v);
  c.fillStyle=m;c.fillRect(0,0,240,744);
  const R=rnd(3);
  for(let i=0;i<300;i++){c.fillStyle='rgba(255,255,245,.045)';c.fillRect(R()*240,0,R()*.5,744)}
  const v=c.createLinearGradient(0,0,0,744);
  for(const [p,f] of [[0,.53],[.08,.07],[.23,.38],[.56,.50],[.86,.18],[1,.52]])v.addColorStop(p,'rgba(14,12,9,'+f+')');
  c.fillStyle=v;c.fillRect(0,0,240,744);
  rr(c,0,0,10,744,0,'#17181a');rr(c,48,80,154,322,58,'#19191c');
  c.save();c.globalCompositeOperation='destination-out';rr(c,57,89,136,304,49,'#000');c.restore();
  rr(c,10,431,230,42,0,'#dba913');rr(c,19,386,12,72,5,'#3e3e3f');rr(c,22,389,5,53,3,'#161717');
  rr(c,14,237,30,40,1,'#fcf6ed');rr(c,28,244,4,16,2,'#353238');
  c.lineWidth=2.5;c.strokeStyle='#b52929';c.beginPath();c.arc(29,252,11,0,7);c.moveTo(21,244);c.lineTo(37,260);c.stroke();
 },{alphaTest:.5}),
 // 窗框：白色凹框、黑膠條、窗中間以下可看出去；k：0 固定、1 上緣可開、2 小圓窗。b＝窗簾拉下多少
 wfr=(k,b)=>bas('wf'+k+b,540,364,(c,w,h)=>{c.clearRect(0,0,w,h);if(k==2){rr(c,138,84,264,196,92,'#1c1d1f');c.globalCompositeOperation='destination-out';rr(c,158,104,224,156,74,'#000');return}rr(c,0,0,w,h,54,'#c9cac6');rr(c,8,7,w-16,h-15,48,'#dddeda');rr(c,30,26,w-60,h-54,56,'#1a1b1d');c.globalCompositeOperation='destination-out';rr(c,46,40,w-92,h-82,44,'#000');c.globalCompositeOperation='source-over';if(k){c.fillStyle='#c5c7c5';c.fillRect(46,150,w-92,9);c.strokeStyle='#b7b9b7';c.lineWidth=6;c.beginPath();c.roundRect(50,44,w-100,108,[40,40,0,0]);c.stroke()}
  if(b){const y=40+(h-82)*b;rr(c,34,28,w-68,y-28,[48,48,4,4],'#b9bab6');const g=c.createLinearGradient(0,28,0,y);g.addColorStop(0,'rgba(0,0,0,.18)');g.addColorStop(.4,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,.06)');c.fillStyle=g;c.fillRect(34,40,w-68,y-46);rr(c,34,y-7,w-68,11,3,'#e6e6e2');rr(c,w/2-16,y+2,32,5,2,'#c8a93c')}},{alphaTest:.5}),
 // 門上綠燈說明取 71，優先席依使用者指定統一款。文字與圖案分開製作，避免共用低解析告示圖集。
 priority=()=>bas('pri',727,363,c=>priS8(c,0,0,727,363),{alphaTest:.5}),
 caption=()=>bas('doorcap',576,144,c=>{
  rr(c,1,1,574,142,6,'#474742');rr(c,4,4,568,136,4,'#e4e2db');
  tt(c,'燈閃時，本側開門',288,45,64,'#252426','center',600,553);
  tt(c,'The door opens when flashing',288,110,38,'#252426','center',500,549);
 }),
 SG={bag:[0,0,234,96],fire:[258,0,86,130],toi:[362,0,148,173],btn:[540,0,64,152],wc:[632,0,110,130],exA:[0,186,176,170],exB:[184,186,176,170],el:[368,186,90,208],air:[466,186,120,208],hat:[594,186,110,106]},
 sig=()=>bas('sg',2048,800,c=>{
  c.scale(2,2);
  const W='#efefeb',B='#06176a',K='#201f22',R='#95212d';
  const person=(x,y,z,f)=>{c.strokeStyle=c.fillStyle=f;c.lineCap='round';c.lineWidth=5*z;c.beginPath();c.arc(x,y-13*z,4*z,0,7);c.fill();c.beginPath();c.moveTo(x,y-6*z);c.lineTo(x,y+6*z);c.lineTo(x+9*z,y+6*z);c.lineTo(x+11*z,y+16*z);c.stroke()};
  const wc=(x,y,z,f)=>{person(x,y,z,f);c.beginPath();c.lineWidth=3*z;c.arc(x-3*z,y+7*z,z*12,.5,4);c.stroke()};
  rr(c,...SG.bag,5,B);rr(c,15,29,54,46,2,W);rr(c,34,22,16,12,3,W);rr(c,37,25,10,6,2,B);
  for(const a of [24,57])rr(c,a,29,3,46,0,B);
  // 圖70僅能確認行李圖示，左側以外不補猜文字
  rr(c,...SG.fire,4,'#c9ccc6');rr(c,279,22,44,85,4,'#e4e5df');rr(c,294,39,10,58,3,R);rr(c,286,33,31,11,3,R);
  rr(c,...SG.wc,5,B);wc(686,61,2.1,W);
  rr(c,...SG.toi,1,W);rr(c,368,6,136,126,1,R);rr(c,371,9,130,120,0,W);
  rr(c,435,8,2,120,0,R);rr(c,371,68,130,2,0,R);wc(403,35,1.25,B);
  for(const [x,f]of [[403,K],[468,R]]){
   rr(c,x-5,78,10,10,5,f);rr(c,x-8,90,16,18,4,f);
   for(const d of [-1,1])rr(c,x+d*4-2.5,103,5,17,1,f);
   if(f===R)rr(c,x-11,99,22,10,2,f);
  }
  tt(c,'多功能友善廁所',436,144,17,K,'center',600,133);
  
  // 端牆設備照實車畫：消防箱（拉桿、箱扣、三圖示綠牌）、客室配電盤、冷氣配電盤、檢修蓋。牌上小字讀不出來，只留圖示
  const V='#e4e5df',L='#a9aba5';
  for(const [k,x0,sx]of [['exA',0,60],['exB',176,-60]]){
   const [X,Y]=SG[k],d=sx>0?1:-1,g0=X+(d>0?4:132),b0=X+(d>0?50:14);
   rr(c,g0,Y+2,40,140,4,'#1d4a2c');rr(c,g0,Y+128,40,36,4,R);
   c.fillStyle='#e6ecd6';c.beginPath();for(let i=0;i<18;i++){const a=i*Math.PI/9,q=i%2?13:17;c.lineTo(g0+20+Math.cos(a)*q,Y+24+Math.sin(a)*q)}c.fill();rr(c,g0+17,Y+14,6,22,2,'#1d4a2c');rr(c,g0+12,Y+14,16,6,2,'#1d4a2c');
   rr(c,g0+12,Y+55,16,22,2,'#e6ecd6');rr(c,g0+16,Y+60,8,12,1,'#1d4a2c');rr(c,g0+9,Y+96,22,17,3,'#e6ecd6');rr(c,g0+14,Y+101,7,8,1,'#1d4a2c');
   rr(c,b0,Y+2,112,164,2,L);rr(c,b0+2,Y+4,108,160,2,V);
   rr(c,b0+(d>0?24:46),Y+27,42,118,6,'#8f8d88');rr(c,b0+(d>0?26:48),Y+30,38,112,5,'#c4c1ba');
   const q=b0+(d>0?45:67);rr(c,q-5,Y+52,10,76,3,'#a51822');rr(c,q-16,Y+44,32,15,7,'#a51822');
   rr(c,b0+(d>0?82:10),Y+73,18,34,2,'#7c807c');rr(c,b0+(d>0?85:13),Y+76,12,28,1,'#b3b6b1');
   rr(c,b0+(d>0?76:-10),Y+128,48,18,1,'#b5322b');
  }
  {const [X,Y,w,h]=SG.el;rr(c,X,Y,w,h,2,L);rr(c,X+1.5,Y+1.5,w-3,h-3,2,V);rr(c,X+5,Y+6,60,38,1,'#c9cee0');for(let i=0;i<5;i++)for(let j=0;j<(i%2?9:11);j++)rr(c,X+9+j*4.7,Y+10+i*6.6,3.1,2.6,0,'#7480ae');
   for(let i=0;i<6;i++)for(let j=0;j<2;j++){rr(c,X+12+i*11,Y+86+j*13,9.6,11,4.5,'#3b3a37');rr(c,X+13.3+i*11,Y+87.3+j*13,7,8.4,3.5,i===0?(j?'#54dd8c':'#e46a4a'):i===3||i===4?'#571e25':'#17352c')}
   rr(c,X+5,Y+164,6,6,3,'#55574f')}
  {const [X,Y,w,h]=SG.air;rr(c,X,Y,w,h,2,L);rr(c,X+1.5,Y+1.5,w-3,h-3,2,V);rr(c,X+12,Y+31,96,26,4,'#33322e');rr(c,X+15,Y+33,90,13,2,'#6d675b');rr(c,X+15,Y+45,64,10,1,'#191a1b');for(let i=0;i<8;i++)rr(c,X+18+i*7.5,Y+47,4.5,5,1,i===4?'#c9cac4':'#45474a');rr(c,X+82,Y+45,22,10,1,'#9b978d');rr(c,X+108,Y+18,6,6,3,'#55574f')}
  {const [X,Y,w,h]=SG.hat;rr(c,X,Y,w,h,2,L);rr(c,X+1.5,Y+1.5,w-3,h-3,2,V);rr(c,X+12,Y+12,w-24,h-24,2,L);rr(c,X+13.5,Y+13.5,w-27,h-27,2,'#dddfd8');for(const a of [6,w/2,w-6])for(const b of [6,h-6])rr(c,X+a-1.5,Y+b-1.5,3,3,1.5,'#8a8c86');rr(c,X+w/2-3,Y+h-22,6,6,3,'#55574f')}
  rr(c,...SG.btn,4,'#d4d3cd');
  for(const [y,col]of [[30,'#541b22'],[72,'#18382e'],[112,'#821825']]){
   rr(c,556,y-16,32,32,15,'#82817e');rr(c,560,y-12,24,24,12,col)
  }
 },{alphaTest:.5}),
 // 窄窗端門，外框、扶手與門檻另成立體
 endLeaf=cab=>bas('end'+cab,448,1092,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#676a68');g.addColorStop(.4,'#b1afa7');g.addColorStop(.7,'#898a83');g.addColorStop(1,'#676864');
  c.fillStyle=cab?'#d2cbb4':g;c.fillRect(0,0,w,h);
  const a=cab?134:110;rr(c,a,122,w-2*a,472,73,'#202022');c.globalCompositeOperation='destination-out';rr(c,a+14,136,w-2*a-28,444,59,'#000');
 },{alphaTest:.5});
 // 車外透過開門處看到對側時也取同一份內門，避免顯示鏡射車外黃條。
 X5.innerLeaf=leaf;
 const LW=240,LH=32;
 mkIn5=t=>{const cab=t=='EM'||t=='EMC',G=new THREE.Group,P=[],N=[],C=[],I=[],zf=cab?7.96:9.72,zb=-9.72,D=X5.door,SS={p:[],u:[],i:[]},ST=[0,1,2].map(()=>[[],[],[],[],[]]),PR=[],ME={p:[],n:[],c:[],i:[]},layout=X5.seats(t),
  col=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,li8(v)])),K=col({w:0xe3e1da,w2:0xb4b5b0,w3:0xa6a7a2,sv:0x85898b,sv2:0x64676a,k:0x1a1b1d,kb:0x5f5d57,bl:0x2a4790,bl2:0x223a78,gy:0x6f7274,hc:0x8b8785,wp:0x9a9b98,ye:0xd2a51c,st:0xb9b9b2,re:0x8a0a1b,dk:0x3c3e40,or:0xd49a3a}),
  B=(a,b,c,d,e,f,g)=>vbox(P,N,C,I,Math.min(a,b),Math.max(a,b),c,d,Math.min(e,f),Math.max(e,f),g),
  tube=(pts,w)=>tube8(ME,pts,w,mob?6:9),
  rod=(a,b,w,c)=>c===K.sv?tube([a,b],w):prism(P,N,C,I,a,b,w,c),
  pl=(L,w,c)=>{if(c===K.sv)tube(L,w);else for(let i=0;i<L.length-1;i++)rod(L[i],L[i+1],w,c)},
  cy=(...a)=>cy8(P,N,C,I,...a),
  q=(v,n,c)=>{const b=P.length/3;for(const p of v){P.push(...p);N.push(...n);C.push(...c)}const[a,d,e]=v,u=d.map((x,i)=>x-a[i]),w=e.map((x,i)=>x-a[i]),s=(u[1]*w[2]-u[2]*w[1])*n[0]+(u[2]*w[0]-u[0]*w[2])*n[1]+(u[0]*w[1]-u[1]*w[0])*n[2]>0;I.push(...(s?[b,b+1,b+2,b,b+2,b+3]:[b,b+2,b+1,b,b+3,b+2]))},
  sg=(e,k,z,y,w,h,x=HW-.008)=>{const[a,b,c,d]=SG[k],n=SS.p.length/3;SS.p.push(e*x,y-h/2,z-e*w/2,e*x,y-h/2,z+e*w/2,e*x,y+h/2,z+e*w/2,e*x,y+h/2,z-e*w/2);const u0=(a+1)/1024,u1=(a+c-1)/1024,v0=1-(b+d-1)/400,v1=1-(b+1)/400;SS.u.push(u0,v0,u1,v0,u1,v1,u0,v1);SS.i.push(n,n+1,n+2,n,n+2,n+3)},
  add=(m,w,h,x,y,z,ry,rx=0)=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);g.position.set(x,y,z);g.rotation.set(rx,ry,0,'YXZ');G.add(g);return g},sf=(k,x,y,z,w,h)=>{const[a,b,c,d]=SG[k],n=SS.p.length/3,u0=(a+1)/1024,u1=(a+c-1)/1024,v0=1-(b+d-1)/400,v1=1-(b+1)/400;SS.p.push(x+w/2,y-h/2,z,x-w/2,y-h/2,z,x-w/2,y+h/2,z,x+w/2,y+h/2,z);SS.u.push(u0,v0,u1,v0,u1,v1,u0,v1);SS.i.push(n,n+1,n+2,n,n+2,n+3)},wall=(e,a,b,y0,y1,c)=>q([[e*HW,y0,a],[e*HW,y0,b],[e*HW,y1,b],[e*HW,y1,a]],[-e,0,0],c);
  // ---- 側牆、窗、行李架、燈 ----
  const WN=X5.windowsOf(t),shade=(e,z)=>z===4?.36:z===2?.18:0;
  const glass=T8M.i5glass??=new THREE.MeshBasicMaterial({transparent:true,color:0x233039,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
  for(const e of[-1,1]){const O=[...WN.map(([z,k])=>k==2?[z-.3,z+.3,2.36,2.76,k,z]:[z-.6,z+.6,2.2,2.9,k,z]),...D.map(z=>[z-DW,z+DW,F,HD0,9,z])].sort((a,b)=>a[0]-b[0]);let p=zb;for(const[a,b,y0,y1,k,z]of O){if(a>zf)continue;wall(e,p,a,F,CE,K.w);if(k!=9)wall(e,a,b,F,y0,K.w);wall(e,a,b,y1,CE,K.w);p=b;if(k!=9)add(wfr(k,k==2?0:shade(e,z)),1.35,.91,e*(HW-.012),k==2?2.56:2.55,z,-e*Math.PI/2)}wall(e,p,zf,F,CE,K.w);
   {const L=[zb,...D.slice().reverse().flatMap(z=>[z-DW,z+DW]),zf];for(let i=0;i<L.length;i+=2)B(e*HW,e*(HW-.025),F,F+.09,L[i],L[i+1],K.kb)}
   // 窗上的行李架：白色淺盤、藍色前緣，兩端是藍色弧形收尾；門區上面沒有
   const RK=[[-9.55,-6.95],[-5.0,-.95],[.95,5.0]];for(const[a,b]of RK){B(e*HW,e*(HW-.33),2.965,2.99,a,b,K.w);q([[e*HW,2.9,a],[e*HW,2.9,b],[e*(HW-.33),2.965,b],[e*(HW-.33),2.965,a]],[-e*.2,-1,0],K.w2);B(e*(HW-.325),e*(HW-.35),2.955,3.02,a,b,K.bl);for(const[z,s]of[[a,-1],[b,1]]){const g=[[HW-.35,3.03],[HW-.35,2.95],[HW-.2,2.89],[HW,2.87],[HW,3.03]];for(let i=1;i<4;i++)q([[e*g[0][0],g[0][1],z+s*.004],[e*g[i][0],g[i][1],z+s*.004],[e*g[i+1][0],g[i+1][1],z+s*.004],[e*g[0][0],g[0][1],z+s*.004]],[0,0,s],K.bl);q([[e*(HW-.35),2.95,z],[e*(HW-.35),2.95,z-s*.42],[e*HW,2.87,z-s*.42],[e*HW,2.87,z]],[-e*.2,-1,0],K.bl2)}}
   // 上方斜板（冷氣風道）和格線、連續燈管
   q([[e*(HW-.02),3.12,zb],[e*(HW-.02),3.12,zf],[e*.9,CE,zf],[e*.9,CE,zb]],[-e*.55,-.8,0],K.w2);for(let z=zb+1.1;z<zf;z+=1.3)rod([e*(HW-.03),3.113,z],[e*.905,CE-.006,z],.004,K.w3);
   q([[e*.86,CE-.03,zb+.3],[e*.86,CE-.03,zf-.3],[e*.68,CE-.03,zf-.3],[e*.68,CE-.03,zb+.3]],[0,-1,0],[2.7,2.75,2.75]);for(const x of[.665,.875])B(e*(x-.012),e*(x+.012),CE-.045,CE,zb+.3,zf-.3,K.gy);for(let z=zb+1.5;z<zf-.4;z+=1.25)B(e*.68,e*.86,CE-.04,CE-.025,z-.02,z+.02,K.gy)}
  // 天花板、冷氣出風口
  q([[-.92,CE,zb],[.92,CE,zb],[.92,CE,zf],[-.92,CE,zf]],[0,-1,0],K.w2);for(const z of[7.0,3.2,-2.6,-7.4]){if(z>zf-.5)continue;B(-.4,.4,CE-.012,CE,z-.3,z+.3,K.w3);for(let i=0;i<11;i++)B(-.37,.37,CE-.022,CE-.01,z-.26+i*.048,z-.24+i*.048,K.gy)}for(const z of[4.6,-4.4]){cy(0,z,.06,CE-.05,CE,K.w,12);cy(0,z,.03,CE-.08,CE-.05,K.dk,10)}
  // 地板
  {const g=new THREE.PlaneGeometry(HW*2,zf-zb);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*22);const m=new THREE.Mesh(g,floorM());m.position.set(0,F,(zf+zb)/2);G.add(m);// 地板上座椅下方的遮光與燈管反射
  const shade=bas('under',256,16,(c,w,h)=>{
   const a=c.createLinearGradient(0,0,w,0);
   for(const [p,l]of [[0,.56],[.25,.37],[.44,.015],[.56,.015],[.75,.37],[1,.56]])a.addColorStop(p,'rgba(19,27,33,'+l+')');
   c.fillStyle=a;c.fillRect(0,0,w,h);
  },{transparent:true,depthWrite:false});
  for(const [a,b]of [[zb,-6.73],[-5.17,-.78],[.78,5.17],[6.73,zf]])add(shade,2*HW,b-a,0,F+.001,(a+b)/2,0,-Math.PI/2);
  const rm=bas('gl',64,8,(c,w,h)=>{const a=c.createLinearGradient(0,0,w,0);a.addColorStop(0,'rgba(255,255,255,0)');a.addColorStop(.5,'rgba(255,255,255,.49)');a.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=a;c.fillRect(0,0,w,h)},{transparent:true,depthWrite:false});for(const e of[-1,1]){const h=new THREE.PlaneGeometry(.34,zf-zb-.8);h.rotateX(-Math.PI/2);const n=new THREE.Mesh(h,rm);n.position.set(e*.3,F+.005,(zf+zb)/2);G.add(n)}}
  // ---- 椅子 ----
  const SP=.45;
  // 65、66、69。椅背和坐墊各用一條剖面沿寬度放樣，邊緣收圓。
  const cushion=[[-.02,.34],[.4,.36],[.455,.4],[.45,.45],[.4,.475],[.04,.43]],
   back=[[-.13,.38],[.02,.41],[.045,.6],[.02,.85],[-.03,1.05],[-.055,1.13],[-.1,1.155],[-.15,1.13],[-.165,1.0]],
   cover=[[.023,.895],[-.015,1.05],[-.041,1.137],[-.1,1.166],[-.16,1.138],[-.183,.89]];
  function upholster(pr,x,z,f,w,r){
   const [p,normal,color,uv,idx]=ST[r],open=r===2,n=pr.length;
   const pt=(i,s)=>{
    const [d,h]=pr[i],edge=Math.abs(s)>.96;
    const u=d+(edge&&!open?(pr===back?(-.09-d)*.16:(.23-d)*.063):0);
    const v=h-(edge&&!open&&pr===back?Math.max(0,h-.97)*.115:0);
    return [x+f[0]*u-f[1]*s*w,F+v,z+f[1]*u+f[0]*s*w];
   };
   const lane=open?[-1,1]:[-1,-.9,.9,1];
   let run=0;
   for(let i=0;i<n-(open?1:0);i++){
    const j=(i+1)%n,dx=pr[j][0]-pr[i][0],dy=pr[j][1]-pr[i][1],l=Math.hypot(dx,dy)||1;
    const nx=dy/l,ny=-dx/l;
    const sh=(.62+.23*Math.max(0,ny)+.11*nx-.21*Math.max(0,-ny))*(.68+.32*Math.min(1,pr[i][1]));
    const base=p.length/3;
    lane.forEach((s,k)=>{
     for(const v of [i,j]){
      const a=sh*(Math.abs(s)>.96&&!open?.69:1);
      p.push(...pt(v,s));normal.push(f[0]*nx,ny,f[1]*nx);
      color.push(a,a,a);uv.push(.5+s*.49,(run+(v===i?0:l))*(open?1.44:2.1));
     }
     const b=base+2*k;
     if(k)idx.push(b-2,b-1,b,b,b-1,b+1);
    });
    run+=l;
   }
   if(!open)for(const s of [-1,1]){
    const b=p.length/3;
    pr.forEach(([d,h],i)=>{
     p.push(...pt(i,s));normal.push(-s*f[1],0,s*f[0]);color.push(.43,.43,.43);uv.push(d+.15,h*2);
     if(i>1)idx.push(b,...(s>0?[b+i-1,b+i]:[b+i,b+i-1]));
    });
   }
  }
  const towel=()=>bas('head',240,400,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,h);
   for(const [y,k]of [[0,'#84807b'],[.22,'#aaa4a1'],[.43,'#898484'],[.67,'#b2acaa'],[1,'#7d7b7b']])g.addColorStop(y,k);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(const x of [3,9,w-10,w-4]){c.fillStyle='rgba(53,49,46,.36)';c.fillRect(x,0,2,h)}
   for(let i=0;i<5;i++){
    c.save();c.translate(i*w/4,h*.5);c.rotate(i%2?.18:-.11);c.scale(1,5);
    const g=c.createRadialGradient(0,0,0,0,0,40);
    g.addColorStop(0,'rgba(255,255,255,.15)');g.addColorStop(.46,'rgba(18,11,7,.13)');g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g;c.fillRect(-40,-40,80,80);c.restore();
   }
  },{vertexColors:true});
  function seat(x,z,f,r){
   upholster(cushion,x,z,f,.216,r);
   upholster(back,x,z,f,.214,r);
   upholster(cover,x,z,f,.161,2);
  }
  // 橫排：n 張一組，靠走道一側有灰色側板和扶手；s＝面向哪邊
  const row=(e,z,s,r,n=2)=>{const x=j=>e*(HW-.29-j*SP),xi=x(n-1)-e*.245,w0=x(0),w1=x(n-1);for(let j=0;j<n;j++)seat(x(j),z,[0,s],r);B(w0+e*.2,w1-e*.2,F+.29,F+.345,z-s*.1,z+s*.42,K.gy);B((w0+w1)/2-.05,(w0+w1)/2+.05,F,F+.3,z+s*.08,z+s*.26,K.dk);
    B(xi-.014,xi+.014,F+.3,F+.62,z-s*.14,z+s*.3,K.wp);B(xi-.014,xi+.014,F+.24,F+.44,z+s*.02,z+s*.44,K.wp);B(xi-.026,xi+.026,F+.62,F+.665,z-s*.1,z+s*.34,K.dk);if(n==2){cy(w1-e*.16,z-s*.1,.03,F+1.13,F+1.22,K.dk,8);}},
   // 縱排：背靠側牆，n 張
   bench=(e,z0,n,r)=>{for(let i=0;i<n;i++)seat(e*(HW-.2),z0+(i+.5)*SP,[-e,0],r);const z1=z0+n*SP;B(e*(HW-.12),e*(HW-.58),F+.28,F+.34,z0,z1,K.gy);for(let z=z0+.12;z<z1;z+=.62)B(e*(HW-.28),e*(HW-.4),F,F+.3,z,z+.06,K.sv2);for(const z of[z0+.02,z1-.02])pl([[e*(HW-.12),F+.66,z],[e*(HW-.5),F+.66,z],[e*(HW-.62),F+.58,z],[e*(HW-.63),F+.33,z]],r?.02:.012,r?K.re:K.sv)},
   pri=(e,a,b,long=false,single=false)=>{
    PR.push([e,a,b]);
    // KASHIWA 4-24、4-28，單座和縱椅前均能看到黃色地板。
    if(single)B(e*.68,e*1.32,F+.002,F+.004,a,b,K.or);
    else B(e*(long?.45:.27),e*1.32,F+.002,F+.004,a+.015,b-.015,K.or);
    // 靠各門的實牆，不貼到捲簾、玻璃或門柱
    const middle=(a+b)/2;
    const door=D.reduce((z,d)=>Math.abs(d-middle)<Math.abs(z-middle)?d:z);
    const side=Math.sign(middle-door);
    const labelZ=t==='ET'&&door===5.95&&side<0?3:door+side*1.14;
    add(priority(),.224,.112,e*(HW-.014),2.51,labelZ,-e*Math.PI/2);
   };
  const g0=.96;
  for(const [e,z,s,n,r] of layout.rows){
   row(e,z,s,r,n);
   if(r)pri(e,z-.2,z+.49,false,n===1);
  }
  for(const [e,z,n,r] of layout.benches){
   bench(e,z,n,r);
   if(r)pri(e,z,z+n*SP,true);
  }
  // KASHIWA 4-29：輪椅區窗下兩個扣，門柱上也有兩個，直扶手在靠門端。
  for(const [e,a,b] of layout.spaces){
   const cx=e*1.23,z=b+.086;
   tube([[cx,F+.24,z],[cx,F+1.27,z],[cx,F+1.35,z+.04],[cx,F+1.36,z+.09],[cx,F+1.32,z+.135],[cx,F+.24,z+.135]],.015);
   for(const f of [.23,.76]){
    for(const [x,d]of [[e*1.308,a+.2],[cx,z+.072]]){
     B(x-.025,x+.025,F+f-.027,F+f+.027,d-.041,d+.041,K.dk);
     const p=x-e*.047;
     tube([[x,F+f,d],[p,F+f-.033,d-.02],[p,F+f-.094,d-.028],[p,F+f-.108,d+.018],[p,F+f-.03,d+.027],[x,F+f,d]],.008);
    }
   }
   sg(e,'wc',b-.072,2.04,.108,.124);
  }
  const poster=(x,y,z,w,h)=>{B(x-w/2,x+w/2,y-h/2,y+h/2,z,z+.025,K.sv);B(x-w/2+.018,x+w/2-.018,y-h/2+.018,y+h/2-.018,z-.002,z,K.w)};

  // ---- 特徵端：EP 是走道兩側的小間（廁所）和行李區；ET 是紅色弧形門的無障礙廁所 ----
  const rm=(x0,x1,z0,z1,c=K.w)=>B(x0,x1,F,CE,z0,z1,c);
  if(t==='EP'){
   // KASHIWA 4-30，大件行李架有深色底墊和金屬門檻
   B(.645,1.324,F+.001,F+.023,7.026,7.875,K.k);
   B(.59,.645,F+.001,F+.023,7.026,7.875,K.sv);
   // 走道兩側各一間廁所，+x 側與電氣室相鄰。門外沒有拍到男女標示，不補。有框門板及嵌入式把手。
   for(const e of [-1,1]){
    rm(e*HW,e*.46,7.89,zf);B(e*HW,e*.455,F,F+.09,7.875,zf,K.kb);
    poster(e*.89,2.51,7.85,.73,.43);
    B(e*.457,e*.449,F+.02,F+1.95,8.18,9.17,K.sv2);
    B(e*.448,e*.44,F+.04,F+1.92,8.20,9.15,K.st);
    tube([[e*.44,F+.82,8.34],[e*.40,F+.82,8.34],[e*.40,F+1.06,8.34],[e*.44,F+1.06,8.34]],.013);
   }
   {const p=[[HW,F],[.62,F],[.62,F+.72]];for(let i=1;i<=6;i++){const a=i/6*1.5708;p.push([.62+.3*(1-Math.cos(a)),F+.72+.3*Math.sin(a)])}p.push([HW,F+1.02]);const c=[1.0,F+.4];for(const[z,n]of[[7.0,-1],[7.025,1]])for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];q([[c[0],c[1],z],[a[0],a[1],z],[b[0],b[1],z],[c[0],c[1],z]],[0,0,n],n<0?K.w:K.w2)}pl(p.slice(1).map(v=>[v[0],v[1],7.012]),.012,K.sv);sg(1,'bag',7.32,2.3,.42,.19);sf('exA',-.69,2.0,7.845,.35,.338)}}
  if(t=='ET'){// 人面向小圓窗端，廁所在右邊（照片）；門是紅色弧面
   const cx=-HW,cz=9.70,R0=1.68,n=16,v=a=>[Math.min(.42,cx+Math.sin(a)*R0),cz-Math.cos(a)*2.55],A=a=>v(a);for(let i=0;i<n;i++){const a=i/n*1.5708,b=(i+1)/n*1.5708,p=A(a),o=A(b),nx=Math.sin((a+b)/2),nz=-Math.cos((a+b)/2),red=i>=2&&i<11;q([[p[0],F,p[1]],[o[0],F,o[1]],[o[0],CE,o[1]],[p[0],CE,p[1]]],[nx,0,nz],K.w);if(red){const V=a=>{const m=A(a);return[m[0]+Math.sin(a)*.012,m[1]-Math.cos(a)*.012]},p=V(a),o=V(b);q([[p[0],F+.03,p[1]],[o[0],F+.03,o[1]],[o[0],F+1.93,o[1]],[p[0],F+1.93,p[1]]],[nx,0,nz],K.re)}else if(i==1||i==11){const p=A(a),o=A(b);q([[p[0]+nx*.01,F,p[1]+nz*.01],[o[0]+nx*.01,F,o[1]+nz*.01],[o[0]+nx*.01,F+.09,o[1]+nz*.01],[p[0]+nx*.01,F+.09,p[1]+nz*.01]],[nx,0,nz],K.kb)}}
   {const a=.42*1.5708,p=A(a),m=add(sig(),.2,.236,p[0]+Math.sin(a)*.03,2.5,p[1]-Math.cos(a)*.03,Math.PI-Math.atan2(Math.sin(a)*2.55,Math.cos(a)*R0)),b=SG.toi,u=m.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(b[0]+u.getX(i)*b[2])/1024,1-(b[1]+(1-u.getY(i))*b[3])/400);const h=A(.16*1.5708);cy(h[0]+.03,h[1]-.04,.016,F+.85,F+1.08,K.sv,8)}
   // 紅門旁兩個按鈕和內凹拉把
   const b=A(.105);
   for(const [y,v]of[[2.06,0x47a680],[1.94,0xc5868e]]){
    B(b[0]-.04,b[0]+.04,y-.047,y+.047,b[1]-.027,b[1]-.01,K.k);
    B(b[0]-.018,b[0]+.018,y-.018,y+.018,b[1]-.03,b[1]-.028,li8(v));
   }
   rm(HW,.98,9.0,zf,K.w);sf('exA',1.15,F+1.3,8.992,.33,.319);B(HW,.975,F,F+.09,8.985,zf,K.kb);pl([[HW-.08,F+.72,7.15],[HW-.08,F+.92,7.6],[HW-.08,F+.92,8.75]],.016,K.sv);for(const z of[7.15,7.6,8.75])rod([HW,F+(z<7.3?.72:.92),z],[HW-.08,F+(z<7.3?.72:.92),z],.02,K.sv2);sg(-1,'wc',6.97,2.78,.1,.135)}
  // ---- 門：門扇、弧形上罩和顯示器、綠燈、立柱、深色隔板、黃鍊子 ----
  const LV={},mk=()=>{const c=document.createElement('canvas');c.width=LW*5;c.height=LH*5;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{c,t,m:new THREE.MeshBasicMaterial({map:t,toneMapped:false})}},HD=mk(),GL={};for(const e of[-1,1])GL[e]=new THREE.MeshBasicMaterial({color:0x0f6a48,toneMapped:false});const ball=new THREE.SphereGeometry(.021,10,8);
  for(const e of[-1,1])for(const s of[-1,1]){const g=new THREE.Group;g.userData={e,s};LV[e+','+s]=g;G.add(g);for(const d of D){const w=new THREE.PlaneGeometry(DW,HD0-F),u=w.attributes.uv;if(e*s<0)for(let i=0;i<4;i++)u.setX(i,1-u.getX(i));const m=new THREE.Mesh(w,leaf(e*s<0?1:0));m.position.set(e*(HW+.045),(HD0+F)/2,d+s*DW/2);m.rotation.y=-e*Math.PI/2;g.add(m);
   const win=new THREE.Mesh(new THREE.PlaneGeometry(.34,.76),glass);win.position.set(e*(HW+.05),F+1.245,d+s*.30);win.rotation.y=m.rotation.y;g.add(win)
  }merge8(g);for(const part of g.children)part.name='dr'}
  const mat=bas('mat',1536,240,(c,w,h)=>{
   c.fillStyle='#e99f38';c.fillRect(0,0,w,h);
   for(let i=0;i<6;i++)tt(c,'注意月台間隙'[i],258+205*i,76,112,'#8b321b','center',500);
   for(const [x,text]of [[384,'Mind'],[626,'the'],[890,'platform'],[1184,'gap']])tt(c,text,x,181,73,'#803120','center',600);
  }),GP=[],GI=[];
  for(const e of[-1,1])D.forEach((z,di)=>{// 上罩：圓弧斷面，往車內鼓出來
   const pr=[[HW,HD0],[HW-.13,HD0-.015],[HW-.25,HD0+.03],[HW-.315,HD0+.11],[HW-.3,HD0+.2],[HW-.22,CE-.01]],h=.86;for(let i=0;i<5;i++){const a=pr[i],b=pr[i+1],nx=-(b[1]-a[1]),ny=b[0]-a[0],l=Math.hypot(nx,ny)||1;q([[e*a[0],a[1],z-h],[e*a[0],a[1],z+h],[e*b[0],b[1],z+h],[e*b[0],b[1],z-h]],[e*nx/l,ny/l,0],K.w)}for(const s of[-1,1])for(let i=1;i<5;i++)q([[e*HW,CE,z+s*h],[e*pr[i][0],pr[i][1],z+s*h],[e*pr[i+1][0],pr[i+1][1],z+s*h],[e*HW,CE,z+s*h]],[0,0,s],K.w2);
   B(e*(HW+.07),e*(HW-.002),HD0,HD0+.04,z-DW,z+DW,K.w3);B(e*HW,e*(HW+.07),F-.03,F-.001,z-DW,z+DW,K.sv2);add(HD.m,1.12,.128,e*(HW-.326),HD0+.141,z,-e*Math.PI/2,.10);for(const s of[-.6,.6]){const m=new THREE.Mesh(ball,GL[e]);m.position.set(e*(HW-.322),HD0+.204,z+s);G.add(m);add(caption(),.178,.044,e*(HW-.324),HD0+.218,z+s*.803,-e*Math.PI/2,.16)}
   for(const s of[-1,1]){B(e*(HW+.06),e*(HW-.05),F,HD0,z+s*DW,z+s*(DW+.075),K.w2);// 門柱
    if(t==='ET'&&di===0&&s>0)tube([[e*HW,F+.51,z+s*.645],[e*1.25,F+.54,z+s*.645],[e*1.25,F+1.25,z+s*.645],[e*HW,F+1.28,z+s*.645]],.014);
    if((di===0&&s>0&&t!=='EP'&&!(cab&&e>0))||(di===0&&s<0&&t==='ET'))continue;const zz=z+s*(g0-.07),R=[[HW-.02,.18],[.72,.18],[.72,.62],[.75,.8],[.82,.95],[.93,1.12],[1.06,1.25],[1.2,1.31],[HW-.02,1.32]],b=GP.length/3;for(const[x,y]of R)GP.push(e*x,F+y,zz);for(let i=1;i<R.length-1;i++)GI.push(b,b+i,b+i+1);pl(R.slice(1).map(([x,y])=>[e*x,F+y,zz]),.006,K.dk);
    pl([[e*.7,F,zz],[e*.7,F+1.61,zz],[e*.694,F+1.65,zz],[e*.665,F+1.69,zz],[e*.50,F+1.93,zz]],.017,K.sv);cy(e*.7,zz,.036,F,F+.015,K.sv2,8);pl([[e*.7,F+.84,zz-s*.02],[e*1.0,F+.84,zz-s*.02],[e*1.12,F+.76,zz-s*.02],[e*1.24,F+.5,zz-s*.02]],.012,K.sv);for(const y of[.8,1.3])B(e*.68,e*.74,F+y,F+y+.07,zz-.028,zz+.028,K.sv2);
    if(s===-e){const link=u=>[e*(1.27-.075*Math.sin(Math.PI*u)),F+1.19-.04*u-.63*Math.sin(Math.PI*u),z+s*(.69+.13*u)];
     B(e*1.20,e*HW,F+1.12,F+1.21,z+s*.68,z+s*.83,K.dk);
     for(let i=0;i<30;i++){
      const a=link(i/30),b=link((i+1)/30),f=i%2?0:2;
      for(const d of [-1,1]){const m=link((i+.5)/30);m[f]+=.013*d;rod(a,m,.005,K.ye);rod(m,b,.005,K.ye)}
     }
    }}
   {const zq=z+e*(DW+.152);if(zq<zf-.1){B(e*(HW-.001),e*(HW-.035),2.33,2.66,zq-.05,zq+.05,K.w3);sg(e,'btn',zq,2.5,.085,.18,HW-.04)}}
   {const g=new THREE.PlaneGeometry(1.2,.188);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat);m.position.set(e*(HW-.097),F+.004,z);m.rotation.y=-e*Math.PI/2;G.add(m)}});
  {const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(GP,3));g.setIndex(GI);G.add(new THREE.Mesh(g,T8M.i5pg??=new THREE.MeshBasicMaterial({color:0x372913,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide})))}
  // EMC、EP、EM 門區中間的立柱：上下各一節，中間分成三股
  if(t!=='ET')for(const z of D){cy(0,z,.04,F,F+.02,K.sv2,10);rod([0,F,z],[0,F+.28,z],.017,K.sv);rod([0,F+1.78,z],[0,CE,z],.017,K.sv);for(let k=0;k<3;k++){const a=k*2.094+.5,L=[];for(let i=0;i<=12;i++){const w=Math.min(1,Math.max(0,Math.sin(i/12*Math.PI)*2))*.115;L.push([Math.cos(a)*w,F+.26+i/12*1.54,z+Math.sin(a)*w])}pl(L,.0125,K.sv)}}
  if(cab){
   // 69，隔牆前行李隔板
   B(-1.31,-.61,F,F+.025,6.96,7.75,K.k);
   B(-1.31,-.62,F,F+.71,6.93,6.96,K.w);
   tube([[-.62,F,6.94],[-.62,F+.73,6.94],[-.7,F+.9,6.94],[-.86,F+1,6.94],[-1.32,F+1,6.94]],.012);
  }
  const camD=X5.config[t].camera,loops=[];
  for(const e of [-1,1]){
   const x=e*.50,y=F+1.93,b=t==='EP'||(cab&&e>0)?7.76:6.83;
   tube([[x,y,-9.25],[x,y,b]],.014);
   for(let z=-9.22;z<b;z+=1.48)tube([[x,y,z],[x,CE,z]],.01);
   tube([[x,y,b],[x,CE,b]],.01);
   // 62、64、67、73，橫排椅上方淨空，門及縱排座旁有吊環
   for(const d of D)for(const off of [-.54,-.18,.18,.54])loops.push([x,y,d+off,false,0,Math.abs(d+off-camD[1])]);
   // ET 單人座上方連續吊環，其他區域只設在門口與縱椅前。
   if(t==='ET'&&e===1){
    for(const [a,b] of [[-9.06,-6.87],[-5.03,-.9],[.9,3.79]]){
     const n=Math.round((b-a)/.36);
     for(let i=0;i<=n;i++){
      const p=a+(b-a)*i/n;
      const red=PR.some(([side,lo,hi])=>side===e&&p>=lo&&p<=hi);
      loops.push([x,y,p,red,0,Math.abs(p-camD[1])]);
     }
    }
   }
   for(const [a,z,n,r] of layout.benches)if(a===e)for(let i=0;i<n;i++){
    const p=z+SP*(i+.5);
    loops.push([x,y,p,!!r,0,Math.abs(p-camD[1])]);
   }
  }
  // 立體端牆及窄窗門，ET 通道偏移到廁所旁，不能讓圓弧牆擋住門洞

  const CN=(()=>{const c=document.createElement('canvas');c.width=256;c.height=48;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return{c,t,m:new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})}})();
  for(const d of [-1,1]){
   const driver=cab&&d>0,et=t==='ET'&&d>0,z=d>0?zf:zb,
    center=et?.65:0,w=driver?.347:et?.298:.405,top=F+1.96;
   for(const s of [-1,1]){
    const x=center+s*w;
    B(s*HW,x,F,CE,z,z+d*.06,K.w);
    B(x,x+s*.022,F,top,z-d*.026,z,K.sv2);
    B(s*HW,x,F,F+.075,z-d*.006,z,K.kb);
   }
   B(center-w,center+w,top,CE,z,z+d*.06,K.w);
   B(center-w,center+w,F,F+.01,z-d*.06,z+d*.06,K.sv2);
   add(endLeaf(driver),w*2,top-F,center,(top+F)/2,z,d>0?Math.PI:0);
   add(glass,w*.92,.82,center,F+1.32,z+d*.012,0);
   const x=center+w-.06;
   tube([[x,F+.79,z],[x,F+.8,z-d*.046],[x,F+1.04,z-d*.046],[x,F+1.05,z]],.013);
   if(driver){
    poster(.84,2.59,z-.04,.64,.40);
    B(-1.28,-.53,F,F+1.05,z-.19,z,K.w);
    B(-1.23,-.58,F+.06,F+1.01,z-.202,z-.19,K.w2);
   }
   if(d<0){
    // 客室配電盤和消防箱同一側，另一側是冷氣配電盤。EP 依優化車實拍，其餘依各車配置
    const o=t==='EP'?1:-1,Z=z+.007,mi=o>0?'exB':'exA';
    sf('el',o*.66,2.42,Z,-.35,.81);sf(mi,o*1.10,2.24,Z,-.37,.357);sf('hat',o*1.09,2.62,Z,-.25,.241);
    sf('air',-o*.81,2.36,Z,-.60,1.04);
   }
  }
  // 照片 63、68 可辨識車種與車號，無端車銘牌近照。
  if(t==='EP')add(CN.m,.26,.049,.86,3.04,zb+.012,0);
  if(t==='ET')add(CN.m,.22,.042,1.135,2.93,8.986,Math.PI);
  {const g=cg8(ME.p,ME.n,ME.c,ME.i);g.setAttribute('uv',new THREE.BufferAttribute(new Uint8Array(ME.p.length/3*2),2));G.add(new THREE.Mesh(g,stl8()))}
  straps8(G,loops);

  // 烘光
  for(let i=0;i<P.length/3;i++){const y=P[i*3+1],ny=N[i*3+1],nx=N[i*3],nz=N[i*3+2];let l=.62+.3*Math.max(0,ny)+.07*Math.abs(nz)+.03*Math.abs(nx)-.14*Math.max(0,-ny);l*=.64+.36*Math.min(1,(y-F)/1.25);if(y>2.85&&ny<-.5)l=.56;if(y>3.21&&ny<-.5)l=.22+.28*Math.min(1,Math.abs(P[i*3])/.68);else if(y>2.8)l*=.80;
   if(C[i*3]>2)l=1;for(let j=0;j<3;j++)C[i*3+j]*=l}
  G.add(new THREE.Mesh(cg8(P,N,C,I),inM8));ST.forEach(([a,b,c,u,i],r)=>{if(!i.length)return;const g=cg8(a,b,c,i);g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const m=r===2?towel():cloth(r);m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;m.color.setScalar(.94);G.add(new THREE.Mesh(g,m))});
  {const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(SS.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(SS.u,2));g.setIndex(SS.i);const m=sig();m.color.setScalar(.86);G.add(new THREE.Mesh(g,m))}
  for(const e of [-1,1])for(const [z,k]of WN)add(glass,k===2?.6:1.18,k===2?.42:.7,e*(HW+.06),2.55,z,e*Math.PI/2);
  merge8(G);
  G.userData={LV,HD,GL,CN,layout,lr:document.createElement('canvas'),cam:camD};
  return G;
 };
 mkIn5.led=display5;mkIn5.no=(u,t,n)=>{const c=u.CN.c.getContext('2d');c.clearRect(0,0,256,48);c.fillStyle='#3e5483';c.font='700 34px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t+' '+n,128,25);u.CN.t.needsUpdate=true};
 const oldIn=in8;
 in8=function(r,o){
  const my=/^emu500/.test(r.key),ci=Math.min(o.ext-5,r.cars.length-1),car=my&&ci>=0?r.cars[ci]:null;
  if(IN5&&IN5.parent!==car){IN5.removeFromParent();IN5=null}
  if(!my)return oldIn(r,o);
  oldIn(r,{ext:0});
  for(const c of r.cars)for(const m of c.children)if(m.name==='sh')m.visible=c!==car;
  if(!car)return;
  const t=car.userData.t5;
  if(!IN5S.has(t))IN5S.set(t,mkIn5(t));
  IN5=IN5S.get(t);
  if(IN5.parent!==car)car.add(IN5);
  car.visible=true;
  const u=IN5.userData,q=o.in8||{},info=o.self.l5||{},num=r.k5==='S'?ci+1:r.cars.length-ci;
  const no=num>4?info.set2:info.set,sd=q.sd*(car.userData.flip?-1:1);
  if(no&&u.pn!==no){u.pn=no;mkIn5.no(u,t,no)}
  disp8Tick(o,q);
  for(const h of Object.values(u.LV))h.position.z=h.userData.e===sd?h.userData.s*DW*(q.open||0):0;
  for(const e of [-1,1])u.GL[e].color.setHex((lampOn8(q,e,sd)||e===sd&&q.open>0&&(q.open>=1||DS8.t%1<.5))?0x35ff9a:0x145f39);
  display5(u,q,info);
  inM8.color.setScalar(o.night?.92:1);
  car.updateMatrixWorld(true);
  swing8(car,o,q.t||0,q.mu);
  const yaw=(X5.config[t].reverse?0:Math.PI)+look[0]+.02;
  walk8(IN5,...u.cam,yaw);
  const p=new THREE.Vector3(u.cam[0]+WK.x,2.62,u.cam[1]+WK.z).applyMatrix4(car.matrixWorld);
  cam.position.copy(p);cam.rotation.set(look[1]-.07,car.rotation.y+yaw,0,'YXZ');cam.updateMatrixWorld();
 };
}
