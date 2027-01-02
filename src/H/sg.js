// ===== 單線區間聯鎖：一段單線同一時間只准一邊的車進去 =====
// 以前只有「停在站上」才會等對向車，通過站沒有擋；早通、晚點時，照時刻表自己跑的對向車就會在單線跟玩家碰頭。
// 現在：我進單線前要先拿到進路，拿不到＝前方號誌紅燈、ATP 壓速度停車等；我拿到或人在單線裡，對向車就停在另一頭等（它的時刻往後順延）
const SGK={m:null,L:[]};
function sgSec(){if(!r3Ln()||!W3.ok||!R3.map)return [];if(SGK.m===R3.map&&SGK.s===STOPS)return SGK.L;const M=R3.map,P=x=>M.t2p(W3.tOf(x)),L=[];
  for(const[a,c]of R3.D.single||SG3){
    if(a===226950&&G?.dep?.o?.key==='czout')continue;
    const z0=P(R3.k==='S'?a:c),z1=P(R3.k==='S'?c:a);if(!(z1>z0+50)||z1<0||z0>ROUTE_LEN)continue;let lo=null,hi=null;for(const s of STOPS){if(s.pos<=z0+60)lo=s;if(!hi&&s.pos>=z1-60)hi=s;}
    const near=lo&&z0-lo.pos<700,hn=hi&&hi.pos-z1<1200;// 單線兩端是交會站時，停車等的位置和「出清」都算到兩股拉開的地方
    // 兩股真的拉開 3.5 公尺的地方（道岔口裡面停車會被對向車擦到）：從單線盡頭往站裡找
    const far=(z,d)=>{for(let u=0;u<=700;u+=4)if(Math.abs(W3.nOff(W3.sOf(M.p2t(z+d*u))))>=3.5)return z+d*u;return z+d*15;},f0=far(z0,-1),f1=far(z1,1);
    const la=loops3().find(l=>Math.abs(l.zh-z0)<30),lb=loops3().find(l=>Math.abs(l.zl-z1)<30);let hp=near?Math.min(Math.max(lo.pos+8,Math.min(lo.pos+45,z0-15)),Math.max(lo.pos+8,f0-5)):Math.min(z0-25,f0-5);if(la)hp=Math.min(hp,la.c1-5);
    L.push({z0,z1,lo:near?lo:null,hi:hn?hi:null,hp,hz:lb?Math.max(z1+30,lb.c0+5):Math.max(z1+30,f1+5),ze:la?la.c1:Math.min(z0+5,f0),cz:lb?lb.c0:Math.max(z1,f1)});}
  // 林邊兩方向的停靠車在北端渡線到西副正線岔出處共用西正線。
  // 順行通過股和逆行停靠股也會在兩組渡線之間交叉。只鎖住會走到的部分。
  const lb=STOPS.find(st=>st.n==='林邊');
  if(lb){
    const rev=R3.k==='N',stop=G.sched.some(q=>q.st.n==='林邊');
    if(stop||rev&&G.passes.some(q=>q.st.n==='林邊')){
      const end=stop?240523:239829;
      const z0=P(rev?end:239584),z1=P(rev?239584:end);
      L.push({z0,z1,lo:rev&&stop?lb:null,hi:rev?null:lb,hp:z0-12,hz:z1+12,
              ze:z0,cz:z1,lb:rev&&stop,throat:'林邊'});
    }
  }
  // 潮州出庫時只鎖住實際跨越正線的兩個接近區，中途不讓對向車鑽進來。
  if(G?.dep?.o?.key==='czout'){
    const z0=P(227960),z1=P(226864);
    L.push({z0,z1,hp:z0-22,hz:z1+18,ze:z0,cz:z1,lo:null,hi:null,throat:'潮州出庫'});
  }
  if(isSu(CUR.id)){
    // 支線兩股在蘇澳新南端及新馬端分別收攏。轉轍器、列車長度都要在出清點內。
    const station=STOPS.find(s=>s.n==='蘇澳新');
    for(const [a,b] of [[579358,579516],[580207,580505]]){
      const [z0,z1]=[P(a),P(b)].sort((u,v)=>u-v);
      L.push({z0,z1,hp:z0-18,hz:z1+18,ze:z0,cz:z1,throat:'蘇澳新',
              lo:station.pos<z0?station:null,hi:station.pos>z1?station:null});
    }
  }
  if(/^taitung/.test(CUR.id)&&r3XS().length){
    // 玉里站外兩組渡線中間短暫共用同一股。離開岔區後不影響站內交會。
    const [z0,z1]=[P(416825),P(417192)].sort((a,b)=>a-b);
    L.push({z0,z1,hp:z0-14,hz:z1+14,ze:z0,cz:z1,lo:R3.k==='N'?STOPS.find(s=>s.n==='玉里'):null,
            hi:null,throat:'玉里'});
  }
  // 新營順行待避用 1B，逆行改經 2A。嘉義逆行待避也會借用對向股。
  // 另有數站在進出側線的短區間借用對向正線。只有實際選用側線才保護。
  // 外緣包括轉轍器及兩股中心距不足 3.5 m 的區段，放行一律等車尾出清。
  if(G&&(CUR.id==='south'||CUR.id==='south~r')){
    for(const [name,k,first,last] of [
      ['新營','N',[105685,106363],[104832,105074]],
      ['嘉義','S',[81882,82092],[82804,82988]],
      ['南靖','S',[91142,91325],[91911,92144]],
      ['田中','S',[27208,27511],[28013,28238]],
      ['後壁','S',[97302,97502],[98007,98087]],
      ['永康','S',[136759,136946],[137615,137799]],
      ['花壇','S',[7592,7750],[8254,8453]],
      ['彰化','S',[1165,1349],[1920,2648]],
      ['隆田','N',[118297,118496],[117445,117862]],
      ['林鳳營','N',[112698,112893],[111945,112128]],
      ['善化','N',[125137,125321],[124455,124608]]
    ]){
      const st=STOPS.find(x=>x.n===name);
      if(k!==R3.k||!st||!G.sidings.some(x=>x.p===st.pos))continue;
      for(const span of [first,last]){
        const [z0,z1]=span.map(P).sort((a,b)=>a-b);
        const exit=span===last;
        L.push({z0,z1,hp:z0-14,hz:z1+14,ze:z0,cz:z1,lo:exit?st:null,hi:exit?null:st,throat:name});
      }
    }
  }
  SGK.m=R3.map;SGK.s=STOPS;return SGK.L=L.sort((a,b)=>a.z0-b.z0);}
