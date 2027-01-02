// EMU500 機電更新車。車身、門、標記、底盤均以幾何及程式繪圖產生。
// 局部座標 +z 朝駕駛端或小圓窗端。面向車側，水平 u 往右，z = -e*u。
{
 const {length:L5,door:D5,config:Q5}=X5,N5=.26,HW=1.4265,blue='#2b4b93',metal='#b7b6b1',
   cache={},geo={},mats={},mat=(id,fn)=>mats[id]??=fn(),mesh=(id,fn)=>geo[id]??=fn();
 SECT.emu500=[[HW,3.32],[1.415,3.45],[1.38,3.51],[1.25,3.56],[.9,3.62],[.4,3.655],[0,3.665]];
 // 車側照使用者 8、11、14、16，兩側分別畫。窗透明，門洞挖空。
 function side(t,e){
  const q=Q5[t],L=L5-(q.cab?N5:0),K=mob?72:112;
  return ctex(Math.round(L*K),Math.round((SY1-SY0)*K),(c,w,h)=>{
   // tubeGeo 的兩側 U 都由 +z 往 -z，右側畫布需要反向。
   if(e<0){c.translate(w,0);c.scale(-1,1)}
   const X=u=>(u+L5/2-(e===1&&q.cab?N5:0))*w/L,Y=y=>(SY1-y)*h/(SY1-SY0);
   const R=(x,y,b,d,f,r=0)=>{
    c.fillStyle=f;c.beginPath();c.roundRect(X(x),Y(y+d),X(b)-X(0),Y(0)-Y(d),r*K);c.fill()
   };
   const line=(points,f,b)=>{c.lineWidth=b*K;c.lineJoin='round';c.strokeStyle=f;c.beginPath();for(const [x,y]of points)c.lineTo(X(x),Y(y));c.stroke()};
   const cut=(x,y,b,d,r)=>{c.save();c.globalCompositeOperation='destination-out';R(x,y,b,d,'black',r);c.restore()};
   const g=c.createLinearGradient(0,0,0,h);
   for(const [p,f]of [[0,'#807e78'],[.14,'#c7c4bb'],[.32,'#aba9a4'],[.58,'#c7c4bf'],[.65,'#97948c'],[.87,'#bcb9ae'],[1,'#807c76']])g.addColorStop(p,f);
   R(-10,SY0,20,3,g);
   for(let i=0;i<160;i++)R(-10+i*.125,SY0,.12,2.65,'rgba(255,255,255,'+(.023+.018*Math.cos(i*2.83))+')');
   for(const y of [1.22,1.48,1.74,3.19,3.34]){
    R(-10,y-.013,20,.016,'#62605b');R(-10,y+.003,20,.015,'#dedbd5');
   }
   R(-10,3.43,20,.097,blue);
   R(-10,1.96,20,.108,blue);R(-10,1.91,20,.05,'#f3f4ee');R(-10,1.865,20,.045,blue);
   if(q.cab){
    // 量正側照片的斜帶，乘務門只在各自駕駛方向左側。
    c.save();c.translate(X(0),0);c.scale(e,1);c.translate(-X(0),0);
    c.beginPath();c.moveTo(X(-10),Y(.97));c.lineTo(X(-9.45),Y(.97));c.lineTo(X(-8.26),Y(3.27));
    c.quadraticCurveTo(X(-8.17),Y(3.43),X(-8.0),Y(3.43));c.lineTo(X(-10),Y(3.43));c.fillStyle='#37589a';c.fill();
    line([[-9.8,2.149],[-9.45,2.149]],'#f4f4ee',.099);
    line([[-10,2.02],[-8.97,2.02]],'#f4f4ee',.047);
    line([[-10,1.91],[-9.01,1.91],[-8.93,2.02],[-6.58,2.02]],'#f4f4ee',.052);
    for(let i=0;i<(e>0?2:3);i++)R(-9.60,1.78-i*.105,.68-i*.07,.05,'#f1f4f6');
    if(e>0){
     R(-8.64,1.12,.6,2,'#484846',.012);R(-8.615,1.15,.55,1.94,g);
     R(-8.615,1.86,.55,.205,blue);R(-8.615,1.91,.55,.05,'#f5f4ed');
     R(-8.53,2.16,.34,.73,'#242423',.14);R(-8.5,2.19,.28,.67,'#3a4345',.11);
     R(-8.55,1.865,.14,.028,'#535452');
    }
    const wx=e>0?-.417:-.555;
    c.save();if(e<0)c.translate(.11*K,0);
    R(-9.035+wx,2.205,-wx*2,.72,'#202127',.17);
    R(-9.005+wx,2.235,-wx*2-.06,.66,e>0?'#dbd7cb':'#42454a',.14);
    cut(-8.975+wx,2.26,-wx*2-.12,.61,.115);
    if(e>0)R(-9.035,2.25,.025,.63,'#e2dfd7');
    c.restore();c.restore();
    for(const u of [-4.23,4.23]){
     R(u-.36,1.21,.72,.61,'#999891',.06);
     R(u-.326,1.227,.652,.57,'#393533',.045);
     for(let i=-8;i<=8;i++)R(u+i*.036,1.24,.012,.55,'#a49e95');
    }
   }
   for(const [z,k] of X5.windowsOf(t)){
    const u=-e*z;
    if(k===2){R(u-.32,2.345,.64,.43,'#17191a',.2);cut(u-.285,2.38,.57,.36,.17);continue}
    R(u-.63,2.165,1.26,.765,'#19191a',.175);cut(u-.602,2.19,1.204,.714,.15);
    if(k)R(u-.602,2.623,1.204,.047,'#e2e0db');
   }
   for(const u of D5){
    R(u-.652,1.1,1.304,2.062,'#4b4948',.1);
    R(u-.639,1.118,1.278,2.026,'#d4d1c8',.088);
    R(u-.615,1.128,1.23,1.996,'#383633',.068);cut(u-.6,1.14,1.2,1.97,.06);
    R(u-.602,.98,1.204,.149,'#797773');
    for(const a of [-.28,.28])R(u+a-.112,1.009,.224,.105,'#272725',.018);
   }
   R(1.664,3.155,.6,.245,metal,.1);R(1.68,3.175,.565,.204,'#111517',.088);
   R(-2.1,3.246,.21,.085,'#494843',.04);
   for(const a of [-2.03,-1.96])R(a-.025,3.26,.05,.045,'#d3cfc8',.017);
   if(t==='ET'&&e===q.a){
    for(const a of [2.8,-3.45]){R(a,3.18,.59,.21,'#252529',.08);R(a+.03,3.205,.53,.16,'#535458',.06)}
    const x=5.02,y=2.88,B='#2351a1';
    R(x-.115,y-.125,.23,.25,'#ecece8',.014);R(x-.03,y+.065,.039,.039,B,.019);
    line([[x-.01,y+.054],[x-.005,y-.01],[x+.039,y-.01],[x+.072,y-.066],[x+.093,y-.058]],B,.016);
    c.beginPath();c.arc(X(x-.014),Y(y-.038),.051*K,-.1,4.37);c.stroke();
   }
   for(const [f,z]of X5.cocks(t,e)){
    const u=-e*z;c.fillStyle={w:'#e9e9e4',r:'#d2342c',y:'#e0b320'}[f];c.beginPath();
    for(const [a,b]of [[-.036,1.115],[.036,1.115],[0,1.05]])c.lineTo(X(u+a),Y(b));c.fill();
   }
   // 路徽據使用者 14，車號另外一層，隨編組變動。
   const x=1.965,y=1.685,B='#273881';c.strokeStyle=B;c.lineWidth=.023*K;c.beginPath();c.arc(X(x),Y(y),.151*K,-1.42,4.56);c.stroke();
   R(x-.052,y+.068,.104,.041,B,.012);R(x-.016,y-.09,.032,.17,B);R(x-.091,y-.11,.182,.027,B);
   R(x-.15,y-.006,.30,.024,B);
  });
 }
 // 14 號照片拉正，門上黃條中文一行，英文一行，靠門縫有圖示
 function leaf(s){
  return ctex(mob?360:600,mob?1182:1970,(c,w,h)=>{
   c.scale(w/600,h/1970);
   const M=c.createLinearGradient(0,0,0,1970);
   for(const [p,f]of [[0,'#878278'],[.1,'#c3bfb6'],[.48,'#b4b0a6'],[.55,'#787570'],[.9,'#65635f'],[1,'#9a958e']])M.addColorStop(p,f);
   c.fillStyle=M;c.fillRect(0,0,600,1970);
   for(let i=0;i<60;i++){c.fillStyle='rgba(255,255,255,'+(.05+.04*Math.sin(i*.7))+')';c.fillRect(i*10,0,8,1970)}
   c.fillStyle=blue;c.fillRect(0,1042,600,203);c.fillStyle='#f5f4ef';c.fillRect(0,1150,600,50);
   c.fillStyle='#191a1b';c.fillRect(s>0?0:585,0,15,1970);
   c.beginPath();c.roundRect(102,209,396,805,136);c.fill();
   c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.roundRect(120,227,360,769,118);c.fill();c.restore();
   c.fillStyle='rgba(16,28,33,.47)';c.fill();
   for(const y of [1260,1775]){
    c.fillStyle='#cdc8c1';c.beginPath();c.roundRect(s>0?50:508,y,42,85,12);c.fill();c.fillStyle='#4c4743';c.fillRect(s>0?60:518,y+9,22,64);
   }
   c.fillStyle='#ece382';c.fillRect(26,71,548,87);
   c.fillStyle=c.strokeStyle='#38352a';c.textAlign='center';c.font='700 27px sans-serif';
   const mid=300+s*47;
   Array.from('關門時勿強行進出').forEach((v,i)=>c.fillText(v,mid+(i-3.5)*50,110));
   c.font='600 22px Arial';c.fillText('Please stay clear of closing doors',mid,142,413);
   c.translate(300-s*226,114);c.scale(s,1);c.lineWidth=3;c.beginPath();c.roundRect(-42,-42,84,84,6);c.stroke();
   c.beginPath();c.arc(0,-19,6,0,7);c.fill();c.lineWidth=5;c.beginPath();
   for(const [a,b,d,f]of [[0,-11,-5,8],[-5,8,12,25],[-5,8,-16,29],[-2,-8,14,-2],[-33,34,33,-34]]){c.moveTo(a,b);c.lineTo(d,f)}c.stroke();
  });
 }
 // ---- 車頭塗裝（照 EM564、EM545 正面畫的） ----
 const f5=(x,y,z)=>{const a=Math.abs(x),B='#41659f',Wh='#eef0f0',Bd='#1d3f8c';
  if(a>1.33&&z<.13){if(y>2.1&&y<2.2)return Wh;if(y>1.99&&y<2.045||y>1.855&&y<1.935)return Wh;return y>3.5?'#5c5a55':B}
  if(a<.5&&y<3.24&&y>1.27){if(a>.352)return a<.36?'#14294f':Bd;if(y>3.2||y<1.3)return Bd;if(inR(x,y,0,2.685,.215,.4,.11))return inR(x,y,0,2.685,.185,.37,.09)?(y>2.75?'#2c363b':'#3d494f'):'#101214';if(inR(x,y,.27,2.17,.06,.022,.01))return'#c9ced2';if(y<2.21&&y>1.79)return Wh;return B}
  if(inR(a,y,.965,2.635,.345,.425,.1)){if(!inR(a,y,.965,2.635,.315,.395,.075))return'#0e1012';return'#243643'}
  if(inR(x,y,.954,3.342,.155,.082,.08))return inR(x,y,.954,3.342,.137,.065,.063)?'#e6e6d2':'#101317';
  if(y>2.1-Math.max(0,.78-a)*.55&&y<2.2)return Wh;if(a>.757&&y>1.99&&y<2.045)return Wh;if(a>.757&&a<.812&&y<2.045&&y>1.0)return Wh;if(a>.86&&y>1.855&&y<1.935)return Wh;
  return B};
 // 窄圓角平頭，平面採超橢圓；立面只收上緣。專用 id 避免載入通用舊車頭。
 NOSE.emu500=N3('emu500',N5,1.0,6,[[1,.24],[1.3,.26],[3.25,.26],[3.42,.21],[3.56,.125],[3.665,.002]],{id:'emu5renew',f:f5});
 HB8.emu500={lo:[.15,3.71,.2],hi:[[.8,1.67]],y:1};HLP.emu500=[.15,3.71];TL8.emu500=[1.113,1.675];
 // ---- 立體零件 ----
 const q8=(P,N,C,I,v,c)=>{const b=P.length/3,u=[0,1,2].map(k=>v[1][k]-v[0][k]),w=[0,1,2].map(k=>v[2][k]-v[0][k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;for(const p of v){P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l);C.push(...c)}I.push(b,b+1,b+2,b,b+2,b+3)},
  mk=()=>{const P=[],N=[],C=[],I=[];return{B:(a,b,c,d,e,f,g)=>vbox(P,N,C,I,Math.min(a,b),Math.max(a,b),c,d,Math.min(e,f),Math.max(e,f),g),cy:(...a)=>cy8(P,N,C,I,...a),rod:(a,b,w,c)=>prism(P,N,C,I,a,b,w,c),wh:(...a)=>whl(P,N,C,I,...a),q:(v,c)=>q8(P,N,C,I,v,c),geo:()=>cg8(P,N,C,I),
   // 沿車頭方向的圓盤柱（燈座）
   dz:(x,y,z0,z1,r,c,cf=c,n=14)=>{const b=P.length/3;for(let i=0;i<=n;i++){const a=i/n*6.2832,u=Math.cos(a),v=Math.sin(a);P.push(x+u*r,y+v*r,z0,x+u*r,y+v*r,z1);N.push(u,v,0,u,v,0);C.push(...c,...c)}for(let i=0;i<n;i++){const k=b+i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}const t=P.length/3;P.push(x,y,z1);N.push(0,0,1);C.push(...cf);for(let i=0;i<=n;i++){const a=i/n*6.2832;P.push(x+Math.cos(a)*r,y+Math.sin(a)*r,z1);N.push(0,0,1);C.push(...cf)}for(let i=0;i<n;i++)I.push(t,t+1+i,t+2+i)}}};
 const dk=li8(0x24211e),bk=li8(0x161514),fr=li8(0x928b7f),fr2=li8(0x645b4f),ax=li8(0x80776a),tan=li8(0x857c67),gb=li8(0x838d98),sst=li8(0x9a9891),rf=li8(0x4b453f),rfd=li8(0x37322e),acb=li8(0x866e61),acs=li8(0xaaa6a1),blu=li8(0x3f609c),fg=li8(0x7d7a73),wt=li8(0xc9cbc8),org=li8(0xc05a40);
 // 8、11、14、16、17 近側車底；另一側只留基本輪廓，避免鏡射箱面。座標以照片一側從左至右。
 const U5={EMC:[['tk',-4.95,-4.3],['K',-4.15,-3.7],['tan',-3.4,-2.05],['gr',-1.9,-1.26],['fi',-1.24,-.55],['gr',-.3,1.16],['fi',1.18,1.85],['tk',3.03,3.72],['K',4.0,4.47],['t2',4.52,5.14],['e',8.6,9.2]],
  EM:[['tk',-4.95,-4.3],['K',-4.25,-3.8],['v',-3.65,-3.5],['tan',-3.3,-2.4],['fi',-1.5,-.8],['gr',-.6,.95],['fi',1.1,1.8],['gr',2.05,3.3],['tan',3.44,4.25],['K',4.4,5.1],['e',-9.3,-8.7]],
  ET:[['grid',-4.95,-3.75],['grid',-3.65,-2.52],['ba',-2.48,-1.86],['bl',-1.84,-1.18],['tk',-1.05,-.42],['dry',.4,.92],['cyl',.92,1.85],['sb',2.1,2.36],['wy',2.5,3.45],['valve',3.7,4.35],['e',8.5,9.1],['e',-9.3,-8.85]],
  EP:[['valve',-4.9,-4.35],['wt',-3.95,-3.0],['tall',-2.8,-2.08],['tan',-1.65,-1.05],['tan',-.75,.05],['tan',.6,1.35],['D',1.7,4.6],['e',-9.35,-8.95],['e',8.65,9.1]]};
 const zs=(t,s)=>-Q5[t].a*s;
 const under=(G,D,t)=>{const{B,cy,rod,wh}=G;B(-1.3,1.3,.92,1.03,-9.7,Q5[t].cab?9.3:9.7,dk);
  for(const z of[7,-7]){// 轉向架：直側梁、中間一個圓孔、低矮大空氣彈簧、軸箱外側的三角臂、垂下的托架（photo 16、17）
   B(-.85,.85,.5,.7,z-.2,z+.2,fr2);for(const e of[-1,1]){const X=e*.98;B(X-e*.07,X+e*.06,.52,.72,z-.66,z+.66,fr);for(const s of[-1,1]){const w=z+s*1.15;rod([X,.62,z+s*.6],[X,.74,z+s*.92],.08,fr);B(X-e*.06,X+e*.05,.68,.82,z+s*.85,z+s*1.5,fr);
     wh(e*.6,.43,w,.43,.065,li8(0x2e2823),li8(0x453a30));wh(X,.43,w,.15,.08,ax,ax);D.wh(X+e*.085,.43,w,.1,.02,li8(0x9c9484),li8(0x9c9484));D.rod([X+e*.03,.4,w+s*.05],[X+e*.03,.34,w+s*.42],.05,ax);D.rod([X+e*.03,.34,w+s*.42],[X+e*.03,.5,w+s*.12],.03,ax);
     for(const d of[-.24,.24])cy(X,w+d,.085,.46,.74,bk,8);D.B(X-e*.03,X+e*.05,.47,.73,w-.05,w+.05,fr2)}
    cy(X-e*.03,z,.44,.78,.96,bk,14,.36);D.cy(X-e*.03,z,.47,.73,.78,fr2,14);D.wh(X+e*.062,.62,z-.42,.045,.006,bk,bk);D.wh(X+e*.062,.62,z+.42,.045,.006,bk,bk);D.B(X+e*.02,X+e*.09,.44,.98,z+.16,z+.2,fr);D.B(X,X+e*.08,.52,.6,z-.12,z+.02,fr2);
    // 車門下的踏梯
    {const a=(z>0?1:-1)*5.95;for(const d of[-.32,.32])D.B(e*1.3-.015,e*1.3+.015,.36,1.0,a+d-.012,a+d+.012,fr2);for(const y of[.37,.62])D.B(e*1.25,e*1.33,y,y+.03,a-.32,a+.32,fr2)}}}
  for(const [k,s0,s1]of U5[t]){
   const e=Q5[t].a,a=Math.min(zs(t,s0),zs(t,s1)),b=Math.max(zs(t,s0),zs(t,s1)),m=(a+b)/2;
   if(['tk','t2','cyl','wt','wy','K'].includes(k)){
    const big=k==='wt'||k==='wy',r=big?.305:.165,y=big?.6:.69,x=e*(big?.92:1.04);
    const tank=(a,b,r,c,n=10)=>{
     const p=(i,z)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n),z];
     for(let i=0;i<n;i++)G.q([p(i,a),p(i+1,a),p(i+1,b),p(i,b)],c)
    };
    const c=k==='K'?dk:k==='wy'?tan:big?gb:acs;
    tank(a,b,r,c);
    for(const z of [a,b])wh2z(G,x,y,z,r,z===b?1:-1,c);
    D.B(x-.06,x+.06,y+r-.02,.925,a,b,fr2);
    for(const z of [a+.08,b-.08]){
     D.B(x+e*(r-.025),x+e*(r+.009),y-r*.86,.92,z-.014,z+.014,fr2);
    }
    continue;
   }
   const y0={fi:.42,gr:.42,grid:.36,ba:.32,bl:.32,dry:.5,sb:.34,tall:.3,tan:.36,valve:.36,e:.52,D:.48,v:.46}[k];
   const y1=k==='dry'?.86:.92,x=e*(k==='D'?.91:1.245),col={tall:tan,tan,sb:tan,valve:bk,fi:dk,D:bk}[k]||gb;
   B(e*.61,x,y0,y1,a,b,col);
   const face=(y,h,z,w,c,d=.012)=>D.B(x,x+e*d,y,y+h,z,z+w,c);
   if(k==='grid'||k==='fi'||k==='gr'){
    const w=b-a-.11,h=y1-y0-.11;
    face(y0+.055,h,a+.055,w,dk);
    for(let i=1;i<7;i++)face(y0+.055+i*h/7,.014,a+.055,w,gb,.023);
    for(let z=a+.15;z<b-.08;z+=.16)face(y0+.055,h,z,.009,gb,.022);
   }else if(k==='valve'){
    for(const z of [a+.11,b-.11])D.cy(e*1.18,z,.085,.43,.85,ax,8);
   }else if(k!=='D'){
    for(const z of [a+.045,b-.06])face(y0+.018,y1-y0-.036,z,.014,fr2);
    face((y0+y1)/2,.029,m-.054,.108,fr2,.035);
   }
  }
  // 車體中線的底架
  B(-.48,.48,.51,.92,-4.85,4.85,dk);
  if(t==='EM'||t==='EMC')for(const z of[-7,7])B(-.4,.4,.31,.67,z-.45,z+.45,fr2);
  for(const e of[-1,1])for(const s of[-1,1])D.rod([e*1.15,.98,s*2.2],[e*1.15,.98,s*5.0],.02,fr2)};
 // 沿 z 的圓端面
 const wh2z=(G,x,y,z,r,d,c)=>{const n=8;for(let i=0;i<n;i+=2){const p=j=>{const a=j/n*6.2832;return[x+Math.cos(a)*r,y+Math.sin(a)*r,z]},v=[[x,y,z+d*r*.35],p(i),p(i+1),p(i+2)];G.q(d>0?v:[v[0],v[3],v[2],v[1]],c)}};
 // 冷氣：兩頭斜、側板往內斜、銀框黑網。z0：外端；dir：往車中央
 const ac=(G,D,z0,dir)=>{const S=[[0,1.02,.95,3.6],[.5,1.0,.74,3.962],[2.95,1.0,.74,3.962],[3.75,.9,.6,3.69]],Q=(v,c,g=G)=>g.q(dir>0?v:v.slice().reverse(),c),p=(e,i,k)=>[e*(k?S[i][2]:S[i][1]),k?S[i][3]:3.56,z0+dir*S[i][0]];
  for(let i=0;i<3;i++){for(const e of[-1,1]){const v=[p(e,i,0),p(e,i+1,0),p(e,i+1,1),p(e,i,1)];Q(e>0?v.reverse():v,i==1?acs:acb)}Q([p(-1,i,1),p(-1,i+1,1),p(1,i+1,1),p(1,i,1)],i==1?acb:rf)}Q([p(-1,0,0),p(-1,0,1),p(1,0,1),p(1,0,0)],acb);
  for(const e of[-1,1]){const L=(u,t,o)=>[e*(1.17+(.76-1.17)*u+.7*o),3.55+(3.94-3.55)*u+.7*o,z0+dir*t],F=(u0,u1,t0,t1,c,o,g)=>{const v=[L(u0,t0,o),L(u0,t1,o),L(u1,t1,o),L(u1,t0,o)];Q(e>0?v.reverse():v,c,g)};F(0,1,.45,3.0,acs,0);F(.10,.91,.52,2.9,rfd,.012);
   for(let i=0;i<10;i++)F(.115+i*.078,.16+i*.078,.54,2.88,acs,.018,D);
   for(const t of [.52,1.72,2.88])F(.1,.91,t,t+.026,wt,.02,D);
   for(const t of[.45,3.0]){const v=[[e*1.17,3.55,z0+dir*t],[e*.76,3.94,z0+dir*t],[e*.7,3.8,z0+dir*t],[e*.9,3.52,z0+dir*t]];Q((e>0)==(t<1)?v.reverse():v,acb)}G.B(e*1.1,e*1.2,3.52,3.56,z0+dir*.4,z0+dir*3.05,acb);for(let i=0;i<4;i++)D.B(e*1.18,e*1.225,3.53,3.565,z0+dir*(.7+i*.68),z0+dir*(.78+i*.68),dk)}
  for(const t of[1.1,1.75]){D.cy(0,z0+dir*t,.3,3.962,3.975,bk,14);D.B(-.3,.3,3.975,3.982,z0+dir*t-.012,z0+dir*t+.012,acs);D.B(-.012,.012,3.975,3.982,z0+dir*t-.3,z0+dir*t+.3,acs)}};
 // 集電弓：小圓窗那一端。由車端往內是黑色礙子、弓架、方箱（photo 12、13）
 const pan=(G,D)=>{const Z=d=>9.89-d,{B,cy,rod}=G,mg=li8(0x5a5a56),mb=li8(0x8a7a4a),ins=(x,z,y0,h,r,n)=>{for(let i=0;i<n;i++)cy(x,z,r,y0+h*i/n,y0+h*(i+.55)/n,li8(0x2a2422),9,r*.72);cy(x,z,r*.5,y0,y0+h+.03,bk,6)},T_=5.02;
  B(-1.0,1.0,3.6,3.67,Z(.1),Z(3.5),rfd);for(const[x,d]of[[.55,.32],[-.45,.34],[.45,.77]])ins(x,Z(d),3.67,.42,.1,6);for(const e of[-.5,.5])for(const d of[1.45,2.7])ins(e,Z(d),3.67,.3,.12,4);
  for(const e of[-.5,.5])rod([e,4.0,Z(1.35)],[e,4.0,Z(2.85)],.035,mg);for(const d of[1.45,2.7])rod([-.58,4.0,Z(d)],[.58,4.0,Z(d)],.045,mg);B(-.62,-.12,3.7,3.98,Z(2.95),Z(3.4),bk);
  for(let i=0;i<6;i++)D.B(-.63,-.62,3.728+i*.04,3.741+i*.04,Z(2.96),Z(3.39),sst);ins(.3,Z(1.85),3.67,.32,.08,5);ins(-.2,Z(2.1),3.67,.32,.08,5);
  rod([0,4.05,Z(2.5)],[0,4.47,Z(1.25)],.055,mg);rod([.13,4.05,Z(2.3)],[.05,4.4,Z(1.3)],.016,mg);B(-.1,.1,4.41,4.53,Z(1.17),Z(1.33),mg);for(const e of[-1,1])rod([e*.06,4.47,Z(1.25)],[e*.2,T_-.1,Z(2.75)],.022,mb);rod([-.36,T_-.1,Z(2.75)],[.36,T_-.1,Z(2.75)],.02,mb);
  for(const f of[-.17,.17]){const z=Z(2.75)+f;B(-.5,.5,T_-.03,T_,z-.025,z+.025,bk);for(const e of[-1,1]){rod([e*.48,T_-.015,z],[e*.72,T_-.05,z],.016,mb);rod([e*.72,T_-.05,z],[e*.88,T_-.24,z],.014,mb)}}
  rod([.55,4.12,Z(.32)],[.45,4.12,Z(.77)],.018,li8(0x7a4630));rod([.45,4.1,Z(.77)],[.3,4.02,Z(1.85)],.012,bk);rod([-.45,4.12,Z(.34)],[-.2,4.02,Z(2.1)],.012,bk)};
 const roof=(G,D,t)=>{const q=Q5[t],y5=x=>{const S=SECT.emu500;for(let i=S.length-1;i>0;i--)if(x<=S[i-1][0])return S[i][1]+(S[i-1][1]-S[i][1])*(x-S[i][0])/((S[i-1][0]-S[i][0])||1);return 3.4},za=t=='EP'?6.05:q.cab?9.5:9.7,zb=-9.7;ac(G,D,za,-1);ac(G,D,zb,1);
  for(let i=-7;i<8;i++){const x=i*.13,y=y5(Math.abs(x));G.B(x-.03,x+.03,y-.02,y+.016,zb+3.85,za-3.85,rf)}
  for(const e of[-1,1])G.B(e*1.33,e*1.4,3.5,3.555,-9.86,q.cab?9.55:9.86,sst);if(t=='EP')pan(G,D);
  // KASHIWA 動改量產車側影說明：電阻箱拆掉，僅留支架。
  if(q.cab){for(const e of[-1,1])for(const s of[-3.1,-2.35,-1.6,-.85,.85,1.6,2.35,3.1])D.B(e*.62-.04,e*.62+.04,3.62,3.74,s-.04,s+.04,rfd);}};
 // 門楣、門檻、乘務門扶手
 const doors=(G,D,t)=>{for(const e of[-1,1]){for(const z of D5){G.B(e*1.415,e*1.465,3.12,3.16,z-.7,z+.7,sst);G.B(e*1.415,e*1.485,1.112,1.148,z-.66,z+.66,sst);for(const d of[-.642,.642])D.B(e*1.42,e*1.445,1.02,3.14,z+d-.02,z+d+.02,sst)}for(const y of[3.33,3.155])D.B(e*1.42,e*1.436,y,y+.012,-9.8,Q5[t].cab?9.55:9.8,sst)}
  if(Q5[t].cab){const x=1.47,hr=li8(0x9b9b95);for(const[s,a,b]of[[-8.13,1.5,2.63],[-8.68,1.5,1.93],[-8.68,2.2,2.63]]){D.rod([x,a,-s],[x,b,-s],.012,hr);for(const y of[a,b])D.B(1.42,x,y-.02,y+.02,-s-.015,-s+.015,hr)}for(const d of[-.2,.2])D.B(1.36,1.39,.32,.98,8.3+d-.012,8.3+d+.012,fr2);for(const y of[.33,.62])D.B(1.3,1.4,y,y+.03,8.1,8.5,fr2)}};
 // 車端：波浪端板、黑色折棚、藍色斜撐、三條橘紅繩、底下四條粗電纜（每節各做一半，接起來剛好）
 const end5=(G,D,z,d)=>{const g=.275,{B}=G;B(-.6,.6,1.05,3.28,z,z+d*g,li8(0x1e1c1b));for(let i=0;i<4;i++){const y=z+d*(.035+i*.065);for(const e of[-1,1])D.B(e*.59,e*(i%2?.655:.67),1.05,3.26,y-.02,y+.02,i%2?li8(0x35312e):bk)}B(-.66,.66,3.24,3.4,z,z+d*g,bk);
  for(let i=0;i<6;i++)for(const e of[-1,1])D.B(e*(.74+i*.115),e*(.785+i*.115),1.02,3.35,z,z+d*.022,sst);for(const e of[-1,1]){B(e*.68,e*1.41,1.0,3.42,z,z+d*.01,li8(0x716e67));B(e*1.38,e*1.41,1.0,3.45,z,z+d*.045,sst);D.rod([e*.8,3.0,z+d*.12],[e*.66,1.45,z+d*g],.022,blu);D.rod([e*.7,3.05,z+d*.16],[e*.62,1.35,z+d*g],.014,wt);
   for(const y of[2.45,1.96,1.44]){D.B(e*1.35,e*1.44,y-.045,y+.045,z,z+d*.04,wt);D.rod([e*1.4,y-.005,z+d*.04],[e*1.4,y-.035,z+d*.15],.018,org);D.rod([e*1.4,y-.035,z+d*.15],[e*1.4,y-.045,z+d*g],.018,org)}
   for(let i=0;i<4;i++){const x=e*(1.2-i*.12),q=[[x,.95,z-d*.02],[x,.66,z+d*.05],[x,.46+i*.03,z+d*.15],[x,.38+i*.03,z+d*g]];for(let j=0;j<3;j++)D.rod(q[j],q[j+1],.028,bk)}}
  B(-.14,.14,.74,1.0,z-d*.4,z+d*g,fr2)};
 // 氣路隔離考克、分配閥、軸端探針和 ATP 感應器。種類、所在車側、前後次序依實車檢查位置核對。
 // 公尺數由標誌、百葉和車門的相對位置推算。
 const pipe5=(G,D,t)=>{
  const {B,rod,cy}=D,cast=li8(0x8e8b83),pipe=li8(0x8f5a52),brass=li8(0xa9a69b),red=li8(0xa33029),yel=li8(0xc49a2a),wht=li8(0xbdbbb3);
  const cock=(e,z,c)=>{const x=e*1.285;
   B(x-.012,x+.012,.86,1.0,z-.10,z-.07,c);B(x-.012,x+.012,.86,1.0,z+.10,z+.13,c);
   rod([x,.885,z-.24],[x,.885,z+.24],.018,pipe);B(x-.022,x+.022,.862,.908,z-.05,z+.07,brass);
   rod([x+e*.02,.90,z],[x+e*.05,.885,z+.09],.007,c)};
  for(const e of [-1,1])for(const [f,z]of X5.cocks(t,e))if(f!=='w')cock(e,z,f==='r'?red:yel);
  // 分配閥：上方方形閥座、圓筒、下方拉柄
  const v=X5.valve[t],e=v[0],z=v[1],x=e*1.16;
  G.B(e*.96,e*1.03,.36,.98,z-.19,z+.19,fr2);
  G.B(x-.11,x+.11,.60,.83,z-.11,z+.11,cast);G.cy(x+e*.02,z+.02,.095,.40,.62,cast,10);
  cy(x+e*.02,z+.02,.11,.565,.60,cast,10);cy(x+e*.02,z+.02,.065,.33,.40,cast,8);
  B(x-.05,x+.05,.82,.9,z-.06,z+.06,cast);D.wh(x+e*.115,.725,z+.02,.055,.012,brass,brass);
  for(const a of [-.085,.085])for(const y of [.63,.8])B(x+e*.108,x+e*.122,y-.012,y+.012,z+a-.012,z+a+.012,fr2);
  rod([x+e*.03,.36,z+.02],[x+e*.12,.29,z+.02],.008,red);rod([x,.86,z-.06],[e*1.27,.885,z-.18],.016,pipe);
  // EMC 右側和 EM 右側一樣，分配閥後方並排兩只風缸
  if(t==='EMC')for(const [a,b]of [[-4.95,-4.42],[-4.36,-4.02]]){
   G.dz(-1.02,.70,a,b,.165,acs,acs,10);wh2z(G,-1.02,.70,a,.165,-1,acs);for(const q of [a+.08,b-.08])B(-1.2,-1.0,.84,.95,q-.014,q+.014,fr2);
  }
  // 空氣彈簧考克兩具，拖車另有總風缸排水考克
  for(const [e,z]of X5.spring[t]){
   const x=e*1.25;B(x-.02,x+.02,.80,1.0,z-.16,z-.12,wht);rod([x,.80,z-.2],[x,.80,z+.2],.014,brass);B(x-.028,x+.028,.77,.83,z-.07,z+.09,brass);rod([x,.83,z],[x,.845,z+.1],.007,wht);
  }
  if(t==='ET'){B(-1.06,-1.02,.44,.54,1.2,1.24,brass);B(-1.10,-.98,.40,.45,1.13,1.31,fr2)}// 主風缸下方排水考克
  // 軸端：E 接地線、S 防滑探針、A ATP 速度探針
  for(const e of [-1,1])[...X5.axle[t][e>0?1:0]].forEach((k,i)=>{
   const z=[8.15,5.85,-5.85,-8.15][i],x=e*1.08;if(k==='-')return;
   D.wh(x+e*.02,.43,z,k==='E'?.085:.07,k==='E'?.03:.055,cast,cast);
   if(k==='A')D.wh(x+e*.07,.43,z,.045,.05,brass,brass);
   const a=x+e*(k==='E'?.03:.05);rod([a,.45,z],[a,.60,z-Math.sign(z%7||1)*.12],.011,bk);rod([a,.60,z-Math.sign(z%7||1)*.12],[e*1.0,.80,z-.02],.011,bk);
  });
  if(Q5[t].cab){
   // 車頭下的感應器吊架、輪前小排障板
   G.B(-.27,.27,.17,.27,8.93,9.13,li8(0x8d8a80));for(const e of [-1,1]){G.B(e*.2-.025,e*.2+.025,.27,.95,9.0,9.05,fr2);G.B(e*.43,e*.63,.10,.30,8.76,8.80,cast);G.B(e*.5-.035,e*.5+.035,.28,.66,8.70,8.76,fr2);G.B(e*.5-.035,e*.5+.035,.58,.66,7.15,8.76,fr2)}
   B(-.24,.24,.36,.42,8.98,9.08,fr2);
  }
 };
 // 沿車頭方向的多邊形柱，p 由正面看逆時針
 const ext=(G,p,z0,z1,c,cf=c)=>{const n=p.length;
  for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];G.q([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],c)}
  for(let i=1;i<n-1;i+=2){const d=p[Math.min(i+2,n-1)];G.q([[...p[0],z1],[...p[i],z1],[...p[i+1],z1],[...d,z1]],cf)}};
 const round5=(x,y,w,h,r,n=3)=>{const p=[];for(const [a,b,t]of [[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]])for(let i=0;i<=n;i++){const q=(t+90*i/n)*Math.PI/180;p.push([x+a*(w-r)+r*Math.cos(q),y+b*(h-r)+r*Math.sin(q)])}return p};
 const skin5=(x,y)=>L5/2-N5+noseZ(NOSE.emu500,x,y);
 // 車頭：十輛不同編組的正面照片量的。外伸貫通道框、藍色頭燈箱、膠囊形燈座（尾燈在外、小燈在內）、
 // 兩側跨接座、灰褐連結器、黃色止衝板、紅色開放把手和白色考克。兩組相接時改畫對接的折棚。
 const front=(G,D,cp)=>{
  const z=9.89,{B,rod,dz}=G,d=cp?.275:.42,lb=li8(0x385a98),lbd=li8(0x22386a),gl=li8(0xe9e6da),chrome=li8(0xc2beb2),steel=li8(0x67625a),
   rust=li8(0x796047),rust2=li8(0x8a745a),zinc=li8(0x8d877b),zinc2=li8(0x7b756a),foot=li8(0x766b5d),ylw=li8(0xe6ac22),yd=li8(0x9c6f1c),cast=li8(0x4d463e),red=li8(0x9c2c22),white=li8(0xd6d6d0);
  // 頭燈箱：藍色圓角箱、兩顆銀圈、頂上小鈕
  ext(G,round5(0,3.705,.315,.15,.05),z-.34,z+.05,lbd,lb);
  D.B(-.255,.255,3.60,3.81,z+.05,z+.053,lbd);
  for(const e of [-1,1]){
   dz(e*.155,3.71,z+.05,z+.068,.108,chrome,chrome,14);dz(e*.155,3.71,z+.068,z+.072,.086,gl,gl,14);
   for(let i=0;i<6;i++){const q=i*Math.PI/3+.5;D.dz(e*.155+Math.cos(q)*.098,3.71+Math.sin(q)*.098,z+.068,z+.073,.008,steel,steel,5)}
   D.rod([e*.33,3.6,z-.06],[e*.47,3.56,z-.1],.035,lb);
  }
  D.B(-.035,.035,3.855,3.9,z-.06,z,bk);
  for(const e of [-1,1]){
   // 膠囊形燈座貼著車頭弧面，尾燈在外、小燈在內
   const cap=[],tx=1.105,ix=.80,ty=1.672;
   for(let i=0;i<=8;i++){const q=(-90+i*22.5)*Math.PI/180;cap.push([tx+.192*Math.cos(q),ty+.192*Math.sin(q)])}
   for(let i=0;i<=6;i++){const q=(90+i*30)*Math.PI/180;cap.push([ix+.168*Math.cos(q),ty+.168*Math.sin(q)])}
   const P=(e>0?cap:cap.map(([x,y])=>[x,y]).reverse()).map(([x,y])=>[e*x,y]),m=[e*.96,ty],at=([x,y],o)=>[x,y,skin5(x,y)+o],n=P.length;
   for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];
    G.q([at(a,-.02),at(b,-.02),at(b,.022),at(a,.022)],lbd);
    G.q([at(m,.03),at(a,.022),at(b,.022),at(b,.022)],blu)}
   const zt=skin5(e*tx,ty),zi=skin5(e*ix,ty);
   dz(e*tx,ty,zt,zt+.05,.152,lbd,lbd,18);dz(e*tx,ty,zt+.05,zt+.056,.142,blu,blu,18);
   dz(e*tx,ty,zt+.056,zt+.064,.082,lbd,lbd,14);dz(e*tx,ty,zt+.064,zt+.098,.06,li8(0x2a0b12),li8(0x5d1420),14);
   for(const s of [-1,1])D.rod([e*tx+s*.085,ty+.008,zt+.062],[e*tx+s*.158,ty+.008,zt+.062],.0055,chrome);
   D.B(e*tx-.006,e*tx+.006,ty+.148,ty+.17,zt+.03,zt+.05,lbd);
   dz(e*ix,ty,zi,zi+.045,.117,chrome,chrome,16);dz(e*ix,ty,zi+.045,zi+.052,.09,li8(0x5c615f),li8(0x6f7573),16);
   D.dz(e*ix,ty,zi+.052,zi+.07,.048,li8(0xa9aaa2),li8(0xdedccf),12);
   for(let i=0;i<5;i++){const q=i*1.2566+.3;D.dz(e*ix+Math.cos(q)*.104,ty+Math.sin(q)*.104,zi+.045,zi+.051,.008,steel,steel,5)}
   // 高壓標誌旁的鉤座、三段黑色腳踏、雨刷
   D.B(e*.855,e*.965,2.005,2.035,z-.03,z+.03,zinc);D.B(e*.89,e*.93,2.03,2.15,z-.02,z+.022,zinc);
   for(const y of [2.44,1.97,1.5]){const x=e*1.395,q=skin5(x,y);D.B(x-.028,x+.028,y-.042,y+.042,q-.03,q+.03,bk);D.B(x-.012,x+.012,y-.02,y+.02,q+.03,q+.034,zinc2)}
   const w=e<0?[-.965,3.115,-.775,2.50]:[.945,3.115,1.12,2.50];
   D.B(w[0]-.055,w[0]+.055,3.075,3.14,z-.03,z+.035,white);D.dz(w[0],3.10,z+.035,z+.055,.02,steel,steel,8);
   D.rod([w[0],3.10,z+.05],[w[2]-e*.03,w[3]+.3,z+.048],.008,bk);D.rod([w[0]+.03,3.06,z+.045],[w[2],w[3]+.22,z+.045],.004,bk);
   D.rod([w[2]-e*.055,w[3]+.4,z+.028],[w[2]+e*.015,w[3],z+.028],.010,bk);
  }
  if(!cp){
   // 外伸貫通道框：上緣圓角、兩片頂板、鏽色側板、外張底腳、中央拱起
   const O=[[0,1.12],[.41,1.12],[.47,1.0],[.755,1.0],[.755,1.10],[.624,1.36],[.624,3.35]],I=[[0,1.25],[.41,1.25],[.47,1.25],[.47,1.255],[.47,1.27],[.47,1.36],[.47,3.27]];
   for(let i=1;i<=4;i++){const q=i*Math.PI/8;O.push([.474+.15*Math.cos(q),3.35+.15*Math.sin(q)]);I.push([.47-.004*i,3.27])}
   O.push([0,3.5]);I.push([0,3.27]);
   const col=e=>[zinc2,zinc2,foot,foot,foot,e<0?rust:rust2,zinc,zinc,zinc,zinc,e<0?zinc:zinc2],z1=z+d,z0=z-.06;
   for(const e of [-1,1]){
    const f=(v,c)=>G.q(e>0?v:v.slice().reverse(),c),C=col(e),p=([x,y],q)=>[e*x,y,q];
    for(let i=0;i<O.length-1;i++){
     f([p(O[i],z1),p(O[i+1],z1),p(I[i+1],z1),p(I[i],z1)],C[i]);
     f([p(O[i],i<5?z1-.09:z0),p(O[i+1],i<5?z1-.09:z0),p(O[i+1],z1),p(O[i],z1)],i<5?foot:i===5?steel:zinc2);
     if(i>3||i===0)f([p(I[i+1],z0),p(I[i],z0),p(I[i],z1),p(I[i+1],z1)],i>=6?lbd:i===0?zinc2:lb);
    }
    // 藍色門柱、外側黑色膠條、鉚釘
    B(e*.395,e*.47,1.25,3.27,z-.02,z+.035,lb);
    for(const y of [2.9,2.3,1.7])D.B(e*.474,e*.62,y-.003,y+.003,z1,z1+.002,steel);
    for(let i=0;i<9;i++)D.B(e*.603,e*.611,1.5+i*.21,1.508+i*.21,z1,z1+.003,steel);
    D.B(e*.60,e*.66,3.36,3.48,z-.02,z+.06,bk);
   }
   D.B(-.033,-.029,3.272,3.497,z1,z1+.002,steel);D.B(-.47,.47,1.25,1.262,z1-.05,z1+.003,zinc);
   // 門把、鎖孔、門檻
   D.B(.247,.289,2.13,2.208,z+.007,z+.033,zinc);D.rod([.265,2.169,z+.039],[.157,2.16,z+.057],.011,sst);D.dz(.268,2.27,z,z+.014,.014,zinc,steel,8);
   D.B(-.35,.35,1.335,1.36,z+.003,z+.021,lb);
   // 連結器：灰褐鑄件，中央凸塊與兩側鉤舌
   B(-.17,.17,.66,1.0,z-.42,z+.06,fr2);B(-.255,-.05,.70,1.04,z+.06,z+.22,cast);B(-.05,.11,.66,1.06,z+.06,z+.30,cast);B(.11,.235,.74,.98,z+.06,z+.20,cast);
   G.q([[.235,.72,z+.2],[.235,1.0,z+.2],[.15,1.0,z+.36],[.15,.72,z+.36]],cast);B(.10,.16,.72,1.0,z+.2,z+.36,cast);
   D.B(-.055,.055,.60,1.07,z+.3,z+.33,fr2);D.rod([-.2,1.05,z+.12],[-.2,.66,z+.12],.03,fr2);
   // 黃色止衝板與開放把手
   B(-.60,.60,.56,1.0,z-.19,z-.09,yd);
   G.q([[-.36,.58,z-.085],[.36,.58,z-.085],[.46,.98,z-.085],[-.46,.98,z-.085]],li8(0xb98626));
   for(const x of [-.27,-.09,.09,.27])D.dz(x,.64,z-.085,z-.07,.017,yd,yd,6);
   D.rod([-.37,.86,z+.0],[-.30,.92,z+.02],.011,red);D.rod([-.37,.86,z+.0],[.02,.70,z+.03],.011,red);D.rod([.02,.70,z+.03],[.1,.8,z+.03],.011,red);
   for(const e of [-1,1]){dz(e*.90,.77,z-.3,z-.17,.095,ylw,ylw,12);D.dz(e*.90,.77,z-.17,z-.165,.065,yd,ylw,12);D.B(e*.90-.09,e*.90+.09,.865,.885,z-.24,z-.17,yd)}
   // 三條風管：白色考克、黑管、紅色接頭
   const tube=(q,w,c)=>{for(let i=1;i<q.length;i++)D.rod(q[i-1],q[i],w,c)};
   for(const e of [-1,1]){const x=e*.53;D.B(x-.07,x+.07,.91,.96,z-.03,z+.1,white);D.B(x-.03,x+.03,.80,.93,z+.0,z+.1,chrome);D.rod([x+.02,.94,z+.11],[x+.1,.99,z+.14],.011,white);D.rod([x,.82,z+.05],[x+e*.01,.74,z+.08],.03,chrome)}
   tube([[-.53,.75,z+.08],[-.50,.63,z+.13],[-.41,.52,z+.17],[-.27,.47,z+.18]],.023,bk);D.rod([-.27,.47,z+.18],[-.2,.46,z+.18],.032,zinc);
   tube([[.545,.75,z+.08],[.55,.63,z+.13],[.50,.53,z+.16],[.40,.47,z+.17]],.021,bk);D.rod([.40,.47,z+.17],[.34,.44,z+.17],.028,zinc);
   tube([[-.02,.40,z+.2],[.12,.41,z+.21],[.27,.48,z+.2],[.36,.58,z+.16],[.40,.66,z+.1]],.025,bk);D.rod([-.12,.39,z+.2],[-.02,.40,z+.2],.033,red);D.B(.31,.47,.63,.72,z+.03,z+.12,red);
   for(const [x,y]of [[-.3,.86],[.32,.84]])for(let i=0;i<7;i++)D.B(x-.009+i*.008,x+.009+i*.008,y-i*.05,y-i*.05+.035,z-.03+i*.02,z-.02+i*.02,zinc);
  }else{
   for(const e of [-1,1]){
    B(e*.5,e*.6,1.2,3.36,z-.03,z+d-.04,li8(0x3c3936));B(e*.485,e*.5,1.27,3.24,z-.03,z+d-.02,lb);
    for(let i=0;i<3;i++){const u=e*(.72+i*.13),q=[[u,.98,z-.03],[u,.62,z+.06],[u,.42+i*.04,z+.17],[u,.36+i*.04,z+d]];for(let j=0;j<3;j++)D.rod(q[j],q[j+1],.03,bk)}
    for(const y of [2.45,1.96,1.44]){D.rod([e*1.4,y,z],[e*1.4,y-.04,z+.13],.02,bk);D.rod([e*1.4,y-.04,z+.13],[e*1.4,y-.05,z+d],.02,bk)}
    for(let i=0;i<3;i++)D.B(e*.6,e*(i%2?.66:.68),1.2,3.3,z+.03+i*.08,z+.07+i*.08,li8(i%2?0x57524c:0x3c3936));
    D.rod([e*.72,2.95,z+.06],[e*.66,1.4,z+d],.022,blu);
   }
   B(-.62,.62,3.28,3.38,z-.05,z+d,li8(0x3c3936));B(-.5,.5,1.2,3.28,z+d-.02,z+d,bk);
   B(-.2,.2,.62,.98,z-.35,z+.02,fr2);B(-.13,.13,.68,.94,z,z+d,cast);
  }
  // 跨接座：左邊小方座接六條細線，右邊粗圓筒接兩條粗管。相接時線往對方車
  {const x=-.93,f=skin5(x,1.25);D.B(x-.085,x+.085,1.19,1.35,f-.02,f+.07,zinc);D.B(x-.05,x+.05,1.06,1.2,f+.02,f+.1,fr2);
   if(!cp)for(let i=0;i<5;i++){const u=x-.055+i*.024,q=[[x-.03+i*.014,1.08,f+.06],[u-.01,.86,f+.1],[u+.01,.56+i*.012,f+.13],[u+.085,.44+i*.014,f+.13],[x+.17+i*.012,.52,f+.1],[x+.18+i*.012,.72,f+.05]];for(let j=1;j<q.length;j++)D.rod(q[j-1],q[j],.0085,dk)}
   if(!cp)D.B(x+.15,x+.26,.72,.92,f-.02,f+.07,fr2);}
  {const x=1.0,f=skin5(x,1.25);D.B(x-.09,x+.09,1.26,1.43,f-.02,f+.02,fr2);D.rod([x+.06,1.35,f+.03],[x-.01,1.29,f+.1],.012,white);
   G.cy(x,f+.075,.082,1.10,1.30,foot,12);D.cy(x,f+.075,.09,1.19,1.22,fr2,12);D.cy(x,f+.075,.066,.98,1.11,foot,10);
   if(!cp)for(const s of [-1,1]){const q=[[x+s*.04,1.0,f+.08],[x+s*.045,.72,f+.11],[x+s*.05+.01,.42,f+.13],[x+s*.05+.05,.34+s*.015,f+.11],[x+s*.05+.1,.44,f+.06]];for(let j=1;j<q.length;j++)D.rod(q[j-1],q[j],.031,j>3?fr2:bk)}
   if(!cp){const q=[[.80,1.42,skin5(.8,1.42)+.02],[.82,1.1,z+.02],[.855,.7,z+.06],[.96,.38,z+.07]];D.B(.775,.825,1.38,1.53,skin5(.8,1.45)-.01,skin5(.8,1.45)+.03,dk);for(let j=1;j<4;j++)D.rod(q[j-1],q[j],.010,dk)}}
  B(-1.1,1.1,.5,.95,z-.5,z-.42,li8(0x241f1a));
  // 黃黑防撞板：下橫條、兩側直條、側面往後
  // 01、02、16：黑黃紋在正面往中間成 V，靠車側向上折。
  const yellow=li8(0xeab226);
  B(-1.12,1.12,.12,.44,z-.14,z-.02,dk);
  for(const e of [-1,1]){
   const face=(v,c)=>G.q(e>0?v:v.reverse(),c);
   for(const u of [0,.49])face([[e*u,.12,z-.018],[e*(u+.225),.12,z-.018],[e*(u+.47),.44,z-.018],[e*(u+.245),.44,z-.018]],yellow);
   B(e*1.12,e*1.402,.38,1,z-.37,z-.021,dk);
   face([[e*1.06,.12,z-.02],[e*1.402,.38,z-.02],[e*1.402,.53,z-.02],[e*1.06,.53,z-.02]],dk);
   face([[e*1.12,.55,z],[e*1.402,.81,z],[e*1.402,1,z],[e*1.12,.77,z]],yellow);
   face([[e*1.09,.155,z],[e*1.32,.357,z],[e*1.32,.46,z],[e*1.09,.26,z]],yellow);
   for(const v of [.385,.77])face([[e*1.406,v,z-.03],[e*1.406,v+.18,z-.365],[e*1.406,Math.min(1,v+.38),z-.365],[e*1.406,v+.20,z-.03]],yellow);
  }
 };
 // 外側看得到的座椅大樣與客室共用座位表，攝影機進入該節時換成完整內裝。
 function shell(t){
  const g=X8.mk(),a=X5.seats(t),b=li8(0x263571),r=li8(0x85122a),w=li8(0x9e9a95);
  const plate=(v,c)=>{g.q(v,c);g.q(v.slice().reverse(),c)};
  // 有駕駛室的一端收在圓角之內，地板和天花板才不會從車角穿出
  const ze=Q5[t].cab?9.56:9.84;
  g.B(-1.38,1.38,1.04,X5.floor,-9.84,ze,li8(0x82929f));
  g.B(-1.38,1.38,3.28,3.3,-9.84,ze,w);
  for(const [e,z,s,n,red]of a.rows){
   const A=e*1.27,B=e*(1.27-n*.45),Z=z-.1*s;
   plate([[A,1.52,Z],[B,1.52,Z],[B,2.26,Z],[A,2.26,Z]],red?r:b);
   plate([[A,1.57,Z],[A,1.57,z+s*.42],[B,1.57,z+s*.42],[B,1.57,Z]],red?r:b);
  }
  for(const [e,z,n,red]of a.benches){
   const x=e*1.2,q=z+.45*n;
   plate([[x,1.54,z],[x,1.54,q],[x,2.26,q],[x,2.26,z]],red?r:b);
  }
  if(Q5[t].cab){
   g.B(-1.36,1.36,1.15,3.28,7.96,8.06,li8(0x6e706d));
   g.B(-1.29,1.29,1.65,2.17,8.97,9.58,dk);
   g.B(-.5,.5,1.16,3.28,8.26,9.57,li8(0x424849));
   for(const e of [-1,1])g.B(.91*e,.94*e,2.17,2.28,9.19,9.29,dk);
  }
  if(t==='EP')for(const e of [-1,1])g.B(e*1.34,e*.46,1.15,3.28,7.89,9.72,w);
  if(t==='ET')g.B(-1.34,.23,1.15,3.25,7.58,9.72,li8(0x820a16));
  // 窗間實牆的背面，在另一側看入時也有牆柱和窗下內襯。
  for(const e of [-1,1]){
   const holes=[...X5.windowsOf(t).map(([z,k])=>[z-(k===2?.30:.605),z+(k===2?.30:.605),2.19,2.91]),...D5.map(z=>[z-.6,z+.6,1.15,3.11])].sort((a,b)=>a[0]-b[0]);
   let end=-9.84;
   for(const [a,b,lo,hi]of holes){
    if(end<a)g.q(panel(e*1.355,e>0?end:a,e>0?a:end,1.15,3.28),w);
    if(lo>1.15)g.q(panel(e*1.355,e>0?a:b,e>0?b:a,1.15,lo),w);
    g.q(panel(e*1.355,e>0?a:b,e>0?b:a,hi,3.28),w);
    end=b;
   }
   const last=Q5[t].cab?7.96:9.84;
   g.q(panel(e*1.355,e>0?end:last,e>0?last:end,1.15,3.28),w);
   if(t!=='ET')for(const z of D5)g.rod([e*.7,1.15,z-.9],[e*.7,3.08,z-.9],.015,sst);
   g.B(e*.67,e*.88,3.23,3.26,-9.3,7.6,wt);
  }
  return g.geo();
 }
 const panel=(x,a,b,y0,y1)=>[[x,y0,a],[x,y0,b],[x,y1,b],[x,y1,a]];
 function doorGeo(e,s){
  const a=s>0?0:-X5.half,b=a+X5.half;
  return quads8(D5.map(z=>panel(e*1.407,z-e*a,z-e*b,1.14,3.11)));
 }
 // 遠處保留箱體輪廓、轉向架、冷氣、端面和集電弓。近處多一層彈簧、管線和折棚。
 function far(t,coupled){
  const g=mk(),{B,rod}=g,q=Q5[t];
  B(-1.345,1.345,.94,1.14,-9.86,q.cab?9.6:9.86,dk);
  for(const z of [-7,7]){
   B(-1.02,1.02,.50,.92,z-1.47,z+1.47,fr2);
   for(const e of [-1,1])B(e*.9,e*1.05,.52,.74,z-1.3,z+1.3,fr);
   for(const a of [-1,1]){const Z=z+a*1.15;B(-1.0,1.0,.16,.72,Z-.36,Z+.36,dk);B(-.98,.98,.03,.16,Z-.2,Z+.2,dk)}
  }
  for(const [k,a,b] of U5[t])B(-1.16,1.16,.38,.94,zs(t,a),zs(t,b),k==='tan'?tan:fr2);
  for(const d of [-1,1]){
   const z=d<0?-9.7:t==='EP'?6.05:9.5;
   // 冷氣罩：四邊內斜，側面是銀色百葉
   const A=(e,k,h)=>[e*(h?.74:1.04),h?3.95:3.56,z-d*(h?[.55,2.95][k]:[0,3.75][k])];
   for(const e of [-1,1]){const v=[A(e,0,0),A(e,1,0),A(e,1,1),A(e,0,1)];g.q(e*d>0?v:v.reverse(),acs)}
   {const v=[A(-1,0,1),A(1,0,1),A(1,1,1),A(-1,1,1)];g.q(d>0?v:v.reverse(),acb)}
   for(const k of [0,1]){const v=[A(-1,k,0),A(1,k,0),A(1,k,1),A(-1,k,1)];g.q((k===0)===(d>0)?v:v.reverse(),acb)}
   if(!q.cab||d<0){
    B(-.62,.62,1.08,3.32,d*9.89,d*10.165,bk);
   }
  }
  if(t==='EP'){
   B(-.82,.82,3.62,3.99,6.4,9.75,dk);
   rod([0,4,7.39],[0,4.47,8.64],.046,fr2);
   rod([0,4.47,8.64],[0,5,7.14],.03,fr2);
   rod([-.76,5,7.14],[.76,5,7.14],.032,bk);
  }
  if(q.cab){
   const v=coupled?10.165:10.31;
   for(const e of [-1,1])B(e*.48,e*.615,1.24,3.4,9.83,v,fg);
   B(-.6,.6,3.24,3.43,9.83,v,fg);
   B(-.315,.315,3.56,3.855,9.57,9.94,li8(0x385a98));
   B(-1.38,1.38,.17,1,9.54,9.87,bk);
   for(const e of [-1,1]){const f=v=>g.q(e>0?v:v.reverse(),li8(0xeab226));
    for(const u of [0,.49])f([[e*u,.17,9.92],[e*(u+.225),.17,9.92],[e*(u+.44),.44,9.92],[e*(u+.215),.44,9.92]]);
    f([[e*1.10,.55,9.92],[e*1.38,.81,9.92],[e*1.38,1,9.92],[e*1.10,.77,9.92]])}
   // 遠景也留燈座和頭燈箱的顏色，接近時不會跳色
   for(const e of [-1,1]){g.dz(e*.8,1.67,9.8,9.92,.115,wt,wt,6);g.dz(e*1.1,1.67,9.7,9.88,.07,li8(0x3a1018),li8(0x3a1018),6)}
  }
  return g.geo();
 }
 function car(t,coupled=false){
  if(paintingTile)paintingTile.has5=true;else X5.keep=true;
  const id=t+(coupled?'+':'');
  if(cache[id])return cache[id].clone();
  const q=Q5[t],L=L5-(q.cab?N5:0),g=new THREE.Group;
  function add(geometry,material,name='',shadow=false){
   const m=new THREE.Mesh(geometry,material);m.name=name;m.castShadow=shadow;g.add(m);return m;
  }
  const sideMat=e=>mat('body'+t+e,()=>LAMB({map:side(t,e),alphaTest:.5}));
  const tube=add(mesh('tube'+L,()=>{
   const body=tubeGeo(L,'emu500');
   // 駕駛室前窗後不可保留原車體封板。
   if(q.cab){
    const {position,normal}=body.attributes,I=body.index,roof=body.groups[2],indices=[];
    for(let i=0;i<I.count;i+=3){
     const j=I.getX(i);
     if(normal.getZ(j)>.99&&position.getZ(j)>0)continue;
     indices.push(j,I.getX(i+1),I.getX(i+2));
    }
    roof.count=indices.length-roof.start;body.setIndex(indices);
   }
   return body;
  }),
   [sideMat(1),mat('roof',()=>LAMB({color:0x69645d})),sideMat(-1)],'',true);
  tube.position.z=q.cab?-N5/2:0;
  // 玻璃位在開口內側，客室視角另有內層窗框。車頂和門邊保留不透明。
  const panes=[];
  for(const e of [-1,1]){
   const pane=(z,b,y0,y1)=>panes.push(panel(e*1.402,z+e*b,z-e*b,y0,y1));
   for(const [z,k]of X5.windowsOf(t))pane(z,k===2?.305:.62,k===2?2.35:2.18,k===2?2.77:2.92);
   if(q.cab)pane(e>0?9.035:8.925,e>0?.445:.57,2.2,2.94);
   for(const s of [-1,1]){
    const m=add(mesh('leaf'+e+s,()=>doorGeo(e,s)),mat('leaf'+s,()=>{
     const m=LAMB({map:leaf(s),side:THREE.DoubleSide,transparent:true,alphaTest:.08});
     m.onBeforeCompile=shader=>{
      shader.uniforms.inner5={value:X5.innerLeaf(0).map};
      shader.fragmentShader='uniform sampler2D inner5;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       if(gl_FrontFacing)diffuseColor*=texture2D(map,vMapUv);
       else{
        vec2 uv5=vec2(${s>0?'vMapUv.x':'1.-vMapUv.x'},(vMapUv.y*1.97-.01)/1.84);
        vec4 face5=texture2D(inner5,uv5);
        diffuseColor*=mix(vec4(.07,.12,.15,.42),face5,face5.a);
       }`);
     };
     m.customProgramCacheKey=()=>'door5'+s;
     m.forceSinglePass=true;return m;
    }),'dr');
    m.userData={e,s:-e*s};
   }
  }
  add(mesh('windows'+q.cab,()=>quads8(panes)),mat('glass',()=>new THREE.MeshBasicMaterial({
   color:0x101922,transparent:true,opacity:.64,depthWrite:false
  })),'glass');
  add(mesh('cabin'+t,()=>shell(t)),mat('cabin',()=>new THREE.MeshBasicMaterial({vertexColors:true})),'sh');
  if(q.cab){
   const [ng,nt]=noseGeo(NOSE.emu500);
   // 保留轉角密度，直立窗帶不必每 6 公分切一次。
   const frontMesh=mesh('nose',()=>{
    const pos=ng.attributes.position,cols=49;
    if(pos.count!==cols*37+1)return ng;
    const rows=[0,3,9,15,21,25,26,27,28,29,30,31,32,33,34,35,36],index=[];
    const u=[0,1,2,3,4,5,6,8,11,16,24,32,37,40,42,43,44,45,46,47,48];
    for(let j=1;j<rows.length;j++)for(let i=1;i<u.length;i++){
     const a=rows[j-1]*cols,b=rows[j]*cols,l=u[i-1],r=u[i];
     index.push(a+l,a+r,b+l,a+r,b+r,b+l);
    }
    for(let i=1;i<u.length;i++)index.push(pos.count-1,u[i],u[i-1]);
    ng.setIndex(index);
    return ng;
   });
   const m=add(frontMesh,mat('front',()=>{
    const ctx=nt.image.getContext('2d'),p=ctx.getImageData(0,0,nt.image.width,nt.image.height);
    for(let i=0;i<p.data.length;i+=4){
     if(p.data[i]===36&&p.data[i+1]===54&&p.data[i+2]===67)p.data[i+3]=148;
    }
    ctx.putImageData(p,0,0);
    return new THREE.MeshPhongMaterial({map:nt,specular:0x35383c,shininess:32,transparent:true});
   }),'',true);
   m.position.z=L5/2-N5;
  }
  UMAT??=LAMB({vertexColors:true});
  const G=mk(),D=mk();
  under(G,D,t);pipe5(G,D,t);roof(G,D,t);doors(G,D,t);
  end5(G,D,-L5/2,-1);
  if(q.cab)front(G,D,coupled);else end5(G,D,L5/2,1);
  add(mesh('base'+id,()=>G.geo()),UMAT,'chassis',true);
  add(mesh('far'+id,()=>far(t,coupled)),UMAT,'far',true).visible=false;
  add(mesh('detail'+id,()=>D.geo()),UMAT,'near').visible=false;
  g.userData={L:L5,key:'emu500',t5:t,coupled};
  cache[id]=g;
  return g.clone();
 }
 // 車號、皮重與發光字共用每列一張圖。側面第幾車、Car n 已有實拍，紅字頁不補猜。
 const W=1024,H=1280;
 // 前窗號牌逐組照正面照片排：字中心在牌寬的比例、粗細、字高、紅色。沒拍到的編組用最常見的緊排款，屬推定。
 const tight=[.075,.23,.39,.545,.73,.9],plates={
  EMC544:[[.07,.22,.39,.545,.72,.89]],EMC505:[[.07,.23,.39,.54,.725,.90],800],EMC520:[[.08,.235,.39,.54,.72,.90]],EMC518:[[.08,.23,.39,.545,.74,.91]],
  EMC510:[[.09,.27,.44,.65,.795,.90],500,46,'#cf4a2a'],EMC522:[[.10,.26,.42,.61,.75,.885],500,46],EMC566:[[.09,.26,.42,.62,.765,.9],500,46],
  EM511:[[.08,.28,.48,.70,.90],800],EM545:[[.08,.30,.52,.71,.90]],EM557:[[.10,.28,.55,.71,.87],600]};
 // 貫通門廠牌銘板：EMC520、EM511 實拍只剩白底。其餘有拍到的都在，未拍到的編組依多數推定保留。
 const bare=new Set(['EMC520','EM511']);
 function frontLabels(ctx){
  ctx.save();ctx.translate(0,1140);
  const box=(a,b,w,h,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(a,b,w,h,r);ctx.fill()};
  // 1230b_08，黃標可辨認向上箭頭與閃電，細字不補。
  box(3,2,76,132,4,'#684d17');box(6,4,70,128,3,'#dba010');
  ctx.fillStyle='#ab2712';
  for(const shape of [[[40,8],[54,19],[46,19],[46,26],[34,26],[34,19],[26,19]],[[35,44],[47,44],[33,75],[66,69],[19,112],[44,82],[19,85]]]){
   ctx.beginPath();for(const a of shape)ctx.lineTo(...a);ctx.closePath();ctx.fill();
  }
  box(96,4,280,123,58,'#181921');box(106,14,260,103,48,'#c8c7b2');
  ctx.fillStyle='#343b40';ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.font='500 72px '+LCF8;ctx.fillText('區間車',236,67,214);
  // 字句、迴轉箭頭和紅色把手照實車近照
  ctx.translate(402,2);ctx.fillStyle=ctx.strokeStyle='#b3302a';ctx.textAlign='left';ctx.font='600 23px '+LCF8;
  ctx.fillText('旋轉把手即可手動開門',2,16,216);ctx.fillText('限緊急時用，違者受罰',2,46,216);
  ctx.lineWidth=9;ctx.beginPath();ctx.arc(256,29,18,-1.5,1.9);ctx.stroke();ctx.beginPath();ctx.moveTo(243,31);ctx.lineTo(246,59);ctx.lineTo(222,47);ctx.closePath();ctx.fill();
  box(212,62,76,74,8,'#8d8981');box(215,65,70,68,7,'#b5b1a8');ctx.fillStyle='#3a3632';ctx.beginPath();ctx.arc(250,99,28,0,7);ctx.fill();
  box(243,73,14,52,7,'#c9281f');ctx.fillStyle='#c9281f';ctx.beginPath();ctx.arc(250,99,11,0,7);ctx.fill();
  ctx.restore();
 }
 function plate(ctx,i,t,no){
  const id=t+no,[at,wt=700,size=50,col='#b3232a']=plates[id]??[t==='EMC'?tight:[.08,.28,.5,.7,.9]];
  ctx.fillStyle='#f4f2ea';ctx.fillRect(1,155,254,62);
  ctx.strokeStyle='#c9c6bb';ctx.lineWidth=1.5;ctx.strokeRect(2,156,252,60);
  ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=wt+' '+size+'px Arial,sans-serif';
  [...id].forEach((c,k)=>ctx.fillText(c,at[k]*256,188,c==='M'?42:36));
  ctx.textBaseline='alphabetic';
  if(bare.has(id))return;
  // 桶形銘板。看得清的只有廠名、年份、產地，中間兩行小字不畫。
  ctx.save();ctx.setTransform(1,0,0,1,Math.floor(i/2)*256,1024);
  ctx.beginPath();ctx.moveTo(26,20);ctx.quadraticCurveTo(128,-10,230,20);ctx.quadraticCurveTo(246,28,250,57);ctx.quadraticCurveTo(246,86,230,94);
  ctx.quadraticCurveTo(128,124,26,94);ctx.quadraticCurveTo(10,86,6,57);ctx.quadraticCurveTo(10,28,26,20);ctx.closePath();
  ctx.fillStyle='#25324a';ctx.fill();ctx.strokeStyle='#59606a';ctx.lineWidth=4;ctx.stroke();
  ctx.fillStyle='#8f959b';ctx.textAlign='center';ctx.font='700 40px Arial';ctx.fillText('DAEWOO',128,64,196);
  ctx.font='600 15px Arial';ctx.fillText('1995',128,85);ctx.fillText('SEOUL KOREA',128,101,110);
  for(const x of [16,240]){ctx.beginPath();ctx.arc(x,57,3.5,0,7);ctx.fill()}
  ctx.restore();
 }
 function labels(r){
  const tx=ctex(W,H,()=>{});tx.anisotropy=mob?2:4;
  const m=r.label5=new THREE.MeshBasicMaterial({map:tx,alphaTest:.28,toneMapped:false});
  r.cars.forEach((c,i)=>{
   const t=c.userData.t5,q=Q5[t],x=i%4*256,y=(i>>2)*512;
   const g=mesh('id'+i+t,()=>{
    const A=[];
    for(const e of [-1,1]){
     const at=(u,b,a,h,box)=>A.push([panel(e*1.431,-e*(u-b/2),-e*(u+b/2),a,a+h),box]);
     at(1.965,.715,1.36,.14,[x,y,256,52]);
     at(1.96,.49,3.208,.14,[x,y+64,256,80]);
     if(e===q.a){
      if(t!=='ET')at(q.cab&&e===-1?9.03:9.47,.46,1.012,.22,[x,y+224,256,128]);
      at(q.cab&&e===1?-8.87:-9.42,.41,1.015,.111,[x,y+364,256,64]);
      if(q.cab)at(-e*9.12,.208,1.32,.089,[x,y+436,172,72]);
     }
     // 車側緊急開門把手：車長門後方、百葉左側（EMC564 左側實拍，EM 同側推定）
     if(q.cab&&e===1)for(const u of [-7.07,3.62])at(u,.47,1.236,.22,[402,1142,294,138]);
    }
    if(q.cab){
     const p=(u,v)=>{const a=-1.18+u*.455;return[a,v,skin5(a,v)+.02]};
     // 號牌在前窗左上角。黃色高壓標誌跨過上緣折面，分段貼才不會陷進車體。
     const label=(a,b,y,h,[X,Y,w_,h_],o=.018)=>{
      const point=(x,v)=>[x,v,skin5(x,v)+o],ys=[y,...[3.25,3.3,3.36].filter(v=>v>y+.01&&v<y+h-.01),y+h];
      for(let i=1;i<ys.length;i++){
       const u=ys[i-1],v=ys[i],t0=Y+h_*(y+h-v)/h,t1=Y+h_*(y+h-u)/h;
       A.push([[point(a,u),point(b,u),point(b,v),point(a,v)],[X,t0,w_,t1-t0]]);
      }
     };
     label(-.197,.197,1.985,.19,[Math.floor(i/2)*256,1024,256,114]);
     label(.812,1.096,3.275,.135,[96,1144,280,123]);
     for(const e of [-1,1])label(e*.70-.064,e*.70+.064,3.20,.212,[2,1142,78,134]);
     for(let j=0;j<4;j++)A.push([[p(j/4,2.868),p((j+1)/4,2.868),p((j+1)/4,2.978),p(j/4,2.978)],[x+64*j,y+154,64,64]]);
    }
    return uv8(A,W,H);
   });
   // 共用數字位置網格，該列專屬材質併入附屬物釋放清單。
   g.keep=1;
   const face=new THREE.Mesh(g,m);face.name='label5';c.add(face);r.lights.push(face);
  });
 }
 const carDots={};
 function paint(r,I){
  const en=Math.floor((I.t||0)/3)%2,key=[I.set,I.set2,en].join();
  if(r.page5===key)return;
  r.page5=key;
  const map=r.label5.map,ctx=map.image.getContext('2d');
  ctx.clearRect(0,0,W,H);frontLabels(ctx);
  r.cars.forEach((c,i)=>{
   const n=r.k5==='S'?i+1:r.cars.length-i,t=c.userData.t5,q=Q5[t],no=n>4?I.set2:I.set;
   const x=(i%4)*256,y=(i>>2)*512;
   ctx.save();ctx.translate(x,y);ctx.fillStyle='#243275';ctx.textAlign='center';
   const text=(txt,x,y,size,max)=>{ctx.font='500 '+size+'px Arial,sans-serif';ctx.fillText(txt,x,y,max)};
   const a=t==='EMC'?110:100;
   text('45',a-64,41,24,35);text(t,a-12,41,32,70);text(no,a+72,41,44,95);
   const dots=carDots[n+':'+en]??=X9.dots(64,20,p=>p(en?'Car '+n:'第'+n+'車',32,10,18,'#52fc69',700,60));
   ctx.drawImage(dots,0,64);
   if(q.cab){
    plate(ctx,i,t,no);
    ctx.fillStyle='#f1eee9';ctx.fillRect(0,436,172,72);ctx.fillStyle='#334584';text('ATP',86,492,61,155);
   }
   ctx.fillStyle='#303957';
   text('形式 500',128,252,26,244);text('皮重 '+q.tare+' 公噸',128,282,25,244);
   text('重 45',128,312,25,244);text('空 40',128,341,25,244);
   // 12、16 能辨讀的銘文，與優化後實際排椅數分開處理
   if(t==='EMC'||t==='EP'){text('座位 60',128,391,29,248);text('立位 120',128,422,29,248)}
   ctx.restore();
   c.userData.car5=n;c.userData.set5=no;
  });
  map.needsUpdate=true;
 }
 const oldCar=carOf,oldTrain=train,oldSet=trainOf,oldGlow=glowT;
 carOf=function(k,h,p,...args){
  if(k!=='emu500')return oldCar(k,h,p,...args);
  const pos=args[0];
  if(!pos?.park5)return car(h?'EMC':p?'EP':'ET');
  const {i,n}=pos,j=i%4;
  return car(X5.types[j],(j===0&&i>0)||(j===3&&i<n-1));
 };
 X5.park=(i,n)=>parkedCar('emu500',0,0,{park5:true,i,n});
 trainOf=function(type,opt={}){
  if(type!=='emu500'&&type!=='emu500s')return oldSet(type,opt);
  const n=opt.n||(type==='emu500s'?4:8),cars=[],pitch=L5+X5.gap;
  for(let i=0;i<n;i++){
   const j=i%4,t=X5.types[opt.k5==='N'?3-j:j],c=car(t,(j===0&&i>0)||(j===3&&i<n-1));
   Object.assign(c.userData,{d:pitch*i+L5/2,flip:j>1});
   cars.push(c);
  }
  return {type,cars,len:n*pitch-X5.gap};
 };
 train=function(slot,key,opt={}){
  if(!/^emu500/.test(key))return oldTrain(slot,key,opt);
  const k=slot==='on'||slot==='on2'?(st.k==='S'?'N':'S'):st.k;
  const prev=TR_.get(slot),n=opt.n||(key.startsWith('emu500s')?4:8);
  if(prev&&prev.key===key&&(prev.k5!==k||prev.cars.length!==n)){releaseTrain(prev);TR_.delete(slot)}
  const r=oldTrain(slot,key,{...opt,n,k5:k});
  if(!r.label5){r.k5=k;labels(r)}
  return r;
 };
 X5.tick=(r,I)=>{
  paint(r,I);
  for(const c of r.cars){
   const sd=c.userData.flip?-I.dr:I.dr;
   const dist=c.position.distanceToSquared(cam.position),close=dist<(mob?32:60)**2;
   const full=dist<(mob?40:75)**2;
   for(const m of c.children){
    if(m.name==='near')m.visible=close;
    if(m.name==='chassis')m.visible=full;
    if(m.name==='far')m.visible=!full;
    if(m.name==='dr')m.position.z=m.userData.e===sd?m.userData.s*X5.half*I.op:0;
   }
  }
 };
 glowT=function(o){
  oldGlow(o);
  for(const [slot,f]of [['me',o.self],['on',o.onc],['on2',o.onc2],['ov',o.ovt],['wt',o.wt]]){
   if(!f?.l5)continue;
   const r=TR_.get(slot);if(r?.label5)X5.tick(r,f.l5);
  }
 };
 X5.free=tile=>{
  if(X5.keep)return;
  for(const t of TILES.values())if(t!==tile&&t.has5)return;
  for(const k in geo){geo[k].dispose();delete geo[k]}
  for(const k in mats){mats[k].map?.dispose();mats[k].dispose();delete mats[k]}
  for(const k in cache)delete cache[k];
  // 著色器也會為停放車申請內側門板。客室從未啟用時，最後一塊圖磚一併歸還。
  if(!IN5S.size&&T8M.i5leaf0){
   const door=T8M.i5leaf0;
   delete T8M.i5leaf0;
   door.map.dispose();door.dispose();
  }
  NOSE.emu500.cache=null;
 };
}
