// 臺鐵營業里程。僅用於顯示。物理、ATP、停車、工程公里標仍有各自的座標。
// 同一站可在多線出現，兩端站也可能共用（竹南、彰化），以相鄰站對決定線別。
window.TRAKm=(()=>{
  const edges=new Map(),routes=new WeakMap();
  for(const [line,values] of Object.entries(window.R3DATA.mileage)){
    const list=Object.entries(values);
    for(let i=1;i<list.length;i++){
      const [a,x]=list[i-1],[b,y]=list[i];
      edges.set(a+'|'+b,{line,x,y});
      edges.set(b+'|'+a,{line,x:y,y:x});
    }
  }
  const edge=(a,b)=>edges.get(a+'|'+b);
  function route(sta){
    if(routes.has(sta))return routes.get(sta);
    const parts=[],dist=[0];
    for(let i=1;i<sta.length;i++){
      const p=edge(sta[i-1][0],sta[i][0]);
      if(!p)return null;
      parts.push(p);
      dist.push(dist[i-1]+Math.round(Math.abs(p.y-p.x)*10));
    }
    const r={parts,dist};
    routes.set(sta,r);
    return r;
  }
  function distance(sta,i=0,j=sta.length-1){
    const r=route(sta);
    return r?Math.abs(r.dist[j]-r.dist[i])/10:Math.abs(sta[j][2]-sta[i][2]);
  }
  function locate(sta,k){
    const r=route(sta);
    if(!r)return null;
    let i=0;
    while(i<r.parts.length-1&&k>sta[i+1][2])i++;
    // 分界站正好在零點時，兩方向都優先顯示以該站為起點的線。
    if(i+1<r.parts.length&&Math.abs(k-sta[i+1][2])<1e-8&&r.parts[i+1].x===0)i++;
    if(i>0&&Math.abs(k-sta[i][2])<1e-8&&r.parts[i-1].y===0)i--;
    const {line,x,y}=r.parts[i],a=sta[i][2],b=sta[i+1][2];
    const u=Math.max(0,Math.min(1,(k-a)/(b-a)));
    return {line,km:x+u*(y-x)};
  }
  function label(sta,k){
    const q=locate(sta,k);
    if(!q)return '待查';
    const m=Math.round(q.km*1000);
    return q.line+' K'+Math.floor(m/1000)+'+'+String(m%1000).padStart(3,'0');
  }
  return {edge,route,distance,locate,label};
})();