// 單線中間的交會站：兩個方向共用同一股正線，會車時一列走正線、一列走待避股（c），第三列走另一側那股（x）。
// 以前對向車一律畫在正線上，在這些站會車就跟玩家同一股迎面對穿（使用者回報：關山 4516、富里 408、4521 次）
const LOOPN=['瀧溪','鹿野','瑞源','關山','海端','池上','富里','東竹','富源','志學','吉安'],LPK={m:null,L:[]};
const loopKey=(n,f,x)=>(x?'X':sideK(n)[0])+f+'|'+n;
function loops3(){if(R3.D.code||!r3Ln()||!W3.ok||!R3.map)return [];if(LPK.m===R3.map&&LPK.s===STOPS)return LPK.L;const M=R3.map,P=x=>M.t2p(W3.tOf(x)),L=[];
  for(let i=0;i<SG3.length-1;i++){const b=SG3[i][1],c=SG3[i+1][0];if(c-b>1200||c-b<300)continue;const s=R3.DA.st.find(q=>{const m=(q.S[0]+q.S[1])/2;return m>b&&m<c;});if(!s||!LOOPN.includes(s.n))continue;const V=(window.R3SIDE||{})[loopKey(s.n,'f')],st=STOPS.find(q=>q.n===s.n);if(!V||!st)continue;
    // 待避股離正線 3.5 公尺以上的範圍：整列要停在這裡面，兩股才不會互相壓到
    const w=[];V[1].forEach((v,j)=>{if(Math.abs(v)>=350)w.push(V[0]+j*4);});if(!w.length)continue;const z=[P(b),P(c)],q=[P(w[0]),P(w[w.length-1])];
    const X=R3SIDE['Xf|'+s.n],xf=[];
    // 富源第三股中段只有約 3.3 m。用兩端實際拉開處判斷列車是否出清。
    if(X)X[1].forEach((v,j)=>{if(Math.abs(v)>=320)xf.push(P(X[0]+j*4));});
    // 第三股比正線和待避股短。只有追越或另有待避車要共用站場時才收窄，
    // 以免已完整進入兩股交會區的車（富里等）被當成仍然佔用站外單線。
    const when=G&&sgSched(st.pos),mine=G?.sched.find(e=>e.st.i===st.i);
    const third=mine?.taihi||G&&RT.F?.some(R=>R.A.some(a=>a.st===st&&a.s&&
      a.a-15<=when&&when<a.d&&waitsForUs(R,a)));
    // 兩班對向車同時待避時也需要第三股，例如關山 4516 和 406。
    const visits=[];
    if(X&&G)for(const R of RT.L){
      if(R.t0>when+660||R.t1<when-660)continue;
      const stop=R.A.find(q=>q.st===st&&q.s);
      if(stop){
        if(stop.a<=when+660&&stop.d>=when-660)visits.push(stop);
      }else if(R.A[0].z>st.pos&&R.A[R.A.length-1].z<st.pos){
        // 富里一車待避、一車通過也會同時佔用兩股，不可只計算表定停靠。
        const t=rtWhen(R,st.pos);
        if(t!=null&&Math.abs(t-when)<660)visits.push({a:t,d:t+R.len/12.5});
      }
    }
    const overlap=visits.some((a,i)=>visits.some((b,j)=>j>i&&b.a<a.d+45&&a.a<b.d+45));
    if(!third&&!overlap)xf.length=0;
    const c0=Math.max(Math.min(...q),xf.length?Math.min(...xf):-Infinity);
    const c1=Math.min(Math.max(...q),xf.length?Math.max(...xf):Infinity);
    L.push({n:s.n,st,zl:Math.min(...z),zh:Math.max(...z),c0,c1,x:!!X});}
  LPK.m=R3.map;LPK.s=STOPS;return LPK.L=L;}
