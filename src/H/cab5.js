// EMU500 與四輛的 emu500s。總控制器實體刻度是 OFF、INCH、10～110 km/h，每 5 km/h 一條刻線，中間可停在任意位置。
// 舊版畫到 140，那是 EMU800 的刻度。INCH（寸動）實車沒有標數字，遊戲用 5 km/h 當目標，為推定。
// 司軔閥刻度盤是 V（運轉）、七段常用、緊急。牽引力模式把同一段行程當 0～100%。
// 正值沿用引擎 0～NP 的行程單位，連續取值：速控時 1 格＝22 km/h。模擬器保留既有速限預控、ATP 與車輛性能。
const ctrl5=(()=>{
  const MAX=110,INCH=5,is=T=>T?.id==='emu500'||T?.id==='emu500s';
  const max=()=>G.scMode?MAX:100;
  const value=n=>{const v=Math.round(Math.max(0,n)/NP(G.T)*max());return G.scMode&&v>0&&v<10?INCH:v};
  const label=n=>{const v=value(n);return G.scMode?(v===INCH?'INCH':String(v)):v+'%'};
  function command(v){
    if(!is(G?.T)||!Number.isFinite(v))return;
    v=clamp(v,0,max());
    if(G.scMode&&v>0&&v<10)v=INCH;
    setNotch(v/max()*NP(G.T));
  }
  function toggle(){
    audioInit();sfx('click');
    // 切換控制模式時保留軔位，正行程先收回，以免把原本的速度當成出力比例。
    if(G.notch>0)G.notch=0;
    G.scMode=!G.scMode;G.scI=0;
    leverBuild();updateLever();
    msg(G.scMode?'速控模式':'牽引力控制',G.scMode?'電門設定 INCH、10～110 km/h，出力自動調節':'拖曳設定牽引力百分比','#91cfff',2.5);
  }
  // 速控的下一格：OFF、INCH、10、15……
  function adjust(delta){
    if(G.notch<0)return;
    const v=value(G.notch);
    command(G.scMode&&delta>0&&v===INCH?10:G.scMode&&delta<0&&v<=10?(v===10?INCH:0):v+delta);
  }
  function key(code){
    if(G.notch<0)return false;
    if(code==='KeyZ'||code==='ArrowDown')adjust(5);
    else if(G.notch>0&&(code==='KeyA'||code==='ArrowUp'))adjust(-5);
    else return false;
    return true;
  }
  const rows=()=>G.scMode?['INCH',...Array.from({length:11},(_,i)=>String(10*i+10))]:['0%','20%','40%','60%','80%','100%'];
  // EB、七段、N 沿用共用按鈕。下方是跟鼓面同方向的刻度，往下拉變快
  function build(el){
    el.replaceChildren();
    for(const n of [1,0,-1,-2,-3,-4,-5,-6,-7,-9]){
      const d=document.createElement('div');d.dataset.n=n;
      d.className=n>0?'p sc5':n===0?'n':n===-9?'eb':'b';
      if(n>0){
        d.style.cssText='flex:7;position:relative;display:flex;flex-direction:column;align-items:stretch';
        d.setAttribute('role','slider');d.setAttribute('aria-valuemin',0);d.setAttribute('aria-valuemax',max());
        for(const t of rows()){
          const s=document.createElement('span');s.textContent=t;
          s.style.cssText='flex:1;min-height:0;display:flex;align-items:center;justify-content:center;font-size:min(1em,11px);line-height:1;background:linear-gradient(currentColor,currentColor) 0 50%/16% 1px no-repeat,linear-gradient(currentColor,currentColor) 100% 50%/16% 1px no-repeat';
          d.appendChild(s);
        }
      }else d.textContent=n===0?'N':n===-9?'EB':'B'+(-n);
      el.appendChild(d);
    }
    leverFs();
  }
  // 刻度中心：INCH 在第 0 列，10 從第 1 列起
  const place=v=>G.scMode?(v<10?0:v/10):v/20;
  function pick(e){
    const d=lever.querySelector('.sc5');
    if(!d)return false;
    const a=d.getBoundingClientRect();
    if(e.clientY<a.top&&e.clientY>=0)return false;
    const n=rows().length,f=clamp((e.clientY-a.top)/Math.max(1,a.height)*n-.5,0,n-1);
    command(G.scMode?(f<.5?INCH:Math.max(10,Math.round(f*10))):Math.max(1,Math.round(f*20)));
    return true;
  }
  function update(){
    const n=G.notch,v=value(n),d=lever.querySelector('.sc5');
    G.scTgt=G.scMode?v:0;
    scUpd();
    if(!G.scMode)$('bSC').textContent='牽引 '+v+'%';
    else if(v===INCH)$('bSC').textContent='速控 INCH';
    for(const c of lever.children)c.classList.toggle('on',n>0?c===d:+c.dataset.n===n);
    if(!d)return;
    const k=(place(v)+.5)/rows().length*100;
    d.style.color=n>0?'#fff':'';
    d.style.background=n>0?'linear-gradient(#155284 '+k+'%,#8ee6ff '+k+'%,#8ee6ff calc('+k+'% + 2px),#142435 calc('+k+'% + 2px))':'';
    d.setAttribute('aria-valuenow',v);d.setAttribute('aria-valuetext',n>0?label(n):G.scMode?'OFF':'0%');
  }
  // 車頭近照與操作台偏左照可見雨刷軸在窗上緣。掃幅與長度為推定。
  function wiper(){
    const win=C3.win[0][1];
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const [x,y] of win){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
    return [{px:l+(r-l)*.48,py:t-3,a0:2.16,len:(b-t)*.9,top:true}];
  }
  return {is,command,toggle,adjust,key,pick,build,update,wiper,label,max:MAX};
})();

