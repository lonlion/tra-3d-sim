"""用實際控制桿、鍵盤、觸控及物理檢查電門與速控。只跑 DBG。"""
from loopmeet import START, launch, sync_playwright

SWEEP = """()=>{
 const F=__fn,g=__g(),TR=__TR(),mk=__ev('makeFreight'),air=__ev('airInit');
 const init=__ev('t=>{G.T=t;G.dir=1;G.e5Dyn=G.inchCut=false;G.scMode=canSpeed(t);G.scOn=false;G.scTgt=0;G.notch=0;scUpd();leverBuild();updateLever()}');
 const entries=Object.entries(TR).filter(([k])=>k!=='freight');
 for(const k of Object.keys(__ev('FLOCO')))for(const kind of Object.keys(__ev('FKIND')))
   entries.push([k,mk(k,kind)]);
 const D=document.getElementById('lever');
 function check(ok,...q){if(!ok)throw Error(JSON.stringify(q))}
 for(const [key,T] of entries){
   init(T);
   const [speed,n,b]=F.profile(T);
   if(key==='r200')check(speed===110&&n===8&&T.spec.includes('CCB-II')&&T.spec.includes('395／430'),key,T.spec);
   check(b===([ 'emu500','emu600','emu700','local','semi','puyuma','express'].includes(T.id)?7:8),key,'軔位');
   const ctl=()=>[...D.children].map(e=>[e.textContent,+e.dataset.n]);
   check(ctl().filter(c=>c[1]<0).length===b+1,key,'軔段數',ctl());
   check(!ctl().some(([n])=>/P[1-5]/.test(n)),key,'殘留舊段位');
   check(n&&!speed?D.children.length===n+b+2:!!D.querySelector('.range'),key,ctl());
   F.setNotch(-b);F.stepLever(-1);
   check(g.notch===-b,key,'全常用');
   F.setNotch(-9);F.stepLever(1);check(g.notch===-b,key,'緊急鬆軔');
   F.setNotch(0);
   const press=(code,want)=>{
     window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));
     check(g.notch===want&&!g.scOn,key,code,want,g.notch,g.scOn);
   };
   F.setNotch(n&&!speed?n:10);
   for(let i=1;i<=b;i++)press('Period',-i);
   press('Period',-b);press('Digit1',-9);press('Period',-9);
   for(let i=b;i>=0;i--)press('Comma',-i);
   press('Comma',0);
   if(speed){
     F.setNotch(0,true);
     if(T.vv==='e500'){
       check(!g.scOn&&speed===130&&D.querySelector('.inch'),key,'E500 OFF');
       const angle=__ev('e5Angle');
       g.dir=0;F.setNotch(20);check(!g.notch&&angle()===0,key,'中立聯鎖');g.dir=1;
       F.stepLever(1);check(F.notchLabel(g.notch)==='INCH'&&!g.scOn&&angle()===12,key,'吋動');
       F.stepLever(1);check(g.scTgt===5&&angle()===20,key,'最低速控');
       F.stepLever(-1);check(F.notchLabel(g.notch)==='INCH',key,'退至吋動');
       F.setNotch(140);check(g.scTgt===130&&angle()===82,key,'速控上限');
     }else if(key==='r200'){
       check(g.scOn&&g.scTgt===0,key,'R200 零速');
       for(const want of [5,25,35,45,60,75,100,110]){F.stepLever(1);check(g.scTgt===want,key,'R200 預設速控',want,g.scTgt);}
     }else check(g.scOn&&g.scTgt===0&&F.notchLabel(0)!=='OFF',key,'零速');
     F.setNotch(0);check(!g.scOn&&F.notchLabel(0)==='OFF',key,'切斷');
     const half=key==='r200'?60:Math.round(speed/20)*10;F.setNotch(half);check(g.scMode&&g.scTgt===half&&F.handlePower()===half/speed,key,'半開');
     F.scToggle();
     check(!g.scMode&&!g.notch&&!g.scOn,key,'切換跨接');
     if(n)check(D.children.length===n+b+2,key,'切回油門段數',ctl());
   }else{
     F.scToggle();check(!g.scMode,key,'速控誤開');
   }
   F.setNotch(n||37.5);
   check(n?g.notch===n:F.handlePower()===.375,key,F.handlePower());
   F.setNotch(999);check(F.handlePower()===1,key,'滿開');
 }
 return entries.length;
}"""

