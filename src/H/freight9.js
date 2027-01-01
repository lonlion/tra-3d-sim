// 莒光號加掛的行包車：電源行李車 45PBK10500（橘／米色）、郵政行李車 45MBK80000（藍）。型號怎麼認的、尺寸來源看 src/SOURCES.md「行包車」
// t＝離主端車體端面幾公尺（主端朝 +z：10500 是有車門和冷氣機那端，發電機在另一端；80000 是「行李」端，另一端是「郵政」端）。面 e：+1 右側、-1 左側
{const{K,def,wheelset,coupler,airgear,pipe,word,run,ART,cell,W,IRON,DARK,TYPES,bogieP,tra,shd,fit}=FRT;
 const H=9.75,GL=0x2b3032,RUB=0x191a1b,Z=t=>H-t,S=(t,e)=>-e*(H-t);
 // 圓角板（貼在側面上）
 const rq=(q,e,x,z0,z1,y0,y1,r,c)=>{const P=[];for(const[cz,cy,a]of[[z1-r,y1-r,0],[z0+r,y1-r,1],[z0+r,y0+r,2],[z1-r,y0+r,3]])for(const u of[0,.5,1]){const b=(a+u)*Math.PI/2;P.push([e*x,cy+Math.sin(b)*r,cz+Math.cos(b)*r])}q.F(P,c)};
 // TR-54 空氣彈簧轉向架：側梁中間低、兩端托圓錐橡膠軸箱彈簧，中央一只空氣彈簧（照 10502、10504 側面照，細部推測）
 const bogieA=(k,d,z,a,o={})=>{const c=0x45433e;if(o.lo){for(const s of[-1,1])k.Y('x',-.64,.43,z+s*a,.43,1.28,0x3a3733,9,3);for(const e of[-1,1])k.B(e*.95,e*1.1,.4,.72,z-a-.3,z+a+.3,c);return}
  for(const s of[-1,1])wheelset(k,z+s*a,{r:.43,wc:0x46433e});
  for(const e of[-1,1]){k.at(z).X([[-a-.42,.56],[-a-.36,.74],[-a+.42,.76],[-.62,.5],[.62,.5],[a-.42,.76],[a+.36,.74],[a+.42,.56],[a-.3,.52],[.6,.3],[-.6,.3],[-a+.3,.52]],[],e*.92,e*1.08,c,0x35332f);k.at(0);
   for(const s of[-1,1]){k.Y('x',e*.88,.43,z+s*a,.14,e*.24,c,10,2);for(const t of[-.24,.24])k.Y('y',e*1.0,.4,z+s*a+t,.12,.3,0x24221f,10,3,.08);d.Y('x',e*1.12,.43,z+s*a,.07,e*.02,0x8b877d,8,2)}
   k.Y('y',e*1.0,.52,z,.3,.13,0x1f1e1d,14,3);k.Y('y',e*1.0,.65,z,.24,.1,0x1f1e1d,14,3);k.B(e*.8,e*1.2,.75,.84,z-.55,z+.55,c);d.R([e*1.16,.36,z-.5],[e*1.16,.8,z-.62],.045,IRON);d.B(e*1.08,e*1.14,.36,.44,z-.12,z+.12,0x8c7a2c)}
  k.B(-1.0,1.0,.42,.72,z-.22,z+.22,IRON);for(const s of[-1,1])k.B(-.75,.75,.35,.6,z+s*(a-.6)-.08,z+s*(a-.6)+.08,IRON)};
 // o.bands [[y0,y1,色]…]（分界要含車門上緣 vT）、o.vests [[t0,t1]…]、o.open(e)→[[種類,t,寬,y0,y1,選項]…]、o.sweep 兩端斜切 [[上緣t,下緣t]…]（從主端量）
 const body=o=>{const k=K(),d=K(),l=K(),{hw,yB,yE,yR,vT,bc}=o,L=20,N=[-1,-.97,-.87,-.68,-.4,0,.4,.68,.87,.97,1],top=z=>o.dome?yR-o.dome*Math.pow(Math.max(0,1-(H-Math.abs(z))/.75),2):yR,ya=(x,z=0)=>yE+(top(z)-yE)*Math.pow(Math.max(0,1-(x/hw)**2),.56),ends=o.ends,sw=o.sweep;
  const swt=(i,y)=>{const[a,b]=sw[i],u=(y-sw.y)/(yE-sw.y);return Z(b+(a-b)*u)},col=(y,z)=>{const b=o.bands.find(b=>y<b[1])||o.bands[o.bands.length-1];return sw&&y>=sw.y&&(z>swt(0,y)||z<swt(1,y))?ends:b[2]};
  for(const e of[-1,1]){
   for(const[y0,y1,c]of o.bands)for(const q of[k,l]){let I=[[-H,H]];if(y0<vT)for(const[a,b]of o.vests)I=I.flatMap(([p,r])=>[[p,Math.min(r,Z(b))],[Math.max(p,Z(a)),r]].filter(v=>v[1]-v[0]>.001));
    for(const[p,r]of I){const A=(p0,p1,r0,r1,cc)=>q.Q([e*hw,y0,p0],[e*hw,y0,r0],[e*hw,y1,r1],[e*hw,y1,p1],cc);if(!sw||y0<sw.y)A(p,p,r,r,c);else if(r-p<3)A(p,p,r,r,ends);else{A(p,p,swt(1,y0),swt(1,y1),ends);A(swt(1,y0),swt(1,y1),swt(0,y0),swt(0,y1),c);A(swt(0,y0),swt(0,y1),r,r,ends)}}}
   // 通過台：內牆、往內開的門（帶窗）、踏階、扶手
   for(const[t0,t1]of o.vests){const a=Z(t1),b=Z(t0),xi=hw-.5;for(const q of[k,l]){q.Q([e*xi,1.05,a],[e*xi,1.05,b],[e*xi,vT,b],[e*xi,vT,a],o.vin);for(const z of[a,b])q.Q([e*hw,1.05,z],[e*xi,1.05,z],[e*xi,vT,z],[e*hw,vT,z],o.vin)}
    if(o.vb){for(const q of[k,l])for(const[y0,y1,c]of o.bands)if(c!=o.vin&&y0<vT)q.Q([e*(xi+.006),y0,a],[e*(xi+.006),y0,b],[e*(xi+.006),y1,b],[e*(xi+.006),y1,a],c);d.B(e*xi,e*(xi+.06),1.72,1.76,b-.16,b-.04,0xb9bab6)}const[w0,w1]=o.vw||[1.99,2.81];rq(k,e,xi+.012,a+.14,b-.14,w0-.04,w1+.04,.1,RUB);rq(k,e,xi+.018,a+.18,b-.18,w0,w1,.08,o.vgl||0x59666b);k.B(e*xi,e*hw,1.02,1.08,a,b,o.step||0x4a4947);k.B(e*xi,e*hw,vT-.02,vT,a,b,DARK);
    for(const y of[.45,.74])k.B(e*(hw-.42),e*(hw-.03),y,y+.035,a+.03,b-.03,0x3b3a38);for(const z of[a+.03,b-.03])k.B(e*(hw-.4),e*(hw-.05),.45,1.02,z-.014,z+.014,0x3b3a38);
    for(const z of[a-.07,b+.07])d.L([[e*hw,2.3,z],[e*(hw+.06),2.28,z],[e*(hw+.06),1.3,z],[e*hw,1.28,z]],.028,o.hr)}
   // 窗、門、百葉窗
   for(const[ty,t,w,y0,y1,p={}]of o.open(e)){const z=Z(t),a=z-w/2,b=z+w/2,X=u=>hw+u;
    if(ty=='w'){rq(k,e,X(.008),a-.04,b+.04,y0-.04,y1+.04,o.wr+.03,p.fr||o.fr);rq(k,e,X(.014),a,b,y0,y1,o.wr,p.gl||o.gl||GL);rq(l,e,X(.01),a,b,y0,y1,.02,p.gl||o.gl||GL);if(o.bars)for(let i=1;i<6;i++)d.B(e*X(.014),e*X(.02),y0+.02,y1-.02,a+w*i/6-.011,a+w*i/6+.011,o.bc_||0xa49a72,'l')}
    else if(ty=='l'){const n=Math.round((y1-y0)/.06),st=(y1-y0)/n;for(const[u,v]of[[a-.025,a-.012],[b+.012,b+.025]])k.B(e*X(0),e*X(.012),y0,y1,u,v,col(y0+.05,u),'l');for(let i=0;i<n;i++){const y=y0+st*i,yy=y+st*.78,zs=sw?[swt(0,y),swt(1,y)].find(v=>v>a&&v<b):0,cut=zs?[a,zs,b]:[a,b];for(let j=1;j<cut.length;j++){const u=cut[j-1],v=cut[j];k.Q([e*X(.006),yy,u],[e*X(.006),yy,v],[e*X(.006),y+st,v],[e*X(.006),y+st,u],shd(col(y,(u+v)/2),.42));k.Q([e*X(.034),y,u],[e*X(.034),y,v],[e*X(.007),yy,v],[e*X(.007),yy,u],col(y,(u+v)/2))}}
      l.Q([e*X(.01),y0,a],[e*X(.01),y0,b],[e*X(.01),y1,b],[e*X(.01),y1,a],y0<1.9?0xb4573a:0xc0b7a5)}
    else{// 門：外框縫、門窗、把手。s 單扇、g 發電機室雙開、b 行李雙開（中間亮條）、p 沒窗的檢修門
      const m=ty=='s',ln=shd(col(y1-.3,z),.42),l0=shd(col(y0+.05,z),.42);for(const u of m?[a,b]:[a,z,b]){k.B(e*X(0),e*X(.007),y0,1.9,u-.009,u+.009,l0,'l');k.B(e*X(0),e*X(.007),1.9,y1,u-.009,u+.009,ln,'l')}k.B(e*X(0),e*X(.007),y1-.02,y1,a,b,ln,'l');k.B(e*X(0),e*X(.007),y0,y0+.02,a,b,l0,'l');
      if(p.sill){k.B(e*X(0),e*X(.05),y0-.05,y0-.01,a-.03,b+.03,0x9a978f);}
      if(p.wy)for(const s of m?[p.off||0]:[-p.wx,p.wx]){const c=z+s,g=p.ww/2;rq(k,e,X(.01),c-g-.035,c+g+.035,p.wy[0]-.035,p.wy[1]+.035,.11,RUB);rq(k,e,X(.016),c-g,c+g,...p.wy,.08,p.gl||GL);rq(l,e,X(.01),c-g,c+g,...p.wy,.02,p.gl||GL)}
      if(p.mid){k.B(e*X(0),e*X(.03),y0,y1,z-.035,z-.012,p.mid,'l');k.B(e*X(0),e*X(.03),y0,y1,z+.012,z+.035,p.mid,'l')}
      if(m)k.B(e*X(0),e*X(.012),y0,y1-.04,a-.03,a+.03,DARK,'l');d.B(e*X(0),e*X(.045),1.86,1.98,(m?b-.1:z)-.05,(m?b-.1:z)+.05,0x8d8a82)}}
   k.B(e*(hw-.2),e*(hw-.03),.86,yB,-H+(o.vests[1]?1:.1),H-1,0x33312e)}
  // 車頂：zs 分段；recess 那段側邊挖空放消音器
  const zs=[-H,...(o.dome?[-H+.12,-H+.35,-H+.75]:[]),...(o.recess?[Z(o.recess[1]),Z(o.recess[0])]:[]),...(o.dome?[H-.75,H-.35,H-.12]:[]),H];
  for(let j=1;j<zs.length;j++){const a=zs[j-1],b=zs[j],rc=o.recess&&Math.abs(a-Z(o.recess[1]))<.01;for(let i=1;i<N.length;i++){const p=N[i-1]*hw,r=N[i]*hw;if(rc&&Math.max(Math.abs(p),Math.abs(r))>.6)continue;for(const q of[k,l])q.Q([p,ya(p,a),a],[r,ya(r,a),a],[r,ya(r,b),b],[p,ya(p,b),b],rc?0x4b4c4d:o.roof)}
   if(rc)for(const e of[-1,1]){const xi=.4*hw;for(const q of[k,l]){q.Q([e*xi,yE-.02,a],[e*xi,yE-.02,b],[e*xi,ya(xi),b],[e*xi,ya(xi),a],0x232425);q.Q([e*xi,yE-.02,a],[e*xi,yE-.02,b],[e*hw,yE,b],[e*hw,yE,a],0x2a2b2c);for(const z of[a,b])q.F([[e*xi,yE-.02,z],[e*hw,yE,z],...[.97,.87,.68,.4].map(u=>[e*u*hw,ya(u*hw),z])],0x2d2e30);q.Y('z',e*.93,yE+.225,a+.42,.24,b-a-1.0,o.mc||0x3d312d,q==l?8:14,3)}
     for(const u of[.28,.72]){const z=a+.42+(b-a-1.0)*u;d.Y('z',e*.93,yE+.225,z-.03,.248,.06,0x55524f,14,0);d.R([e*1.1,yE+.06,z],[e*1.16,yE,z],.04,0x55524f)}k.Y('z',e*.93,yE+.225,b-.58,.09,.3,0x4a3a33,10,3);d.R([e*.93,yE+.225,b-.3],[e*.7,yE+.3,b-.08],.12,0x4a3a33)}}
  if(o.ribs)for(const u of[.45,.7,.88])for(const e of[-1,1]){const x=e*u*hw;for(const[a,b]of o.recess&&u>.4?[[-H+.02,Z(o.recess[1])],[Z(o.recess[0]),H-.02]]:[[-H+.02,H-.02]])k.B(x-.02,x+.02,ya(x)-.01,ya(x)+.014,a,b,o.rib)}
  if(o.ridge){const[a,b]=o.ridge;for(const q of[k,l])q.B(-.5,.5,yR-.06,yR+.05,Z(b),Z(a),0x55575a);for(let i=0;i<8;i++)d.B(-.42,.42,yR+.05,yR+.065,Z(b)+.5+i*1.15,Z(b)+1.3+i*1.15,0x2f3133)}
  for(const t of o.vents){k.B(-.34,.34,yR-.05,yR+.05,Z(t)-.3,Z(t)+.3,o.vc);k.B(-.46,.46,yR+.05,o.vy,Z(t)-.36,Z(t)+.36,o.vc);l.B(-.46,.46,yR,o.vy,Z(t)-.36,Z(t)+.36,o.vc)}
  // 車頂冷氣機：前後斜面、兩側斜面有格柵
  if(o.ac){const[t0,t1,y1]=o.ac,a=Z(t1),b=Z(t0),y0=yE+.24,yb=y0+.12,x0=1.06,x1=.7,q0=.12,q1=.62,c=0xa3a5a3;for(const q of[k,l]){q.B(-x0,x0,y0-.12,yb,a,b,0x77797a);for(const e of[-1,1])q.Q([e*x0,yb,a+q0],[e*x0,yb,b-q0],[e*x1,y1,b-q1],[e*x1,y1,a+q1],c);q.Q([-x0,yb,a+q0],[x0,yb,a+q0],[x1,y1,a+q1],[-x1,y1,a+q1],0x8e908f);q.Q([-x0,yb,b-q0],[x0,yb,b-q0],[x1,y1,b-q1],[-x1,y1,b-q1],0x8e908f);q.Q([-x1,y1,a+q1],[x1,y1,a+q1],[x1,y1,b-q1],[-x1,y1,b-q1],0x9b9d9c)}
   for(const e of[-1,1]){const P=(u,v,z)=>[e*(x0+(x1-x0)*v+.012),yb+(y1-yb)*v+.008,z],g=(z0,z1,v0,v1,cc,q=k)=>q.Q(P(0,v0,z0),P(0,v0,z1),P(0,v1,z1),P(0,v1,z0),cc),m=a+q1+(b-a-2*q1)*.42;g(m,b-q1-.03,.2,.88,0x2c2e2f);for(let i=1;i<14;i++){const z=m+(b-q1-.03-m)*i/14;d.Q(P(0,.2,z-.012).map((v,j)=>j?v:v+e*.004),P(0,.2,z+.012).map((v,j)=>j?v:v+e*.004),P(0,.88,z+.012).map((v,j)=>j?v:v+e*.004),P(0,.88,z-.012).map((v,j)=>j?v:v+e*.004),0x8a8c8b)}g(a+q1+.25,a+q1+.36,.4,.75,0x232526)}
   const px=x1*.3;for(const s of[-1,1])k.Y('y',s*px,y1-.01,(a+b)/2,.24,.03,0x4b4d4e,16,2)}
  // 端面、貫通門、風擋
  const E=z=>[[-hw,yB,z],[hw,yB,z],...[...N].reverse().map(u=>[u*hw,ya(u*hw,z),z])];
  for(const a of[-1,1]){const z=a*H;for(const q of[k,l])q.F(E(z),ends);k.B(-.4,.4,1.08,2.98,z,z+a*.02,0x1f1e1d);d.B(-.3,.3,1.95,2.8,z+a*.02,z+a*.025,0x4d585c);
   if(o.tube){for(const e of[-1,1])k.Y('y',e*.52,1.08,z+a*.14,.115,2.0,0x232425,12,3);k.Y('x',-.72,3.1,z+a*.14,.125,1.44,0x232425,14,3)}else{for(const e of[-1,1])k.B(e*.42,e*.56,1.0,3.05,z,z+a*.2,0x24211f);k.B(-.56,.56,2.9,3.2,z,z+a*.2,0x24211f)}
   for(const q of[l])q.B(-.56,.56,1.0,3.2,z,z+a*.2,0x24211f);
   for(const e of[-1,1]){d.Y('z',e*1.12,1.6,z,.13,a*.05,o.tail||0x2a2826,14,2);d.Y('z',e*1.12,1.6,z+a*.05,.07,a*.05,0x571512,12,2);for(let i=0;i<5;i++)d.R([e*.72,1.45+i*.42,z+a*.05],[e*.94,1.45+i*.42,z+a*.05],.02,ends);d.L([[e*.85,.95,z],[e*.85,.6,z+a*.12],[e*.78,.45,z+a*.24]],.05,DARK)}
   coupler(k,d,a*L/2,a,{c:0x4a4743});for(const q of[k,l])(o.air?bogieA:(x,y,zz,aa,oo)=>bogieP(x,y,zz,oo))(q,q==l?null:d,a*bc/2+(o.bo||0),o.wb/2,q==l?{lo:1}:{});l.B(-.12,.12,.76,1.0,z,a*L/2,0x3a3733)}
  // 車下設備 [z0,z1,左緣x,右緣x,y0,y1]、圓筒風缸 [z,x,y,半徑,長]
  k.B(-hw+.1,hw-.1,.84,yB,-H+.05,H-.05,0x2b2a28);l.B(-hw+.15,hw-.15,.82,yB,-H+.1,H-.1,0x2b2a28);
  for(const[z0,z1,x0,x1,y0,y1]of o.boxes)for(const q of[k,l])q.B(x0,x1,y0,y1,z0,z1,0x3b3935);for(const[z,x,y,r,n]of o.tanks)k.Y('z',x,y,z-n/2,r,n,0x44423d,12,3);
  if(!o.air)airgear(k,d,.2,{c:0x3f3c36});pipe(d,2*H-1,.7);
  for(const q of[k,d,l])q.tint(0x7a766b,(x,y)=>y<.95?.12:y>yE+.1?(o.rd??.06):.03);return{hi:k,near:d,lo:l,X:()=>hw+.002}};
 // 郵政標誌（白線上的藍波浪、橘圓）：照樣子重畫的近似圖，字太小不寫
 const post=()=>cell('post',.95,.2,(g,w,h)=>{g.strokeStyle='#3f74b4';g.lineWidth=.018;for(let i=0;i<5;i++){g.beginPath();for(let x=0;x<=w;x+=.02){const y=.025+i*.037+Math.sin(x*22)*.011;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.fillStyle='#e9e7df';g.beginPath();g.arc(w/2,h/2,.105,0,7);g.fill();g.strokeStyle='#cf6a35';g.lineWidth=.02;g.beginPath();g.arc(w/2,h/2,.082,0,7);g.stroke();g.fillStyle='#cf6a35';g.fillRect(w/2-.035,h/2-.035,.07,.07)});
 // ---- 45PBK10500：門窗位置量自 10504 左側正側面照（車體 19.5 m 當尺） ----
 const OR=0xcf6040,CR=0xe2d8c4,WH=0xf1efe8,P=u=>19.5-u;   // P：從發電機端量的距離換成 t
 const pOpen=e=>{const o=[];for(const[u,k]of[[1.19,'l'],[2.29,'w'],[3.39,'l'],[6.69,'l'],[7.79,'w'],[8.88,'l']]){if(k=='l')o.push(['l',P(u),.66,2.5,3.0]);else o.push(['w',P(u),.64,2.47,3.02]);o.push(['l',P(u),.66,1.34,2.27])}
  o.push(['g',P(5.06),1.2,1.11,2.97,{wy:[2.08,2.83],wx:.29,ww:.4}],['b',P(13.78),1.5,1.1,3.0,{wy:[2.08,2.86],wx:.42,ww:.5,mid:0xc9c8c2,sill:1,gl:0x5c625f}],['w',P(16.55),.7,1.95,2.7],['w',P(17.98),.7,1.95,2.7]);
  o.push(e<0?['s',P(10.61),.66,1.13,2.96,{wy:[2.06,2.85],off:-.02,ww:.42,gl:0x68706e}]:['p',P(10.72),1.5,1.13,2.96]);return o};
 const pDec=(t,no,e)=>{const L=[],put=(r,s,y)=>L.push([r,s,y,e]),se=S(P(e<0?9.75:9.45),e);put(tra(.39,W),se,1.55);if(no)L.push(...fit('45PBK',.065,.21,se-.4,1.145,e,W),...fit(''+no,.155,.56,se,1.165,e,W));
  put(word('電源',.16,W,{v:1}),S(P(1.75),e),1.6);put(word('販賣部',.14,W,{sp:1.35}),S(P(16.55),e),1.62);put(word('行李',.16,W,{v:1}),S(P(17.28),e),1.5);put(word('守車',.14,W,{sp:1.8}),S(P(17.86),e),1.62);
  const q=S(P(18.36),e);['形式 10500','皮重 41.57 公噸','載重 4 公噸','重 45','空 40'].forEach((x,i)=>put(word(x,.055,W),q,1.7-i*.066));put(ART.sq(W),S(P(17.95),e),1.32);put(ART.insp(W),S(P(17.95),e),1.12);put(ART.c1(W),S(P(.45),e),1.12);return L};
 def('45PBK10500',{kind:'pbk',cat:'電源車',name:'45PBK10500 電源行李車（莒光色）',form:10500,L:20,geo:'45PBK10500',make:()=>body({vb:1,hw:1.4425,yB:1.0,yE:3.2,yR:3.8,vT:3.0,bc:13.95,bo:-.02,wb:2.5,air:1,tube:1,ends:OR,vin:OR,hr:0x8f8d86,fr:RUB,wr:.1,roof:0x9ea09f,rib:0x84878a,ribs:1,tail:0xa52a20,vents:[],vests:[[.05,.87]],
   sweep:Object.assign([[1.73,2.33],[P(1.07),P(1.69)]],{y:1.93}),bands:[[1.0,1.75,OR],[1.75,1.87,WH],[1.87,1.93,OR],[1.93,3.0,CR],[3.0,3.2,CR]],open:pOpen,recess:[P(6.36),P(3.78)],ridge:[P(9.8),P(.3)],ac:[P(19.3),P(16.62),4.043],
   boxes:[[Z(P(5.72)),Z(P(8.12)),-1.32,-.15,.3,.86],[Z(P(5.72)),Z(P(7.85)),.15,1.32,.32,.86],[Z(P(8.92)),Z(P(9.47)),-1.3,-.4,.34,.86],[Z(P(9.6)),Z(P(11.02)),-1.3,-.3,.44,.86],[Z(P(11.75)),Z(P(13.6)),-1.3,1.3,.42,.86]],tanks:[[Z(P(5.5)),-1.05,.62,.15,.3],[Z(P(8.5)),-1.05,.66,.13,.3],[Z(P(13.98)),-1.05,.62,.15,.3],[Z(P(13.98)),1.05,.62,.15,.3],[Z(P(10.6)),.95,.62,.17,1.0]]}),
  decals:pDec,no:[10501,10505,[],[10501,10504,10505]],tare:41.57,cap:4,wt:[45,40],note:'車號 10501～10505；10502 改黑色、10503 改藍色，所以橘／米色只出 10501、10504、10505。車內有柴油發電機'});
 // ---- 45PBK32850：照 32859 斜前方照反推相機（車長 19.5 m、車高用 10500 的，白線高度量出來跟 10500 相同）；t 從「電源」端量。另一側沒照片，用同樣排法 ----
 const O2=0xcc4c1c,C2=0xc9b58c,GF=0x9b9f9d,qOpen=()=>[...[2.29,3.32,4.36,7.68,8.74,9.81].flatMap(t=>[['l',t,.64,1.34,2.27],t==4.36||t==7.68?['w',t,.6,2.55,3.0]:['l',t,.62,2.53,3.02]]),['g',6.01,1.2,1.09,3.02,{wy:[2.13,2.82],wx:.31,ww:.38}],['b',13.65,1.7,1.12,3.0,{wy:[1.99,2.69],wx:.42,ww:.5,sill:1}],
  ['w',11.35,.64,2.0,2.67,{fr:GF}],['w',12.26,.42,2.03,2.71],['w',15.09,.42,2.04,2.73],['w',16.21,.58,2.04,2.7,{fr:GF}],['w',17.86,.58,2.04,2.7,{fr:GF}]];
 const qDec=(t,no,e)=>{const L=[],f=(x,h,w,t,y)=>L.push(...fit(x,h/(/[\u3000-\uffff]/.test(x)?.9:.73),w,S(t,e),y,e,W)),put=(r,t,y)=>L.push([r,S(t,e),y,e]);put(tra(.39,W),11.39,1.49);const q=e>0?1:-1;
  if(no){f(''+no,.125,.59,11.42,1.125);L.push(...fit('45PBK',.075,.25,S(11.42,e)-.44,1.118,e,W))}put(word('電源',.145,W,{v:1}),2.79,1.545);f('販賣部',.1,.55,16.25,1.65);put(word('行李',.145,W,{v:1}),17.03,1.49);f('守車',.095,.42,17.92,1.675);f('EV',.055,.1,.12,1.045);f('載重4公噸',.05,.24,.31,1.045);put(ART.c1(W),1.51,1.07);
  // 形式、皮重那塊看不清楚，只畫灰條
  for(let i=0;i<4;i++)put(ART.line(.2,'#c9b9ad'),18.36,1.7-i*.066);put(ART.sq2('#a83a16',.12,.2),18.33,1.33);return L};
 def('45PBK32850',{kind:'pbk',cat:'電源車',name:'45PBK32850 電源行李車（莒光色）',form:32850,L:20,geo:'45PBK32850',make:()=>body({hw:1.4425,yB:1.0,yE:3.2,yR:3.8,vT:2.94,bc:14,wb:2.1,tube:1,ends:O2,vin:0x2c2826,vgl:0x2c2826,hr:O2,fr:C2,wr:.08,roof:0x8d9193,rib:0x6f7376,ribs:1,tail:O2,vc:0x44474a,vy:4.0,vents:[1.6,10.9,12.7,14.5,16.3,18],vests:[[.74,1.38],[18.7,19.42]],
   sweep:Object.assign([[1.39,1.82],[18.43,18.12]],{y:1.93}),bands:[[1.0,1.74,O2],[1.74,1.87,WH],[1.87,1.93,O2],[1.93,2.94,C2],[2.94,3.2,C2]],open:qOpen,recess:[4.65,7.25],mc:0x8a6350,ridge:[1.8,10.1],
   boxes:[[Z(12.5),Z(11.1),-1.3,1.3,.32,.86],[Z(8.2),Z(5.2),-1.2,1.2,.4,.86]],tanks:[[Z(9.4),1.0,.62,.17,.9]]}),
  decals:qDec,no:[32851,32860,[],[32855,32859]],note:'車號只用照片上看過的兩輛；皮重、載重未確認'});
 // ---- 45MBK80000：窗位量自 80009 近正側面照 ----
 const BL=0x2c5aa8,M=u=>19.5-u;   // M：從郵政端量
 const mOpen=()=>[['w',M(1.43),.76,2.07,2.8],['w',M(2.56),.76,2.07,2.8],['w',M(3.7),.76,2.07,2.8],['b',M(6.07),1.75,1.08,3.06,{wy:[2.06,2.84],wx:.45,ww:.62,gl:0x4a5150,sill:1}],['w',M(8.5),.8,2.07,2.8],['w',M(9.46),.8,2.07,2.8],['w',M(10.42),.8,2.07,2.8],['b',M(12.96),1.85,1.08,3.06,{wy:[2.06,2.84],wx:.48,ww:.64,gl:0x4a5150,sill:1}],['w',M(15.53),.85,2.07,2.8],['w',M(16.78),.85,2.07,2.8],['w',M(17.8),.85,2.07,2.8]];
 const mDec=(t,no,e)=>{const L=[],put=(r,s,y)=>L.push([r,s,y,e]),s0=S(M(9.46),e);put(tra(.39,W),s0,1.53);if(no)L.push(...fit('45MBK',.077,.33,s0-.44,1.185,e,W),...fit(''+no,.14,.51,s0-.0,1.2,e,W));
  put(post(),S(M(1.43),e),1.895);put(word('郵政',.18,W,{v:1}),S(M(1.43),e),1.56);put(word('行李',.18,W,{v:1}),S(M(17.32),e),1.5);const w=S(M(18.05),e);for(const[x,q,c,y]of[['形式80000',.27,-.02,1.735],['皮重3220公噸',.33,0,1.665],['重',.045,-.105,1.6],['40',.07,.075,1.6],['空',.045,-.105,1.535],['35',.07,.075,1.535]])L.push(...fit(x,/[\u3000-\uffff]/.test(x)?.05:.062,q,w+c,y,e,W));put(ART.sq2('#1b2a55',.13,.17),w,1.4);put(ART.insq(W),w,1.21);put(ART.mini(W),w-.19,1.38);put(ART.tkt(W,.04,.05),w-.2,1.24);L.push(...fit('C.Y',.06,.16,w+.24,1.17,e,W));put(ART.c1(W),S(M(1.43),e),1.12);return L};
 def('45MBK80000',{kind:'mbk',cat:'行李車',name:'45MBK80000 郵政行李車（藍）',form:80000,L:20,geo:'45MBK80000',make:()=>body({hw:1.4325,yB:.98,yE:3.25,yR:3.82,vT:3.08,bc:14,wb:2.1,dome:.16,ends:BL,vb:1,vw:[2.16,2.95],vgl:0x7f979f,vin:BL,hr:BL,fr:0x99937f,wr:.05,bars:1,bc_:0x7b7f7c,gl:0x4c565a,roof:0xa39e92,vc:0x6f7780,vy:3.953,vents:[1.1,3.2,5.4,7.6,9.75,11.9,14.1,16.3,18.4],vests:[[.12,.95],[18.65,19.4]],
   bands:[[.98,1.83,BL],[1.83,1.96,WH],[1.96,3.08,BL],[3.08,3.25,BL]],open:mOpen,boxes:[[1.2,3.3,-1.15,1.15,.38,.86],[-3.8,-1.6,-1.1,1.1,.4,.86]],tanks:[[-.7,.9,.62,.17,1.0]]}),
  decals:mDec,no:[80002,80015,[80005,80007]],tare:32.2,wt:[40,35],note:'車號 80001～80015；80001 是橘色而且已報廢，80005、80007 也報廢，都不出'});
 // ---- 整列編組：照 ref/baggage.json 排。ext(名) 給機車、客車模型（遊戲裡用 carOf，測試頁用烤好的），回傳 {cars,len}，位置在 userData.d、要不要轉頭在 userData.flip ----
 const FRONT={發電機端:1,郵政端:1,冷氣機端:0,行李端:0};   // 朝機車的是哪一端 → 要不要轉頭（主端朝 +z）
 FRT.consist=(C,no,ext)=>{const T=C.車次[no],cars=[];let d=0;const add=(c,flip)=>{const L=c.userData.L;c.userData={...c.userData,d:d+L/2,flip:!!flip};c.rotation.y=flip?Math.PI:0;d+=L+.55;cars.push(c)};
  for(const v of T.編組){if(v.車=='機車')add(ext('loco'));else if(v.車=='客車')for(let i=0;i<v.輛;i++)add(ext(v==T.編組[T.編組.length-1]&&i==v.輛-1?'tail':'coach'));else{const f=FRONT[v.朝機車];if(f===undefined)throw new Error('沒寫哪一端朝機車 '+no);add(FRT.car(v.車,{no:v.車號}),f)}}
  return{cars,len:d-.55}};
}
