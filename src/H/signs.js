// ============= 電車線（照隆田、柳營、二水實拍的懸臂與桿子） =============
// 接觸線高：站內 5.0、站間 4.75、平交道 5.4
function wireH(t){const X=t.XG.map(g=>g.s),P=LI.st.map(s=>s.S);return S=>{let h=4.75;for(const[a,b]of P){const d=S<a?a-S:S>b?S-b:0;if(d<120)h=Math.max(h,5-.25*d/120)}for(const x of X){const d=Math.abs(S-x);if(d<130)h=Math.max(h,5.4-.65*d/130)}return h}}
function pole(x,z,y0,y1,r0,r1,c,n=8){const b=bl('conc',x,z);for(let i=0;i<n;i++){const a=i/n*6.2832,e=(i+1)/n*6.2832,A=[Math.cos(a),Math.sin(a)],B=[Math.cos(e),Math.sin(e)];quad(b,[x+A[0]*r0,y0,z+A[1]*r0],[x+B[0]*r0,y0,z+B[1]*r0],[x+B[0]*r1,y1,z+B[1]*r1],[x+A[0]*r1,y1,z+A[1]*r1],[i*.15,0,i*.15+.15,0,i*.15+.15,1.6,i*.15,1.6],[A[0]+B[0],0,A[1]+B[1]],c)}}
// 金崙→臺東 單線電桿在右邊的區段（照影片紀錄）
const TRS=[312481,312510,312550];// 多良：單邊柱桁架
const PL21=[];// 分線段：電桿在右股左邊／左股右邊的路段
const RS14=[[522931,523124],[320010,320625],[321130,321960],[324330,325700],[327600,329950],[330400,331280],[331590,334230],[334790,336080],[346400,346900],[358080,363640],[364290,369090],[369720,379220],[383300,383560],[385560,385640],[392540,404350],[406325,410420],[419560,427960],[447130,457030],[484240,487660],[561534,562703]];
// 花蓮至蘇澳新。使用實際畫出的接觸線和承力線線段，不以支柱的左右推算之字偏移。
function wirePoint217(target,spans,limit=1.2,allowSingle=false){
  let nearest=null,best=limit*limit;
  for(const [a,b,top,end] of spans){
    if(!top&&!allowSingle)continue;
    const x=b[0]-a[0],z=b[2]-a[2],dx=target[0]-a[0],dz=target[2]-a[2];
    const u=Math.max(0,Math.min(1,(x*dx+z*dz)/(x*x+z*z||1)));
    const d=(dx-u*x)**2+(dz-u*z)**2;
    if(d>=best)continue;
    const point=(p,q)=>p.map((v,i)=>v+(q[i]-v)*u);
    best=d;nearest=[point(a,b),top?point(top,end):null];
  }
  return nearest;
}

// 門架下弦是前後兩根鋼材，吊柱正好在兩根之間。用橫向連接板承托，
// 柱底留在接觸線之上。南澳斜交道口有兩排桁架，需跨至外側下弦。
function gateHanger(P,o,hc,w,c,style){
  const y=hc+(style?.beam??1.95),span=style?.span??.25,twin=style?.mate!=null;
  const tie=h=>bar('steel',P(o,h,-span),P(o,h,span),.105,c);
  tie(y);
  if(twin)tie(y+.62);
  bar('steel',P(o,y+(twin?.72:0)),P(o,hc+(twin?.54:.36)),w,c);
}

// 217 次 36:44.3、46.3、48.08、49.8、51.32、52.83。南澳兩正線的腕臂
// 從股間成對吊下，兩支斜礙子交叉。各畫一半，線夾取實際線段的接點。
function nanaoArm217(P,o,to,mate,hc,contact,messenger,yaw){
  const side=Math.sign(to-o),offset=side*.115,root=o-side*.155;
  const steel=[.33,.351,.36],dark=[.136,.113,.102],rib=[.208,.195,.182];
  const point=(x,h,e=offset)=>P(x,hc+h,e);
  const rod=(a,b,w=.036,c=steel)=>bar('col',a,b,w,c);
  const insulator=(high,low)=>{
    const a=point(mate,high),b=point(root,low);
    const at=u=>a.map((v,i)=>v+(b[i]-v)*u);
    rod(point(mate,high,0),a,.078);
    rod(a,b,.046);
    rod(at(.14),at(.85),.078,dark);
    const n=mob?4:7;
    for(let j=0;j<n;j++){
      const u=.17+.60*j/(n-1);
      rod(at(u),at(u+.036),.123,rib);
    }
  };
  const top=side<0?1.42:1.56,high=point(root,top),low=point(root,.36);
  insulator(top,top);
  insulator(.61,.95);
  rod(high,low,.05);
  const tip=point(to+side*.50,top-.04),base=point(to+side*.68,.32);
  rod(high,tip);
  rod(point(root,.95),point(to+side*.20,top-.034),.031);
  rod(tip,messenger,.031);
  rod(low,base,.033);
  const elbow=base.map((v,i)=>v+(contact[i]-v)*.56);
  elbow[1]-=.073;
  rod(base,elbow,.029);
  rod(elbow,contact,.029);
  // 只辨識到左紅、右藍的牌面，號碼未確認。
  const q=point((root+to)*.5,top-.02);
  rod(q,[q[0],q[1]-.11,q[2]],.017);
  box('col',q[0],q[1]-.26,q[2],.165,.196,.024,yaw,side<0?[.48,.07,.048]:[.06,.19,.34]);
}

function cantilever217(t,[P,o,to,push,port,hc,q0,steel,yaw,ceiling],spans){
  // 蘇澳新以北（217 次影片全線抽樣 39 處）：管子深灰、比花蓮那段粗，礙子是深灰傘裙
  const no=q0>580134,dir=Math.sign(to-o),grey=no?[.25,.27,.28]:[.37,.396,.412],zinc=no?[.2,.22,.23]:[.27,.305,.32],brown=no?[.13,.125,.12]:[.15,.10,.076];
  const tube=(a,b,w=.036,c=grey)=>bar('col',a,b,no?w*1.45:w,c);
  const xy=(x,h)=>P(x,hc+h);
  const centre=xy(to,0),hit=wirePoint217(centre,spans,Math.abs(to)>100?2.5:1.2,port==='hung');
  // 無電車線的側線不加懸臂，也不就近拉到另一股。
  if(!hit)return;
  const [contact,messenger]=hit;
  // 覆蓋區的吊腕臂要從拱頂或實際梁底吊下。分洞仍各有自己的洞頂。
  if(port==='hung'){
    const r=mtTo(q0,to),n=nOff(q0),double=r?.[4]===18;
    let h=6.78;
    if(double){
      const u=(to+.9-n/2)/(n/2+3.6);
      h=2.66+5.5*Math.sqrt(Math.max(0,1-u*u));
    }else if(r?.[4]===22)h=6.25;
    else if(q0>503156&&q0<503191)h=6.51;
    else if(q0>574844&&q0<574850)h=6.61;
    else if(q0>580018&&q0<580052)h=6.68;
    else if(r?.[4]===21)h=6.75;
    else if(q0>576398&&q0<576426)h=7.16;
    if(ceiling!=null)h=ceiling;
    // 低梁底的吊點可能只有十幾公分餘量，連同絕緣子一起收在板下。
    const rise=Math.min(.42,h-hc-.06);
    const tip=P(o,hc+rise-.01),a=P(to+Math.sign(o-to)*.38,hc+rise);
    tube(P(o,h),tip,.09,zinc);
    tube(tip,a,.068,zinc);
    for(let j=0;j<5;j++){
      const f=.42+j*.076;
      tube(P(to+(o-to)*f/.91,hc+rise),P(to+(o-to)*(f+.033)/.91,hc+rise),.134,brown);
    }
    tube(a,contact,.044);
    if(messenger&&messenger[1]<P(o,h)[1])tube(P(o,Math.min(h,hc+.78)),messenger,.031);
    return;
  }
  if(port){
    gateHanger(P,o,hc,no?.16:.12,zinc,port);
    if(port.mate!=null)return nanaoArm217(P,o,to,port.mate,hc,contact,messenger,yaw);
  }

  const end=to+dir*.33,top=xy(end,1.33),start=xy(o,1.4),low=xy(o,port?.42:-.22);
  const lerp=(a,b,u)=>a.map((v,i)=>v+u*(b[i]-v));
  const long=Math.abs(to-o)>1.7;
  // 鋼管近柱端的瓷礙子，芯軸穿過各片傘裙。併入原圖磚，不逐片建 mesh。
  for(const base of [start,low]){
    tube(base,top,.037);
    const len=Math.hypot(...top.map((v,i)=>v-base[i]));
    const p=u=>lerp(base,top,u/len);
    tube(p(.17),p(.68),.078,brown);
    for(let i=0;i<(mob?4:6);i++){
      const u=.21+i*(mob?.132:.082);
      tube(p(u),p(u+.035),no?.115:.145,i%2?brown:no?[.24,.235,.225]:[.21,.15,.11]);
    }
    tube(p(.68),p(.76),.069,zinc);
  }

  const bend=lerp(low,top,.4),tip=xy(to+dir*(push?.82:-.8),.36);
  const brace=lerp(bend,tip,.68);
  tube(bend,tip,.034);
  tube(brace,lerp(start,top,Math.min(1,Math.hypot(brace[0]-start[0],brace[2]-start[2])/Math.abs(end-o))),.014,zinc);
  const elbow=lerp(tip,contact,.55);elbow[1]-=.08;
  tube(tip,elbow,.028);tube(elbow,contact,.026);
  tube(lerp(elbow,contact,.88),contact,.047,zinc);
  tube(top,messenger,.026,zinc);
  if(long&&(!port||Math.abs(q0-522020)<4)&&(!steel||Math.abs(q0-526290)<35)){
    // 12:27 崇德附表及 36:06 南澳左紅牌可核。其他腕臂不得套用相鄰電桿的編號。
    const chongde=Math.abs(q0-522020)<4&&Math.abs(to-4)<.3;
    const nanao=Math.abs(q0-559802)<1&&Math.abs(to)<.3;
    const digits=chongde?['57','35']:nanao?['19','42']:null;
    const blue=chongde||Math.abs(to)>1.6;
    const x=o+dir*(nanao?2.28:1.18),u=xy(x,nanao?.89:1.18);
    tube(xy(x,1.345),u,.014,zinc);
    box('col',u[0],u[1]-.117,u[2],.198,.235,.025,yaw,blue?[.034,.145,.46]:[.58,.045,.03]);
    if(digits){
      const [s,d]=offS(t,[u[0],u[2]]);
      observedPanel(t,s+.075,d,u[1],.194,.231,'arm'+digits.join('-'),(c,w,h)=>{
        c.fillStyle=blue?'#164376':'#95262a';c.fillRect(0,0,w,h);
        c.fillStyle='#eee';c.fillRect(w*.09,h*.49,w*.82,1);
        digits.forEach((v,i)=>tx_(c,v,w*.5,h*(.26+.49*i),h*.42,'#fff',700));
      },false);
    }
  }
}

