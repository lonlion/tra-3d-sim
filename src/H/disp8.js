// ===== EMU800 車內顯示器：車門上方 LED、開門側綠燈、天花板液晶 =====
// LED 的內容、顏色、閃法、秒數照使用者 2026-12-29 晚上在車上拍的 4 支影片（高雄往三塊厝、鼓山、美術館）逐格量的：
//  1 停車中：路線頁和本站頁輪播。本站頁的站名滅 0.5 秒、亮 0.5 秒共三次；路線頁停幾秒沒拍到完整一輪，先放 3 秒（未確認）
//  2 開車後：剛離開的站變綠，下一站紅字不閃，中間那個箭頭變紅、在自己那格裡往行車方向捲，一輪 1.4 秒，其中 0.4 秒停住
//  3 接近：同 2，紅字站名開始閃，要開門那側的綠燈也閃（各 0.5 秒）
//  4 停車前一兩秒：版面跳一格，把這一站當本站；停妥接 1
//  5 下一站就是終點：第三格放綠色「(終點站)／(Dest.)」，中間沒有箭頭（2026-12-31 照片，ED826 左營往新左營）
//  6 終點站：上排「本列車終點站：○○」，下排橘字跑馬燈，每秒 64 點，整句跑完才接下一遍（同一天的影片，46 秒）。停靠中顯示（使用者確認）
//  紅框數字是車廂號（使用者已確認），1～8 車各顯示自己的
const DS8={t:0,k:'',p0:0,xk:'',x0:0,x1:null,rt:3,last:null},LWD=240,LHD=32;// 全列車共用同一個時鐘，換車廂看也接得上；暫停時鐘就停
function disp8Tick(o,q){const n=q.tn==null?performance.now()/1000:q.tn,d=DS8.last==null?0:n-DS8.last;DS8.last=n;if(o.run&&d>0)DS8.t+=Math.min(.25,d);const L=q.led||{},k=L.ph+'|'+L.id;if(k!==DS8.k){DS8.k=k;DS8.p0=DS8.t}if(!end8(L))DS8.e0=null;else if(DS8.e0==null)DS8.e0=DS8.t;if(!L.xs)DS8.xk='';else{if(DS8.xk!==L.id){DS8.xk=L.id;DS8.x0=DS8.t;DS8.x1=null}if(L.xs==2&&DS8.x1==null)DS8.x1=DS8.t}}
const end8=L=>L.ph==1&&L.ce,TAG8=['(終點站)','(Dest.)',1,1];
const EN8S={美術館:'K.M.F.A',科工館:'N.S.T.M',長榮大學:'C.J.C.U',林榮新光:'L.R.S.K'},en8L=s=>EN8S[s]||null;// 車內顯示器用縮寫，最後沒有點：美術館看影片，科工館看照片 n04、n06（高雄 → 民族 →→ 科工館），長榮大學、林榮新光是使用者說的
const txt8=(A,s,x,y,k,w,col)=>{for(const ch of s){if(k=='m'&&(ch=='('||ch==')')){x=txt8(A,ch,x,y,'v',8,col);continue}const g=gl8(k,ch,w,16)||k=='m'&&gl8('q',ch,w,16);if(g)for(let j=0;j<16;j++)for(let i=0;i<w;i++)if(g[j*w+i]||k=='m'&&i&&g[j*w+i-1]/* 中文直畫 2 點 */){const X=x+i,Y=y+j;if(X>=0&&X<LWD&&Y>=0&&Y<LHD)A[Y*LWD+X]=col}x+=w}return x};
const ARW8=['....##.....','...##......','..##.......','.##........','###########','###########','.##........','..##.......','...##......','....##.....'];
const arw8=(A,x,y,n,dir,col,off=0,cw=16)=>{for(let c=0;c<n;c++)ARW8.forEach((r,j)=>{for(let i=0;i<11;i++)if(r[dir>0?10-i:i]=='#'){let u=(cw-11>>1)+i+dir*off*cw/16;u=((Math.round(u)%cw)+cw)%cw;const X=x+c*cw+u;if(X>=0&&X<LWD)A[(y+j)*LWD+X]=col}})};
// 路線頁：L＝[[中文,英文,顏色]…]（照行車順序），ac＝箭頭顏色，dir＝這一面看過去車往左（−1）或往右（1），hide＝閃滅的那一站
function route8(A,L,ac,dir,off,hide){const S=L.map(v=>8),tg=()=>L.length>2&&L[2][3],zw=v=>v[3]?64:v[0].length*16,W=()=>L.map((v,i)=>Math.max(zw(v),v[1].length*S[i])),sum=()=>W().reduce((a,b)=>a+b,0)+(L.length>1?cw:0)+(L.length>2&&!tg()?cw*2:0);let cw=16;
 // 放不下就把英文最長的那站改小字（影片裡 Sankuaicuo 就是這樣），還是放不下就不放第三站
 while(sum()>LWD){let b=-1;S.forEach((s,i)=>{if(s==8&&!L[i][3]&&(b<0||L[i][1].length>L[b][1].length))b=i});if(b<0){if(cw>13){cw=13;continue}/* 箭頭格收窄（林榮新光差 6 點） */if(L.length>2){L=L.slice(0,2);S.length=2;continue}break}S[b]=6}
 // 兩站都用小字還放不下：不自己編縮寫，先不放那站的英文
 while(sum()>LWD){let b=0;L.forEach((v,i)=>{if(v[1].length>L[b][1].length)b=i});if(!L[b][1])break;L=L.map((v,i)=>i==b?[v[0],'',v[2]]:v)}
 const w=W(),I=[];L.forEach((v,i)=>{I.push({w:w[i],n:i});if(i<L.length-1&&!L[i+1][3])I.push({w:(i+1)*cw,a:i+1})});if(dir<0)I.reverse();const gap=tg()?Math.min(1,(LWD-sum())/3):I.length>1?Math.max(0,(LWD-sum())/(I.length-1)):0;let x=tg()?(LWD-sum()-3*gap)/2:I.length>1?0:(LWD-sum())/2;
 for(const t of I){const X=Math.round(x);if(t.a)for(const y of[3,19])arw8(A,X,y,t.a,dir,ac[t.a-1],t.a==1?off:0,cw);else if(t.n!==hide){const v=L[t.n],s=S[t.n];txt8(A,v[0],X+((t.w-zw(v))>>1),0,'m',16,v[2]);txt8(A,v[1],X+((t.w-v[1].length*s)>>1),16,s==8?'v':'s',s,v[2])}x+=t.w+gap}}
