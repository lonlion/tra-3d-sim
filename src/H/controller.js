// 車型與來源、待查項見 verification/1230/vehicles.md。n<0 是司軔閥；
// n>0 在速控為 km/h（E500 的 1 代表 INCH）、牽引力模式為 %、柴油車才是油門段數。
// 速控的 0 km/h 仍有減速指令，另以 scOn 區別於 OFF。
const controllerProfiles={
  // [電門最高刻度、油門段數、常用軔段數]。0,0 只有無段牽引力。
  emu500:[140,0,7],emu600:[140,0,7],emu700:[140,0,8],local:[140,0,7],
  semi:[140,0,7],taroko:[140,0,8],puyuma:[140,0,7],express:[150,0,7],
  pp:[0,0,8],pp500:[130,0,8],chukuang:[130,0,8],ge:[0,0,8],
  dr3100:[0,6,8],dr1000:[0,6,8],lanpi:[0,8,8],
  e500:[130,0,8],emd:[0,8,8],r200:[110,8,8]
};
// R200（臺鐵 C11300530 p.39–40、C11301225 p.56–57）：8 段油門＋LCMS 可切換速控，預設 5～110 km/h
const R200_SC=[5,25,35,45,60,75,100,110];
const isR200=T=>!!(T?.freight&&(T.floco||T.DE?.n?.toLowerCase())==='r200');
const r200Speed=()=>!!(G?.scMode&&isR200(G.T));
function profile(T){
  if(!T)return controllerProfiles.local;
  if(T.comp==='lanpi')return controllerProfiles.lanpi;
  if(T.ge)return controllerProfiles.ge;
  if(T.freight){
    const k=T.floco||T.DE?.n?.toLowerCase();
    return k==='r200'?controllerProfiles.r200:T.de?controllerProfiles.emd:controllerProfiles.e500;
  }
  return controllerProfiles[T.id];
}
const canSpeed=T=>!!profile(T)[0],NB=T=>profile(T)[2];
function throttleSteps(T){
  const [v,n]=profile(T);
  return (G&&G.scMode&&v)?0:n;
}
function NP(T){
  const [v,n]=profile(T);
  if(G&&G.scMode&&v)return v;
  return n||100;
}
// 臺鐵 C11400601，第 64～65 頁。OFF、INCH、5 有定位，5 至 130 無段。
// 兩端之間用直線內插。牽引力百分比是玩家操作行程，未當作實物刻度。
const e5Speed=()=>G?.scMode&&G.T.vv==='e500';
const inchOn=()=>e5Speed()&&G.notch===1;
function e5Angle(){
  if(G.notch<=0)return 0;
  if(!G.scMode)return .82*G.notch;
  return inchOn()?12:20+62*(G.notch-5)/125;
}
// 速控的設定速度每 10 km/h 一擋（使用者 2026-12-31 指定）。E500 依上面報告 5 至 130 無段，只取整數。
// EMU3000 另留 5 km/h，運安會兩次紀錄起步都先停在這裡。R200 依 C11301225 預設 5、25、35、45、60、75、100、110。
function speedDetent(n){
  if(e5Speed())return Math.round(n);
  if(r200Speed()){
    if(n<=0)return 0;
    let best=R200_SC[0],bd=Math.abs(n-best);
    for(const v of R200_SC){const d=Math.abs(n-v);if(d<bd){bd=d;best=v}}
    return best;
  }
  if(speed30()&&n>2.5&&n<7.5)return 5;
  return Math.round(n/10)*10;
}
function r200Step(d){
  const L=[0,...R200_SC],cur=Math.max(0,G.notch);
  let idx=L.indexOf(cur);
  if(idx<0){idx=0;for(let i=0;i<L.length;i++)if(L[i]<=cur)idx=i;}
  return L[clamp(idx+Math.sign(d),0,L.length-1)];
}
function e5Step(d){
  const n=Math.max(0,G.notch);
  if(n===0)return d>0?1:0;
  if(n===1)return d>0?5:0;
  return n===5&&d<0?1:clamp(n+d,5,130);
}
function e5Electric(){
  if(G?.T.vv!=='e500'||G.scMode||G.dir!==1)return;
  if(G.notch>0){msg('逆轉機鎖定','請先將主控制器收回 OFF','#ffb74d',2.5);return}
  G.e5Dyn=!G.e5Dyn;
  audioInit();sfx('click');revUpd();updateLever();
  msg(G.e5Dyn?'逆轉機「電軔」':'逆轉機「前」',
      G.e5Dyn?'用主控制器調整電軔力':'用主控制器調整牽引力','#9fd3ff',2.5);
}
const BL26=n=>n===-9?'緊急':n===-8?'全常用':n===-1?'最小減壓':'常用'+(-n);
function notchLabel(n){
  const t=G?.T;
  if(n<0)return t?.air?BL26(n):n===-9?'EB':'B'+(-n);
  if(throttleSteps(t))return n?'油門'+n:t.diesel?'中立':'怠速';
  if(e5Speed()&&n===1)return 'INCH';
  if(G?.scMode&&canSpeed(t))return n||G.scOn?String(G.scTgt)+' km/h':'OFF';
  return (G?.e5Dyn?'電軔 ':'')+n+'%';
}
const airLbl=notchLabel;
const handlePower=()=>Math.max(0,G.notch)/NP(G.T);
const handleBrake=()=>G.notch===-9?1:Math.max(0,-G.notch)/NB(G.T);
const scOK=()=>G&&canSpeed(G.T);
function backupMode(){
  return G?.T?.id==='semi'&&G.tcx?.k==='emu900'&&G.tcx.md||'';
}
function set900Mode(mode){
  const S=G.tcx;
  if(!S||S.k!=='emu900'||tcxMd()===mode)return;
  const special=mode==='EO'||mode==='BP';
  if(Math.abs(G.v)>.1&&(special||S.md)){
    msg('操作模式','停車後才能切換','#ffd54f',3);return;
  }
  if(G.notch>=0)setNotch(0);
  S.md=special?mode:'';
  applySpeedMode(mode==='速度控制');
  if(special)msg('操作模式',mode==='EO'?'EO　拉軔即最大常用':'BP　自動軔機','#9fd3ff',3);
}
function scUpd(){
  const b=$('bSC');
  if(!b)return;
  document.body.classList.toggle('nosc',!scOK());
  const cab=cabKey();
  b.parentElement.classList.toggle('sc30',cab==='e3000');
  $('ctrl').classList.toggle('scLeft',['emu500','emu600','emu700','emu800','emu900','t1000','t2000'].includes(cab));
  if(!G)return;
  b.classList.toggle('on',G.scMode);
  b.textContent=G.scMode?'速控':throttleSteps(G.T)?'油門':'牽引力';
  b.setAttribute('aria-pressed',String(G.scMode));
  if(backupMode()){
    b.textContent=backupMode();b.title='請在 TCMS 操作模式切換';return;
  }
  b.title=G.scMode?'切換至'+(profile(G.T)[1]?'油門':'牽引力')+'控制（C）':'切換至速度控制（C）';
}
function scToggle(){
  if(!scOK())return;
  if(backupMode()){
    msg('操作模式','請停車後在 TCMS 切換','#ffd54f',3);return;
  }
  applySpeedMode(!G.scMode);
}
function applySpeedMode(enabled){
  audioInit();sfx('click');
  G.scMode=enabled;
  G.e5Dyn=G.inchCut=false;revUpd();
  G.scTgt=G.scI=0;G.scOn=false;
  if(G.notch>=0)G.notch=0;
  G.scPv=Math.abs(G.v);G.scA=0;
  scUpd();leverBuild();fitLever();updateLever();
  if(!backupMode())msg(G.scMode?'速度控制':'牽引力控制',
      G.scMode?'自行設定速度，速限由 ATP 監控':'按手把行程出力，百分比為遊戲顯示','#9fd3ff',3);
}
function setNotch(n,speedZero=false){
  if(!G||!Number.isFinite(n))return;
  if(G.stop30)n=-9;
  const t=G.T,discrete=!!throttleSteps(t),b=NB(t);
  if(n<0||discrete)n=Math.round(n);
  else if(G.scMode&&canSpeed(t))n=speedDetent(n);
  else n=Math.round(n*10)/10;
  if(n<=-9)n=-9;
  else n=clamp(n,-b,NP(t));
  if(t.vv==='e500'&&n>0&&!G.dir){
    if(G.clock-(G.revWarn||0)>4){
      G.revWarn=G.clock;msg('電門鎖定','E500 逆轉機在中立位','#ffb74d',2.5);
    }
    return;
  }
  const e5=e5Speed();
  if(e5&&n>1&&n<5)n=5;
  if(e5&&n>0&&n<1)n=1;
  if(n<=0)G.inchCut=false;
  const on=!!(G.scMode&&canSpeed(t)&&(e5?n>=5:n>0||(n===0&&speedZero)));
  if(n===G.notch&&G.scOn===on)return;
  if(n<0||G.notch<0||discrete){audioInit();sfx('click')}
  G.notch=n;G.scOn=on;G.scTgt=on?n:0;
  if(!on)G.scI=0;
  updateLever();
}
function scAdj(d){
  if(!scOK())return;
  if(speed30())return step30(d);
  if(r200Speed()){const v=r200Step(d);return setNotch(v,v===0);}
  if(G.scMode&&!e5Speed())d=Math.sign(d)*10;
  const value=e5Speed()?e5Step(d):clamp(Math.max(0,G.notch)+d,0,NP(G.T));
  setNotch(value,G.scMode&&value===0);
}
function stepLever(d,fine=false){
  const n=G.notch,b=NB(G.T),step=throttleSteps(G.T)?1:G.scMode&&canSpeed(G.T)&&!e5Speed()?10:fine?1:5;
  if(n<0){
    if(n===-9&&d<0)return;
    setNotch(n===-9?-b:Math.max(-b,n+d));
  }else if(speed30())step30(step*d);
  else if(!n&&d<0)setNotch(-1);
  else if(r200Speed())setNotch(r200Step(d));
  else setNotch(e5Speed()?e5Step(step*d):Math.max(0,n+step*d));
}
function leverBuild(){
  const el=$('lever');if(!el)return;
  const T=G?.T,n=throttleSteps(T),b=NB(T);
  el.replaceChildren();
  function row(value,label,kind){
    const d=document.createElement('div');
    d.dataset.n=value;d.className=kind;d.textContent=label;el.appendChild(d);return d;
  }
  if(n){
    for(let i=n;i>0;i--)row(i,'油門 '+i,'p');
  }else{
    const top=NP(T),unit=G?.scMode?'km/h':'%',lo=e5Speed()?5:0;
    const d=row(top,'','p range');
    d.style.flex='5 0 0px';
    d.setAttribute('role','slider');d.setAttribute('aria-orientation','vertical');
    d.setAttribute('aria-label',G?.scMode?'目標速度':'牽引力');
    d.setAttribute('aria-valuemin',lo);d.setAttribute('aria-valuemax',top);
    for(const v of [lo,lo?70:top/2,top]){
      const k=document.createElement('span');
      k.textContent=String(v);d.appendChild(k);
    }
    const q=document.createElement('b');q.textContent=unit;d.appendChild(q);
    if(lo)row(1,'INCH','p inch');
  }
  row(0,n?(T?.diesel?'中立':'怠速'):'OFF','n');
  for(let i=1;i<=b;i++)row(-i,T?.air?BL26(-i):'B'+i,'b');
  row(-9,T?.air?'緊急':'EB','eb');
  leverFs();
}
function leverFs(){
  const el=$('lever');
  if(!el?.children.length)return;
  const h=el.lastElementChild.getBoundingClientRect().height;
  el.style.setProperty('--control-size',clamp(Math.floor(h-1),6,12)+'px');
}
function updateLever(){
  if(!G)return;
  if(G.notch<-NB(G.T)&&G.notch>-9)G.notch=-NB(G.T);
  if(G.notch<0){G.scOn=false;G.scTgt=0}
  const dial=!inchOn()&&(G.notch>0||G.scOn);
  for(const d of lever.children){
    if(d.classList.contains('range')){
      d.classList.toggle('active',!!dial);
      const lo=+d.getAttribute('aria-valuemin'),v=Math.max(lo,G.notch);
      const q=100*(v-lo)/(NP(G.T)-lo);
      d.style.setProperty('--knob',q+'%');
      const label=d.querySelector('b');
      label.style.top='clamp(.65em, '+q+'%, calc(100% - .65em))';
      label.textContent=dial?notchLabel(G.notch):G.scMode?'km/h':G.e5Dyn?'電軔 %':'%';
      label.classList.toggle('narrow',label.textContent.length>8);
      d.setAttribute('aria-valuenow',v);
      d.setAttribute('aria-valuetext',notchLabel(G.notch));
    }else d.classList.toggle('on',+d.dataset.n===G.notch&&!(G.notch===0&&G.scOn));
  }
  if(lever.clientHeight!==lever._h){lever._h=lever.clientHeight;leverFs()}
}
function levPick(e){
  const cells=lever.children;
  for(let i=0;i<cells.length;i++){
    const q=cells[i],r=q.getBoundingClientRect();
    if(e.clientY<r.top&&i<cells.length-1)continue;
    if(q.classList.contains('range')){
      const u=clamp((e.clientY-r.top-2)/Math.max(1,r.height-4),0,1);
      const lo=+q.getAttribute('aria-valuemin');
      const v=lo+Math.round(u*(NP(G.T)-lo)*10)/10;
      const target=speed30()&&v<5?(v<3?0:5):v;
      setNotch(target,target===0&&G.scMode);
    }else setNotch(+q.dataset.n);
    break;
  }
}
addEventListener('resize',()=>setTimeout(leverFs,60));