// 和仁場內以實際股道列表分組。只換局部的柱、桁架及腕臂，接點仍由 wirePoint217 取線。
function herenMasts(t,at,ci,groups,hc,arms){
  const key=Math.round(at),row=groups.flat();
  if(![531335,531380,531425,531605,531740,531830,531875,531965,532010,532055].includes(key))return false;
  const s=key===531605?531617.36:key===531740?531757.93:at;
  const [x,,z,q]=LF(t,s,0),yaw=Math.atan2(-q.nz,q.nx),top=hc+1.95;
  const P=(o,h,e=0)=>[x+q.nx*o-q.nz*e,h,z+q.nz*o+q.nx*e];
  const {B,rod}=linkArt.frame(t),grey=[.519,.506,.467],steel=[.426,.442,.425];
  const post=(o,lattice=false)=>{
    const [a,,b]=P(o,0);
    const base=stationRoof.base(t,[a,0,b],-.743,top+.219);
    if(lattice)linkLine.lattice(t,s,o,Math.max(base,-.35),top+.69,.433,[.297,.288,.265]);
    else{
      pole(a,b,base,top+.219,.218,.161,grey);
      if(base<0)pole(a,b,-.73,-.152,.356,.319,[.332,.311,.276],6);
      for(const h of [hc-.224,hc+1.38])pole(a,b,h-.033,h+.034,.21,.21,steel,6);
    }
    t.mast.push([a,b,Math.sign(o),ci,q.nx,q.nz]);
  };
  const arm=(o,to,onBeam=false)=>{
    arms.push([P,o,to,(ci%2===1)===(to>o),onBeam,hc,s,true,yaw]);
  };
  const endPost=o=>{
    rod([s,o,top-.06],[s,o,top+.656],.153,steel);
    for(const h of [top,top+.645])rod([s-.25,o,h],[s+.25,o,h],.126,steel);
  };
  const bridge=(l,r,wires,ends=true)=>{
    linkLine.girder(t,s,l,r,top,.645,steel);
    if(ends){endPost(l);endPost(r)}
    for(const [o,d] of [[l,1],[r,-1]])rod([s,o,top-.59],[s,o+1.19*d,top],.116,steel);
    for(const to of wires){
      const d=to+1.84<r-.25?1:-1;
      arm(to+d*1.84,to,true);
    }
  };
  const plate=(o,upper,lower)=>{
    const y=hc+1.157;
    B(s,o,y+.081,.034,.137,.039,steel);
    observedPanel(t,s,o,y,.213,.272,'herenArm'+upper+lower,(c,w,h)=>{
      c.fillStyle='#962727';c.fillRect(0,0,w,h);
      c.fillStyle='#efeee6';c.fillRect(2,h*.49,w-4,1);
      tx_(c,upper,w*.5,h*.258,h*.414,'#fff',700);
      tx_(c,lower,w*.5,h*.741,h*.411,'#fff',700);
    });
  };
  const n=nOff(s);
  switch(key){
    case 531335:{
      // 20:35 右側鋼柱，單邊懸挑。紅底 48／16 在腕臂，白色直牌在柱身。
      const o=3.516;
      post(o,true);
      linkLine.girder(t,s,-.733,o,top,.645,steel);
      endPost(-.733);endPost(o);
      rod([s,o,top-.68],[s,o-1.26,top],.113,steel);
      arm(1.794,0,true);
      plate(.623,'48','16');
      linkLine.vertical(t,s-.058,o,1.731,'邊坡防護起點','K48+625');
      post(n+3.15);arm(n+3.15,n);
      break;
    }
    case 531380:
    case 531425:{
      const o=key===531380?3.398:3.14,k=(n+row[2])/2;
      post(o);arm(o,0);
      post(k);arm(k,n);arm(k,row[2]);
      if(key===531380){
        const [a,,b]=LF(t,s-2.72,o+.53);
        pole(a,b,-.684,6.576,.167,.135,grey);
        rod([s-2.72,o+.53,6.5],[s,o,6.48],.08,steel);
        for(let j=0;j<13;j++)linkArt.rock(PT_(t,s-4.72+rand217(j)*5.4,o+.65+rand217(j+9),-.42),.41,.49,s+j);
      }else rod([s-8.62,o+.765,-.26],[s,o,6.477],.03,grey);
      break;
    }
    case 531605:{
      // 21:10 左側白底 48／2A 在直牌下方。圓柱夾在逆行股及 R0 之間。
      const o=-2.364,k=(n+row[3])*.5;
      post(o);arm(o,0);arm(o,row[0]);
      linkLine.vertical(t,s,o,1.952,'邊坡防護終點','K48+500');
      linkLine.number(t,s,o,1.01,'48/2A');
      post(k);arm(k,n);post(row[5]+2.967);
      bridge(k,row[5]+2.967,row.slice(3));
      break;
    }
    case 531740:{
      // 21:28 左柱及腕臂均看得到 47／46A。綠圓背牌沿用原位置。
      const o=-2.389,k=6.546;
      post(o);arm(o,0);arm(o,row[0]);
      rod([s-7.52,o-.34,-.234],[s,o,6.471],.024,grey);
      linkLine.number(t,s,o,1.196,'47/46A');
      plate(-.514,'47','46A');
      post(k);arm(k,n);arm(k,8.92);
      post(13.943);arm(13.943,10.947);
      break;
    }
    case 531830:
    case 531875:{
      const o=key===531830?-2.42:-3.513,k=(n+row[4])*.5,l=row[0]-3.1;
      post(o,key===531830);arm(o,0);
      post(l);bridge(l,o,row.slice(0,2));
      post(k);arm(k,n);arm(k,row[4]);
      if(key===531830){
        linkLine.number(t,s-.077,o,1.09,'47/42');
        plate(-.535,'47','42');
      }
      break;
    }
    case 531965:
    case 532010:
    case 532055:{
      // 21:52～22:01 前段右側門架和後段分立圓柱。料場門架只橫跨其下的側線。
      const l=row[0]-2.796,r=row[row.length-1]+2.92,L=-3.28,R=n+3.094;
      post(l);post(r,true);post(L,key===531965);post(R);
      bridge(l,L,row.slice(0,4));
      bridge(R,r,row.slice(6));
      if(key===531965)bridge(L,R,[0,n],false);
      else{arm(L,0);arm(R,n)}
      break;
    }
  }
  return true;
}

// 支線線頭與相鄰接觸網或門架銜接。使用現成線段的兩端實際座標，不移動軌道。
function herenEnds(t,spans,wire){
  const same=(a,b)=>a[0]===b[0]&&a[2]===b[2];
  const ends=[];
  for(let j=0;j<spans.length;j++){
    const p=spans[j];
    if(!j||!same(p[0],spans[j-1][1]))ends.push([j,0]);
    if(j===spans.length-1||!same(p[1],spans[j+1][0]))ends.push([j,1]);
  }
  for(const [j,d] of ends){
    const p=spans[j],a=p[d],b=p[1-d],u=p[d+2],s=ptN(t,a[0],a[2]);
    if(s<531345||s>532675)continue;
    const other=spans.filter((e,i)=>Math.abs(i-j)>1&&Math.abs(e[0][0]-a[0])<14&&Math.abs(e[0][2]-a[2])<14);
    const join=wirePoint217(a,other,1.82);
    if(join){
      wire(a,join[0]);wire(u,join[1]);
      continue;
    }
    // 盡頭股線尾收在同側最近的支柱，避開橫跨正線或跨越整片料場。
    const v=Math.hypot(a[0]-b[0],a[2]-b[2]),sideSign=Math.sign(offS(t,[a[0],a[2]])[1]);
    let best=Infinity,post;
    for(const [x,z,sign] of t.mast){
      if(sign!==sideSign)continue;
      const dx=x-a[0],dz=z-a[2],f=(dx*(a[0]-b[0])+dz*(a[2]-b[2]))/v;
      if(Math.abs(f)>54)continue;
      const side=Math.abs(dx*(a[2]-b[2])-dz*(a[0]-b[0]))/v;
      const cost=Math.abs(f)+side*4.3+(f<0?5:0);
      if(cost<best){best=cost;post=[x,z]}
    }
    if(!post)continue;
    const [x,z]=post;
    wire(a,[x,u[1]+.217,z]);wire(u,[x,u[1]+.557,z]);
  }
}

// 接觸線和較長的饋線穿過相機後方時，部分 WebGL 裝置會裁掉整段。
// 所有饋線完成後再沿既有直線細分，保留支點、弧垂和單一 LineSegments。
function splitWires217(lines){
  for(let i=0,limit=lines.length;i<limit;i+=6){
    const x=lines[i],y=lines[i+1],z=lines[i+2];
    const a=lines[i+3]-x,b=lines[i+4]-y,c=lines[i+5]-z;
    const n=Math.ceil(Math.hypot(a,c)/2.23);
    if(n<2)continue;
    lines[i+3]=x+a/n;lines[i+4]=y+b/n;lines[i+5]=z+c/n;
    for(let k=1;k<n;k++){
      const u=k/n,v=(k+1)/n;
      lines.push(x+u*a,y+u*b,z+u*c,x+v*a,y+v*b,z+v*c);
    }
  }
}

