"""DBG 路線實測。依執行中的兩向里程表核對隧道、曲線、坡度、車次與平交道。"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'H'))
from t import launch,sync_playwright

CHECK="""()=>{
 const F=__fn,L=F.LINES(),TT=__TT(),types=Object.values(__TR());
 const branch=['3754','3760','3771','3863'];
 const verified=new Set,pass=new Set,taipei=new Set,summary={};
 let legs=0,electric=0,tests=0;
 const check=(ok,...info)=>{if(!ok)throw Error(info.join(' '))};
 for(const s of __svc()){
   const row=F.ttGet(s.no);
   check(row&&row.train===s.train&&row.st===s.st&&row.label===s.label,s.no,'精選與搜尋不同');
 }
 for(const no of branch)check(Object.values(F.ttGet(no).seg).some(v=>v.includes('隆田')),no,'漏隆田');
 check(F.ttGet('1117').seg.north.join()==='基隆,苗栗','1117 全程');
 check(F.ttGet('1122').seg['north~r'].join()==='新竹,基隆','1122 順行');
 check(F.ttGet('2600').seg['cheng~r'].join()==='成功,追分'&&!F.ttGet('2600').st.includes('彰化'),'2600 成追');
 check(F.ttGet('2601').seg.cheng.join()==='追分,成功','2601 成追');
 check(F.ttGet('1').seg.taitung.at(-1)==='臺北'&&F.ttGet('2').seg['north~r'].at(-1)==='臺北','環島終點');
 const wanted=[627448.5,645771.5,667333,682250,690770,706021];
 for(const id of ['south','south~r','southlink','southlink~r','taitung','taitung~r','suao','suao~r','north','north~r','sea','sea~r','cheng','cheng~r']){
   __ll(id);
   const M=F.M(),rev=id.endsWith('~r'),line=L[id],ns=__nt();
   const P=s=>M.t2p(W3.tOf(s)),S=p=>W3.sOf(M.p2t(p)),km=x=>S(x*1000+__off());
   const st=F.STOPS();
   // 跨線時會換算起點，成追線逆行更由 2.2 往 0。物理座標仍向前遞增。
   const ends={north:[0,210.9],sea:[0,90.3],cheng:[2.2,0],south:[210.9,61.2],
     southlink:[0,98.1],taitung:[150.9,43.1],suao:[3.3,43.1]}[id.split('~')[0]];
   check(st.every((s,i)=>!i||s.pos>st[i-1].pos),id,'行駛座標');
   check(Math.abs(F.realKm(st[0].pos)-ends[+rev])<1e-6&&
     Math.abs(F.realKm(st.at(-1).pos)-ends[+!rev])<1e-6,id,'分線里程方向');
   const masked=line.tunnels.filter(([a,b])=>Math.min(km(a),km(b))>617900);
   let len=0;
   for(const [a,b,name] of line.tunnels){
     check(b>a,id,name,'隧道方向');
     // 山佳隧道在南樹林以外，畫面仍留有遠景；只有遊戲里程內會建立旗標。
     const center=(a+b)*500+__off();
     if(b-a>.12&&center>st[0].pos&&center<st.at(-1).pos)
       check(F.flag(center)&2,id,name,'隧道效果');
   }
   if(/^(taitung|suao)/.test(id)){
     for(const [a,b] of masked)len+=Math.abs(km(a)-km(b));
     check(len>32000&&len<33000,id,'頭城以北',len);
     for(const p of wanted)check(ns.some(r=>Math.abs(S((r.a+r.b)/2)-p)<1),id,p,'中性區缺漏');
   }
   if(/^taitung/.test(id)){
     const q=line.curves.find(([a,l,r])=>r===489&&Math.abs(km(a)-437200)<450);
     check(q&&Math.abs(km(q[0])-(rev?437420:436975))<1&&
       Math.abs(km(q[0]+q[1]+.14)-(rev?436975:437420))<1,id,'瑞穗曲線');
     const grades=new Set;
     for(let p=451000;p<488500;p+=200)grades.add(Math.round(10000*F.avgGrade(P(p),160)));
     check(grades.size>=15,id,'坡度太少',grades.size);
   }
   for(const T of types)for(const z of XI()){
     tests++;
     const safe=F.crossingCanRestart(T,z);
     if(T.de||T.diesel||!T.pantos.length){check(safe,T.id,'柴油車');continue}
     const front=T.len*Math.min(...T.pantos),rear=T.len*Math.max(...T.pantos);
     for(const n of ns){
       const stop=Math.min(n.b+rear-.01,z-.01);
       if(stop>=z-1300&&stop>=n.a+front){
         check(!safe,id,T.id,z,'障礙停車碰到中性區',n.name);
         electric++;
       }
     }
   }
   let count=0;
   for(const row of TT){
     const no=row[0],svc=F.ttGet(no);
     if(!svc?.seg[id])continue;
     const [from,to]=svc.seg[id],stops=F.svcStops(svc);
     check(stops?.[0].st.n===from&&stops.at(-1).st.n===to,id,no,from,to,'首末站');
     const names=stops.map(e=>e.st.n);
     for(const e of stops.slice(1,-1))check(e.arr!==e.dep,id,no,e.st.n,'通過點誤設停車');
     for(let i=1;i<stops.length;i++)check(stops[i].st.i>stops[i-1].st.i,id,no,'站序');
     const times=row[6].split(',').map(v=>v.split(' '));
     const a=times.findIndex(q=>q[0]===from),b=times.findIndex((q,i)=>i>a&&q[0]===to);
     for(const [n,t,d] of times.slice(a+1,b)){
        if(t!==d||!st.some(q=>q.n===n))continue;
        check(!names.includes(n),no,n,'通過點出現在停車表');
        if(n==='八堵')pass.add(no);
     }
     if(names.includes('臺北')&&row[1]!=='貨物'&&((row[8]??7)&1))taipei.add(no);
     verified.add(no);legs++;count++;
   }
   summary[id]=[count,line.tunnels.length,Math.round(len),ns.length];
 }
 check(verified.size===821&&legs===1159,verified.size,legs,'可駕駛路段數');
 check(taipei.size===319,'遊戲平日臺北',taipei.size);
 check(pass.has('217')&&pass.size===74,'八堵',pass.size);
 check(tests>500&&electric>=27,'平交道覆蓋不足');
 return {summary,services:verified.size,legs,taipei:taipei.size,pass:pass.size,tests,electric};
}"""

if __name__=='__main__':
    with sync_playwright() as pw:
        b,g,e=launch(pw,568,320)
        try:
            print(g.evaluate(CHECK))
            assert not e,e[:4]
        finally:
            b.close()
