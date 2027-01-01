// 西部幹線。兩股各自從圖資取弧長，在相同斷面上對里程，車站、道口、隧道共用此索引。
const westCode=id=>({north:'M',sea:'C',cheng:'L'})[(id||'').split('~')[0]];
const inWestCore=s=>s>=672000&&s<710400;
// 切／復牌中點所在的軌道斷面（推定），校正依據及誤差見 verification/limits。
// 只用來定位絕緣段，不能把路旁變電站、併桿、司機台位置當作斷電點。
const WEST_PHASE={
  桃園站東南:721960,內壢站北:728850,富岡站東:749430,新竹站北:770310,
  豐富站南:804770,三義站北:823250,豐原站北:844387,臺中站南:862220,
  後龍站南:808050,通霄站南:828470,臺中港站南:851650,大肚站北:868820
};
const westData=window.R3WEST={};
function joinWest(code){
  const A=R3.DA,{K,M,C,L}=A.west,tail=A.west[code],solo=code==='L';
  if(solo)return {...A,...L,tn:[],code,first:380};
  const head=s=>s<C.start,coast=code==='C';
  const core=a=>a.filter(r=>inWestCore(r[0]));
  const merge=(k,shared)=>K[k].concat(shared,coast?M[k].filter(row=>head(row[0])):[],tail[k]);
  const coreStations=A.st.filter(x=>inWestCore(x.S[0])).map(x=>({...x,en:x.en||LINES.north.sta.find(s=>s[0]===x.n)?.[1]}));
  const st=K.st.concat(coreStations,coast?M.st.filter(x=>head(x.s)):[],tail.st);
  const nf={s0:K.nf.s0,st:40,n:[]};
  for(let s=nf.s0;s<=tail.SL+39.999;s+=nf.st){
    const src=s<K.SL?K:s<M.start?A:coast&&s<C.start?M:tail;
    nf.n.push(trackN(s,src));
  }
  const slopes=[];
  for(let i=0;i<RP15.length-1;i+=4){
    const a=RP15[i],b=RP15[Math.min(i+4,RP15.length-1)];
    if(b[0]>K.SL&&a[0]<M.start)slopes.push([Math.max(a[0],K.SL),Math.min(b[0],M.start),
      +((b[1]-a[1])*1000/(b[0]-a[0])).toFixed(1)]);
  }
  return {...A,code,first:277,st,nf,SL:tail.SL,NL:tail.NL,mt:merge('mt',core(A.mt)),
    br:merge('br',core(A.br)),xr:merge('xr',core(A.xr)),cv:merge('cv',core(CV15)),
    grades:merge('grades',slopes),tn:core(A.tn),single:tail.single};
}
function westSetup(){
  for(const code of ['M','C','L']){westData[code]=joinWest(code);westSides(code)}
  const N=LINES.north,C=LINES.sea,i=N.sta.findIndex(q=>q[0]==='竹南'),km=N.sta[i][2];
  const shifted=key=>N[key].filter(q=>q[0]<km).map(q=>q.slice())
      .concat(C[key].filter(q=>q[0]>0).map(([s,...rest])=>[+(s+km).toFixed(3),...rest]));
  C.name='縱貫線北段＋海岸線（海線）｜基隆 → 彰化';
  C.sta=N.sta.slice(0,i).map(q=>q.slice()).concat(C.sta.map(q=>{
    const r=q.slice();r[2]=+(km+q[2]).toFixed(3);return r;
  }));
  for(const key of ['neutral','sights'])C[key]=shifted(key);
  C.lims=N.lims.filter(([s])=>s<km).map(q=>q.slice())
    .concat(C.lims.filter(([s])=>s>0).map(([s,e,v])=>[s+km,e+km,v]));
  // 舊版海線末段的示意 60 在舊終點以外，按原彰化站北同一個接點還原。
  C.lims[C.lims.length-1][0]=C.sta.at(-1)[2]-.7;
  const [a,b]=westData.L.st;
  LINES.cheng={name:'成追線｜追分 → 成功',seed:2817,k0:0,
    sta:[[a.n,a.en,0,1],[b.n,b.en,+((b.s-a.s)/1000).toFixed(3),1]],
    lims:[],neutral:[],terrain:[[0,0]],farBase:.03};
  LINE_ORDER.splice(LINE_ORDER.indexOf('sea')+1,0,'cheng');
  for(const id of ['north','sea','cheng']){
    const line=LINES[id];
    LN3.add(id);LN3.add(id+'~r');
    line.structs=[];line.semi=[];line.depots=[];line.par=[];line.zones=[];line.far=[];line.mid=[];
    line.tight=[];line.fcurves=[];line.hsr=null;
    line.curves=[];line.tunnels=[];line.bridges=[];
    // 地下共用段採同一套實體曲線與號誌，不能再疊加舊 2D 大範圍示意值。
    line.lims=line.lims.filter(([l])=>l<6||l>43);
  }
}
function westProject(base){
  const F=LINES[base],D=R3.D=westData[westCode(base)],Z=F.sta.at(-1)[2];
  const byName=new Map(D.st.map(v=>[v.n,v]));
  const marks=[];
  for(const rev of [false,true]){
    const id=base+(rev?'~r':''),L=LINES[id],k=rev?'N':'S',sgn=rev?-1:1;
    L.sta0=L.sta.map(s=>s.slice());
    const stations=()=>L.sta.map(([n,,km])=>({n,pos:OFF+km*1000}));
    const ref=r3Map(k,stations()),x0=ref.pl[L.sta[0][0]].x;
    const shared=LINES['taitung'+(rev?'~r':'')].sta;
    L.sta=L.sta.map(s=>{
      const row=byName.get(s[0]),face=row.side?.[+rev]||shared.find(u=>u[0]===s[0])?.[4]||'L';
      return [s[0],s[1],+((ref.pl[s[0]].x-x0)/1000).toFixed(5),s[3],face,''];
    });
    L.k2=L.sta.map((s,i)=>[s[2],L.sta0[i][2]]);L.span=L.sta.at(-1)[2];
    // 顯示營業公里和 3D 實際里程各自插值，順行固定物取 N 股的實際位置。
    // x0 是 r3Map 綁在 pos-42 的停車參考點。以實際映射反算，避免地標整體偏移 42 m。
    const map=r3Map(k,stations()),km=t=>(map.t2p(t)-OFF)/1000,P=s=>km(rev?r3TN(s):s);
    const ends=(a,b)=>rev?[P(b),P(a)]:[P(a),P(b)];
    const byStart=(a,b)=>a[0]-b[0];
    const local=nominal=>{
      const v=rev?Z-nominal:nominal;
      let i=0;
      while(i<L.k2.length-2&&L.k2[i+1][1]<v)i++;
      const [p,l]=L.k2[i],[q,r]=L.k2[i+1];
      return p+(q-p)*(v-l)/(r-l);
    };
    if(!rev){
      function neutralS(u){
        // 營業公里以站中心插值，不能拿車頭停點當中心，再減去舊 50 m 模型的半長。
        let i=0;
        while(i<F.k2.length-2&&F.k2[i+1][1]<u)i++;
        const a=D.st[i].S,b=D.st[i+1].S,x=(a[0]+a[1])*.5,y=(b[0]+b[1])*.5;
        return x+(y-x)*(u-F.k2[i][1])/(F.k2[i+1][1]-F.k2[i][1]);
      }
      for(const [u,n] of F.neutral||[]){
        // 共線段沿用同一組實體 S。無法定位的其餘區間才從原遊戲營業公里換算。
        const s=WEST_PHASE[n]??neutralS(u);
        if(!inWestCore(s))marks.push([s,n]);
      }
      if(base!=='cheng')marks.push(...NZC.filter(([s])=>inWestCore(s)));
      F.westBands=F.lims.map(([l,r,v])=>[map.p2t(OFF+local(l)*1000),map.p2t(OFF+local(Math.min(r,Z+1))*1000),v]);
      F.westSights=F.sights||[];
    }
    L.lims=F.westBands.map(([a,b,v])=>[...ends(a,b),v]).sort(byStart);
    L.sights=F.westSights.map(([p,n])=>[local(p),n]).sort(byStart);
    L.neutral=marks.map(([s,n])=>[P(s),n]).sort(byStart);
    L.xr=D.xr.map(([s,n])=>km(rev?D.NL-n:s)).sort((a,b)=>a-b);
    L.tunnels=D.mt.map(([a,b,t,n])=>[...ends(a,b),n||'隧道',t==='shed'?'shed':undefined,1]).sort(byStart);
    L.bridges=D.br.filter(([a,b])=>b-a>=20).map(([a,b])=>{
      const [v,w]=ends(a,b);return [v,w-v,b-a>2000?'高架段':'橋'];
    }).sort(byStart);
    L.curves=D.cv.map(([a,b,r,d])=>{
      const [v,w]=ends(a,b);return [v-.035,Math.max(.02,w-v-.07),r,sgn*d];
    }).sort(byStart);
    L.terrain=[[-99,0],...D.grades.map(([a,b,g])=>[P(rev?b:a),sgn*g])].sort(byStart);
    L.single=D.single.length>0;L.dbl=[];
    let prev=-99;
    for(const [a,b]of D.single.map(([a,b])=>ends(a,b)).sort(byStart)){
      L.dbl.push([prev,a]);prev=b;
    }
    L.dbl.push([prev,L.span+10]);
  }
  R3.D=R3.DA;
}