BENCH = """()=>{
 const g=__g(),F=__fn,types=__TR(),air=__ev('airInit'),p=F.STOPS()[0].pos+1500;
 __ev('avgGrade=()=>0;sigUpdate=()=>999;itlStep=()=>{};rtStep=()=>true;annSens=()=>{};r3Rail=()=>{};NEUTRAL=[]');
 function check(ok,...q){if(!ok)throw Error(q.join(' '))}
 function start(key,v,sc=true){
   const T=types[key];
   Object.assign(g,{T,clock:39000,pos:p,v:v/3.6,notch:0,doors:false,atIdx:-1,atpN:0,atp:false,
     tr:0,br:0,air:T.air?air(T):null,grade:0,dir:1,tBd:0,prevTB:0,bq:[],edb:0,
     scMode:sc,scOn:false,e5Dyn:false,inchCut:false,scTgt:0,scI:0,scPv:v/3.6,scA:0,xev:[],passes:[],lamp:null,
     rainBase:0,rain:0,neut:false,neutralSpan:false,vcbT:0,sg:null,boot:null,dep:null,shunt:false,
     lights:2,wt:null,ovt:null,onc:null,onc2:null,k:1,annNextAt:0,paused:false,done:false});
   F.la().fill(255);
 }
 function go(dt){for(let j=0;j<Math.round(dt/.02);j++){g.pos=p;F.update(.02)}}
 const kph=()=>g.v*3.6,data=[];
 for(const key of ['local','semi','emu500','emu600','emu700','taroko','puyuma','express','pp500','chukuang']){
   start(key,40);
   F.setNotch(80);go(125);
   const top=kph();check(Math.abs(top-80)<1.5,key,'設定 80',top);
   F.setNotch(40);go(120);check(Math.abs(kph()-40)<1.5,key,'設定 40',kph());
   data.push([key,+top.toFixed(2),+kph().toFixed(2)]);
   start(key,40,false);F.setNotch(37.5);go(15);
   check(Math.abs(g.tr-.375)<.004,key,'牽引力',g.tr);
   if(types[key].vv==='e500'){
     start(key,0);F.setNotch(1);go(12);
     check(kph()>5&&kph()<10&&g.inchCut,key,'吋動出力或切斷',kph(),g.inchCut);
     g.v=1;go(6);check(g.tr<.01,key,'未回 OFF 又起動');
     F.setNotch(0);F.setNotch(1);go(1);check(g.tr>.01,key,'回 OFF 再起動');
     start(key,40,false);const toggle=__ev('e5Electric');
     toggle();F.setNotch(60);go(4);
     check(g.e5Dyn&&g.edb>.5&&g.tr===0&&kph()<40,key,'手動電軔失效');
     toggle();check(g.e5Dyn,key,'把手未回 OFF 解除聯鎖');
     g.neut=true;go(.02);check(!g.edb,key,'斷電後仍有電軔');
     F.setNotch(0);toggle();check(!g.e5Dyn,key,'回 OFF 未解除聯鎖');
   }else{
     start(key,40);F.setNotch(0,true);go(85);
     check(!g.v&&g.scOn,key,'設定零速',kph());
   }
 }
 // 用 TCMS 畫面上的按鍵切模式。確認馬達隔離、電軔補償與陣列讀值一起變動。
 const tc=__ev('tcxS'),mot=__ev('tcxMot'),md=__ev('tcxMd');
 const choose=__ev(`i=>{
   tcxS().pg='md';tcxDraw(640,480);
   const b=TCX.B.find(b=>b.id==='o'+i);
   if(!b||!tcxPress((b.x+b.w/2)/640,(b.y+b.h/2)/480))throw Error('無操作模式鍵 '+i)
 }`);
 for(const key of ['local','semi','express']){
   function trial(command,count,edx=false){
     start(key,70);
     g.tcx=null;
     const s=tc();
     s.edx=edx;
     for(let j=1;j<=count;j++)s.iso[(key==='express'?'2_':'1_')+j]=true;
     F.setNotch(command);go(3);
     return {v:kph(),air:g.airBrake,elec:g.electricBrake,m:mot(),amp:g.amp,n:s.nm};
   }
   const full=trial(120,0),less=trial(120,4),n=key==='local'?16:key==='semi'?20:24;
   check(full.n===n&&less.m===1-4/n&&less.v<full.v&&less.v>70,key,'隔離牽引力');
   // 直接核對第一個物理步的出力比，避免同一個隔離係數被乘了兩次。
   function force(count){
     start(key,40,false);
     g.tcx=null;const s=tc();
     for(let j=1;j<=count;j++)s.iso[(key==='express'?'2_':'1_')+j]=true;
     F.setNotch(100);g.tr=1;
     const before=g.v;go(.02);
     return (g.v-before)/.02+__ev('resist(40)')+.004;
   }
   check(Math.abs(force(4)/force(0)-(n-4)/n)<1e-6,key,'隔離出力比');
   const a=trial(-7,0),b=trial(-7,4),c=trial(-7,0,true);
   check(a.elec>b.elec&&b.elec>0&&a.air<b.air&&b.air<c.air&&!c.elec,key,'電軔與氣軔分配');
   check(a.amp<b.amp&&b.amp<c.amp&&Math.abs(a.v-b.v)<1e-6&&Math.abs(a.v-c.v)<1e-6,key,'隔離減速與回送');
 }
 function mode(i){
   start('semi',0);g.tcx=null;tc();choose(i);
   const want=['速度控制','牽引力控制','EO','BP'][i];
   check(md()===want&&g.scMode===(i===0)&&!g.scOn,'TCMS 模式',want);
   if(i>1){
     F.scToggle();check(!g.scMode&&md()===want,'C 誤切換',want);
     g.v=5;choose(0);check(md()===want,'行駛中退出備用',want);
   }
   g.v=70/3.6;F.setNotch(-1);go(3);
   const r=[g.br,g.electricBrake,g.amp];
   g.v=0;choose(0);
   check(md()==='速度控制'&&g.scMode&&g.notch===-1,'切回速控未保留軔位',want);
   return r;
 }
 const [speed,effort,eo,bp]=[0,1,2,3].map(mode);
 check(speed[1]>0&&effort[1]===0&&eo[1]===0&&bp[1]===0,'模式電軔');
 check(eo[0]>.98&&bp[0]<effort[0]&&Math.abs(effort[0]-1/7)<.005,'EO 全常用與 BP 遲滯');
 start('express',0);F.stepLever(1);check(g.scOn&&g.scTgt===0,'EMU3000 零速');
 F.stepLever(1);check(g.scTgt===5,'EMU3000 起動刻度');
 g.stop30=true;F.setNotch(100);go(.1);
 check(g.notch===-9&&!g.pwr&&g.ebOn,'三合一開關未鎖定');
 g.stop30=false;
 start('express',0);for(const v of [0,5,10,20,30]){F.stepLever(1);check(g.scTgt===v,'EMU3000 擋位',g.scTgt)}
 for(const v of [20,10,5,0]){F.stepLever(-1);check(g.scTgt===v&&g.scOn,'EMU3000 降擋',g.scTgt)}
 start('local',0);for(const [v,want] of [[97.3,100],[86,90],[4,0],[133,130]]){F.setNotch(v);check(g.scTgt===want,'速控不在擋位',g.scTgt)}
 start('puyuma',130);F.setNotch(25);go(3);
 check(g.airBrake>0&&g.electricBrake>0,'普悠瑪高速合成制動');
 go(13);check(g.airBrake<.01&&Math.abs(g.electricBrake-.58)<.01,'普悠瑪中速電軔');
 F.setNotch(0);go(8);check(g.br<.005&&!g.scOn,'OFF 仍煞車');
 start('semi',40);F.setNotch(140);F.la().fill(90);F.la().fill(55,F.seg(p)+150);
 go(.7);check(g.scTgt===140&&g.tr>.6&&!g.atp,'預先偷減速',g.tr);
 F.la().fill(39);go(.1);
 check(g.scTgt===140,'速控目標被速限改掉',g.scTgt);
 F.la().fill(25);go(.1);check(g.atp&&g.scTgt===140,'超速未交 ATP');
 return data;
}"""