function*catenary(t,S1,N1){const HX=c=>hx(c),gal=HX(brOn&&t.s[0]<580800?0x62615c:t.s[0]>350300?0xb2b8b8:0x6a7072),pipe=HX(0x62686a),ins=HX(0x4a2c1e),br=HX(0x4a342a),cc0=[.36,.35,.33],W=[],wl=(a,b)=>W.push(...a,...b),wh=wireH(t),SD_=[];let n=0;t.mast=[];
 const arms=[],spans=[];
 for(let ci=0;ci<t.cat.length;ci++){const[cx,cz,nx,nz,H,g]=t.cat[ci],yaw=Math.atan2(-nz,nx),P=(o,y,e=0)=>[cx+nx*o-nz*e,y+H,cz+nz*o+nx*e],ground=Math.abs(H)>.3?H-.3:GY-.1;const q0=ptN(t,cx,cz),hc=wh(q0),steel=Math.abs(H)>.3;
  const sp9=q0>523000&&splS(q0)?nOff(q0):0;const tn9=!sp9&&q0>258000&&(mtT(q0)||TR17.some(r=>q0>r[0]&&q0<r[1]));if(H<-5&&TNU(q0))continue;
  const link=!brOn&&q0>=500608&&q0<580134;
  if(link&&q0>531330&&q0<532060&&herenMasts(t,q0,ci,g,hc,arms)){yield;continue}
  const hang=(o,ceiling)=>arms.push([P,o+.91,o,false,'hung',hc,q0,steel,yaw,ceiling]);
  // 跨站建築位於股道正上方時直接吊於梁底，不讓門架伸進樓板。
  if(t.roofGrid?.size){
    const targets=g.flat(),soffits=targets.map(o=>stationRoof.at(t,P(o+.91,0))?.lo-H);
    if(targets.length&&soffits.every(y=>y>hc+.45&&y<hc+2.72)){
      targets.forEach((o,i)=>hang(o,soffits[i]));
      continue;
    }
  }
  if(link&&q0>576398&&q0<576426){
    for(const row of g)for(const o of row)if(Math.abs(o)<.6)hang(o);
    if(g.length===1)continue;
  }
  if(link&&(tn9||q0>503156&&q0<503191||q0>580018&&q0<580052||q0>574844&&q0<574850)){
    for(const row of g)for(const o of row)hang(o);
    continue;
  }
  if(H<-5.5||tn9||(q0>181752&&q0<182052)||(q0>211246&&q0<211514)||(q0>226476&&q0<226574)){for(const of of g)for(const o of of){bar('steel',P(o+.9,6.3),P(o+.9,hc+.35),.08,pipe);bar('col',P(o+.85,hc+.45),P(o+.4,hc+.4),.13,ins);bar('steel',P(o+.4,hc+.4),P(o-.1,hc+.1),.04,pipe)}continue}
  const poleOffset=o=>{
    // 浮洲左側高鐵護牆外緣取 HSR25 的橫距和同一座橋的半寬。
    if(q0>704200&&q0<704490&&o<0){
      const row=HSR25.find(r=>Math.abs(r[3]-q0)<6.1);
      if(row&&row[4]<0)o=Math.max(o,row[4]+5.75+.48);
    }
    return sideClear.post(t,cx,cz,nx,nz,o,1.88);
  };
  const lat=(brOn&&q0>576840&&q0<576960)||(q0>171580&&q0<171710)||(q0>179530&&q0<179700),top=hc+(link&&Math.abs(q0-557367.92)<.4?2.1:2.05),mast=(o,own)=>{if(Math.abs(H)<.3||q0>199000)for(const x of[...g.flat(),0,nOff(q0)])if(Math.abs(o-x)<2.05)o=x+(o<x?-2.2:2.2);o=poleOffset(o);const p=P(o,0);
    const bs_=stationRoof.base(t,p,ground,top+H);
    if(bs_>=top+H)return;
    if(steel&&q0>199000)pole(p[0],p[2],bs_,top+H,.22,.18,[.62,.62,.6]);else if(steel)box('steel',p[0],H<-1.2?hc-.3+H:bs_,p[2],H<-1.2?.4:.25,top+H-(H<-1.2?hc-.3+H:bs_),.25,yaw,gal);else{{const v=.82+((ci*37+(o<0?5:0))%11)*.035,lt=q0>179700&&q0<182200||q0>199000,cc=!brOn&&q0>580134?[.37*v,.35*v,.31*v]:!brOn&&q0>=500608&&q0<580134?[.78*v,.76*v,.69*v]:brOn&&q0<580300?[.3*v,.265*v,.24*v]:q0>410900&&q0<411510||q0>413540&&q0<416350?[.5*v,.53*v,.52*v]:q0>350400?[1.15*v,1.15*v,1.13*v]:q0>252300?[.6*v,.61*v,.61*v]:lt?[.5*v,.49*v,.465*v]:[cc0[0]*v,cc0[1]*v,cc0[2]*v];if(lat||!brOn&&q0>=526200&&q0<=557516&&linkQing.lattice(q0)&&Math.abs(o)<10||
   link&&t.s[0]===559200&&o<0&&o>-7.2&&linkLine.nanaoGates.some(v=>Math.abs(v[1]-q0)<.4)){const W=.2,Y0=bs_,Y1=top+H+.15,c=[.2,.225,.225];for(const e of[-1,1])for(const f of[-1,1])bar('steel',P(o+e*W,Y0-H,f*W),P(o+e*W*.9,Y1-H,f*W*.9),.075,c);const m=11;for(let i=0;i<m;i++){const a=Y0+(Y1-Y0)*i/m-H,b=Y0+(Y1-Y0)*(i+1)/m-H,u=i%2?1:-1;for(const f of[-1,1]){bar('steel',P(o-u*W,a,f*W),P(o+u*W,b,f*W),.04,c);bar('steel',P(o+f*W,a,-u*W),P(o+f*W,b,u*W),.04,c)}}}else{pole(p[0],p[2],bs_,top+H,lt?.225:.19,lt?.19:.155,cc);if(!brOn&&(q0>=500608&&q0<580134||q0>580134)){
    const color=[.35,.34,.31];
    if(bs_===ground)pole(p[0],p[2],bs_-.04,bs_+.49,.31,.29,color,6);
    if(Math.abs(o)<8)for(const yy of (mob?[hc+1.3]:[hc+.36,hc+1.3]))pole(p[0],p[2],yy,yy+.07,.224,.224,[.29,.28,.26],6);
  }if(q0<181800&&bs_===ground)box('conc',p[0],bs_-.1,p[2],.72,.42,.72,yaw,[.5,.49,.46],3)}};t.mast.push([p[0],p[2],o<0?-1:1,ci,nx,nz]);{const z=g.find(q=>q.some(v=>Math.abs(v)<.01));if(z){const f=SD_[ci]||(SD_[ci]=[0,0]);if(o<z[0]&&o>z[0]-4.6)f[0]=o;if(o>z[z.length-1]&&o<z[z.length-1]+4.6)f[1]=o}}}},
  // 懸臂：上管＋斜管＋定位管＋弧形定位臂
  // 2026-12-26 照 408 次影片（東里–玉里 3:08:40、3:11:12、3:11:39）重做：上管幾乎水平、斜撐由下往上到上管外端、定位管也幾乎水平
  arm=(o,to,push,port)=>{
    if(!port)o=poleOffset(o);
    if(!brOn&&(q0>=500608&&q0<580134||q0>580134)){arms.push([P,o,to,push,port,hc,q0,steel,yaw]);return}
    if(port)gateHanger(P,o,hc,port.width??.16,gal,port);
    const s=Math.sign(to-o),y1=hc+1.4,ye=hc+1.33,y2=hc+(port?.4:-.22),e=to+s*.3,st=push?.2:-.2,tb=to+st*s,D=Math.abs(e-o)-.12,sy=x=>y2+(ye-.03-y2)*Math.max(0,Math.abs(x-o)/D),yr=hc+.4,rb=o+s*D*(yr-y2)/(ye-.03-y2);
    bar('steel',P(o,y1),P(e,ye),.055,pipe);bar('steel',P(o,y2),P(o+s*D,ye-.03),.055,pipe);
    bar('col',P(o+s*.2,y1-.005),P(o+s*.74,y1-.02),.15,ins);{const a=o+s*.2,b=o+s*.68;bar('col',P(a,sy(a)),P(b,sy(b)),.15,ins)}
    const a=to+s*(push?.95:.3);bar('steel',P(rb,yr),P(a,yr-.045),.045,pipe);bar('steel',P(to,ye),P(to,hc+1.17),.03,br);{const x=(rb+a)/2;bar('steel',P(rb+(a-rb)*.72,yr-.02),P(Math.min(Math.max(rb+(a-rb)*.72,Math.min(o,e)),Math.max(o,e)),ye),.012,br)}
    if(!steel&&(!port||port.beam)){const u=P(o+s*1.2,hc+1.12);box('col',u[0],u[1],u[2],.2,.2,.02,yaw,(to<1.6&&to>-1.6)!==(q0>500640)?[.03,.12,.42]:[.5,.05,.04])}
    if(push){bar('steel',P(a-s*.05,yr-.05),P(to+s*.55,hc+.2),.03,pipe);bar('steel',P(to+s*.55,hc+.2),P(tb,hc+.03),.03,pipe)}else{const g=to-s*.95;bar('steel',P(g,yr-.02),P(to-s*.6,hc+.2),.03,pipe);bar('steel',P(to-s*.6,hc+.2),P(tb,hc+.03),.03,pipe)}};
  const push=((Math.round(q0/45)%2)+2)%2==0;
  if(link&&t.s[0]===559200&&linkLine.crossingMast(t,q0,hc)){
    for(const to of g[0])arm(to+(to<2?.99:-.99),to,push,{span:.74});
    continue;
  }
  // 正線左右各自立桿（影片 169189、181296 等處）；側線群才用門型架
  const G_=[];for(const of of g){const no=nOff(q0),i0=of.findIndex(o=>Math.abs(o)<.7),i1=of.findIndex(o=>Math.abs(o-no)<.9);if(!lat&&of.length>2&&i0>=0&&i1==i0+1){const L=i0?of[i0]-of[i0-1]:99,R=i1<of.length-1?of[i1+1]-of[i1]:99;const LT=q0>496400&&!(q0>511200&&q0<511900)?6.4:4.7;if(L>=LT&&R>=LT){G_.push([[of[i0],of[i1]],Math.min(3,L/2),Math.min(3,R/2)]);if(i0)G_.push([of.slice(0,i0),3,L/2>2.6?2.6:0]);if(i1<of.length-1)G_.push([of.slice(i1+1),R/2>2.6?2.6:0,3]);continue}}G_.push([of,3,3])}const pf17=PT17.some(r=>q0>r[0]&&q0<r[1]);if(pf17){G_.length=0;for(const of of g)G_.push([of,3,3])}
  for(const[of,wl_,wr_]of G_){const n=of.length;
    if(link&&q0>576398&&q0<576426&&Math.abs(of[0])<.6)continue;
    if(link&&Math.abs(q0-569293.44)<.45&&n===1&&of[0]===0){
      // 方桿依 40:52.7 由 linkLine.nanao 畫，這裡只接腕臂。
      arm(-3.114,0,push);continue;
    }
    if(link&&Math.abs(q0-568009.97)<.6&&n===1&&of[0]===0){
      mast(3.417);arm(3.417,0,push);
      continue;
    }
    if(link&&(t.s[0]===556800||t.s[0]===559200)&&n===2&&of[0]===0){
      const row=linkLine.islandPosts.find(p=>Math.abs(p[1]-q0)<.4);
      if(row){
        // 圍框與腕臂共用柱心，接觸線和承力線交點仍交給 cantilever217 取得。
        mast(row[2]);arm(row[2],of[0],push);
        mast(row[3]);arm(row[3],of[1],!push);
        continue;
      }
    }
    if(sp9){const O_=of[n>>1],b_=O_>sp9/2;if(b_?mtTN(q0):mtT(q0)){const w_=b_?sp9:0;for(const o of of)if(Math.abs(o-w_)<1.5){if(link){hang(o);continue}bar('steel',P(o+.9,6.3),P(o+.9,hc+.35),.08,pipe);bar('col',P(o+.85,hc+.45),P(o+.4,hc+.4),.13,ins);bar('steel',P(o+.4,hc+.4),P(o-.1,hc+.1),.04,pipe)}continue}}if(!lat&&n<=2&&!(pf17&&n>1)&&(n<2||of[1]-of[0]<8.5)){const w=steel?2.35:q0>410900&&q0<411510||q0>413540&&q0<416350?3.4:3;if(n==1&&TRS.some(v=>Math.abs(v-q0)<2)){mast(-7);const y0=hc+2.35,y1=y0+.55,c=[.62,.64,.63],K=11;bar('steel',P(-7,hc+1.9),P(-7,y1+.35),.24,[.64,.65,.64]);for(const y of[y0,y1])for(const e of[-.16,.16])bar('steel',P(-7,y,e),P(.35,y,e),.065,c);for(let i=0;i<K;i++){const a=-7+7.35*i/K,b=-7+7.35*(i+1)/K,m=(a+b)/2;for(const e of[-.16,.16]){bar('steel',P(a,y0,e),P(m,y1,e),.035,c);bar('steel',P(m,y1,e),P(b,y0,e),.035,c)}}arm(-2.3,of[0],push,{beam:2.35,span:.2,width:.15})}else if(n==1){const s=!brOn&&Math.abs(q0-528750.2)<.9&&Math.abs(of[0])<.3?1:sp9&&(PL21.some(r=>q0>=r[0]&&q0<r[1]&&(r[2]=='N')==(of[0]>sp9/2)))?-1:of[0]>0||(q0>256000&&q0<274950&&nOff(q0)<1)||RS14.some(r=>q0>=r[0]&&q0<r[1])?1:-1;mast(of[0]+s*w);arm(of[0]+s*w,of[0],push)}else{const a=of[0]-Math.min(w,wl_||3),b=of[1]+Math.min(w,wr_||3);mast(a);arm(a,of[0],push);mast(b);arm(b,of[1],!push)}}
   else{const ps=[of[0]-(wl_||3)];for(let i=1;i<n;i++)if(of[i]-of[i-1]>6.6&&!pf17)ps.push((of[i]+of[i-1])/2);ps.push(of[n-1]+(wr_||3));for(let i=0;i<ps.length;i++)ps[i]=poleOffset(ps[i]);for(const o of ps)mast(o);const yb=hc+1.95,yt=yb+.62;
    if(q0>580112&&q0<580207)linkLine.stationPosts(t,q0,ground,yb,ps);
    if(!brOn&&(q0>=500608&&q0<580134||q0>580134))for(const o of ps){
      // 門架的柱頂節點板與兩側斜撐
      bar('steel',P(o-.32,yb),P(o+.32,yb),.15,gal);
      for(const sign of [-1,1])if(o+sign*1.2>=ps[0]&&o+sign*1.2<=ps[ps.length-1])
        bar('steel',P(o,yb-.64),P(o+sign*1.1,yb),.072,gal);
    }
    for(let i=0;i<ps.length-1;i++){const a=ps[i],b=ps[i+1];if(b-a<3)continue;for(const y of[yb,yt])for(const e of[-.21,.21])bar('steel',P(a,y,e),P(b,y,e),.07,gal);const k=Math.max(2,Math.round((b-a)/.62));for(let q=0;q<k;q++){const f=a+(b-a)*q/k,h=a+(b-a)*(q+1)/k,u=q%2;for(const e of[-.21,.21])bar('steel',P(f,u?yb:yt,e),P(h,u?yt:yb,e),.034,gal)}}
    const pair=link&&t.s[0]===559200&&of.includes(0)&&linkLine.nanaoGates.some(([,s])=>Math.abs(s-q0)<.4)
      &&of.find(x=>Math.abs(x-nOff(q0))<.3);
    for(const o of of){
      if(pair&&(o===0||o===pair)){
        // 以兩股間距換算 36:46.3、48.08 畫面中兩根吊柱的相對橫距，屬推定。
        const left=pair*.28,right=pair*.58;
        arm(o===0?left:right,o,push,{mate:o===0?right:left});
        continue;
      }
      const bd=e=>of.some(q=>q!==o&&Math.abs(q-o-e*1.9)<1.55);let s=ps.some(p=>Math.abs(p-(o+1.9))<1.2)?-1:1;if(bd(s))s=-s;if(bd(s))continue;
      // 門架吊柱向股道中心內收，避免切過月台簷口。
      let x=o+s*1.9,slab=null;
      if(t.roofGrid?.size){
        for(const offset of [1.9,1.6,1.35,1.1,.92,-.92,-1.1,-1.35,-1.6,-1.9]){
          const candidate=o+s*offset,roof=stationRoof.at(t,P(candidate,0),.09);
          // 隆田的貨棚低於吊桿。要比較整段高度，不能只判斷平面投影。
          if(!roof||roof.hi<H+hc-.31){
            x=candidate;slab=null;break;
          }
          if(!slab||roof.hi<slab.hi){x=candidate;slab=roof}
        }
      }
      if(slab){
        // 上方有完整樓板，腕臂接在板底，不能再從門架穿過樓板。
        const mount=[o+.91,o-.91,x].map(v=>[v,stationRoof.at(t,P(v,0),.09)])
          .find(([,roof])=>roof&&roof.lo>H+hc+.1&&roof.lo<=H+yb+.65);
        if(mount){arms.push([P,mount[0],o,false,'hung',hc,q0,steel,yaw,mount[1].lo-H]);continue}
      }
      arm(x,o,x>o?push:!push,1)}}}if(++n%5==0)yield}
 const S0=t.s[0],sr=(t.s[1]-t.s[0]);
 const KS=(()=>{const a=t.cat.map(c=>ptN(t,c[0],c[1])-S0).sort((a,b)=>a-b),r=[];for(const v of a){const p=r[r.length-1];if(p!=null&&v-p<9)continue;if(p!=null&&v-p>70){const n=Math.round((v-p)/45);for(let i=1;i<n;i++)r.push(p+(v-p)*i/n)}r.push(v)}if(r.length<2)return null;while(r[0]>0)r.unshift(r[0]-45);while(r[r.length-1]<=sr)r.push(r[r.length-1]+45);return r})(),KA=KS&&KS.map(v=>((Math.round((v+S0)/45)%2)+2)%2?-.2:.2);
 const wire=(path,hs,st0)=>{const N=norms(path),cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const at=s=>{const i=Math.min(path.length-2,Math.max(0,bs(cum,s))),f=(s-cum[i])/((cum[i+1]-cum[i])||1);return[path[i][0]+(path[i+1][0]-path[i][0])*f,path[i][1]+(path[i+1][1]-path[i][1])*f,N[i][0],N[i][1],hs?hs[i]+(hs[i+1]-hs[i])*f:0]},len=cum[cum.length-1],main=len>sr*.7,off=main?0:ptN(t,path[0][0],path[0][1])-S0,s0=(45-((S0+off)%45))%45,k=main?sr/len:1,hh=s=>wh(S0+off+s*k),ki=s=>{const v=s*k;let i=0,j=KS.length-2;while(i<j){const m=(i+j+1)>>1;if(KS[m]<=v)i=m;else j=m-1}return[i,(v-KS[i])/(KS[i+1]-KS[i])]},ph=s=>{if(main&&KS)return ki(s)[1];const f=(s-s0)/45;return f-Math.floor(f)},zz=s=>{if(main&&KS){const[i,f]=ki(s);return KA[i]+(KA[i+1]-KA[i])*f}const f=(s-s0)/45,a=Math.floor(f),A=((a%2)+2)%2?.2:-.2;return A-2*A*(f-a)},m=s=>{const u=ph(s);return hh(s)+1.17-2.2*u*(1-u)};
  for(let s=0;s<len;s+=st0){const e=Math.min(len,s+st0),a=at(s),b=at(e),oa=zz(s),ob=zz(e),A=[a[0]+a[2]*oa,hh(s)+a[4],a[1]+a[3]*oa],B=[b[0]+b[2]*ob,hh(e)+b[4],b[1]+b[3]*ob];wl(A,B);
   // 地下段只有接觸線。保留這一段給梁底吊臂定位，不補畫承力線。
   if(a[4]<-5.5){
     if(arms.length)spans.push([A,B]);
     continue;
   }
   const A2=[A[0],m(s)+a[4],A[2]],B2=[B[0],m(e)+b[4],B[2]];wl(A2,B2);if(arms.length)spans.push([A,B,A2,B2]);if(Math.round((s-s0)/st0)%2==0&&ph(s)>.02)wl(A,A2)}};
 // 支點依 S 投影歸塊。順行電線用同一斷面分段，避免支點落在相鄰圖磚。
 if(!brOn&&t.s[1]>500608){
   const a=S0<500608?t.n[0]:s2n(S0),b=sr<LI.TL?t.n[1]:s2n(t.s[1]);
   N1=slice('N',a,b,t.o);
 }
 wire(S1.p,S1.h,5);yield;if(N1.p.some(p=>S1.p.every((q,i)=>i%2||(q[0]-p[0])**2+(q[1]-p[1])**2>2)))wire(N1.p,N1.h,5);yield;for(const r of t.R)if(!r.g&&r.e&&r.p.length>1)wire(r.p,r.h,9);
 if(!brOn&&S0===530400)herenEnds(t,spans.filter(row=>row[2]),wl);
 for(let i=0;i<arms.length;i++){
   cantilever217(t,arms[i],spans);
   if(i%12===11)yield;
 }
 for(const k of[-1,1])for(let i=0;i<t.cat.length-1;i++){const a=t.cat[i],b=t.cat[i+1],w=Math.abs(a[4])>.3?2.35:2.75,f=c=>{for(const of of c[5])if(of.some(o=>Math.abs(o)<.01))return c[4]<-5.5?null:k<0?of[0]-w:of[of.length-1]+w;return null},hv=j=>SD_[j]&&SD_[j][k<0?0:1],oa=hv(i)&&f(a),ob=hv(i+1)&&f(b);if(k<0&&t.s[1]>703640&&t.s[0]<705600){const q=ptN(t,(a[0]+b[0])/2,(a[1]+b[1])/2);if(q>703640&&q<705600)continue}/* 緊鄰高鐵這段，左外側沒有饋線（217 次 2:32:30～2:33:45） */if(oa==null||ob==null||!oa||!ob)continue;const hw=wh(ptN(t,a[0],a[1]));for(const[dy,dx]of[[1.8,.28],[.95,.24]])for(let q=0;q<4;q++){const y=t=>hw+dy+a[4]+(b[4]-a[4])*t-1.9*t*(1-t),p=t=>[a[0]+a[2]*(oa+k*dx)+(b[0]+b[2]*(ob+k*dx)-a[0]-a[2]*(oa+k*dx))*t,y(t),a[1]+a[3]*(oa+k*dx)+(b[1]+b[3]*(ob+k*dx)-a[1]-a[3]*(oa+k*dx))*t];wl(p(q/4),p((q+1)/4))}}
 for(const w of t.pw){const dx=w[2]-w[0],dz=w[3]-w[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;for(const[o,y]of[[4,24],[-4,24],[5,28.5],[-5,28.5],[3.6,33],[-3.6,33],[0,37]])for(let q=0;q<6;q++){const p=t=>[w[0]+dx*t+nx*o,GY+y-l*.12*t*(1-t),w[1]+dz*t+nz*o];wl(p(q/6),p((q+1)/6))}}
 if(!brOn&&S0>=499200&&S0<707446)splitWires217(W);
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(W,3));add(new THREE.LineSegments(g,WIREM))}
const WIREM=new THREE.LineBasicMaterial({color:0x2c3032,transparent:true,opacity:.85});
// 塊內座標 → 里程 s
function ptN(t,x,z){const P=PA.S;t.sr??=[bs(P.c,Math.max(0,t.s[0]-60)),Math.min(P.n-1,bs(P.c,t.s[1]+60)+1)];let m=1e18,j=t.sr[0];for(let i=t.sr[0];i<=t.sr[1];i++){const d=(P.x[i]-t.o[0]-x)**2+(P.z[i]-t.o[1]-z)**2;if(d<m){m=d;j=i}}const q=ptF(P,P.c[j]);return P.c[j]+(x+t.o[0]-P.x[j])*q[2]+(z+t.o[1]-P.z[j])*q[3]}
// ============= 路標 =============
// 字型、版面及繪製座標都以原 2048 × 1024 圖集為準。上傳前只裁掉空白區。
class Atlas{
 constructor(){
  this.c=document.createElement('canvas');this.c.width=2048;this.c.height=1024;
  this.x=this.c.getContext('2d');this.p=[0,0,0];this.m=new Map;this.right=0;
 }
 get(key,w,h,f){
  let r=this.m.get(key);if(r)return r;
  const p=this.p;
  if(p[0]+w>2048){p[0]=0;p[1]+=p[2];p[2]=0}
  if(p[1]+h>1024)return[0,.001,0,.001];
  const c=this.x;
  c.save();c.translate(p[0],p[1]);c.beginPath();c.rect(0,0,w,h);c.clip();f(c,w,h);c.restore();
  r=[(p[0]+1)/2048,(p[0]+w-1)/2048,1-(p[1]+h-1)/1024,1-(p[1]+1)/1024];
  p[0]+=w;p[2]=Math.max(p[2],h);this.right=Math.max(this.right,p[0]);this.m.set(key,r);return r;
 }
 texture(b,anisotropy){
  // 留白供斜視、遠距離採樣。以 2 的冪對齊，保留 mipmap 各層採樣的對齊方式。
  const size=(v,max)=>Math.min(max,2**Math.ceil(Math.log2(Math.max(v+16,256))));
  const w=size(this.right,2048),h=size(this.p[1]+this.p[2],1024);
  let c=this.c;
  if(w<c.width||h<c.height){
   const sx=c.width/w,sy=c.height/h;
   const small=document.createElement('canvas');small.width=w;small.height=h;
   const ctx=small.getContext('2d');
   if(ctx){
    ctx.drawImage(c,0,0);c.width=0;c=small;
    for(let i=0;i<b.u.length;i+=2){
     b.u[i]*=sx;
     b.u[i+1]=1-(1-b.u[i+1])*sy;
    }
   }
  }
  const tx=new THREE.CanvasTexture(c);
  tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=anisotropy;
  return tx;
 }
}
const SF='"Arial Narrow","Helvetica Neue",Arial,sans-serif',KF='"DFKai-SB","BiauKai","Kaiti TC","Noto Serif TC",serif';
const txt=(c,s,x,y,px,col='#15171a',f=SF,w=700,mw)=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font=`${w} ${px}px ${f}`;c.fillText(s,x,y+px*.04,mw)};
const DR={
 lim:(v,ring)=>(c,w)=>{const r=w/2;c.fillStyle=ring;c.beginPath();c.arc(r,r,r-1,0,7);c.fill();c.fillStyle='#eceae2';c.beginPath();c.arc(r,r,ring=='#eceae2'?r-2:r*.77,0,7);c.fill();txt(c,v,r,r,w*(String(v).length>2?.46:.56),'#17191b',SF,800,w*.7)},
 limw:v=>(c,w)=>{const r=w/2;c.fillStyle='#17191b';c.beginPath();c.arc(r,r,r-1,0,7);c.fill();c.fillStyle='#f0bd18';c.beginPath();c.arc(r,r,r*.9,0,7);c.fill();txt(c,v,r,r,w*(String(v).length>2?.48:.58),'#17191b',SF,800,w*.74)},
 dia:(ch,col,face,th)=>(c,w)=>{const r=w/2,d=q=>{c.beginPath();c.moveTo(r,r-q);c.lineTo(r+q,r);c.lineTo(r,r+q);c.lineTo(r-q,r);c.fill()};c.fillStyle=col;d(r-1);c.fillStyle=face;d(r*(1-th));txt(c,ch,r,r,w*.44,col,KF,900)},
 km:k=>(c,w,h)=>{c.fillStyle='#1a55c0';c.fillRect(0,0,w,h);txt(c,k,w/2,h/2,h*.72,'#f4f6f8','"Helvetica Neue",Arial,sans-serif',700,w*.9)},
 half:(c,w,h)=>{c.fillStyle='#1b3f96';c.beginPath();c.ellipse(w/2,h/2,w/2-1,h/2-1,0,0,7);c.fill();txt(c,'1',w/2,h*.25,h*.36,'#ece9e0','Arial');c.fillStyle='#ece9e0';c.fillRect(w*.17,h*.47,w*.66,h*.05);txt(c,'2',w/2,h*.74,h*.4,'#ece9e0','Arial')},
 hm:(k,d)=>(c,w,h)=>{c.fillStyle='#eef0f0';c.fillRect(0,0,w,h);c.fillStyle='#1a1b1d';c.fillRect(0,h*.88,w,h*.12);txt(c,k,w/2,h*.09,h*.1,'#1a1b1d','Arial',700,w*.86);txt(c,d,w/2,h*.31,h*.24,'#1a1b1d','Arial',800)},
 mast:(k,n)=>(c,w,h)=>{c.fillStyle='#e6e4dc';c.fillRect(0,0,w,h);txt(c,k,w/2,h*.28,h*.36,'#2b2c2e','Arial',700,w*.86);c.fillStyle='#2b2c2e';c.fillRect(w*.12,h*.5,w*.76,h*.04);txt(c,n,w/2,h*.76,h*.36,'#2b2c2e','Arial',700,w*.8)},
 grad:g=>(c,w,h)=>{c.fillStyle='#eef0ee';c.fillRect(0,0,w,h);c.strokeStyle='#1a1b1d';c.lineWidth=2;c.strokeRect(1,1,w-2,h-2);txt(c,g,w/2,h/2,h*.76,'#1a1b1d','Arial',800,w*.86)},
 stop:l=>(c,w,h)=>{c.fillStyle='#1b1a18';c.fillRect(0,0,w,h);c.fillStyle='#e9e6dc';c.fillRect(w*.035,h*.035,w*.93,h*.93);txt(c,'停',w/2,h*.5,h*.74,'#1b1a18',KF,900);c.fillStyle='#b9b6ac';for(const a of[.2,.5,.8])for(const b of[.14,.86]){c.beginPath();c.arc(w*a,h*b,w*.022,0,7);c.fill()}},
 stopb:l=>(c,w,h)=>{const F='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';c.fillStyle='#eceeed';c.fillRect(0,0,w,h);c.fillStyle='#c8372f';c.fillRect(w*.05,h*.035,w*.9,h*.93);c.fillStyle='#1c4fa0';c.fillRect(w*.075,h*.052,w*.85,h*.896);txt(c,l+'輛',w/2,h*.22,h*(l.length>1?.2:.22),'#e4f1fb',F,700,w*.76);txt(c,'電車',w/2,h*.51,h*.22,'#e4f1fb',F,700,w*.72);txt(c,'停車',w/2,h*.8,h*.22,'#e4f1fb',F,700,w*.72)},
 carw:(n,q)=>(c,w,h)=>{if(n=='嘉義'){c.fillStyle='#eceae4';c.fillRect(0,0,w,h);txt(c,q,w/2,h*.52,h*.62,'#b3222a','Arial',800,w*.84);return}c.fillStyle='#f5f6f5';c.fillRect(0,0,w,h);txt(c,n,w/2,h*(q===''?.36:.2),h*.2,'#17191b','"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',800);if(n=='高雄')txt(c,'Kaohsiung',w/2,h*(q===''?.54:.35),h*.08,'#17191b','Arial',600);txt(c,q,w/2,h*.67,h*.5,'#17191b','Arial',800,w*.8)},
 ppk:(c,w,h)=>{c.fillStyle='#e9eef6';c.fillRect(0,0,w,h);c.fillStyle='#1b2f86';c.fillRect(w*.06,h*.04,w*.88,h*.44);c.fillRect(w*.06,h*.52,w*.88,h*.44);txt(c,'PP',w/2,h*.27,h*.36,'#fff','Arial',800,w*.76);c.fillStyle='#fff';c.beginPath();c.moveTo(w*.22,h*.62);c.lineTo(w*.78,h*.62);c.lineTo(w*.5,h*.88);c.fill()},
 pps:(c,w,h)=>{const F='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';c.fillStyle='#eef1f4';c.fillRect(0,0,w,h);c.fillStyle='#173a86';c.fillRect(w*.045,h*.04,w*.91,h*.92);['P-P','自強','停車'].forEach((q,i)=>txt(c,q,w/2,h*(.21+i*.29),h*.24,'#f2f6fb',F,800,w*.8))},
 ke:(c,w,h)=>{c.fillStyle='#f2f3f0';c.fillRect(0,0,w,h);txt(c,'客',w/2,h*.52,h*.8,'#15120f',KF,900)},
 car3:(c,w,h)=>{c.fillStyle='#123f9c';c.fillRect(0,0,w,h);c.fillStyle='#0c2f78';c.fillRect(w*.495,0,w*.01,h);txt(c,'3',w*.74,h*.52,h*.82,'#fff','Arial',800);c.strokeStyle=c.fillStyle='#fff';c.lineWidth=h*.075;c.lineCap='round';c.lineJoin='round';c.beginPath();c.arc(w*.215,h*.17,h*.08,0,7);c.fill();c.beginPath();c.moveTo(w*.22,h*.3);c.lineTo(w*.235,h*.55);c.lineTo(w*.31,h*.55);c.lineTo(w*.35,h*.78);c.stroke();c.beginPath();c.arc(w*.235,h*.66,h*.22,-.1,3.9);c.stroke()},
 car:n=>(c,w,h)=>{c.fillStyle='#123f9c';c.fillRect(0,0,w,h);txt(c,n,w/2,h*.52,h*.82,'#fff','Arial',800,w*.86)},
 blk:(a,b)=>(c,w,h)=>{c.fillStyle='#17191b';c.fillRect(0,0,w,h);c.fillStyle='#f2f3f2';c.fillRect(w*.07,h*.07,w*.86,h*.86);txt(c,a,w/2,h*.3,h*.34,'#17191b','Arial',800,w*.7);c.fillStyle='#17191b';c.fillRect(w*.2,h*.49,w*.6,h*.04);txt(c,b,w/2,h*.73,h*.32,'#17191b','Arial',800,w*.7)},
 curve:(a,b)=>(c,w,h)=>{c.fillStyle='#ecebe6';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h*.42);c.rotate(Math.PI/2);txt(c,a,0,0,w*.62,'#1a1b1d','Arial',600,h*.72);c.restore()},
};
// 材質只需要頭燈亮度。把回呼獨立出來，避免持有這塊圖磚的建模資料。
const signReflection=q=>{q.uniforms.uHL=uHL;q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform float uHL;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat rD=length(vViewPosition);totalEmissiveRadiance*=1.+uHL*(6.*exp(-rD*.012)+1.2);')};
// 新左營第 6 車候車位置。由月台地貼實拍拉正，縱向 530 份，兩色帶始於 382、400。
// 寬與距邊線的公尺數依觸覺磚推估。跟車序牌共用圖磚圖集，不另外開材質。
function businessMark30(c,w,h){
 c.scale(w/254,h/530);c.fillStyle='#dbe3e8';c.fillRect(0,0,254,530);
 c.fillStyle='#55575f';c.fillRect(0,382,254,18);c.fillStyle='#b1717e';c.fillRect(0,400,254,20);
 c.fillStyle='#36383f';c.textAlign='center';c.textBaseline='middle';
 c.font='600 78px "Noto Sans CJK TC","Noto Sans TC",sans-serif';
 [...'騰雲座艙'].forEach((z,j)=>c.fillText(z,127,60+87*j));
 c.font='bold 37px Arial,sans-serif';c.fillText('Business Class',127,469,231);
}
function*signBoards(t){const A=new Atlas,b=new Bl,dkp=[.13,.13,.14],wp=[.85,.86,.85],k=st.k;const inP=(x,z)=>{for(const p of t.plat)if(inside(p.p,x,z))return p.h+PY;return null};
 const plate=(uv,x,y,z,w,h,yaw,two=1)=>{const c=Math.cos(yaw),s=Math.sin(yaw);for(const f of two?[1,-1]:[1]){const q=[x+s*.012*f,z+c*.012*f],X=w/2*f;quad(b,[q[0]-c*X,y,q[1]+s*X],[q[0]+c*X,y,q[1]-s*X],[q[0]+c*X,y+h,q[1]-s*X],[q[0]-c*X,y+h,q[1]+s*X],[uv[0],uv[2],uv[1],uv[2],uv[1],uv[3],uv[0],uv[3]],[s*f,0,c*f])}};
 const hbox=(L,y,w,h,d,uf,us)=>{const c=Math.cos(L.yaw),s=Math.sin(L.yaw);for(const f of[1,-1]){plate(uf,L.x+s*d/2*f,y,L.z+c*d/2*f,w,h,L.yaw+(f<0?Math.PI:0),0);plate(us,L.x+c*w/2*f,y,L.z-s*w/2*f,d,h,L.yaw+Math.PI/2*f,0)}};
 const loc=(kk,T,offset,margin=.41)=>{const q=swp(gat(kk,T),kk,T),o=margin?sideClear.place(t,q,offset,margin):offset,x=q.gx-t.o[0]+q.nx*o,z=q.gz-t.o[1]+q.nz*o,p=inP(x,z);if(p==null&&t.s[1]>226000&&altNear(x,z,t)<2)return{x,z,y:-80,top:-80,yaw:0,q};return{x,z,y:p??(Math.abs(q.h)>.3?q.h-.25:GY),top:q.h,yaw:Math.atan2(-q.dx,-q.dz),q}};
 const post=(L,y1,col,w=.07)=>box('col',L.x,L.y,L.z,w,y1-L.y,w,L.yaw,col);
 // 里程標：以起點往終點看的左側
 const k0=W3.kOf(t.s[0]),k1=W3.kOf(t.s[1]);let n=0;for(let i=Math.ceil(k0*10-1e-6);i<k1*10;i++){const T=W3.sOfK(i/10);if(T<t.s[0]||T>=t.s[1])continue;const K0=Math.floor(i/10+1e-6),d=i-K0*10,K=K0%1000,L=loc('S',T,-2.85);if(T>312540&&T<312680&&d==0||T>350450)continue;if(inP(L.x,L.z)!=null&&d!=0)continue;
  if(d==0&&!(L.top<-5&&inP(L.x,L.z)!=null)){post(L,L.y+1.55,[.36,.31,.26],.05);plate(A.get('k'+K,112,72,DR.km(K)),L.x,L.y+1.5,L.z,.42,.27,L.yaw)}
  else if(d==5){post(L,L.y+1.35,[.36,.31,.26],.05);plate(A.get('half',96,80,DR.half),L.x,L.y+1.3,L.z,.36,.3,L.yaw)}
  else{const uv=A.get('h'+K+'.'+d,48,160,DR.hm(K,d));for(const s of[-1,1]){const y=L.yaw+Math.PI/2+s*.785+(0),h=1.02;const ox=Math.sin(y)*.1,oz=Math.cos(y)*.1;plate(uv,L.x+ox*.9,L.y,L.z+oz*.9,.2,h,y,0)}box('conc',L.x,L.y-.02,L.z,.34,.12,.34,L.yaw,W1,2)}if(++n%8==0)yield}
 // 電桿號碼
 let mi={};for(const[x,z,sd,ci,nx,nz]of t.mast||[]){if(t.s[0]>=350400)break;const s=ptN(t,x,z),K0=Math.floor(W3.kOf(s)+1e-9),K=K0%1000;const key=K+(sd<0?'a':'b');mi[key]=(mi[key]??0)+1;const no=Math.round((W3.kOf(s)-K0)*1000/45)*2+(sd<0?1:2),uv=A.get('m'+K+'/'+no,48,48,DR.mast(K,no));for(const f of[1,-1]){const yaw=Math.atan2(-nz*f,nx*f)+0,dx=-nz*f,dz=nx*f;plate(uv,x+dx*.195,GY+2.05,z+dz*.195,.27,.27,Math.atan2(dx,dz),0)}}yield;
 const edges=(kk,T,e)=>{const I=[];let a=null;for(let o=-22;o<=22.01;o+=.2){const q=loc(kk,T,o,0),v=inP(q.x,q.z)!=null;if(v&&a==null)a=o;if((!v||o>21.9)&&a!=null){I.push([a,o-.2]);a=null}}if(!I.length)return[];const nr=i=>Math.min(Math.abs(i[0]),Math.abs(i[1])),m=I.filter(i=>nr(i)<3.4).sort((p,q)=>nr(p)-nr(q))[0],R=[];if(m){const g=m[0]>0?1:-1;R.push([g>0?m[0]:m[1],g]);if(g!=(e.x>0?1:-1))R.push([g>0?m[1]:m[0],-g])}return R};
 // 依原版模擬器資料立的標（速限、鳴笛、預切復、坡度、停車標、車序牌、號誌）
 for(const e of W3.items()){const T=W3.p2t(e.pos),S=S_of(k,T);if(S<t.s[0]||S>=t.s[1])continue;const it=e.t;
  if(it=='lim'||it=='limw'){let T_L=T,L=loc(k,T,it=='lim'?-2.55:-2.75);for(let q=0;q<45&&inP(L.x,L.z)!=null;q++){T_L-=8;L=loc(k,T_L,it=='lim'?-2.55:-2.75)}const two=it=='lim'&&e.vt&&e.vt!=e.v,D=.52,y=L.y+(it=='lim'?.85:1.3);post(L,y+(two?1.06:.5),it=='lim'?[.35,.24,.16]:dkp,.06);if(it=='limw')plate(A.get('w'+e.v,96,96,DR.limw(e.v)),L.x,y,L.z,D,D,L.yaw,0);else{plate(A.get('l'+e.v,96,96,DR.lim(e.v,'#eceae2')),L.x,y,L.z,D,D,L.yaw,0);if(two)plate(A.get('t'+e.vt,96,96,DR.lim(e.vt,'#e8501c')),L.x,y+D+.04,L.z,D,D,L.yaw,0)}}
  else if(it=='whis'||it=='neut'){const L=loc(k,T,-3.05),D=.86,y=L.y+1.55,[ch,c,f,th]=it=='whis'?['鳴','#1d1b1a','#efece2',.08]:e.k=='pre'?['預','#d98a12','#ecece8',.2]:e.k=='start'?['切','#b5121b','#ecece8',.2]:['復','#13806c','#ecece8',.2];post(L,y+.2,dkp,.08);plate(A.get('d'+ch,128,128,DR.dia(ch,c,f,th)),L.x,y,L.z,D,D,L.yaw,0)}
  else if(it=='grad'){const L=loc(k,T,-3.0),g=Math.abs(e.g),s=e.g>0?1:e.g<0?-1:0;post(L,L.y+1.05,wp,.09);const uv=A.get('g'+g,80,36,DR.grad(g?String(g):'L'));const c=Math.cos(L.yaw),q=Math.sin(L.yaw),w=.5,a=s*.32,X=w;const p0=[L.x,L.y+.86,L.z],p1=[L.x+c*X,L.y+.86+a*w,L.z-q*X];quad(b,p0,p1,[p1[0],p1[1]+.2,p1[2]],[p0[0],p0[1]+.2,p0[2]],[uv[0],uv[2],uv[1],uv[2],uv[1],uv[3],uv[0],uv[3]],[q,0,c])}
  // 停車標：照大湖、路竹影片——藍底紅細框白字三行「8/10輛／電車／停車」燈箱，露天立在方柱旁，雨棚下用吊的
  else if(e.n=='臺南'&&(it=='carno'||it=='stopmk'))tnSigns(k,T,e,it,A,hbox,plate,loc,inP);
  else if(it=='stopmk')for(const[E_,g_]of(E0=>E0.length?E0:[[e.x>0?1.7:-1.7,e.x>0?1:-1]])(edges(k,T,e))){const pp=e.lab=='PP',L=loc(k,T,E_+g_*(pp?1.75:1.15)),on=inP(L.x,L.z)!=null,Y=on?L.y:L.y+.6,cv=on&&(L.top<-5||e.n=='新左營'||underCan(t,L.x,L.z,e.n,S)),uf=pp?A.get('pps',96,120,DR.pps):A.get('sb'+e.lab,120,180,DR.stopb(e.lab)),us=A.get('cas',16,16,(c,w,h)=>{c.fillStyle='#dfe2e2';c.fillRect(0,0,w,h)});
   if(cv){const w=pp?.36:.42,h=pp?.54:.63,y=Y+2.32;hbox(L,y,w,h,.14,uf,us);bar('col',[L.x,y+h,L.z],[L.x,y+h+(L.top<-5?.12:.55),L.z],.03,[.6,.62,.63])}
   else{const w=pp?.7:.6,h=pp?.86:.9,y=Y+2.02,P=loc(k,T,E_+g_*((pp?1.75:1.15)+w/2+.28));hbox(L,y,w,h,.2,uf,us);box('col',P.x,Y,P.z,.11,h+2,.11,L.yaw,[.62,.62,.58]);for(const f of[.16,.8])bar('col',[L.x,y+h*f,L.z],[P.x,y+h*f,P.z],.05,[.62,.62,.6])}}
  // 高雄：白色吊箱「高雄＋車號」；PP 停車牌藍底（影片在月台北端）
  else if(it=='carno'&&e.n=='高雄'||it=='pphang')for(const[E_,g_]of edges(k,T,e)){const pp=it=='pphang',L=loc(k,T,E_+g_*(pp?1.75:1.3));if(inP(L.x,L.z)==null)continue;const uv=pp?A.get('ppk',64,96,DR.ppk):A.get('cw高雄'+e.c,64,96,DR.carw('高雄',e.c)),un=pp?uv:A.get('cwn高雄',64,96,DR.carw('高雄',''));hbox(L,L.top+PY+2.3,.36,.54,.3,uv,un);bar('col',[L.x,L.top+PY+2.84,L.z],[L.x,L.top+PY+3.02,L.z],.03,[.6,.62,.63])}
  // 新左營：藍色吊箱，正面車號（3 車加無障礙），朝軌道面是月台側別
  else if(it=='carno'&&e.n=='新左營')edges(k,T,e).forEach(([E_,g_],i)=>{const L=loc(k,T,E_+g_*1.3);if(inP(L.x,L.z)==null)return;if(e.c===6){
    const P=loc(k,T,E_+g_*.248,0),u=g_*P.q.nx,v=g_*P.q.nz;
    if(inP(P.x,P.z)!=null){
     const uv=A.get('business30',mob?127:254,mob?265:530,businessMark30);
     const at=(x,z)=>[P.x+u*z+v*x,P.y+.013,P.z+v*z-u*x];
     quad(b,at(-.09,.189),at(.09,.189),at(.09,-.189),at(-.09,-.189),UV(...uv),[0,1,0]);
    }
   }
   const w=e.c==3?.84:.44,sd=(k=='S'?'3':'2')+((k=='S')==(i==0)?'A':'B');hbox(L,L.top+PY+2.45,w,.42,.42,e.c==3?A.get('cz3',192,96,DR.car3):A.get('c'+e.c,96,96,DR.car(e.c)),A.get('cz'+sd,96,96,DR.car(sd)));bar('col',[L.x,L.top+PY+2.87,L.z],[L.x,L.top+PY+3.07,L.z],.03,[.6,.62,.63])});
  else if(it=='kehang')for(const[E_,g_]of edges(k,T,e)){const L=loc(k,T,E_+g_*1);if(inP(L.x,L.z)==null)continue;plate(A.get('ke',96,96,DR.ke),L.x,L.top+PY+2.4,L.z,.42,.42,L.yaw,1);bar('col',[L.x,L.top+PY+2.82,L.z],[L.x,L.top+PY+3.07,L.z],.03,[.6,.62,.63])}
  // 其他有掛車序牌的站（善化、隆田、永康、新營、大湖、路竹、岡山影片都是白底：上面站名、下面大字車號）
  else if(it=='carno')for(const[E_,g_]of edges(k,T,e)){const L=loc(k,T,E_+g_*1.5);if(inP(L.x,L.z)==null)continue;const cv=L.top<-5||underCan(t,L.x,L.z,e.n,S),y=L.top+PY+(cv?2.3:1.95),uv=A.get('cw'+e.n+e.c,64,96,DR.carw(e.n,e.c));plate(uv,L.x,y,L.z,.34,.5,L.yaw,1);if(cv)bar('col',[L.x,y+.5,L.z],[L.x,y+.8,L.z],.03,[.6,.62,.63]);else{const Q=loc(k,T,E_+g_*1.98);bar('col',[Q.x,Q.y,Q.z],[Q.x,y+.02,Q.z],.06,[.5,.51,.5]);bar('col',[Q.x,y-.02,Q.z],[L.x,y-.02,L.z],.05,[.5,.51,.5])}}
  else if(it=='sig'&&e.k=='blk'){const L=loc(k,T,e.so??-2.75);if(k==='S'&&!brOn&&observedLine.blockPairs.some(r=>r[0]===Math.round(S)))continue;const labelHeight=k==='S'&&S>580134&&!brOn?(window.R3DATA.observed.low.includes(Math.round(S))?.2:1.48):k==='S'&&S>=500600&&S<580134?1.48:1.75;plate(A.get('b'+e.idA+e.idB,72,72,DR.blk(e.idA,e.idB)),L.x+L.q.dx*-.1,L.top+labelHeight,L.z+L.q.dz*-.1,.5,.5,L.yaw,0)}
  else if(it=='xsig'){const L=loc(k,T,-2.9,.56);post(L,L.top+2.62,[.14,.14,.15],.1);{const q=L.q,V=(a,r,d)=>[L.x+q.nx*Math.sin(a)*r-q.dx*d,L.top+3.01+Math.cos(a)*r,L.z+q.nz*Math.sin(a)*r-q.dz*d],dk=[.035,.037,.04];for(let i=0;i<5;i++){const a=i*1.2566,c=a+1.2566,A=V(a,.42,.32),B=V(c,.42,.32),C=V(c,.42,-.06),D=V(a,.42,-.06),O=V(0,0,.32),O2=V(0,0,-.06);for(const f of[1,-1]){quad(bl('col',L.x,L.z),A,B,O,O,[0,0,1,0,1,1,0,1],[-q.dx*f,0,-q.dz*f],dk);quad(bl('col',L.x,L.z),D,C,O2,O2,[0,0,1,0,1,1,0,1],[q.dx*f,0,q.dz*f],dk);quad(bl('col',L.x,L.z),A,B,C,D,[0,0,1,0,1,1,0,1],[q.nx*Math.sin(a+.63)*f,Math.cos(a+.63)*f,q.nz*Math.sin(a+.63)*f],dk)}
    for(let j=0;j<8;j++){const e=j*.785,g=e+.785,w=(e,d)=>{const p=V(a,.25,d);return[p[0]+q.nx*Math.cos(e)*.085,p[1]+Math.sin(e)*.085,p[2]+q.nz*Math.cos(e)*.085]};for(const f of[1,-1])quad(bl('col',L.x,L.z),w(e,.3),w(g,.3),w(g,.56),w(e,.56),[0,0,1,0,1,1,0,1],[q.nx*Math.cos(e)*f,Math.sin(e)*f,q.nz*Math.cos(e)*f],dk)}}bar('col',[L.x,L.top+2.55,L.z],V(3.14,.46,.1),.07,dk)}const sp=[];for(let i=0;i<5;i++){const a=i*1.2566,s=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:0xff2a18,depthWrite:false,transparent:true,fog:false,blending:THREE.AdditiveBlending}));s.position.set(L.x-L.q.dx*.58+L.q.nx*Math.sin(a)*.25,L.top+3.01+Math.cos(a)*.25,L.z-L.q.dz*.58+L.q.nz*Math.sin(a)*.25);s.scale.setScalar(.5);s.visible=false;add(s);sp.push(s)}CTX.xsg.push({xz:e.xz,sp})}
  if(++n%10==0)yield}
 // 曲線標 S.C / R=
 for(const c of W3.curves()){const T=W3.p2t(c.pos),S=S_of(k,T);if(S<t.s[0]||S>=t.s[1])continue;const L=loc(k,T,-2.5);[[c.tag,-1],['R='+c.R,1]].forEach(([s,f])=>{const y=L.yaw+f*.6;plate(A.get('v'+s,40,120,DR.curve(s)),L.x+Math.sin(y)*.06,L.y+.05,L.z+Math.cos(y)*.06,.17,.52,y,0)})}
 if(t.s[1]>580134)signs25(t,A,b);
 if(b.k){const tx=A.texture(b,an);const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setIndex(b.i);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tx,alphaTest:.4,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.06}));m.material.onBeforeCompile=signReflection;m.userData.tx=1;add(m)}}