// 寫入這一趟的設定，繼續駕駛沿用車號。自己開的是客室優化批次 556～570。
// 會車另外加入有正面實拍的機電更新車，前窗號牌字距、有無廠牌銘板才看得到差別。
// 編號只供外觀展示，由對方車次固定取得，不代表實際運用車號。R3E5=[組,組] 供檢查時指定。
const E5SETS=[...Array.from({length:15},(_,i)=>556+i),505,510,511,518,520,522,525,544,545,578];
function emu5Pair(){
 let p=G.cfg.e5n;
 if(!p||p.id!==RLG.id){
  const i=Math.floor(Math.random()*15),j=(i+1+Math.floor(Math.random()*14))%15;
  p=G.cfg.e5n={id:RLG.id,set:556+i,set2:556+j};
 }
 return window.R3E5?{...p,set:R3E5[0],set2:R3E5[1]}:p;
}
function emu5Info(o){
 const own=o.self&&/^emu500/.test(o.self.key);
 if(own){
  const pair=emu5Pair();
  const dest=G.sched.at(-1)?.st.n,info=e8Info(G.cfg.svc,dest);
  o.self.l5={...pair,dr:e8Dr(),op:doorOp(),t:G.clock,to:info.to||dest,en:info.en||EN8(dest)};
 }
 for(const [q,v]of [[o.onc,G.onc],[o.onc2,G.onc2],[o.ovt,G.ovt],[o.wt,G.wt]]){
  if(!q||!/^emu500/.test(q.ty))continue;
  const n=E5SETS.length,i=(+String(v.no||'').replace(/\D/g,'')||0)*7%n;
  q.l5={set:E5SETS[i],set2:E5SETS[(i+11)%n],dr:0,op:0,t:G.clock};
 }
}
// 駕駛台上的車號：逆行端是 EMC，順行端是 EM。八輛時順行端屬於第二組。
function emu5Cab(){
 const p=emu5Pair();
 return R3.k==='N'?'EM'+(G.T.cars>4?p.set2:p.set):'EMC'+p.set;
}
