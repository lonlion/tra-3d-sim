// ============= 號誌、開車燈、轉轍器、電箱、樓梯 =============
const PTS=window.R3PTS||{sw:[],st:[]};
const FCE=(n,oval)=>pane('sf'+n+(oval?'o':''),oval?128:96,n==4?320:oval?288:256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#1d2329';if(oval){c.beginPath();c.roundRect(2,2,w-4,h-4,w/2-2);c.fill();c.fillStyle='#12161a';c.fillRect(w*.22,h*.09,w*.56,h*.82)}else{c.fillRect(0,0,w,h);c.strokeStyle='#2d343a';c.lineWidth=5;c.strokeRect(2,2,w-4,h-4)}const g=(h*(oval?.8:.92))/n,y0=h*(oval?.1:.04)+g/2,r=Math.min(w*(oval?.25:.38),g*.44);for(let i=0;i<n;i++){const y=y0+g*i;c.fillStyle='#07090b';c.beginPath();c.arc(w/2,y,r*1.12,0,7);c.fill();c.fillStyle='#39403f';c.beginPath();c.arc(w/2,y+r*.06,r*.86,0,7);c.fill();c.fillStyle='rgba(180,190,185,.16)';for(let a=0;a<3;a++){c.beginPath();c.arc(w/2,y+r*.06,r*(.25+.24*a),0,7);c.strokeStyle='rgba(190,200,195,.2)';c.lineWidth=2;c.stroke()}c.fillStyle='#07090b';c.beginPath();c.arc(w/2,y-r*.1,r*1.12,Math.PI*1.02,Math.PI*1.98);c.fill()}});
const PREF=()=>pane('pref',224,240,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#23282d';c.beginPath();c.moveTo(w*.28,4);c.lineTo(w*.72,4);c.lineTo(w-4,h*.28);c.lineTo(w-4,h*.72);c.lineTo(w*.72,h-4);c.lineTo(w*.28,h-4);c.lineTo(4,h*.72);c.lineTo(4,h*.28);c.fill();for(const[x,y]of[[.5,.5],[.2,.5],[.8,.5],[.5,.18],[.5,.82],[.77,.24],[.23,.76]]){c.fillStyle='#0a0c0e';c.beginPath();c.arc(w*x,h*y,w*.11,0,7);c.fill();c.fillStyle='#4a5051';c.beginPath();c.arc(w*x,h*(y+.01),w*.075,0,7);c.fill()}});
const glow=(x,y,z,col,sc)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:col,depthWrite:false,transparent:true,fog:false,blending:THREE.AdditiveBlending}));m.position.set(x,y,z);m.scale.setScalar(sc);add(m);return m};
// 影片實測：南下 岡山—新左營 [站,種類,里程 s,橫距 o,型式]
const OBS=[...window.R3DATA.observed.signals,['保安','dep',151745,-2.7,'dw'],['中洲','dep',155552,-2.5,'dw'],['路竹','dep',161382,-2.5,'dw'],['岡山','dep',169292,-3.1,'dw'],['橋頭','dep',172848,-1.7,'dw'],['楠梓','dep',177150,-2.6,'mid'],['新左營','dep',182120,-2.4,'mid'],['山里','home',357330,-3.3,'hi4'],['鹿野','home',363650,-3.2,'hi4'],['瑞源','home',369062,-3.2,'hi4'],['關山','home',379205,-3.2,'hi4'],['海端','home',385700,2.95,'hi4'],['池上','home',391430,-3.2,'hi4'],['富里','dep',398800,-2.9,'hi4'],['東里','home',410365,-3.2,'hi4'],['東里','dep',410945,-2,'dw'],['玉里','home',416826,-3.2,'hi4'],['玉里','dep',417655,-2.9,'hi4'],['瑞穗','home',436918,-3.2,'hi4'],['光復','dep',457659,-1.95,'dw'],['萬榮','dep',463332,-2.6,'mid'],['鳳林','dep',468265,-2.6,'mid'],['南平','dep',472440,-2.8,'mid'],['壽豐','home',482806,-2.8,'hi4'],['壽豐','dep',483568,-2.5,'mid'],['志學','dep',488393,-2.9,'mid'],['吉安','dep',497135,-2.6,'dw'],['花蓮','home',499632,-2.8,'mid'],['花蓮','dep',500694,-3.1,'dw'],['北埔','home',504650,-3,'mid'],['景美','dep',511760,-2.6,'dw'],['和仁','home',531372,2.9,'hi4'],['冬山','home',584843,-3.4,'mid'],['羅東','home',589470,-3,'mid'],['羅東','dep',590413,-3,'mid'],['中里','home',591770,-2.4,'dw'],['宜蘭','home',598478,-2.4,'dw'],['宜蘭','dep',599303,-3,'mid'],['四城','home',602372,-3,'mid'],['四城','dep',602813,-3,'mid'],['礁溪','home',606905,-3.4,'mid'],['礁溪','dep',607674,-3,'mid'],['頭城','dep',613858,-2.2,'dw']],OBLK=175250;
// 預告機：[里程 s,橫距 o,高,對象種類]
const PRE=[[175147,-3.4,4]];
function own(){const e=[];for(const i of H.items)if(i.t=='sig'){let T=H.p2t(i.pos),ty=i.k=='home'?'hi4':'mid',o=i.so??null;const n=H.name?H.name(i.st):null;if(i.k=='dep'){const q=H.plat(i.st);if(q)T=Math.max(T,q[1]+9)}if(st.k=='S'){const b=OBS.find(b=>b[0]==n&&b[1]==i.k);if(b){T=b[2];o=b[3];ty=b[4]}}e.push({s:T,t:{home:'進站',dep:'出發',blk:'閉塞'}[i.k],kind:i.k,gs:i.st,own:1,ty:i.medium?'dw':ty,o,n,medium:i.medium,pre:[]})}
 if(st.k=='S'){let m=1e9,b=null;for(const q of e)if(q.kind=='blk'&&Math.abs(q.s-OBLK)<m){m=Math.abs(q.s-OBLK);b=q}if(b&&m<900)b.s=OBLK}
 e.sort((a,b)=>a.s-b.s);mkSig();for(const k of['S','N'])for(const q of SIG[k]){q.kind={進站:'home',出發:'dep',閉塞:'blk'}[q.t];q.ty=q.kind=='home'?'hi4':'mid'}SIG[st.k]=e;
 // 多良前後對向的閉塞號誌也放在影片看到的位置
 {const k=st.k=='S'?'N':'S';SIG[k]=SIG[k].filter(q=>{const S=S_of(k,q.s);return q.kind!='blk'||S<310300||S>314400});for(const[S,o]of k=='S'?[[311512.8,5],[313075,null],[313869,null]]:[[313955,null],[310935,-5]])if(S<PA.S.L-50)SIG[k].push({s:T_of(k,S),t:'閉塞',kind:'blk',ty:'mid',o});SIG[k].sort((a,b)=>a.s-b.s)}
 // 臺東線：順行號誌（逆行影片從背面看到的位置）；沒有看到的閉塞不放
 {const NQ=[['瑞源','dep',369134,-2.9],['關山','dep',379433,-2.9],['池上','home',392276,2.9]],k=st.k=='S'?'N':'S';SIG[k]=SIG[k].filter(q=>q.kind!='blk'||S_of(k,q.s)<349800);SIG[k]=SIG[k].filter(q=>!LI.st[q.st]||!/^(瑞和|大富|林榮新光|豐田|平和)$/.test(LI.st[q.st].n));if(k=='N')for(const[S,o]of[[422349,-2.9],[375940,-2.9],[382647,2.9],[383240,-2.9],[384720,-2.9],[491840,2.9]])SIG.N.push({s:T_of('N',S),t:'閉塞',kind:'blk',ty:'mid',o});else for(const[S,o]of[[353942,-2.6],[403215,2.9],[413525,2.9],[415752,2.9],[422349,-2.9],[455842,-2.9],[460600,-2.35],[473904,-2.35],[480930,-2.8],[484420,-2.8],...window.R3DATA.observed.blocks])SIG.S.push({s:S,t:'閉塞',kind:'blk',ty:'mid',o});if(k=='N')SIG.N.push({s:T_of('N',400010),t:'閉塞',kind:'blk',ty:'mid',o:2.9});
  for(const q of SIG.N){const n=q.own?q.n:LI.st[q.st]&&LI.st[q.st].n,b=NQ.find(b=>b[0]==n&&b[1]==q.kind);if(b){q.s=T_of('N',b[2]);q.o=b[3]}}SIG.N.sort((a,b)=>a.s-b.s);if(k=='S')for(const q of SIG.S){const n=LI.st[q.st]&&LI.st[q.st].n,b=OBS.find(b=>b[0]==n&&b[1]==q.kind&&b[2]>350000);if(b){q.s=b[2];q.o=b[3];if(window.R3DATA.observed.signals.includes(b))q.ty=b[4]}}SIG.S.sort((a,b)=>a.s-b.s)}
 if(brOn)brSig();
 if(westKey){
   // 保留共用站區既有的對向機位。分歧後不得投影到宜蘭線或南段的舊座標。
   const other=st.k==='S'?'N':'S';
   SIG[other]=SIG[other].filter(q=>{const s=S_of(other,q.s);return westKey!=='L'&&s>=672000&&s<710400});
 }
 SIDX.clear()}