// ============= 站名牌：照內惟站實物（左上局徽、右側行政區框、綠帶公里數、下方鄰站中英文） =============
const DIST_={山里:'臺東縣|卑南鄉',鹿野:'臺東縣|鹿野鄉',瑞源:'臺東縣|鹿野鄉',瑞和:'臺東縣|鹿野鄉',關山:'臺東縣|關山鎮',海端:'臺東縣|關山鎮',池上:'臺東縣|池上鄉',富里:'花蓮縣|富里鄉',東竹:'花蓮縣|富里鄉',東里:'花蓮縣|富里鄉',玉里:'花蓮縣|玉里鎮',三民:'花蓮縣|玉里鎮',瑞穗:'花蓮縣|瑞穗鄉',富源:'花蓮縣|瑞穗鄉',大富:'花蓮縣|光復鄉',光復:'花蓮縣|光復鄉',萬榮:'花蓮縣|鳳林鎮',鳳林:'花蓮縣|鳳林鎮',南平:'花蓮縣|鳳林鎮',林榮新光:'花蓮縣|鳳林鎮',豐田:'花蓮縣|壽豐鄉',壽豐:'花蓮縣|壽豐鄉',平和:'花蓮縣|壽豐鄉',志學:'花蓮縣|壽豐鄉',吉安:'花蓮縣|吉安鄉',花蓮:'花蓮縣|花蓮市',北埔:'花蓮縣|新城鄉',景美:'花蓮縣|秀林鄉',新城:'花蓮縣|新城鄉',崇德:'花蓮縣|秀林鄉',和仁:'花蓮縣|秀林鄉',和平:'花蓮縣|秀林鄉',漢本:'宜蘭縣|南澳鄉',武塔:'宜蘭縣|南澳鄉',南澳:'宜蘭縣|南澳鄉',東澳:'宜蘭縣|南澳鄉',永樂:'宜蘭縣|蘇澳鎮',蘇澳新:'宜蘭縣|蘇澳鎮',新馬:'宜蘭縣|蘇澳鎮',冬山:'宜蘭縣|冬山鄉',羅東:'宜蘭縣|羅東鎮',中里:'宜蘭縣|五結鄉',二結:'宜蘭縣|五結鄉',宜蘭:'宜蘭縣|宜蘭市',四城:'宜蘭縣|礁溪鄉',礁溪:'宜蘭縣|礁溪鄉',頂埔:'宜蘭縣|頭城鎮',頭城:'宜蘭縣|頭城鎮',彰化:'彰化縣|彰化市',花壇:'彰化縣|花壇鄉',大村:'彰化縣|大村鄉',員林:'彰化縣|員林市',永靖:'彰化縣|永靖鄉',社頭:'彰化縣|社頭鄉',田中:'彰化縣|田中鎮',二水:'彰化縣|二水鄉',林內:'雲林縣|林內鄉',石榴:'雲林縣|斗六市',斗六:'雲林縣|斗六市',斗南:'雲林縣|斗南鎮',石龜:'雲林縣|斗南鎮',大林:'嘉義縣|大林鎮',民雄:'嘉義縣|民雄鄉',嘉北:'嘉義市|東　區',嘉義:'嘉義市|西　區',水上:'嘉義縣|水上鄉',南靖:'嘉義縣|水上鄉',後壁:'臺南市|後壁區',新營:'臺南市|新營區',柳營:'臺南市|柳營區',林鳳營:'臺南市|六甲區',隆田:'臺南市|官田區',拔林:'臺南市|官田區',善化:'臺南市|善化區',新市:'臺南市|新市區',永康:'臺南市|永康區',大橋:'臺南市|永康區',臺南:'臺南市|東　區',保安:'臺南市|仁德區',仁德:'臺南市|仁德區',中洲:'臺南市|仁德區',大湖:'高雄市|路竹區',路竹:'高雄市|路竹區',岡山:'高雄市|岡山區',橋頭:'高雄市|橋頭區',楠梓:'高雄市|楠梓區',新左營:'高雄市|左營區',左營:'高雄市|左營區',內惟:'高雄市|鼓山區',美術館:'高雄市|鼓山區',鼓山:'高雄市|鼓山區',三塊厝:'高雄市|三民區',高雄:'高雄市|三民區',民族:'高雄市|三民區',後庄:'高雄市|大寮區',九曲堂:'高雄市|大樹區',屏東:'屏東縣|屏東市',歸來:'屏東縣|屏東市',六塊厝:'屏東縣|屏東市',麟洛:'屏東縣|麟洛鄉',西勢:'屏東縣|竹田鄉',竹田:'屏東縣|竹田鄉',潮州:'屏東縣|潮州鎮',崁頂:'屏東縣|崁頂鄉',南州:'屏東縣|南州鄉',鎮安:'屏東縣|林邊鄉',林邊:'屏東縣|林邊鄉',佳冬:'屏東縣|佳冬鄉',東海:'屏東縣|枋寮鄉',枋寮:'屏東縣|枋寮鄉'},ENS={美術館:'Museum of|Fine Arts',左營:'Zuoying|(Jiucheng)'};
function nameBoard(n,band,flip,list=LI.st){return(c,w,h)=>{const i=list.findIndex(s=>s.n==n),s=list[i],a=list[i+(flip?-1:1)],b=list[i-(flip?-1:1)],F='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',A_='Arial,sans-serif',km=q=>{const e=q&&TRAKm.edge(n,q.n);return e?Math.abs(e.y-e.x).toFixed(1)+'公里(km)':''};c.fillStyle='#f7f8f7';c.fillRect(0,0,w,h);
  c.strokeStyle='#1d3f9a';c.lineWidth=w*.007;c.beginPath();c.arc(w*.1,h*.17,h*.082,0,7);c.stroke();{const X=w*.1,Y=h*.17,R=h*.082,b=(x,y,a,q)=>{c.fillStyle='#1d3f9a';c.fillRect(X+x*R,Y+y*R,a*R,q*R)};c.fillStyle='#1d3f9a';b(-.34,-.62,.68,.3);b(-.1,-.4,.2,.95);b(-.62,.4,1.24,.2);b(-.98,-.09,.72,.17);b(.26,-.09,.72,.17);c.fillStyle='#f7f8f7';c.fillRect(X-R*1.12,Y-R*.2,R*.24,R*.1);c.fillRect(X+R*.88,Y-R*.2,R*.24,R*.1)}
  txt(c,n,w*.5,h*.255,h*(n.length>2?.25:.29),'#141517',F,800,w*.5);txt(c,(ENS[n]||s.en).replace('|',' '),w*.5,h*.475,h*.125,'#141517',A_,700,w*.55);const d=DIST_[n];if(d){c.strokeStyle='#1d3f9a';c.lineWidth=w*.005;c.beginPath();c.roundRect(w*.77,h*.32,w*.155,h*.2,h*.025);c.stroke();d.split('|').forEach((q,k)=>txt(c,q,w*.8475,h*(.375+k*.092),h*.075,'#141517',F,600,w*.14))}
  c.fillStyle=band;c.fillRect(0,h*.57,w,h*.165);const dk=band=='#17803a'?'#0c1a10':'#f4f6fa';if(a)txt(c,'◀ '+km(a),w*.255,h*.655,h*.1,dk,F,800,w*.42);if(b)txt(c,km(b)+' ▶',w*.745,h*.655,h*.1,dk,F,800,w*.42);
  const nb=(q,x0)=>{if(!q)return;txt(c,q.n,x0+w*.105,h*.865,h*.115,'#141517',F,800,w*.19);const e=(ENS[q.n]||q.en||'').split('|');e.forEach((r,k)=>txt(c,r,x0+w*.325,h*(e.length>1?.825+k*.085:.87),h*.07,'#141517',A_,700,w*.21))};nb(a,w*.03);nb(b,w*.51)}}