def run():
    with sync_playwright() as pw:
        browser, pg, errors = launch(pw,844,390,is_mobile=True,has_touch=True)
        try:
            pg.evaluate('window.AudioContext=window.webkitAudioContext=undefined')
            pg.evaluate(START,['4003','suao','f','蘇澳','頭城','w',True])
            pg.evaluate("()=>{__g().paused=false;document.activeElement.blur()}")
            for key,n in [('s',0),('z',10),('Shift+z',20),('Shift+a',10),('=',20),('a',10),('q',0),('q',-1),
                          ('1',-9),('.',-9),(',',-7),(',',-6),('.',-7),('s',0),(',',0),
                          ('z',10),(',',10),('.',-1),(',',0),('z',10),('Control+.',10)]:
                pg.keyboard.press(key)
                assert pg.evaluate('__g().notch')==n, (key,n,pg.evaluate('__g().notch'))
            pg.keyboard.press('s')
            # 靠近下緣的三處原會依序誤按逆轉機、電笛和空笛。
            # 各次先點 0，再確認 140 的按下位置及實際目標，排除前次殘值。
            pg.evaluate("document.addEventListener('pointerdown',e=>window.lastHit=e.target.id,true)")
            for w,h in [(390,844),(568,263),(667,292),(844,390)]:
                pg.set_viewport_size(dict(width=w,height=h))
                pg.wait_for_function(
                    "h=>Math.abs(parseFloat(document.getElementById('ctrl').style.getPropertyValue('--panel-height'))-h)<1",
                    arg=h,polling=50)
                speed=pg.locator('#lever .range').bounding_box()
                x=speed['x']+speed['width']/2
                for dx in [-32,0,32]:
                    for offset,target in [(1,0),(speed['height']-1,140)]:
                        pg.touchscreen.tap(x+dx,speed['y']+offset)
                        hit=pg.evaluate('[window.lastHit,__g().scOn,__g().scTgt]')
                        assert hit==['lever',True,target],(w,h,dx,target,hit)
                off=pg.locator('#lever .n').bounding_box()
                pg.touchscreen.tap(x,off['y']+off['height']/2)
                assert pg.evaluate('[__g().scOn,__g().notch]')==[False,0]
            pg.keyboard.press('c')
            assert not pg.evaluate('__g().scMode')
            box=pg.locator('#lever .range').bounding_box()
            pg.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']*.5)
            assert abs(pg.evaluate('__g().notch')-50)<3
            print('把手車型',pg.evaluate(SWEEP))
            print('速控收斂',pg.evaluate(BENCH))
            pg.evaluate(START,['272','taitung','r','蘇澳新','花蓮','w',True])
            pg.evaluate("()=>{__g().paused=false;__g().dir=1;document.activeElement.blur()}")
            pg.keyboard.press('s')
            pg.keyboard.press('z')
            assert pg.evaluate("__fn.notchLabel(__g().notch)")=='INCH'
            pg.keyboard.press('z')
            assert pg.evaluate("__g().scTgt")==5
            speed=pg.locator('#lever .range').bounding_box()
            x=speed['x']+speed['width']/2
            pg.touchscreen.tap(x,speed['y']+speed['height']-1)
            assert pg.evaluate("__g().scTgt")==130
            inch=pg.locator('#lever .inch').bounding_box()
            pg.touchscreen.tap(x,inch['y']+inch['height']/2)
            assert pg.evaluate("__fn.notchLabel(__g().notch)")=='INCH'
            pg.keyboard.press('c')
            pg.evaluate("__g().v=10")
            rev=pg.locator('#bRev').bounding_box()
            pg.touchscreen.tap(rev['x']+rev['width']/2,rev['y']+rev['height']/2)
            assert pg.evaluate('__g().e5Dyn')
            pg.keyboard.press('f')
            assert not pg.evaluate('__g().e5Dyn')
            print('272 次速控及電軔位觸控正常')
            assert not errors,errors[:4]
        finally:
            browser.close()


if __name__=='__main__':
    run()