// 保留原班次的到開欄。實際跨線時選共同停靠站切換場景，避免以 0 秒的通過點當月台。
function westService(r,legs,X){
  const ids=legs.map(q=>q[0].split('~')[0]),coast=ids.includes('sea');
  if(!coast&&!ids.includes('north'))return false;
  const shared=new Set(LINES.taitung.sta.map(q=>q[0]));
  const eastern=ids.includes('northlink')||ids.includes('taitung')||ids.includes('suao');
  const base=coast?'sea':'north',order=LINES[base].sta.map(q=>q[0]);
  if(eastern&&!X.some(([n])=>order.includes(n)&&!shared.has(n)))return false;
  const from=X[0][0],to=X.at(-1)[0],path=[];
  function add(line,a,b){
    if(a===b)return;
    const stops=LINES[line].sta,reverse=stops.findIndex(s=>s[0]===a)>stops.findIndex(s=>s[0]===b);
    const id=line+(reverse?'~r':''),prev=path.at(-1);
    if(prev&&prev[0]===id&&prev[2]===a)prev[2]=b;
    else path.push([id,a,b]);
  }
  // 成追線的舊分段在兩站之間多了一個沒有停留的彰化。真正停彰化的班次不進這裡。
  const fake=X.findIndex(([n,a,d],i)=>n==='彰化'&&a===d&&
    ['成功追分','追分成功'].includes(X[i-1]?.[0]+X[i+1]?.[0]));
  if(coast&&fake>0){
    const a=X[fake-1][0],b=X[fake+1][0];
    add(a==='成功'?'north':'sea',from,a);add('cheng',a,b);add(b==='成功'?'north':'sea',b,to);
    X.splice(fake,1);r[6]=X.map(q=>q.join(' ')).join(',');
  }else if(from===to&&eastern&&ids.includes('south')){
    // 環島車回到同名終點，原始分段少了第二次進入臺北的路徑。
    if(ids[1]==='south'){
      add('north',from,'彰化');add('south','彰化','枋寮');add('southlink','枋寮','臺東');add('taitung','臺東',to);
    }else{
      add('taitung',from,'臺東');add('southlink','臺東','枋寮');add('south','枋寮','彰化');add('north','彰化',to);
    }
  }else{
    // 優先在共用段最後一個確定停靠的站接線。客車時刻保持原值。
    const pivot=eastern&&['樹林','板橋','臺北','松山','南港','七堵','八堵'].find(n=>X.some(q=>q[0]===n&&q[1]!==q[2]));
    if(eastern&&!pivot)return false;
    for(let i=0;i<legs.length;i++){
      let [,a,b]=legs[i],line=ids[i];
      if(line==='northlink')line='taitung';
      if(line==='north')line=base;
      if(i===0)a=from;
      if(i===legs.length-1)b=to;
      if(pivot&&a==='八堵')a=pivot;
      if(pivot&&b==='八堵')b=pivot;
      add(line,a,b);
    }
  }
  r[5]=path.map(q=>q.join(':')).join(';');
  return true;
}

