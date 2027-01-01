// 平車、貨櫃。35F1000 長寬高、轉向架中心距是台灣車輛規格表，其他是照片估的（ref/freight.json 逐項標）
{const{K,def,bogie,wheelset,coupler,brakeWheel,airgear,pipe,grab,word,run,ART,cell,cc,W,RED,DUST,IRON,DARK,TYPES,fit,shd}=FRT;
 // ---- 三軸轉向架（50 公噸平車）：外形照 50F401、50F219 正側面，細部推測 ----
 const S3=[[-1.9,.665],[-1.92,.5],[-1.88,.29],[-1.32,.29],[-1.18,.33],[-.98,.115],[-.54,.115],[-.34,.29],[.34,.29],[.54,.115],[.98,.115],[1.18,.33],[1.32,.29],[1.88,.29],[1.92,.5],[1.9,.665]],mz=L=>L.map(([a,b])=>[-a,b]).reverse(),
  h1=[[-.96,.165],[-.56,.165],[-.56,.6],[-.96,.6]],h2=[[-1.3,.59],[-1.31,.46],[-1.04,.27],[-1.04,.59]],h3=[[-.48,.59],[-.48,.27],[-.22,.46],[-.22,.59]],H3=[h1,h2,h3,mz(h1),mz(h2),mz(h3)];
 const bogie3=(k,d,z,o={})=>{const c=o.c||DUST;if(o.lo){for(const s of[-1,0,1])k.at(z).Y('x',-.64,.41,s*1.52,.41,1.28,0x3a3734,9,3);for(const e of[-1,1])k.at(z).F([[e*1.05,.66,-1.9],[e*1.05,.3,-1.88],[e*1.05,.12,-.8],[e*1.05,.12,.8],[e*1.05,.3,1.88],[e*1.05,.66,1.9]],c);k.at(0);return}
  for(const s of[-1,0,1])wheelset(k,z+s*1.52,o);
  for(const e of[-1,1]){k.at(z).X(S3,H3,e*.93,e*1.06,c,0x3f3c38);k.at(0);for(const s of[-1,0,1]){k.Y('x',e*.9,.41,z+s*1.52,.115,e*.22,c,10,2);d.at(z+s*1.52);d.B(e*1.02,e*1.1,.5,.6,-.13,.13,c);for(const a of[0,2.09,4.19])if(!o.dot)d.Y('x',e*1.12,.41+Math.cos(a)*.05,Math.sin(a)*.05,.026,e*.025,0xa29e96,6,2);d.at(0)}
   for(const t of[-.76,.76]){for(const s of[-.09,.09]){for(let i=0;i<5;i++)d.Y('y',e*1.0,.185+i*.055,z+t+s,.078,.03,o.dot?shd(c,1.35):0x6d6a63,9,3,.078);k.Y('y',e*.99,.165,z+t+s,.055,.29,0x2a2826,8,0)}k.B(e*.9,e*1.09,.455,.585,z+t-.17,z+t+.17,c)}}
  for(const t of[-.76,.76])k.B(-.95,.95,.4,.6,z+t-.16,z+t+.16,IRON);k.B(-.2,.2,.5,.66,z-.8,z+.8,IRON)};
 // ---- 平車：o.sill＝側梁下緣 [[離車中心, y]…]（由端到中），o.lt 上緣翼板厚、o.ow 翼板比腹板凸出多少。側梁高、折點是正側面照反推（1003、2013、20004、30018、307、219、401）----
 const flat=o=>{if(o.adj){const[k,m]=o.adj,f=x=>(x-m)/k;o={...o,plates:(o.plates||[]).map(([s,w,y])=>[f(s),w/k,y]),gear:(o.gear||[]).map(([a,b,...r])=>[f(a),f(b),...r]),rods:(o.rods||[]).map(([s,y])=>[f(s),y])}}const k=K(),d=K(),l=K(),{L,B,bc}=o,h=B/2,hw=o.W/2,yT=o.H||1.1,c=o.body||0x20242b,cr=o.rib||shd(c,1.3),ce=shd(c,1.1),dk=o.deck||0x5b4a40,S=o.sill,lt=o.lt||.07,xw=hw-(o.ow??.02),out=[[-h,yT-.02],...S.map(([a,y])=>[-a,y]),...[...S].reverse(),[h,yT-.02]],bg=o.b3?bogie3:bogie,WH=0xd2d3ce;
  for(const e of[-1,1]){k.X(out,[],e*(xw-.02),e*xw,c);k.B(e*(xw-.05),e*hw,yT-lt,yT+(o.up||0),-h,h,cr);
   const P=[...S.map(([a,y])=>[-a,y]),...[...S].reverse()];for(let i=1;i<P.length;i++){const[a,y]=P[i-1],[b,q]=P[i];if(Math.abs(b-a)>.01)k.R([e*(xw-.02),y+.006,a],[e*(xw-.02),q+.006,b],.016,shd(c,1.55),.075)}
   // 綁繩鉤
   const by=z=>{const a=Math.abs(z);for(let i=1;i<S.length;i++){const p=S[i-1],q=S[i];if(a<=p[0]&&a>=q[0])return p[1]+(q[1]-p[1])*(p[0]-a)/((p[0]-q[0])||1)}return S[S.length-1][1]};
   for(let i=0;i<(o.hooks||12);i++){const n=(o.hooks||12)-1,z=(i/n*2-1)*(h-.75),y=by(z);d.R([e*(xw-.03),y,z],[e*(xw-.03),y-.1,z],.022,shd(c,1.7));d.R([e*(xw-.03),y-.1,z-.07],[e*(xw-.03),y-.1,z+.07],.024,shd(c,1.9))}
   // 垂下來的號碼牌、票插框：[s, 寬, 下緣]
   for(const[s,w,y0]of o.plates||[]){const z=-e*s,y1=by(z)+.01;k.B(e*(xw-.02),e*xw,y0,y1,z-w/2,z+w/2,c);if(w<.7)for(const q of[z-w/2+.01,z+w/2-.01])d.B(e*xw,e*(xw+.014),y0,y1-.02,q-.01,q+.01,cr)}
   // 側梁上的空框（票插）：[s, 寬, 下緣, 上緣]
   for(const[s,w,y0,y1]of o.slots||[]){const z=-e*s;for(const q of[-1,1])d.B(e*xw,e*(xw+.012),y0,y1,z+q*w/2-.01,z+q*w/2+.01,cr);for(const y of[y0,y1])d.B(e*xw,e*(xw+.012),y-.01,y+.01,z-w/2,z+w/2,cr)}
   // 車角下面的踏環
   for(const a of[-1,1]){const y=S[0][1],z=a*(h-.1);d.L([[e*(hw-.12),y,z],[e*(hw-.12),y-.36,z],[e*(hw-.5),y-.36,z],[e*(hw-.5),y,z]],.026,cr)}}
  // 台面：花紋鋼板（遠看是一條條淡紋）
  k.Q([-hw+.03,yT-.012,-h],[hw-.03,yT-.012,-h],[hw-.03,yT-.012,h],[-hw+.03,yT-.012,h],dk);
  for(let i=1;i<(o.sheets||9);i++){const z=-h+i*B/(o.sheets||9);d.Q([-hw+.05,yT-.009,z-.006],[hw-.05,yT-.009,z-.006],[hw-.05,yT-.009,z+.006],[-hw+.05,yT-.009,z+.006],shd(dk,.72))}
  for(const x of o.lines||[])k.Q([x-.012,yT-.008,-h+.1],[x+.012,yT-.008,-h+.1],[x+.012,yT-.008,h-.1],[x-.012,yT-.008,h-.1],0xb5b2aa);
  for(const x of[-hw+.14,hw-.14])for(const z of o.locks||[])d.B(x-(o.lkw||.07),x+(o.lkw||.07),yT-.012,yT+.004,z-(o.lkl||.09),z+(o.lkl||.09),0x15161a);
  // 車端：端梁、中心白線、連結器座、扶手、白色掛鉤板（1059、2079、20106 斜照）
  for(const a of[-1,1]){const y=S[0][1],z=a*h;k.B(-xw,xw,y,yT-.004,a*(h-.03),z,ce);k.B(-hw+.0,hw-.0,yT-lt,yT,a*(h-.05),a*(h+.012),cr);coupler(k,d,a*L/2,a,{c:o.cp||0x35373a});k.B(-.24,.24,.7,yT-.075,a*(h-.02),a*(h+.16),shd(c,1.15));
   d.B(-.012,.012,yT-.09,yT,a*(h+.012),a*(h+.02),WH);
   for(const e of[-1,1]){d.L([[e*.78,yT-.17,z],[e*.78,yT-.2,a*(h+.11)],[e*1.14,yT-.2,a*(h+.11)],[e*1.14,yT-.17,z]],.022,cr);d.B(e*.5,e*.56,yT-.25,yT-.09,z,a*(h+.03),WH);d.B(e*.5,e*.62,yT-.28,yT-.25,z,a*(h+.05),WH)}
   k.B(-1.0,1.0,.66,.8,a*bc/2-.2,a*bc/2+.2,c);bg(k,d,a*bc/2,{c:o.bg||0x33363c,wc:o.wc||0x2b2c2f,dot:!o.nt})}
  // 中樑、橫樑
  k.B(-.2,.2,o.cy||.62,yT-.05,-h+.1,h-.1,0x222326);for(const z of[-.32,-.12,.12,.32])k.B(-xw+.04,xw-.04,yT-.24,yT-.05,z*B-.05,z*B+.05,0x222326);airgear(k,d,.4,{c:0x2c2e32,y:.58});pipe(d,B,.62);
  // 照片看得到的車下設備：[s0, s1, 下緣, 上緣, 離中心 x, 半寬]；吊桿 [s, 下緣]
  for(const[s0,s1,y0,y1,x,w]of o.gear||[])for(const e of o.gear1?[-1]:[-1,1])k.B(e*(x-w),e*(x+w),y0,y1,-e*s0,-e*s1,0x2e3035);
  for(const[s,y]of o.rods||[])for(const e of[-1,1]){d.R([e*.9,yT-.2,-e*s],[e*.9,y,-e*s],.03,0x3a3c40);d.R([e*.9,y,-e*s],[e*1.0,y-.03,-e*(s+.12)],.03,0x3a3c40)}
  // 手軔機：h＝車端缺口裡的白色平輪（2013、2079），在正對車側的右端；v＝左端直立輪（401、20004 在①那側），v2＝②那側左端（30018）
  if(o.hb=='h'){const x=-hw+.5;k.B(x-.26,x+.26,S[0][1]+.03,yT-lt-.015,h+.001,h+.006,0x0d0e10);d.R([x,yT-.42,h+.13],[x,yT-.2,h+.13],.05,0x2c2e32);brakeWheel(d,'y',x,yT-.19,h+.13,.2,0xd9d9d4);d.B(-hw+.04,-hw+.2,yT-.33,yT-.13,h,h+.02,0xd4d5d1)}
  else if(o.hb){const q=o.hb=='v'?-1:1,x=q*(hw-.42),z=q*h;d.R([x,.62,z-q*.05],[x,.62,z+q*.09],.04,cr);brakeWheel(d,'z',x,.6,z+q*.09,.19,0x46484c);d.R([x,.6,z],[x-q*.55,.68,z-q*.7],.03,cr);d.R([x,.42,z],[x,.14,z],.022,cr)}
  {for(const e of[-1,1]){l.F(out.map(([z,y])=>[e*xw,y,z]),c);l.Q([e*(hw+.004),yT-lt,-h],[e*(hw+.004),yT-lt,h],[e*(hw+.004),yT,h],[e*(hw+.004),yT,-h],cr);for(const[s,w,y0]of o.plates||[])l.Q([e*xw,y0,-e*s-w/2],[e*xw,y0,-e*s+w/2],[e*xw,.88,-e*s+w/2],[e*xw,.88,-e*s-w/2],c)}l.Q([-hw,yT-.012,-h],[hw,yT-.012,-h],[hw,yT-.012,h],[-hw,yT-.012,h],dk);for(const a of[-1,1]){l.F([[-hw,S[0][1],a*h],[hw,S[0][1],a*h],[hw,yT,a*h],[-hw,yT,a*h]],ce);l.B(-.12,.12,.76,1.0,a*h,a*L/2,0x35373a);bg(l,null,a*bc/2,{lo:1,c:o.bg||0x33363c})}l.B(-.2,.2,.62,yT-.05,-h+.2,h-.2,0x222326)}
  for(const q of[k,d,l])q.tint(0x7d7b78,(x,y,z)=>y<.7?.07:y>yT-.03?.05:.03);
  return{hi:k,near:d,lo:l,X:()=>xw+.002}};
 // 軸蓋漆的白色圓角三角框＋三顆螺栓，每顆軸轉的角度不一樣（1003、2013、20004、30018、307 都有）
 const triA=(r,c)=>cell('axt'+r+c,.17,.17,(g,w)=>{g.translate(w/2,w/2);g.rotate(r);g.strokeStyle=g.fillStyle=c;g.lineWidth=.013;g.lineJoin='round';g.beginPath();for(let i=0;i<3;i++){const a=i*2.0944-1.5708,q=.034,x=Math.cos(a)*.047,y=Math.sin(a)*.047;g.arc(x,y,q,a-1.0472,a+1.0472)}g.closePath();g.stroke();for(let i=0;i<3;i++){const a=i*2.0944-1.5708;g.beginPath();g.arc(Math.cos(a)*.04,Math.sin(a)*.04,.0155,0,7);g.fill()}});
 const axl=(bc,b3,xw,c='#d3d5d3')=>e=>{const L=[],D=1.122-xw-.008;let i=0;for(const a of[-1,1])for(const q of b3?[-1.52,0,1.52]:[-.825,.825]){L.push([triA([0,.5,1.05,1.6][(i*3+(e>0?1:0))%4],c),a*bc/2+q,.41,e,undefined,D]);L.push([ART.line(.1,c),a*bc/2+q,.55,e,undefined,D-.012]);i++}return L};
 // o.adj＝[倍率, 偏移]：照片是用轉向架當尺，車身離鏡頭比較近所以量出來偏大，用車長 13.5 m 修回來
 // o.G＝看不清楚的字，只畫灰條（未確認）；o.C＝圓圈①②的位置：①在一側的左端、②在另一側的右端，是車的同一端（1003、2013、20004、219、401、30018、307、35B10001、10011 都符合）
 // 平車貼字：o.T＝[字, 寬, s 中心, y 中心, 實際字高, 顏色?]，都是照片量的；NO／PRE 換成車號
 const flatDec=o=>{const ax=o.nt?()=>[]:axl(o.bc,o.b3,o.xw,o.ac);if(o.adj){const[k,m]=o.adj,f=x=>(x-m)/k;o={...o,T:o.T.map(([x,w,s,y,h,c])=>[x,w/k,f(s),1.1-(1.1-y)/k,h/k,c]),A:o.A.map(([n,s,y,...a])=>[n,f(s),1.1-(1.1-y)/k,...a]),G:(o.G||[]).map(([s,y,w])=>[f(s),1.1-(1.1-y)/k,w/k]),C:o.C&&[f(o.C[0]),1.1-(1.1-o.C[1])/k]}}return(t,no,e)=>{const T=TYPES[t],L=ax(e);for(const[x,w,s,y,h,c]of o.T){const q=x.replace('PRE',T.pre).replace('NO',no);if(/NO/.test(x)&&!no||/PRE/.test(x)&&!no)continue;L.push(...fit(q,h/(/[\u3000-\uffff]/.test(q)?.9:.73),w,s,y,e,c||W))}for(const[n,s,y,...a]of o.A||[])L.push([ART[n](...a),s,y,e]);for(const[s,y,w]of o.G||[])L.push([ART.line(w,'#8b8d8f'),s,y,e]);if(o.C){const[q,y]=o.C;L.push([e>0?ART.c2(W):ART.c1(W),e*q,y,e])}if(o.E&&e>0)for(const[x,h,s,y,z]of o.E)L.push([word(x,h,W),s,y,1,z]);return L}};
 Object.assign(ART,{ln2:(c,h)=>cell('l2'+c+h,.03,h,(g,w,H)=>{g.fillStyle=c;g.fillRect(.006,0,.018,H)}),tkt:(c,w,h)=>cell('tk'+c+w+h,w,h,(g)=>{g.fillStyle=c;g.fillRect(0,0,w,h);if(w>.2){g.fillStyle='#6b6f75';g.fillRect(0,.022,w,.012)}}),insq:c=>cell('iq'+c,.19,.19,(g,w,h)=>{g.strokeStyle=c;g.lineWidth=.011;g.beginPath();g.roundRect(.008,.008,w-.016,h-.016,.022);g.stroke();g.fillStyle=c;for(const[x,y,q]of[[.03,.032,.055],[.105,.032,.05],[.035,.072,.12],[.075,.1,.035],[.035,.125,.045],[.11,.125,.045],[.04,.155,.11]])g.fillRect(x,y,q,.011)}),mini:c=>cell('mn'+c,.075,.12,(g,w,h)=>{g.strokeStyle=c;g.lineWidth=.008;g.strokeRect(.006,.006,w-.012,h-.012);g.fillStyle=c;g.fillRect(.022,.03,.03,.02);g.fillRect(.022,.07,.03,.02)})});
 Object.assign(FRT,{flatDec,axl});FRT.flat=flat;FRT.bogie3=bogie3;
 // ---- 貨櫃：20、40 呎用 ISO 668 標準外形尺寸（6.058／12.192×2.438×2.591 m）；半高櫃高度是照片估的 ----
 const boxes=q=>{const k=K();for(const[t,z,c]of q.L)box(k,t,z,q.H,c,q.lo);return k};
 const box=(k,t,z,y0,col,lo)=>{const Lx=t=='c40'?12.192:6.058,w=1.219,Hh=t=='half'?1.7:2.591,h=Lx/2,y=y0+.012,c=col,m=(f)=>cc(col).map(v=>v*f),cp=m(1.12),cd=m(.8);k.at(z);
  // 遠看：一個盒子，角柱、上下梁、直肋只畫成平的條子
  if(lo){const hf=t=='half',yt=y+Hh-(hf?.1:0);k.B(-w+.03,w-.03,y,yt,-h+.02,h-.02,c,'b');if(hf)k.Q([-w+.05,yt+.01,-h+.1],[w-.05,yt+.01,-h+.1],[w-.05,yt+.01,h-.1],[-w+.05,yt+.01,h-.1],0x7d5246);
   for(const e of[-1,1]){const q=(y0,y1,z0,z1,k1)=>k.Q([e*w,y0,z0],[e*w,y0,z1],[e*w,y1,z1],[e*w,y1,z0],k1);for(const a of[-1,1])q(y,y+Hh,a*(h-.07)-.07,a*(h-.07)+.07,cp);q(yt-.12,yt,-h+.14,h-.14,cp);q(y,y+.13,-h+.14,h-.14,cp);if(hf)for(const v of[-1.93,-.97,0,.97,1.93])q(y+.13,yt-.12,v-.08,v+.08,cp)}k.at(0);return}
  // 角柱、上下梁、角件
  for(const e of[-1,1])for(const a of[-1,1]){k.B(e*(w-.12),e*w,y,y+Hh-.03,a*(h-.14),a*h,cp);if(!lo)for(const q of[y,y+Hh-.118])k.B(e*(w-.162),e*(w+.004),q,q+.118,a*(h-.178),a*(h+.004),cd)}
  if(t=='half'){const yt=y+Hh-.13;for(const e of[-1,1]){k.B(e*(w-.06),e*(w-.004),yt-.13,yt,-h+.1,h-.1,cp);k.B(e*(w-.06),e*(w-.004),y+.0,y+.13,-h+.1,h-.1,cp);for(const s of[-1,1])k.B(e*(w-.02),e*w,y,y+.1,s*1.05-.17,s*1.05+.17,0x141312);k.Q([e*(w-.05),y+.1,-h],[e*(w-.05),y+.1,h],[e*(w-.05),yt,h],[e*(w-.05),yt,-h],c);
     for(const s of[-1.93,-.97,0,.97,1.93])k.B(e*(w-.05),e*(w-.008),y+.12,yt-.1,s-.075,s+.075,cp,'l');if(!lo)for(const s of[-1.93,1.93]){k.R([e*(w+.0),y+.3,s],[e*(w+.0),yt+.05,s],.03,cp);k.B(e*w,e*(w+.05),y+.28,y+.42,s-.07,s+.09,cd)}}
    for(const a of[-1,1]){k.Q([-w+.1,y+.05,a*(h-.05)],[w-.1,y+.05,a*(h-.05)],[w-.1,yt,a*(h-.05)],[-w+.1,yt,a*(h-.05)],c);for(let i=-3;i<=3;i++)k.B(i*.3-.03,i*.3+.03,y+.1,yt,a*(h-.05),a*(h-.005),cp);k.B(-w+.1,w-.1,yt-.1,yt,a*(h-.06),a*(h-.003),cp);k.B(-w+.1,w-.1,y,y+.12,a*(h-.06),a*(h-.003),cp)}
    k.B(-w+.05,w-.05,yt-.02,yt+.05,-h+.15,h-.15,0x7d5246);if(!lo)for(const s of[-1.3,1.1])k.B(-.5,.5,yt+.05,yt+.13,s-.35,s+.35,0x8a5a4a);k.at(0);return}
  k.B(-w+.05,w-.05,y+Hh-.05,y+Hh-.01,-h+.1,h-.1,c,'b');
  for(const e of[-1,1]){k.B(e*(w-.06),e*(w-.004),y+Hh-.1,y+Hh-.02,-h+.1,h-.1,cp);k.B(e*(w-.06),e*(w-.004),y+.0,y+.16,-h+.1,h-.1,cp);
   if(lo)k.Q([e*(w-.025),y+.1,-h],[e*(w-.025),y+.1,h],[e*(w-.025),y+Hh-.05,h],[e*(w-.025),y+Hh-.05,-h],c);
   else{const n=t=='c40'?42:21,p=(Lx-.24)/n;for(let i=0;i<n;i++){const z0=-h+.12+i*p,A=[[z0,.045],[z0+p*.3,.045],[z0+p*.5,.01],[z0+p*.8,.01],[z0+p,.045]];for(let j=0;j<4;j++)k.Q([e*(w-A[j][1]),y+.14,A[j][0]],[e*(w-A[j+1][1]),y+.14,A[j+1][0]],[e*(w-A[j+1][1]),y+Hh-.08,A[j+1][0]],[e*(w-A[j][1]),y+Hh-.08,A[j][0]],j==1||j==3?cd:c)}}}
  // 前端板、後門（四根鎖桿）
  for(const a of[-1,1]){k.Q([-w+.08,y+.08,a*(h-.03)],[w-.08,y+.08,a*(h-.03)],[w-.08,y+Hh-.08,a*(h-.03)],[-w+.08,y+Hh-.08,a*(h-.03)],c);k.B(-w+.1,w-.1,y,y+.13,a*(h-.08),a*(h-.002),cp);k.B(-w+.1,w-.1,y+Hh-.12,y+Hh-.02,a*(h-.08),a*(h-.002),cp)}
  if(!lo){k.B(-.015,.015,y+.13,y+Hh-.12,h-.035,h-.022,cd);for(const x of[-.85,-.35,.35,.85]){k.R([x,y+.1,h-.0],[x,y+Hh-.1,h-.0],.03,0xb0aea6);k.R([x,y+1.05,h+.01],[x+(x<0?.24:-.24)*Math.sign(Math.abs(x)-.6||1),y+1.05,h+.02],.022,0xb0aea6)}for(let i=0;i<7;i++)k.B(-w+.12,w-.12,y+.3+i*.31,y+.36+i*.31,-h+.022,-h+.03,cd)}
  k.at(0)};

 const BLUE=0x2f5276,RUST=0x7e3a2c,GRN=0x3b6a55,GY=0x959ea0;
 const FL=(H,g)=>({c20:['c20'+H,{H,L:[['c20',0,BLUE]]}],c20x2:['c2'+H+g,{H,L:[['c20',g,RUST],['c20',-g,BLUE]]}],c40:['c40'+H,{H,L:[['c40',0,GRN]]}]});
 // 半高櫃側面的重量字（50F219 上那兩個櫃；櫃號範圍查不到，不顯示）
 // 半高櫃的字：櫃號 112、304、288 和重量照 50F219 照片（位置、大小也是那張量的）
 const npl=()=>cell('npl',.17,.1,(g,w,h)=>{g.fillStyle='#b9bdbe';g.fillRect(0,0,w,h);g.fillStyle='#4a4e52';for(const x of[.03,.058,.086,.114])g.fillRect(x,.028,.018,.045)});
 const halfTx=(H,zs)=>{const L=[];for(const e of[1,-1])zs.forEach((z,i)=>{const s=-e*z;['總重:25000kg','空重: 3650kg','料重:21350kg'].forEach((t,i)=>L.push(...fit(t,.095,.78,s+.5,H+1.29-i*.093,e,RED)));L.push(...fit('112',.21,.32,s-2.17,H+1.26,e,RED),...fit((s<0||zs.length<2)?'304':'288',.22,.31,s+.52,H+.49,e,RED));for(const q of[-2.52,2.56])L.push([npl(),s+q,H+.27,e])});return[L,()=>1.172]};
 // ---- 平車側面字 ----
 const fDec=o=>(t,no,e)=>{const L=[],T=TYPES[t],put=(r,s,y)=>L.push([r,s,y,e]),p=T.pre,w=o.w,y=o.y;
  if(o.c1!==undefined)put(ART.c1(W),o.c1,y);const f=o.fs||.07;(T.wtx||[]).forEach((x,i)=>put(word(x,f,W),w,y+(o.dy||.06)-i*f*1.25));
  if(no&&o.one)L.push(...run(p+no,.13,W,o.n,o.ny,e,1.04));else if(no){L.push(...run(p,.085,W,o.n-.06,o.ny+.13,e,1.1));L.push(...run(''+no,o.nh||.15,W,o.n,o.ny,e,1.06))}put(word(T.ph,.06,W),o.n+(o.one?.5:.27),o.ny+(o.one?0:.13));if(T.wt){const q=o.wn??o.n+.42;put(word('重 '+T.wt[0],.055,W),q,o.wy??o.ny+.02);put(word('空 '+T.wt[1],.055,W),q,(o.wy??o.ny+.02)-.075)}
  put(word('形式 '+T.form,.08,W),o.f,o.fy||y);for(const[s,k,yy]of o.box||[])put(ART[k](W),s,yy??y-.02);if(o.en&&no){L.push(...run(p,.08,W,o.en-.24,y-.01,e));L.push(...run(''+no,.13,W,o.en+.1,y,e))}
  return L};
 Object.assign(FRT,{boxes,fDec,FL});
 const w4=(a,s,w,ys,h)=>a.map((x,i)=>x&&[x[0],w*x[1],s-w/2+w*x[1]/2,ys[i],h]).filter(Boolean);
 const F35={L:14.43,B:13.5,W:2.89,H:1.1,bc:9.9},H1={...FL(1.1,3.08),half:['half1.1',{H:1.1,L:[['half',0,GY]]}]},h1L=l=>l=='half'?halfTx(1.1,[0]):null,Wt='#c9ccca';
 def('35F1000',{kind:'flat',cat:'平車',name:'35F1000 平車',form:1000,pre:'35F',ph:'ㄆㄍㄟ',L:14.43,geo:'35F1000',make:()=>flat({...F35,adj:[1.024,.045],sill:[[6.75,.861],[0,.861]],lt:.062,ow:.014,deck:0x7c7470,plates:[[-.965,.75,.61],[.945,.57,.65],[2.085,.39,.64]],hooks:13,locks:[-6,-3.05,-.12,.12,3.05,6],gear:[[-2.16,-1.94,.63,.86,1.0,.1],[-.22,.39,.6,.84,.55,.14],[1.5,1.84,.54,.85,.5,.3]],rods:[[-.18,.56],[.3,.56]]}),
  decals:flatDec({bc:9.9,xw:1.431,adj:[1.024,.045],C:[5.95,.9],T:[...w4([['皮重17.75公噸',1],['載重35公噸',.84],['全長13.50公尺',1],['(高2.1公尺)',1]],-5.28,.36,[1.0,.955,.912,.867],.034),['PRE',.22,-1.15,.897,.06],['ㄆㄍㄟ',.2,-.86,.897,.062],['NO',.38,-1.075,.715,.108],['重53',.1,-.7,.75,.036],['空18',.1,-.7,.675,.036],['形式',.17,3.63,.897,.072],['1000',.23,3.865,.897,.066],['PRE',.22,6.36,.888,.06],['NO',.39,6.695,.905,.108]],
   A:[['insq',1.99,.73,W],['tkt',1.115,.727,Wt,.12,.14],['tkt',2.195,.727,Wt,.12,.14],['tkt',1.965,.905,W,.05,.07],['mini',2.07,.92,W],['bow',2.22,.9,W]]}),
  loads:H1,load:'c20x2',mkLoad:boxes,lk:'box',loadDecal:h1L,no:[1001,1100,[1067]],tare:17.75,cap:35,wt:[53,18]});
 def('35F2000',{kind:'flat',cat:'平車',name:'35F2000 平車',form:2000,pre:'35F',ph:'ㄆㄍㄟ',L:14.43,geo:'35F2000',make:()=>flat({...F35,adj:[1.034,-.195],sill:[[6.75,.843],[0,.843]],lt:.115,ow:.05,rib:0x2a3038,body:0x1a1c1f,deck:0x7e7e83,lines:[-1.0,1.0],plates:[[.95,.58,.57],[1.91,.42,.57]],hooks:19,hb:'h',locks:[-6,-3.05,-.12,.12,3.05,6],rods:[[-.27,.5],[.09,.5]]}),
  decals:flatDec({bc:9.9,xw:1.395,ac:'#f0f2f1',E:[['鬆⇔緊',.085,-.95,1.045,6.768]],adj:[1.034,-.195],G:[[-5.57,.955,.46]],C:[5.79,.875],T:[['載重35公噸',.4,-5.6,.868,.07],['全長13.50公尺',.47,-4.815,.94,.062],['(高2.1公尺)',.3,-4.77,.862,.056],['PRE',.25,-1.455,.91,.112],['NO',.35,-1.1,.91,.112],['ㄆㄍㄟ',.2,-.76,.9,.07],['重53',.13,.065,.955,.036],['空18',.13,.065,.885,.036],['形式',.16,4.33,.915,.066],['2000',.28,4.56,.915,.062],['PRE',.21,5.79,.918,.1],['NO',.3,6.09,.918,.1]],
   A:[['insq',1.795,.66,W],['tkt',1.12,.665,Wt,.115,.165],['tkt',1.755,.87,W,.045,.075],['mini',1.875,.9,W],['bow',1.47,.935,W],['ln2',-.21,1.07,W,.055]]}),
  loads:H1,load:'half',mkLoad:boxes,lk:'box',loadDecal:h1L,no:[2001,2100,[2034]],cap:35,wt:[53,18]});
 const F50=(k,o,q,z)=>def(k,{kind:'flat',cat:'平車',pre:'50F',geo:k,make:()=>flat({H:1,W:2.8,b3:1,hooks:15,nt:1,ow:.02,lt:.095,deck:0x7b7876,lkw:.03,lkl:.3,locks:[-z-2.9,-z+2.9,z-2.9,z+2.9],...q}),L:q.L,loads:{half:['half'+k,{H:1,L:[['half',z,GY],['half',-z,GY]]}],c20x2:['c50',{H:1,L:[['c20',3.42,RUST],['c20',-3.42,BLUE]]}],c40:['c4050',{H:1,L:[['c40',0,GRN]]}]},load:'half',mkLoad:boxes,lk:'box',loadDecal:l=>l=='half'?halfTx(1,[z,-z]):null,cap:50,...o});
 F50('50F200',{name:'50F200 平車',form:200,ph:'ㄆㄛ',no:[201,235],tare:26.6,wt:[77,27],decals:flatDec({bc:9.55,b3:1,nt:1,C:[6.61,.8],xw:1.38,T:[...w4([['皮重26.60公噸',1],['載重50公噸',.88],['全長14.7公尺',.91],['(高1.8公尺)',1]],-1.865,.33,[.76,.67,.587,.497],.034),['PRE',.24,-.42,.795,.054],['ㄆㄛ',.13,-.195,.8,.058],['NO',.32,-.37,.66,.115],['重77',.12,-.33,.53,.034],['空27',.12,-.33,.45,.034],['形式',.19,4.025,.77,.062],['200',.19,4.245,.77,.055],['C.Y',.13,1.835,.425,.05]],
   A:[['insq',1.325,.48,W],['mini',1.17,.55,W],['tkt',1.17,.43,W,.04,.052],['bow',1.03,.66,W],['ln2',-.6,.955,W,.075]]})},{L:15.6,B:14.7,bc:9.55,sill:[[7.35,.7],[4.0,.7],[2.1,.355],[0,.355]],cy:.4,slots:[[.775,.23,.4,.58],[1.6,.18,.4,.58]]},3.8);
 F50('50F400',{name:'50F400 平車',form:400,ph:'ㄗㄆㄛ',no:[401,432],tare:25.69,wt:[76,26],decals:flatDec({bc:9.5,b3:1,nt:1,G:[[-1.75,.66,.32],[-1.71,.6,.38]],C:[6.52,.705],xw:1.38,T:[...w4([['皮重25.69公噸',1],['載重50公噸',.82],0,0],-1.705,.41,[.8,.73],.035),['PRE',.23,-.095,.83,.062],['ㄗㄆㄛ',.2,.175,.835,.06],['NO',.28,-.09,.695,.108],['重76',.12,-.035,.565,.034],['空26',.12,-.035,.5,.034],['形式',.18,4.12,.79,.06],['400',.18,4.37,.79,.055]],
   A:[['insq',1.33,.59,W],['mini',1.16,.545,W],['tkt',1.16,.645,W,.04,.052],['bow',1.495,.755,W],['npl2',-5.725,.705],['npl2',5.775,.72],['ln2',.0,.955,W,.075]]})},{L:15.7,B:14.8,bc:9.5,sill:[[7.4,.66],[3.9,.66],[2.0,.44],[0,.44]],cy:.46,hb:'v',gear:[[-1.75,-1.45,.24,.45,.6,.2],[-.9,-.7,.3,.45,.7,.15],[.1,.45,.3,.45,.6,.2]],rods:[[-1.2,.33],[-.45,.3]]},3.37);
 ART.npl2=npl;
}