// 對向車在交會站走哪一股：'m' 正線、'c' 待避股、'x' 第三股。先到先選，選定就不換
const loopMine=l=>G.sidings.some(q=>q.p===l.st.pos);
// 玩家要追越的同向車已經停在側線。選股時也要看表定到開，不能等它進入繪圖範圍才讓道。
function waitsForUs(R,q){
  // 始發、終到、表定比本車早走的列車，都不是在這裡讓本車追越的車。
  if(!q.s||q.d-q.a<150||!canTai(q.st)||q===R.A[0]||q===R.A[R.A.length-1])return false;
  const t=sgSched(q.st.pos);
  return t>=q.a-15&&t<q.d;
}
function loopHeld(l,a,b){
  return canTai(l.st)&&RT.F.some(r=>r.ty!=='freight'&&r.A.some(q=>
    q.st===l.st&&q.a-15<=b&&q.d>a&&waitsForUs(r,q)));
}
function loopPath(R,l,g){
  const k=R.no+'|'+l.n,prior=g.path.get(k);if(prior)return prior.w;
  const used=new Set;
  for(const v of g.path.values())if(v.l===l&&v.R!==R&&!v.R.skip){
    const u=rtAt(v.R,G.clock);
    if(u&&u[0]+v.R.len>l.zl&&u[0]<l.zh+2600)used.add(v.w);
  }
  const first=loopMine(l)?'m':'c';
  if(l.x){
    // 正線保留給追越車，待避股保留給被追越的車。兩種情形都能同時在第三股會車。
    if(first==='m'&&(G.ovt?.p===l.st.pos||G.sched.some(e=>e.st.i===l.st.i&&e.taihi)))used.add('m');
    if(first==='c'&&(G.wt?.n===l.n||loopHeld(l,G.clock,Math.max(G.clock,sgSched(l.st.pos)))))used.add('c');
  }
  const w=!used.has(first)?first:l.x&&!used.has('x')?'x':null;
  // 兩股站不能把第二列對向車排到已停車的那股（富里 324、4540）。留在進站端等出清。
  if(w)g.path.set(k,{w,R,l});
  return w;
}
// 追越車也要等下一段單線淨空。對向車在第三股時，以第三股的車尾出清點為準。
function passLimit(O,head,v,h){
  if(!O.go||!G.sg)return 1;
  const l=loops3().find(q=>q.st.pos===O.p);
  if(!l)return 1;
  const s=sgSec().find(q=>Math.abs(q.z0-l.zh)<30);
  if(!s||head>s.hp+2||head<s.hp-2600)return 1;
  let speed=Infinity;
  for(const R of RT.L){
    if(R.skip||!sgUse(R,s))continue;
    const q=rtAt(R,G.clock);if(!q||q[0]>=s.hz-3)continue;
    if(q[0]+R.len>s.ze)speed=Math.sqrt(1.1*Math.max(0,s.hp-head-1));
  }
  return Math.min(1,speed/Math.max(.3,v),(O.rate??1)+h*.4/Math.max(4,v));
}
// 月台只貼著側線、正線是通過線的站：停車一律走側線那股（月台與股道橫距取自圖資，test/berthcheck.py 可以重查）
const BERTH={'Mr|板橋':1,'Cr|板橋':1,'Tr|板橋':1,'Tf|海端':1,'Tr|海端':1,'Tr|永樂':1,'Wr|新市':1,'Wf|二水':1},berthKey=(R,z)=>{if(!r3Ln())return null;for(const k in BERTH){const[d,n]=k.split('|'),me=sideK(n);if(me[0]!==d[0]||me[1]===d[1]||!(window.R3SIDE||{})[k])continue;const s=STOPS.find(q=>q.n===n);if(s&&Math.abs(z-s.pos)<800&&R.A.some(a=>a.s&&a.st&&a.st.n===n)&&!loops3().some(l=>l.n===n))return k;}return null;};
function westBypass(){
  const n=R3.k==='N'?'新營':'嘉義';
  return G.wt?.n===n||sgSec().some(s=>s.throat===n);
}
// 畫對向車用：車身有一截在交會站裡，就給那股的橫移表
function loopDraw(R,z){
  if(CUR.id==='south'||CUR.id==='south~r'){
    const S=W3.sOf(R3.map.p2t(z));
    if(R3.k==='N'&&Math.abs(S-105370)<1400&&westBypass())return 'Wf|新營';
    if(R3.k==='S'&&Math.abs(S-82350)<1300&&westBypass())return 'Wr|嘉義';
    if(Math.abs(S-240500)<1500){
      const stop=R?.A.some(a=>a.s&&a.st?.n==='林邊');
      // 兩車都通過時也必須分股，不能同時走第一月台旁那股。
      if(R3.k==='S')return stop?'Wr|林邊':G.sched.some(e=>e.st.n==='林邊')?'Wp|林邊':null;
      return stop||G.sidings.some(q=>q.nm==='Wp|林邊')?'Wf|林邊':null;
    }
  }
  const bk=R&&berthKey(R,z);if(bk)return bk;const g=G.sg;if(!g||!g.path||!R)return null;for(const l of loops3()){if(z>l.zh+30||z+R.len<l.zl-30)continue;const w=loopPath(R,l,g);if(!w||w==='m')return null;return w==='x'?(R3.k==='S'?'~':'')+loopKey(l.n,'f',1):loopKey(l.n,R3.k==='S'?'r':'f');}return null;}