// 號誌表跨越圖磚，燈具只屬於建立它的那一塊。Sprite 的 parent 會連回整個場景群組。
function clearSignalMeshes(s){
  s.lamp=s.lamp2=s.go=s.rv=s.dwl=null;
  s.pre=[];
}
function signals(t){const seenP=new Set;for(const k of['S','N'])for(const s of SIG[k]){const S=S_of(k,s.s);if(S<t.s[0]||S>=t.s[1])continue;clearSignalMeshes(s);if(s.kind!='blk'&&S>259800&&S<261600)continue;const q=swp(gat(k,s.s),k,s.s),H_=q.h,ug=t.west?westBore(S):H_<-5,b=Math.abs(H_)>.3?H_-.3:GY-.05,y=Math.atan2(-q.dx,-q.dz);
  let o=s.o??(SW(S)>.8?2.9:ug?-2.35:-2.72);const X=o=>q.gx-t.o[0]+q.nx*o,Z=o=>q.gz-t.o[1]+q.nz*o,named=k==='S'&&!brOn&&observedLine.blockPairs.find(r=>r[0]===Math.round(S)),ty=s.own&&s.n==='板橋'&&s.kind!=='blk'?'medium4':ug?'mid':named?.[1]||s.ty;if(t.s[1]>226000&&altNear(X(o),Z(o),t)<1.75)continue;
  // 永樂順行出發號誌在站線匯入處。只改模型支柱橫距，不動該號誌的停點、燈色與控制股。
  if(!brOn&&k==='N'&&Math.abs(S-574810.83)<1.4)o=-4.94;
  o=sideClear.place(t,q,o,.47);
  const north=k==='S'&&!t.west&&!brOn&&S>580134,OB_=window.R3DATA.observed,measured=k==='S'&&!brOn&&S>=500600&&S<580134||north,up_=north?(OB_.raise.find(r=>r[0]===Math.round(S))?.[1]||0):0;
  const pair=measured&&window.R3DATA.observed.companions.find(r=>r[0]===Math.round(S));
  const shared=pair&&pair[4]==='共柱';
  const mk=(o,ty)=>{o=sideClear.place(t,q,o,.47);const x=X(o),z=Z(o),n=ty=='hi4'||ty=='dw4'||ty==='medium4'?4:3,dk=[.075,.08,.085],P=[];if(ty==='dw'||ty==='dw4'){
    // 矮柱底座要露出道床。和仁、南澳四燈出發號誌另有一格。
    const post_=named||north&&s.kind==='blk',b=post_?.46:measured?-.18:Math.abs(H_)>.3?H_-.3:GY-.05,extra=n===4?.3:0;
    if(post_)cylz('col',x,z,GY,b,.064,.064,dk,7);
    // 兩股中間的矮號誌旁箱貼近柱體，避開車輛界限。
    const boxOffset=measured&&Math.abs(o)<2.1?.3:.42;
    box('col',x,b,z,.32,.16,.3,y,dk);box('col',x,b+.14,z,.33,1+extra,.2,y,dk);const m=plane(FCE(n),.32,.98+extra,x-q.dx*.105,b+.65+extra/2,z-q.dz*.105,y);m.castShadow=false;for(let i=0;i<n;i++)P.push([x-q.dx*.17,b+.65+.3+extra-i*.3,z-q.dz*.17]);const f=o<0?1:-1;box('col',x+q.nx*boxOffset*f,b,z+q.nz*boxOffset*f,.05,.28,.05,y,dk);box('col',x+q.nx*boxOffset*f,b+.26,z+q.nz*boxOffset*f,.26,.24,.24,y,[.5,.36,.09]);box('col',x+q.nx*.5*f,b,z+q.nz*.5*f+q.dz*.5,.2,.2,.24,y,[.42,.42,.4])}
   else{const c=(ty=='hi4'?4.05:2.55)+up_,hh=n===4?1.62:1.3,g=hh*.8/n;if(!shared){cylz('col',x+q.dx*.13,z+q.dz*.13,up_?H_+c-1.1:b,H_+c+hh*.42,.075,.06,dk,8);if(!ug&&!up_)box('conc',x+q.dx*.13,b-.1,z+q.dz*.13,.55,.34,.55,y,[.42,.41,.39],2)}const m=plane(FCE(n,1),.64,hh,x,H_+c,z,y);m.castShadow=false;box('col',x+q.dx*.05,H_+c-hh*.4,z+q.dz*.05,.36,hh*.8,.09,y,dk);for(let i=0;i<n;i++)P.push([x-q.dx*.1,H_+c+hh*.4-g*(i+.5),z-q.dz*.1]);
    if(ty=='hi4'){for(const e of[-.17,.17])bar('steel',[x+q.dx*.36+q.nx*e,b+.4,z+q.dz*.36+q.nz*e],[x+q.dx*.36+q.nx*e,H_+c+.75,z+q.dz*.36+q.nz*e],.028,[.45,.47,.48]);for(let l=0;l<13;l++)bar('steel',[x+q.dx*.36+q.nx*.17,b+.6+l*.33,z+q.dz*.36+q.nz*.17],[x+q.dx*.36-q.nx*.17,b+.6+l*.33,z+q.dz*.36-q.nz*.17],.02,[.45,.47,.48]);box('col',x-q.dx*.02,H_+c-hh*.5-.62,z-q.dz*.02,.2,.55,.02,y,[.75,.75,.73])}}return[P,n]};
  if(k=='S'&&Math.abs(S-417655)<1.5){const[P]=mk(o+1.05,'dw');s.dwl=glow(...P[1],0x20ff9a,.55)}   // 玉里：高柱旁邊的矮號誌（使用者截圖）
  [s.P,s.n4]=mk(o,north&&s.kind==='blk'?(OB_.low.includes(Math.round(S))?'dw':'mid'):ty);s.lamp=glow(...s.P[0],0x20ff9a,.8);if(s.n4==4||s.medium){s.lamp2=glow(...s.P.at(-1),0xffb020,.8);s.lamp2.visible=false}
  if(ty==='medium4'||s.medium)for(const lens of [s.lamp,s.lamp2]){
    lens.material.blending=THREE.NormalBlending;
    lens.material.toneMapped=false;
  }
  // 對向正線上同方向的反向運轉號誌：平常紅燈
  // 僅套用文字紀錄確認上燈為綠的機位。崇德進站仍是第二顆。
  s.greenTop=measured&&window.R3DATA.observed.greenTop.includes(Math.round(S));
  if(s.medium&&s.medium.name!=='日南'){
    // 談文外與白沙屯另一股的矮柱。僅畫實拍可見的伴隨紅燈，不控制本車。
    const off=nOff(S)/2,x=X(off),z=Z(off);
    if(t.TD(x,z)>1.71){
      box('col',x,H_-.25,z,.31,1.12,.2,y,[.075,.08,.085]);
      plane(FCE(3),.31,.94,x-q.dx*.105,H_+.36,z-q.dz*.105,y);
      s.rv=glow(x-q.dx*.17,H_+.07,z-q.dz*.17,0xff2a1e,.65);
    }
  }
  if(pair){
    const [,off,style,red]=pair,[points]=mk(off,style);
    if(named){
      const height=style==='dw'?.17:1.48;
      signTag217(t,S-.14,o,height,named[2]+'/'+named[3]);
      signTag217(t,S-.14,off,height,named[2]+'/'+named[4]);
    }
    else if(s.kind==='blk'&&!north){
      // 對側已辨認的編號。洞內白牌無法辨字，兩側都不補編號。
      const label=observedLine.otherBlockNames.find(b=>b[0]===Math.round(S));
      signTag217(t,S-.14,off,1.48,label?.[1]||'空');
    }
    if(red!=null)s.rv=glow(...points[red],0xff2a1e,.7);
    if(north){const v=OB_.tag2.find(r=>r[0]===Math.round(S));if(v)signTag217(t,S-.14,off,style==='dw'?.12:1.48,v[1])}
    if(shared){
      const x=X((o+off)/2),z=Z((o+off)/2),c=[.48,.47,.43];
      box('conc',x,b,z,.44,2.45-b,.48,y,c);
      box('col',x,1.78,z,2.05,.19,.9,y,c);
      for(const u of [o,off])box('col',X(u),1.89,Z(u),.18,.45,.2,y,c);
    }
  // 有實測伴隨機位時採上面的 pair。地形斷面以 0 為軌面時，不能用高度判斷露天。
  // 例如臺北地下段順行曾自動長出半截埋在道床內的對向矮柱。
  }else if(!t.west&&!north&&s.own&&!ug&&mtTo(S,k==='N'?nOff(S):0)?.[2]!=='bore'&&
      Math.abs(nOff(S))>2&&!SW(S)&&!(measured&&splS(S)&&mtT(S))){const no=k=='S'?nOff(S):Math.abs(nOff(S)),r0=no>4.3?Math.min(2.3,no/2):no+2.7,r=measured&&Math.abs(r0-o)<1?o+1.05:r0,xz=[X(r),Z(r)];if(!(t.O&&t.O(xz[0],xz[1],.3)&&no<=4.3)){const[P]=mk(r,'dw');s.rv=glow(...P[2],0xff2a1e,.7)}}
  // 開車燈：黑色圓筒單燈，從柱子或雨棚伸臂吊在月台側
  // 彰化順行月台的兩股夾距只有約 4.1 m，縮短伸臂並把燈座留在月台內。
  if(s.kind=='dep'&&S<252500&&!(window.R3NL&&window.R3NL(s.own?H.name&&H.name(s.gs):LI.st[s.st]&&LI.st[s.st].n))){const pl=s.own&&H.plat(s.gs),Tg=pl?Math.min(s.s-4,pl[1]-2.5):s.s-14,a=gat(k,Tg),side=s.own&&H.pside&&H.pside(s.gs)>0&&!(Math.abs(nOff(S_of(k,Tg)))>1&&Math.abs(nOff(S_of(k,Tg)))<5.6)?1:-1,narrow=k==='N'&&S_of(k,Tg)>1340&&S_of(k,Tg)<1410,ex=side*(narrow?.29:.95),oo=sideClear.place(t,a,side*(narrow?1.89:2.55),.23,ex),gx=a.gx-t.o[0]+a.nx*oo,gz=a.gz-t.o[1]+a.nz*oo,yy=a.h+PY+2.75,ya=Math.atan2(-a.dx,-a.dz),dk=[.06,.065,.07];bar('col',[gx,yy-.2,gz],[gx+a.nx*ex,yy-.2,gz+a.nz*ex],.06,dk);bar('col',[gx+a.nx*ex*.2,yy-.2,gz+a.nz*ex*.2],[gx+a.nx*ex,yy+.35,gz+a.nz*ex],.045,dk);if(a.h>-5)cylz('col',gx+a.nx*ex,gz+a.nz*ex,a.h+PY-.05,yy+.4,.055,.055,[.4,.42,.43],8);
   const n=12;for(let i=0;i<n;i++){const u=i/n*6.2832,v=(i+1)/n*6.2832,R=.19,p=(w,d)=>[gx+a.nx*Math.cos(w)*R-a.dx*d,yy+Math.sin(w)*R,gz+a.nz*Math.cos(w)*R-a.dz*d];quad(bl('col',gx,gz),p(u,.26),p(v,.26),p(v,-.1),p(u,-.1),[0,0,1,0,1,1,0,1],[a.nx*Math.cos(u),Math.sin(u),a.nz*Math.cos(u)],dk);quad(bl('col',gx,gz),p(u,.05),p(v,.05),[gx-a.dx*.05,yy,gz-a.dz*.05],[gx-a.dx*.05,yy,gz-a.dz*.05],[0,0,1,0,1,1,0,1],[-a.dx,0,-a.dz],[.03,.12,.1])}
   s.go=glow(gx-a.dx*.14,yy,gz-a.dz*.14,0x20ff9a,.8);s.go.visible=false;s.gT=Tg;
   // 出發預告機：月台北端（進站方向）
   const pq=pl&&gat(k,pl[0]-4);if(pq&&pq.h>-1&&s.own){const S2=S_of(k,pl[0]-4);if(S2>=t.s[0]&&S2<t.s[1])mkPre(t,s,pq,-2.35,3.2)}}
  if(s.own&&s.kind=='blk'&&Math.abs(s.s-OBLK)<2&&k=='S')mkPre(t,s,gat(k,PRE[0][0]),PRE[0][1],PRE[0][2]);
  CTX.sig.push(s)}}
