// ===== EMU700 TCMS（東芝 DDU），可以按 =====
// 有本型實拍、照著排：[D0001] 主畫面（七堵機務段模擬機 2012-06-19，校正成 640×480 量座標）、[D0200] 馬達電流（C11201844 圖 6-3）、底部八鍵、紅色故障記錄鍵。
// C10301552：檢修選單只比 EMU800 少「馬達手動隔離」「TCMS電池」。所以 [M0001]、[F0110]、[M0320]、[M0600] 的排法取自同一份報告的 EMU800 實拍，再拿掉那兩項。
// 壓力扭力、SIV電源、監控畫面、空調機、亮度、ID 沒有本型照片，排法是推定，不寫畫面編號；遊戲沒有的數值一律「--」。
{
 const BG='#08090d',WT='#eceadf',GN='#4fe64b',YE='#f3ee35',BL='#1c3fd6',OG='#c99431',RD='#d8343f',PK='#c9a6e6',DK='#1a1c22';
 const SF='"Noto Serif TC","Noto Serif CJK TC","PMingLiU","MingLiU","Songti TC",serif',SN='"Times New Roman","Liberation Serif","Noto Serif TC",serif';
 const CAR=[],NO=()=>[...'CPTMMTPC'].forEach((k,i)=>{CAR[i]=k+(e7Mine()+(i>3))}),KIND=['駕駛馬達車 45EMC','電源車 45EP','拖車 40ET','馬達車 45EM'];
 const MOT=[0,3,4,7],isM=i=>MOT.includes(i),isP=i=>i===1||i===6,isT=i=>i===2||i===5,X=i=>78.5+55.3*i;
 const live=()=>!G.neut&&G.pwr!==false&&!!(G.kv>1),kmh=()=>Math.abs(G.v)*3.6,still=()=>kmh()<.3;
 const pow=()=>live()?clamp((G.tr||0)*(G.pf??1),0,1):0,reg=()=>live()&&kmh()>5&&!G.doors&&G.br>.02&&!G.ebOn?Math.min(1,G.br):0;
 // 停留軔機：遊戲沒有另外模擬，用「停著而且有軔力或開門」當作緊軔
 const park=()=>still()&&(G.notch<0||G.doors);
 const lead=()=>R3.k==='N'?7:0,two=v=>String(v).padStart(2,'0'),num=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):'--';
 const hms=t=>{t=Math.floor(t)%86400;return two(t/3600|0)+':'+two((t/60|0)%60)+':'+two(t%60)};
 // 明體細字，跟實機一樣
 const tx=(t,x,y,s,c=WT,al='center',o={})=>{t=String(t);ctx.save();ctx.translate(x,y);const k=o.k||(o.n?.92:.94);ctx.scale(k,1);ctx.font=(o.w||600)+' '+s+'px '+(o.n?SN:SF);ctx.textAlign=al;ctx.textBaseline='middle';ctx.fillStyle=c;if(o.mw){const w=ctx.measureText(t).width*k;if(w>o.mw)ctx.scale(o.mw/w,1)}ctx.fillText(t,0,0);ctx.restore()};
 const nx=(t,x,y,s,c=GN,al='center',o={})=>tx(t,x,y,s,c,al,{n:1,...o});
 const box=(x,y,w,h,f,o=WT,l=1.3)=>tcRect(x,y,w,h,f,o,l);
 const K=(id,x,y,w,h,t,fn,o={})=>{const on=o.on||tcOn(id),L=t.split('\n'),s=o.s||15;box(x,y,w,h,on?'#f4f2ea':o.f||BL,'#dfe2ee',1.6);L.forEach((v,i)=>tx(v,x+w/2,y+h/2+1+(i-(L.length-1)/2)*(s+.5),s,on?'#1c3fb0':'#fff','center',{mw:w-5}));tcHitB(id,x,y,w,h,fn)};
 const state=(x,y,w,h,on,t=on?'ON':'OFF',c=GN)=>{box(x,y,w,h,on?c:null,on?c:WT);nx(t,x+w/2,y+h/2+1,14,on?'#effff0':WT)};

 // ---- 上排 ----
 function head(S,no,ti){
  NO();
  box(12,13,74,72,null,WT,1.6);
  // H：速控；T：牽引；N：逆轉器在中立。T 的定義照查證文件，實車照的情境另記在 SOURCES
  nx(G.dir===0?'N':G.scMode?'H':'T',49,52,70,'#fff','center',{k:1,w:500});
  box(86,13,476,46,null,WT,1.3);for(const x of[222,340,455])tcLine([[x,14],[x,58]],WT,1.1);
  const d=new Date();
  tx('日期：',90,26,13.5,WT,'left');nx(d.getFullYear()+'/'+two(d.getMonth()+1)+'/'+two(d.getDate()),175,26,14.5);
  tx('時間：',90,49,13.5,WT,'left');nx(hms(G.clock),175,49,14.5);
  tx('速度：',226,26,13.5,WT,'left');nx(Math.round(kmh()),289,26,14.5);nx('Km/h',319,26,14,WT);
  tx('線電壓',226,49,13.5,WT,'left');nx(num(G.kv||0),293,49,14.5);nx('kV',324,49,14,WT);
  tx('扭力：',344,26,13.5,WT,'left');box(392,19,57,18,null,WT,1.2);{const p=pow(),r=reg();if(p>.005)tcRect(393.5,20.5,54*p,15,GN);else if(r>.005)tcRect(393.5,20.5,54*r,15,PK)}
  nx('ID：',344,49,14,WT,'left');nx(S.id,449,49,14.5,GN,'right');
  tx('列車：',459,26,13.5,WT,'left');nx(CAR[lead()],527,26,14.5);if(G.neut)tx('中性區間',508,49,13,GN);
  tcLine([[12,91],[87,91],[87,63],[559,63],[559,94],[628,94]],OG,2.4);
  box(562,18,66,72,null,WT,1.3);tcRect(566,22,58,64,tcOn('ID')||S.pg==='id'?'#f4f2ea':BL);nx('ID',595,55,46,tcOn('ID')||S.pg==='id'?BL:'#fff','center',{k:.95,w:500});tcHitB('ID',560,16,70,76,()=>S.pg==='id'?tcBack():tcGo('id'));
  tx((no?'['+no+']　':'')+ti,110,79,15,GN,'left');tcLine([[96,94.5],[552,94.5]],WT,1)
 }
 // ---- 下排 ----
 const TAB=[['主畫面','main'],['壓力\n扭力','pressure'],['馬達\n電流','motor'],['SIV\n電源','siv'],['監控\n畫面','monitor'],['空調機','ac'],['亮度','bright'],['更多資訊','more']];
 function foot(S,tabs=true){
  box(11,401,518,32,null,WT,1.5);box(13.5,403.5,513,27,null,'#8d8c86',.8);tx('訊息',50,417,15);tcRect(89.5,406,431,22,'#f4f2ea');
  const A=tcAct(S);let m='',c='#c01a1a';
  if(S.ms&&TNOW-S.mt<4){m=S.ms;c=S.mc||'#1a3fa0'}else if(A.length)m=A.map(e=>e[1]).join('　');else if(G.neut&&!(G.boot&&!G.boot.done))m='中性區間　VCB 切開';
  if(m)tx(m,95,417.5,15,c,'left',{mw:420});
  K('log',546,399,76,35,'故障\n記錄',()=>S.pg==='log'?tcBack():tcGo('log'),{f:RD,on:S.pg==='log',s:14});
  if(tabs)TAB.forEach(([t,p],i)=>K(p,7+i*77.3,438,74,33,t,()=>tcGo(p),{on:S.pg===p,s:t.length>3&&t[2]!=='\n'?15:14.5}))
 }
 const say=(S,t,bad)=>{S.ms=t;S.mt=TNOW;S.mc=bad?'#c01a1a':'#1a3fa0'};
 const back=(t,p)=>K('back',7,438,92,33,t,()=>tcGo(p,1),{s:15});

 // ---- 編組 ----
 function cars(S,o={}){
  // 集電弓箭頭，降弓畫平
  const up=!G.boot||G.boot.panto;
  for(const[a,b]of[[157,140],[448,466]])tcLine(up?[[a,98],[b,105.5],[a,113]]:[[Math.min(a,b),110],[Math.max(a,b),110]],WT,1.5);
  for(let i=0;i<8;i++){
   const x=X(i),w=54,l=i===0?5:0,r=i===7?5:0,m=isM(i),sel=o.sel&&o.sel(i),f=sel?'#f4f2ea':o.blue&&m?BL:null;
   ctx.beginPath();ctx.moveTo(x+l,116);ctx.lineTo(x+w-r,116);ctx.lineTo(x+w,116+r);ctx.lineTo(x+w,137);ctx.lineTo(x,137);ctx.lineTo(x,116+l);ctx.closePath();if(f){ctx.fillStyle=f;ctx.fill()}ctx.strokeStyle=WT;ctx.lineWidth=1.3;ctx.stroke();
   nx(CAR[i],x+(i===0?32:i===7?24:27),127.5,14,sel?BL:WT,'center',{w:700});
   if(m)for(let j=0;j<4;j++){const cx=x+11+j*12.5,n=i===0||i===4?j+1:4-j;ctx.beginPath();ctx.arc(cx,143.5,4.6,0,7);if(pow()>.02||reg()>.02){ctx.fillStyle='#2f9a35';ctx.fill()}ctx.strokeStyle=WT;ctx.lineWidth=.9;ctx.stroke();nx(n,cx,144,8.2,WT,'center',{w:700,k:1})}
   if(isP(i)){const on=live();tcRect(x,139,w,o.mtr?15:18,on?GN:RD);nx('VCB',x+27,o.mtr?147:148.5,13,'#f2fff0','center',{w:700});if(o.mtr){tcRect(x,155,w,15,on?GN:DK);nx('MTr',x+27,163,13,'#f2fff0','center',{w:700})}}
   if(o.hit)tcHitB('car'+(i+1),x,112,w,44,()=>o.hit(i))
  }
  const c=lead();tcRect(c?X(7)+45:X(0)+2.5,126,8,8,GN)
 }
 const LB=(t,y)=>t.split('\n').forEach((v,i,L)=>tx(v,13,y+(i-(L.length-1)/2)*15,15,WT,'left',{mw:62}));
 const gp=g=>g?220.6:0;

 // ==== [D0001] 主畫面 ====
 function main(S){
  head(S,'D0001','主畫面');cars(S);
  LB('停留\n軔機',181);LB('自動門',230);LB('軔缸壓力',273.5);LB('TCU',302);LB('SIV\nET 車',335);LB('主風泵\n/輔助風泵',373);
  const pk=park(),on=live(),sd=G.doors?e8Dr()*(R3.k==='S'?-1:1):0;// 上排對應哪一側，由車廂圖推的，未確認
  for(let i=0;i<8;i++){
   const x=X(i)+5;box(x+2.3,175,41,14.5,pk?YE:null,pk?YE:'#6b6a64',1.1);
   for(const[s,y]of[[1,201.5],[-1,241]]){const op=sd===s;for(let j=0;j<3;j++){tcRect(x+j*15.4,y,14,13.5,op?YE:GN);nx(op?'O':'C',x+j*15.4+7,y+7.6,14,op?'#141414':'#eefff0','center',{w:700,k:1})}}
   tcRect(x,215.5,45,11.5,GN);tcRect(x,228.5,45,11.5,GN);
   box(x-.5,263,47.5,21,null,WT,1.4);const b=clamp((G.bcAvg||0)/8,0,1);if(b>.004)tcRect(x+1,264.5,44.5*b,18,GN)
  }
  for(const[i,x]of[[0,88],[3,258],[4,308.5],[7,479.5]]){const r=pow()>.02||reg()>.02;box(x,293.5,29,20.5,r?GN:null,WT,1.6);nx('ON',x+14.5,304.5,15,r?'#effff0':WT)}
  for(const g of[0,1]){
   const o=gp(g),cp=!!(G.cmp&&on);
   nx('SIV1',90+o,339.5,14,WT,'left',{w:700});state(121+o,328,30,21,on);tcLine([[151+o,338.5],[172+o,338.5]],WT,1.5);tcLine([[172.5+o,322.5],[172.5+o,353]],WT,1.5);
   tcLine([[192.5+o,322.5],[192.5+o,353]],WT,1.5);tcLine([[192.5+o,340],[218+o,340]],WT,1.5);state(218+o,328,30,21,on);nx('SIV2',251+o,340.5,14,WT,'left',{w:700});
   state(83+o,363.5,29,20,false);state(116.5+o,363.5,29,20,cp);nx('A',97+o,393,11.5,WT,'center',{w:700});nx('M',131+o,393,11.5,WT,'center',{w:700});
   nx('29V',164+o,378.5,16,WT);for(let j=0;j<4;j++)tcRect(188+o+j*14.5,364,12.5,20.5,GN);nx('110V',262+o,379,16,WT);tcRect(281+o,364,12.5,20.5,GN)
  }
  nx('VCBAR',581,122.5,15,WT);['1','4','5','8'].forEach((n,i)=>{const x=548+i*16.6;box(x,133.5,15,19,on?GN:RD,'#dfe9dc',1);nx(n,x+7.5,144,14,'#f2fff0','center',{w:700})});
  nx('PWM',574,169.5,15.5,WT);nx('Regen',541.5,184,12.5,WT);nx('0',572.5,184,12.5,WT);nx('Power',608.5,184,12.5,WT);box(526,191.5,94.5,20,null,WT,1.3);
  {const p=pow(),r=reg();if(p>.005)tcRect(573.5,193,45.5*p,17,GN);if(r>.005)tcRect(572-45*r,193,45*r,17,PK)}tcLine([[572.5,192],[572.5,211]],WT,1.6);
  nx('MC BV',552,228,15.5,WT);
  // MC 下面的數字是速控設定的速度（模擬機行駛中那張是 105），條的滿格 120；牽引位時是百分比
  const mc=G.notch>0?clamp(G.scMode?G.scTgt/NP(G.T):handlePower(),0,1):0,bn=G.notch===-9||G.ebOn?8:G.notch<0?Math.min(7,-G.notch):0;
  for(const[x,f]of[[530,mc],[553,bn/8]]){box(x,240,21.5,130,null,WT,1.2);if(f>0)tcRect(x+1.5,368.5-127*f,18.5,127*f,PK)}
  tcLine([[580.5,242],[580.5,370]],WT,1.3);for(let i=0;i<9;i++){const y=370-16*i;tcLine([[580.5,y],[590,y]],WT,1.3);nx(i<8?i:'EB',598,y+.5,12.5,WT,'left')}
  nx(G.notch>0?Math.round(G.scMode?G.scTgt:G.notch):0,537,386.5,14.5);nx(bn===8?'EB':bn,564,386.5,14.5);
  foot(S)
 }

 // ==== [D0200] 馬達電流 ====
 // 遊戲沒有逐顆電流：出力／回生比例換算到照片的 250 A 滿刻度，四顆同值，只供顯示
 const amps=()=>Math.round(Math.max(pow(),reg())*250);
 function motor(S){
  head(S,'D0200','馬達電流監視');cars(S,{blue:1,mtr:1,sel:i=>i===S.car,hit:i=>{if(isM(i))S.car=i;else say(S,CAR[i]+' 沒有牽引馬達')}});
  const a=amps();
  for(let j=0;j<4;j++){const y=190+j*35.3;nx('TM'+(j+1)+'A',116,y+16,26,WT,'right',{w:500});box(152,y,319,30.5,null,WT,1.3);if(a)tcRect(153.5,y+1.5,316*a/250,27.5,GN);nx(a,516,y+16,23,GN,'right');nx('A',544,y+16,25,WT,'center',{w:500})}
  tcLine([[152,332],[471,332]],WT,1.2);for(let i=0;i<=5;i++){const x=152+63.8*i;tcLine([[x,332],[x,340]],WT,1.2);nx(50*i,x,352,15.5,WT)}
  foot(S)
 }

 // ==== 壓力／扭力 ====
 function pressure(S){
  head(S,'','壓力／扭力');cars(S,{sel:i=>i===S.car,hit:i=>S.car=i});
  const b=clamp((G.bcAvg||0)/8,0,1),p=pow(),r=reg();
  LB('軔缸壓力\nkg/cm²',205);LB('扭力\n%',302);
  for(let i=0;i<8;i++){
   const x=X(i)+13,s=i===S.car;box(x,162,28,76,null,s?YE:WT,1.3);if(b>.004)tcRect(x+1.5,236.5-73*b,25,73*b,GN);nx(num(G.bcAvg||0,2),x+14,249,14);
   if(isM(i)){box(x,262,28,76,null,s?YE:WT,1.3);tcLine([[x,300],[x+28,300]],WT,1);if(p>.005)tcRect(x+1.5,300-36.5*p,25,36.5*p,GN);if(r>.005)tcRect(x+1.5,300.5,25,36*r,PK);nx((r>.005&&p<=.005?'-':'')+Math.round(100*Math.max(p,r)),x+14,349,14)}else nx('--',x+14,300,15,'#8d8c86')
  }
  nx('Power',540,272,12.5,GN,'left');nx('0',540,300,12.5,WT,'left');nx('Regen',540,328,12.5,PK,'left');
  const c=S.car;box(13,362,609,32,null,WT,1.2);nx(CAR[c],40,379,16,YE);
  [['BC',num(G.bcAvg||0,2)],['MR',num(G.mr,2)],['BP',G.air?num(G.air.bp[0],2):'--'],['扭力',isM(c)?(r>.005&&p<=.005?'-':'')+Math.round(100*Math.max(p,r))+' %':'--']].forEach(([t,v],i)=>{tx(t,94+i*134,379,14.5,WT,'left');nx(v+(i<3&&v!=='--'?' kg/cm²':''),134+i*134,379,14.5,GN,'left',{mw:88})});
  foot(S)
 }

 // ==== SIV 電源 ====
 // 容量 150 kVA：C10301552 差異表第 20 項。輸出電壓、頻率查不到本型數字，留「--」
 function siv(S){
  head(S,'','SIV 電源');const on=live();
  for(const g of[0,1]){
   const o=g*306,x=14+o;box(x,104,300,206,null,WT,1.2);tx((g?'第 5～8 車（':'第 1～4 車（')+CAR[g*4].slice(1)+'）',x+10,119,15,GN,'left');
   ['SIV1','SIV2'].forEach((t,i)=>{const q=x+12+i*168;nx(t,q,149,17,WT,'left',{w:700});state(q+44,138,40,22,on);nx('150 kVA',q,172,14,GN,'left');
    [['輸出電壓','-- V'],['頻率','-- Hz']].forEach(([a,v],j)=>{tx(a,q,193+j*20,13.5,WT,'left');nx(v,q+108,193+j*20,14,GN,'right')})});
   // ET 車的聯絡開關：兩台 SIV 都正常時切開
   tcLine([[x+12,245],[x+118,245]],WT,1.5);tcLine([[x+118,233],[x+118,257]],WT,1.6);tcLine([[x+138,233],[x+138,257]],WT,1.6);tcLine([[x+138,245],[x+272,245]],WT,1.5);
   tx('ET 車 聯絡開關',x+12,272,13.5,WT,'left');nx('OPEN',x+150,272,14,GN,'left');
   nx('29V',x+12,295,15,WT,'left');for(let j=0;j<4;j++)tcRect(x+46+j*14.5,286,12.5,17,GN);nx('110V',x+150,295,15,WT,'left');tcRect(x+190,286,12.5,17,GN)
  }
  [['線電壓',num(G.kv||0)+' kV'],['線電流',num(G.amp||0,0)+' A'],['VCB',on?'投入':'切開']].forEach(([t,v],i)=>{const x=14+i*204;box(x,322,198,32,null,WT,1.2);tx(t,x+10,339,15,WT,'left');nx(v,x+188,339,16,on||i?GN:'#ff8a80','right')});
  foot(S)
 }

 // ==== 監控畫面 ====
 const DO=i=>{const sd=G.doors?e8Dr():0;return sd?'開啟':'關閉'};
 const ROWS=[['車門',()=>!G.doors||!e8Dr()?['C',1]:['O',2]],['停留軔機',()=>park()?['緊軔',2]:['鬆軔',1]],['防滑',()=>['--',0]],['VCB',i=>isP(i)?live()?['ON',1]:['OFF',3]:null],['主風泵',i=>isT(i)?G.cmp&&live()?['ON',1]:['OFF',0]:null],['ATP',i=>i===lead()?G.atp?['動作',3]:['正常',1]:null],['MCB',()=>['--',0]]];
 function monitor(S){
  head(S,'','監控畫面');cars(S,{sel:i=>i===S.car,hit:i=>S.car=i});
  ROWS.forEach(([t,f],r)=>{const y=166+r*22;tx(t,13,y+9,14,WT,'left',{mw:62});for(let i=0;i<8;i++){const v=f(i);if(!v)continue;const[s,k]=v,x=X(i)+4;box(x,y,46,18,[null,GN,YE,RD][k],k?null:WT,1);nx(s,x+23,y+9.5,13,k===2?'#141414':k?'#f2fff0':WT,'center',{mw:42})}});
  const c=S.car;box(13,324,609,68,null,WT,1.2);nx(CAR[c],22,341,18,YE,'left');tx('第 '+(c+1)+' 車　'+KIND[c<4?c:7-c],76,341,14.5,WT,'left');
  [['車門',DO(c)],['軔缸',num(G.bcAvg||0,2)+' kg/cm²'],['馬達',isM(c)?amps()+' A':'--'],['速度',Math.round(kmh())+' km/h'],['頭燈',c===lead()?['關','近燈','遠燈'][G.lights|0]||'--':'--'],['尾燈',c===7-lead()?'亮':'--']].forEach(([t,v],i)=>{const x=22+i%3*200,y=363+(i/3|0)*19;tx(t,x,y,14,WT,'left');nx(v,x+44,y,14.5,GN,'left')});
  foot(S)
 }

 // ==== 空調機 ====
 // C11201844 p.60：本型 DDU 不能遙控空調，只監看。C10301552：只剩一台 SIV 時半載，遊戲沒有這種故障
 function ac(S){
  head(S,'','空調機');cars(S,{sel:i=>i===S.car&&S.acv,hit:i=>{S.car=i;S.acv=1}});const on=live();
  K('acall',546,112,76,24,'全列',()=>S.acv=0,{on:!S.acv,s:14});K('accar',546,139,76,24,'單車',()=>S.acv=1,{on:!!S.acv,s:14});
  if(!S.acv){
   [['運轉',()=>on],['負載',()=>on?'全載':'停止'],['車內溫度',()=>'-- ℃'],['設定溫度',()=>'-- ℃']].forEach(([t,f],r)=>{const y=180+r*40;LB(t,y+12);for(let i=0;i<8;i++){const v=f(i),x=X(i)+4;if(v===true||v===false)state(x,y,46,24,v);else{box(x,y,46,24,null,WT,1.1);tx(v,x+23,y+13,14,GN)}}})
  }else{
   const c=S.car;nx(CAR[c],40,190,24,YE,'left');tx('第 '+(c+1)+' 車　'+KIND[c<4?c:7-c],120,190,17,WT,'left');
   [['運轉',on?'ON':'OFF'],['負載',on?'全載':'停止'],['供電',on?'SIV 正常':'SIV 停止'],['車內溫度','-- ℃'],['設定溫度','-- ℃']].forEach(([t,v],i)=>{const y=214+i*31;box(40,y,430,27,null,WT,1.1);tx(t,54,y+14,16,WT,'left');tx(v,456,y+14,16,GN,'right')})
  }
  tx('僅供監看，控制在車上空調盤',13,386,14,'#a9a79f','left');foot(S)
 }

 // ==== 亮度：真的會變 ====
 const LV=[.34,.5,.67,.83,1];
 function bright(S){
  head(S,'','亮度');tcRect(70,118,500,240,'#33363b');tx('螢幕亮度',320,144,20,WT);
  for(let i=0;i<5;i++){const on=i<S.br;tcRect(168+i*62,168+(4-i)*9,52,62-(4-i)*9,on?GN:null,WT,1.5);nx(i+1,194+i*62,218,20,on?'#0c3a0c':WT,'center',{w:700})}
  for(let i=0;i<5;i++)tcHitB('lv'+(i+1),168+i*62,164,52,68,()=>S.br=i+1);
  K('dn',92,178,62,46,'－',()=>S.br=Math.max(1,S.br-1),{s:28});K('up',486,178,62,46,'＋',()=>S.br=Math.min(5,S.br+1),{s:28});
  K('day',168,266,142,50,'日間',()=>S.br=5,{s:20,on:S.br===5});K('night',330,266,142,50,'夜間',()=>S.br=2,{s:20,on:S.br===2});
  nx(S.br+' / 5',320,338,18);foot(S)
 }

 // ==== [F0110] 故障記錄 ====
 function log(S){
  head(S,'F0110','故障記錄');const n=9,L=S.log,P=Math.max(1,Math.ceil(L.length/n));S.sc=clamp(S.sc||0,0,P-1);
  nx('( '+(S.sc+1)+' / '+P+' )',622,107,14,GN,'right');
  const C=[12,82,206,246,282,500,534,578,624],y0=118,hh=38,rh=26;box(12,y0,612,hh+rh*n,null,WT,1.3);for(const x of C.slice(1,-1))tcLine([[x,y0],[x,y0+hh+rh*n]],WT,1);for(let i=0;i<n;i++)tcLine([[12,y0+hh+i*rh],[624,y0+hh+i*rh]],WT,.9);
  ['區間','日期和時間','發生\n/恢復','代碼','故障名稱','車','速度\nkm/h','距離\nkm'].forEach((t,i)=>t.split('\n').forEach((v,j,A)=>tx(v,(C[i]+C[i+1])/2,y0+hh/2+1+(j-(A.length-1)/2)*15,13,WT,'center',{mw:C[i+1]-C[i]-4})));
  const d=new Date(),q=two(d.getMonth()+1)+'/'+two(d.getDate());
  L.slice(S.sc*n,S.sc*n+n).forEach((e,i)=>{const y=y0+hh+rh*(i+.5)+1,T=(v,j,c=GN)=>tx(v,(C[j]+C[j+1])/2,y,14,c,'center',{mw:C[j+1]-C[j]-6});T(e.st,0);T(q+'　'+hms(e.t),1);T(e.on?'發生':'恢復',2,e.on?'#ff6a5c':GN);T('--',3);T(e.name,4);T(e.k==='atp'||e.k==='eb'?CAR[lead()]:'--',5);T(Math.round(e.v),6);T(num(e.km),7)});
  if(!L.length)tx('目前沒有故障記錄',320,272,16,'#a9a79f');
  foot(S,false);K('fb',7,438,92,33,'前項',tcBack);K('prev',466,438,76,33,'↑',()=>S.sc--,{s:22});K('next',546,438,76,33,'↓',()=>S.sc++,{s:22})
 }

 // ==== [M0001] 檢修選單 ====
 // 五欄照 EMU800 實拍，少兩項。遊戲沒有對應資料的鍵，開出來是「--」
 const MN=[['故障\n/記錄',['故障\n清單','sub'],['故障\n記錄','log'],['故障\n應急處理','sub']],['測試\n/記錄',['靜態功能\n測試','test'],['記錄','sub'],['ID 設定','id']],['設定\n/監控器',['日期/時間\n設定','sub'],['運轉\n距離','sub'],['車輪\n直徑設定','wheel'],['亮度\n設定','bright'],['語言\n選擇','sub']],['資料',['DI/DO/AI\n資料','sub'],['傳送\n資料','sub'],['傳送\nDI/AI','sub'],['設備\n狀態','sub']],['檢查',['傳送\n故障','sub'],['系統傳輸\n狀態檢查','sub'],['LCD\n檢查','lcd'],['TCMS\n版本','sub']]];
 function more(S){
  head(S,'M0001','檢修選單');tcRect(12,102,612,292,'#3a3d42');
  MN.forEach(([t,...R],c)=>{const x=22+c*121;t.split('\n').forEach((v,j,A)=>tx(v,x+54,121+(j-(A.length-1)/2)*15,14.5,WT));R.forEach(([b,p],i)=>K('m'+c+i,x,144+i*49,108,42,b,()=>{if(p==='sub'||p==='lcd')S.sub=b.replace(/\n/g,'');tcGo(p)},{s:15}))});
  foot(S)
 }
 function sub(S){
  head(S,'',S.sub||'');const A=tcAct(S),d=new Date(),km=Math.max(0,(G.pos-G.sched[0].st.pos)/1000);
  const V={'故障清單':A.length?A.map(e=>[e[1],'發生中']):[['目前沒有故障','']],'日期/時間設定':[['日期',d.getFullYear()+' / '+two(d.getMonth()+1)+' / '+two(d.getDate())],['時間',hms(G.clock)]],'運轉距離':[['本次行駛',num(km)+' km'],['累計','-- km']],'設備狀態':[['VCB',live()?'投入':'切開'],['集電弓',!G.boot||G.boot.panto?'升弓':'降弓'],['主風泵',G.cmp&&live()?'運轉':'停止'],['車門',G.doors?'開啟':'關閉'],['頭燈',['關','近燈','遠燈'][G.lights|0]||'--']]}[S.sub]||[['--','--']];
  V.forEach(([t,v],i)=>{const y=112+i*38;box(60,y,520,32,null,WT,1.1);tx(t,76,y+17,17,WT,'left');tx(v,564,y+17,17,GN,'right')});foot(S,false);back('檢修選單','more')
 }
 // 液晶檢查：點一下換一種底色
 const LC=['#ff2020','#20e040','#2040ff','#ffffff','#000000'];
 function lcd(S){S.lc=S.lc||0;tcRect(0,0,640,480,LC[S.lc]);tcHitB('lc',0,0,640,480,()=>{if(++S.lc>=LC.length){S.lc=0;tcGo('more',1)}})}

 // ==== [M0600] 車輛設備靜態功能測試 ====
 // 結果只看遊戲裡查得到的條件，不是實車測試程式
 const TS=[['1.TCMS',()=>[1,'傳輸正常']],['2.SIV',()=>live()?[1,'4 台供電正常']:[0,'中性區間或 VCB 切開，無法測試']],['3.軔機',()=>!still()?[0,'請先停車']:(G.mr||0)>6.5?[1,'總風缸 '+num(G.mr)+' kg/cm²，軔缸 '+num(G.bcAvg||0)+' kg/cm²']:[0,'總風缸壓力不足']],['4.車門',()=>!still()?[0,'請先停車']:[1,G.doors?'開啟側可動作':'全部關閉']],['5.TCMS DO',()=>!still()?[0,'請先停車']:[1,'輸出正常']],['6.牽引',()=>!still()?[0,'請先停車']:G.doors?[0,'車門未關，不可測試']:G.notch>0?[0,'電門請收至 OFF']:live()?[1,'4 組 TCU 正常']:[0,'中性區間或 VCB 切開，無法測試']]];
 function test(S){
  head(S,'M0600','車輛設備靜態功能測試');tcRect(56,108,528,176,'#55585d');const T=S.t7,run=T&&TNOW-T.at<1.4;
  TS.forEach(([t],i)=>{const r=S.tr[i],x=86+i%3*164,y=124+(i/3|0)*76;K('t'+(i+1),x,y,140,44,t,()=>{if(!run)S.t7={i,at:TNOW}},{s:18,on:run&&T.i===i});const now=run&&T.i===i;tx(now?'測試中':r?r[0]?'正常':'未完成':'--',x+70,y+56,14.5,now?YE:r?r[0]?GN:'#ff9a8c':'#c9c7be')});
  if(T&&!run&&!T.ok){T.ok=1;S.tr[T.i]=TS[T.i][1]()}
  box(56,296,528,92,null,WT,1.2);tx('測試結果',70,314,15,WT,'left');
  if(T){tx(TS[T.i][0],70,342,18,WT,'left');if(run){tcRect(200,333,360,18,null,WT,1.2);tcRect(202,335,356*clamp((TNOW-T.at)/1.4,0,1),14,GN)}else{const r=S.tr[T.i];tx((r[0]?'正常　':'未完成　')+r[1],200,343,17,r[0]?GN:'#ff9a8c','left',{mw:370})}}else tx('請選擇測試項目',200,343,16,'#a9a79f','left');
  tx('模擬測試，依目前行車狀態判定',70,373,13,'#a9a79f','left');foot(S,false);back('檢修選單','more')
 }

 // ---- 數字鍵盤 ----
 const pad=(x,y,put)=>{const W=46,H=40,k=(id,i,j,t,w=1,h=1)=>K('n'+id,x+i*W,y+j*H,W*w-3,H*h-3,t,()=>put(id),{s:t.length>1&&!/\n/.test(t)?15:19});[7,8,9,4,5,6,1,2,3].forEach((n,i)=>k(String(n),i%3,i/3|0,String(n)));k('0',0,3,'0');k('L',1,3,'◀');k('R',2,3,'▶');k('C',3,0,'清除');k('D',3,1,'刪除');k('E',3,2,'E\nN\nT',1,2)};
 // ==== [M0320] 車輪直徑設定 ====
 function wheel(S){
  head(S,'M0320','車輪直徑設定');const W=S.wh;
  MOT.forEach((c,i)=>{const x=38+(i%2)*168,y=150+(i>>1)*92,s=W.i===i;nx(CAR[c],x+6,y-16,16,GN,'left');tx('轉向架',x+62,y-16,15,WT,'left');tcRect(x,y,104,50,s?'#8d9196':'#63676c');tcRect(x+12,y+9,80,32,'#0a0c0d');[...W.e[i].padStart(3,' ')].forEach((ch,j)=>{const u=s&&W.p===j;if(u)tcRect(x+17+j*24,y+11,22,28,'#f4f2ea');nx(ch,x+28+j*24,y+26,27,u?'#111':GN)});nx('mm',x+110,y+40,14,WT,'left');tcHitB('w'+(i+1),x,y,104,50,()=>{W.i=i;W.p=0})});
  tx('車輪直徑',70,344,15,WT,'left');nx('(780 － 860 mm)',70,364,14.5,WT,'left');ctx.strokeStyle=WT;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(252,354,26,0,7);ctx.stroke();tcLine([[228,354],[276,354]],WT);tcLine([[235,349],[228,354],[235,359]],WT);tcLine([[269,349],[276,354],[269,359]],WT);
  pad(412,132,k=>{const i=W.i,a=[...W.e[i].padStart(3,'0')];if(k==='L')W.p=Math.max(0,W.p-1);else if(k==='R')W.p=Math.min(2,W.p+1);else if(k==='C'){a.fill('0');W.p=0}else if(k==='D')a[W.p]='0';else if(k==='E'){W.i=(i+1)%4;W.p=0;return}else{a[W.p]=k;W.p=Math.min(2,W.p+1)}W.e[i]=a.join('')});
  K('wx',412,310,88,40,'取消',()=>{W.e=[...W.v];say(S,'已取消，恢復原設定')},{s:18});
  K('wo',508,310,88,40,'設定',()=>{const b=W.e.findIndex(v=>+v<780||+v>860);if(b>=0){W.i=b;W.p=0;say(S,CAR[MOT[b]]+' 超出範圍 780 － 860 mm',1)}else{W.v=[...W.e];say(S,'車輪直徑已設定')}},{s:18});
  foot(S,false);back('檢修選單','more')
 }
 // ==== ID 輸入 ====
 function idp(S){
  head(S,'','ID 輸入');tx('請輸入車次或司機員 ID',60,136,18,WT,'left');tcRect(60,170,252,76,'#63676c');tcRect(78,184,216,48,'#0a0c0d');nx(S.tp||'______',186,209,36,S.tp?GN:'#4d5a4d','center',{mw:204});
  tx('目前 ID',60,280,16,WT,'left');nx(S.id,150,280,20,GN,'left');tx('最多 6 位數，按 ENT 設定',60,312,15,'#a9a79f','left');
  pad(392,128,k=>{if(k==='C')S.tp='';else if(k==='D'||k==='L')S.tp=S.tp.slice(0,-1);else if(k==='E'){if(!S.tp){say(S,'尚未輸入數字',1);return}S.id=S.tp;S.tp='';say(S,'ID 已設定為 '+S.id)}else if(/\d/.test(k)&&S.tp.length<6)S.tp+=k});
  foot(S)
 }

 const PG={main,pressure,motor,siv,monitor,ac,bright,more,log,sub,lcd,test,wheel,id:idp};
 TCX.T.emu700={home:'main',scr:'tcms7',
  init:()=>({car:lead(),br:5,acv:0,id:(String(G.cfg&&G.cfg.svc||'').match(/\d+/)||['000000'])[0].slice(0,6),tp:'',tr:{},wh:{i:0,p:0,v:['860','860','860','860'],e:['860','860','860','860']}}),
  draw(S){
   if(G.boot&&!G.boot.done&&G.shunt&&!G.boot.batt){tcRect(0,0,640,480,'#050607');return}
   tcRect(0,0,640,480,BG);if(S.pg!=='id')S.tp='';if(S.car==null)S.car=lead();
   if(S.pg==='motor'&&!isM(S.car))S.car=lead();
   (PG[S.pg]||main)(S);
   const k=LV[S.br-1]??1;if(k<1)tcRect(0,0,640,480,'rgba(0,0,0,'+(1-k)+')')
  }};
 C3S.tcms7=tcxDraw;
 // ---- 駕駛台上的小顯示窗 ----
 const seg=(t,w,h,c,bg)=>{ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);cTx(t,w/2,h*.55,h*.86,'center',c,700)};
 // 速度錶：白底窗、紅色七段字；未點亮的筆畫看得到
 C3S.spd7=(w,h)=>{ctx.fillStyle='#2b2a24';ctx.fillRect(0,0,w,h);ctx.save();ctx.globalAlpha=.16;seg7('888',w*.1,h*.12,w*.84,h*.76);ctx.restore();seg7(String(Math.min(199,Math.round(Math.abs(G.v)*3.6))).padStart(3,' '),w*.1,h*.12,w*.84,h*.76)};
 C3S.odo7=(w,h)=>seg(realKm(G.pos).toFixed(1).padStart(6,'0'),w,h,'#ff5a3c','#241d16');
 // 車速表上排：年月日時分秒共 14 位，小紅字
 C3S.clk7=(w,h)=>{const d=new Date();ctx.fillStyle='#161a2c';ctx.fillRect(0,0,w,h);cTx(d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+hms(G.clock).replace(/:/g,''),w/2,h*.56,h*.92,'center','#ff5a3c',700)};
 // 站名控制器 SNC：綠色點陣站名（手冊拍到「台中」）。停站顯示本站、行駛顯示下一站是推定
 C3S.pis7=(w,h)=>{
  ctx.fillStyle='#060a06';ctx.fillRect(0,0,w,h);const e=(G.atIdx>=0?G.sched.find(q=>q.st.i===G.atIdx):null)||G.sched[G.k],t=[...(e?e.st.n:'')].slice(0,3),p=Math.min(w/54,h/18),x0=w/2-t.length*8*p,y0=h/2-8*p;ctx.fillStyle='#8df03a';
  t.forEach((ch,i)=>{const q=dot7(ch);if(q)for(let j=0;j<256;j++)if(q[j]){ctx.beginPath();ctx.arc(x0+(i*16+j%16+.5)*p,y0+((j>>4)+.5)*p,p*.44,0,7);ctx.fill()}})
 };
 const dot7=ch=>{const D=window.R3D8||{},s=D.m?.[ch]||D.q?.[ch];if(!s)return null;const b=atob(s),a=new Uint8Array(256);for(let i=0;i<256;i++)a[i]=b.charCodeAt(i>>3)>>(7-(i&7))&1;return a};
 for(const k of['tcms7','spd7','odo7','pis7','clk7'])C3W[k]=(g,w,h)=>{const old=ctx;ctx=g;try{C3S[k](w,h)}finally{ctx=old}};
}