// 這班對向車有沒有整段走過這個單線
const sgUse=(R,s)=>R.A[0].z>=s.z1-40&&R.A[R.A.length-1].z<=s.z0+40&&
  (!s.lb||R.A.some(a=>a.s&&a.st?.n==='林邊'));
const sgDone=(R,s)=>{const q=rtAt(R,G.clock);return !q||q[0]+R.len<=s.ze;};
// 我照時刻表什麼時候到 z（停靠站用表定，中間照里程內插）
function sgSched(z){let a=null,b=null;for(const e of ptEv()){if(e.st.dep)continue;const t0=e.arr??e.dep,t1=e.dep??e.arr;if(e.st.pos<=z)a=[e.st.pos,t1];else if(!b){b=[e.st.pos,t0];}}if(!a)return b?b[1]:G.clock;if(!b)return a[1]+(z-a[0])/20;return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]);}
function sgStep(h){
  // 入庫及出庫沿獨立路徑行駛。客運終點清車時也不申請下一段正線進路。
  if(G.shunt&&G.dep?.o?.key!=='czout'||depOn()||G.dep?.i&&G.doors&&G.atIdx===G.dep.i.gi){G.sg=null;return}
  const S=sgSec();if(!S.length||!RT.L.length){G.sg=null;return;}
  const g=G.sg||(G.sg={own:-1,wait:null,t:0,ord:new Map,path:new Map}),p=G.pos,tail=p-G.T.len,now=G.clock;
  g.occ=-1;for(let i=0;i<S.length;i++)if(p>(g.own===i?S[i].hp+2:Math.max(S[i].hp+2,S[i].z0-5))&&tail<S[i].cz){g.occ=i;break;}
  if(g.own>=0&&(tail>=S[g.own].cz||p<S[g.own].hp-9000))g.own=-1;if(g.occ>=0)g.own=g.occ;
  // 對向車：快到進不去的單線就減速停在外面，停多久時刻就順延多久
  for(const R of RT.L){if(R.skip)continue;const q=rtAt(R,now);if(!q){continue;}const d=q[0]-p;if(d<-3000||d>26000)continue;let go=1e9;
    // 本步先加時鐘，再補上扣車的時間。步長改變時，尚在紅燈前的車可能
    // 被預算到號誌另一側。以扣車前的實際車頭判斷，不能因預算位置解鎖。
    const last=R.wt?rtAt(R,now-h)?.[0]:null;
    for(let i=0;i<S.length;i++){
      const s=S[i],e=q[0]-s.hz;
      if(e>2600||(last??q[0])<s.hz-1||!sgUse(R,s))continue;
      let no=g.own===i||G.ovt?.go&&G.ovt.z+G.ovt.len>s.hp&&G.ovt.z<s.cz;
      if(!no&&p<s.hp){const o=sgOrd(R,s,g);if(o>0){const at=G.doors&&G.atIdx>=0?G.sched.find(x=>x.st.i===G.atIdx):null,eta=now+Math.max(0,s.hp-p)/20+(at&&isFinite(G.dwellEnd)?Math.max(0,G.dwellEnd-now):0);if(R.ty==='freight'&&!G.T.freight||s.hp-p<12000&&eta<now+e/Math.max(8,q[1])+240)no=true;}}
      if(no)go=Math.min(go,e);}
    // 前面有同一方向（對我來說是對向）的車停著等：保持距離
    for(const Q of RT.L){if(Q===R||Q.skip||!(Q.wt>0))continue;const u=rtAt(Q,now);if(!u)continue;const e=q[0]-(u[0]+Q.len)-120;if(e>-60&&e<2600)go=Math.min(go,Math.max(0,e));}
    // 走拐股限 45，尾車出了拐股才加速
    let cap=1e9;if(d<6000&&d>-1500)for(const l of loops3()){
      const e=q[0]-l.zh;if(e>2600||q[0]+R.len<l.zl-10)continue;
      const path=loopPath(R,l,g);
      if(!path)go=Math.min(go,Math.max(0,e-120));
      if(path!=='m')cap=Math.min(cap,Math.sqrt(156.25+Math.max(0,e-8)));
    }
    if(/^south(~r)?$/.test(CUR.id)&&d<6000&&d>-1500&&westBypass()){
      const [x,y]=(R3.k==='N'?[105000,105775]:[82875,81970]).map(s=>R3.map.t2p(W3.tOf(s)));
      if(q[0]+R.len>=y&&q[0]-x<2600)cap=Math.min(cap,Math.sqrt(156.25+Math.max(0,q[0]-x-8)));
    }
    const v=q[1],prev=cap<1e8?rtAt(R,now-h)?.[1]||0:0,al=Math.min(cap/Math.max(.3,v,prev),go>1e8?1:v>.3?Math.min(1,Math.sqrt(2*.55*Math.max(0,go-1))/v):go<3?0:1),r0=R.rt??1;let r=al<r0?al:Math.min(al,r0+h*.4/Math.max(4,v));R.wt=go<30&&r<.02?1:0;if(v<=.3&&go<3)r=0;R.rt=r;R.dl=(R.dl||0)+h*(1-r);}
  // 我：接近單線（或停在前一站準備開）要進路
  g.wait=null;g.lim=999;const at=G.atIdx>=0&&G.doors?G.sched.find(e=>e.st.i===G.atIdx):null;
  // 停在單線中間的站（瑞和、山里等）：這段已經是我的，不能佔著它等後面那段，會跟對向車互等到死；先開到下一個交會站再等
  for(let i=0;i<S.length;i++){const s=S[i],e=s.hp-p;if(e<-2&&(g.own===i||p>=s.z0-5))continue;/* 溜過停車點、還沒碰到單線：照樣是紅燈 */if(e>3500||at&&g.occ>=0&&i!==g.occ)break;
    // 發車只查到下一個有能力等車的站，不在豐田就扣住壽豐出站的進路。
    if(at&&s.throat&&!s.lo)break;
    if(at&&s.lo&&s.lo.i>at.st.i&&G.sched.some(q=>q.st.i>at.st.i&&q.st.i<=s.lo.i))break;
    if(G.dep?.i&&s.hp>G.dep.i.P)break;
    // 進站前不搶先鎖住月台另一端的渡線，讓會車先進另一股。
    const next=G.sched[G.k];
    if(!at&&s.throat&&s.lo&&next?.st.i===s.lo.i&&next.st.pos-soAt(next.st)<s.ze-3)break;
    if(g.own===i)continue;if(g.own>=0&&g.own!==i&&g.occ<0)continue;
    const b=sgBlock(s,g,e);if(!b){if(at?(!G.itl||G.itl.ph>=1)&&now>G.dwellEnd-45:e<(G.shunt?480:2600)){g.own=i;if(g.red===i){g.red=-1;if(!at)msg('號誌開通',s.throat?'進路已出清，可以進入':'單線淨空，可以進入','#9be7a1',4);}}continue;}
    g.wait={R:b,s,i,e};if(!at){g.lim=Math.max(e>14?9:0,Math.sqrt(2*.5*Math.max(0,e-12))*3.6);G.lateOK=(G.lateOK||0)+(Math.abs(G.v)<.3?h:0);}
    if(g.red!==i){
      g.red=i;
      const planned=b.pace?.station&&b.pace.station===s.lo?.n;
      if(!at)msg('前方號誌險阻',planned?'等候 '+b.no+' 次，推定在'+s.lo.n+'站交會':(s.throat?'岔區有對向 ':'單線有對向 ')+b.nm+' '+b.no+' 次，在'+(s.lo?s.lo.n+'站':'號誌機')+'前停車等會車','#ffb74d',7);
    }break;}
  // 冒進
  if(g.wait&&!at&&g.wait.e<1.5&&G.v>.2){G.v=0;G.notch=-9;updateLever();if(!g.hit){g.hit=1;G.score-=100;G.atpN=(G.atpN||0)+1;msg('冒進號誌！','ATP 緊急制動，等對向車通過　−100','#ff3b30',5);sfx('atp');}}else if(!g.wait)g.hit=0;}