// 燈列式預告機：直＝平安、斜＝注意、橫＝險阻
function mkPre(t,s,q,o,c){o=sideClear.place(t,q,o,.5);const x=q.gx-t.o[0]+q.nx*o,z=q.gz-t.o[1]+q.nz*o,H_=q.h,b=GY-.05,y=Math.atan2(-q.dx,-q.dz),dk=[.09,.095,.1];cylz('col',x+q.dx*.14,z+q.dz*.14,b,H_+c+.6,.08,.07,dk,8);box('conc',x+q.dx*.14,b-.1,z+q.dz*.14,.55,.34,.55,y,[.42,.41,.39],2);const m=plane(PREF(),.84,.9,x,H_+c,z,y);m.castShadow=false;box('col',x+q.dx*.06,H_+c-.36,z+q.dz*.06,.6,.72,.1,y,dk);box('col',x,H_+c-1.15,z,.2,.55,.02,y,[.78,.78,.76]);
 for(const e of[-.2,.2])bar('steel',[x+q.dx*.4+q.nx*e,b+.4,z+q.dz*.4+q.nz*e],[x+q.dx*.4+q.nx*e,H_+c+.5,z+q.dz*.4+q.nz*e],.028,[.45,.47,.48]);for(let l=0;l<Math.floor((c+.2)/.33);l++)bar('steel',[x+q.dx*.4+q.nx*.2,b+.6+l*.33,z+q.dz*.4+q.nz*.2],[x+q.dx*.4-q.nx*.2,b+.6+l*.33,z+q.dz*.4-q.nz*.2],.02,[.45,.47,.48]);
 const L=[[.5,.5],[.2,.5],[.8,.5],[.5,.18],[.5,.82],[.77,.24],[.23,.76]].map(([u,v])=>glow(x-q.dx*.1-q.nx*(u-.5)*-.84,H_+c+(.5-v)*.9,z-q.dz*.1-q.nz*(u-.5)*-.84,0xfff0c4,.3));s.pre.push([L,q])}
