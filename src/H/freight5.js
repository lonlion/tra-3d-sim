// 台鐵局有石斗車 30BH1000、敞車 30G2000、石碴車 35B1300／35B10000。正側面照：30BH1017、30G2001、35B1305、35B10001（尺寸逐項標在 ref/freight.json）
{const{K,def,hopT,LUCKY,HOP,zh,bogie,wheelset,coupler,brakeWheel,airgear,pipe,grab,word,run,ART,cc,W,DUST,IRON,DARK,TYPES,heap,fit,shd}=FRT;
 const BH={yT:2.23,yS:1.43,yD:1.31,yB:.6,g:.24,B:9.7,L:10.6,bc:6.2};
 hopT('30BH1000',{...LUCKY,body:0x26282b,under:0x34332f,bg:0x55534e,dE:.2,H:BH},{name:'30BH1000 石斗車（台鐵，黑）',form:1000,ph:'ㄕㄊㄞ',no:[1001,1200],tare:16.74,cap:30,vol:22.22,wt:[47,17],L:10.6,lv:'tra',load:'stone',gk:'30BH',lk:'hop30',loads:{stone:['stone',{c:0xb4b5b2,up:.3,rough:.05,seed:5,y:2.23,h:4.85,n:1}],gravel:['gravel',{c:0x6d6f6e,up:.3,rough:.04,seed:3,y:2.23,h:4.85,n:1}]}});

 // ---- 敞車 30G2000：每側四片往下翻的側門、長鉸鏈、端板中間高 ----
 const gond=o=>{const k=K(),d=K(),l=K(),h=5.05,hw=1.303,yT=1.96,yD=1.09,yS=.83,bc=6.7,L=10.93,c=o.body,cr=o.rib,ci=o.inner;
  const door=[[-4.95,-2.52],[-2.42,-.05],[.05,2.55],[2.65,4.95]],HX=[-4.74,-3.75,-2.76,-2.16,-1.18,-.2,.38,1.35,2.33,2.93,3.87,4.87];
  for(const e of[-1,1]){
   for(const[a,b]of door){k.B(e*(hw-.07),e*(hw-.03),yD,yT,a,b,c);k.B(e*(hw-.03),e*hw,yT-.09,yT+.01,a,b,cr);k.B(e*(hw-.03),e*(hw-.005),yD,yD+.09,a,b,cr);const n=5;for(let i=0;i<=n;i++){const z=a+.045+(b-a-.09)*i/n;k.B(e*(hw-.03),e*(hw-.002),yD+.09,yT-.09,z-.035,z+.035,cr,'lk'.slice(0,1))}
     for(const z of[a+.1,b-.1]){d.B(e*(hw-.01),e*(hw+.03),yT-.18,yT-.05,z-.04,z+.04,IRON)}}
   for(const z of[-2.47,0,2.6])k.B(e*(hw-.05),e*(hw+.035),yS-.03,yT+.03,z-.045,z+.045,cr);
   k.B(e*(hw-.1),e*(hw-.02),yS,yD-.02,-h,h,cr);k.B(e*(hw-.12),e*hw,yD-.03,yD-.005,-h,h,cr);
   for(const z of HX){k.B(e*(hw-.02),e*(hw+.035),yS-.42,yD+.1,z-.042,z+.042,cr);d.B(e*(hw+.0),e*(hw+.06),yD-.04,yD+.06,z-.08,z+.08,cr);d.R([e*(hw-.03),yD-.02,z-.12],[e*(hw-.03),yD-.02,z+.12],.03,IRON)}
   for(const z of[4.42,-4.42]){d.L([[e*1.18,yS,z-.14],[e*1.18,yS-.4,z-.14],[e*1.18,yS-.4,z+.14],[e*1.18,yS,z+.14]],.026,cr);d.R([e*1.18,yS-.2,z-.14],[e*1.18,yS-.2,z+.14],.024,cr)}
   // 白扶手只有①側右端有（2001、2137 有；②側的 2065 沒有）
   if(e<0)for(const z of[4.61,4.9])grab(d,hw,e,[z,1.4],[z,1.8],0xdedbd0)}
  // 端板：中間梯形高起來，外面直立柱
  for(const a of[-1,1]){const z=a*h,w=1.2,y1=2.1,x1=.76,O=[[-w,yS-.03],[-w,y1],[-x1,2.5],[x1,2.5],[w,y1],[w,yS-.03]],E=q=>O.map(p=>[p[0],p[1],q]);k.F(E(z),o.endc);k.F(E(z-a*.03),o.rust);for(let i=1;i<6;i++){const[p,q]=[O[i-1],O[i]];k.Q([p[0],p[1],z-a*.03],[q[0],q[1],z-a*.03],[q[0],q[1],z+a*.15],[p[0],p[1],z+a*.15],cr);const f=v=>[v[0]*.95,v[1]-(v[1]>2?.05:0)];const P=f(p),Q=f(q);k.Q([P[0],P[1],z],[Q[0],Q[1],z],[Q[0],Q[1],z+a*.15],[P[0],P[1],z+a*.15],o.endc);k.Q([p[0],p[1],z+a*.15],[q[0],q[1],z+a*.15],[Q[0],Q[1],z+a*.15],[P[0],P[1],z+a*.15],cr)}
   for(const x of[-.4,.4]){k.B(x-.012,x+.012,yS,2.48,z,z+a*.19,cr);k.B(x-.05,x+.05,yS,2.48,z+a*.17,z+a*.19,cr)}k.B(-w+.05,w-.05,1.66,1.68,z,z+a*.15,cr);k.B(-hw+.03,hw-.03,yS-.05,yD,z-a*.06,z+a*.1,cr);
   for(const e of[-1,1])k.B(e*(hw-.2),e*(hw-.02),.55,1.02,z,z+a*.14,cr);k.B(-.95,.95,.98,1.03,z+a*.1,z+a*.34,cr);coupler(k,d,a*L/2,a,{c:0x57534c})}
  // 手軔輪在①側的右端（2137）
  d.B(-1.0,-.8,1.3,1.36,h,h+.28,cr);brakeWheel(d,'x',-1.12,1.62,h+.3,.27,0xd8d5cb);d.R([-.95,1.62,h+.3],[-1.12,1.62,h+.3],.035,IRON);d.R([-.95,1.0,h+.3],[-.95,1.66,h+.3],.05,IRON);
  k.Q([-hw+.05,yD+.0,-h],[hw-.05,yD,-h],[hw-.05,yD,h],[-hw+.05,yD,h],o.floor);
  k.B(-.18,.18,.6,yD-.02,-h,h,0x3a3631);for(const z of[-2.5,-1,.6,2.5])k.B(-hw+.1,hw-.1,yS,yD-.03,z-.05,z+.05,0x3a3631);for(const a of[-1,1]){k.B(-1.05,1.05,.62,.8,a*bc/2-.18,a*bc/2+.18,0x3a3631);bogie(k,d,a*bc/2,{c:o.bg,wc:0x36332f})}airgear(k,d,.5,{c:0x4a453c,y:.58});pipe(d,2*h,.62);
  {for(const e of[-1,1]){l.Q([e*hw,yD,-h],[e*hw,yD,h],[e*hw,yT,h],[e*hw,yT,-h],c);l.Q([e*hw,yS,-h],[e*hw,yS,h],[e*hw,yD,h],[e*hw,yD,-h],cr);l.Q([e*(hw+.01),yT-.09,-h],[e*(hw+.01),yT-.09,h],[e*(hw+.01),yT,h],[e*(hw+.01),yT,-h],cr);for(const z of[-2.47,0,2.6])l.Q([e*(hw+.012),yS,z-.05],[e*(hw+.012),yS,z+.05],[e*(hw+.012),yT,z+.05],[e*(hw+.012),yT,z-.05],cr);for(const z of HX)l.Q([e*(hw+.012),yS-.42,z-.05],[e*(hw+.012),yS-.42,z+.05],[e*(hw+.012),yD+.06,z+.05],[e*(hw+.012),yD+.06,z-.05],cr)}
   for(const a of[-1,1]){l.F([[-hw,yS,a*h],[hw,yS,a*h],[hw,yT,a*h],[1.2,yT,a*h],[1.2,2.1,a*h],[.76,2.5,a*h],[-.76,2.5,a*h],[-1.2,2.1,a*h],[-1.2,yT,a*h],[-hw,yT,a*h]],o.endc);l.B(-.12,.12,.76,1.0,a*h,a*L/2,0x3a3631);bogie(l,null,a*bc/2,{lo:1,c:o.bg})}l.Q([-hw,yD,-h],[hw,yD,-h],[hw,yD,h],[-hw,yD,h],o.floor)}
  // 用久了的土色：下緣、鉸鏈附近重
  for(const q of[k,d,l])q.tint(0x8b7e66,(x,y,z)=>y<.8?.05:Math.abs(z)>h?.03:y<yD+.12?.1:.05+.05*Math.sin(z*2.3)*Math.sin(z*.9+1));
  return{hi:k,near:d,lo:l,X:y=>y<yD?hw-.02:hw-.002}};
 const gDec=(t,no,e)=>{const T=TYPES[t],L=[],put=(r,s,y)=>L.push([r,s,y,e]);for(const s of[-4.52,4.48])put(word('禁止攀登',.12,W,{v:1}),s,1.5);const F=(x,h,wd,s,y)=>L.push(...fit(x,h,wd,s,y,e,W));F('皮重15.67公噸',.1,.69,-3.235,1.6);F('載重30公噸',.095,.56,-3.29,1.5);put(ART.line(.5,'#8b8d8f'),-3.29,1.405);// 第三行（2001 看起來是「長度…」）看不清楚：灰條
  if(e<0)put(ART.c1(W),-4.14,.94);else put(ART.c2(W),3.9,.99);
  if(no){F('30G',.125,.34,-.84,1.78);F(''+no,.25,.62,-.8,1.6);F('30G',.085,.2,4.13,1.0);F(''+no,.14,.42,4.47,1.0)}F('ㄨㄞㄇ',.085,.21,-.43,1.78);put(ART.tkt('#cfcac0',.235,.13),-.93,1.33);F('重46',.08,.21,-.63,1.4);F('空16',.08,.21,-.63,1.3);F('形式2000',.1,.4,3.5,1.67);
  if(e<0){put(ART.bow(W),3.24,1.36);put(ART.tkt('#e4e3df',.045,.06),3.35,1.46);put(ART.mini(W),3.35,1.36);put(ART.insq(W),3.53,1.38);put(ART.sq('#7a756a'),3.72,1.39)}
  else{put(ART.insq(W),3.4,1.42);put(ART.mini(W),3.57,1.47);put(ART.bow(W),3.42,1.24);put(ART.tkt('#e4e3df',.045,.06),3.54,1.24)}return L};
 const GL={h:4.95,w:1.24,y:1.96};
 def('30G2000',{kind:'gond',cat:'敞車',name:'30G2000 敞車',form:2000,L:10.93,geo:'30G2000',make:()=>gond({body:0x3b3a38,rib:0x676052,inner:0x5a4238,rust:0x6b4638,endc:0x3f3d39,floor:0x5b5244,bg:0x3d3a35}),decals:gDec,loads:{gravel:['gravel',{c:0x8a8a86,up:.32,low:.3,rough:.05,seed:3,...GL}],clay:['clay',{c:0x7d684c,up:.35,low:.3,rough:.08,seed:9,...GL}]},load:'gravel',no:[2001,2150],tare:15.67,cap:30,wt:[46,16]});

 // ---- 石碴車 35B：兩端斜底、中間兩個卸碴口、操作台在一端 ----
 // 均衡樑式轉向架 TR-401（35B1305 正側面照）
 // TR-401 均衡樑式：側架外形、洞、彈簧照 35B1305 正側面照量（軸距 1.65 m 當尺）
 const EO=[[0,.665],[.35,.668],[.76,.72],[.98,.705],[1.07,.64],[1.09,.56],[1.06,.48],[.98,.34],[.95,.34],[.95,.45],[.9,.53],[.75,.53],[.7,.45],[.7,.28],[.52,.28],[.34,.16],[0,.155]],EM=EO.slice(1,-1).map(([a,b])=>[-a,b]).reverse(),EH=[[.31,.6],[.31,.4],[.5,.4],[.57,.53],[.53,.6]],EH2=[[.6,.33],[.68,.33],[.68,.45]],
  bogieE=(k,d,z,o={})=>{const c=o.c||DUST,cl=shd(c,1.3),dk=shd(c,.45);if(o.lo)return bogie(k,d,z,o);for(const s of[-1,1])wheelset(k,z+s*.825,o);
  const mr=H=>H.map(([a,b])=>[-a,b]).reverse();
  for(const e of[-1,1]){k.at(z).X([...EO,...EM],[EH,mr(EH),EH2,mr(EH2),[[-.21,.22],[.21,.22],[.21,.6],[-.21,.6]]],e*.94,e*1.05,c,dk);k.at(0);
   for(const s of[-1,1]){const a=z+s*.825;k.Y('x',e*.9,.41,a,.092,e*.2,shd(c,1.1),12,2);k.R([e*1.07,.5,a-.15],[e*1.07,.565,a-.08],.045,cl);k.R([e*1.07,.565,a-.08],[e*1.07,.565,a+.08],.045,cl);k.R([e*1.07,.565,a+.08],[e*1.07,.5,a+.15],.045,cl);
    for(const t of[.785,2.356,3.927,5.498])d.Y('x',e*1.1,.41+Math.cos(t)*.042,a+Math.sin(t)*.042,.016,e*.014,cl,6,2);for(const[t,y]of[[0,.525],[-.125,.46],[.125,.46]])d.B(e*1.09,e*1.1,y-.014,y+.014,a+t-.012,a+t+.012,0xd8d8d6);
    k.B(e*.9,e*1.1,.345,.375,z+s*.42-.13,z+s*.42+.13,cl);d.Y('y',e*1.0,.375,z+s*.44,.055,.055,c,8);d.Y('y',e*1.0,.43,z+s*.44,.03,.045,cl,6);d.B(e*1.05,e*1.07,.26,.345,z+s*.36-.03,z+s*.36+.05,shd(c,.8))}
   for(const s of[-.15,-.075,.075,.15]){const w=Math.abs(s)>.1?.055:.07;for(let i=0;i<5;i++)d.Y('y',e*(w<.06?.94:1.0),.225+i*.04,z+s,w,.022,shd(cl,1.25),9,3,w);k.Y('y',e*(w<.06?.93:.99),.215,z+s,w*.7,.21,0x231f1c,8,0)}
   k.B(e*.9,e*1.09,.42,.545,z-.17,z+.17,c);k.B(e*.9,e*1.1,.545,.56,z-.18,z+.18,cl);d.B(e*1.088,e*1.096,.445,.525,z-.12,z-.012,DARK);d.B(e*1.088,e*1.096,.445,.525,z+.012,z+.12,DARK);k.B(e*.95,e*1.06,.13,.2,z-.4,z+.4,shd(c,.85))}
  k.B(-.95,.95,.4,.6,z-.16,z+.16,IRON)};
 const bal=o=>{const k=K(),d=K(),l=K(),h=4.82,hw=1.375,yT=2.47,yB=1.0,yS=.78,bc=6.5,L=10.45,tw=4.38,bw=3.39,yk=1.96,c=o.body,cr=o.rib,R=[3.29,2.235,1.545,.785],bg=o.eq?bogieE:bogie;
  const side=(q,x,c)=>{q.F([[x,yT,-tw],[x,yk,-bw],[x,yk,bw],[x,yT,tw]],c);q.F([[x,yk,-bw],[x,yB,-bw],[x,yB,bw],[x,yk,bw]],c)};
  for(const e of[-1,1]){side(k,e*hw,c);side(k,e*(hw-.02),0x4a4640);k.B(e*(hw-.03),e*(hw+.06),yT-.03,yT+.015,-tw,tw,cr);k.B(e*(hw-.05),e*(hw+.03),yS,yB,-h,h,c);k.B(e*(hw-.05),e*(hw+.05),yB-.02,yB+.01,-h,h,cr);
   for(const s of[-1,1])for(const z of R){const q=z>3||z>1.3&&z<1.8?.078:.038;k.B(e*hw,e*(hw+.03),.82,yT-.03,s*z-q,s*z+q,cr,'l');for(const t of q>.05?[-q,q]:[s*q])k.B(e*hw,e*(hw+.075),.82,yT-.03,s*z+t-.011,s*z+t+.011,o.edge||cr,'l')}
   k.B(e*hw,e*(hw+.03),.82,yT-.03,-.035,.035,cr,'l');k.B(e*hw,e*(hw+.035),1.6,1.62,-.78,.78,o.rail||shd(cr,1.35));
   for(const s of[-1,1]){k.B(e*(hw-.1),e*(hw+.0),yB,yT-.03,s*tw-.045,s*tw+.045,cr);for(const x of[hw-.12,.42])k.R([e*x,1.92,s*(bw+.12)],[e*x,yB,s*(tw-.2)],o.st||.17,cr);d.R([e*(hw-.04),.3,s*(h-.06)],[e*(hw-.04),1.57,s*(h-.06)],.026,cr);d.L([[e*1.2,yS,s*4.45-.16],[e*1.2,.4,s*4.45-.16],[e*1.2,.4,s*4.45+.16],[e*1.2,yS,s*4.45+.16]],.026,cr);
    // 卸碴口
    const a=.5*s,b=1.6*s;k.B(e*.6,e*(hw-.12),.4,.76,Math.min(a,b),Math.max(a,b),c);k.Q([e*(hw-.1),.42,a],[e*(hw-.1),.42,b],[e*(hw-.02),.14,b],[e*(hw-.02),.14,a],o.chute||0x8a6a45);k.B(e*(hw-.1),e*(hw-.02),.4,.52,Math.min(a,b)+.03,Math.max(a,b)-.03,shd(cr,.8));k.B(e*(hw-.14),e*(hw-.04),.4,.44,Math.min(a,b)-.03,Math.max(a,b)+.03,cr);for(const z of[a,b])k.B(e*(hw-.14),e*(hw-.03),.14,.76,z-.02,z+.02,cr);
    k.F([[e*(hw-.05),yS,s*2.12],[e*(hw-.05),yS,s*2.06],[e*(hw-.05),.4,s*1.76],[e*(hw-.05),.16,s*1.76],[e*(hw-.05),.16,s*1.84],[e*(hw-.05),.42,s*1.84]],0x6b5648);k.B(e*(hw-.14),e*(hw-.05),.14,yS,s*1.7-.025,s*1.7+.025,cr)}
   // 中間扶手與踏板
   d.R([e*(hw+.09),1.35,0],[e*(hw+.09),1.86,0],.034,o.rail||cr);k.B(e*(hw+.0),e*(hw+.08),.38,.96,-.03,.03,cr);d.B(e*(hw-.05),e*(hw+.16),.33,.37,-.17,.17,cr);d.B(e*hw,e*(hw+.09),1.35,1.38,-.02,.02,cr);d.B(e*hw,e*(hw+.09),1.84,1.88,-.02,.02,cr)}
  // 兩端斜底板、上緣高起的端板、端柱
  for(const a of[-1,1]){k.Q([-hw+.01,yT,a*tw],[hw-.01,yT,a*tw],[hw-.01,yk+.01,a*bw],[-hw+.01,yk+.01,a*bw],0x524d46);k.Q([-hw+.01,yk+.01,a*bw],[hw-.01,yk+.01,a*bw],[hw-.01,yB-.1,a*1.75],[-hw+.01,yB-.1,a*1.75],0x524d46);k.B(-hw+.0,hw-.0,yT-.02,yT+.02,a*(tw-.03),a*(tw+.03),cr);k.F([[-1.05,yT,a*tw],[1.05,yT,a*tw],[.8,2.66,a*(tw-.03)],[-.8,2.66,a*(tw-.03)]],c);
   for(const x of[-.75,0,.75])k.B(x-.04,x+.04,yB,yT,a*(tw-.05),a*(tw+.05),cr);k.B(-hw,hw,yS,yB,a*(h-.06),a*h,c);k.B(-hw+.05,hw-.05,yB-.04,yB,a*bw,a*h,0x34342f);coupler(k,d,a*L/2,a,{c:0x45423e});k.B(-1.0,1.0,.64,.8,a*bc/2-.18,a*bc/2+.18,cr);bg(k,d,a*bc/2,{c:o.bg,wc:o.wc||0x46423c,dot:!o.eq})}
  k.Q([-hw,yB-.1,-1.75],[hw,yB-.1,-1.75],[hw,yB-.1,1.75],[-hw,yB-.1,1.75],0x3f3b35);k.B(-.17,.17,.62,yB-.1,-h,h,cr);pipe(d,2*h,.66);
  // 操作端：上下風缸、手輪。35B1305、10011 是②那側（操作端在左）、35B10001 是①那側（操作端在右）
  {const a=o.op;for(const x of[-1,1])k.Y('z',x*.85,2.04,a*4.25,.2,-a*.5,shd(c,1.1),14);k.Y('z',.9,1.44,a*3.72,.12,-a*.3,c,12);k.Y('z',.9,1.17,a*3.8,.14,-a*.4,c,12);d.Y('y',.95,1.05,a*3.98,.07,.32,c,10);d.R([1.1,1.7,a*3.4],[1.1,1.7,a*4.3],.05,cr);d.R([1.1,1.62,a*3.6],[1.1,1.62,a*4.05],.03,shd(cr,1.4));k.B(-1.1,1.1,1.78,1.82,a*3.55,a*4.35,cr);d.B(.2,.42,1.1,1.55,a*3.95,a*4.12,cr);d.L([[1.05,1.0,a*4.0],[1.05,1.62,a*4.0],[.4,1.62,a*4.0],[.4,1.15,a*4.0]],.035,cr);brakeWheel(d,'z',-.75,1.95,a*(tw+.14),.26,0xe2dfd5);d.R([-.75,1.95,a*tw],[-.75,1.95,a*(tw+.14)],.04,IRON)}
  {for(const e of[-1,1]){side(l,e*hw,c);l.Q([e*hw,yS,-h],[e*hw,yS,h],[e*hw,yB,h],[e*hw,yB,-h],cr);for(const s of[-1,1]){for(const z of R)l.Q([e*(hw+.04),.82,s*z-.05],[e*(hw+.04),.82,s*z+.05],[e*(hw+.04),yT,s*z+.05],[e*(hw+.04),yT,s*z-.05],cr);l.Q([e*hw,yB,s*tw-.05],[e*hw,yB,s*tw+.05],[e*hw,yT,s*tw+.05],[e*hw,yT,s*tw-.05],cr);l.Q([e*1.3,.14,s*.53],[e*1.3,.14,s*1.7],[e*1.3,.76,s*1.7],[e*1.3,.76,s*.53],0x5b4b39)}}
   for(const a of[-1,1]){l.Q([-hw,yT,a*tw],[hw,yT,a*tw],[hw,yk,a*bw],[-hw,yk,a*bw],0x524d46);l.Q([-hw,yk,a*bw],[hw,yk,a*bw],[hw,yB-.1,a*1.75],[-hw,yB-.1,a*1.75],0x524d46);l.B(-hw,hw,yS,yB,a*(h-.1),a*h,c);l.B(-.12,.12,.76,1.0,a*h,a*L/2,0x3a3733);bogie(l,null,a*bc/2,{lo:1,c:o.bg})}}
  for(const q of[k,d,l])q.tint(0x7d776b,(x,y,z)=>y<.72?.12:.05);return{hi:k,near:d,lo:l,X:y=>y<yB?hw+.03:hw}};
 // 字：35B1305（維基共享）、35B10011 正側面照量的
 const bDec=(tw_,n)=>FRT.flatDec({bc:6.5,xw:1.403,nt:n,C:[4.21,.875],T:n?[['皮重19.80公噸',.62,-2.69,1.755,.07],['載重35公噸',.51,-2.745,1.655,.07],['35B',.33,.35,1.95,.09],['ㄚㄍ',.14,.615,1.93,.06],['NO',.52,.42,1.765,.142],['重55',.24,.4,1.3,.07],['空20',.24,.4,1.215,.066],['形式',.19,2.625,1.685,.07],['1300',.225,2.855,1.685,.066],['35B',.22,3.64,.835,.066],['NO',.37,3.965,.862,.118]]:
   [['皮重20公噸',.6,-2.76,1.655,.075],['載重35公噸',.6,-2.76,1.57,.075],['35B',.32,.35,1.92,.1],['ㄚㄍ',.14,.61,1.92,.07],['NO',.62,.43,1.765,.15],['重55',.23,.4,1.37,.058],['空20',.23,.4,1.29,.058],['形式',.18,2.52,1.675,.072],['10000',.42,2.84,1.675,.07],['35B',.2,3.545,.86,.07],['NO',.4,3.905,.875,.118]],
  A:n?[['insq',2.75,1.265,W],['mini',2.605,1.22,W],['tkt',2.605,1.32,W,.05,.06],['bow',2.615,1.125,W],['tkt',2.935,1.26,'#d9d6da',.125,.19],['sq2',-2.925,1.275,'#5f5d5c',.27,.165],['sq2',-2.485,1.275,'#5f5d5c',.15,.19]]:[['insq',2.725,1.285,W],['mini',2.575,1.29,W],['tkt',2.58,1.375,W,.05,.05],['bow',2.48,1.225,W],['tkt',-2.975,1.225,'#4d504d',.25,.165],['sq2',-2.505,1.24,'#3a3d3e',.15,.18]]});
 ART.sq2=(c,w,h)=>FRT.cell('s2'+c+w+h,w,h,(g)=>{g.strokeStyle=c;g.lineWidth=.016;g.strokeRect(.01,.01,w-.02,h-.02)});
 const BL={gravel:['gravel',{c:0x8f8f8b,up:.3,low:.2,rough:.05,seed:3,h:4.2,w:1.36,y:2.47,n:1}]};
 def('35B1300',{kind:'bal',cat:'石碴車',name:'35B1300 石碴車',form:1300,L:10.45,geo:'35B1300',make:()=>bal({body:0x55565a,rib:0x5a5b5e,edge:0x625e5c,bg:0x695d55,wc:0x564b44,chute:0x9a7a52,eq:1,op:1}),decals:bDec('19.80',1),loads:BL,load:'gravel',lk:'bal',no:[1301,1330],tare:19.8,cap:35,wt:[55,20]});
 def('35B10000',{kind:'bal',cat:'石碴車',name:'35B10000 石碴車',form:10000,L:10.45,geo:'35B10000',make:()=>bal({body:0x1f2325,rib:0x292d2f,bg:0x35373a,wc:0x33312f,chute:0x8a3d28,st:.075,op:1,rail:0xdedcd4}),decals:bDec('20',0),loads:BL,load:'gravel',lk:'bal',no:[10001,10025],tare:20,cap:35,wt:[55,20]});
}