// 比對單線兩端的表定到開。對向若正在遠端站讓車，必須等本車到站
// （或按表推算的通過時刻）後才能佔用。已進入區間的列車仍優先出清。
function sgOrd(R,s,g){
  const k=R.no+'|'+Math.round(s.z0);
  if(g.ord.has(k))return g.ord.get(k);
  const d=R.dl||0;
  R.dl=0;
  let ti=rtWhen(R,s.hz),to=rtWhen(R,s.ze-R.len);
  R.dl=d;
  const remember=x=>{g.ord.set(k,x);return x};
  if(ti==null||to==null)return remember(1);
  const at=(list,st)=>st&&list.find(q=>q.st?.i===st.i);
  const lo=at(G.sched,s.lo),hi=at(G.sched,s.hi);
  const theirs=at(R.A,s.hi),exit=at(R.A,s.lo);
  const m0=lo?.dep??sgSched(s.hp),m1=hi?.arr??sgSched(s.hi?.pos??s.z1);
  const w=Math.round((m0-ti)/86400)*86400;
  ti+=w;to+=w;
  // 推算的貨列可以在進入前等客車，但不為相隔甚遠的班次封鎖。
  if(R.ty==='freight'&&!G.T.freight&&to+30>=m0&&ti<=m1+60)return remember(1);
  // 對向跨多站不停、沒有表定進出時分時，長停的交會站優先作為交會點。
  // 仍須留出對方到下一個表定停站的行車時間，且不搶已經佔用的區間。
  if(!s.throat&&lo?.dep!=null&&hi?.arr!=null&&hi.dep-hi.arr>=180&&
     !theirs&&!exit&&ti<m1&&to>m0&&R.ty!=='freight'){
    const next=R.A.find(q=>q.s&&q.z<s.ze);
    if(next&&next.a+w-m1>=(s.hz-next.z)/25+60)return remember(1);
  }
  if(theirs?.s&&theirs.d+w>=m1&&theirs.a+w<m1)return remember(1);
  if(lo?.dep!=null&&exit?.s&&exit.a+w<=m0&&exit.d+w>m0)return remember(-1);
  return remember(Math.max(0,m1+G.T.len/20-ti)<=Math.max(0,to-m0)?1:-1);
}
// 擋住我的對向車（沒有＝可以進）
function sgBlock(s,g,e){const now=G.clock,at=G.doors&&isFinite(G.dwellEnd)?Math.max(0,G.dwellEnd-now):0,t0=now+at+Math.max(0,e)/22,t1=t0+(s.z1-s.hp+G.T.len)/18+25;let b=null;
  for(const R of RT.L){if(R.skip||!sgUse(R,s))continue;const q=rtAt(R,now);if(!q)continue;const z=q[0];if(z+R.len<=s.ze||z>s.hz+16000)continue;
    if(z<s.hz-3){b=R;break;}   // 已經在單線裡
    if(sgOrd(R,s,g)>0)continue;const ti=rtWhen(R,s.hz);if(ti==null)continue;const w=Math.round((now-ti)/86400)*86400;if(ti+w>t1+40)continue;if(!b)b=R;}
  return b;}
