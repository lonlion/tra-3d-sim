"""EMU700 的 DBG 實車編組、門聲時序、座位、吊環、駕駛台及資源釋放檢查。"""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'H'))
from t import START, launch, sync_playwright

CHECK = r"""()=>{
 const {train,ren,scene,cam,st,TR_,THREE}=W3._();
 const {X7,SW8}=W3.e7t(),view=W3.e8t().in8,G=__g();
 const check=(v,s)=>{if(!v)throw Error(s)},eq=(x,y)=>Math.abs(x-y)<.00001;
 const names=new Set(__ev("Object.values(LINES).flatMap(l=>(l.sta||[]).map(s=>[s[0],s[1]]))"));
 for(const [zh,en] of names)check(!!en,zh+' 英文缺漏');
 const counts=[52,50,42,60,60,42,50,52],initial=st.k;
 // 優先席：紅底小人布（e8red2 左右翻、加暗紅小人，照 EM714），466:340 不變形、坐在對面看是正的；一般席仍是素色畫布
 const cloth=(room,n)=>{
  const red=X7.mat('cloth7true'),blue=X7.mat('cloth7false');
  const img=red.map?.image;check(img?.width===466&&img.height===340,'小人布貼圖 '+n);
  check(red.map.wrapS===THREE.RepeatWrapping&&red.map.wrapT===THREE.RepeatWrapping,'小人布沒有重複');
  check(blue.map?.image!==img&&blue.map.image.width===blue.map.image.height,'一般席要是素色布');
  let w=0;
  room.traverse(m=>{
   if(!m.isMesh||m.material!==red)return;
   const p=m.geometry.attributes.position,u=m.geometry.attributes.uv,ix=m.geometry.index.array,R=red.map.repeat;
   for(let i=0;i<ix.length;i+=3){
    const [a,b,c]=[ix[i],ix[i+1],ix[i+2]],P=k=>new THREE.Vector3().fromBufferAttribute(p,k),A=P(a),e1=P(b).sub(A),e2=P(c).sub(A);
    const x=A.x,nv=e1.clone().cross(e2);if(nv.length()<1e-5||Math.abs(nv.x)/nv.length()<.8||A.y<.55||Math.max(...[a,b,c].map(k=>Math.abs(p.getX(k))))>1.24)continue;// 只看椅背正面，貼牆那面看不到
    const du1=(u.getX(b)-u.getX(a))*R.x,dv1=(u.getY(b)-u.getY(a))*R.y,du2=(u.getX(c)-u.getX(a))*R.x,dv2=(u.getY(c)-u.getY(a))*R.y,D=du1*dv2-du2*dv1;
    if(Math.abs(D)<1e-9)continue;
    const U=e1.clone().multiplyScalar(dv2).addScaledVector(e2,-dv1).divideScalar(D),V=e2.clone().multiplyScalar(du1).addScaledVector(e1,-du2).divideScalar(D);
    check(V.y>0,'小人上下顛倒 '+n);check(U.z*Math.sign(x)>0,'小人左右相反 '+n);
    if(Math.abs(u.getX(b)-u.getX(a))+Math.abs(u.getX(c)-u.getX(a))>.8){check(Math.abs(U.length()/V.length()/(466/340)-1)<.03,'小人布比例 '+U.length()/V.length());w++}
   }
  });
  check(w>0,'找不到優先席椅背 '+n)
 };
 // 小人布三個顏色都要在：正紅底、暗紅小人、淺粉小人
 const cloth3=()=>{const c=document.createElement('canvas');c.width=466;c.height=340;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(X7.mat('cloth7true').map.image,0,0);const d=x.getImageData(0,0,466,340).data,n=[0,0,0];for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1];n[g>115?2:r<138&&g<34?1:r>138&&g<80?0:0]++}return n.map(v=>v/466/340)};
 // 車外 DD／DI：72×24 點。頁序、顏色、每頁秒數、捲動都照實拍
 const pages=()=>{
  const same=(a,b,s)=>check(JSON.stringify(a)===JSON.stringify(b),s+' '+JSON.stringify(a));
  const I={no:'1167',kq:0,via:'經海線',to:'彰化',en:'Changhua',set:701};
  same(X7.pages7(I,1),[['d1167','r'],['z區間車','r'],['z經海線','g'],['z彰化','r'],['eChanghua','o']],'頁序與顏色');
  same(X7.pages7({...I,via:'',kq:1},1),[['d1167','r'],['z區間快','r'],['z彰化','r'],['eChanghua','o']],'沒有經由就不放那一頁');
  same(X7.pages7({...I,set:705},8).slice(-2),[['c8','r'],['C8','r']],'第幾車兩頁');
  check(Array.from({length:20},(_,i)=>X7.pages7({...I,set:701+2*i},1).length>5).filter(Boolean).length===4,'第幾車頁要有 4 列');
  for(const [no,v] of [['2123','經山線'],['2124','經山線'],['2511','經海線'],['3177',''],['4013','']])check(__ev('e7Info("'+no+'").via')===v,no+' 經由');
  const box=k=>{const a=X7.dots7(k);let n=0,x0=99,x1=-1,y0=99,y1=-1;a.forEach((v,i)=>{if(v){n++;const x=i%72,y=i/72|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}});return {n,x0,x1,y0,y1}};
  // 時刻表裡每一班 EMU700：每頁都有字、左右置中、不貼到上下緣外
  const rows=__ev("TT.filter(x=>RTY[x[3]]==='emu700').map(x=>x[0])");check(rows.length>50,'EMU700 班次 '+rows.length);
  for(const no of rows){const q=__ev('e7Info("'+no+'")');check(q.to&&q.en,no+' 終點');
   for(const [k] of X7.pages7({...q,set:705},3)){const b=box(k),z=[...k].length-1;check(b.n>(k[0]==='z'?60*z:k[0]==='d'?30*z:k[0]==='e'?10*z:60),no+' 缺字 '+k+' '+b.n);if('dze'.includes(k[0]))check(Math.abs(b.x0-(71-b.x1))<=6,no+' 沒置中 '+k+' '+b.x0+','+b.x1)}}
  for(const [zh,en] of names){const a=box('z'+zh),b=box('e'+en);check(a.n>12*[...zh].length,zh+' 車外缺字');if(en.length>12){check(!X7.pages7({to:zh,en},1).some(q=>q[0][0]==='e'),en+' 放不下就不放');continue}check(b.n>5*en.replace(/[^A-Za-z]/g,'').length&&b.x0>=0&&b.x1<72,en+' 車外英文')}
  // 掛在車上的：玩家與對向車都要有，八節都輪到同一頁
  const r=train('me','emu700',{}),T=b=>X7.tick(r,{...I,...b},0);T();
  check(r.dd7.length===8&&r.dd7.every((m,i)=>m.parent===r.cars[i]&&m.geometry.userData.list.length===(r.cars[i].userData.t7%7===1?5:4)),'顯示器面數');
  const at=(c,t,o={})=>{X7.tick(c,{...I,...o},t);return c.page7};
  for(let i=0;i<5;i++){const q=at(r,i*2.3+.1);check(q.i===i&&q.n===5&&q.s===0&&q.keys.length===5,'第 '+(i+1)+' 頁')}
  check(at(r,5*2.3+.1).i===0,'輪完回第一頁');
  check(at(r,1.85).s===0,'還沒到換頁');const roll=[1.95,2.05,2.15,2.25].map(t=>at(r,t).s);check(roll.every((v,i)=>v>(i?roll[i-1]:0)&&v<24),'往上捲 '+roll);
  // 捲動時新頁在下、舊頁在上，中間不留縫
  {at(r,2.1);const s=r.page7.s,g=r.dd7[1].geometry,p=g.attributes.position.array;check(Math.abs(p[7]-p[13])<1e-6||Math.abs(p[1]-p[19])<1e-6,'兩頁要相接 '+[...p.slice(0,24)].filter((_,i)=>i%3===1))}
  // 貼圖上真的是紅、綠、橘
  const pix=document.createElement('canvas'),px=pix.getContext('2d',{willReadFrequently:true});pix.width=r.led7.image.width;pix.height=r.led7.image.height;px.drawImage(r.led7.image,0,0);
  const hue=i=>{const P=X7.DD.P,x=px,X=i%3*(72*P+4),Y=(i/3|0)*(24*P+4),d=x.getImageData(X,Y,72*P,24*P).data;let n=0,R=0,G=0,B=0;for(let j=0;j<d.length;j+=4)if(d[j+3]>200){n++;R+=d[j];G+=d[j+1];B+=d[j+2]}return [n,R/n,G/n,B/n]};
  const tone=['r','r','g','r','o'];tone.forEach((w,i)=>{const [n,R,G]=hue(i);check(n>200&&(w==='r'?R>1.8*G:w==='g'?G>1.1*R:R>G*1.15&&R<1.8*G),'第 '+(i+1)+' 頁顏色 '+[n,R,G])});
  // 換頁不重傳貼圖；改終點、改編組才重畫
  const v=r.led7.version;for(let i=0;i<60;i++)at(r,i*.3);check(r.led7.version===v,'換頁不可重傳貼圖');at(r,0,{to:'基隆',en:'Keelung'});check(r.led7.version>v,'改終點要重畫');
  check(at(r,5*2.3+.1,{set:705}).n===7&&r.page7.keys[5][0]==='c','第幾車頁');
  for(const [i,c] of r.cars.entries()){const uv=r.dd7[i].geometry.attributes.uv.array,t=3+2*c.userData.t7,P=X7.DD.P;check(Math.abs(uv[0]-t%3*(72*P+4)/(3*(72*P+4)))<1e-5,'第 '+c.userData.t7+' 車要看自己的格')}
  const n0=r.num7.version;at(r,0,{set:739});check(r.no7===739&&r.num7.version>n0,'車號要跟編組');
  const o=train('on','emu700',{}),q=at(o,2.4,{set:703,no:'2181'});check(q.i===1&&q.keys[0]==='d2181'&&o.no7===703&&o.led7!==r.led7,'對向車自己一張');
  W3.resetTrip();
  return {trains:rows.length,page:X7.DD.hold}
 };
 // 新、舊版車內顯示器：20 列各半、同列一致
 const halves=()=>{
  const S=Array.from({length:20},(_,i)=>701+2*i),L=S.map(X7.oldSI);check(L.filter(Boolean).length===10&&L.every((v,i)=>v===!!(i%2)),'新舊要一新一舊 '+L);
  check(S.every(n=>X7.oldSI(n)===X7.oldSI(n+1)),'同列兩組要同一版');
  // 玩家：每趟抽一列，接續不變；對向車由車次換算，不跟玩家同號，班次一多兩版都遇得到
  const c=G.cfg,keep=c.e7n,force=window.R3E7;
  try{
   const seen=new Set;delete window.R3E7;for(let i=0;i<400;i++){delete c.e7n;const n=__ev('e7Mine()');check(n%2&&n>=701&&n<=739&&__ev('e7Mine()')===n,'玩家編組 '+n);seen.add(n)}
   check(seen.size===20,'20 列都要抽得到 '+seen.size);
   c.e7n=null;window.R3E7=703;check(__ev('e7Mine()')===703,'指定編組');
   const nos=__ev("TT.filter(x=>RTY[x[3]]==='emu700').map(x=>x[0])"),ai=nos.map(v=>__ev('e7Oth("'+v+'")'));
   check(ai.every(v=>v%2&&v>=701&&v<=739&&v!==703),'別列車編組');const old=ai.filter(X7.oldSI).length/ai.length;check(old>.3&&old<.7,'別列車新舊比例 '+old);
   for(const m of [701,711,739]){c.e7n=null;window.R3E7=m;const bi=nos.map(v=>X7.oldSI(__ev('e7Oth("'+v+'")')));check(bi.every((v,i)=>v===X7.oldSI(ai[i])),'玩家換編組，別列車樣式不可變')}
   return {old:+old.toFixed(2)}
  }finally{c.e7n=keep;if(force===undefined)delete window.R3E7;else window.R3E7=force}
 };
 // 舊版只拍到三站路線頁
 const older=()=>{
  const si=X7.interior(3,703),nu=X7.interior(3,701),T0=DS8.t,show=(g,ph,tm,flip=1)=>{DS8.p0=1000;DS8.t=1000+tm;X7.show(g,{dst:'基隆',dstE:'Keelung',led:{ph,id:'x',c:'永靖',cE:'Yongjing',n1:'社頭',n1E:'Shetou',n2:'田中',n2E:'Tianzhong'}},flip);const s=g.userData.screens[1];return {...s.state,a:s.a.slice()}};
  const lit=(s,x0,x1,y0,y1)=>{let n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)n+=!!s.a[y*240+x];return n};
  try{
   check(si.userData.old&&!nu.userData.old&&si.userData.set===703,'編組對應');
   for(const ph of [1,2,3,4])for(let t=0;t<70;t+=1.1)check(show(si,ph,t).page==='route','舊版只有路線頁 '+ph);
   const a=show(si,2,1),b=show(nu,2,1),w=[lit(a,0,72,0,16),lit(b,0,72,0,16)];check(w[0]>40&&w[1]>w[0]*1.3,'舊版中文 1 點細 '+w);
   check(lit(a,0,72,16,32)>40&&a.a.slice(16*240).join()!==b.a.slice(16*240).join(),'舊版英文有襯線');
   check([.1,.3,.6,.8].map(t=>show(si,3,t).hide).join()==='0,1,0,1','舊版閃 0.25 秒');check([.1,.3,.6,.8].map(t=>show(nu,3,t).hide).join()==='0,0,1,1','新版閃 0.5 秒');
   for(const [zh] of names){DS8.t=1001;X7.show(si,{led:{ph:2,id:'x',c:zh,cE:'',n1:'',n2:''}},1);check(si.userData.screens[1].a.reduce((n,v)=>n+!!v,0)>8*[...zh].length,zh+' 舊版缺字')}
  }finally{DS8.t=DS8.p0=T0;for(const g of [si,nu]){for(const s of Object.values(g.userData.screens)){s.t.dispose();s.m.dispose()}g.traverse(p=>{if(p.isInstancedMesh)p.dispose();else p.geometry?.dispose()})}}
 };
 // 車內顯示器：每個狀態畫出來的點要在實拍量到的位置
 const {DS8}=W3.e7t(),si=X7.interior(3,701),T0=DS8.t;
 const shown={},led=(q,ph,tm,flip=1)=>{
  DS8.p0=1000;DS8.t=1000+tm;
  X7.show(si,{nx:'舊站',nx2:'舊站',dst:'嘉義',dstE:'Chiayi',led:{ph,id:'x',c:q[0],cE:q[1],n1:q[2],n1E:q[3],n2:q[4],n2E:q[5]}},flip);
  const s=si.userData.screens[1];shown[s.state.page]=1;
  const has=(x0,x1,y0,y1,c)=>{let n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const v=s.a[y*240+x];if(c?v===c:v)n++}return n};
  return {...s.state,has,s}
 };
 try{
  const a=['山佳','Shanjia','南樹林','South Shulin','樹林','Shulin'],b=['竹北','Zhubei','北新竹','North Hsinchu','新竹','Hsinchu'];
  let s=led(a,1,.5);check(s.page==='route'&&s.has(24,56,0,16,1)>60&&!s.has(0,72,0,32,2)&&s.has(88,136,0,16,2)>60&&!s.has(88,240,0,32,1),'停站：本站紅、其他綠');
  check(s.has(80,88,12,17,1)===12&&s.has(152,168,12,17,2)===22,'停站箭頭 '+s.has(80,88,12,17,1)+','+s.has(152,168,12,17,2));
  s=led(a,1,2);check(s.page==='stop'&&!s.on&&s.has(0,88,0,32,1)>60&&!s.has(88,240,0,32),'本站頁 站名滅');
  s=led(a,1,2.5);check(s.on&&s.has(64,96,0,16,1)>40&&s.has(88,144,16,32,1)>60&&!s.has(0,240,0,32,2),'本站頁 站名亮');
  check(led(a,1,4.1).page==='route','停站兩頁要輪流');
  s=led(a,2,1.34);check(s.page==='route'&&s.has(88,136,0,32,1)>60&&!s.has(0,70,0,32,1)&&s.has(0,70,0,32,2)>60,'行駛：下一站紅');
  const arrow=new Set(Array.from({length:16},(_,i)=>{const q=led(a,2,1.34+i/12);check(q.has(72,88,12,17,1)===12,'紅箭頭點數');return [...q.s.a.slice(14*240+72,14*240+88)].join('')}));check(arrow.size===16,'紅箭頭一格一格捲 '+arrow.size);
  // 英文兩行小字：南樹林在第 16、24 列各一行；短站名是一行大字
  check(s.has(88,136,16,23,1)&&!s.has(88,136,23,24)&&s.has(88,136,24,31,1),'South／Shulin 兩行');
  s=led(a,2,16);check(s.page==='dest'&&s.has(128,160,0,16,1)>60&&s.has(104,152,16,32,1)>50&&!s.has(0,240,0,32,2),'終點站頁');
  check(led(a,2,26).page==='route','終點站頁後回路線頁');check(led(a,2,60).page==='route','南樹林沒有跑馬燈');
  s=led(b,2,40);check(s.page==='marquee'&&!s.has(0,240,16,32)&&s.has(24,56,0,16,2)>40,'跑馬燈：上排站名留著、下排讓出來');
  const x1=s.x;check(Math.abs(led(b,2,41).x-x1-48)<=2,'跑馬燈每秒 48 點');
  s=led(a,3,.2);check(s.has(72,136,0,32,1)>80,'接近：亮');s=led(a,3,.7);check(!s.has(72,136,0,32)&&s.has(0,70,0,32,2)&&s.has(152,240,0,32,2),'接近：下一站和紅箭頭一起滅');
  s=led(a,2,1.34,-1);check(s.has(184,216,0,16,2)>40&&s.has(88,136,0,16,1)>60&&s.has(24,56,0,16,2)>40,'往左開順序相反');
  s=led(['豐富','Fengfu','苗栗','Miaoli','',''],2,1.34,-1);check(s.has(8,72,8,24,1)>90&&!s.has(0,80,0,7)&&!s.has(72,88,0,8),'終點前（終點站）');check(!s.has(0,80,0,32,2),'終點前左格不可有綠字');
  s=led(['苗栗','Miaoli','','','',''],4,.2);check(s.page==='stop'&&s.on&&!s.next,'終點停車前不可帶出舊的下一站');check(led(['苗栗','Miaoli','','','',''],1,9).page==='stop','終點站停妥只有本站頁');
  // 所有站名都畫得出來：不缺字、不超出自己的格子
  for(const [zh,en] of names){const q=led([zh,en,'','','',''],2,1);check(q.has(0,80,0,16,2)>12*Math.min(3,[...zh].length),zh+' 缺字');check(q.has(0,80,16,32,2)>8,zh+' 英文缺字 '+en)}
  check(['route','stop','dest','marquee'].every(k=>shown[k]),'顯示器狀態 '+Object.keys(shown))
 }finally{DS8.t=DS8.p0=T0;for(const s of Object.values(si.userData.screens)){s.t.dispose();s.m.dispose()}si.traverse(p=>{if(p.isInstancedMesh)p.dispose();else p.geometry?.dispose()})}
 older();const split=halves(),sign=pages(),tint=cloth3();check(tint[2]>.05&&tint[1]>.03&&tint[0]>.5,'小人布三色 '+tint);

 // 四種車的車內標示與壁面設備（龍萊恩 2027-01-02 的 10 張近照）
 const TYPE=['EMC','EP','ET','EM','EM','ET','EP','EMC'],seenSign=new Map,nText=new Map;
 const NEED={EMC:['noticeEMC','priority','handle','chain','intercom','icName','breakTag','hammer','ruler','linger','pinch'],
  EP:['noticeEP','priority','handle','intercom','icName','breakTag','hammer','ruler','bell','bellTag','alarm','wcLamp','linger','pinch'],
  ET:['noticeET','chain','intercomOn','icName','alarm','give','wheel','linger','pinch'],
  EM:['noticeEM','handle','intercom','icName','ruler','hv','acTag','lamps','amp','temp','linger','pinch']};
 const signs=(room,n,uses)=>{
  const ty=TYPE[n-1],no=room.userData.set+(n>4?1:0),all=new Map;
  for(const k of [...NEED[ty],...ty==='EP'?['carNo'+n]:[]]){check(uses(room,'sg'+k),k+' '+ty+' '+n);seenSign.set(k,X7.mat('sg'+k))}
  // 別種車的須知牌不可以貼錯車
  for(const t of ['EMC','EP','ET','EM'])if(t!==ty&&seenSign.has('notice'+t))check(!uses(room,'sgnotice'+t),t+' 須知貼到 '+ty);
  for(const k of ['alarm','wheel','hv','bell'])if(seenSign.has(k)&&!NEED[ty].includes(k))check(!uses(room,'sg'+k),k+' 貼錯車 '+n);
  // 步驟牌的「本車車號」跟著這一節
  check(uses(room,'step7')&&X7.mat('step7').text===ty+no,'對講機車號 '+X7.mat('step7').text);
  if(ty==='EM')check(X7.mat('qr7').text==='45EM'+no,'資產貼紙 '+n);if(ty==='EP'||ty==='EMC')check(X7.mat('id7').text===ty+no,'車號牌 '+X7.mat('id7').text);
  // 同一面牆的牌子不可以互相疊住；身高尺兩條紅線在 1.5、1.15 m
  const mats=new Map([...seenSign].map(([k,m])=>[m,k]));mats.set(X7.mat('step7'),'step7');room.updateMatrixWorld(true);
  room.traverse(m=>{
   if(!m.isMesh||!mats.has(m.material))return;const p=m.geometry.attributes.position,k=mats.get(m.material);
   for(let i=0;i<p.count;i+=4){const q=new THREE.Box3;let o=m;const v=[0,1,2,3].map(j=>new THREE.Vector3().fromBufferAttribute(p,i+j));while(o&&o!==room){o.updateMatrix();v.forEach(a=>a.applyMatrix4(o.matrix));o=o.parent}v.forEach(a=>q.expandByPoint(a));if(!all.has(k))all.set(k,[]);all.get(k).push(q)}
  });
  const L=[...all].flatMap(([k,l])=>l.map(q=>[k,q])),gapOf=(a,b,i)=>Math.min(a.max.getComponent(i),b.max.getComponent(i))-Math.max(a.min.getComponent(i),b.min.getComponent(i));
  L.forEach(([k,a],i)=>{for(const [h,b] of L.slice(i+1)){
   const s=a.max.x-a.min.x<.01?0:2;if(s!==(b.max.x-b.min.x<.01?0:2)||gapOf(a,b,s)<-.06)continue;
   const u=gapOf(a,b,s?0:2),v=gapOf(a,b,1);check(u<.006||v<.006,k+' 和 '+h+' 疊住 '+n+' '+[u,v])}});
  for(const q of all.get('ruler')||[]){const y=f=>q.max.y-(q.max.y-q.min.y)*f/970-X7.floor;const Y=[y(216.5),y(921.5)];check(Math.abs(Y[0]-1.5)<.012&&Math.abs(Y[1]-1.15)<.012||Math.abs(Y[0]+X7.floor-1.5)<.012&&Math.abs(Y[1]+X7.floor-1.15)<.012,'身高尺 '+Y)}
  // 側牆的牌要在車窗、車門開口以外
  const a=X7.cars[n-1];for(const k of ['notice'+ty,'chain'])for(const q of all.get(k)||[]){const e=Math.sign(q.min.x);check(Math.abs(Math.abs(q.min.x)-1.326)<.01,k+' 沒貼在側牆 '+n);for(const d of a.doors)check(q.min.z>d+.6||q.max.z<d-.6,k+' 擋到車門 '+n);for(const [z,t] of X7.windows(a,e)){const w=(t===2?.62:1.29)/2-.05;check(q.min.z>z+w||q.max.z<z-w,k+' 擋到車窗 '+n+' '+[z,q.min.z,q.max.z])}}
  nText.set(ty,(all.get('notice'+ty)||[]).length);
  // 通道門：EM 冷氣端把手在右、往左推；其他端往右推
  const u=room.userData;check(u.ends.length===(ty==='EMC'?1:2),'通道門數 '+n);
  for(const l of u.ends){const q=l.userData;check(q.dir===(ty==='EM'&&q.k<0?-1:1),'通道門方向 '+n);q.t=2;X7.passage({shades:[],ends:[l]},.5);check(Math.sign(l.position.x)===-q.k*q.dir&&Math.abs(l.position.x)>.3,'通道門推開 '+n);q.t=q.op=0;l.position.x=0}
 };
 // 須知牌四張都有完整內文：字的筆畫量相近、平面圖各不相同
 const notices=()=>{
  const C=['EMC','EP','ET','EM'].map(t=>{const i=seenSign.get('notice'+t).map.image,x=document.createElement('canvas');x.width=700;x.height=310;const c=x.getContext('2d',{willReadFrequently:true});c.drawImage(i,0,0,700,310);return c});
  const ink=(c,x,y,w,h)=>{const d=c.getImageData(x,y,w,h).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i]<170&&d[i+2]>d[i]+10;return n};
  const say=C.map(c=>[ink(c,20,140,330,155),ink(c,355,140,330,155)]);check(say.every(q=>q[0]>3500&&q[1]>3500),'須知牌內文 '+say);
  const plan=C.map(c=>ink(c,120,50,480,75));check(plan.every(v=>v>1500)&&new Set(C.map(c=>c.getImageData(120,50,480,75).data.join())).size===4,'平面圖 '+plan);
  check([...nText.values()].every(v=>v>0),'須知牌張數');return Object.fromEntries(nText)
 };
 // 駕駛台標字與車下設備照臺鐵操作手冊
 const manual=()=>{
  const t=window.__tx7;check(t?.size>50,'沒有記到駕駛台標字');
  for(const k of ['轉換開關','Changeover S/W','速控','牽引力','頭燈電源選擇','24V','110V','HLp Power S/W','輔助空壓機燈','Aux Comp','主故障燈','局部故障燈','降弓','升弓','VCB切開','中性區間復位','APC S/W',
   '總故障燈','General Fault','電車線電壓','Line Volt','動輪空轉','Wheel Slip','車輪滑走','Wheel Slide','ATP確認','ATP Confirm','雨刷開關','隨身碟插槽','Memory Socket','下頭燈開關','上頭燈減光','上頭燈開關',
   '上一站','下一站','臨時停車','到站播音','執行中斷','預聽喇叭','全車播音','電源指示燈','儀錶燈開關','駕駛室燈開關','尾燈開關','SIV電壓','SIV1','SIV2','遮陽簾開關','泊車燈','Parking','自動門燈','Door Open','停留軔機 Parking Brake','緊軔','Apply','鬆軔','Release','汽笛','Air Horn',
   '紅針-BC1／黑針-BC2','紅針-MR／黑針-BP','RED-MAIN RESERVOIR','BLACK-BRAKE PIPE','電瓶電壓','充電電流','電軔再生','總用電量','Power kW-hr Meter','實際車速','累積公里數','測試鍵','OFF','INCH',...Array.from({length:12},(_,i)=>String(i*10+10)),'T','V'])check(t.has(k),'駕駛台缺標字 '+k);
  for(const k of ['緊急開關','自動閉門','高電壓','廣播電源','Door Inter Lock'])check(!t.has(k),'舊標字還在 '+k);
  const has=(k,e,f,a,b)=>X7.GEAR[k][e].some(g=>g[0]===f&&Math.abs(g[1]-a)<.02&&Math.abs(g[2]-b)<.02);
  for(const k in X7.GEAR)for(const e of 'LR')for(const g of X7.GEAR[k][e])check(Math.max(...g.slice(1,3).map(Math.abs))<9.9&&(g[0]==='T'||g[0]==='F'||g[1]<g[2]),'車下設備 '+k+e+g);
  check(has('EMC','L','B',8.99,9.51)&&has('EM','L','B',-9.49,-8.98)&&has('EM','L','B',8.96,9.42)&&has('ET','L','B',-9.49,-8.98)&&has('ET','L','B',8.99,9.51)&&has('EP','L','B',8.98,9.46)&&has('EP','R','B',-9.4,-9)&&has('EP','R','B',9,9.4),'車端小箱');
  check(has('EP','L','S',-3.63,-3.16)&&has('EP','L','P',-1.4,-.33)&&has('EP','L','P',-.31,.76)&&has('EP','L','B',.82,1.04)&&!X7.GEAR.EP.L.some(g=>g[0]==='Y'),'EP 左側');check(has('ET','L','Y',.39,1.58),'ET 160L 風缸')
 };
 const cab={vw:640,vh:360,hz:144,portrait:false,style:'emu700',light:1,scr:{},s:{notch:0,dir:1,bc:0,mr:8,bp:5,lights:0,kmh:0}};
 let root,cabUse=-1;
 // 捕捉實際 3D 場景，快速推進阻尼動畫，不需重畫相同的背景。
 const draw=ren.render;
 try{
  ren.render=function(s,c){if(s!==scene)root=s};
  W3.cab.frame(cab);
  const groups=[];
  root.traverse(q=>{if(q.isGroup&&q.parent?.isGroup&&q.parent.parent?.isGroup)groups.push(q)});
  // 左側柱電車線電壓錶：25 kV 指右上 45 度，沒電回到左下
  const turn=kv=>{cab.s.kv=kv;for(let i=0;i<60;i++)W3.cab.frame(cab);return groups.map(q=>q.rotation.z)},on=turn(25),off=turn(0);
  check(on.some((v,i)=>Math.abs(v+Math.PI/4)<.02&&Math.abs(off[i]-Math.PI*.75)<.02),'電車線電壓錶不會動');cab.s.kv=25;
  // 標牌貼圖冊要還有空位，滿了後面的標牌會變空白
  let atlas=null;root.traverse(m=>{const q=m.material?.map?.image;if(q?.width===2048&&q.height===2048&&q.getContext)atlas=q});
  if(atlas){const x=document.createElement('canvas');x.width=512;x.height=2048;const c=x.getContext('2d',{willReadFrequently:true});c.drawImage(atlas,0,0,512,2048);const d=c.getImageData(0,0,512,2048).data,bg=[...d.slice(-4)].join();let y=2047;for(;y>=0;y--){let hit=false;for(let i=0;i<512&&!hit;i++)hit=[...d.slice((y*512+i)*4,(y*512+i)*4+4)].join()!==bg;if(hit)break}cabUse=y;check(y<1990,'貼圖冊快滿了 '+y)}
  const angles=n=>{
   __fn.setNotch(n);cab.s.notch=G.notch;
   for(let i=0;i<48;i++)W3.cab.frame(cab);
   return groups.map(q=>[q.rotation.x,q.rotation.z]);
  };
  // OFF、INCH、10、60、90、120 km/h
  const p=[0,5/24,10/24,60/24,90/24,5].map(angles);
  const brakes=[0,-1,-2,-3,-4,-5,-6,-7,-9].map(angles);
  const distinct=(arr,axis)=>groups.some((_,i)=>new Set(arr.map(x=>x[i][axis].toFixed(3))).size===arr.length);
  check(distinct(p,0),'電門未連續動作');
  check(distinct(brakes,1),'司軔閥有重複位置');
  __fn.setNotch(0);
  // 實車速控 OFF／INCH／10～120、常用緊軔 B1～B7＋EB
  const label=n=>{__fn.setNotch(n);return __ev('notchLabel(G.notch)')+'|'+G.scTgt};
  const speeds=[0,5/24,...Array.from({length:12},(_,i)=>(i+1)*10/24)].map(label);
  check(speeds.join()===['OFF|0','INCH|5',...Array.from({length:12},(_,i)=>(i+1)*10+' km/h|'+(i+1)*10)].join(),'速控刻度 '+speeds);
  check(label(9)==='120 km/h|120','速控上限');
  check([-1,-2,-3,-4,-5,-6,-7,-9].map(label).join()==='B1|0,B2|0,B3|0,B4|0,B5|0,B6|0,B7|0,EB|0','軔機段位');
  check(label(-8)==='B7|0','沒有第 8 段');
  __fn.setNotch(-9);__fn.setNotch(-8);check(G.notch===-7,'EB 退一段要到 B7');
  __fn.setNotch(0);__ev('leverBuild();updateLever()');
  const rows=[...document.querySelectorAll('#lever span')].map(x=>x.textContent).join(),steps=[...document.querySelectorAll('#lever>div:not(.p)')].map(x=>x.textContent).join();
  check(rows==='INCH,10,20,30,40,50,60,70,80,90,100,110,120','滑桿刻度 '+rows);
  check(steps==='OFF,B1,B2,B3,B4,B5,B6,B7,EB','滑桿段位 '+steps);
  // 每一列的正中央按下去就是那個刻度
  for(const s of document.querySelectorAll('#lever span')){
   const b=s.getBoundingClientRect();__ev('levPick({clientY:'+(b.top+b.height/2)+'})');
   check(Math.abs(G.scTgt-(s.textContent==='INCH'?5:+s.textContent))<1.2,'按滑桿 '+s.textContent+' 得 '+G.scTgt);
  }
  // 緊急開關：速控／牽引互斥，電門不在 OFF 不能切
  __ev('scToggle()');check(G.scMode,'電門未收不可切換');
  __fn.setNotch(0);__ev('scToggle()');check(!G.scMode&&label(2.5)==='50%|0','牽引位');
  __fn.setNotch(0);__ev('scToggle()');check(G.scMode,'切回速控');
 }finally{ren.render=draw}
 __ev('tcxZoom(true)');
 const tap=id=>{
  __ev('tcxPaint(true)');
  const k=__tcx().B.filter(b=>b.id===id).pop();check(k,'沒有鍵 '+id+'（'+G.tcx.pg+'）');
  check(k.x>=0&&k.y>=0&&k.x+k.w<=640&&k.y+k.h<=480,id+' 超出螢幕');
  check(__ev('tcxPress('+((k.x+k.w/2)/640)+','+((k.y+k.h/2)/480)+')'),id+' 點擊');
  __ev('tcxPaint(true)');
 };
 check(G.tcx.pg==='main','開機頁要是主畫面');
 // 八顆分頁鍵
 for(const id of ['pressure','motor','siv','monitor','ac','bright','more','main','motor']){tap(id);check(G.tcx.pg===id,id+' 分頁')}
 for(const n of [1,4,5,8]){tap('car'+n);check(G.tcx.car===n-1,'馬達電流換車 '+n)}
 tap('car2');check(G.tcx.car===7,'電源車沒有馬達');
 tap('monitor');tap('car6');check(G.tcx.car===5,'監控畫面換車');
 tap('ac');tap('car3');check(G.tcx.car===2&&G.tcx.acv===1,'空調單車');tap('acall');check(!G.tcx.acv,'空調全列');
 // 亮度要真的改變畫面
 const lum=()=>{__ev('TCX.fl=null;tcxPaint(true)');const c=document.querySelector('#tcx canvas'),k=document.createElement('canvas');k.width=160;k.height=120;const q=k.getContext('2d',{willReadFrequently:true});q.drawImage(c,0,0,160,120);const d=q.getImageData(0,0,160,120).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s};
 tap('bright');const seen=[];
 for(let i=1;i<=5;i++){tap('lv'+i);check(G.tcx.br===i,'亮度 '+i);tap('main');seen.push(lum());tap('bright')}
 check(seen.every((v,i)=>!i||v>seen[i-1]*1.05),'亮度沒有變 '+seen);
 tap('dn');check(G.tcx.br===4,'亮度減');tap('night');check(G.tcx.br===2,'夜間');tap('day');check(G.tcx.br===5,'日間');
 // ID
 tap('ID');check(G.tcx.pg==='id','ID 頁');for(const n of '304')tap('n'+n);tap('nE');check(G.tcx.id==='304','ID 設定');
 // 檢修選單：不可以有 EMU800 才有的兩項
 tap('more');const menu=[];{const T=CanvasRenderingContext2D.prototype,f=T.fillText;T.fillText=function(s,...a){menu.push(s);return f.call(this,s,...a)};try{__ev('tcxPaint(true)')}finally{T.fillText=f}}
 const mt=menu.join('');check(mt.includes('[M0001]')&&!mt.includes('隔離')&&!mt.includes('電池'),'檢修選單 '+mt);
 tap('m22');check(G.tcx.pg==='wheel','車輪直徑');
 const type=(w,v)=>{tap(w);for(const n of v)tap('n'+n)};
 type('w1','779');tap('wo');check(G.tcx.wh.v[0]==='860','779 mm 應拒絕');
 type('w1','780');tap('wo');check(G.tcx.wh.v[0]==='780','780 mm 應接受');
 type('w2','861');tap('wo');check(G.tcx.wh.v[1]==='860','861 mm 應拒絕');tap('wx');check(G.tcx.wh.e.join()==='780,860,860,860','取消');
 tap('back');tap('m10');check(G.tcx.pg==='test','靜態功能測試');
 for(let i=1;i<=6;i++){tap('t'+i);G.tcx.t7.at-=5;__ev('tcxPaint(true)');check(Array.isArray(G.tcx.tr[i-1]),'測試結果 '+i)}
 tap('back');
 // 每個選單鍵都要開得出頁、回得來
 for(const b of __tcx().B.filter(b=>/^m\d\d$/.test(b.id)).map(b=>b.id)){tap(b);const q=G.tcx.pg;check(q!=='more',b);if(q==='lcd')for(let i=0;i<5;i++)tap('lc');else if(['sub','wheel','test'].includes(q))tap('back');else if(q==='log')tap('fb');else tap('more');check(G.tcx.pg==='more',b+' 返回')}
 // 故障記錄：12 筆要能翻頁
 for(let i=0;i<12;i++)__ev("tcxLog('over','超速',"+(i%2===0)+")");
 tap('log');check(G.tcx.pg==='log','故障記錄');tap('next');check(G.tcx.sc===1,'下一頁');tap('prev');check(G.tcx.sc===0,'上一頁');tap('fb');check(G.tcx.pg==='more','前項');
 tap('main');
 __ev('tcxZoom(false)');
 const win=__ev('[drWin(true),drWin(false)]');
 const [open,close]=win,offset=__ev('khL()+closeRecDur()');
 const t=G.clock;G.doors=true;G.closeDone=false;G.dOpen=t;
 const a=G.sched.find(s=>s.st.i===G.atIdx);
 let movements=0;
 for(const k of ['S','N']){
  st.k=k;
  const r=train('me','emu700',{});check(r.cars.length===8,'編組長度');
  for(const [i,c] of r.cars.entries()){
   const n=k==='S'?i+1:8-i;
   check(c.userData.t7===n&&c.userData.flip===(i>=4),'車序 '+n);
   const q=__ev('e8In()');q.t=t+i/10;
   view(r,{ext:i+5,in8:q,run:true,v:i*.25});
   check(r.room7.userData.seats===counts[n-1]&&r.room7.parent===c&&!c.shell7.visible,'客室 '+n);
   check(r.room7.getObjectByName('strap')?.isInstancedMesh,'吊環 '+n);
   // 外側門片合批後要保有法線，否則會整片變黑；車側標記與車頂不可遺失
   check(c.d7.every(l=>l.children.every(m=>!m.isMesh||m.geometry.attributes.normal)),'外側門片法線 '+n);
   check(c.getObjectByName('mark7')?.geometry.index.count>0,'車側標記 '+n);
   check(c.lod7.levels.length===2&&c.lod7.levels[1].object.children.length,'遠景版 '+n);
   // 換布後的內裝與門貼、各節車下設備都要真的掛在場景上
   const uses=(root,key)=>{const m=X7.mat(key);let hit=false;root.traverse(q=>{hit||=q.isMesh&&q.material===m&&q.geometry.index.count>0});return hit};
   for(const key of ['cloth7false','cloth7true','sgstripL','sgstripR','sglean','sggap','sgpriority','sghandle'])check(uses(r.room7,key),key+' 車內 '+n);
   for(const key of ['sgoutLo','sgoutRo','sgstripLo','sgstripRo'])check(uses(c.getObjectByName('doors7'),key),key+' 外側門 '+n);
   check(uses(c.lod7.levels[0].object,'gear7'),'車下設備 '+n);
   signs(r.room7,n,uses);
   cloth(r.room7,n);
   check(r.room7.userData.set===(r.no7||705)&&r.dd7.length===8,'客室編組 '+n);
   check(SW8.s.every(v=>Number.isFinite(v.value.x+v.value.y)),'單擺數值');
   if(i===3){
    // 門測試會各自重設模擬時鐘。單獨推進一段連續的加速再測慣性。
    for(let j=1;j<=12;j++){
     q.t+=.05;view(r,{ext:i+5,in8:q,run:true,v:i*.25+.05*j});
    }
    check(SW8.s.some(v=>v.value.length()>.001),'吊環未晃動');
   }
   for(const side of ['I','L']){
    a.st.side=side;
    for(const shut of [false,true]){
     const [start,end]=shut?close:open;
     G.closeDone=shut;G.dOpen=shut?t-10:t;G.dwellEnd=t+offset;
     for(const f of [0,.5,1]){
      G.clock=t+start+(end-start)*f;
      const x=__ev('e8In()'),d=__ev('e8Dr()'),op=shut?1-f:f;
      check(eq(op,x.open),'門聲時序 '+n);
      X7.tick(r,{dr:d,op:x.open},G.clock);
      view(r,{ext:i+5,in8:x,run:false,v:0});
      const sd=(side==='I'?-1:1)*(c.userData.flip?-1:1);
      for(const leaves of [c.d7,r.room7.userData.leaves]){
       check(leaves.length===4,'門扇分組');
       for(const l of leaves){
        const {s,e}=l.userData;
        check(eq(l.position.z,e===sd?s*.6*op:0),'門側或行程 '+n);movements++
       }
      }
     }
    }
   }
  }
 }
 const sheets=notices();manual();
 st.k=initial;
 W3.resetTrip();ren.shadowMap.enabled=false;
 // 沒看過車外就直接進車內，也要是自己那一列的新舊版
 for(const set of [703,701]){W3.resetTrip();const r=train('me','emu700',{});view(r,{ext:5,run:false,in8:{t},self:{l7:{set,to:'嘉義',en:'Chiayi'}}});check(r.room7.userData.set===set&&r.room7.userData.old===(set===703),'直接進車內的編組 '+set)}
 W3.resetTrip();
 let first,end;
 for(let i=0;i<4;i++){
  const r=train('me','emu700',{});view(r,{ext:5,run:false,in8:{cur:'彰化',curE:'Changhua',t}});
  ren.render(scene,cam);
  const watch=new Set([r.map7,r.led7,r.num7,...Object.values(r.room7.userData.screens).map(s=>s.t)]);
  for(const obj of watch)obj.addEventListener('dispose',()=>watch.delete(obj));
  train('me','emu500',{n:4});W3.resetTrip();ren.render(scene,cam);
  check(!watch.size&&!TR_.size&&!r.room7,'換車未釋放');
  end={...ren.info.memory};if(i===0)first=end;
 }
 check(end.geometries<=first.geometries&&end.textures<=first.textures,'WebGL 累積');
 return {movements,win,split,sheets,cabUse,sign,first,end,brakePositions:9,stations:new Set([...names].map(s=>s[0])).size}
}"""

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser,page,errors=launch(pw,640,360)
        try:
            # 駕駛台建立時把畫上去的標字記下來
            page.evaluate("()=>{window.__tx7=new Set;const P=CanvasRenderingContext2D.prototype,f=P.fillText;P.fillText=function(s,...a){window.__tx7.add(String(s));return f.call(this,s,...a)}}")
            page.evaluate(START,['south','f','emu700','彰化','高雄','day','clear'])
            page.wait_for_function('()=>{__step(1,16);return !!__g()}',timeout=30000)
            print(page.evaluate(CHECK))
            assert not errors,errors[:4]
        finally:
            browser.close()
