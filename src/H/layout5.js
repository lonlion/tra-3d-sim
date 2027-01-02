// EMU500 優化客室。+z 指駕駛端或廁所端。門窗中心據 573 側影推算，通行淨寬高用臺鐵優化規格。
// 1、5 車 EMC 有車長室，4、8 車 EM 有機械室，兩處均在客室隔牆外。
const X5={length:19.78,gap:.55,floor:1.15,door:[5.95,0,-5.95],half:.60,height:1.84,
 windows:[[4,1],[2,0],[-2,0],[-4,0],[-8,1]],types:['EMC','EP','ET','EM'],
 config:{
  EMC:{cab:true,a:1,tare:'42.32',room:'crew',camera:[.11,.72]},
  EP:{cab:false,a:1,tare:'39.78',room:'luggage',camera:[-.10,5.12],reverse:true},
  ET:{cab:false,a:-1,tare:'37.86',room:'accessible',camera:[.16,5.15],reverse:true},
  EM:{cab:true,a:-1,tare:'42.26',room:'machine',camera:[-.10,5.12],reverse:true}
 },
 // 車下閥件。e＝+1 為 +x 側。cocks：[標誌色, z]，w 門機、r 軔缸、y 停留軔機
 cocks(t,e){
  const w=e<0?[5.2,-6.7]:[6.7,-5.2],L=w.map(z=>['w',z]);
  if(this.config[t].cab&&e<0)L.push(['y',-4.56],['r',-4.11],['r',-3.63]);
  if(t==='EP'){if(e<0)L.push(['r',0],['r',-2.9]);else L.push(['y',-4.75])}
  if(t==='ET'&&e>0)L.push(['r',-2.4],['r',2.1],['y',8.95]);
  return L;
 },
 valve:{EMC:[-1,-3.63],EP:[-1,-1.45],ET:[1,.5],EM:[-1,-3.63]},
 spring:{EMC:[[1,-2.15],[1,-2.75]],EP:[[1,-.16],[1,-.56]],ET:[[-1,-.25],[-1,.17]],EM:[[1,.35],[1,-.35]]},
 axle:{EMC:['ESAS','SASE'],EP:['ESES','SESE'],ET:['ES-S','S-SE'],EM:['ESAS','SASE']},
 windowsOf(t){return this.config[t].cab?this.windows:[...this.windows,[8.42,2]]},
 // KASHIWA 優化編組表，含優先席共 153 席（12+10+7+12 為優先席）。
 // 橫排 [側、中心 z、朝向、座數、紅布]，縱排 [側、起點、座數、紅布]。間距、未攝得的分側為推定。
 seats(t){
  const rows=[],benches=[],spaces=[];
  for(const e of [-1,1]){
   const row=(z,d,n,red=false)=>rows.push([e,z,d,n,+red]);
   if(this.config[t].cab){
    // 先頭車縱橫混排。向駕駛端看，紅椅在畫面左邊，另一端相反。
    if(e>0)benches.push([e,6.93,2,0]); // 駕駛隔牆前，對面大件行李架
    for(const s of [-1,1]){
     benches.push([e,s>0?3.14:-4.94,4,+(e===s)]);
     for(let i=0;i<2;i++)row(s*(1.19+i*.94),s,2,!i&&e===-s);
    }
   }else{
    const n=t==='ET'&&e===1?1:2;
    for(const s of [-1,1]){
     const a=s>0?.96:-4.99,b=s>0?4.99:-.96;
     const access=t==='ET'&&s>0;
     // ET 廁所側門內留兩側淨空，與中鋼機械優化成果圖一致。
     if(access)spaces.push([e,b-1.05,b]);
     const m=access?3:4,p=(b-a-(access?1.05:0)-.72)/(m-1);
     for(let i=0;i<m;i++)row(a+.21+i*p,1,n,e<0?i===0:i===m-1);
    }
    if(t==='EP'&&e<0)benches.push([e,6.93,2,0]);
   }
   for(let i=0;i<2;i++)row(-7.45-i*1.04,1,t==='ET'&&e===1?1:2,i===0&&e>0&&!this.config[t].cab);
  }
  const count=rows.reduce((s,r)=>s+r[3],0)+benches.reduce((s,r)=>s+r[2],0);
  const priority=rows.reduce((s,r)=>s+r[3]*r[4],0)+benches.reduce((s,r)=>s+r[2]*r[3],0);
  return {rows,benches,spaces,count,priority};
 }
};