const SC={G:0x20ff9a,Y:0xffb020,R:0xff2a1e,YY:0xffa000,YF:0xffb020},SI={3:{Y:0,G:1,R:2,YY:0,YF:0},4:{G:0,Y:1,R:2,YY:1,YF:1}},PL={G:[0,3,4],Y:[0,5,6],YY:[0,5,6],YF:[0,5,6],R:[0,1,2]};
function lampSet(o){updateDepartures217(o);for(const k of['S','N'])for(const s of SIG[k]){if(!s.lamp)continue;let a='G';if(s.own){if(o.sig)a=o.sig(s)||'G';if(st.s>s.s+3&&st.s-s.s<2400)a='R'}else if(st.ox>s.s&&st.ox-s.s<2400)a='R';s.a=a;const d=Math.abs(s.s-st.s),sc=s.own?Math.max(.42,Math.min(2.6,d*.0065)):.5,p=s.P[s.medium&&a==='R'?1:s.greenTop&&s.n4===3&&a!=='R'?(a==='G'?0:1):SI[s.n4][a]];s.lamp.position.set(...p);s.lamp.material.color.setHex(SC[a]);s.lamp.scale.setScalar(sc);s.lamp.visible=a!=='YF'||performance.now()%1000<560;/* 進站拐股（12 號，45 km/h）：橙黃色閃光燈，運安會報告第 30 頁 */if(s.lamp2){
    s.lamp2.visible=a==='YY';
    if(s.lamp2.visible){s.lamp2.position.set(...s.P.at(-1));s.lamp2.scale.setScalar(sc);s.lamp2.material.color.setHex(SC.YY)}
  }if(s.rv)s.rv.scale.setScalar(sc*.85);
  if(s.go){s.go.visible=!!(s.own&&o.go&&o.go(s.gs));s.go.scale.setScalar(Math.max(.5,Math.min(2,Math.abs((s.gT||s.s)-st.s)*.008)))}
  for(const[L]of s.pre)L.forEach((m,i)=>m.visible=PL[a].includes(i))}}