function stop8(A,zh,en,n,on){txt8(A,'本站：',32,0,'m',16,1);txt8(A,'This Stop:',0,16,'v',8,1);if(on){txt8(A,(zh.length<6?zh+'車站':zh).slice(0,7),82,0,'m',16,2);const e=en.length+8<=20?en+' Station':en.length<=20?en:'';txt8(A,e,82,16,'s',6,2)}box8(A,n)}
function box8(A,n){for(let j=0;j<30;j++)for(let i=0;i<30;i++){const e=Math.min(i,j,29-i,29-j),c=Math.min(i,29-i)+Math.min(j,29-j);if(e<3&&c>3&&!(e==2&&c>12&&0))A[(j+1)*LWD+209+i]=2}const g=gl8('h',String(n),12,24);if(g)for(let j=0;j<24;j++)for(let i=0;i<12;i++)if(g[j*12+i])A[(j+4)*LWD+218+i]=2}
const LDP=4,LBK=()=>T8M.ldb??=(()=>{const c=document.createElement('canvas');c.width=256*LDP;c.height=34*LDP;const x=c.getContext('2d');x.fillStyle='#17191b';x.beginPath();x.roundRect(0,0,c.width,c.height,10);x.fill();x.fillStyle='#2f2c28';x.fillRect(14*LDP,LDP,LWD*LDP,LHD*LDP);x.fillStyle='#4a463f';for(let j=0;j<LHD;j++)for(let i=0;i<LWD;i++){x.beginPath();x.arc((14.5+i)*LDP,(1.5+j)*LDP,LDP*.3,0,7);x.fill()}
 x.fillStyle='#d8dadb';x.textAlign='center';x.textBaseline='middle';x.font='600 15px '+LCF8;['故障','電源','滅屏'].forEach((s,i)=>x.fillText(s,27,[14,52,122][i]));for(const[y,f]of[[33,'#4a1a1c'],[71,'#7dff2a'],[90,'#0d0e0f'],[104,'#3a3c3e']]){x.fillStyle=f;x.beginPath();x.arc(27,y,5,0,7);x.fill()}return c})();
