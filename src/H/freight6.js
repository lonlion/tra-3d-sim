// 篷車 35C21000～25000、水泥斗車 P35CH2800、2100（尺寸都是照片反推的，見 ref/freight.json）
{const{K,def,bogie,coupler,brakeWheel,airgear,pipe,grab,word,run,ART,cell,cc,W,KK,IRON,DARK,TYPES,fit,shd}=FRT;
 // ---- 篷車 35C21000～25000：同一個車體（懂車的人說外觀沒差），只換車號、形式、皮重 ----
 // 2026-12-30 重量：23055、25021、25003、25047 四張照片反推相機（軸距 1.65 m 當尺）。車頂是三角形：中間屋脊 3.60，兩邊直斜到靠近車側 3.45，邊緣才收小圓角
 const boxc=o=>{const k=K(),d=K(),l=K(),h=6.62,hw=1.38,yB=.85,yE=3.36,yR=3.6,L=14.2,bc=9.63,c=o.body,cr=o.rib,ho=h+.012;
  // 車頂斷面（從 +x 側到 -x 側）：車側 → 圓角 → 直斜面 → 屋脊 → 直斜面
  const hf=[[hw,yE],[hw-.02,yE+.052],[hw-.06,yE+.082],[hw-.12,yE+.1]],RP=[...hf,[0,yR],...hf.map(([x,y])=>[-x,y]).reverse()],RL=[[hw,yE],[hw-.09,yE+.095],[0,yR],[-hw+.09,yE+.095],[-hw,yE]];
  const d1=-4.4,d2=-2.32,d3=2.4,d4=4.46;
  for(const[q,V]of[[k,RP],[l,RL]])for(let i=1;i<V.length;i++){const[a,b]=[V[i-1],V[i]];q.Q([a[0],a[1],-ho],[a[0],a[1],ho],[b[0],b[1],ho],[b[0],b[1],-ho],a[0]&&b[0]?c:o.roof)}
  for(const z of[-5.3,-4,-2.65,-1.33,0,1.33,2.65,4,5.3])for(const u of[-1,1])k.Q([u*(hw-.12),yE+.104,z-.025],[u*(hw-.12),yE+.104,z+.025],[0,yR+.004,z+.025],[0,yR+.004,z-.025],o.seam);
  for(const e of[-1,1]){const Z=s=>-e*s,bx=(q,a,b,y0,y1,x0,x1,col)=>q.B(e*(hw+x0),e*(hw+x1),y0,y1,Z(a),Z(b),col);
   k.Q([e*hw,yB,-h],[e*hw,yB,h],[e*hw,yE,h],[e*hw,yE,-h],c);l.Q([e*hw,yB-.05,-h],[e*hw,yB-.05,h],[e*hw,yE,h],[e*hw,yE,-h],c);
   for(const s of[-5.5,-1.15,0,1.15,5.5])k.Q([e*(hw+.003),yB+.02,Z(s)-.006],[e*(hw+.003),yB+.02,Z(s)+.006],[e*(hw+.003),yE-.02,Z(s)+.006],[e*(hw+.003),yE-.02,Z(s)-.006],o.seam);k.Q([e*(hw+.003),yE-.01,-h],[e*(hw+.003),yE-.01,h],[e*(hw+.003),yE+.002,h],[e*(hw+.003),yE+.002,-h],o.seam);
   // 上面的門軌（長條）、一排螺栓、下面的門軌
   bx(k,-4.64,4.72,3.17,3.24,0,.075,cr);bx(k,-4.64,4.72,3.24,3.27,0,.03,cr);for(let s=-4.5;s<4.65;s+=.305)bx(d,s-.025,s+.025,3.275,3.315,0,.03,cr);bx(k,d1-.05,d2+.05,yB+.03,yB+.075,0,.07,cr);bx(k,d3-.05,d4+.05,yB+.03,yB+.075,0,.07,cr);
   for(const s of[-1.75,-.95,.85,1.7,-3.4,3.4])bx(d,s-.05,s+.05,yB+.02,yB+.07,0,.05,cr);
   for(const[a,b,u]of[[d1,d2,-1],[d3,d4,1]]){// 兩扇門：兩支橫條、中間一道縫、四周包邊、吊輪、外側的門鎖桿
    bx(k,a,b,yB+.08,3.17,0,.05,c);for(const y of[1.77,2.53])bx(k,a+.02,b-.02,y-.02,y+.02,.05,.08,o.bar);bx(d,a+.03,b-.03,2.145,2.153,.05,.054,o.seam);for(const s of[a+.02,b-.02])bx(k,s-.018,s+.018,yB+.08,3.17,.05,.066,cr);bx(k,a,b,yB+.08,yB+.13,.05,.066,cr);l.Q([e*(hw+.02),1.75,Z(a)],[e*(hw+.02),1.75,Z(b)],[e*(hw+.02),1.79,Z(b)],[e*(hw+.02),1.79,Z(a)],o.bar);l.Q([e*(hw+.02),2.51,Z(a)],[e*(hw+.02),2.51,Z(b)],[e*(hw+.02),2.55,Z(b)],[e*(hw+.02),2.55,Z(a)],o.bar);
    for(const s of[a+.07,b-.07]){bx(d,s-.045,s+.045,3.02,3.33,.075,.1,cr);bx(d,s-.03,s+.03,3.08,3.16,.1,.115,o.bar)}
    const z=u<0?a-.09:b+.09;d.R([e*(hw+.05),yB+.12,Z(z)],[e*(hw+.05),3.15,Z(z)],.036,cr);for(const y of[1.12,1.52,2.0,2.62,3.0])bx(d,z-.06,z+.06,y-.03,y+.03,0,.08,cr);bx(d,Math.min(z,z-u*.2),Math.max(z,z-u*.2),1.46,1.5,.05,.09,cr);d.R([e*(hw+.03),yB,Z(z-u*.02)],[e*(hw+.03),.52,Z(z-u*.02)],.03,cr);
    d.L([[e*(hw-.02),yB,Z(z+u*.02)],[e*(hw-.02),.5,Z(z+u*.02)],[e*(hw-.02),.5,Z(z-u*.36)],[e*(hw-.02),yB,Z(z-u*.36)]],.024,cr)}
   l.Q([e*(hw+.02),3.17,-4.72],[e*(hw+.02),3.17,4.68],[e*(hw+.02),3.25,4.68],[e*(hw+.02),3.25,-4.72],cr);
   // 名牌下面的兩個票插框
   for(const[a,b]of[[-.24,.04],[.09,.27],e<0?[6.15,6.29]:[6.0,6.16]]){const y0=a>5?1.26:1.17,y1=a>5?1.43:1.38;for(const[p,q,r,t]of[[a,b,y0,y0+.02],[a,b,y1-.02,y1],[a,a+.02,y0,y1],[b-.02,b,y0,y1]])bx(d,p,q,r,t,0,.025,o.bar)}
   // ①側右端：兩支直扶手、上面一支橫桿、下面踏階（24003、25011、25021 三張都有，②側三張都沒有）
   if(e<0){for(const s of[6.1,6.38])d.L([[e*hw,1.16,Z(s)],[e*(hw+.06),1.16,Z(s)],[e*(hw+.06),1.94,Z(s)],[e*hw,1.94,Z(s)]],.026,0xe6e4dd);d.L([[e*hw,2.05,Z(6.09)],[e*(hw+.06),2.05,Z(6.09)],[e*(hw+.06),2.05,Z(6.4)],[e*hw,2.05,Z(6.4)]],.026,0xe6e4dd);for(const s of[6.05,6.4])d.B(e*(hw-.12),e*(hw-.08),.36,yB,Z(s)-.035,Z(s)+.035,cr);d.B(e*(hw-.2),e*(hw+.02),.34,.375,Z(5.95),Z(6.52),cr)}
   bx(k,-h,h,yB-.06,yB,-.1,-.02,cr)}
  const E=V=>z=>[[-hw,yB,z],[hw,yB,z],...V.map(([x,y])=>[x,y,z])];
  for(const a of[-1,1]){const z=a*h,F=(x,y,off=0)=>[a*x,y,a*(h+off)],by=(q,x0,x1,y0,y1,o1,col)=>q.B(Math.min(a*x0,a*x1),Math.max(a*x0,a*x1),y0,y1,Math.min(z,z+a*o1),Math.max(z,z+a*o1),col);// x＝面對車端往右
   k.F(E(RP)(z),o.end);l.F(E(RL)(z),o.end);
   for(const y of[2.1,3.3])k.Q(F(-hw+.02,y,.004),F(hw-.02,y,.004),F(hw-.02,y+.014,.004),F(-hw+.02,y+.014,.004),o.seam);
   // 屋脊正下方的小斜蓋：上窄下寬、往下往外張
   {const T=[F(-.2,3.49,.07),F(.2,3.49,.07)],B=[F(-.34,3.22,.21),F(.34,3.22,.21)],T0=[F(-.2,3.51),F(.2,3.51)],B0=[F(-.34,3.22),F(.34,3.22)];for(const q of[k,l]){q.Q(T[0],T[1],B[1],B[0],o.hood);for(const i of[0,1])q.F([T0[i],T[i],B[i],B0[i]],o.hood)}k.Q(T0[0],T0[1],T[1],T[0],o.hood);k.Q(B0[0],B0[1],B[1],B[0],0x141517)}
   // 手軔輪那一端（23055）中間多一支從蓋子到底的直立箱；另一端是平的
   if(a>0)for(const q of[k,l]){by(q,-.42,.42,.98,3.22,.13,o.end)}
   const q0=a>0?.13:0;d.R(F(-.4,2.0,q0+.09),F(.4,2.0,q0+.09),.024,o.bar);for(const x of[-.38,.38])d.R(F(x,2.0,q0),F(x,2.0,q0+.09),.024,o.bar);
   // 兩角：黑扶手、白把手（解連結器用）、小踏板
   for(const u of[-1,1]){const x=u*1.24;d.R(F(x,1.23,.1),F(x,1.78,.1),.026,o.bar);for(const y of[1.23,1.78])d.R(F(x,y),F(x,y,.1),.026,o.bar);by(d,u*.82,u*1.14,1.07,1.1,.2,cr);by(d,u*.96-.02,u*.96+.02,1.17,1.34,.05,0xe8e6de);by(d,u*.96-.02,u*.96+.07,1.13,1.17,.05,0xe8e6de)}
   if(a>0)by(d,.6,.8,1.36,1.52,.16,cr);
   k.B(-hw,hw,.72,yB+.05,Math.min(z,z-a*.08),Math.max(z,z-a*.08),cr);by(k,-1.1,1.1,.74,.94,.14,cr);coupler(k,d,a*L/2,a,{c:0x302f2e});k.B(-1.05,1.05,.62,.78,a*bc/2-.18,a*bc/2+.18,cr);bogie(k,d,a*bc/2,{c:o.bg,wc:o.wc});l.B(-.12,.12,.76,1.0,Math.min(z,a*L/2),Math.max(z,a*L/2),0x2c2b2a);bogie(l,null,a*bc/2,{lo:1,c:o.bg})}
  brakeWheel(d,'z',-.86,1.6,h+.3,.27,0xdedcd4);d.R([-.86,1.6,h],[-.86,1.6,h+.3],.04,IRON);d.R([-.86,.95,h+.05],[-.86,1.6,h+.05],.05,cr);
  k.B(-.18,.18,.56,yB,-h,h,0x232323);for(const z of[-3,-1,1,3])k.B(-hw+.06,hw-.06,yB-.14,yB,z-.05,z+.05,0x232323);k.Q([-hw,yB,-h],[hw,yB,-h],[hw,yB,h],[-hw,yB,h],0x232323);k.Y('z',.62,.62,-.68,.19,1.15,0x2b2a29,14,3);airgear(k,d,-1.6,{c:0x2b2a29,y:.56});pipe(d,2*h,.6);
  for(const q of[k,d,l])q.tint(0x7d776b,(x,y)=>y<yB?.06:.02);return{hi:k,near:d,lo:l,X:()=>hw+.006}};
 // 車號、形式的大小照 23055、25003 量；整段文字拉到照片上的寬度
 const cDec=(t,no,e)=>{const T=TYPES[t],L=[],put=(r,s,y)=>L.push([r,s,y,e]),F1=(t,h,w,s,y,c=W)=>L.push(...fit(t,h,w,s,y,e,c));
  if(T.tare)put(word(`皮重${T.tare.toFixed(2)}公噸`,.095,W),-5.95,1.565);put(word(T.form<25000?'載重 35 公噸':'載重35.00公噸',.095,W),-5.95,1.425);if(e<0)put(ART.c1(W),-5.65,.98);
  if(no){F1('35C',.145,.33,-.08,1.715);F1(''+no,.215,.78,.07,1.525);if(e>0){F1('35C',.09,.2,5.83,.93);F1(''+no,.165,.56,6.23,.945)}else{F1('35C',.085,.18,5.88,.935);F1(''+no,.155,.5,6.245,.945)}}F1(T.form<24000&&T.form>=23000?'ㄍㄍㄚ':'ㄍㄍㄚㄉ',.08,T.form<24000&&T.form>=23000?.22:.32,T.form<24000&&T.form>=23000?.24:.32,1.715);
  if(T.wt){put(word('重'+T.wt[0],.085,W),.03,1.09);put(word('空'+T.wt[1],.085,W),.03,.99)}const G='#d8c98a';
  // ②側照 23055、25003、25047；①側（有白扶手）照 24003、25011、25021。軸蓋：24003、25003、25011 是紅色，23055、25021 沒塗
  if(e>0){put(word('形式'+T.form,.09,W),6.1,1.72);put(ART.insq(W),6.36,1.345);put(ART.c2(W),5.62,.945);put(ART.tkt('#e4e3df',.05,.075),5.945,1.43);put(ART.mini(W),5.93,1.3);put(ART.bow(G),5.925,1.19)}
  else{F1('形式'+T.form,.09,.42,5.86,1.69);put(ART.insq(W),6.33,1.305);put(ART.tkt('#e4e3df',.05,.075),6.015,1.375);put(ART.mini(W),5.99,1.265);put(ART.bow(G),5.99,1.165)}
  if(T.form>=24000&&no!=25021)for(const x of FRT.axl(9.63,0,1.386,'#a8382c')(e))L.push(x);return L};
 const BX={body:0x3f4147,rib:0x383a40,bar:0x5a5d64,seam:0x2b2c31,roof:0x55565a,end:0x48484b,hood:0x3a3b3f,bg:0x363432,wc:0x32302f};
 for(const[f,no,tare,wt]of[[21000,[21001,21425],18.4,[54,18]],[22000,null,0,null],[23000,[23001,23060],18.4,[54,19]],[24000,[24001,24050],19,[54,19]],[25000,[25001,25050],19,[54,19]]])def('35C'+f,{kind:'boxc',cat:'篷車',name:'35C'+f+' 篷車',form:f,L:14.2,geo:'35C',make:()=>boxc(BX),decals:cDec,no,tare,cap:35,wt});

 // ---- 水泥斗車 P35CH：整條圓弧頂、直肋、車端每邊往下外張約 6.5 度、三個人孔、中間出料箱 ----
 // 2026-12-30 重量：2800 用 2809、2802、2810 三張，2100 用 2106、2119 兩張，一起反推相機（軸距 1.65 m 當尺，平均誤差約 1.5 px）。兩型的數字各量各的
 // hb 車身下緣半長、dt 上緣往內退、rib 直肋位置（從那一側看、往右為正）
 const CEM={2800:{hb:4.4,dt:.235,wb:1.38,wt:1.335,yB:.83,yE:2.87,yR:3.28,rib:[-3.39,-2.8,-2.2,-1.61,-1.02,-.43,.44,1.03,1.61,2.2,2.8,3.4],rw:.028,rd:.06,man:[-2.45,.02,2.5],p1:[-.43,.45,1.72,2.06],p2:[-1.02,1.04,1.365,1.72]},
  2100:{hb:4.34,dt:.225,wb:1.36,wt:1.345,yB:.854,yE:2.887,yR:3.26,rib:[-3.68,-2.93,-2.17,-1.55,-.92,-.3,.3,.91,1.54,2.16,2.92,3.67],rw:.036,rd:.055,man:[-2.46,.04,2.45],p1:[-.455,.455,1.72,2.08],p2:[-.935,.935,1.37,1.72]}};
 const CL=10.9,CBC=6.95,CPF=5.04;
 // 亞洲水泥：斷開的圓圈，裡面是水泥窯和高塔（看 2106 重畫的近似圖）
 const acc=(h,c)=>cell('acc3'+h+c,h,h,g=>{g.scale(h,h);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=.05;for(let i=0;i<4;i++){g.beginPath();g.arc(.5,.5,.465,i*1.5708+.05,i*1.5708+1.52);g.stroke()}const P=p=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};P([[.17,.5],[.24,.4],[.33,.4],[.38,.33],[.58,.33],[.58,.4],[.62,.4],[.63,.12],[.77,.12],[.78,.5]]);P([[.18,.545],[.5,.545],[.5,.8],[.18,.6]]);P([[.53,.545],[.83,.545],[.83,.6],[.53,.8]]);g.lineWidth=.03;g.beginPath();g.moveTo(.13,.62);g.lineTo(.5,.87);g.lineTo(.87,.62);g.stroke()});
 const cem=(o,M)=>{const k=K(),d=K(),l=K(),{hb,dt,wb,wt,yB,yE,yR}=M,ht=hb-dt,hf=CPF,c=o.body,cr=o.rib,A2=M===CEM[2100],xs=y=>wb-(wb-wt)*(y-yB)/(yE-yB),zs=y=>hb-dt*(y-yB)/(yE-yB),NA=10,ar=n=>Array.from({length:n+1},(_,i)=>{const t=Math.PI*(i/n-.5)*.999,u=Math.sin(t);return[wt*u,yE+.03+(yR-yE-.03)*Math.pow(Math.cos(t),1.25)]}),AR=ar(NA),AL=ar(6);
  for(const e of[-1,1]){l.Q([e*wb,yB,-hb],[e*wb,yB,hb],[e*wt,yE,ht],[e*wt,yE,-ht],c);{const S=[null,...M.rib,null],h=(i,j)=>{const v=Math.sin((i+1)*12.9898+j*78.233+e*3.1)*43758.5453;return v-Math.floor(v)};for(let i=1;i<S.length;i++){const a0=S[i-1]??-hb,a1=S[i-1]??-ht,b0=S[i]??hb,b1=S[i]??ht;k.Q([e*wb,yB,-e*a0],[e*wb,yB,-e*b0],[e*wt,yE,-e*b1],[e*wt,yE,-e*a1],shd(c,.955+.075*h(i,0)));
   for(let j=0;j<5;j++){const s=a1+.06+(b1-a1-.12)*h(i,j+1),n=.12+1.5*h(i,j+7)**2,w=.01+.045*h(i,j+13)**2,y=yE-.03-n,mid=Math.abs(s)<.45;d.F([[e*(wt+.003),yE-.03,-e*(s-w)],[e*(wt+.003),yE-.03,-e*(s+w)],[e*(xs(y)+.003),y,-e*(s+w*.25)],[e*(xs(y)+.003),y,-e*(s-w*.25)]],shd(j%3?o.st1:o.st2,mid?.9:1))}}}
   k.B(e*(wt-.02),e*(wt+.035),yE-.02,yE+.03,-ht-.02,ht+.02,cr);k.B(e*(wb-.02),e*(wb+.012),yB-.015,yB+.02,-hb,hb,cr);k.B(e*xs(yB+.12),e*(xs(yB+.12)+.004),yB+.115,yB+.125,-hb+.06,hb-.06,cr);if(A2)k.B(e*(xs(2.6)),e*(xs(2.6)+.005),2.595,2.605,-zs(2.6),zs(2.6),cr);
   // 直肋：上下同一個 z，不跟著車端斜
   for(const s0 of M.rib){const z=-e*s0,w=M.rw,r=M.rd;for(const v of[-w,w])k.F([[e*wb,yB,z+v],[e*(wb+r),yB+.02,z+v],[e*(wt+r),yE-.03,z+v],[e*wt,yE,z+v]],cr);for(const v of[-w,w])k.Q([e*(wb+.004),yB+.02,z+v-.009],[e*(wb+.004),yB+.02,z+v+.009],[e*(wt+.004),yE-.02,z+v+.009],[e*(wt+.004),yE-.02,z+v-.009],o.line);k.Q([e*(wb+r),yB+.02,z-w],[e*(wb+r),yB+.02,z+w],[e*(wt+r),yE-.03,z+w],[e*(wt+r),yE-.03,z-w],c);l.Q([e*(wb+.03),yB,z-.03],[e*(wb+.03),yB,z+.03],[e*(wt+.03),yE,z+.03],[e*(wt+.03),yE,z-.03],cr)}
   // 車端角柱：寬的，跟車端一起斜
   for(const a of[-1,1]){const r=M.rd+.01,z=(y,i)=>a*(zs(y)-i);for(const v of[.0,.13])k.F([[e*wb,yB,z(yB,v)],[e*(wb+r),yB,z(yB,v)],[e*(wt+r),yE,z(yE,v)],[e*wt,yE,z(yE,v)]],cr);k.Q([e*(wb+r),yB,z(yB,.02)],[e*(wb+r),yB,z(yB,.13)],[e*(wt+r),yE,z(yE,.13)],[e*(wt+r),yE,z(yE,.02)],cr);k.Q([e*wb,yB,z(yB,-.02)],[e*(wb+r),yB,z(yB,.02)],[e*(wt+r),yE,z(yE,.02)],[e*wt,yE,z(yE,-.02)],c);k.Q([e*(wb+.004),yB+.02,z(yB,.135)],[e*(wb+.004),yB+.02,z(yB,.16)],[e*(wt+.004),yE-.02,z(yE,.16)],[e*(wt+.004),yE-.02,z(yE,.135)],o.line);l.Q([e*(wb+.03),yB,z(yB,0)],[e*(wb+.03),yB,z(yB,.12)],[e*(wt+.03),yE,z(yE,.12)],[e*(wt+.03),yE,z(yE,0)],cr)}
   // 名牌底板（貼在肋條外面）、檢查口框
   for(const[a,b,y0,y1]of[M.p1,M.p2]){const x=y=>e*(xs(y)+M.rd+.012),x0=y=>e*xs(y);for(const q of[k,l])q.Q([x(y0),y0,-e*a],[x(y0),y0,-e*b],[x(y1),y1,-e*b],[x(y1),y1,-e*a],o.pl);k.Q([x0(y1),y1,-e*a],[x0(y1),y1,-e*b],[x(y1),y1,-e*b],[x(y1),y1,-e*a],cr);k.Q([x0(y0),y0,-e*a],[x0(y0),y0,-e*b],[x(y0),y0,-e*b],[x(y0),y0,-e*a],cr);for(const u of[a,b])k.F([[x0(y0),y0,-e*u],[x(y0),y0,-e*u],[x(y1),y1,-e*u],[x0(y1),y1,-e*u]],cr)}
   const fr=(s,y,w,h)=>{for(const[a,b,y0,y1]of[[s-w/2,s+w/2,y-h/2,y-h/2+.025],[s-w/2,s+w/2,y+h/2-.025,y+h/2],[s-w/2,s-w/2+.025,y-h/2,y+h/2],[s+w/2-.025,s+w/2,y-h/2,y+h/2]])d.B(e*xs(y),e*(xs(y)+.03),y0,y1,-e*a,-e*b,o.fr);for(const u of[-1,1])for(const v of[-1,1])d.B(e*xs(y),e*(xs(y)+.02),y+v*h*.36-.018,y+v*h*.36+.018,-e*(s+u*(w/2)),-e*(s+u*(w/2+.028)),o.pl)};
   if(A2){fr(-.5,1.107,.29,.18);fr(.42,1.095,.18,.2);fr(4.05,1.32,.15,.18);d.B(e*xs(1.1),e*(xs(1.1)+.04),1.07,1.14,-e*3.79,-e*3.87,0xe9e9e4);d.B(e*xs(2.4),e*(xs(2.4)+.09),2.32,2.46,-.06,.06,0x8d8d88);d.B(e*xs(2.4),e*(xs(2.4)+.03),2.2,2.34,-.035,.035,0x9c9c97)}else{fr(-.75,1.09,.3,.18);fr(.72,1.09,.17,.2);fr(3.93,1.475,.17,.2);d.B(e*xs(1.2),e*(xs(1.2)+.04),1.17,1.24,-e*3.67,-e*3.75,0xe9e9e4)}
   // 平台：車端外面一塊，角上白色立桿、下面踏步
   for(const a of[-1,1]){d.L([[e*1.24,.8,a*4.98],[e*1.24,.3,a*4.98],[e*1.24,.3,a*4.66],[e*1.24,.8,a*4.66]],.028,cr);d.R([e*1.24,.55,a*4.98],[e*1.24,.55,a*4.66],.022,cr);d.R([e*1.3,.95,a*(hf-.12)],[e*1.3,1.56,a*(hf-.12)],.032,0xe3e1d9);k.B(e*1.27,e*1.36,.8,.98,a*hb,a*hf,o.end)}
   // 車頂走道：每一側都是從中間偏左一直到右端（2809、2810 兩側都看得到）
   {const z0=-e*-1.05,z1=-e*(A2?ht-.05:ht+.12),f=x=>{const u=Math.min(1,Math.abs(x)/wt);return yE+.03+(yR-yE-.03)*Math.pow(1-u*u,.625)};k.B(e*.42,e*.7,yR-.015,yR+.015,z0,z1,0x4a4a48);for(let i=0;i<=5;i++){const z=z0+(z1-z0)*(i+.03)/5.1;d.B(e*.66,e*.69,f(.68)-.02,yR-.01,z-.02,z+.02,cr)}}}
  // 車頂：圓弧從頭到尾一樣高，兩端直接是車端
  for(const[q,V]of[[k,AR],[l,AL]]){for(let i=1;i<V.length;i++)q.Q([V[i-1][0],V[i-1][1],-ht-.03],[V[i][0],V[i][1],-ht-.03],[V[i][0],V[i][1],ht+.03],[V[i-1][0],V[i-1][1],ht+.03],o.roof);
   for(const a of[-1,1]){q.Q([-wb,yB,a*hb],[wb,yB,a*hb],[wt,yE,a*ht],[-wt,yE,a*ht],o.end);q.F([[wt,yE,a*ht],...[...V].reverse().map(p=>[p[0],p[1],a*ht]),[-wt,yE,a*ht]],o.end)}}
  // 人孔
  for(const s of M.man)if(A2){const z=-s;k.Y('y',0,yR-.08,z,.36,.24,o.roof,18,2,.34);k.Y('y',0,yR+.16,z,.4,.03,cr,18,3);k.Y('y',0,yR+.19,z,.37,.05,o.roof,18,2,.24);k.Y('y',0,yR+.24,z,.24,.03,o.roof,14,2,.05);d.B(-.05,.05,yR+.02,yR+.3,z-.5,z-.4,o.lock);d.B(-.05,.05,yR+.02,yR+.36,z+.4,z+.47,o.rust);d.R([0,yR+.33,z-.5],[0,yR+.34,z+.44],.05,o.lock);d.R([0,yR+.33,z],[0,yR+.24,z],.07,o.lock);d.Y('x',-.09,yR+.24,z-.45,.06,.18,o.lock,8,3)}
   else{const z=-s;k.Y('y',0,yR-.08,z,.37,.11,o.roof,18,2);k.Y('y',0,yR+.03,z,.4,.025,cr,18,3);k.Y('y',0,yR+.055,z,.36,.05,o.roof,18,2,.16);k.Y('y',0,yR+.105,z,.16,.02,o.roof,12,2,.03);d.B(-.04,.04,yR-.02,yR+.2,z-.47,z-.41,o.lock);d.B(-.05,.05,yR-.02,yR+.23,z+.38,z+.45,o.rust);d.R([0,yR+.16,z-.46],[0,yR+.13,z],.045,o.lock);d.R([0,yR+.13,z],[0,yR+.19,z+.42],.045,o.lock)}
  for(const a of[-1,1]){const F=(x,y,off=0)=>[a*x,y,a*(zs(y)+off)],bx=(q,x0,x1,y0,y1,o0,o1,c)=>{q.Q(F(x0,y0,o1),F(x1,y0,o1),F(x1,y1,o1),F(x0,y1,o1),c);for(const x of[x0,x1])q.F([F(x,y0,o0),F(x,y0,o1),F(x,y1,o1),F(x,y1,o0)],c);for(const y of[y0,y1])q.F([F(x0,y,o0),F(x1,y,o0),F(x1,y,o1),F(x0,y,o1)],c)};// x＝面對車端往右，off＝離車端多遠
   // 車端直肋四條、上緣一道焊縫、下面的橫隔板
   for(const x of(A2?[-.87,-.33,.33,.9]:[-.78,-.26,.3,.8]))bx(k,x-.025,x+.025,.99,yE-.02,0,A2?.06:.1,o.end);bx(k,-wt,wt,yE-.03,yE-.005,0,.012,cr);
   for(const u of[-1,1]){bx(k,u*(wb-.14)-.012,u*(wb-.14)+.012,.99,yE-.02,0,.03,cr);if(!A2)for(const[p,q]of[[-1.2,-.78],[-.78,-.26],[.3,.8],[.8,1.2]])bx(d,p,q,1.6,1.64,0,.07,o.end)}
   // 扶梯：腳站在平台上、往上靠近車端，稍微往中間斜；頂上彎一圈
   {const P=A2?{b:[-.98,-.7],t:[-.68,-.4],o0:.24,o1:.13,top:yR+.42}:{b:[-.68,-.31],t:[-.5,-.13],o0:.26,o1:.11,top:yR+.5},y0=.98,y1=yE+.1,lp=(i,y)=>{const t=(y-y0)/(y1-y0);return F(P.b[i]+(P.t[i]-P.b[i])*t,y,P.o0+(P.o1-P.o0)*t)};for(const i of[0,1])d.R(lp(i,y0),lp(i,y1),.042,o.lad);for(let j=0;j<8;j++){const y=1.16+j*.257;d.R(lp(0,y),lp(1,y),.02,o.lad)}for(const i of[0,1])d.R(lp(i,2.72),F(P.t[i],2.72,0),.03,cr);
    // 圈：從梯子頂端往上、彎到車頂上
    const zz=a*(ht+.09),rr=.17,T=P.top,x0=a*P.t[0];for(const x of A2?[P.t[0],P.t[1]]:[P.t[0],P.t[1]])d.R(lp(P.t.indexOf(x),y1),[a*x,T-rr,zz],.036,o.lad);const c0=a*(P.t[0]+P.t[1])/2,hw=(P.t[1]-P.t[0])/2;let p=[a*P.t[0],T-rr,zz];for(let i=1;i<=6;i++){const t=Math.PI*(1-i/6),n=[c0+a*hw*Math.cos(t),T-rr+Math.sin(t)*rr,zz];d.R(p,n,.036,o.lad);p=n}for(const y of[yE+.32])d.R([a*P.t[0],y,zz],[a*P.t[1],y,zz],.02,o.lad)}
   // 兩角的白扶手（裝在車端上）
   for(const u of[-1,1]){const x=u*(wb-.1);d.R(F(x,1.12,.09),F(x,1.58,.09),.026,0xe3e1d9);for(const y of[1.12,1.58])d.R(F(x,y,0),F(x,y,.09),.026,0xe3e1d9)}
   if(A2){// 2119 車端：鎖螺絲的方蓋、兩個橫放的圓筒、壓力錶和管子
    bx(k,.4,.9,1.88,2.6,0,.07,o.pl);for(let i=0;i<5;i++)for(const x of[.43,.87])bx(d,x-.012,x+.012,1.92+i*.16-.012,1.92+i*.16+.012,.07,.085,cr);for(const x of[.52,.65,.78])for(const y of[1.91,2.57])bx(d,x-.012,x+.012,y-.012,y+.012,.07,.085,cr);
    for(const[x0,x1]of[[-.96,-.35],[.3,.9]]){const p=F(0,1.78,.14);k.Y('x',Math.min(a*x0,a*x1),p[1],p[2],.1,Math.abs(x1-x0),o.end,12,3);const m=(x0+x1)/2;d.R(F(m,1.68,.12),F(m,1.05,.08),.07,o.end);if(x0<0)d.R(F(m-.02,1.06,.08),F(m+.13,1.02,.2),.07,o.end)}
    bx(d,.09,.27,2.25,2.42,0,.13,o.end);{const p=F(.16,2.33,.13);d.Y('z',p[0],p[1],p[2]-(a<0?.02:0),.06,.02,0x6f706b,12,3);d.Y('z',p[0],p[1],p[2]+a*.012-(a<0?.012:0),.048,.012,0xe4e3dc,12,3)}d.R(F(.13,2.25,.05),F(.1,1.3,.05),.02,o.end);d.R(F(-.03,1.65,.06),F(.12,1.65,.06),.035,o.end);bx(d,.05,.17,1.22,1.28,0,.1,o.end)}
   // 平台
   k.B(-1.36,1.36,.93,.98,a*(hb-.05),a*hf,o.plat);k.B(-1.36,1.36,.8,.98,a*(hf-.06),a*hf,o.end);coupler(k,d,a*CL/2,a,{c:0x4a4742});k.B(-1.05,1.05,.62,.78,a*CBC/2-.18,a*CBC/2+.18,0x33312e);bogie(k,d,a*CBC/2,{c:o.bg,wc:o.wc});l.B(-.12,.12,.76,1.0,a*hf,a*CL/2,0x33312e);l.B(-1.36,1.36,.8,.98,a*hb,a*hf,o.end);bogie(l,null,a*CBC/2,{lo:1,c:o.bg})}
  // 手軔輪只有一端：2800 在面對車端的左邊、方立柱；2100 在右邊、細立桿（2119）
  {const x=A2?.72:-.65,z=A2?4.62:4.86,y=A2?1.86:1.88;brakeWheel(d,'y',x,y,z,.33,0xdedcd4);if(A2){d.R([x,.98,z],[x,y,z],.05,0x77706a);d.B(x-.2,x-.08,.98,1.8,z-.28,z-.2,o.end)}else d.B(x-.065,x+.065,.98,y-.12,z-.05,z+.05,0xa9abad);d.R([x,y-.14,z],[x,y,z],.05,0x4a4642);d.Y('y',x,.98,z,.14,.05,0x4b4741,12,3)}
  // 底架
  const DK=0x3a3733,MD=0x5d5a54;k.B(-.2,.2,.5,yB,-hb,hb,DK);k.Q([-wb,yB,-hb],[wb,yB,-hb],[wb,yB,hb],[-wb,yB,hb],DK);l.B(-.9,.9,.42,yB,-.33,.33,DK);
  // 中間料箱：外側有一扇小門，另一側是梯形斗
  {const e=A2?1:-1,sc=A2?-.16:.04,z=-e*sc,wd=.34;k.B(e*.2,e*1.12,.24,.62,z-wd,z+wd,0x7e7d77);k.B(e*.2,e*.95,.62,yB,z-.24,z+.24,MD);d.B(e*1.12,e*1.15,.26,.6,z-wd+.03,z+wd-.03,0x8b8a83);for(const u of[-1,1])for(const y of[.33,.53])d.B(e*1.1,e*1.18,y-.02,y+.02,z+u*wd,z+u*(wd+.07),MD);
   // 出料管排：2810 看到七支豎管、一支橫管
   if(!A2){const y=.35;d.R([e*1.2,y,-e*-2.07],[e*1.2,y,-e*-.33],.085,0x6d6a64);for(let i=0;i<7;i++){const z=-e*(-1.96+i*.205),c=i==4||i==6?0xa8864a:0x625f59;d.Y('y',e*1.1,.42,z,.03,yB-.42,c,6,0);d.Y('y',e*1.1,.56,z,.055,.09,0x565049,8,3);d.B(e*1.1,e*1.2,.6,.62,z-.012,z+.012,c)}d.R([e*1.2,y,-e*-.8],[e*1.32,y-.06,-e*-1.0],.06,0x6d6a64);
    // 右邊一個小踏框、鐵鏈
    d.L([[e*1.3,yB,-e*.85],[e*1.3,.64,-e*.85],[e*1.3,.64,-e*1.45],[e*1.3,yB,-e*1.45]],.025,o.end);d.L([[e*1.3,yB,-e*1.5],[e*1.3,.55,-e*1.62],[e*1.3,.5,-e*1.72],[e*1.3,.55,-e*1.82],[e*1.3,yB,-e*1.9]],.02,0x6b665f)}
   else{// 2119：一支彎管從左邊繞下來、接到右邊往上，附閥
    const y=.44;d.L([[e*1.2,yB,-e*-2.55],[e*1.2,y+.06,-e*-2.52],[e*1.2,y,-e*-2.4],[e*1.2,y,-e*-1.9],[e*1.2,y+.03,-e*-1.0],[e*1.2,y+.1,-e*-.86],[e*1.2,yB,-e*-.8]],.06,0x8d8c85);d.Y('z',e*1.2,y,-e*-1.1-(e>0?0:.6),.065,.6,0x8d8c85,10,3);d.R([e*1.2,y,-e*-1.25],[e*1.34,y-.02,-e*-1.25],.09,0x74726c);d.B(e*1.18,e*1.22,.36,yB,-e*-2.06,-e*-2.14,0x7e7d77);d.L([[e*1.3,yB,-e*-1.46],[e*1.3,.62,-e*-1.46],[e*1.3,.62,-e*-.86],[e*1.3,yB,-e*-.86]],.025,o.end)}
   // 另一側
   const g=-e;if(!A2){const q=[[-.36,.36,yB],[-.3,.33,.42]].map(([a,b,y])=>[[g*1.0,y,-g*(a+.02)],[g*1.0,y,-g*(b+.02)],[g*.2,y,-g*(b+.02)],[g*.2,y,-g*(a+.02)]]);for(let i=0;i<4;i++)k.Q(q[1][i],q[1][(i+1)%4],q[0][(i+1)%4],q[0][i],0x35332f);for(const y of[.47,.59,.71])d.B(g*.98,g*1.03,y-.012,y+.012,-g*-.35,-g*.38,0x4b4843);
     k.B(g*.55,g*.98,.53,yB,-g*-1.24,-g*-.64,0x33312e);k.Y('z',g*.8,.62,-g*-1.52-.12,.1,.24,0x3a3733,10,3);d.R([g*.95,.54,-g*-2.05],[g*.95,.54,-g*-1.2],.045,DK);d.R([g*.95,.5,-g*.4],[g*.95,.5,-g*.86],.06,DK);for(const s of[-2.02,-1.68,.58,.86])d.B(g*.93,g*.97,.52,yB,-g*(s-.025),-g*(s+.025),DK)}
   else{k.Y('z',g*.95,.71,-.285,.115,.57,0x4c4d49,14,3);d.L([[g*1.0,yB,-g*.33],[g*1.0,.62,-g*.35],[g*1.05,.52,-g*.37],[g*1.05,.46,-g*.34]],.075,0x4c4d49);k.B(g*.6,g*1.02,.6,yB,-g*.53,-g*1.04,0x3b3c38);k.Y('z',g*.8,.68,-g*1.16-.11,.09,.22,DK,10,3);d.R([g*.9,.62,-g*1.2],[g*.9,.62,-g*1.72],.05,DK);d.B(g*.86,g*.94,.5,.66,-g*1.28,-g*1.36,DK)}}
  pipe(d,2*hb,.56);
  for(const q of[k,d,l])q.tint(o.dust,(x,y,z)=>y<yB-.05?.1:y>yE+.1?.04:.03+.05*Math.abs(Math.sin(z*1.7)));return{hi:k,near:d,lo:l,X:y=>xs(y)+.004}};
 const hDec=o=>(t,no,e)=>{const T=TYPES[t],L=[],q='#26282c',A2=o.a2,M=CEM[T.form],X=[undefined,M.rd+.014],F1=(t,h,w,s,y,x)=>L.push(...fit(t,h,w,s,y,e,q,x)),put=(r,s,y,dx)=>L.push([r,s,y,e,undefined,dx||0]);
  // 2802 車上漆 19.50／55／20，2805、2809、2810 是 16.50／53／18：照車號分
  const odd=no==2802,ta=(odd?19.5:T.tare).toFixed(2),wt=odd?[55,20]:T.wt;
  if(A2){if(no){F1('P35CH',.135,.5,-.16,1.977,X);F1(''+no,.178,.54,0,1.824,X)}F1('ㄗㄕㄟㄍ',.075,.3,.265,1.975,X);F1('亞洲水泥公司',.19,1.37,.01,1.54,X);put(acc(.46,'#a8412c'),-3.26,2.26);
   put(word(`皮重${ta}公噸`,.08,q),-3.24,1.12);put(word('載重35.00公噸',.08,q),-3.24,1.03);put(word('重'+wt[0],.075,q),-.005,1.195);put(word('空'+wt[1],.075,q),-.005,1.11);put(word('形式2100',.075,q),3.93,1.52);put(ART.bow(q),3.74,1.345);put(ART.blk(q),3.87,1.34);put(ART.insp(q),4.07,1.05);put(ART.c1(q),-4.13,.96)}
  else{if(no){F1('P35CH',.135,.53,-.17,1.985,X);F1(''+no,.225,.77,0,1.838,X)}F1('ㄗㄕㄟㄍ',.06,.3,.27,1.985,X);F1('司公泥水福幸',.18,1.86,0,1.525,X);put(ART.fu(.38,'#b23a2c'),-3.8,2.03);
   put(word(`皮重${ta}公噸`,.085,q),-3.8,1.21);put(word('載重35.00公噸',.085,q),-3.8,1.045);put(word('重 '+wt[0],.075,q),.02,1.2);put(word('空 '+wt[1],.075,q),.02,1.055);put(word('形式2800',.08,q,{sp:1.1}),3.78,1.65);put(ART.bow(q),3.57,1.43);put(ART.insp(q),4.05,1.195);put(ART.c2(q),3.98,.93)}
  if(no){const z=M.hb-M.dt+.012;if(A2){F1('P35CH'+no,.08,.52,4.62,.93,[undefined,.004]);L.push(...fit(''+no,.2,.52,.22,3.05,e,'#7c8184',[z]));L.push([word('禁止攀登',.085,'#85898a',{v:1}),-.1,2.36,e,y=>M.hb-M.dt*(y-M.yB)/(M.yE-M.yB)+.01])}
   else{if(no==2810)F1('P35CH2810',.09,.56,4.72,.9,[undefined,.004]);else{F1('P35CH',.085,.38,4.7,.935,[undefined,.004]);F1(''+no,.08,.28,4.7,.855,[undefined,.004])}L.push(...fit(''+no,.17,.45,.18,3.05,e,'#9a9c9b',[z]))}
   if(A2)L.push([ART.warn(),-.33,2.6,e,M.hb-.225*.85+.05])}
  return L};
 def('P35CH2800',{kind:'cem',cat:'水泥斗車（粉車）',name:'P35CH2800 水泥斗車（幸福水泥）',form:2800,L:CL,geo:'P35CH2800',make:()=>cem({body:0xc6c9ca,rib:0xaaa9a5,line:0x7d7a74,fr:0x9a9993,st1:0xbdbcb6,st2:0xb3aea3,roof:0xdedbd2,end:0xc9c7c1,plat:0xb5aca0,pl:0xc4c5c1,lad:0xb4b3ae,lock:0xa39a8b,rust:0x86695a,bg:0x3a3733,wc:0x322f2c,dust:0x8a857a},CEM[2800]),decals:hDec({}),no:[2801,2810],tare:16.5,cap:35,wt:[53,18]});
 def('P35CH2100',{kind:'cem',cat:'水泥斗車（粉車）',name:'P35CH2100 水泥斗車（亞洲水泥）',form:2100,L:CL,geo:'P35CH2100',make:()=>cem({body:0xc8cdd0,rib:0xb0b0ac,line:0x85827b,fr:0x9fa09b,st1:0xbfc0bb,st2:0xb8b3a7,roof:0xdcd9cf,end:0xcacbc8,plat:0xbdb8ae,pl:0xcbcfcf,lad:0xb9bab6,lock:0xaaa08e,rust:0x8a6d5a,bg:0x3f3b37,wc:0x35312e,dust:0x8d8877},CEM[2100]),decals:hDec({a2:1}),no:[2101,2135],tare:17.2,cap:35,wt:[53,18]});
}
