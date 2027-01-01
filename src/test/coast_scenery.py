"""以 DBG 版核對海線三處實體雙黃、聯鎖及鶯歌、新豐與新竹站外支線。"""
from pathlib import Path
import sys,json
from west_clearance import SCAN
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'H'))
from t import START,launch,sync_playwright

CHECK="""()=>__ev(`(()=>{
  const assert=(v,...msg)=>{if(!v)throw Error(msg.join(' '))};
  const medium=W3.sigs().S.filter(s=>s.medium);
  assert(medium.length===3,'機位',medium.length);
  const sec=sgSec();
  for(const s of medium){
    const {pos,end,name}=s.medium,i=sec.findIndex(r=>Math.abs(r.z0-end)<.1);
    assert(i>=0&&s.ty==='dw'&&SIGP.some(z=>Math.abs(z-pos)<.1),'號誌未對齊',name);
    assert(pos>sec[i].hp&&pos<sec[i].hp+10,'單線等待點',name);
    assert(Math.abs(R3.map.t2p(s.s)-pos)<.1,'控制點',name);
    G.pos=pos-400;G.v=12;G.dir=1;G.pre=null;
    G.sg={own:-1,wait:{s:sec[i]}};
    assert(r3Asp(s,null)==='R','交會',name);
    G.sg={own:i,wait:null};
    assert(r3Asp(s,null)==='YY','本車進路',name);
    G.pre={pos:pos+3,len:150};
    assert(r3Asp(s,null)==='R','前車',name);
    G.pre=null;
    assert(coastApproach()>60&&coastApproach()<100,'接近',name);
    G.pos=pos-3;
    assert(coastApproach()===60,'介入',name);
    for(const a of [LIM,LIMP,LIMT,LIMPP,LIMF,LIMO]){
      assert(limitAt(pos+1,0,a)<=60,'進入',name);
      assert(limitAt(end+G.T.len-1,G.T.len,a)<=60,'早解',name);
      assert(limitAt(end+G.T.len+14,G.T.len,a)>60,'晚解',name);
    }
  }
  return medium.map(s=>s.s);
})()`)"""
with sync_playwright() as pw:
 b,p,errors=launch(pw,844,390)
 try:
  p.evaluate('window.__keep=1;W3.draw=()=>{}')
  p.evaluate(START,['sea','f','local','基隆','彰化','day','clear'])
  print('逆行',p.evaluate(CHECK))
  for tileId,name,minimum in [(298,'鶯歌',150),(317,'新豐',60),(321,'北新竹',180),(322,'新竹',65)]:
   tile=json.loads((Path(__file__).resolve().parents[1]/f'H/site/t/w{tileId}.json').read_text())
   rails=tile['extra']
   if tileId==321:
    assert len(rails[0][1])>=minimum and len(rails[1][1])>=minimum
    assert rails[0][0][-2:]==rails[1][0][-2:]==rails[2][0][:2]
    seam=[round(x+y,2) for x,y in zip(rails[2][0][-2:],tile['o'])]
    targets=rails[:3]
   elif tileId==322:
    assert seam==[round(x+y,2) for x,y in zip(rails[0][0][:2],tile['o'])]
    targets=rails[:1]
   else:targets=[max(rails,key=lambda v:len(v[1]))]
   assert len(targets[0][1])>=minimum
   for rail in targets:
    count,hits=p.evaluate(SCAN,[tileId,'C',rail])
    assert not hits,(name,hits[:10])
    print(name,'站外含支線斷面',count)
  p.evaluate("()=>__ll('sea~r')")
  assert p.evaluate("()=>__ev('CUR.coastMedium.length')")==0
  assert not errors,errors[:3]
 finally:b.close()