const DOT8=()=>T8M.dot??=['#8dff2e','#ff3f52','#ff9a24'].map(f=>{const c=document.createElement('canvas');c.width=c.height=LDP;const x=c.getContext('2d');x.fillStyle=f;x.beginPath();x.arc(LDP/2,LDP/2,LDP*.52,0,7);x.fill();return c});
function drawHd8(u,q){const L=q.led;if(!L||!L.c)return;const t=DS8.t-DS8.p0,ph=L.ph,two=!!L.n1,en=(z,e)=>en8L(z)||e||'';let page='R',on=1,off=0,hide=-1;
 if(ph==1){const T=DS8.rt+3,r=two?t%T:DS8.rt+t%3;if(r>=DS8.rt){page='S';on=(r-DS8.rt)%1>=.5?1:0}}
 else if(ph<4){const r=DS8.t%1.4;off=r<.4?0:Math.min(15,Math.floor((r-.4)*16));if(ph==3&&DS8.t%1>=.5)hide=1}
 // 轉乘站：開車後廣播一開始念就跑，念完而且第一遍跑完就回路線頁；廣播還沒念完就接著跑第二遍（影片也是頭尾相接）
 if(ph==2&&L.xs){const X=xf8(L.n1,en(L.n1,L.n1E));if(X){const S=stp8(...xfTx(X,'：')),s=Math.floor((DS8.t-DS8.x0)*32)*2,s1=DS8.x1==null?1e9:(DS8.x1-DS8.x0)*64;if(s<LWD+S.w||s1>1e8){for(const e of[-1,1]){const h=u.HD[e],k='X'+S.k+s;if(h.k===k)continue;h.k=k;const c=h.c.getContext('2d');c.clearRect(0,0,h.c.width,h.c.height);c.drawImage(LBK(),0,0);c.save();c.beginPath();c.rect(14*LDP,0,LWD*LDP,h.c.height);c.clip();let x=LWD-s;for(let i=0;i<8;i++){const[v,w]=S.s[i&1];if(i>1&&(i>>1)*S.w>s1)break;if(x<LWD&&x+w>0)c.drawImage(v,(14+x)*LDP,9*LDP);x+=w}c.restore();h.t.needsUpdate=true}return}}}
 if(end8(L)&&DS8.e0!=null){const z=L.c,E=en(z,L.cE),S=stp8(...endTx(z,E),2),s=Math.floor((DS8.t-DS8.e0)*32)*2%(LWB+S.w);
  for(const e of[-1,1]){const h=u.HD[e],k=['E',S.k,s,q.n].join();if(h.k===k)continue;h.k=k;const c=h.c.getContext('2d'),D=DOT8(),A=new Uint8Array(LWD*LHD);txt8(A,'本列車終點站：',0,0,'m',16,1);txt8(A,z.slice(0,6),112,0,'m',16,2);box8(A,q.n);
   c.clearRect(0,0,h.c.width,h.c.height);c.drawImage(LBK(),0,0);c.save();c.beginPath();c.rect(14*LDP,0,LWB*LDP,h.c.height);c.clip();let x=LWB-s;for(const[v,w]of S.s){if(x<LWB&&x+w>0)c.drawImage(v,(14+x)*LDP,17*LDP);x+=w}c.restore();
   for(let j=0;j<LHD;j++)for(let i=0;i<LWD;i++){const a=A[j*LWD+i];if(a)c.drawImage(D[a-1],(14+i)*LDP,(1+j)*LDP)}h.t.needsUpdate=true}return}
 for(const e of[-1,1]){const dir=e*(q.fl||1)>0?1:-1,h=u.HD[e],k=[page,ph,L.id,on,off,hide,q.n,dir].join();if(h.k===k)continue;h.k=k;const A=new Uint8Array(LWD*LHD);
  if(page=='S')stop8(A,L.c,en(L.c,L.cE),q.n,on);
  else{const mv=ph==2||ph==3,N=[[L.c,en(L.c,L.cE),mv?1:2]];if(L.n1)N.push([L.n1,en(L.n1,L.n1E),mv?2:1]);if(L.n2)N.push([L.n2,en(L.n2,L.n2E),1]);else if(L.n1&&L.ne)N.push(TAG8);route8(A,N,[mv?2:1,1],dir,mv?off:0,hide)}
  const c=h.c.getContext('2d'),D=DOT8();c.clearRect(0,0,h.c.width,h.c.height);c.drawImage(LBK(),0,0);for(let j=0;j<LHD;j++)for(let i=0;i<LWD;i++){const a=A[j*LWD+i];if(a)c.drawImage(D[a-1],(14+i)*LDP,(1+j)*LDP)}h.t.needsUpdate=true}}