// ---------- 轉轍器（黑箱黃蓋）與旁邊的電纜盒 ----------
function*trackside(t){let n=0;for(const[s,o,f,sd]of PTS.sw){if(s<t.s[0]||s>=t.s[1]||HhS(s)>.3||(t.SW||[]).some(w=>Math.abs(w.s-s)<26&&Math.abs(w.po-o)<2.6))continue;const S=s-f*7.5,q=gat('S',S),ug=q.h<-5,oo=o+sd*1.55,x=q.gx-t.o[0]+q.nx*oo,z=q.gz-t.o[1]+q.nz*oo,y=YAW(q),b=q.h-.3;if(altNear(x,z,t)<1.9)continue;{const c=gat('S',s);if(trackDist(t)(c.gx-t.o[0]+c.nx*o,c.gz-t.o[1]+c.nz*o)>1.3)continue}const k=[.05,.053,.057],Y_=ug?[.4,.28,.05]:[.78,.5,.08];box('col',x,b,z,.44,.27,1.25,y,k);for(const e of[-.36,.2]){const u=x+q.dx*e,v=z+q.dz*e;box('col',u,b+.27,v,.42,.055,e<0?.46:.62,y,Y_)}box('col',x-q.nx*sd*.42,b+.04,z-q.nz*sd*.42,.5,.1,.3,y,k);const jx=x+q.dx*1.05*f+q.nx*sd*.12,jz=z+q.dz*1.05*f+q.nz*sd*.12;box('col',jx,b,jz,.07,.36,.07,y,k);box('col',jx,b+.34,jz,.22,.17,.26,y,Y_);if(++n%25==0)yield}
 // 平交道、站端的設備箱
 for(const g of t.XG){const q=gat('S',g.s+9),b=GY-.05;for(let i=0;i<3;i++){const x=q.gx-t.o[0]+q.nx*-4.6+q.dx*i*1.5,z=q.gz-t.o[1]+q.nz*-4.6+q.dz*i*1.5;if(t.O&&t.O(x,z)||linkRoads.blocked(t,x,z,1.08))continue;box('conc',x,b,z,.8,.25,1.3,YAW(q),[.45,.44,.42],2);box('col',x,b+.25,z,.62,i?1.25:1.7,1.05,YAW(q),[.42,.44,.44])}}yield}
// ---------- 樓梯與手扶梯：沿軌道方向 ----------
function stair(t,s0,s1,o,w,y0,y1,k={}){const L=k.lamp?'lamp':'col',C=k.lamp?'lamp':'conc',n=Math.max(4,Math.round((y1-y0)/(k.esc?.2:.165))),v=k.lamp?.62:1,P=(s,o,y)=>{const p=LF(t,s,o,y);return[p[0],p[1],p[2]]},q=gat('S',(s0+s1)/2),dr=Math.sign(s1-s0),oa=o-w/2,ob=o+w/2,tc=k.esc?[.1*v,.1*v,.105*v]:[.52*v,.51*v,.49*v],rc=k.esc?[.05,.05,.055]:[.36*v,.355*v,.34*v];
 for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,ya=y0+(y1-y0)*i/n,yb=y0+(y1-y0)*(i+1)/n,A=P(a,oa,ya),B=P(a,ob,ya),bk=bl(C,A[0],A[2]);quad(bk,A,B,P(a,ob,yb),P(a,oa,yb),[0,0,1,0,1,.1,0,.1],[-q.dx*dr,0,-q.dz*dr],rc);quad(bk,P(a,oa,yb),P(a,ob,yb),P(b,ob,yb),P(b,oa,yb),[0,0,1,0,1,.2,0,.2],[0,1,0],tc);if(!k.esc)quad(bl(L,A[0],A[2]),P(a,oa,yb+.006),P(a,ob,yb+.006),P(a+dr*.045,ob,yb+.006),P(a+dr*.045,oa,yb+.006),[0,0,1,0,1,1,0,1],[0,1,0],[.6*v,.45*v,.12*v])}
 // 側板、底面、扶手
 for(const[e,g]of[[oa,-1],[ob,1]]){const pn=k.esc?[.52*v,.54*v,.55*v]:k.pn||[.56*v,.565*v,.56*v],hb=k.esc?.95:.95;for(const h of[1,-1]){const x=e+g*(h>0?.05:0);quad(bl(L,...(p=>[p[0],p[2]])(P(s0,x,0))),P(s0,x,y0-.32),P(s1,x,y1-.42),P(s1,x,y1+(k.glass?.1:hb*.85)),P(s0,x,y0+(k.glass?.1:hb*.85)),[0,0,1,0,1,1,0,1],[q.nx*g*h,0,q.nz*g*h],pn)}
  bar(L,P(s0-dr*.3,e,y0+hb),P(s1,e,y1+hb),k.esc?.09:.05,k.esc?[.03,.03,.035]:[.55*v,.56*v,.57*v]);for(let i=0;i<=6;i++){const s=s0+(s1-s0)*i/6,y=y0+(y1-y0)*i/6;bar(L,P(s,e,y),P(s,e,y+hb),.035,[.5*v,.51*v,.52*v])}}
 {const A=P(s0+dr*.8,oa,y0),b=bl(C,A[0],A[2]);quad(b,P(s0+dr*1.2,oa,y0+.02),P(s0+dr*1.2,ob,y0+.02),P(s1,ob,y1-.42),P(s1,oa,y1-.42),[0,0,1,0,1,2,0,2],[0,-1,0],[.4*v,.39*v,.38*v])}
 if(k.sign!==false){const g=k.sg??-dr,p=P(s0-dr*.4,o,Math.min(y1+1.2,y0+2.75)),yw=Math.atan2(q.dx*g,q.dz*g);for(const f of[0,Math.PI])plane(ysign(),1.35,.46,p[0],p[1],p[2],yw+f)}}