// 對向車兩個表定停車站之間，若沿途通過好幾站，整段等速推算有時會
// 錯過交會窗口（週末 3067 次林邊等 2 次）。只改兩站間的速度曲線。
// 先以正常加速度及可行巡航速度出清，之後降到第二個巡航速度，按表到站。
// 不更動有表定時刻的點，時分不夠仍由聯鎖擋車。
function planMeet(sections){
  for(const R of RT.L)R.pace=null;
  if(!G.cfg.svc||G.T.freight)return;
  for(const sec of sections){
    if(!sec.lo||sec.throat)continue;
    const at=G.sched.find(e=>e.st.i===sec.lo.i);
    if(at?.arr==null||at.dep==null||at.dep-at.arr<100)continue;
    for(const R of RT.L){
      if(R.ty==='freight'||R.pace||!sgUse(R,sec))continue;
      const z=sec.ze-R.len;
      const i=R.A.findIndex(a=>a.z<z);
      if(i<=0)continue;
      const p=R.A[i-1],n=R.A[i];
      if(!p.s||!n.s||p.z<=sec.hz||n.z>=sec.lo.pos-800)continue;
      const T=n.a-p.d,D=p.z-n.z;
      if(T<1200||D<20000)continue;
      const out=rtWhen(R,z);
      if(out==null)continue;
      const aim=at.dep-38+Math.round((out-at.dep)/86400)*86400;
      if(out<=aim+35||out>aim+210)continue;
      const x=aim-p.d,y=p.z-z,ac=.55,disc=x*x-2*y/ac;
      if(x<200||T-x<200||disc<=0)continue;
      const v=ac*(x-Math.sqrt(disc)),w=(D-y-v*v/(2*ac))/(T-x-v/ac);
      if(!(v<23&&v>w&&w>=11&&T-x>v/ac))continue;
      R.pace={i,x,y,v,w};
    }
  }
  planThroughMeet(sections);
  coastMeets(sections);
}

// 從靜止到岔前的距離 d、時間 dt 及末速 w，反解巡航速度。另一端可倒過來算。
function meetApproach(d,dt,w,max){
  const ac=.55,b=ac*dt+w,c=ac*d+w*w/2;
  if(!(dt>0&&d>0&&b*b>4*c))return null;
  const v=(b-Math.sqrt(b*b-4*c))/2,x=dt-(v-w)/ac;
  if(!(v>w&&v*3.6<=max&&x>v/ac))return null;
  return {x,y:v*(x-v/(2*ac)),v,w,dt,d};
}

