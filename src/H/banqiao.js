// 板橋以玩家指定的模擬進路為準。217 次逆行的兩處觀測均為綠燈。
// 鐵道局第 16620 章 4.3.2 的雙黃為中速 60，和一般 12 號岔的閃黃 45 分開。
const BANQIAO={
  S:{home:701034,dep:702055,exit:702094},
  N:{home:702417,dep:701719,exit:701700},
  limit:60
};
function banqiaoPoint(M,kind){
  const s=BANQIAO[M.k][kind];
  return M.t2p(M.k==='S'?s:r3TN(s));
}
function banqiaoSection(M,seg){
  CUR.banqiao=null;
  if(!M.pl['板橋'])return;
  const home=banqiaoPoint(M,'home'),dep=banqiaoPoint(M,'dep'),exit=banqiaoPoint(M,'exit');
  // 順行號誌、兩端出清點依既有號誌、Tr|板橋 取樣邊界推定，詳見全線複核。
  // 套到速限陣列，讓列車尾端、取速介面與 ATP 使用同一個解除位置。
  CUR.banqiao={home,dep,exit};
  applyBand(home,exit,commonLimit(BANQIAO.limit),seg);
}
function coastApproach(){
  if(!CUR.coastMedium?.length||G.dir<=0||G.v<0)return 999;
  const ahead=CUR.coastMedium.find(q=>q.pos>=G.pos);
  if(!ahead||ahead.pos-G.pos>2000)return 999;
  return Math.sqrt(60**2+Math.max(0,ahead.pos-G.pos-5)*12.96);
}
function banqiaoApproach(){
  if(!CUR.banqiao||G.dir<=0||G.v<0)return 999;
  const d=CUR.banqiao.home-G.pos;
  if(d<0||d>2000)return 999;
  // 同 sigUpdate 使用的 0.5 m/s² 進站允許速度包絡，保留號誌前 5 m 餘量。
  return Math.sqrt(BANQIAO.limit**2+Math.max(0,d-5)*12.96);
}
function r3Asp(s,nx){
  const normal=routeAspect(s,nx);
  if(s.medium){
    // 只讀取進路，絕不在畫燈時取得或釋放單線。尚未取得進路及前車佔用時顯示險阻。
    if(normal!=='G')return normal;
    if(G.sg&&Math.abs((sgSec()[G.sg.own]?.z0??-1)-s.medium.end)>1)return 'R';
    const a=aspAt(s.medium.pos);
    return a==='R'||a==='Y'?a:'YY';
  }
  if(!CUR.banqiao||normal==='R'||(s.kind!=='home'&&s.kind!=='dep')||
      (s.n??STOPS[s.gs]?.n)!=='板橋')return normal;
  // 聯鎖、前車、終到不開放的出發進路都有優先權，不可用雙黃蓋掉險阻。
  const block=aspAt(R3.map.t2p(s.s));
  if(block==='R'||block==='Y')return block;
  if(s.kind==='home'){
    const next={kind:'dep',gs:s.gs,n:'板橋'};
    if(normal==='Y'||aspAt(CUR.banqiao.dep)==='R'||routeAspect(next,nx)==='R')return 'Y';
  }
  return 'YY';
}