// 同一車次在相鄰兩條路線不能複製兩次。只畫本線實際共用的連續路程，
// 不可把海線過竹南之後的列車從山線直接插值到彰化。
const westShared=new Set(LINES.north.sta.slice(0,LINES.north.sta.findIndex(s=>s[0]==='竹南')+1).map(s=>s[0]));
const westCity=new Set(LINES.north.sta.slice(3,16).map(s=>s[0]));
function commonWest(p,id){
  if(p.endsWith('~r')!==id.endsWith('~r'))return null;
  const trunk=s=>/^(north|sea)(~r)?$/.test(s);
  if(trunk(p)&&trunk(id))return westShared;
  if(trunk(p)&&isTt(id)||isTt(p)&&trunk(id))return westCity;
  return null;
}
function trafficLeg(r,id){
  const legs=r[5].split(';').map(p=>p.split(':'));
  const direct=legs.find(([k])=>r3Sm(k,id));
  if(direct)return direct;
  for(const leg of legs){
    const shared=commonWest(leg[0],id);
    if(!shared)continue;
    const stop=r[6].split(',').map(x=>x.split(' ')[0]);
    const i=stop.indexOf(leg[1]),j=stop.indexOf(leg[2],i+1);
    const v=stop.slice(i,j+1).filter(n=>shared.has(n));
    if(v.length>1)return [leg[0],v[0],v.at(-1)];
  }
  return null;
}