// 共用一個表定站（如花蓮）。以往該站為正方向，從哪邊開都按相同交會順序推算。
// 來車先收速進交會站，去車在對方車尾出清時仍保有煞停距離。實際聯鎖照常運作。
function throughProfiles(loop,arriving,leaving,target){
  const ac=.55,turn=45/3.6,dir=Math.sign(arriving.to-arriving.from);
  const low=dir>0?loop.c0:-loop.c1,high=dir>0?loop.c1:-loop.c0;
  const enter=dir>0?loop.zl:-loop.zh,exit=dir>0?loop.zh:-loop.zl;
  // 對應 sgSec 的單線進入點、sgStep 的拐股緩衝及車尾出岔位置。
  const clear=high-5,dist=dir*arriving.to-clear,remaining=arriving.end-target;
  const disc=remaining*remaining-2*dist/ac;
  if(dist<=0||disc<=0||remaining<=0)return null;
  const w=ac*(remaining-Math.sqrt(disc));
  if(!(w>0&&w<=turn&&low+arriving.len<clear))return null;
  const entry=enter-8,dt=target-arriving.start-(clear-entry)/w;
  const a=meetApproach(entry-dir*arriving.from,dt,w,arriving.max);
  if(!a)return null;
  const release=target-(clear-low-arriving.len)/w;
  // 去車在兩端巡航，中間整列以拐股上限通過。若對方未到，sgStep 仍會扣車。
  // 拐股前的制動包絡按 0.5 m/s² 計算，比背景車的 0.55 平緩。以車種上限
  // 預留兩者的制動距離差，避免每次都被進路限速延誤。
  const extra=((leaving.max/3.6)**2-turn**2)*(1-1/(2*ac));
  const front=exit+8+Math.max(0,extra),back=enter-leaving.len-10;
  const approach=low+5+1+turn*turn/(2*ac);
  if(approach+leaving.len>high)return null;
  const b=meetApproach(dir*leaving.from-front,release-leaving.start-(front-approach)/turn,turn,leaving.max);
  const out=meetApproach(back-dir*leaving.to,leaving.end-release-(approach-back)/turn,turn,leaving.max);
  if(!b||!out)return null;
  b.exit=out;
  return {arriving:a,leaving:b,release};
}

// 兩車都通過交會站，且在交會站前後兩段單線有相反的優先順序。
// 只改未列時刻的區間，既有停車交會的方案優先。
function planThroughMeet(sections){
  G.ttR=null;
  const loops=loops3(),order={ord:new Map},km=st=>KM19.get(st.n);
  for(const s of sections){
    if(s.throat||!s.lo||!s.hi)continue;
    const pass=G.passes.find(e=>e.st.i===s.lo.i);
    if(!pass)continue;
    const loop=loops.find(l=>l.st.i===s.lo.i);
    const prior=sections.find(q=>!q.throat&&q.hi?.i===s.lo.i);
    if(!loop||!prior?.lo||loop.c1-loop.c0<G.T.len)continue;
    const j=G.sched.findIndex(e=>e.st.pos>s.lo.pos);
    if(j<=0)continue;
    const origin=G.sched[j-1],end=G.sched[j];
    if(origin.dep==null||end.arr==null||origin.boundary||end.boundary||end.arr<=origin.dep)continue;
    const inbound=end.st.i===s.hi.i;
    if(!inbound&&origin.st.i!==prior.lo.i)continue;
    const common=inbound?end.st:origin.st,far=inbound?prior.lo:s.hi;
    if(!G.passes.some(e=>e.st.i===far.i))continue;
    const mine={from:origin.st.pos-soAt(origin.st),to:end.st.pos-soAt(end.st),
      start:origin.dep,end:end.arr,len:G.T.len,max:G.T.max};
    const myRate=Math.abs(km(origin.st)-km(end.st))/(end.arr-origin.dep);
    for(const R of RT.L){
      if(R.pace||R.ty==='freight'||R.len>loop.c1-loop.c0||!sgUse(R,s)||!sgUse(R,prior))continue;
      const index=R.A.findIndex(q=>q.st?.i===common.i),i=inbound?index+1:index;
      if(i<=0||i>=R.A.length)continue;
      const p=R.A[i-1],n=R.A[i];
      if(!p.s||!n.s||p.z<=s.hz||n.z>=prior.ze||n.a<=p.d)continue;
      const otherRate=Math.abs(km(p.st)-km(n.st))/(n.a-p.d);
      if(!(myRate>0&&otherRate>0))continue;
      // 運行圖的等速交點僅用於取時。兩車在站內交會，不在站間單線相遇。
      const day=86400*Math.round((inbound?p.d-end.arr:n.a-origin.dep)/86400);
      const depart=inbound?p.d:origin.dep+day,arrive=inbound?end.arr+day:n.a;
      const target=depart+(arrive-depart)*(inbound?myRate:otherRate)/(myRate+otherRate);
      const at=(inbound?otherRate:myRate)*(target-depart);
      if(!(at>Math.abs(km(common)-km(s.lo))&&at<Math.abs(km(common)-km(far))))continue;
      if(target<=p.d||target>=n.a||target-day<=origin.dep||target-day>=end.arr)continue;
      if(sgOrd(R,prior,order)!==1||sgOrd(R,s,order)!==-1)continue;
      const other={from:p.z,to:n.z,start:p.d-day,end:n.a-day,len:R.len,max:TRAINS[R.typeId]?.max};
      const pair=throughProfiles(loop,inbound?mine:other,inbound?other:mine,target-day);
      if(!pair||(inbound?target-day>=pass.t:pair.release<=pass.t))continue;
      const old=rtWhen(R,inbound?prior.hz:s.ze-R.len);
      if(old==null||(inbound?old-day>=pair.release:old<=target))continue;
      R.pace={...(inbound?pair.leaving:pair.arriving),i,station:s.lo.n,release:pair.release,
        reference:{...mine,pace:inbound?pair.arriving:pair.leaving}};
    }
  }
}