sign=function(){return null};
// 橫式站名牌：照路程影片與照片，幾乎都是白底綠帶、兩支腳站在月台上；例外寫在 NBX
// 員林褐色帶（0:13:13）；拔林、永康吊在雨棚下（1:26、1:32）；南州、加祿、枋寮、九曲堂白底沒有色帶；岡山、嘉義、彰化影片沒有大型橫牌，不放；斗六、新市白腳，其餘灰腳
const NBX={員林:{b:'#7a5236'},拔林:{u:1},永康:{u:1},南州:{b:0},枋寮:{b:0},加祿:{b:0},九曲堂:{b:0},岡山:0,嘉義:0,彰化:0,斗六:{l:[.86,.87,.86]},新市:{l:[.86,.87,.86]},後庄:{l:[.13,.25,.52]}};
const nbMat=(n,b,f)=>panelCache()["station:"+n+f]??=new THREE.MeshLambertMaterial({map:ctex(640,380,b?nameBoard(n,b,f):(c,w,h)=>{c.fillStyle='#f7f8f7';c.fillRect(0,0,w,h);txt(c,n,w/2,h*.42,h*.36,'#141517','"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',800,w*.8);txt(c,LI.st.find(s=>s.n==n).en,w/2,h*.75,h*.16,'#141517','Arial,sans-serif',700,w*.8)}),emissive:0xffffff,emissiveIntensity:0});
// x,z＝牌子中心、nx,nz＝往右（里程增加方向的右手邊）的單位向量、roof＝雨棚底高（要吊的才用）
function nbPut(n,x,z,h,nx,nz,roof){const X=NBX[n];if(X===0)return;for(let q=0;q<2;q++)if((G&&G.mast||[]).some(k=>Math.hypot(k[0]-x,k[1]-z)<1.35)){x+=-nz*2.4;z+=nx*2.4}const b=X&&X.b!=null?X.b:'#17803a',W=1.72,H=1.02,tx=-nz,tz=nx,yw=Math.atan2(nx,nz),hung=X&&X.u&&roof,cy=hung?roof-1.05:PY+1.5,lg=X&&X.l||[.5,.52,.53],y=h+cy;
 for(const f of[1,-1]){const m=plane(nbMat(n,b,f>0),W,H,x+nx*.045*f,y,z+nz*.045*f,yw+(f<0?Math.PI:0));m&&(m.material.side=THREE.FrontSide)}
 box('col',x,y-H/2-.02,z,W+.05,H+.04,.07,yw,lg);const y0=hung?y+H/2:h+PY,y1=hung?h+roof:y+H/2+.06;for(const e of[-1,1]){const k=hung?.6:W/2+.05;box('col',x+tx*e*k,y0,z+tz*e*k,hung?.05:.09,y1-y0,hung?.05:.09,yw,lg);if(!hung)box('col',x+tx*e*k,h+PY,z+tz*e*k,.2,.03,.2,yw,[.4,.41,.42])}if(!hung)box('col',x,h+PY+.32,z,W+.1,.05,.05,yw,lg)}