// 各站：依 OSM 樓梯位置（岡山以南四站照影片另做）
const UNDER=new Set(['彰化']);
function*stairsOSM(t){const by={};for(const e of PTS.st){if(NICE.has(e.st)||PH[e.st]||Math.abs(e.o[0]-e.o[e.o.length-1])>5)continue;const s=(e.s[0]+e.s[e.s.length-1])/2;if(s<t.s[0]||s>=t.s[1]||HhS(s)>.3)continue;(by[e.st]??=[]).push(e)}
 for(const n in by){const br=[];for(const r of t.road)if(r.h)for(let i=0;i<r.p.length;i++)if(r.h[i]>3.5){const[s,o]=offS(t,r.p[i]);if(Math.abs(o)<30)br.push(s)}const L=by[n],hi=[];
  for(const e of L){let a=e.s[0],b=e.s[e.s.length-1];const o=(e.o[0]+e.o[e.o.length-1])/2;let on=null;for(const c of t.can)for(const p of c.c){const s=ptN(t,p[0],p[1]);if(Math.abs(s-a)<14&&o>p[4]-1&&o<p[5]+1)on=p}if(!on)continue;const w=Math.min(2.4,on[5]-on[4]-3.2);if(w<1.1)continue;{const TD=trackDist(t);let bad=0;for(const g of[-1,1])for(const q of[a,(a+b)/2,b]){const p=LF(t,q,o+g*w/2);if(TD(p[0],p[2])<1.95)bad=1}if(bad)continue}
   if(UNDER.has(n)){const A=Math.min(a,b),B=Math.max(a,b);for(const g of[-1,1])lbox(t,'conc',A,B,o+g*w/2-.09,o+g*w/2+.09,PY,PY+1.05,[.62,.61,.58],3);lbox(t,'conc',B-.15,B,o-w/2,o+w/2,PY,PY+1.05,[.62,.61,.58],3);lbox(t,'col',A+.4,B-.2,o-w/2+.1,o+w/2-.1,PY+.012,PY+.03,[.05,.05,.055]);continue}
   let up=e.inc=='up'?1:e.inc=='down'?-1:0;if(!up){const d=s=>br.length?Math.min(...br.map(q=>Math.abs(q-s))):0;up=br.length?(d(b)<d(a)?1:-1):1}const lo=up>0?a:b,hh=up>0?b:a,len=Math.max(7.5,Math.abs(hh-lo)),lo2=hh-Math.sign(hh-lo)*len;stair(t,lo2,hh,o,w,PY,6.1);hi.push([hh,o,w]);yield}
  if(hi.length&&!br.length){const s=hi.reduce((a,b)=>a+b[0],0)/hi.length,o0=Math.min(...hi.map(h=>h[1]-h[2])),o1=Math.max(...hi.map(h=>h[1]+h[2]),nOff(s)+3);lbox(t,'conc',s-1.6,s+1.6,o0,o1,5.75,6.1,[.55,.54,.52]);for(const e of[-1.6,1.5])lbox(t,'corr',s+e,s+e+.1,o0,o1,6.1,7.3,[.55,.6,.62],3);lbox(t,'corr',s-1.9,s+1.9,o0-.3,o1+.3,8.7,8.82,[.6,.63,.64],3);for(let o=o0;o<=o1;o+=4)for(const e of[-1.5,1.5]){const p=LF(t,s+e,o);box('steel',p[0],6.1,p[2],.12,2.6,.12,YAW(p[3]),[.5,.52,.53])}}yield}}
// ---------- 平交道：設備沿「軌道方向」錯開，斜交路口也不會侵入軌道 ----------
function trackDist(t){if(t.TD)return t.TD;const g=new Map,K=(x,z)=>Math.floor(x/12)*4096+Math.floor(z/12),ad=p=>{for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)),S=new Set;for(let k=0;k<=n;k++)for(const u of[-1,0,1])for(const v of[-1,0,1])S.add(K(a[0]+(b[0]-a[0])*k/n+u*12,a[1]+(b[1]-a[1])*k/n+v*12));for(const k of S){let l=g.get(k);if(!l)g.set(k,l=[]);l.push([a[0],a[1],b[0],b[1]])}}};
 // 西部圖磚的裝飾股也有鋼軌。直接索引畫面所用的折線，不加入可排車的進路。
 if(t.west)for(const line of t.visibleRails)ad(line.p);
 ad(t.S1.p);ad(t.N1.p);for(const p of t.running?.paths||[])ad(p);for(const r of t.R)if(r.p.length>1&&!r.h)ad(r.p);return t.TD=(x,z)=>{let m=99;for(const[a,b,c,d]of g.get(K(x,z))||[]){const X=c-a,Z=d-b,u=Math.max(0,Math.min(1,((x-a)*X+(z-b)*Z)/(X*X+Z*Z||1)));m=Math.min(m,Math.hypot(a+X*u-x,b+Z*u-z))}return m}}