// 候車時顯示實際擋住進路的對向車。放行時只讀聯鎖狀態，不按推算時鐘解鎖。
function estimatedMeet(){
  const wait=G.sg?.wait;
  if(!wait||wait.s.throat||!wait.s.lo||G.doors||wait.R.pace?.station!==wait.s.lo.n)return null;
  return wait.s.lo.n+'・'+wait.R.no+' 次';
}

// 依本車的參考曲線反查通過時刻。只寫畫面上的推算列，不改玩家操縱、表定或通過紀錄。
function meetRows(rows){
  for(const r of RT.L){
    const plan=r.pace;
    if(!plan?.reference||r.skip)continue;
    const {from,to,start,end,pace}=plan.reference,duration=end-start;
    for(const q of rows){
      if(q.k!=null||q.pass==null||q.pos<=from||q.pos>=to)continue;
      let a=0,b=duration;
      for(let k=0;k<32;k++){
        const m=(a+b)/2;
        if(-meetAt(pace,0,duration,to-from,m,.55)[0]<q.pos-from)a=m;else b=m;
      }
      q.pass=start+b;
    }
  }
  return rows;
}

// 單一巡航轉慢速後停車，或穿過交會站後再次提速。後半段用距終點的剩餘時間反算。
function meetAt(plan,z,T,D,x,ac){
  if(plan.samples)return coastAt(plan.samples,z,T,D,x,ac);
  const reverse=plan.exit&&T-x<plan.exit.dt;
  const {x:a,y:b,v,w}=reverse?plan.exit:plan;
  const t=reverse?T-x:x,t0=v/ac,t1=(v-w)/ac;
  let dist,speed;
  if(t<t0){dist=ac*t*t/2;speed=ac*t}
  else if(t<=a){dist=b+(t-a)*v;speed=v}
  else if(t<a+t1){const u=t-a;dist=b+v*u-ac*u*u/2;speed=v-ac*u}
  else if(plan.exit)return [z-plan.d-w*(x-plan.dt),w];
  else if(x<T-w/ac)return [z-D+w*(T-x-w/(2*ac)),w];
  else return [z-D+ac*(T-x)**2/2,ac*(T-x)];
  return [reverse?z-D+dist:z-dist,speed];
}

// 開局、接續時：對向車如果剛好排在我已經佔用的單線裡，退回去另一頭等
function sgInit(){
  G.sg=null;G.lateOK=0;
  for(const r of RT.L){r.dl=0;r.rt=1;r.wt=0;r.skip=0}
  const S=sgSec(),p=G.pos,tl=p-G.T.len;
  planMeet(S);
  const last=G.sched.filter(e=>!e.st.dep).pop();
  const goal=last?last.st.pos-soAt(last.st):p;
  const priority={ord:new Map};
  for(const R of RT.L){
    const q=rtAt(R,G.clock);
    if(!q)continue;
    for(const s of S){
      if(!sgUse(R,s)||q[0]>=s.hz||q[0]+R.len<=s.ze)continue;
      const occupied=p>s.hp+2&&tl<s.cz;
      // 有些推算貨車開局前就被排進尚未走到的單線（內獅在單線中段）。
      // 在第一次顯示前排到前一個交會點，行駛中不把已進入區間的列車移走。
      const yieldFreight=R.ty==='freight'&&!G.T.freight&&p<s.hp&&goal>s.hp&&sgOrd(R,s,priority)>0;
      if(!occupied&&!yieldFreight)continue;
      // 首次更新會先前進一個時間步。留出煞停距離，不能在第一幀就跨進區間。
      const t=rtWhen(R,s.hz+14);
      if(t==null)R.skip=1;
      else{
        const w=Math.round((G.clock-t)/86400)*86400;
        R.dl+=Math.max(0,G.clock-t-w);R.rt=0;
      }
      break;
    }
  }
}
