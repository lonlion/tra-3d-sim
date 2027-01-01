"""DBG 版核對全數可玩路線的分線營業里程、兩向和跨線距離。"""
import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'H'))
from t import launch,sync_playwright
ref=json.loads((root/'H/ref/mileage.json').read_text())
distances={'north':210.9,'sea':215.6,'cheng':2.2,'south':250.2,'southlink':98.1,
           'taitung':150.9+79.5+90.2+43.1-3.9,'suao':93.5+43.1-3.9}
test="""id=>{
 __ll(id);
 return __ev(`(()=>{
   const A=CUR.sta,r=TRAKm.route(A);
   if(!r)throw Error(CUR.id+' '+A.slice(1).map((q,i)=>TRAKm.edge(A[i][0],q[0])?'':A[i][0]+'-'+q[0]).filter(Boolean));
   return [TRAKm.distance(A),STOPS.map((s,i)=>{
     const a=i?STOPS[i-1]:s;
     return [s.n,realKm(s.pos),realKm((a.pos+s.pos)/2),TRAKm.distance(A,a.i,i),TRAKm.label(A,s.km)];
   })];
 })()`);
}"""
with sync_playwright() as pw:
 b,p,err=launch(pw,1024,580)
 try:
  p.evaluate('W3.draw=()=>{}')
  for name,want in distances.items():
   for rev in ('','~r'):
    d,st=p.evaluate(test,name+rev)
    assert abs(d-want)<1e-6,(name,d,want)
    if rev:assert base=={n:round(k,4)for n,k,*_ in st}
    else:base={n:round(k,4)for n,k,*_ in st}
    for i,(n,x,mid,length,label) in enumerate(st):
     assert '待查' not in label and any(abs(v[n]-x)<1e-6 for v in ref.values()if n in v),(n,x)
     if not i:continue
     a=st[i-1][0]
     assert any(abs(v[a]+v[n]-2*mid)<1e-6 and abs(abs(v[a]-v[n])-length)<1e-6
                for v in ref.values()if a in v and n in v),(name,a,n,mid,length)
    print(name+rev,len(st),d,st[0][-1],st[-1][-1],flush=True)
  assert not err,err[:4]
 finally:b.close()