// 以自己的方向＋線別索引進路，順行起算點因山海線長度不同，不能直接共用陣列下標。
function westSides(code){
  const d=westData[code],prefix=code==='L'?'J':code;
  for(const station of d.st){
    if(!station.type){
      for(const dir of ['r','f']){
        const key=dir+'|'+station.n,old=window.R3SIDE['T'+key];
        if(!old)continue;
        const path=old.slice();path[0]+=dir==='r'?d.NL-R3.DA.NL:0;
        window.R3SIDE[prefix+key]=path;
      }
      continue;
    }
    for(const [side,range,width,face] of station.aux){
      if(!face)continue;
      const rev=side==='R',p=rev?range.map(s=>d.NL-trackN(s,d)).reverse():range;
      const start=Math.floor(p[0]/4)*4,offsets=[];
      const blend=(s,a,b)=>{
        if(a===b)return 1;
        const t=Math.min(1,Math.max(0,(s-a)/(b-a)));return t*t*(3-2*t);
      };
      for(let s=start;s<=p[3]+4;s+=4){
        offsets.push(-Math.round(width*100*blend(s,p[0],p[1])*blend(s,p[3],p[2])));
      }
      window.R3SIDE[prefix+(rev?'r':'f')+'|'+station.n]=[start,offsets,face,1];
    }
  }
}
function westLay(n,rev){
  const d=R3.D,st=d.st.find(s=>s.n===n);
  if(!st?.type){
    const legacy=LY15[rev?'N':'S'][n];
    return legacy?layParse(legacy,false):null;
  }
  const side=st.side[+rev],left=st.aux.find(q=>q[0]==='L'),right=st.aux.find(q=>q[0]==='R');
  const row=st.side[0]==='I'?
    (left?(left[3]?'Pa':'x'):'')+'SPN'+(right?(right[3]?'bP':'x'):''):
    (left?'a':'')+'PSNP'+(right?'b':'');
  const lay=layParse(row,rev);lay.side=side;
  const aux=rev?right:left;
  if(aux?.[3]){lay.tai=-aux[2];lay.taiSide=aux[3]}
  else lay.tai=null;
  return lay;
}
