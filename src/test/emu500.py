"""DBG 版，逐車核對優化編組、門片、吊環、中英站名及控制行程。"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'H'))
from t import START, launch, sync_playwright

CHECK = """()=>{
  const {train, TR_}=W3._(), {X5}=W3.e5t(), {in8,SW8}=W3.e8t();
  const F=__fn,G=__g(),self=__ev('r3Self()'),N=G.T.cars;
  const check=(ok,...s)=>{if(!ok)throw Error(s.join(' '))};
  const o={self,run:true,v:0,ext:5};
  const info=()=>{window.o5=o;__ev('emu5Info(window.o5)');o.in8=__ev('e8In()')};
  info();
  const r=train('me',self.key,self);
  const tick=()=>{info();in8(r,o);X5.tick(r,self.l5);return W3.e5t().IN5.userData};
  check(r.cars.length===N,'車數',N,r.cars.length);
  const counts={EMC:[42,12],EP:[42,10],ET:[27,7],EM:[42,12]},rows=[];
  const ids=new Set();
  for(let i=0;i<N;i++){
    o.ext=i+5;
    const u=tick(),c=r.cars[i],d=c.userData,n=r.k5==='S'?i+1:N-i,t=X5.types[(n-1)%4];
    check(d.t5===t&&d.car5===n&&u.pn===d.set5,'錯節',i);
    check(d.set5>=556&&d.set5<=570&&d.set5===(n>4?self.l5.set2:self.l5.set),'組號',n);
    check(d.coupled===(N===8&&(n===4||n===5)),'聯掛',n);
    check(u.layout.count===counts[t][0]&&u.layout.priority===counts[t][1],'席數',n,u.layout.count,u.layout.priority);
    check(u.layout.spaces.length===(t==='ET'?2:0),'輪椅',t);
    check(u.page.split('|')[2],'缺英文',n,u.page);
    check(c.children.find(x=>x.name==='sh').visible===false,'車內簡化座椅未隱藏');
    check(c.children.filter(x=>x.name==='dr').length===4,'門片組');
    ids.add(d.set5);rows.push([n,t,d.set5,u.layout.count,u.layout.priority]);
  }
  check(ids.size===N/4,'兩組號碼重複');
  const stops=Object.values(F.LINES()).flatMap(v=>v.sta||[]);
  check(stops.length>0&&stops.every(a=>/[A-Za-z]/.test(a[1])),'缺英文站名');
  const s=G.sched.find(x=>x.st.i===G.atIdx),side=s.st.side;
  const orig=[G.clock,G.dOpen,G.closeDone,G.dwellEnd];
  let samples=0;
  for(const sd of ['L','I'])for(const opening of [true,false]){
    s.st.side=sd;
    const [a,b]=__ev('drWin('+opening+')');
    for(const fraction of [0,.5,1]){
      const elapsed=a+(b-a)*fraction;
      G.closeDone=!opening;
      G.dOpen=G.clock-(opening?elapsed:12);
      G.dwellEnd=G.clock+__ev('khL()+closeRecDur()')-(opening?-12:elapsed);
      const amount=opening?fraction:1-fraction;
      for(let i=0;i<4;i++){
        o.ext=i+5;
        const u=tick(),c=r.cars[i],e=(sd==='I'?-1:1)*(c.userData.flip?-1:1);
        for(const m of c.children.filter(m=>m.name==='dr')){
          const q=m.userData,inner=u.LV[q.e+','+q.s],target=e===q.e?q.s*.6*amount:0;
          check(Math.abs(m.position.z-target)<1e-6&&Math.abs(inner.position.z-target)<1e-6,'門片',sd,opening,fraction,i);
          samples++;
        }
      }
    }
  }
  s.st.side=side;[G.clock,G.dOpen,G.closeDone,G.dwellEnd]=orig;
  const old=G.clock;
  for(let i=0;i<12;i++){G.clock+=.05;o.v+=.04;tick()}
  const swing=()=>SW8.s.map(s=>s.value.toArray());
  const moved=swing();
  check(moved.some(v=>Math.abs(v[1])>.001),'吊環未擺動');
  o.run=false;G.clock+=.05;tick();
  check(JSON.stringify(moved)===JSON.stringify(swing()),'暫停時仍擺動');
  G.clock=old;o.run=true;
  const set=F.setNotch;
  for(const n of [0,-1,-2,-3,-4,-5,-6,-7,-9,0]){set(n);check(G.notch===n,'軔位',n)}
  // 實車刻度：OFF、INCH、10～110，中間可停在任意位置
  for(const [v,w] of [[1,5],[5,5],[10,10],[77,77],[110,110],[140,110],[0,0]]){
    __ev('ctrl5.command('+v+')');check(G.scMode&&G.scTgt===w,'速控',v,G.scTgt);
  }
  const lever=document.getElementById('lever'),drum=lever.querySelector('.sc5');
  check([...drum.children].map(x=>x.textContent).join()==='INCH,10,20,30,40,50,60,70,80,90,100,110','刻度');
  check([...lever.children].map(x=>x.dataset.n).join()==='1,0,-1,-2,-3,-4,-5,-6,-7,-9','軔位順序');
  const seen=[];
  for(let i=0;i<5;i++){__ev("ctrl5.key('KeyZ')");seen.push(G.scTgt)}
  for(let i=0;i<5;i++){__ev("ctrl5.key('KeyA')");seen.push(G.scTgt)}
  check(seen.join()==='5,10,15,20,25,20,15,10,5,0','鍵盤刻度',seen.join());
  const box=drum.getBoundingClientRect(),pick=f=>{__ev('ctrl5.pick({clientY:'+(box.top+box.height*f)+'})');return G.scTgt};
  check(pick(.01)===5&&pick(.999)===110&&Math.abs(pick((7+.5)/12)-70)<2,'點選刻度');
  __ev('scToggle();ctrl5.command(43)');
  check(!G.scMode&&G.scTgt===0&&Math.abs(G.notch/5-.43)<1e-6,'牽引比例');
  __ev('scToggle()');set(-7);
  const panel=document.getElementById('bTC');
  check(panel.textContent==='車況','模擬車況標題',panel.textContent);panel.click();
  for(const id of ['door','brake','trac','main']){
    const b=document.querySelector('#tcms [data-t="'+id+'"]');check(b,'找不到車況頁',id);b.click();
  }
  panel.click();
  check(!document.getElementById('tcms').offsetWidth,'關閉車況');
  // 駕駛台：把手方向、車號、輛數、燈義
  o.ext=0;const eng=__ev('emu5Cab()');
  check(eng===(r.k5==='S'?'EMC'+self.l5.set:'EM'+(N>4?self.l5.set2:self.l5.set)),'駕駛台車號',eng);
  // 車下閥件左右：電車在駕駛方向右側，拖車在另一側
  check(X5.valve.EMC[0]===-1&&X5.valve.EM[0]===-1&&X5.valve.ET[0]===1,'分配閥側');
  W3.resetTrip();
  check(!TR_.size&&!W3.e5t().IN5,'離開遊戲未卸載');
  return {rows,stops:stops.length,samples,moved};
}"""

# 駕駛台實際繪製後再核對，與車外檢查分開跑
CAB = """()=>{
  const G=__g(),set=__fn.setNotch,check=(ok,...s)=>{if(!ok)throw Error(s.join(' '))};
  __step(4,16);const root=W3.cab._scr()[0].M.parent,at=n=>root.getObjectByName(n);
  const main=()=>{__step(1,16);return at('e5Main').rotation.x},brake=()=>{__step(1,16);return at('e5Brake').rotation.z};
  const M=[];for(const v of [0,5,10,60,110]){__ev('ctrl5.command('+v+')');M.push(main())}
  check(M.every((v,i)=>!i||v>M[i-1]),'電門往司機側為加速',M);
  check(Math.abs((M[4]-M[3])/(M[3]-M[2])-1)<.01,'刻度等距',M);
  const B=[];for(const n of [0,-1,-2,-3,-4,-5,-6,-7,-9]){set(n);B.push(brake())}
  check(B.every((v,i)=>!i||v>B[i-1]),'司軔閥逆時針為緊軔',B);
  set(-7);for(const n of ['e5A0','e5P0','e5P1','e5B0','e5B1'])check(at(n),'缺錶針',n);
  check(W3.cabNo===__ev('emu5Cab()')&&W3.cabN===G.T.cars,'駕駛台車號');
  return {main:M.map(v=>+v.toFixed(3)),brake:B.map(v=>+v.toFixed(3)),no:W3.cabNo};
}"""

if __name__ == '__main__':
    with sync_playwright() as pw:
        for ty,d,a,z in [('emu500','f','岡山','高雄'),('emu500s','r','高雄','岡山')]:
            browser,page,errors=launch(pw,568,320,is_mobile=True,has_touch=True)
            try:
                assert page.evaluate(START,['south',d,ty,a,z,'day','clear'])=='none'
                print(ty,page.evaluate(CAB),flush=True)
                page.evaluate("W3.draw=()=>{}")
                print(ty,page.evaluate(CHECK),flush=True)
                assert not errors, errors[:3]
            finally:
                browser.close()