// 轉乘跑馬燈。句子照實拍：900 板橋、高雄，800 板橋（單行，先中後英，每秒 64 點，頭尾相接）。實拍過的站：板橋、高雄、新烏日；其他站是同一句換站名和「高鐵／捷運／輕軌」（使用者說的）
const HSR8=['高鐵','Taiwan High Speed Rail'],MRT8=['捷運','MRT'],LRT8=['輕軌','Light Rail'],XF8={南港:[HSR8,['捷運板南線','Bannan Line MRT']],松山:[['捷運松山新店線','Songshan-Xindian Line MRT']],台北:[HSR8,['捷運淡水信義線','Tamsui-Xinyi Line MRT'],['板南線','Bannan Line MRT'],['機場線','Taoyuan Airport MRT']],板橋:[HSR8,['捷運板南線','Bannan Line MRT'],['環狀線','Circular Line MRT']],六家:[HSR8],豐富:[HSR8],松竹:[MRT8],大慶:[MRT8],新烏日:[HSR8],沙崙:[HSR8],岡山:[MRT8],橋頭:[MRT8],新左營:[HSR8,MRT8],美術館:[LRT8],高雄:[MRT8]},
 xf8=(z,e)=>{const n=(z||'').replace('臺','台'),t=XF8[n];if(!t||!e)return null;const E=t.map(v=>v[1]),l=E.pop();return{n,e,a:t.map(v=>v[0]).join('、'),b:(E.length?E.join(', ')+' or ':'')+l}},
 xfTx=(X,c='')=>['下一站'+c+X.n+'，搭乘'+X.a+'的旅客，請在'+X.n+'站換車。','Next stop: '+X.e+'. Passengers for '+X.b+', please transfer at '+X.e+' Station.'],// 廣播和門上的字共用
 // 一段字先畫成一長條，跑的時候只搬圖。只留最近一條
 stp8=(z,e,cl=1)=>{const k=z+e+cl,S=stp8.c||(stp8.c={});if(S.k===k)return S;S.k=k;const D=DOT8()[cl];S.s=[[z,'m',16],[e,'v',8]].map(([t,f,w])=>{const c=document.createElement('canvas'),W=t.length*w;c.width=W*LDP;c.height=16*LDP;const x=c.getContext('2d');[...t].forEach((ch,n)=>{const g=gl8(f,ch,w,16)||f=='m'&&gl8('q',ch,w,16);if(g)for(let j=0;j<16;j++)for(let i=0;i<w;i++)if(g[j*w+i]||f=='m'&&i&&g[j*w+i-1])x.drawImage(D,(n*w+i)*LDP,j*LDP)});return[c,W]});S.w=S.s[0][1]+S.s[1][1];return S};