// 這個位置頭上有沒有雨棚（決定車序牌用吊的還是立桿）
function underCan(t,x,z,n,S){if(n=='楠梓')return S>176694&&S<176866;if(PH[n]){const[s,o]=offS(t,[x,z]);return!!phAt(n,s,o)}let B=null,bd=1e9;for(const c of t.can)for(let i=0;i<c.c.length;i++){const p=c.c[i],d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;B=[c,i]}}if(!B||bd>400)return false;const[c,i]=B,m=c.c.length,big=BIG.has(n),old=(!big&&Math.abs(c.h)<1)||['田中','二水','隆田'].includes(n),lo=old?Math.max(3,Math.floor(m/2-12)):big?4:Math.max(3,Math.floor(m/2-20));return i>lo&&i<m-lo-2}
// 牌子兩面都印正面（原本雙面材質從背後看會變鏡像字）
plane=function(m,w,h,x,y,z,yaw){let G=new THREE.PlaneGeometry(w,h);if(m.map&&m.side!=THREE.BackSide){m.side=THREE.FrontSide;const P=[],N=[],U=[],I=[];for(const f of[1,-1]){const o=P.length/3,p=G.attributes.position,u=G.attributes.uv;for(let i=0;i<4;i++){P.push(p.getX(i)*f,p.getY(i),.006*f);N.push(0,0,f);U.push(u.getX(i),u.getY(i))}for(const i of G.index.array)I.push(o+i)}G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I)}const g=new THREE.Mesh(G,m);g.position.set(x,y,z);g.rotation.y=yaw;g.updateMatrix();add(g);return g};