function crossing(q0,t){const level=q0.level??0,TD=trackDist(t),tq=gat('S',q0.s),g={n:q0.n,x:q0.p[0],z:q0.p[1],dx:q0.d[0],dz:q0.d[1],w:q0.w,t:q0.t,s:q0.s,sn:PA.N.L-q0.sn,ox:t.o[0],oz:t.o[1]},w=g.w,sn=Math.max(linkCross.site(g.s) ? .31 : .45,Math.abs(g.dx*tq.nx+g.dz*tq.nz)),sg=Math.sign(g.dx*tq.nx+g.dz*tq.nz)||1,cs=g.dx*tq.dx+g.dz*tq.dz;
 const link=linkCross.site(g.s);
 // a 沿馬路、o 沿軌道（垂直路寬換算）
 const P=(a,o,h=0)=>[g.x+g.dx*a+tq.dx*o/sn,h+level,g.z+g.dz*a+tq.dz*o/sn],lo=g.t[0]-1.75/sn,hi=g.t[g.t.length-1]+1.75/sn,ty=YAW(tq),NM=[0,1,0],hw=w/2;
 const pc=(a0,a1,h0,h1,c,m='conc')=>quad(bl(m,g.x,g.z),P(a0,-hw,h0),P(a0,hw,h0),P(a1,hw,h1),P(a1,-hw,h1),UV(0,w/4,0,Math.abs(a1-a0)/4),NM,c);
 const local=link&&linkCross.detail(t,g,tq,P,lo,hi,sn,sg,TD);
 if(!local){let e=lo;for(const c of g.t)for(const s of[-.5685,.5685]){pc(e,c+(s-.09)/sn,-.012,-.012,[.42,.42,.42]);e=c+(s+.09)/sn}pc(e,hi,-.012,-.012,[.42,.42,.42]);}
 const X={g,arms:[],lamps:[],a:1,on:false},yl=[.8,.56,.06],dk=[.05,.05,.055],pc_=[.62,.62,.6];
 for(const s of[-1,1]){const e0=s<0?lo:hi,free=(a,o,m)=>{const p=P(a,o);return TD(p[0],p[2])>=m},end=e0+s*7;let ok=true;for(const o of[-hw,0,hw])if(!free(end,o,1.6)||!free(e0+s*3.5,o,1.4))ok=false;
  // 引道
  const route=ok&&q0.approaches?.[s],endY=route?linkRoads.deck:GY+.03;
  if(route)linkRoads.apron(g,route,P,sg);
  if(ok){pc(e0,end,-.012,endY,[1,1,1],'asph');for(const o of[-1,1])quad(bl('conc',g.x,g.z),P(e0,o*hw,-.012),P(end,o*hw,endY),P(end,o*hw,route?-1.46:GY-.1),P(e0,o*hw,route?-1.46:GY-.1),[0,0,1,0,1,1,0,1],[tq.dx*o,0,tq.dz*o],[.55,.54,.52])}
  let a=null;for(let k=0;k<14;k++){const u=e0+s*(1.3/sn+k*.5);if([-hw-.6,0,hw+.6].every(o=>free(u,o,2.75))){a=u;break}}if(a==null)continue;
  const rh=u=>-.012+(endY+.012)*Math.min(1,Math.max(0,Math.abs(u-e0)/7)),b0=level+GY-.05;
  if(local)local.shoulder(s,e0,rh,ok);
  for(const[u,v]of[[.9,1.25]])quad(bl('yel',g.x,g.z),P(a+s*u,-hw+.1,rh(a+s*u)+.02),P(a+s*u,hw-.1,rh(a+s*u)+.02),P(a+s*v,hw-.1,rh(a+s*v)+.02),P(a+s*v,-hw+.1,rh(a+s*v)+.02),[0,0,1,0,1,1,0,1],NM,[.8,.8,.78]);
  // 來車方向右側：警報機＋遮斷機；左側：只有遮斷機
  const rs=s*sg>0?-1:1;for(const o of[rs,-rs]){const oo=o*(hw+.6),px=P(a,oo);if(!free(a,oo,2.6))continue;box('col',px[0],b0,px[2],.42,1.05,.5,ty,[.6,.44,.08]);
   {const L_=(hw+.35)/sn,gr=new THREE.Group,ge=new THREE.BoxGeometry(L_,.1,.07);ge.translate(L_/2,0,0);const am=new THREE.Mesh(ge,local?local.arm:ARM);gr.add(am);const pv=P(a+s*.12,oo,GY+1.0),vx=-tq.dx*o,vz=-tq.dz*o;gr.position.set(...pv);gr.rotation.y=Math.atan2(-vz,vx);am.castShadow=true;add(gr);X.arms.push(am)}
   if(o==rs){const q=P(a+s*.35,oo+o*.55),fy=Math.atan2(g.dx*s,g.dz*s),cx=Math.cos(fy),cz=-Math.sin(fy),fx=g.dx*s,fz=g.dz*s;if(TD(q[0],q[2])<2.5)continue;cylz('col',q[0],q[2],b0,level+GY+3.5,.065,.065,[.75,.75,.73],8);for(const r of[-1,1])bar('col',[q[0]+fx*.1-cx*.5,level+GY+3.35+r*.3,q[2]+fz*.1-cz*.5],[q[0]+fx*.1+cx*.5,level+GY+3.35-r*.3,q[2]+fz*.1+cz*.5],.15,local?[.83,.791,.675]:yl);box('col',q[0]+fx*.05,level+GY+2.3,q[2]+fz*.05,1.05,.36,.12,fy,dk);
    for(const l of[-.33,.33]){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xff2015,depthWrite:false,transparent:true,blending:THREE.AdditiveBlending}));sp.position.set(q[0]+fx*.16+cx*l,level+GY+2.48,q[2]+fz*.16+cz*l);sp.scale.setScalar(.62);sp.visible=false;add(sp);X.lamps.push([sp,l>0?1:0])}}}
  // 限高門：離軌道遠一點，路寬 5 m 以上才有
  const framed=g.s>=580800&&CX14.some(([s])=>Math.abs((q0.s0??g.s)-s)<14);
  if(!t.west&&!local&&!framed&&w>5){const ga=e0+s*11;if([-hw-.6,0,hw+.6].every(o=>free(ga,o,4))){for(const o of[-hw-.6,hw+.6])for(let k=0;k<8;k++)box('col',P(ga,o)[0],GY+k*.58,P(ga,o)[2],.17,.58,.17,ty,k%2?dk:yl);for(let k=0;k<12;k++){const u=(w+1.2)/12;bar('col',P(ga,-hw-.6+k*u,GY+4.6),P(ga,-hw-.6+(k+1)*u,GY+4.6),.18,k%2?dk:yl)}}}
  // 停等的車（右側車道，不壓到其他股道）
  for(let k=0;k<(w>8?2:1);k++){const u=e0+s*(8+k*6.4),p=P(u,w>6?rs*w*.24:0);if(TD(p[0],p[2])>3.6&&rnd()<.75&&!route?.terminal)t.car.push([p[0],p[2],Math.atan2(g.dx,g.dz)+(s>0?Math.PI:0),route?endY-GY:level,route&&Math.round(g.s)===560674&&s<0&&!k?'truck':null])}}
 XS.push(X);CTX.xs.push(X)}