// 終點站跑馬燈，逐字照影片（Xinzuoying 和 Thank you 後面實車就是兩格空白）。英文站名沒有就只跑中文
const LWB=209,endTx=(z,e)=>['各位旅客：本列車的終點'+z+'站到了，請您收拾好隨身攜帶的行李，準備下車，謝謝您的惠顧，敬祝您健康愉快，萬事如意，再見。',e?' We are arriving at the terminal '+e+'  Station. Please make sure you have all your personal belongings with you. Thank you  for travelling with TRA train and wish you have a nice day.':''];
window.R3XF={xf8,xfTx};// 廣播在 3D 程式外面，從這裡拿同一份
const lampOn8=(q,e,sd)=>!!(q.led&&q.led.lamp)&&e==sd&&DS8.t%1<.5;
// 天花板液晶（889、第 8 車照片）：左上黃綠框車廂號，下面是設施圖示（1、8 車）或直排「他車有廁所」（其他車），左下時間，下面一行捲動字。
// 中間使用者說都在播臺鐵的廣告；這裡換成自己畫的 6 段輪播，每段 8 秒、換段時淡入 0.6 秒，全列車同一秒播同一段。捲動字的站名寫法是推的（照片只拍到「…during phone calls either」）
const VD8=8,vid8=i=>T8M['vid'+i]??=(()=>{const c=document.createElement('canvas');c.width=424;c.height=230;const x=c.getContext('2d'),R=(a,b,w,h,f,r=0)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()},T=(s,a,b,z,f,wt=700)=>{x.fillStyle=f;x.font=wt+' '+z+'px '+LCF8;x.textAlign='center';x.textBaseline='middle';x.fillText(s,a,b,410)},poly=(P,f)=>{x.fillStyle=f;x.beginPath();P.forEach((p,j)=>j?x.lineTo(...p):x.moveTo(...p));x.fill()},sky=(a,b,h=230)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,424,230)};
 if(i==0)scn8(x,0,0,424,230);
 if(i==1){sky('#3f8fd0','#d9f0f5',120);R(0,112,424,118,'#1f7fa6');for(let j=0;j<26;j++)R((j*97)%430,118+j*2.3,30+j%5*12,2,'rgba(255,255,255,.35)',1);poly([[424,60],[360,78],[300,104],[262,114],[424,128]],'#3d6b4a');poly([[0,190],[120,168],[260,176],[424,150],[424,230],[0,230]],'#e3cf9a');poly([[0,190],[120,168],[260,176],[424,150],[424,156],[260,183],[120,175],[0,198]],'#f4f8f8');R(0,196,424,9,'#8b857c')}
 if(i==2){sky('#0d1838','#3c3f6e');for(let j=0;j<60;j++)R((j*131)%424,(j*53)%110,1.6,1.6,'rgba(255,255,255,.8)',1);x.fillStyle='#f3ecc8';x.beginPath();x.arc(346,46,17,0,7);x.fill();for(let j=0;j<17;j++){const h=34+(j*37)%62;R(j*26-4,178-h,23,h+2,j%2?'#1a2142':'#232b52');for(let a=0;a<3;a++)for(let b=0;b<h/13-1;b++)if((a*7+b*5+j*3)%4)R(j*26+a*7,184-h+b*12,4,6,'#f5d37a')}R(0,178,424,9,'#4a4d63');R(0,187,424,43,'#171b30')}
 if(i==3){sky('#e9f4ee','#cfe6da');T('先下後上　依序排隊',212,44,34,'#1f5d48');for(const[a,f,s]of[[96,'#2f79b5',-1],[128,'#2f79b5',-1],[296,'#d8842c',1],[328,'#d8842c',1]]){x.fillStyle=f;x.beginPath();x.arc(a,104,9,0,7);x.fill();R(a-9,116,18,36,f,6);R(a-8,150,6,30,f);R(a+2,150,6,30,f)}R(186,88,52,96,'#8f9896',4);R(190,92,21,92,'#cfd8d6');R(213,92,21,92,'#cfd8d6');T('Let passengers off first',212,207,20,'#3f7a64',600)}
 if(i==4){sky('#eaf1f8','#cfdff0');priS8(x,122,16,180,132);T('把座位留給需要的人',212,176,31,'#1d4f86');T('Offer your seat to those in need',212,208,18,'#4a739c',600)}
 if(i==5){sky('#fff6dc','#f8e3a6');R(0,150,190,80,'#9a968c');R(0,146,190,8,'#e9c22e');R(222,140,202,60,'#c3c8ca',4);R(222,178,202,7,'#2f56a8');R(250,96,60,46,'#e4e8ea',4);T('!',206,176,44,'#c0342c',800);T('小心月台間隙',212,40,36,'#7a4b12');T('Mind the platform gap',212,74,19,'#9a6a2a',600)}
 return c})();