function tnSigns(k,T,e,it,A,hbox,plate,loc,inP){for(const d of[-1,1]){let o=null;for(let q=0;q<9;q+=.1){const z=loc(k,T,d*q);if(inP(z.x,z.z)!=null){o=d*q;break}}if(o==null)continue;const L=loc(k,T,o+d*1.35),west=(k=='S')==(d<0),sd=west?'1B':'2A',us=A.get('tns'+sd,64,120,(c,w,h)=>{c.fillStyle='#24507e';c.fillRect(0,0,w,h);txt(c,sd,w/2,h*.42,h*.34,'#fff','Arial',800);c.fillStyle=sd=='1B'?'#1fb46a':'#27a9e0';c.fillRect(w*.15,h*.72,w*.7,h*.07)}),pp=e.lab=='PP',y=L.top+PY+2.22,wh=(n)=>A.get('tnc'+n,96,144,(c,w,h)=>{c.fillStyle='#fbfcfc';c.fillRect(0,0,w,h);txt(c,'臺南',w/2,h*.17,h*.13,'#2a2d31');txt(c,'Tainan',w/2,h*.29,h*.075,'#2a2d31',void 0,600);txt(c,n,w/2,h*.65,h*.48,'#1c1e21','Arial',700)});
  if(it=='carno')hbox(L,y,.4,.6,.2,wh(String(e.c)),us);else{const uf=pp?A.get('tnpp',96,144,(c,w,h)=>{c.fillStyle='#dfe8fb';c.fillRect(0,0,w,h);c.fillStyle='#1f56d0';c.fillRect(4,4,w-8,h-8);txt(c,'PP',w/2,h*.28,h*.36,'#fff','Arial',800);c.fillStyle='#fff';c.fillRect(12,h*.49,w-24,3);txt(c,'停',w/2,h*.74,h*.38,'#fff')}):A.get('sb'+e.lab,120,180,DR.stopb(e.lab)),M=loc(k,T,o+d*(pp?1.12:.92));hbox(M,y,.4,.6,.2,uf,us);if(pp)hbox(loc(k,T,o+d*1.54),y,.4,.6,.2,wh('1A'),us)}
  bar('col',[L.x,y+.6,L.z],[L.x,L.top+4.1,L.z],.03,[.6,.62,.63])}}