// 電車線桿不立在馬路上
function catFix(t){for(const c of t.cat){if(Math.abs(c[4])>.3)continue;const s=ptN(t,c[0],c[1]);for(const g of t.XG){const q=gat('S',g.s),sn=Math.max(.45,Math.abs(g.d[0]*q.nx+g.d[1]*q.nz)),r=g.w/2/sn+Math.abs((g.d[0]*q.dx+g.d[1]*q.dz)/sn)*3+1.6,d=s-g.s;if(Math.abs(d)<r){const m=(d<0?-r:r)-d;c[0]+=q.dx*m;c[1]+=q.dz*m}}}}
// ============= 淨空防呆：圖資推估的房屋、橋墩、鐵塔、道路不得侵入軌道 =============
// 坡道起點：原資料在道碴還是平的時候軌道就開始下沉／上升 0.3 m，會埋進道碴；併到坡道段裡
const hRamp=h=>{const a=Math.abs(h),s=Math.sign(h);return a<=.3?h*.06:a<1.3?s*(.018+(a-.3)*1.282):h};
let TDG=null;
// 美術館逆行待避線。2:11:56～2:12:02 可見左側島式月台外側股道及隧道壁。
// 停靠軌跡和畫出的鋼軌共用同一份資料，轉乘新行程亦不必等圖磚載入才能選股。
const museumOffset=sdOff('Wf|美術館');
const MFS=s=>s<186446||s>187010?null:museumOffset(s);
function mfaS(t){if(t.s[0]>186446||t.s[1]<187010)return;
 // 用兩座島式月台的外緣鋪安全帶。兩端隨月台收束，避免只補逆行或把固定橫距套在彎道上。
 for(const c of t.can){
   const st=LI.st[c.st];
   if(st?.n!=='美術館')continue;
   t.museum=st.S;
   const left=c.c[c.c.length>>1][4]<0,dir=left?1:-1;
   const line=offset=>c.c.map(row=>{
     const o=row[left?4:5]+dir*offset;
     return [row[0]+row[2]*o,row[1]+row[3]*o];
   });
   t.tact.push({p:line(.63).concat(line(.93).reverse()),h:c.h});
   t.edge.push({p:line(.015).concat(line(.17).reverse()),h:c.h});
 }
 t.sec.forEach((q,i)=>{if(!q)return;const o=MFS(t.s[0]+i*8);if(o!=null)q[4]=Math.min(q[4]>-3?q[4]:99,o-2.7)})}
function sane(t){if(t.sn_){TDG=hsTD(t,t.TD);return}t.sn_=1;for(const q of t.sec)if(q)q[6]=hRamp(q[6]);if(t.s[0]>=189000)for(const r of t.R)if(r.h&&!r.g)r.h=r.h.map(hRamp);mfaS(t);const TD=trackDist(t),main=[t.S1,t.N1];TDG=hsTD(t,TD);if(t.s[0]>=489000)t.car=t.car.filter(q=>TD(q[0],q[1])>3.4);
 const seg=(a,b,x,z)=>{const X=b[0]-a[0],Z=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z||1)));return[Math.hypot(a[0]+X*u-x,a[1]+Z*u-z),u]};
 const trk=(x,z)=>{let m=[99,0];for(const s of main)for(let i=0;i<s.p.length-1;i++){const a=s.p[i];if(Math.abs(a[0]-x)>90||Math.abs(a[1]-z)>90)continue;const[d,u]=seg(a,s.p[i+1],x,z);if(d<m[0])m=[d,s.flat||!s.h?0:s.h[i]+(s.h[i+1]-s.h[i])*u]}return m};
 const poly=(p,g)=>{let m=99;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5));for(let k=0;k<n;k++)m=Math.min(m,TD(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n));if(m<g)return true}return false};
 const low=(x,z)=>{const q=trk(x,z);return q[0]<60&&q[1]>-4};
 t.B=t.B.filter(b=>{const r=Array.isArray(b.p[0][0])?b.p[0]:b.p;return!(low(r[0][0],r[0][1])&&poly(r,2.7))});
 t.H=t.H.filter(h=>!(low(h[0],h[1])&&poly([[h[0],h[1]],[h[2],h[3]],[h[4],h[5]],[h[6],h[7]]],2.7)));
 t.T=t.T.filter(q=>TD(q[0],q[1])>4.2);t.BU=t.BU.filter(q=>TD(q[0],q[1])>3.4);if(t.scol)t.scol=t.scol.filter(q=>TD(q[0],q[1])>2.3);
 // 圍牆：橫過軌道的段落打開
 {const F=[];for(const f of t.fence){let c=[];for(let i=0;i<f.length-1;i++){const a=f[i],b=f[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5));if(!c.length)c.push(a);for(let k=1;k<=n;k++){const q=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];if(TD(q[0],q[1])<2.6){if(c.length>1)F.push(c);c=[]}else if(!c.length||k==n)c.push(q);else c.tail=q}}if(c.length>1)F.push(c)}t.fence=F}
 // 橋墩：沿橋軸挪到軌道外，挪不開就拿掉
 t.pier=t.pier.filter(p=>{const[x,z,h,w,nx,nz]=p,r=Math.min(w*.45,5)/2+2.2;if(TD(x,z)>r)return true;if(!low(x,z))return trk(x,z)[1]>3;for(const d of[3,-3,5,-5,7,-7,9,-9,12,-12]){const X=x-nz*d,Z=z+nx*d;if(TD(X,Z)>r){p[0]=X;p[1]=Z;return true}}return false});
 for(const q of t.tw)if(TD(q[0],q[1])<7.5){let ok=0;for(let d=2;d<=18&&!ok;d+=2)for(let k=0;k<8;k++){const X=q[0]+Math.cos(k*.785)*d,Z=q[1]+Math.sin(k*.785)*d;if(TD(X,Z)>7.5){q[0]=X;q[1]=Z;ok=1;break}}}
 // 跨越道路：軌面上至少 6.5 m；只有一點點高的是圖資雜訊，壓平
 const X_=[];for(const r of t.road){if(!r.h)continue;for(let i=0;i<r.p.length-1;i++){const a=r.p[i],b=r.p[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=0;k<=n;k++){const f=k/n,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,h=r.h[i]+(r.h[i+1]-r.h[i])*f;if(h<.04)continue;if(TD(x,z)>r.w/2*.3+2)continue;const q=trk(x,z);if(q[0]>40||q[1]>4.6||q[1]<-2.5||h-q[1]>6.4||(q[1]>1&&h<q[1]+1))continue;X_.push([x,z,q[1],r,Math.max(...r.h)])}}}
 for(const[x,z,y,r,mx]of X_){if(mx<1.5&&!t.road.some(e=>e!==r&&e.h&&[r.p[0],r.p[r.p.length-1]].some(v=>e.p.some((w,j)=>e.h[j]>1.5&&Math.hypot(w[0]-v[0],w[1]-v[1])<9)))){r.h=r.h.map(()=>0);continue}
  for(const e of t.road)if(e.h&&Math.max(...e.h)>.3)for(let j=0;j<e.p.length;j++)e.h[j]=Math.max(e.h[j],e.h[j]>.05||e===r?Math.min(12,y+6.7-.07*Math.max(0,Math.hypot(e.p[j][0]-x,e.p[j][1]-z)-5)):0);
  for(const p of t.pier)p[2]=Math.max(p[2],Math.min(12,y+6.7-.07*Math.max(0,Math.hypot(p[0]-x,p[1]-z)-5)))}
 for(const r of t.road)r.h&&Math.max(...r.h)<=0&&(r.h=null)}