const trn8=(c,x,y,k=1,nt=0)=>{for(let i=0;i<4;i++){const a=x+i*80*k;c.fillStyle=nt?'#aab0c0':'#d6d9d6';c.beginPath();c.roundRect(a,y,78*k,28*k,i==3?[2,12,2,2]:2);c.fill();c.fillStyle='#2f56a8';c.fillRect(a,y+20*k,78*k,4*k);c.fillStyle='#e9c22e';c.fillRect(a,y+17*k,78*k,3*k);c.fillStyle=nt?'#ffe9a8':'#26343c';for(let j=0;j<4;j++)c.fillRect(a+(8+j*17)*k,y+5*k,11*k,9*k)}};
// 液晶中間播的短片：src/H/lcd/ 底下的 mp4，照檔名順序輪流；要換影片只要換檔案再重組（說明在同一個資料夾）。
// 影片有幾段、各幾秒在 window.R3LCD（組版時寫入），內容在 t/lcd1.js、t/lcd2.js…，第一次進車內才載。放哪一段、放到第幾秒只看 DS8.t，換車廂看也同步。還沒載好或瀏覽器放不了，就用上面自己畫的 6 段。
const LV8={v:[],n:0,cur:null},lcL8=()=>window.R3LCD||[];
// 車內廣告和 3000 的清潔通報貼紙：一張大圖 t/ad.js，第一次進車內才載；載不到就維持空框。
// A、B、C、D＝橫式，a、b＝直式，s＝貼紙。put：畫布上的框，載好之後補畫上去
const R3AD=(()=>{const P={A:[0,0,768,480],B:[772,0,662,481],a:[0,484,480,699],b:[484,484,480,699],s:[968,484,448,620],C:[0,1188,720,480],D:[720,1188,720,480],c:[0,1672,480,696],d:[484,1672,480,696]},W=1440,H=2368;let m=null,im=null,L=[];
 const pick=(k,w,h)=>{const q=w/h,t=typeof k=='string'?k:(q>1.12?'ABCD'[k%4]:'abcd'[k%4]);let[x,y,a,b]=P[t];if(t!='s'&&a/b<q/1.15)b=a/q;return[x+1,y+1,a-2,b-2]};
 const draw=e=>{const[c,x,y,w,h,k]=e;c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingQuality='high';c.drawImage(im,...pick(k,w,h),x,y,w,h);c.restore()};
 const load=()=>{if(m)return m;m=new THREE.MeshBasicMaterial({visible:false,color:0xf2f2f2});const s=document.createElement('script');s.src='t/ad.js';document.head.appendChild(s);return m};
 window.R3ADV=b=>{const i=new Image;i.onload=()=>{im=i;const t=new THREE.Texture(i);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;m.map=t;m.visible=true;m.needsUpdate=true;
   for(const e of L)draw(e);const C=new Set(L.map(e=>e[0].canvas));L=[];for(const k in T8M){const v=T8M[k],x=v&&(v.isTexture?v:v.map);if(x&&C.has(x.image))x.needsUpdate=true}};i.src='data:image/jpeg;base64,'+b};
 return{n:0,m:load,get ready(){return!!im},uv(k,w,h){const[x,y,a,b]=pick(k,w,h);return[x/W,1-(y+b)/H,(x+a)/W,1-y/H]},put(...e){load();if(im)draw(e);else L.push(e)}}})();
window.R3AD=R3AD;
window.R3LCDV=(i,b)=>{const s=atob(b),a=new Uint8Array(s.length);for(let j=0;j<a.length;j++)a[j]=s.charCodeAt(j);const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.loop=false;v.onerror=()=>v.bad=1;v.src=URL.createObjectURL(new Blob([a],{type:'video/mp4'}));LV8.v[i]=v;v.load()};
function lcLoad8(){const L=lcL8();if(LV8.n>=L.length||LV8.n&&!LV8.v[LV8.n-1])return;const s=document.createElement('script');s.src='t/lcd'+(++LV8.n)+'.js';s.onerror=()=>LV8.v[+s.src.match(/(\d+)\.js/)[1]-1]={bad:1};document.head.appendChild(s)}
const lcStop8=()=>{const v=LV8.cur;if(v){LV8.cur=null;v.pause()}};
// 回傳現在該播的那一格；沒有就回傳 null
function lcVid8(run){const L=lcL8(),S=L.reduce((a,b)=>a+b,0);if(!S)return null;lcLoad8();let p=DS8.t%S,i=0;while(p>=L[i]){p-=L[i];i++}const v=LV8.v[i];if(!v||v.bad||v.readyState<2){if(LV8.cur&&LV8.cur!==v)lcStop8();return null}
 if(LV8.cur!==v){lcStop8();LV8.cur=v}if(Math.abs(v.currentTime-p)>.6&&!v.seeking)v.currentTime=Math.min(p,L[i]-.05);if(run&&v.paused&&!v.ended){const q=v.play();q&&q.catch(()=>{})}else if(!run&&!v.paused)v.pause();return{v,p,d:L[i]}}
const lcSeg8=()=>Math.floor(DS8.t/VD8)%6;
