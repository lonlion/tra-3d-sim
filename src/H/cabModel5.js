// EMU500 機電更新車駕駛台。此檔和 cabs3.js 在同一個 W3.cab 閉包內。
// 面盤順序、標牌、按鈕顏色、錶種、總控制器刻度與司軔閥刻度盤，依更新車實照逐項核對（素材不入庫）。
// 尺寸由照片比例換算。讀不出來的標牌留白框，貼在台上的臨時告示不重製。ATP 螢幕實際位置未拍到全景，沿用右側，屬推定。
CAB.emu500=()=>{
  const wall='#dcdcd8',board='#161614',deck='#1c1c1a',trim='#4d7f63',ink='#e6e4da';
  front([[[-1.08,-.17],[.5,-.17],[.5,.43],[-1.08,.43]],
         [[.86,-.12],[1.4,-.12],[1.4,.4],[.86,.4]]],
        {c:wall,r:.1,t:.1,trim,gc:'#232527',cl:1});
  side(-1,{c:wall,win:[[-.25,-.12],[.85,-.12],[.85,.36],[-.25,.36]],wc:trim});
  side(1,{c:wall});
  ceil(.6,wall,{c2:'#b9bcbe',visor:[-1,.42,.455,.07,'#26282b']});
  const D=desk([[-1.13,-.83],[-.57,-1.02],[.48,-1.02],[.63,-.98]],
               {c:board,ct:deck,h:.287,yb:-.424,dd:.35,th:.33,tm:'pl'});
  const [L,C]=D.P;
  // 字放進貼圖冊。v 直書、b 銀框、bg 底色
  const word=(F,x,y,w,h,s,o={})=>{
    const uv=alloc(w,h,(c,X,Y)=>{
      if(o.bg){c.fillStyle=o.bg;c.fillRect(0,0,X,Y)}
      if(o.b){c.strokeStyle='#b9b8b0';c.lineWidth=Math.max(2,Y*.07);c.strokeRect(c.lineWidth/2,c.lineWidth/2,X-c.lineWidth,Y-c.lineWidth)}
      const rows=o.v?[...s]:s.split('|'),k=o.b?.8:.94;
      const z=Math.min(Y/rows.length*k,X*k/Math.max(...rows.map(q=>[...q].reduce((a,ch)=>a+(ch.charCodeAt()>255?1:.58),0))));
      rows.forEach((q,i)=>tx(c,q,X/2,Y*(i+.54)/rows.length,z,o.c||ink,o.wt||600));
    },'w5'+[w,h,s,o.c,o.bg,o.b,o.v],o.ppm||4200);
    const g=new THREE.PlaneGeometry(w,h);
    g.attributes.uv.array.set([uv[0],uv[3],uv[1],uv[3],uv[0],uv[2],uv[1],uv[2]]);
    put('at',g,F,[x,y,o.z??.0042],'#ffffff',[0,0,o.a||0],0,o.B||bk);
  };
  // 黑底銀框的標牌，略微凸起
  const tag=(F,x,y,w,h,s,o={})=>{put('pl',plG(w,h,.0022,.0006,.0005),F,[x,y,0],'#0f0f0e');word(F,x,y,w,h,s,{b:1,z:.0028,...o})};
  // 有銀圈的按鈕，f 給亮度 0～1
  const push=(F,x,y,r,c,f)=>{
    put('me',cy(r*1.2,.006,32,r*1.14),F,[x,y,0],'#c9cbc8');put('gl',cy(r*1.03,.0065,28),F,[x,y,0],'#191919');
    const m=new THREE.MeshStandardMaterial({color:c,roughness:.34,emissive:c,emissiveIntensity:0});
    const q=new THREE.Mesh(cy(r,.008,30,r*.95),m);q.applyMatrix4(F_off(F,[x,y,.003]));root.add(q);
    if(f)upd.push(s=>{const v=+f(s);if(m.emissiveIntensity!==v){m.emissiveIntensity=v;dirty=1}});
  };
  // 深燈罩的指示燈（自動門燈、泊車燈）
  const jewel=(F,x,y,r,c,f)=>{
    put('gl',cy(r*1.1,.004,30),F,[x,y,0],'#0e0e0e');
    const m=new THREE.MeshStandardMaterial({color:c,roughness:.2,emissive:c,emissiveIntensity:0});
    const q=new THREE.Mesh(cy(r,.014,30,r*.94),m);q.applyMatrix4(F_off(F,[x,y,.003]));root.add(q);
    put('gl',to(r*.55,r*.05,24),F,[x,y,.0172],c);
    upd.push(s=>{const v=+f(s);if(m.emissiveIntensity!==v){m.emissiveIntensity=v;dirty=1}});
  };

  // ---- 左斜台：站名顯示、監聽喇叭、音量（更新車沒有舊款的九顆方鈕） ----
  const B=F_off(L,[.183,.172,.006]);
  box('pl',B,0,0,-.014,.169,.316,.028,'#26282a');
  plate(B,0,0,.174,.326,'#2b2d2f',{d:.014,r:.007});
  const K=F_off(B,[0,0,.014]);
  put('gl',frG(.135,.086,.118,.067,.005,.005,.003,.001),K,[0,.095,0],'#101110');
  scrn(K,0,.095,.118,.067,'led',400,{m:.001,s:0,d:.002,r:.001,z:0,c:'#101110'});
  for(let j=0;j<7;j++)for(let i=0;i<8;i++){
    const n=j===0||j===6?4:j===1||j===5?6:8;
    if(i<n)put('at0',cy(.0021,.0006,8),K,[(i-(n-1)/2)*.0078,-.022-j*.0078,0],'#08090a');
  }
  word(K,0,.006,.05,.011,'監聽喇叭',{z:.001});
  put('me',cy(.0125,.014,24,.0115),K,[0,-.112,0],'#a9a9a4');put('me',dm(.0115,.25),K,[0,-.112,.014],'#c9c9c4');
  word(K,0,-.1335,.05,.011,'音量開關',{z:.001});

  // ---- 正面盤：四顆按鈕、三顆圓錶、輛數牌、自動門燈與泊車燈、三個開關 ----
  const bx=[-.468,-.382];
  for(const [x,y,s,c,f] of [[bx[0],.19,'降　弓','#e2443f',null],[bx[1],.19,'VCB 切開','#151515',null],
      [bx[0],.113,'昇　弓','#1f5a46',null],[bx[1],.113,'中性區間|繼電器按鈕','#e88a10',s=>s.neut?1.5:0]]){
    push(C,x,y,.0172,c,f);tag(C,x,y+.0315,.048,.016,s);
  }
  // 粉筆寫的車號，跟著本趟編組
  if(W3.cabNo)word(C,-.425,.247,.085,.026,W3.cabNo,{c:'#e9e4bf',wt:500,a:.03});
  for(const x of [-.512,.262])for(const y of [.018,.272])scw(C,x,y,.0005);
  // 緊急按鈕在盤頂的金屬座上
  put('me',plG(.072,.066,.026,.003),C,[-.425,.315,0],'#a3a09a');mush(C,-.425,.315,.0255,'#c2544c',.02);

  const gauge5=(x,r,o,needles)=>{
    const y=.158;
    put('gl',cy(1.17*r,.011,40,1.12*r),C,[x,y,0],'#0b0b0c');put('gl',to(r*1.05,.0042,40),C,[x,y,.012],'#131314');
    const A=v=>(o.a0+(o.a1-o.a0)*v/o.max)*PI/180;
    const uv=alloc(r*2,r*2,(c,w)=>{
      const a=w/2,g=c.createRadialGradient(a,a,.3*a,a,a,a);
      g.addColorStop(0,o.face[0]);g.addColorStop(.88,o.face[1]);g.addColorStop(1,o.face[2]);c.fillStyle=g;c.fillRect(0,0,w,w);
      const ring=(v0,v1,R,t,f)=>{c.strokeStyle=f;c.lineWidth=t*a;c.beginPath();c.arc(a,a,R*a,-A(v0),-A(v1));c.stroke()};
      if(o.red)ring(o.red[0],o.red[1],.9,.09,'#8c2f3c');
      for(let i=0;i<=o.max/o.sub;i++){
        const v=i*o.sub,q=A(v),big=i%o.big===0,u=Math.cos(q),t=-Math.sin(q);
        c.strokeStyle='#17181a';c.lineWidth=a*(big?.032:.015);c.beginPath();c.moveTo(a+.95*a*u,a+.95*a*t);c.lineTo(a+(big?.8:.86)*a*u,a+(big?.8:.86)*a*t);c.stroke();
      }
      for(let v=0;v<=o.max;v+=o.num){const q=A(v);tx(c,String(v),a+.62*a*Math.cos(q),a-.62*a*Math.sin(q),a*.19,'#1b1c1e',600)}
      for(const [s,px,py,z,f] of o.text)tx(c,s,a+px*a,a+py*a,z*a,f||'#222324',600);
    },'g5'+x,3600);
    const face=new THREE.CircleGeometry(r,40),q=face.attributes.uv;
    for(let i=0;i<q.count;i++)q.setXY(i,uv[0]+q.getX(i)*(uv[1]-uv[0]),uv[2]+q.getY(i)*(uv[3]-uv[2]));
    put('gf',face,C,[x,y,.012],'#fff');
    for(const [j,[read,c,w]] of needles.entries()){
      const pivot=new THREE.Group,pointer=ndl(r*.95,c,w||.8);
      pivot.applyMatrix4(F_off(C,[x,y,.0132+j*.0012]));pivot.add(pointer);root.add(pivot);
      pointer.name=o.name+j;
      upd.push(s=>{const z=A(Math.min(o.max,Math.max(0,read(s)||0)));if(Math.abs(pointer.rotation.z-z)>1e-4){pointer.rotation.z=z;dirty=1}});
    }
    put('me',cy(r*.13,.004,20),C,[x,y,.0155],o.hub||'#d9d9d4');put('gs',dm(r,.06,30),C,[x,y,.019],'#fff');
  };
  // 左：馬達電流 0～500 A。中：總風缸紅針、軔管黑針。右：兩轉向架軔缸。後兩顆是粉紫色面、kg/cm²、滿刻度 12
  const pink=['#dfc9de','#d6bfd6','#9a869b'],kg={max:12,sub:.25,big:4,num:2,a0:228,a1:-48,face:pink};
  gauge5(-.254,.0525,{name:'e5A',max:500,sub:10,big:5,num:100,a0:212,a1:-30,face:['#eceada','#deddc8','#8f8e80'],hub:'#b8b5a6',
    text:[['A',0,.5,.22],['～',0,.66,.16]]},[[s=>Math.abs(s.amp),'#15171a']]);
  gauge5(-.139,.0525,{...kg,name:'e5P',red:[3.6,5],text:[['PRESSURE GAUGE',0,-.3,.1],['kg/cm²',0,.42,.11]]},
    [[s=>s.bp,'#15171a'],[s=>s.mr,'#c3202a',1.05]]);
  gauge5(-.024,.0525,{...kg,name:'e5B',red:[0,3.6],text:[['PRESSURE GAUGE',0,-.3,.1],['kg/cm²',0,.42,.11]]},
    [[s=>s.bc*.98,'#15171a'],[s=>s.bc,'#c3202a']]);
  // 掛在盤上的輛數牌，數字跟本趟編組
  {const F=F_off(C,[.068,.153,.008]),n=String(W3.cabN||8);put('gl',plG(.076,.142,.0025,.003),F,[0,0,0],'#3f939b');
   word(F,0,.047,.06,.03,'電車',{z:.003});word(F,0,-.002,.05,.062,n,{z:.003,wt:700});word(F,0,-.05,.03,.03,'輛',{z:.003});
   put('pl',plG(.012,.018,.006,.002),F,[0,.073,.001],'#e8e8e4')}
  tag(C,.147,.245,.044,.0145,'自動門燈');jewel(C,.147,.217,.0165,'#0f8f62',s=>s.doors?0:1.3);
  tag(C,.222,.245,.042,.0145,'泊 車 燈');
  // 停留軔機緊軔全亮、鬆軔半亮。遊戲未模擬停留軔機，以停車且逆轉機中立代表緊軔，為推定
  jewel(C,.222,.217,.0165,'#a81f24',s=>s.kmh<.3&&(!s.dir||s.doors)?1.6:.45);
  for(const [x,t,w] of [[.133,'儀錶燈減光開關',.046],[.186,'駕駛室燈減光開關',.05],[.239,'標誌燈開關',.046]])tag(C,x,.17,w,.0135,t);
  for(const [x,w,a] of [[.133,.031,-.35],[.186,.031,-.1],[.239,.022,.3]]){
    put('gl',plG(w,.076,.003,.001),C,[x,.116,0],'#0c0c0c');put('pl',plG(w*.5,.03,.0025,.001),C,[x,.116,.003],'#050505');
    put('pl',plG(.0095,.0085,.019,.0015),C,[x,.112,.003],'#dcd9cb',[a,0,0]);
  }
  // 白漆手繪的調光記號
  for(const [y,n] of [[.143,4],[.086,8]]){put('at0',to(.0052,.0013,16),C,[.1595,y,.0008],'#dcd8c4');for(let i=0;i<n;i++){const a=i*2*PI/n+(n>4?.2:PI/4);box('at0',C,.1595+Math.cos(a)*.0098,y+Math.sin(a)*.0098,.001,.0052,.0015,.0005,'#dcd8c4',[0,0,a])}}
  word(C,.2675,.134,.026,.018,'ON',{c:'#dcd8c4',a:.04});word(C,.2675,.1,.028,.018,'OFF',{c:'#dcd8c4',a:.04});
  box('at0',C,.2675,.1185,.001,.026,.0013,.0004,'#dcd8c4',[0,0,.04]);

  // ---- ATP 螢幕：黑框、不鏽鋼托架 ----
  put('me',plG(.222,.19,.006,.004),C,[.405,.172,0],'#a9aaa6');
  scrn(C,.405,.174,.19,.15,'atp',110,{m:.012,r:.006,d:.02,z:.006,c:'#121313'});

  // ---- 桌面左側。兩支調光推桿、球頭汽笛桿、細桿與旋鈕照舊照，標牌讀不出來不寫字 ----
  const A=D.D(-.5);
  plate(A,0,-.09,.15,.127,'#232321',{d:.003});
  for(const i of [-1,1]){
    const x=i*.033;
    box('me',A,x,-.09,.005,.042,.08,.002,'#777b7c');box('gl',A,x,-.09,.007,.013,.068,.002,'#141516');
    put('gl',cy(.005,.024,10),A,[x,-.09,.008],'#141414',[i*.22,0,0]);
  }
  const U=D.D(-.36);
  plate(U,0,-.053,.099,.087,board);rot(U,.015,-.056,.011,-.25);
  put('me',cy(.0024,.066,10),U,[-.027,-.046,.003],'#acaeb1',[-.12,0,0]);put('me',cy(.006,.014,8),U,[-.027,-.038,.069],'#b5975d');
  plate(U,0,-.159,.1,.107,'#232321');
  put('me',cy(.017,.014,20,.012),U,[0,-.157,.003],'#c9cbce');put('me',cy(.005,.048,10),U,[0,-.157,.017],'#c9cbce');put('gl',spG(.016),U,[0,-.157,.068],'#0d0e10');
  // 三顆指示燈：故障、動輪空轉、電車線電壓
  const P=D.D(-.2);
  plate(P,0,-.082,.158,.108,'#20201e',{d:.003,r:.008});
  for(const [i,[t,c,f]] of [['故障指示燈','#e5322b',s=>s.fault||s.atp?1.4:.05],['動輪空轉','#1079c9',()=>.05],['電車綫電壓','#f6b40c',s=>s.kv>15?1.1:0]].entries()){
    const x=(i-1)*.046,y=-.092;
    tag(P,x,y+.034,.043,.0135,t,{z:.0032});put('gl',cy(.0178,.007,28),P,[x,y,.003],'#121312');
    const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:0,roughness:.25}),q=new THREE.Mesh(dm(.0162,.5,26),m);
    q.applyMatrix4(F_off(P,[x,y,.0098]));root.add(q);
    upd.push(s=>{const v=+f(s);if(m.emissiveIntensity!==v){m.emissiveIntensity=v;dirty=1}});
  }

  // 主控制器、逆轉機、司軔閥各用一個樞軸，隨遊戲狀態更新
  const moving=(F,p,name,axis,read,parts,glue)=>{
    const holder=new THREE.Group,arm=new THREE.Group;
    holder.applyMatrix4(F_off(F,p));arm.name=name;
    const meshes={};
    for(const [m,g,q,c,a,s] of parts)put(m,g,null,q,c,a,s||0,meshes);
    if(glue)glue(meshes);
    flush(meshes,arm);holder.add(arm);root.add(holder);
    upd.push(s=>{const angle=read(s);if(Math.abs(arm.rotation[axis]-angle)>1e-4){arm.rotation[axis]=angle;dirty=1}});
  };
  // ---- 總控制器：OFF、INCH、10～110。刻線每 5 km/h 一條，把手往司機側拉為加速 ----
  const T=F_off(D.D(.005),[0,-.05,0]);
  put('me',plG(.208,.17,.006,.003),T,[.03,-.1,0],'#c4c3bb');
  for(const x of [-.064,.124])for(const y of [-.027,-.173])put('me',cy(.0055,.0016,6),T,[x,y,.006],'#7d766c');
  const R0=.05,dy=-.1,dx=-.025,step=.103,a0=-.7,pos=v=>v<=0?0:v<10?1.4:1.8+v/10,ang=v=>a0+pos(v)*step;
  const lo=-1.05,hi=1.02;
  // 鼓面：u 向右、v 由遠到近
  const arc=(w,uv,r=R0,n=40)=>{
    const p=[],q=[],u=[],I=[];
    for(let j=0;j<=n;j++){
      const a=lo+(hi-lo)*j/n;
      for(const s of [0,1]){p.push((s-.5)*w,-Math.sin(a)*r,Math.cos(a)*r);q.push(0,-Math.sin(a),Math.cos(a));u.push(uv?uv[s]:0,uv?uv[3]-(uv[3]-uv[2])*j/n:0)}
      if(j<n){const k=j*2;I.push(k,k+2,k+3,k,k+3,k+1)}
    }
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(I);return g;
  };
  const SW5=.03,H5=(hi-lo)*R0;
  put('pl',plG(.094,.116,.0015,.002),T,[dx,dy,.006],'#0b0b0b');
  for(const e of [-1,1]){
    put('me',arc(SW5),T,[dx+e*.0275,dy,.004],'#d3d3cd');
    put('pl',new THREE.CylinderGeometry(R0*.995,R0*.995,.0012,40).rotateZ(PI/2),T,[dx+e*.0431,dy,.004],'#8f918e');
    const uv=alloc(SW5,H5,(c,X,Y)=>{
      const k=X/SW5,y=v=>(ang(v)-lo)*R0*k,q=m=>e<0?X-m*k:m*k;// m：離中央滑槽的距離
      c.fillStyle='#1b1c1d';
      const tick=(v,m,t=.0009)=>{const x0=q(.0004),x1=q(m);c.fillRect(Math.min(x0,x1),y(v)-t*k/2,Math.abs(x1-x0),t*k)};
      tick(0,.0065);tick(5,.0065);
      for(let v=10;v<=110;v+=5)tick(v,v%10?.0052:.0085);
      const say=(s,v,m,z)=>tx(c,s,q(m),y(v)+z*k*.04,z*k,'#1b1c1d',700,'center');
      say('OFF',0,.0165,.0052);say('INCH',5,.0172,.0052);
      for(let v=10;v<=110;v+=10)say(String(v),v,v>99?.0158:.0145,.0054);
      c.save();c.translate(q(.0255),y(42));c.rotate(-PI/2);tx(c,'km/h',0,0,.005*k,'#1b1c1d',600,'center');c.restore();
    },'drum5'+e,7000);
    put('at',arc(SW5,uv,R0+.0004),T,[dx+e*.0275,dy,.004],'#fff');
  }
  put('me',arc(.0215,null,R0*.985),T,[dx,dy,.004],'#9fa09c');
  moving(T,[dx,dy,.004],'e5Main','x',s=>ang(s.power!=null?s.power*110:(s.sc?Math.max(0,s.notch)/5*110:Math.max(0,s.notch)*22)),[
    ['me',cy(.0068,.062,16),[0,0,R0*.97],'#d5d6d2'],
    ['gl',cy(.0185,.132,28).clone().translate(0,0,-.066),[.012,0,R0+.066],'#0c0d0e',[0,PI/2,0]],
    ['me',cy(.0125,.012,20).clone(),[-.066,0,R0+.066],'#b9bab5',[0,PI/2,0]]
  ]);
  // 鑰匙開關（0、1）與標線
  put('me',cy(.0135,.008,28,.0125),T,[.068,-.057,.006],'#cfd0cc');put('gl',to(.0068,.0011,24),T,[.068,-.057,.0142],'#26282a');
  put('me',plG(.0026,.019,.017,.001),T,[.068,-.057,.0142],'#b9bab4');
  const dark={c:'#202122',z:.0066};
  word(T,.068,-.0285,.008,.01,'1',dark);word(T,.038,-.057,.008,.01,'0',dark);
  box('at0',T,.068,-.0385,.0063,.0011,.008,.0004,'#26282a');box('at0',T,.0475,-.057,.0063,.0085,.0011,.0004,'#26282a');
  // 逆轉機：梭形把手，尖端朝左指 F、0、R
  const rv=[.083,-.131];
  for(const [t,a] of [['F',-.55],['0',0],['R',.55]]){
    const u=-Math.cos(a),w=-Math.sin(a);
    word(T,rv[0]+u*.052,rv[1]+w*.052,.009,.0105,t,dark);
    box('at0',T,rv[0]+u*.0415,rv[1]+w*.0415,.0063,.0105,.0011,.0004,'#26282a',[0,0,a]);
  }
  {const S=new THREE.Shape;S.moveTo(-.036,0);S.quadraticCurveTo(-.016,.0135,.008,.0125);S.quadraticCurveTo(.03,.01,.034,0);S.quadraticCurveTo(.03,-.01,.008,-.0125);S.quadraticCurveTo(-.016,-.0135,-.036,0);
   const g=new THREE.ExtrudeGeometry(S,{depth:.011,bevelThickness:.004,bevelSize:.0035,bevelSegments:3,curveSegments:8});
   moving(T,[rv[0],rv[1],.006],'e5Dir','z',s=>-s.dir*.55,[['me',cy(.014,.003,26),[0,0,0],'#8e8f8b'],['gl',g,[0,0,.005],'#161718'],['at0',new THREE.ShapeGeometry(S),[-.0178,0,.0203],'#dcdcd6',0,[.5,.16,1]]])}

  // 四個白色撥柄的斷路器。上方直式標牌讀不完整，留框不寫字
  const Q=F_off(D.D(.234),[0,-.052,0]);
  plate(Q,0,-.028,.116,.09,'#151514',{d:.002,r:.003});
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.0265;
    tag(Q,x,-.003,.0105,.037,'',{z:.0032,ppm:3000});
    put('gl',plG(.018,.037,.003,.001),Q,[x,-.048,.002],'#0b0b0b');put('pl',plG(.0095,.0075,.017,.002),Q,[x,-.05,.004],'#dedbcd',[.5,0,0]);
  }

  // ---- 司軔閥：長橢圓鋁座、黑刻度環、彎桿黑球。V 運轉、1～7 常用、緊急；逆時針增加軔力 ----
  const Z=F_off(D.D(.385),[0,-.2,0]);
  put('pl',plG(.165,.25,.014,.012),Z,[0,0,-.002],'#1d1c1b');
  for(const x of [-.07,.07])for(const y of [-.11,.11])scw(Z,x,y,.012,.0036);
  {const S=new THREE.Shape,w=.058,h=.1,c=.026;S.moveTo(-c,h);S.lineTo(c,h);S.quadraticCurveTo(w*.98,h*.45,w,0);S.quadraticCurveTo(w*.98,-h*.45,c,-h);S.lineTo(-c,-h);S.quadraticCurveTo(-w*.98,-h*.45,-w,0);S.quadraticCurveTo(-w*.98,h*.45,-c,h);
   put('me',new THREE.ExtrudeGeometry(S,{depth:.004,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:14}),Z,[0,0,.012],'#b4b6a8')}
  for(const [x,y] of [[.024,.073],[0,-.088]])put('me',cy(.0042,.0016,14),Z,[x,y,.018],'#77786f');
  put('gl',cy(.0092,.0022,22),Z,[-.0235,.071,.0175],'#151515');put('me',plG(.003,.012,.012,.001),Z,[-.0235,.071,.0195],'#c2c3bd');
  const zt=.0182;
  put('gl',cy(.0475,.0018,44),Z,[0,0,zt],'#191a1b');
  put('pl',plG(.021,.042,.0018,.004),Z,[0,-.061,zt],'#101112');box('at0',Z,0,-.0605,zt+.0021,.0028,.032,.0004,'#e6e5dc');
  // 每段角度由刻度盤量得：V 到 1 約 20 度，以後每段 11.5 度，緊急 113 度
  const turn=s=>s.eb||s.notch<=-9?113:s.notch<0?8.5+11.5*Math.min(7,-s.notch):0,rad=PI/180;
  moving(Z,[0,0,zt],'e5Brake','z',s=>turn(s)*rad,[
    ['gl',cy(.0385,.0026,44),[0,0,.001],'#15171a'],['me',cy(.0165,.036,26,.0135),[0,0,.003],'#5d4d43'],['me',cy(.0105,.003,20),[0,0,.039],'#86766a'],['gl',plG(.0155,.0022,.0006,.0004,.0002),[0,0,.0418],'#1a1715',[0,0,.7]],
    ['gl',spG(.0195,24),[-.1055,.1215,.082],'#0d0e0f']
  ],B5=>{
    put('me',new THREE.TubeGeometry(new THREE.LineCurve3(V3(0,0,.02),V3(-.0262,.0301,.0315)),1,.0092,16),null,[0,0,0],'#5d4d43',0,0,B5);
    const d=new THREE.CatmullRomCurve3([V3(-.018,.0207,.028),V3(-.045,.0518,.041),V3(-.078,.0897,.061),V3(-.1,.115,.078)]);
    put('me',new THREE.TubeGeometry(d,18,.0062,12),null,[0,0,0],'#8c7f76',0,0,B5);
    // 刻度畫在跟把手一起轉的內盤上。圖的正下方對準固定白線
    const w=.076,uv=alloc(w,w,(c,X)=>{
      const k=X/w,r=X/2;c.translate(r,r);c.strokeStyle=c.fillStyle='#e4e2d4';c.lineCap='round';
      const bar=(deg,a,b,t)=>{const q=(90+deg)*rad;c.lineWidth=t*k;c.beginPath();c.moveTo(Math.cos(q)*a*k,Math.sin(q)*a*k);c.lineTo(Math.cos(q)*b*k,Math.sin(q)*b*k);c.stroke()};
      for(let n=1;n<=6;n++)bar(8.5+11.5*n,n===4?.0205:.0275,.0345,.0024);
      // 第 7 段到緊急以方框相連
      bar(89,.021,.0355,.0026);bar(113,.021,.0355,.0026);c.lineWidth=.0026*k;c.beginPath();c.arc(0,0,.021*k,(90+89)*rad,(90+113)*rad);c.stroke();
      const put5=(s,deg,z)=>{c.save();c.rotate(deg*rad);tx(c,s,0,.0285*k,z*k,'#e4e2d4',700,'center');c.restore()};
      put5('V',0,.0165);put5('r',-27,.0165);
    },'bv5',6400),g=new THREE.PlaneGeometry(w,w);
    g.attributes.uv.array.set([uv[0],uv[3],uv[1],uv[3],uv[0],uv[2],uv[1],uv[2]]);put('at',g,null,[0,0,.0042],'#fff',0,0,B5);
  });

  // ---- 右前上方：列車防護無線電、數位車速表、行調無線電主機 ----
  const pillar=Mx([.69,0,-1.12],[-.05,-.3,0]);
  put('pl',plG(.3,1.4,.05,.004),pillar,[0,-.15,-.055],'#c9c6be');
  {const X=F_off(pillar,[-.03,.335,0]);put('pl',plG(.19,.104,.04,.006),X,[0,0,0],'#ddd2a4');const z=.0405;
   put('gl',plG(.062,.028,.002,.002),X,[-.045,.032,z],'#20314a');put('pl',plG(.046,.014,.001,.001,.0004),X,[-.045,.032,z+.002],'#7c8574');
   put('pl',plG(.06,.062,.0015,.001),X,[-.02,-.018,z],'#b3201f');put('pl',cy(.0255,.003,30),X,[-.02,-.0185,z+.001],'#d8c690');
   lamp(X,-.02,-.0185,.0085,'#e2402f',s=>s.prs&&(performance.now()%700<420),z+.004);
   word(X,-.02,.0085,.05,.008,'發　　報',{z:z+.002});
   lamp(X,.034,.036,.0026,'#d8ffe0',()=>1,z);lamp(X,.055,.036,.0026,'#8f1a1a',s=>s.prs,z);
   const t={c:'#222',bg:'#eee9cf',z:z+.0006};
   word(X,.034,.0455,.014,.007,'電源',t);word(X,.055,.0455,.014,.007,'故障',t);word(X,.029,-.016,.014,.007,'音量',t);word(X,.07,-.016,.014,.007,'試驗',t);
   for(let i=0;i<5;i++)put('at0',cy(.0018,.0005,10),X,[.027+i*.0066,.0155,z],'#26241b');
   for(const x of [.029,.07])put('gl',cy(.0088,.009,20,.008),X,[x,-.034,z],'#141414');
   hitQ(X,0,0,.19,.104,z,'prs')}
  speed(pillar,-.045,.19,.15,.14);
  scrn(pillar,-.03,-.03,.19,.14,'radio',500,{m:.024,c:'#141517',d:.035});

  // ---- 左上方：停留軔機按鈕板、走道燈開關 ----
  {const X=Mx([-.72,.527,-1.1425],[.35,0,0]);put('me',plG(.15,.075,.003,.002),X,[0,0,0],'#9b9a92');
   const t={c:'#2b2c2c',z:.0036};
   word(X,-.02,.0305,.06,.0085,'停 留 軔 機',t);word(X,-.02,.0215,.07,.0075,'PARKING BRAKE',t);
   for(const [x,c,a,b,f] of [[-.048,'#a8322e','緊 軔','PARKING',s=>s.kmh<.3&&(!s.dir||s.doors)?.9:0],[0,'#1f7a54','鬆 軔','RELEASE',null],[.048,'#0d6b4b','輔助壓縮機','AUX. COMP',s=>s.mr<6.5?1:0]]){
    push(X,x,-.001,.0125,c,f);word(X,x,-.0235,.042,.008,a,t);word(X,x,-.0315,.04,.006,b,t);
   }
   put('me',plG(.03,.034,.003,.003),X,[.102,.004,0],'#b6b3aa');put('me',cy(.007,.01,16),X,[.102,.006,.003],'#77756d');
   word(X,.102,-.0205,.046,.0095,'走道燈開關',{c:'#222',bg:'#e9e7de',z:.001})}
  phone(Mx([-1.09,-.26,-.61],[0,.82,0]),0,0,.5);
};
