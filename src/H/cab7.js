// EMU700 駕駛台。依據（只供對照，不當貼圖）：
//  七堵機務段 EMU700 模擬機 2012-06-19 實拍影片截圖、EMC705 駕駛台側拍 2014-01-18、2009 年駕駛台正面照。
//  2027-01-02 起再照使用者提供的臺鐵 EMU700 操作手冊（內部文件，只供核對、不公開）：標字、開關方向、燈色、左側柱儀錶。
// 標牌只寫照片讀得出來的字；讀不出來的開關只做外形。尺寸由照片比例推算，沒有原廠圖。
CAB.emu700=()=>{
 const body='#d4d3cd',panel='#2b2826',deskTop='#211f1e',black='#18191c',pc='#1d1b1b',W='#e4e3dc',DEG=PI/180;
 front([[[-1.06,-.185],[1.24,-.185],[1.24,.43],[-1.06,.43]]],{c:body,r:.08,t:.14,trim:'#383632'});
 for(const e of [-1,1])side(e,{c:body,win:[[-.19,-.18],[.48,-.18],[.48,.41],[-.19,.41]]});
 ceil(.62,body,{visor:[-.5,.4,.46,.09]});
 const D=desk([[-1.32,-.553],[-.492,-1.027],[.437,-1.027],[1.23,-.516]],
  {c:panel,h:.312,yb:-.434,th:.407,ct:deskTop,tc:panel,hc:'#39332f',dd:.316,dy:.011});
 const [L,C,R]=D.P;

 // ---- 這一台專用的零件 ----
 // 白字標牌：比共用的銘牌清楚一倍。o.v 直書、o.a 旋轉
 const t7=(F,x,y,w,h,s,o={})=>{
  const uv=alloc(w,h,(c,X,Y)=>{
   const Q=o.v?[...s]:s.split('|'),n=Q.length,z=o.v?Math.min(Y/n*.98,X*.96):Math.min(Y/n*.86,X/Math.max(...Q.map(q=>[...q].reduce((a,k)=>a+(k.charCodeAt()>255?1:.56),0)))*.97);
   Q.forEach((q,i)=>tx(c,q,X/2,Y*(i+.53)/n,z,o.c||W,o.wt||700))
  },'t7'+[w,h,s,o.c,o.v],4600);
  const g=new THREE.PlaneGeometry(w,h);g.attributes.uv.array.set([uv[0],uv[3],uv[1],uv[3],uv[0],uv[2],uv[1],uv[2]]);
  put('at',g,F,[x,y,o.z??.0036],'#ffffff',[0,0,o.a||0],0,o.B||bk)
 };
 const ln=(F,x,y,w,h,a=0,c='#e9e8e2',z=.0034,B=bk)=>box('at0',F,x,y,z,w,h,.0004,c,[0,0,a]);
 const frame=(F,x,y,w,h,t=.0011)=>{for(const e of[-1,1]){ln(F,x+e*w/2,y,t,h);ln(F,x,y+e*h/2,w,t)}};
 // 調光旋鈕旁的白色漸寬弧
 const wedge=(F,x,y,r)=>{const S=new THREE.Shape;for(let i=0;i<=14;i++){const a=(150-i*8)*DEG,q=r+.0003+i*.00022;S[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}for(let i=14;i>=0;i--){const a=(150-i*8)*DEG;S.lineTo(Math.cos(a)*r,Math.sin(a)*r)}put('at0',new THREE.ShapeGeometry(S),F,[x,y,.0035],'#eceae4')};
 const dim=(F,x,y,r=.0105,a=-.5)=>{put('gl',cy(r*1.12,.004,28),F,[x,y,.003],'#111213');put('gl',cy(r,.012,28,r*.94),F,[x,y,.007],'#151617');put('me',cy(r*.66,.0008,24),F,[x,y,.019],'#c8c9c4');box('at0',F,x+Math.sin(a)*r*.75,y+Math.cos(a)*r*.75,.0191,r*.12,r*.45,.0004,'#f4f3ee',[0,0,-a]);wedge(F,x,y,r*1.45)};
 // 凸起的方形底座＋長旋鈕；f 給角度，不給就是固定
 const cam=(F,x,y,w,f,a=0,o={})=>{
  const h=o.h??.006;put('gl',plG(w,w,h,.004),F,[x,y,0],'#101112');put(o.m||'pl',plG(w*.93,w*.93,.0014,.003,.0005),F,[x,y,h],o.c||'#77736a');
  const P=new THREE.Group;P.applyMatrix4(Mx([x,y,h+.0015]));P.applyMatrix4(F);const B={},r=w*.27,S=new THREE.Shape;
  put('gl',cy(r,.0035,32,r*.96),null,[0,0,0],'#0f1011',0,0,B);
  S.moveTo(-r*.5,-r*.75);S.quadraticCurveTo(0,-r*1.15,r*.5,-r*.75);S.quadraticCurveTo(r*.78,r*.2,r*.16,r*1.45);S.quadraticCurveTo(0,r*1.6,-r*.16,r*1.45);S.quadraticCurveTo(-r*.78,r*.2,-r*.5,-r*.75);
  put('gl',new THREE.ExtrudeGeometry(S,{depth:w*(o.t||.3),bevelThickness:.0022,bevelSize:.0018,bevelSegments:3,curveSegments:10}),null,[0,0,.0035],'#141516',0,0,B);
  put('me',cy(.0022,.0012,14),null,[0,0,.0035+w*(o.t||.3)+.002],'#a9aaa6',0,0,B);
  const J=new THREE.Group;flush(B,J);P.add(J);root.add(P);J.rotation.z=a;
  if(f){let v=f({sc:true,lights:1});J.rotation.z=v;upd.push(s=>{const t=f(s);if(Math.abs(t-v)>.002){v+=(t-v)*.3;dirty=1;J.rotation.z=v}})}
 };
 // 寶石紋指示燈：高燈罩、側面直紋、頂面同心圓
 const jewel=(F,x,y,r,c,f,h=.0125)=>{
  put('gl',cy(r*1.2,.003,32,r*1.14),F,[x,y,.0028],'#0e0f10');
  const m=new THREE.MeshStandardMaterial({color:c,roughness:.2,envMapIntensity:.9,emissive:c,emissiveIntensity:0}),g=merge([[r,h*.38,0,r],[r*.93,h*.62,h*.38,r*.9]].map(([a,d,z,e])=>{const q=new THREE.CylinderGeometry(e,a,d,40).rotateX(PI/2).translate(0,0,z+d/2),n=q.attributes.position.count;q.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));return q}));
  const M=new THREE.Mesh(g,m);M.applyMatrix4(Mx([x,y,.0055]));M.applyMatrix4(F);root.add(M);
  const k='#'+lin(c).lerp(lin('#ffffff'),.1).getHexString();for(const q of[.74,.52,.3])put('gl',to(r*q,r*.022,28),F,[x,y,.0055+h],k);
  for(let i=0;i<20;i++){const a=i*PI/10;box('gl',F,x+Math.cos(a)*r*.925,y+Math.sin(a)*r*.925,.0055+h*.68,r*.05,r*.05,h*.5,k,[0,0,a])}
  const b=lin(c),lo=b.clone().multiplyScalar(.8);m.color.copy(lo);let o=false;upd.push(s=>{const on=!!(f&&f(s));if(on!==o){o=on;m.emissiveIntensity=on?.75:0;m.color.copy(on?b:lo)}})
 };
 // 黑圈平頭按鈕
 const push=(F,x,y,r,c,f)=>{put('gl',cy(r*1.34,.007,32,r*1.26),F,[x,y,.0028],'#101112');if(!f){put('gl',cy(r,.003,30,r*.96),F,[x,y,.0085],c);return}
  const m=new THREE.MeshStandardMaterial({color:c,roughness:.35,emissive:c,emissiveIntensity:0}),M=new THREE.Mesh(cy(r,.003,30,r*.96),m);M.applyMatrix4(Mx([x,y,.0085]));M.applyMatrix4(F);root.add(M);let o=false;upd.push(s=>{const on=!!f(s);if(on!==o){o=on;m.emissiveIntensity=on?.7:0}})};
 const sq=(F,x,y,c,w=.0125)=>{put('gl',plG(w*1.28,w*1.28,.004,.0012,.0006),F,[x,y,.002],'#0d0e0f');put('gl',plG(w,w,.011,.0012,.0009),F,[x,y,.004],c)};
 // 撥動開關：六角螺帽＋圓頭桿
 const sw=(F,x,y,a=.4,k=1,tip)=>{put('me',cy(.0068*k,.0035,6),F,[x,y,.003],'#b4b6b4');put('me',cy(.0048*k,.0055,18),F,[x,y,.003],'#c9cac6');const s=[-a,0,0],L=.02*k;put('me',cy(.0019*k,L,12,.0029*k),F,[x,y,.0075],'#dadbd7',s);put(tip?'gl':'me',spG(.0031*k,12),F,[x,y+Math.sin(a)*L,.0075+Math.cos(a)*L],tip||'#e2e3df')};
 const sub=(F,x,y,w,h,o)=>plate(F,x,y,w,h,pc,{d:.0028,r:.005,i:.007,...o});

 // ---- 速控鼓的刻紋先放進貼圖冊（長條，橫放）----
 const DR=.055,DA=[-62*DEG,70*DEG],ROW=[['OFF',0],['INCH',2.54],...Array.from({length:12},(_,i)=>[String(10*i+10),4.14+i])],STEP=90/15.14*DEG,A0=-46*DEG;
 // 教練台數位刻度量到：OFF 到 INCH 2.54 格、INCH 到 10 是 1.6 格，之後每 10 km/h 一格
 const pos7=v=>v<=0?0:v<=5?2.54:v<10?2.54+(v-5)/5*1.6:4.14+(v-10)/10;
 const SW_=.027,strip=e=>alloc((DA[1]-DA[0])*DR,SW_,(c,X,Y)=>{
  const K=X/((DA[1]-DA[0])*DR),P=STEP*DR*K;
  // 畫布 x 是弧長（左＝遠端、右＝司機側），y 是左右（上＝右）。e：+1 右弧、-1 左弧。
  // 手冊近照：貼著中央滑槽的是刻線，每 10 km/h 一條長線配數字，中間每 5 km/h 一條短線（45、55 也只有短線）
  const Yl=m=>Y/2-m*K*e,ink='#17181a';
  for(const [t,i] of ROW){
   const x=(A0+i*STEP-DA[0])*DR*K,big=t.length>3||t==='OFF';
   const bar=(u,a)=>{const q=Yl(-.0127),w=Yl(a);c.fillStyle=ink;c.fillRect(u-P*.065,Math.min(q,w),P*.13,Math.abs(q-w))};
   bar(x,-.0045);if(+t>10)bar(x-P/2,-.0085);
   c.save();c.translate(x,Yl(.0044));c.rotate(-PI/2);tx(c,t,0,0,P*(big?.8:.86),ink,800,'center',.0135*K);c.restore()
  }
 },'drum7'+e,7200);
 const SU=[strip(-1),strip(1)];
 const arc=(r,w,uv,n=44)=>{const p=[],q=[],u=[],I=[];for(let j=0;j<=n;j++){const a=DA[0]+(DA[1]-DA[0])*j/n;for(const s of[0,1]){p.push((s-.5)*w,-Math.sin(a)*r,Math.cos(a)*r);q.push(0,-Math.sin(a),Math.cos(a));u.push(uv[0]+(uv[1]-uv[0])*j/n,uv[2+s])}if(j<n){const k=j*2;I.push(k,k+2,k+3,k,k+3,k+1)}}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(I);return g};

 // ==== 左斜台 ====
 // 左片：廣播的 4 位數字窗、五顆方鈕、兩支撥動開關。右片：雙針壓力錶和廣播控制器
 sub(L,.052,.156,.284,.29);
 put('gl',plG(.15,.054,.003,.002),L,[.0695,.192,.002],'#0c0a0a');
 scrn(L,.0695,.192,.138,.046,'pis7',700,{m:.004,s:0,d:.006,r:.002,z:.001,c:'#0d0b0b'});
 for(const [x,y,c,t] of [[-.045,.122,'#e6e4da','上一站'],[-.003,.122,'#e0b52c','臨時停車'],[.028,.091,'#2fae52','到站播音'],[-.047,.063,'#e6e4da','下一站'],[-.004,.063,'#a82a30','執行中斷']]){sq(L,x,y,c);t7(L,x,y+.0155,t.length*.0068,.0068,t)}
 lamp(L,.062,.063,.0044,'#a8e02c',s=>true,.0055);t7(L,.062,.0785,.034,.0068,'電源指示燈');
 sw(L,.0745,.121,-.5,.9,'#b32a24');t7(L,.0745,.1465,.027,.0068,'預聽喇叭');t7(L,.0745,.1375,.008,.0055,'ON');t7(L,.0745,.1045,.011,.0055,'OFF');
 // 全車播音：牌子上紅（ON）下白（OFF），往下是預聽
 put('pl',plG(.0185,.04,.0014,.002,.0004),L,[.1207,.121,.003],'#e9e8e2');put('pl',plG(.016,.019,.0006,.0015,.0002),L,[.1207,.1302,.0045],'#b2231f');t7(L,.1207,.1365,.0105,.006,'ON',{z:.0053});t7(L,.1207,.105,.0125,.006,'OFF',{z:.0053,c:'#1b1b1b'});
 sw(L,.1207,.121,.45,1.05);t7(L,.1207,.1475,.027,.0068,'全車播音');t7(L,.1207,.0955,.0136,.0068,'預聽');
 put('gl',plG(.019,.0235,.005,.002),L,[.1185,.062,.002],'#0c0d0e');put('gl',plG(.0145,.0175,.004,.001),L,[.1185,.062,.006],'#17181a',[.16,0,0]);ln(L,.1185,.0665,.0008,.0045,0,'#e9e8e2',.0108);t7(L,.1185,.0575,.005,.0055,'O',{z:.0112});t7(L,.1185,.0805,.009,.0055,'ON');t7(L,.1185,.0435,.012,.0055,'OFF');
 sub(L,.338,.222,.27,.16);
 BC(L,.277,.212,.0535);NB(L,.404,.212,.0535);
 t7(L,.277,.2885,.066,.0135,'空氣壓力錶|紅針-BC1／黑針-BC2');t7(L,.404,.2885,.06,.0135,'空氣壓力錶|紅針-MR／黑針-BP');
 {// 廣播控制器：灰框、水藍面、綠色液晶、橘鈕和白鈕
  const F=F_off(L,[.347,.072,0]);put('pl',plG(.212,.124,.016,.003),F,[0,0,0],'#9b9c97');put('pl',plG(.199,.111,.0012,.002,.0004),F,[0,0,.0165],'#8fd3e6');
  for(const a of[-1,1])for(const b of[-1,1])scw(F,a*.102,b*.058,.0165,.0024);
  scrn(F,-.043,.014,.056,.046,'lcd',600,{m:.003,s:0,d:.0025,r:.001,z:.0165,c:'#5d6a5a'});
  const k=(x,y,c)=>{put('gl',cy(.0054,.0015,20),F,[x,y,.0172],'#dfe6e6');put('gl',cy(.0046,.003,20,.0043),F,[x,y,.0178],c)};
  for(let i=0;i<4;i++)k(-.084,.041-i*.0205,'#e8812c');for(let i=0;i<5;i++)k(-.066+i*.0165,-.034,'#e8812c');
  for(let r=0;r<4;r++)for(let q=0;q<4;q++){const x=.022+q*.0185,y=.041-r*.0235;k(x,y,q===3&&r===1?'#e8812c':q===3&&r===3?'#c02a26':'#f2f3ee');if(q<3)t7(F,x,y,.0052,.0062,['123','456','789','*0#'][r][q],{c:'#23292c',z:.0211})}
  for(let i=0;i<8;i++)t7(F,i<4?-.084:-.066+(i-4)*.0165,i<4?.041-i*.0205:-.034,.0066,.0052,'F'+(i+1),{c:'#3a1c05',z:.0211});
  for(let i=0;i<4;i++)put('gl',cy(.0021,.001,12),F,[-.062+i*.0125,.046,.0172],'#3d4a4c');
 }
 // ==== 左桌面 ====
 const left=D.D(-.624);
 sub(left,-.118,-.122,.436,.19,{i:.01});
 // 位置照手冊的左側開關盤：標牌都在零件上方
 const TL=(x,y,w,t,h=.0125)=>t7(left,x,y,w,h,t),sm=(x,y,t,w=.0052*t.length)=>t7(left,x,y,w,.0058,t);
 sw(left,-.243,-.127,.25,1.1);TL(-.243,-.08,.036,'儀錶燈開關|ILp S/W');sm(-.243,-.1035,'ON');sm(-.243,-.1475,'OFF');
 // 駕駛室燈三位置：上＝長燈管、左＝OFF、下＝小圓燈
 sw(left,-.201,-.127,.25,1.1);TL(-.201,-.08,.042,'駕駛室燈開關|Cab Lamp S/W');sm(-.2185,-.127,'OFF');frame(left,-.201,-.1035,.0075,.0036,.0007);for(const e of[-1,1])ln(left,-.201+e*.0052,-.1035,.0022,.0007);put('at0',to(.0021,.00045,20),left,[-.201,-.1475,.0034],'#e9e8e2');
 // 尾燈：藍色小斷路器
 put('pl',plG(.0195,.046,.005,.001,.0006),left,[-.155,-.126,.0028],'#2f86c6');put('pl',plG(.0075,.017,.011,.002,.001),left,[-.155,-.134,.007],'#e8e7df',[.55,0,0]);for(const y of[-.097,-.155])scw(left,-.155,y,.0028,.0028);TL(-.155,-.08,.03,'尾燈開關|Tail Lamp');sm(-.1715,-.108,'ON');sm(-.1725,-.146,'OFF');
 // 遮陽簾：上下翹板
 put('gl',plG(.024,.046,.006,.003),left,[-.1045,-.162,.0028],'#1b1c1e');put('gl',plG(.0125,.036,.005,.0015),left,[-.1045,-.162,.008],'#0b0c0d',[.1,0,0]);TL(-.1045,-.127,.036,'遮陽簾開關|Sun Visor');
 for(const k of[-1,1]){const T=new THREE.Shape;T.moveTo(-.003,0);T.lineTo(.003,0);T.lineTo(0,k*.0055);put('at0',new THREE.ShapeGeometry(T),left,[-.1235,-.162+k*.014,.0036],'#e9e8e2')}
 sw(left,-.1045,-.083,.35,1.1);TL(-.1045,-.045,.028,'SIV電壓|SIV Volt');sm(-.1195,-.058,'SIV1',.0165);sm(-.0895,-.058,'SIV2',.0165);
 jewel(left,-.052,-.161,.0135,'#f0981c',s=>!s.doors);TL(-.052,-.1275,.03,'自動門燈|Door Open');
 jewel(left,-.052,-.08,.0135,'#d9231d',s=>s.kmh<.3&&(s.notch<0||s.doors));TL(-.052,-.0455,.026,'泊車燈|Parking');
 push(left,.003,-.082,.0125,'#cf3c3c');push(left,.055,-.082,.0125,'#2fa858');
 t7(left,.029,-.0385,.064,.0068,'停留軔機 Parking Brake');TL(.003,-.0525,.02,'緊軔|Apply');TL(.055,-.0525,.02,'鬆軔|Release');
 {// 汽笛搖桿：鋼座、五層橡皮套、黑球
  const F=F_off(left,[.029,-.163,.0028]);put('me',cy(.0185,.008,36),F,[0,0,0],'#b9bab5');
  for(let i=0;i<5;i++)put('gl',cy(.0168-i*.0024,.0062,30,.0118-i*.0021),F,[0,0,.008+i*.0062],'#131416');
  put('me',cy(.0032,.03,14),F,[0,0,.036],'#d2d3cf');put('gl',spG(.0145,28),F,[0,0,.076],'#0b0c0d');
  t7(F,0,.0345,.022,.0125,'汽笛|Air Horn',{z:.0008});t7(F,-.029,0,.005,.0075,'1',{z:.0008});t7(F,.029,0,.005,.0075,'2',{z:.0008});
 }
 {// 桌下前緣三顆鈕（坐著看不到，從下面看才有）
  const F=F_off(left,[0,-.3155,-.03],[PI/2,0,0]);for(const [x,c] of [[-.19,'#c8322c'],[-.15,'#2fae52']])push(F,x,0,.009,c);sq(F,-.11,0,'#39d67a',.016)
 }

 // ==== 中央：TCMS、ATP、時刻表架 ====
 sub(C,-.215,.155,.415,.302,{r:.004});
 scrn(C,-.215,.158,.322,.2415,'tcms7',130,{m:.016,d:.006,r:.007,c:'#1e1f20',s:0});
 hitQ(C,-.215,.158,.322,.2415,.008,'tcms7');
 scrn(C,.153,.155,.277,.217,'atp',100,{m:.022,d:.026,r:.007,c:'#16171a'});
 // 遮光罩：深藍側板、黑色上緣
 for(const x of [-.0055,.3115])put('pl',plG(.007,.262,.072,.004),C,[x,.155,.017],'#173a86');
 put('pl',plG(.324,.009,.072,.003),C,[.153,.288,.02],'#101113');
 {// 時刻表架：亮鋁板，左右折邊、下緣托
  const F=F_off(C,[.39,.172,.0005]);put('pl',plG(.112,.128,.003,.003),F,[0,0,0],'#bfc0ba');
  for(const e of[-1,1]){put('me',plG(.0026,.124,.011,.001,.0005),F,[e*.0535,-.001,.002],'#e4e5df');put('me',plG(.009,.124,.0018,.001,.0004),F,[e*.0497,-.001,.0115],'#cdceca')}
  put('me',plG(.108,.0026,.011,.001,.0005),F,[0,-.0615,.002],'#e4e5df');
 }
 {const F=F_off(C,[.39,.052,0]);sub(F,0,0,.108,.066,{i:.006});t7(F,0,.0245,.046,.0075,'時刻表燈開關');sw(F,-.021,-.001,.4,.95);dim(F,.02,-.001,.0108,-.9);t7(F,-.021,.0155,.009,.0055,'ON');t7(F,-.021,-.0165,.012,.0055,'OFF');t7(F,0,-.0265,.05,.0065,'Time Table Lamp S/W')}
 // ==== 中央桌面 ====
 const base=D.D(-.165);
 sub(base,-.125,-.1,.176,.125,{i:.008});
 // 長端是尾巴，尖端對面才是指的位置：ON 在左上（長端朝右下）、OFF 在右上（長端朝左下）。手冊三個都在 OFF
 const sil={c:'#c2bdb1',m:'me'};
 cam(base,-.18,-.097,.046,s=>PI+(s.lights===2?.75:-.75),0,sil);cam(base,-.125,-.097,.046,()=>PI-.75,0,sil);cam(base,-.07,-.097,.046,s=>PI+(s.lights?.75:-.75),0,sil);
 for(const [x,t] of [[-.18,'下頭燈開關|Lower HLp'],[-.125,'上頭燈減光|UHLp Dimmer'],[-.07,'上頭燈開關|Upper HLp']]){t7(base,x,-.0525,.034,.0125,t);if(x!==-.125){t7(base,x-.0145,-.0655,.0095,.0058,'ON');t7(base,x+.0145,-.0655,.0125,.0058,'OFF')}}
 // 減光：左邊四道光（暗）、右邊八道光（亮）
 for(const [e,n] of[[-1,4],[1,8]]){const x=-.125+e*.014,y=-.0655;put('at0',to(.0013,.0003,16),base,[x,y,.0034],'#e9e8e2');for(let i=0;i<n;i++){const a=i*2*PI/n;ln(base,x+Math.cos(a)*.0028,y+Math.sin(a)*.0028,.0018,.0005,a)}}
 sub(base,.0115,-.117,.089,.158,{i:.008});
 {// 雨刷旋鈕：六角螺帽、黑色收腰鈕、頂面白色雨刷圖
  const F=F_off(base,[.0115,-.084,.0028]);put('me',cy(.0098,.004,6),F,[0,0,0],'#b8b49c');put('gl',cy(.0095,.009,28,.0118),F,[0,0,.004],'#121314');put('gl',cy(.0128,.009,32,.0122),F,[0,0,.013],'#0e0f10');
  put('at0',to(.0078,.00045,32),F,[0,0,.0222],'#e9e8e2');ln(F,0,.001,.0009,.0125,.55,'#e9e8e2',.0222);ln(F,0,-.0015,.011,.0009,.2,'#e9e8e2',.0222)}
 t7(base,.0115,-.0485,.03,.0115,'雨刷開關|Wiper S/W');t7(base,.0115,-.1125,.03,.0115,'ATP確認|ATP Confirm');
 {const F=F_off(base,[.0115,-.157,.0028]);put('gl',cy(.0165,.008,36,.0158),F,[0,0,0],'#1a1b1c');put('gl',cy(.014,.006,36),F,[0,0,.008],'#b3211f');put('gl',cy(.0198,.0035,40,.0212),F,[0,0,.0135],'#c8403c');put('gl',dm(.0212,.16,40),F,[0,0,.017],'#cf4742')}
 sub(base,.1175,-.117,.117,.158,{i:.008});
 {// ATP 隨身碟插座：滾花蓋、鋼管、螺帽、珠鍊
  const F=F_off(base,[.094,-.066,.0028]);put('me',cy(.011,.0045,6),F,[0,0,0],'#a8a698');put('me',cy(.0073,.02,26),F,[0,0,.0045],'#cfd0ca');put('me',cy(.0098,.0105,32),F,[0,0,.0245],'#c3c2ae');for(let i=0;i<24;i++)box('me',F,Math.cos(i*PI/12)*.0098,Math.sin(i*PI/12)*.0098,.0297,.0006,.0009,.008,'#8f8e80',[0,0,i*PI/12]);put('me',cy(.0034,.002,16),F,[0,0,.035],'#e0e1db');
  const k=new THREE.CatmullRomCurve3([V3(.004,0,.036),V3(.0125,-.001,.031),V3(.0145,-.002,.012),V3(.017,-.005,.0025),V3(.03,-.0045,.0022),V3(.036,.002,.0022),V3(.026,.004,.0022),V3(.012,.0055,.0025)]);for(let i=0;i<=34;i++){const p=k.getPointAt(i/34);put('me',spG(.0013,8),F,[p.x,p.y,p.z],'#dfdfd6')}
  t7(base,.151,-.0585,.034,.0125,'隨身碟插槽|Memory Socket');}
 frame(base,.1175,-.136,.104,.094);ln(base,.1175,-.136,.104,.0011);
 // 手冊：標字在燈上方。車輪滑走是紅色燈罩
 for(const [x,y,c,f,t] of [[.0915,-.1215,'#e8381a',s=>s.fault||s.atp,'總故障燈|General Fault'],[.1435,-.1215,'#f08a1a',s=>s.kv>1,'電車線電壓|Line Volt'],[.0915,-.1685,'#1c7fd6',null,'動輪空轉|Wheel Slip'],[.1435,-.1685,'#b8141a',null,'車輪滑走|Wheel Slide']]){jewel(base,x,y,.0108,c,f,.0085);t7(base,x,y+.0262,.034,.0108,t)}

 // ==== 電門：銀色底板、左右兩道刻度弧、中央滑槽、T 字握把、鑰匙、逆轉器 ====
 {
  const F=D.D(.2),sx=0,sy=-.134,PW=.206,PH=.172,S=F_off(F,[sx,sy,0]),silver='#b9bab3',dx=-.056;
  put('pl',plG(PW,PH,.006,.0035,.0012),S,[0,0,0],silver);
  for(const a of[-1,1])for(const b of[-1,1]){const x=a*(PW/2-.0115),y=b*(PH/2-.0115);put('me',cy(.0052,.0008,24),S,[x,y,.006],'#8e8f8a');for(const q of[.6,2.17])box('pl',S,x,y,.0069,.0066,.0011,.0003,'#2c2d2e',[0,0,q])}
  // 鼓的圓心在底板面上；弧面到底板是實心的，側面看得到半月形
  const Z=.006,cyl=(r,w)=>new THREE.CylinderGeometry(r,r,w,72).rotateZ(PI/2),al='#d3d4cd';
  for(const e of[-1,1]){
   const x=dx+e*.0265;put('me',cyl(DR,SW_),S,[x,0,Z],al);
   for(const q of[-1,1])put('me',new THREE.TorusGeometry(DR-.0004,.0009,8,72).rotateY(PI/2),S,[x+q*(SW_/2-.0004),0,Z],'#e6e7e1');
   put('at',arc(DR+.0004,SW_,SU[e<0?0:1]),S,[x,0,Z],'#ffffff');
   // 司機側兩顆內六角螺絲
   for(const q of[-1,1]){const a=77*DEG,X=x+q*.0072,r=DR;const G_=F_off(S,[X,-Math.sin(a)*r,Z+Math.cos(a)*r],[a,0,0]);put('me',cy(.0044,.0036,24,.0042),G_,[0,0,-.0008],'#dcddd7');put('pl',cy(.0023,.0004,6),G_,[0,0,.0028],'#0d0d0e')}
  }
  put('me',cyl(DR-.0028,.026),S,[dx,0,Z],'#a9aaa2');
  box('pl',S,dx+.0418,0,Z+.0003,.0011,DR*2,.0006,'#4c4d47');
  const P=new THREE.Group,J=new THREE.Group,B={},GL=.13;P.applyMatrix4(Mx([dx,0,Z]));P.applyMatrix4(S);
  put('me',cy(.0095,.004,28,.0072),null,[0,0,DR-.0036],'#c9cac4',0,0,B);
  put('me',cy(.0056,GL-DR,28),null,[0,0,DR-.003],'#f0f1ed',0,0,B);
  {// 握把：深灰圓柱，左端小倒角，右端亮圈內凹、有缺口
   const g=(r,w,x,c,m='pl',r2=r)=>put(m,new THREE.CylinderGeometry(r2,r,w,40).rotateZ(-PI/2),null,[x,0,GL],c,0,0,B);
   g(.0168,.1,0,'#2a2b2c');g(.0156,.0022,-.0511,'#242526','pl',.0168);g(.0168,.0022,.0511,'#3a3b3c','pl',.0158);
   put('me',new THREE.TorusGeometry(.0132,.0016,8,36).rotateY(PI/2),null,[.0524,0,GL],'#8c8d8a',0,0,B);g(.0118,.0006,.0524,'#0a0a0b');g(.0046,.0014,.0528,'#b6b7b2','me');box('pl',null,.0531,.0085,GL,.0012,.0075,.005,'#050505',0);B.pl.push(bk.pl.pop())
  }
  flush(B,J);P.add(J);root.add(P);
  // OFF 在最前（遠端），往司機側拉變快
  const ang=s=>A0+pos7(s.power!=null?s.power*120:(s.notch>0?s.notch*24:0))*STEP;let v=A0;J.rotation.x=v;
  upd.push(s=>{const t=ang(s);v+=(t-v)*.3;if(Math.abs(t-v)>.002)dirty=1;J.rotation.x=v});
  // 主控鑰匙
  {const K=F_off(S,[.034,.043,.006]);put('me',cy(.0108,.0018,32),K,[0,0,0],'#d6d7d1');put('pl',cy(.0082,.0008,28),K,[0,0,.0018],'#111112');put('me',cy(.0052,.006,24),K,[0,0,.0018],'#c8c6b4');
   put('me',plG(.0042,.0018,.012,.0006,.0003),K,[0,0,.007],'#cfcdbb',[0,0,.5]);put('me',plG(.0165,.0155,.0019,.005,.0004),K,[0,0,.0255],'#dedccb',[PI/2,.5,0]);
   ln(K,-.0165,.0035,.0075,.0006,-.2,'#3b3c3b',.0004);t7(K,-.0235,.005,.005,.0062,'0',{c:'#2b2c2c',z:.0005});ln(K,.0125,.0125,.0075,.0006,.8,'#3b3c3b',.0004);t7(K,.0175,.0175,.005,.0062,'1',{c:'#2b2c2c',z:.0005})}
  // 逆轉器：水滴形，圓頭朝左指 F／0／R
  {const px=.041,py=-.031,A=[17*DEG,-3*DEG,-23*DEG],T=new THREE.Shape;
   ['F','0','R'].forEach((t,i)=>{const a=PI-A[i],c=Math.cos(a),q=Math.sin(a);ln(S,px+c*.0355,py+q*.0355,.0105,.0008,a,'#333433',.0064);t7(S,px+c*.0445,py+q*.0445,.0052,.0068,t,{c:'#232424',z:.0065})});
   T.moveTo(-.0165,-.0115);T.bezierCurveTo(-.0285,-.0085,-.0285,.0085,-.0165,.0115);T.bezierCurveTo(-.002,.0165,.017,.0125,.0318,.0042);T.bezierCurveTo(.0365,.0016,.0365,-.0016,.0318,-.0042);T.bezierCurveTo(.017,-.0125,-.002,-.0165,-.0165,-.0115);
   const P2=new THREE.Group,K2=new THREE.Group,Q={};P2.applyMatrix4(Mx([px,py,.0062]));P2.applyMatrix4(S);
   put('gl',new THREE.ExtrudeGeometry(T,{depth:.0115,bevelThickness:.0055,bevelSize:.0035,bevelOffset:-.0035,bevelSegments:6,curveSegments:16}),null,[0,0,.0005],'#101112',0,0,Q);
   flush(Q,K2);P2.add(K2);root.add(P2);const at=s=>-(s.dir>0?A[0]:s.dir<0?A[2]:A[1]);let w=at({dir:1});K2.rotation.z=w;
   upd.push(s=>{const t=at(s);if(Math.abs(t-w)>.002){w+=(t-w)*.35;dirty=1;K2.rotation.z=w}})}
 }

 // ==== 司軔閥 Nabtesco HRA ME70A ====
 // 06、07 兩張比對：刻度盤跟著把手轉，框板上的白線是固定基準。T 對線時桿子在正前方偏左 10 度，
 // 往司機側（逆時針）轉是加軔。V 在 T 後 21 度，1 在 48 度，之後每段 9.2 度到 7；EB 的角度由教練台表頭比例推算。
 {
  const F=D.D(.434),S=F_off(F,[-.006,-.137,.0024]),br='#75664a';
  put('pl',plG(.206,.198,.0066,.046,.001),S,[0,-.002,-.004],'#2d2e2e');
  for(const [x,y] of [[-.085,.052],[.085,.052],[-.085,-.058],[.085,-.058]])scw(S,x,y,.0026,.0034);
  put('pl',plG(.1375,.1715,.0006,.0045,.0003),S,[0,-.003,.0026],'#050506');put('pl',plG(.134,.168,.0022,.0035,.0009),S,[0,-.003,.0026],'#131414');
  const z0=.005;ln(S,0,-.0555,.0016,.0155,0,'#dcdbd2',z0);
  // 鑰匙孔
  {const K=F_off(S,[.0525,.053,z0]);put('me',cy(.0092,.0035,28,.0086),K,[0,0,0],'#c6c7c2');put('me',cy(.006,.0012,24),K,[0,0,.0035],'#9fa09b');box('pl',K,0,0,.0049,.0016,.0072,.0004,'#0b0b0c',[0,0,.5])}
  put('me',cy(.0462,.0012,64),S,[0,0,z0],'#77787a');
  const dial=alloc(.088,.088,(c,X)=>{
   const r=X/2;c.translate(r,r);c.fillStyle='#d4d5cf';c.beginPath();c.arc(0,0,r*.995,0,7);c.fill();
   for(let i=0;i<46;i++){c.strokeStyle='rgba(70,70,66,'+(.05+.06*(i%3))+')';c.lineWidth=r*.008;c.beginPath();c.arc(0,0,r*(.52+i*.0105),0,7);c.stroke()}
   const M=350,pt=(a,q)=>[Math.cos(a*DEG)*r*q,-Math.sin(a*DEG)*r*q],tick=(a,q,p,w)=>{c.strokeStyle='#121313';c.lineWidth=r*w;c.beginPath();c.moveTo(...pt(a,q));c.lineTo(...pt(a,p));c.stroke()};
   // T 的直筆就是刻線；V 是運轉位
   for(const [t,a] of [['T',M],['V',M-20.7]]){c.save();c.translate(...pt(a,.8));c.rotate((270-a)*DEG);tx(c,t,0,0,r*.34,'#121313',500);c.restore()}
   // 1 是短線、外端往 V 側帶粗勾；2～6 逐條加長；7 最粗，內端往緊急側再折進去
   const B1=M-48,B7=B1-9.2*6;tick(B1,.84,.97,.026);
   c.fillStyle='#121313';c.beginPath();for(const[a,q]of[[B1-.6,.97],[B1+6,.97],[B1+6,.905],[B1+3,.905],[B1+3,.935],[B1-.6,.935]])c.lineTo(...pt(a,q));c.closePath();c.fill();
   for(let i=1;i<6;i++)tick(B1-9.2*i,.85-.037*i,.965,.019+.002*i);
   tick(B7,.655,.965,.044);c.lineWidth=r*.04;c.lineJoin='round';c.beginPath();c.moveTo(...pt(B7,.665));c.lineTo(...pt(B7-9,.56));c.stroke()
  },'dial7',5200);
  const P=new THREE.Group,J=new THREE.Group,B={};P.applyMatrix4(S);
  put('me',cy(.0442,.0022,64),null,[0,0,z0+.0012],'#cdcec8',0,0,B);
  {const g=new THREE.CircleGeometry(.0438,64),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,dial[0]+u.getX(i)*(dial[1]-dial[0]),dial[2]+u.getY(i)*(dial[3]-dial[2]));put('at',g,null,[0,0,z0+.0037],'#ffffff',0,0,B)}
  const z=z0+.0036;
  put('me',cy(.0268,.006,48,.0262),null,[0,0,z],br,0,0,B);put('me',cy(.0246,.019,48,.0238),null,[0,0,z+.006],'#7d6e50',0,0,B);put('me',cy(.0238,.0028,48,.0215),null,[0,0,z+.025],'#8b7a57',0,0,B);
  put('me',cy(.0182,.0032,40),null,[0,0,z+.0275],'#6a5c42',0,0,B);
  put('me',cy(.0196,.0135,6),null,[0,0,z+.0305],'#b79449',0,0,B);put('me',cy(.0196,.0022,6,.0172),null,[0,0,z+.044],'#c6a457',0,0,B);
  put('me',cy(.0138,.0055,32),null,[0,0,z+.046],'#a68a52',0,0,B);put('me',dm(.0138,.82,32),null,[0,0,z+.0515],'#b39a63',0,0,B);
  {// 臂：從銅座側面平伸，平滑上彎 48 度，越往上越細一點點
   const h=z+.0165,K=48*DEG,c=Math.cos(K),q=Math.sin(K),r=.03,E=[];for(let i=0;i<=4;i++)E.push(V3(-.02-i*.006,0,h));
   for(let i=1;i<=10;i++){const a=K*i/10;E.push(V3(-.044-Math.sin(a)*r,0,h+(1-Math.cos(a))*r))}
   const e=E[E.length-1],LN=.118;for(let i=1;i<=12;i++)E.push(V3(e.x-c*LN*i/12,0,e.z+q*LN*i/12));
   put('me',cy(.0122,.012,32,.0112),null,[-.02,0,h],'#8b7a57',[0,-PI/2,0],0,B);put('me',cy(.0108,.0035,32,.0092),null,[-.032,0,h],'#a68a52',[0,-PI/2,0],0,B);
   put('me',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(E,false,'catmullrom',.5),60,.0069,24),null,[0,0,0],'#f3f3ef',0,0,B);
   const b=E[E.length-1];put('me',cy(.0082,.004,28,.0074),null,[b.x+c*.0195,0,b.z-q*.0195],'#c4c5c1',[0,-PI/2+K,0],0,B);put('gl',spG(.0205,40),null,[b.x,0,b.z],'#08090a',0,0,B)
  }
  flush(B,J);P.add(J);root.add(P);
  const M=[-59.3,...Array.from({length:7},(_,i)=>-32+9.2*i)],at=s=>(s.notch===-9||s.eb?46.2:M[Math.min(7,Math.max(0,-s.notch))])*DEG;let v=at({notch:0});J.rotation.z=v;
  upd.push(s=>{const t=at(s);v+=(t-v)*.2;if(Math.abs(t-v)>.003)dirty=1;J.rotation.z=v})
 }

 // ==== 右斜台 ====
 {
  // 數位式車速表（手冊）：深藍面板、四角亮螺絲；上排年月日時分秒、白框三位數、累積公里數、綠色測試鍵
  const F=F_off(R,[-.397,.238,0]);sub(F,0,0,.134,.138,{d:.004});put('pl',plG(.12,.101,.0016,.006,.0004),F,[0,0,.004],'#1f2f63');
  for(const a of[-1,1])for(const b of[-1,1])put('me',dm(.0036,.6),F,[a*.0515,b*.043,.0056],'#d9dad5');
  const T=(x,y,w,t,h=.0056)=>t7(F,x,y,w,h,t,{z:.0062,c:'#aab2cc'});
  [...'年月日時分秒'].forEach((v,i)=>T(-.0235+i*.0118,.0405,.0062,v));scrn(F,.0025,.0305,.092,.0085,'clk7',1000,{m:.0016,s:0,d:.0012,r:.001,z:.0054,c:'#141b38'});
  put('pl',plG(.07,.032,.002,.001,.0005),F,[-.0035,.0075,.0056],'#e9ece8');scrn(F,-.0035,.0075,.064,.0265,'spd7',240,{m:.0016,s:0,d:.0026,r:.001,z:.0058,c:'#dfe2de'});
  T(.0445,.0145,.0225,'實際車速');T(.0445,.006,.0165,'km/hr');lamp(F,.0445,-.0035,.0022,'#2fd05c',s=>s.kv>1,.0056);T(.0445,-.0115,.027,'電源指示燈');
  scrn(F,-.0165,-.0165,.041,.0105,'odo7',500,{m:.0016,s:0,d:.0012,r:.001,z:.0054,c:'#141b38'});T(-.0165,-.0265,.027,'累積公里數');T(-.0165,-.034,.007,'km');
  put('gl',cy(.0066,.006,24,.006),F,[-.0415,-.033,.0054],'#22b25c');T(-.021,-.0425,.0165,'測試鍵');
  // 鵝頸閱讀燈：亮銀軟管
  const k=new THREE.CatmullRomCurve3([V3(-.05,.066,.004),V3(-.045,.088,.02),V3(-.028,.108,.05),V3(0,.1,.085),V3(.012,.082,.1)]);put('gl',cy(.008,.006,20),F,[-.05,.066,.003],'#17181a');put('me',new THREE.TubeGeometry(k,40,.0036,12),F,[0,0,0],'#c3c4c0');
  const e=k.getPoint(1),d=k.getTangent(1),q=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),d));put('me',cy(.007,.012,24,.0165),F,[e.x,e.y,e.z],'#d0d1cc',[q.x,q.y,q.z]);put('me',cy(.0165,.008,24,.0175),F,[e.x+d.x*.012,e.y+d.y*.012,e.z+d.z*.012],'#d0d1cc',[q.x,q.y,q.z]);
 }
 {
  // 列車防護無線電：米黃殼、紅框發報鈕、喇叭孔、黑旋鈕
  const F=F_off(R,[-.216,.242,0]),c='#cdb67a';put('pl',plG(.206,.128,.004,.004),F,[0,0,0],'#232222');put('pl',plG(.178,.106,.014,.004),F,[0,0,.003],c);
  // 手冊。紅框鈕上有保護板，板上小字讀不出來，留白
  put('gl',plG(.05,.0175,.0012,.0015,.0003),F,[-.037,.033,.017],'#23251f');put('gl',plG(.038,.0095,.0005,.0008,.0002),F,[-.039,.033,.018],'#6d7a5c');
  put('pl',plG(.056,.052,.002,.002,.0005),F,[-.014,-.0115,.017],'#c0282a');put('pl',cy(.0205,.0012,40),F,[-.014,-.0115,.019],'#dcc78b');put('gl',cy(.0082,.008,28,.0078),F,[-.014,-.0115,.02],'#d01f22');for(const a of[-1,1])for(const b of[-1,1])scw(F,-.014+a*.0235,-.0115+b*.0215,.019,.0018);
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)put('pl',cy(.0016,.0003,10),F,[.023+i*.0062,-.011+j*.0062,.0171],'#3a3219');
  for(const [x,t] of[[.029,'#2fb45a'],[.049,'#c8322c']])put('gl',dm(.0024,.5),F,[x,.0305,.017],t);t7(F,.029,.0385,.01,.0052,'電源',{z:.0174,c:'#3a3219'});t7(F,.049,.0385,.01,.0052,'故障',{z:.0174,c:'#3a3219'});
  put('pl',plG(.0125,.021,.001,.001,.0003),F,[.071,.018,.017],'#b9b6aa');put('pl',plG(.0125,.0085,.0012,.001,.0003),F,[.071,.009,.018],'#4b4a44');
  for(const x of[.02,.057]){put('gl',cy(.0092,.0105,28,.0084),F,[x,-.032,.017],'#141515')}
  lamp(F,.074,-.0125,.003,'#22944d',s=>s.prs,.018);hitQ(R,-.216,.242,.178,.106,.03,'prs');
 }
 {
  // 五顆藍色斷路器（手冊）：前四顆 ON、除霧線 OFF，右上綠燈除霧時才亮
  const F=F_off(R,[-.398,.096,0]);sub(F,0,0,.132,.136);const T=['下頭燈電源','上頭燈電源','駕駛室燈電源','儀錶燈電源','除霧線電源'],E=['LHLp|Power','UHLp|Power','Cab Lamp|Power','ILp|Power','Defogger|Power'],on=[1,1,1,1,0];
  put('pl',plG(.079,.0315,.0042,.001,.0006),F,[-.014,-.0135,.0028],'#2d9bd6');
  T.forEach((t,i)=>{const x=-.0456+i*.0158;t7(F,x,.0375,.0068,.0068*t.length,t,{v:1});t7(F,x,-.0465,.0152,.0115,E[i]);for(const y of[.0085,-.0355])put('me',cy(.0033,.0016,16),F,[x,y,.0028],'#c9cac2');put('pl',plG(.0066,.0145,.0085,.0018,.0009),F,[x,-.0135+(on[i]?.0035:-.0045),.006],'#eceadf',[on[i]?-.5:.5,0,0])});
  t7(F,-.0585,-.002,.0075,.0055,'ON');t7(F,-.0585,-.025,.0085,.0055,'OFF');
  put('me',cy(.0078,.004,26),F,[.0475,.034,.0028],'#c5c6c1');lamp(F,.0475,.034,.0054,'#1fae4c',null,.0065);
 }
 {
  // 白框六顆
  const F=F_off(R,[-.262,.112,0]);sub(F,0,0,.126,.118,{i:.006});frame(F,0,.0005,.1,.106);ln(F,0,.0168,.1,.0011);ln(F,-.0025,-.0178,.0011,.0692);
  jewel(F,-.0265,.0303,.0095,'#dd3a1a',s=>s.fault,.0095);jewel(F,.0235,.0303,.0095,'#f0a21c',null,.0095);t7(F,-.0265,.0476,.036,.0098,'主故障燈|Major Fault');t7(F,.0235,.0476,.038,.0098,'局部故障燈|Medium Fault');
  push(F,-.0275,.0045,.0082,'#e02f2e');t7(F,-.0275,-.0122,.03,.0086,'降弓|Pan Down');push(F,-.0275,-.0288,.0082,'#1fa656');t7(F,-.0275,-.0458,.024,.0086,'升弓|Pan Up');
  push(F,.0235,.0045,.0082,'#0e0f10');t7(F,.0235,-.0122,.03,.0086,'VCB切開|VCB Trip');push(F,.0235,-.0288,.0082,'#dcc814',s=>s.neut);t7(F,.0235,-.0458,.034,.0086,'中性區間復位|APC S/W');
 }
 {
  // 閱讀燈：左旋鈕、兩支開關、右旋鈕
  const F=F_off(R,[-.262,.0245,0]);sub(F,0,0,.126,.05,{i:.005});dim(F,-.044,-.002,.0092,.8);dim(F,.044,-.002,.0092,-.8);sw(F,-.0145,-.004,.35,.85);sw(F,.0145,-.004,.35,.85);t7(F,0,.0165,.03,.0105,'閱讀燈|Reading Lamp');t7(F,0,.005,.008,.0052,'ON');t7(F,0,-.0145,.011,.0052,'OFF');
 }
 {
  // 右直排：輔助空壓機燈、頭燈電源選擇、轉換開關（手冊）。兩個長旋鈕長端都朝右下，指左上
  const X=-.145;sub(R,X,.143,.1,.058,{i:.006});jewel(R,X,.132,.0108,'#0f8a4a',null);t7(R,X,.1605,.032,.0125,'輔助空壓機燈|Aux Comp');
  sub(R,X,.0825,.1,.06,{i:.006});const P={c:'#c2bdb1',m:'me',h:.003,t:.26};cam(R,X,.0795,.037,null,.75+PI,P);t7(R,X,.1075,.04,.0068,'頭燈電源選擇');t7(R,X-.014,.1005,.011,.0052,'24V');t7(R,X+.014,.1005,.0135,.0052,'110V');t7(R,X,.0565,.03,.0052,'HLp Power S/W');
  // 速控／牽引力：跟遊戲的速控切換連動
  sub(R,X,.0225,.1,.058,{i:.006});cam(R,X,.0222,.031,s=>PI+(s.sc===false?-.75:.75),0,P);t7(R,X,.0465,.027,.0068,'轉換開關');t7(R,X-.0135,.0398,.01,.0052,'速控');t7(R,X+.0135,.0398,.015,.0052,'牽引力');t7(R,X,.0036,.027,.0046,'Changeover S/W');
 }
 // ==== 左側柱儀錶（手冊）====
 // 側窗和前窗之間的米白色立柱：四個圓錶、兩個瓦時計。刻度數字和英文小字讀不出來，只畫刻線和單位；名稱用手冊的說明
 {
  const F=Mx([-1.1,0,-.99],[0,.72,0]),S=new THREE.Shape,top=.6,bot=-.14,k=(top-bot)/1760,Y=q=>top-(q-60)*k,cream='#dfdccf',ink='#26282c';
  for(const [i,[x,y]] of [[-.071,0],[.071,0],[.122,.05],[.122,.2],[-.098,.2],[-.098,.03]].entries())S[i?'lineTo':'moveTo'](x,y);
  put('wa',new THREE.ExtrudeGeometry(S,{depth:top-bot,bevelEnabled:false}).rotateX(-PI/2),F,[0,bot,0],cream);
  ln(F,0,Y(925),.142,.0009,0,'#a9a698',.0006);ln(F,-.012,Y(1390),.11,.0009,0,'#a9a698',.0006);
  for(const [x,q] of[[-.063,98],[.063,98],[-.063,490],[.063,490],[-.063,890],[.063,890],[0,972],[0,1362],[0,1416],[0,1790]])scw(F,x,Y(q),.0004,.0021);
  const face=u=>alloc(.066,.066,(c,W)=>{const r=W/2;c.fillStyle='#e9e8e1';c.fillRect(0,0,W,W);c.translate(r,r);c.strokeStyle=ink;
   for(let i=0;i<=24;i++){const a=(135+i*11.25)*DEG,b=i%4===0;c.lineWidth=r*(b?.035:.016);c.beginPath();c.moveTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9);c.lineTo(Math.cos(a)*r*(b?.74:.81),Math.sin(a)*r*(b?.74:.81));c.stroke()}
   tx(c,u,0,r*.48,r*.28,ink,700)},'post7'+u,3000);
  const clock=(q,name,u,f)=>{
   const y=Y(q),r=.0325,g=new THREE.CircleGeometry(r,40),v=g.attributes.uv,o=face(u);t7(F,0,y+.0425,name.length*.0078,.0085,name,{c:ink,z:.0008});
   put('gl',to(r*1.02,.0016,40),F,[0,y,.0006],'#17181a');for(let i=0;i<v.count;i++)v.setXY(i,o[0]+v.getX(i)*(o[1]-o[0]),o[2]+v.getY(i)*(o[3]-o[2]));put('at',g,F,[0,y,.0008],'#ffffff');
   const P=new THREE.Group,J=new THREE.Group,B={};P.applyMatrix4(Mx([0,y,.0022]));P.applyMatrix4(F);box('pl',null,0,r*.36,0,.0014,r*.98,.0006,'#17181a',0);B.pl=[bk.pl.pop()];put('gl',cy(.0036,.0016,18),null,[0,0,0],'#1b1c1e',0,0,B);flush(B,J);P.add(J);root.add(P);
   // f 是 0～1 的行程，-135 度到 +135 度
   const at=s=>(135-270*f(s))*DEG;let w=at({kv:25});J.rotation.z=w;upd.push(s=>{const t=at(s);if(Math.abs(t-w)>.002){w+=(t-w)*.2;dirty=1;J.rotation.z=w}})
  };
  // 三個電壓錶平常都指右上 45 度，充電電流平常指正上方的零
  clock(185,'電瓶電壓','V',()=>2/3);clock(390,'電車線電壓','kV',s=>Math.min(1,s.kv/37.5));clock(595,'SIV電壓','V',s=>s.kv>1?2/3:0);clock(800,'充電電流','A',()=>.5);
  for(const [q,name] of[[1172,'電軔再生'],[1605,'總用電量']]){
   const y=Y(q);t7(F,0,y+.0735,.032,.0082,name,{c:ink,z:.0008});t7(F,0,y-.0725,.052,.0066,'Power kW-hr Meter',{c:ink,z:.0008});
   put('gl',plG(.066,.13,.004,.002),F,[0,y,0],'#1c1e22');put('gl',plG(.05,.038,.0008,.0015,.0002),F,[.002,y+.028,.004],'#8f9a8c');put('gl',plG(.056,.0035,.0006,.0005,.0002),F,[0,y+.052,.004],'#565a60');
   for(let i=0;i<5;i++)put('gl',plG(.05-.006*(i%2),.0022,.0004,.0005,.0001),F,[0,y-.004-i*.0115,.004],'#6b6e73')
  }
 }
};
