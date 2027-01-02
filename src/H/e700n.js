// EMU700 無階化。700 自己的車體與端面，重用 X8 的批次幾何及遊戲的燈光控制。
{
 const {cars,sides,mesh,mat,basic,batch,canvas,color,plane,floor}=X7;
 // 貼圖底色先抵銷遊戲的 ACES 色調，日光下才會接近實車照取到的 #2f4699、#e89c44。
 const blue='#41549f',orange='#f5993c',white='#efefed',seam=9.355;
 const T=new Map();
 const rect=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 const text=(c,t,x,y,h,f,w,style='600')=>{
  c.fillStyle=f;c.font=style+' '+h+'px "Noto Sans CJK TC",Arial,sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w)
 };
 // 車頭寫 Railways（720），車側近照是 Railway
 function brand(c,x,y,w,h,f,line='Taiwan Railways Administration',bold=500){
  c.save();c.translate(x,y);c.scale(w/160,h/44);c.fillStyle=f;
  c.fill(new Path2D('M0 2H80Q100 5 84 15L69 19L93 26L149 1H157V31H112L124 25H149V9L94 33L51 17L76 12Q85 8 75 8H51L35 32H25L40 8H0Z'));
  c.font=bold+' 9.4px "Century Gothic","Futura","Noto Sans",Arial,sans-serif';c.textAlign='left';c.textBaseline='alphabetic';const q=c.measureText(line).width;c.translate(1,43.4);c.scale(158/q,1);c.fillText(line,0,0);c.restore()
 }
 // 正視比例以車身 2.890 m 校正，EMC725 正面、側面照 42、斜面 3／41。
 // 車頭的弧度有兩個方向。中央鉤罩最凸，兩側越接近藍色轉角越往後退。
 const rows=[[.37,.52,1.269],[.55,.606,1.3],[.8,.716,1.341],[1.02,.784,1.376],[1.18,.828,1.402],[1.28,.849,1.418],[1.37,.862,1.431],[1.45,.868,1.437],[1.605,.858,1.443],[1.665,.735,1.445],[1.78,.68,1.445],[2.12,.654,1.445],[2.63,.548,1.445],[3.12,.44,1.44],[3.34,.395,1.427],[3.43,.37,1.4],[3.5,.34,1.352],[3.555,.303,1.29],[3.63,.27,.997],[3.66,.235,.8],[3.7,.12,.22]];
 // 裙板下緣中央拱起 0.205 m，到離中線 1.1 m 處歸零。橫座標以該列半寬為 1。
 const arch=x=>.5+.5*Math.cos(Math.PI*Math.min(1,Math.abs(x)/1.12)**1.28);
 function profile(y,k){
  let i=1;while(i<rows.length-1&&rows[i][0]<y)i++;
  const a=rows[i-1],b=rows[i];return a[k]+(b[k]-a[k])*Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])))
 }
 function frontZ(x,y){
  const r=Math.min(1,Math.abs(x)/profile(y,2)),q=profile(y,1);
  return seam+q*Math.sqrt(Math.max(0,1-r**8))*(1-.18*r*r)
 }
 // 依指定的外法線自動決定四邊形正反面
 function facing(b,v,c,o){
  const [p,q,r]=v,A=q.map((t,i)=>t-p[i]),B=r.map((t,i)=>t-p[i]),n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];
  const w=n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0?v.slice().reverse():v;b.q(w.length<4?[...w,w[2]]:w,color(c))
 }
 function face(a){
  return mat('mask'+a.n,()=>{
   const t=ctex(mob?832:1344,mob?1008:1628,(c,w,h)=>{
    c.scale(w/3,h/3.64);c.translate(1.5,3.7);c.scale(1,-1);
    const R=(x,y,w,h,f,r=0)=>rect(c,x,y,w,h,r,f);
    // EMC721 前窗外框 870 px／全寬約 1030 px，兩燈中心距 105 px，格柵與罩蓋分割線依同一比例。
    R(-1.5,.06,3,3.64,blue);
    const yellow=c.createLinearGradient(0,1.14,0,1.70);
    yellow.addColorStop(0,'#fbad45');yellow.addColorStop(.8,'#ffb950');yellow.addColorStop(.86,'#f5993c');yellow.addColorStop(1,'#f5993c');
    c.beginPath();c.moveTo(-1.283,3.71);c.lineTo(-1.283,1.605);c.bezierCurveTo(-.86,1.375,-.42,1.165,0,1.165);c.bezierCurveTo(.42,1.165,.86,1.375,1.283,1.605);c.lineTo(1.283,3.71);c.fillStyle=yellow;c.fill();
    const g=c.createLinearGradient(0,1.633,0,3.7);
    ['#a09fa3','#aaa9ac','#a8a8ac','#b7b6b8'].forEach((x,i)=>g.addColorStop(i/3,x));
    R(-1.232,1.64,2.464,2.18,g,.081);
    const v=c.createLinearGradient(0,2.14,0,3.047);
    ['#27313b','#343b43','#3d474d','#62717a','#3e454b'].forEach((x,i)=>v.addColorStop(i/4,x));
    R(-1.214,2.124,2.428,.921,'#1b1b23',.088);
    R(-1.157,2.181,2.314,.807,v,.051);
    for(const e of sides){
     for(let j=0;j<=14;j++)R(-1.094+.156*j,e>0?3.013:2.139,.007,.007,'#787675',.003);
     for(let j=0;j<6;j++)R(e*1.192,2.232+.135*j,.007,.007,'#7f7b7a',.003)
    }
    // 前窗透光，色帶源自 720、739 的遮陽簾及天空反射。內側另建控台、隔牆。
    c.globalCompositeOperation='destination-out';
    R(-1.157,2.181,2.314,.807,'rgba(0,0,0,.48)',.051);
    c.globalCompositeOperation='source-over';
    R(-1.124,2.762,2.248,.198,'rgba(141,160,178,.23)',.018);
    R(-1.133,2.183,.341,.209,'#aaa892',.003);
    R(-1.154,2.379,.397,.011,'#585b60');
    R(.802,2.867,.029,.074,'#b1b3ae',.003);
    R(.805,2.878,.023,.059,'#434955',.003);
    R(-1.091,2.946,.087,.024,'#d4d6ce',.007);
    R(-.327,3.183,.648,.297,'#26272c',.146);
    R(-.279,3.222,.552,.218,'#a9a7a2',.109);
    R(.485,3.18,.542,.267,'#2b2a2d',.012);R(.53,3.222,.452,.182,'#2a2224',.008);
    // 右下黑網格略向上傾，罩蓋折線和鉸鏈分開建。
    c.save();c.translate(.80,.702);c.transform(1,0,.1,1,0,0);
    R(0,0,.295,.144,'#15151c',.014);
    for(let i=1;i<19;i++)R(.015*i,.004,.002,.133,'#484750');
    for(let i=1;i<9;i++)R(.006,.015*i,.282,.002,'#494951');c.restore();
    c.strokeStyle='#8b5728';c.lineWidth=.004;c.beginPath();
    c.moveTo(-.906,1.403);c.lineTo(-.892,1.445);c.lineTo(-.584,1.445);c.lineTo(-.584,1.503);
    c.lineTo(.584,1.503);c.lineTo(.584,1.445);c.lineTo(.882,1.445);c.lineTo(.902,1.408);c.stroke();
    R(-.007,1.463,.012,.011,'#6e411a',.005);
    c.scale(1,-1);brand(c,-1.115,-3.42,.687,.184,'#3f55a6');
    // 車號每列不同，貼在 no7 那張小圖，不畫在共用的面罩上
   });t.anisotropy=mob?2:4;return new THREE.MeshPhongMaterial({map:t,specular:0x282828,shininess:19,transparent:true,side:THREE.FrontSide})
  })
 }
 function nose(g,a,B){
  const p=[],u=[],ix=[],n=36,N=n+3;
  // 每列左右各多一點，接到車身斷面。下段往前斜，跟側面的斜邊對齊。
  const join=(y,e)=>{
   const l=Math.max(0,(.955-y)/.615);
   let i=1;while(i<cross.length-1&&cross[i][1]<y)i++;
   const [x0,y0]=cross[i-1],[x1,y1]=cross[i];
   return [e*(x0+(x1-x0)*Math.max(0,(y-y0)/(y1-y0))-.07*l),y,seam-.51+.349*l]
  };
  for(let j=0;j<rows.length;j++)for(let i=-1;i<=n+1;i++){
   if(i<0||i>n){
    const [x,y,z]=join(rows[j][0],i<0?-1:1);p.push(x,y,z);u.push(.5+x/3,(y-.06)/3.64);
    const k=p.length/3-1;if(i>0&&j)ix.push(k-N-1,k-N,k,k-N-1,k,k-1);continue
   }
   const t=Math.sin((i/n-.5)*Math.PI),x=t*rows[j][2],y=rows[j][0]+(j===0?.205*arch(x):j===1?.078*arch(x):j===2?.02*arch(x):0);
   const z=i===0||i===n?seam:frontZ(x,y);
   p.push(x,y,z);u.push(.5+x/3,(y-.06)/3.64);
   const k=p.length/3-1;if(j)ix.push(k-N-1,k-N,k,k-N-1,k,k-1)
  }
  // 車頂與兩側平順接回車殼
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
  geo.setIndex(ix);geo.computeVertexNormals();mesh(g,geo,face(a)).castShadow=true;
  const {b,box}=B,rod=(points,w,f,d=.021)=>{
   const path=points.map(([x,y])=>[x,y,frontZ(x,y)+d]);
   for(let i=1;i<path.length;i++)b.rod(path[i-1],path[i],w,color(f))
  };
  // 雙頭燈、遠燈和紅尾燈用獨立燈座；沿曲面投影
  for(const e of sides){
   const cx=[.157,.611,.902],ring=(k,y,r0,r1,f,d0,d1=d0,a0=0,a1=2)=>{
    const m=mob?12:20,pt=(i,r,d)=>{const t=(a0+(a1-a0)*i/m)*Math.PI,h=e*cx[k]+Math.cos(t)*r,l=y+Math.sin(t)*r;return[h,l,frontZ(h,l)+d]};
    for(let i=0;i<m;i++)b.q([pt(i,r0,d1),pt(i,r1,d0),pt(i+1,r1,d0),pt(i+1,r0,d1)],color(f))
   };
   // 頭燈（上）：灰底座、反光碗。
   ring(0,3.33,.086,.109,0x8f8d88,.02,.03);ring(0,3.33,.045,.086,0xd9d7cf,.03,.014);ring(0,3.33,0,.045,0xf3f0e4,.014,.022);
   // 遠燈（下內側）：黑膠邊、米灰壓圈、玻璃，前面兩支直桿。
   ring(1,1.818,.113,.127,0x1d1d1f,.014,.03);ring(1,1.818,.083,.113,0xa79d87,.03);ring(1,1.818,.055,.083,0x6c706e,.022,.014);ring(1,1.818,.026,.055,0x8f9491,.014,.01);ring(1,1.818,0,.026,0xc9ccc6,.012);
   // 尾燈（下外側）：上半圈凸框、下半片平板、深紅凸燈罩。
   ring(2,1.818,.08,.142,0xbab8b6,.016,.026,1,2);ring(2,1.818,.122,.13,0x86847f,.014,.036,0,1);ring(2,1.818,.08,.122,0xb3b1af,.036,.03,0,1);
   ring(2,1.818,.07,.08,0x1f1b1c,.034,.05);ring(2,1.818,.038,.07,0x2e1516,.05,.085);ring(2,1.818,0,.038,0x4a2022,.085,.094);
   for(const j of sides){
    b.rod([.611*e+.069*j,1.75,frontZ(.611,1.75)+.05],[.611*e+.069*j,1.886,frontZ(.611,1.886)+.05],.009,color(0x57534d));
    box(.902*e+.142*j,1.822,frontZ(.902+.142*j*e,1.82)+.03,.034,.012,.02,0x8b8986)
   }
   box(.902*e,1.972,frontZ(.902,1.972)+.03,.02,.05,.034,0x8d8b88);
   const x=e*.419;
   rod([[x+.223,2.079],[x+.035,2.191],[x-.188,2.281]],.012,0x282526,.047);
   rod([[x+.22,2.09],[x-.086,2.258]],.008,0x393939,.052);
   rod([[x-.585,2.344],[x-.23,2.293],[x+.014,2.231]],.013,0x191a1d,.056);
   box(x+.228,2.078,frontZ(x+.228,2.078)+.032,.075,.041,.066,0x525458);
   rod([[e*.888,1.40],[e*.872,1.3],[e*.80,.98],[e*.70,.62],[e*.655,.49]],.008,0x1a2a60,.006);
   for(const [x,y] of [[.898,1.307],[.69,.545]])box(e*x,y,frontZ(x,y)+.015,.067,.026,.041,0x484443);
   box(e*.785,.404,9.114,.14,.19,.52,0x222329);
  }
  box(0,2.08,frontZ(0,2.08)+.031,.048,.032,.051,0x323033);
  box(0,.345,9.147,2.06,.33,.425,0x2d2e2c);
  box(0,2.27,7.247,2.657,2.159,.055,0x504d48);
  box(0,2.061,9.26,2.44,.306,.657,0x353331);
  for(const e of sides){
   box(e*.65,2.248,9.186,.623,.224,.166,0x302f30);
   box(e*.65,2.12,7.889,.444,.5,.101,0x4b262c)
  }
  // 車鼻最上橫列封口，接縫兩邊採用相同的斷面節點。
  for(let i=0;i<n;i++){
   const k=3*((rows.length-1)*N+i+1),front=p.slice(k,k+3),next=p.slice(k+3,k+6);
   b.q([front,next,[next[0],3.7,seam],[front[0],3.7,seam]],color(0xb7b6b8))
  }
  b.q([[-.22,3.7,seam],[.22,3.7,seam],[0,3.7,seam-.51],[-.22,3.7,seam]],color(0xb7b6b8));
 }
 // 壓紋不鏽鋼及腰帶。外板跟車內用同一張門窗表，玻璃放在兩片板中間。
 // 下緣跟車頭同一條弧線，從腰帶慢慢收進去（720、739 的門柱看得到這個彎）。
 const cross=[[1.352,.885],[1.376,1.02],[1.402,1.18],[1.431,1.37],[1.443,1.6],[1.445,1.75],[1.445,3.12],[1.42,3.34],[1.25,3.5],[.8,3.63],[0,3.7]];
 const signs=a=>[a.doors[0]+1.62,a.doors[2]-1.62],stateZ=z=>z+(z<0?.66:-.66);
 function sheet(g,a,B,e,start,end){
  const len=end-start;
  const key='skin'+a.n+'_'+e;
  const material=mat(key,()=>{
   const k=mob?68:104,t=ctex(Math.round(len*k),Math.round(2.815*k),(c,w,h)=>{
    c.scale(w/len,h/2.815);const u=z=>end-z,Y=y=>3.7-y;
    const R=(x,y,w,h,f,r=0)=>rect(c,x,Y(y+h),w,h,r,f);
    const steel=c.createLinearGradient(0,0,0,2.815);
    ['#98999b','#9e9fa1','#9d9ea0','#a6a7a9','#a2a3a4','#969697','#858485'].forEach((q,j)=>steel.addColorStop(j/6,q));
    c.fillStyle=steel;c.fillRect(0,0,len,2.815);
    const random=rnd8(73);
     for(let i=0;i<1000;i++)R(random()*len,.885,.008,2.66,i%2?'#ffffff08':'#00000009');
     // 薄鈑點焊後的微微起伏：斜看才明顯的亮暗塊，加上每 0.74 m 一道若有似無的骨架痕和焊點（照 5、22、30）
     for(let i=0;i<170;i++){
      const x=random()*len,y=Y(2.05+random()*1.25),r=.12+random()*.3,f=i%2?'255,250,240':'40,34,28';
      const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba('+f+',.055)');g.addColorStop(1,'rgba('+f+',0)');
      c.save();c.translate(x,y);c.scale(1,.42);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
     }
     for(let x=.42;x<len;x+=.742){R(x,1.99,.012,1.36,'#ffffff0b');R(x+.012,1.99,.006,1.36,'#0000000d');for(let y=2.06;y<3.34;y+=.085)R(x+.004,y,.006,.006,'#3a322a1c',.003)}
     // 窗高一半的水平接縫、窗台上方折線、腰帶下方到鑲條之間漸暗
     R(0,2.637,len,.006,'#726a61');R(0,2.643,len,.005,'#a29a90');
     R(0,1.952,len,.012,'#7a7168');R(0,1.964,len,.010,'#a8a197');
     const low=c.createLinearGradient(0,Y(1.584),0,Y(1.11));low.addColorStop(0,'rgba(46,38,30,0)');low.addColorStop(1,'rgba(40,37,34,.17)');c.fillStyle=low;c.fillRect(0,Y(1.584),len,.474);
     // 裙板鑲條：上緣 1.11，一般段下緣 .955；門前低到 .885，中間斜角過渡
     R(0,.885,len,.225,'#9f9f9e');R(0,1.106,len,.008,'#686663');R(0,1.098,len,.008,'#b6b5b3');
     const low7=[];for(const d of a.doors)low7.push([u(d)-1.49,u(d)-1.39,u(d)+1.39,u(d)+1.49]);low7.sort((p,q)=>p[0]-q[0]);
     const edge=[[0,.955]];for(const [p,q,r,t] of low7)edge.push([p,.955],[q,.887],[r,.887],[t,.955]);edge.push([len,.955]);
     for(const [p,q,r,t] of low7){for(const x of [q-.02,r+.012])R(x,.9,.007,.2,'#6a625a')}
     for(let i=0;i<low7.length-1;i++)R((low7[i][3]+low7[i+1][0])/2,.96,.006,.14,'#6f675e');
     const trace=()=>{c.beginPath();edge.forEach(([x,y],i)=>i?c.lineTo(x,Y(y)):c.moveTo(x,Y(y)))};
     c.lineJoin='round';trace();c.strokeStyle='#5d554c';c.lineWidth=.052;c.stroke();trace();c.strokeStyle='#c8c7c4';c.lineWidth=.03;c.stroke();
     c.globalCompositeOperation='destination-out';trace();c.lineTo(len,2.9);c.lineTo(0,2.9);c.closePath();c.fill();c.globalCompositeOperation='source-over';
    R(0,3.39,len,.061,blue);
    if(a.cab){
     c.beginPath();c.moveTo(0,.214);c.lineTo(1.48,.214);c.quadraticCurveTo(1.28,.214,1.172,.445);
     c.lineTo(.013,2.745);c.lineTo(0,2.745);c.fillStyle=blue;c.fill();
     R(.423,2.286,.752,.867,'#bec2c5',.137);R(.458,2.319,.682,.799,'#171f23',.11);
     R(.493,3.008,.609,.041,'#d1d0c8');R(1.21,2.297,.435,.415,'#5c5b57');
     for(let i=0;i<9;i++)R(1.21,2.297+i*.048,.435,.018,'#bdbbb7');
    }
    for(const d of a.cab?[-1]:sides){
     const z=d>0?end:start,sl=x=>u(z)+d*x;
     c.beginPath();c.moveTo(sl(0),Y(3.39));c.lineTo(sl(.39),Y(3.39));
     c.lineTo(sl(1.05),Y(2.05));c.quadraticCurveTo(sl(1.12),Y(1.935),sl(1.29),Y(1.92));
     c.lineTo(sl(0),Y(1.92));c.fillStyle=blue;c.fill()
    }
    for(const [y,h,col] of [[1.584,.071,orange],[1.655,.109,white],[1.764,.156,blue]])R(0,y,len,h,col);
    const cut=(z,y,w,h,r)=>{c.globalCompositeOperation='destination-out';R(u(z)-w/2,y,w,h,'#000',r);c.globalCompositeOperation='source-over'};
    for(const [z,k] of X7.windows(a,e)){
     const W=k===2?.55:1.178,H=k===2?.398:.682,y=floor+(k===2?1.302:1.26)-H/2;
     R(u(z)-W/2-.058,y-.058,W+.116,H+.116,'#aaa69e',k===2?.24:.185);R(u(z)-W/2-.05,y-.05,W+.1,H+.1,'#232324',k===2?.232:.177);
     cut(z,y,W,H,k===2?.18:.13);
     if(k===1){R(u(z)-W/2,y+.452,W,.036,'#c6c6c4');c.strokeStyle='#bcbcba';c.lineWidth=.026;c.beginPath();c.roundRect(u(z)-W/2+.013,Y(y+H-.013),W-.026,H-.475,[.115,.115,.01,.01]);c.stroke()}
    }
    for(const d of a.doors){
     R(u(d)-.637,1.132,1.274,1.914,'#505055',.034);cut(d,floor,1.20,1.83,0);
     for(const x of [-.705,.697]){R(u(d)+x,1.11,.008,2.28,'#766e64');R(u(d)+x+(x<0?.008:-.006),1.11,.006,2.28,'#a29b90')}
      // 門楣上方的獨立小鈑和兩側立柱鉚釘
      R(u(d)-.69,3.335,1.38,.006,'#7b7369');for(const x of [-.672,.666])for(let y=1.2;y<3.05;y+=.116)R(u(d)+x,y,.009,.009,'#5d564d',.0045)
    }
    for(const z of signs(a)){R(u(z)-.263,3.019,.526,.2,'#111214',.032);R(u(z)-.257,3.025,.514,.188,'#332c2e',.027);if(a.et){const q=stateZ(z);R(u(q)-.305,3.018,.61,.214,'#151516',.107)}}
   });t.anisotropy=mob?2:4;
   // 車殼內面是客室的白牆，不是腰帶；跟室內一樣不吃外面的光
   const m=LAMB({map:t,alphaTest:.48,side:THREE.DoubleSide});
   m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>','if(!gl_FrontFacing)outgoingLight=vec3(.50,.49,.47);\n#include <opaque_fragment>')};
   m.customProgramCacheKey=()=>'skin7';return m
  });
  const p=[],uv=[],ix=[];
  for(const [x,y] of cross.slice(0,9)){
   const k=p.length/3;
   for(const z of [end,start]){p.push(e*x,y,z);uv.push((end-z)/len,(y-.885)/2.815)}
   if(k)ix.push(...e>0?[k-2,k-1,k,k,k-1,k+1]:[k-2,k,k-1,k,k+1,k-1])
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  mesh(g,geo,material).castShadow=true;
  for(const [z,k] of X7.windows(a,e)){
   plane(g,k===2?mat('smoke',()=>LAMB({color:0x939c98})):mat('tint7',()=>LAMB({color:0x1a2226,transparent:true,opacity:.66,depthWrite:false})),k===2?.588:1.215,k===2?.45:.709,e*1.438,floor+(k===2?1.302:1.26),z,e*Math.PI/2)
  }
  for(const d of a.doors){
   const point=i=>[e*1.469,3.108-.069*(i/4)**2,d+.159*i];
   for(let i=-4;i<4;i++)B.b.rod(point(i),point(i+1),.018,color(0x989894));
   // 門框兩側的不鏽鋼立柱（16、43、720）
   for(const j of sides){B.box(e*1.457,2.135,d+j*.664,.05,1.93,.052,0x908f8e);B.box(e*1.409,2.1,d+j*.607,.076,1.83,.01,0x3b3835)}
   // 無階化踏板外罩（16、720、722、近照 4-11）：上面黑色止滑踏面，不鏽鋼斜面，下方兩個暗開口，門縫正下方一個小座
   B.box(e*1.427,1.141,d,.193,.069,1.262,0x9b9a98);
   B.box(e*1.452,1.178,d,.146,.01,1.236,0x29292a);
   for(let i=0;i<4;i++)B.box(e*(1.398+i*.034),1.184,d,.012,.005,1.226,0x3e3e3f);
   B.box(e*1.526,1.168,d,.012,.03,1.262,0xbab5ac);
   facing(B.b,[[e*1.532,1.153,d-.631],[e*1.532,1.153,d+.631],[e*1.462,.958,d+.631],[e*1.462,.958,d-.631]],0xa5a4a1,[e,-.3,0]);
   for(const j of sides)facing(B.b,[[e*1.532,1.153,d+j*.631],[e*1.33,1.153,d+j*.631],[e*1.33,.958,d+j*.631],[e*1.462,.958,d+j*.631]],0x8d8c89,[0,0,j]);
   facing(B.b,[[e*1.462,.958,d-.631],[e*1.462,.958,d+.631],[e*1.33,.958,d+.631],[e*1.33,.958,d-.631]],0x4a4641,[0,-1,0]);
   const slope=(y,o)=>e*(1.462+.07*(y-.958)/.195+o);
   for(const j of sides){
    const z=d+j*.263,r=(w,y0,y1,c,o)=>facing(B.b,[[slope(y1,o),y1,z-w],[slope(y1,o),y1,z+w],[slope(y0,o),y0,z+w],[slope(y0,o),y0,z-w]],c,[e,-.3,0]);
    r(.142,.975,1.108,0xb3ada3,.003);r(.131,.985,1.098,0x242322,.005);r(.131,.985,1.004,0x55504a,.007)
   }
   B.box(e*1.512,1.126,d,.052,.082,.10,0xa8a299);B.box(e*1.53,1.15,d,.05,.02,.07,0x3a3836);
  }
 }
 // 車頂浪板（照 29）：縱向肋條、積灰的褐灰色，貼圖橫向以公尺對應，不跟車側共用。
 function roofTop(g,start,end,nose){
  const m=mat('roof7',()=>{
   const t=ctex(mob?256:512,64,(c,w,h)=>{
    c.fillStyle='#857b70';c.fillRect(0,0,w,h);
    for(let i=0;i<34;i++){const x=(i+.5)*w/34;c.fillStyle='#5d554d';c.fillRect(x,0,w/95,h);c.fillStyle='#9c9286';c.fillRect(x-w/120,0,w/130,h)}
    const R=rnd8(29);for(let i=0;i<260;i++){c.fillStyle=i%2?'#3d373018':'#b9ae9f16';c.fillRect(R()*w,0,2+R()*9,h)}
   });t.wrapT=THREE.RepeatWrapping;t.anisotropy=mob?2:8;return LAMB({map:t})});
  const P=[[1.25,3.5],[.8,3.63],[.4,3.683],[0,3.7],[-.4,3.683],[-.8,3.63],[-1.25,3.5]],p=[],uv=[],ix=[];
  if(nose){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P.flatMap(([x,y])=>[x,y+.002,nose,x,y+.002,7.3]),3));q.setIndex(P.slice(1).flatMap((_,i)=>[2*i,2*i+1,2*i+2,2*i+2,2*i+1,2*i+3]));q.computeVertexNormals();mesh(g,q,mat('roofp7',()=>LAMB({color:0x8b8379})))}
  P.forEach(([x,y],i)=>{for(const z of [end,start]){p.push(x,y,z);uv.push(.5-x/2.5,z/2)}
   const k=2*i;if(i)ix.push(k-2,k-1,k,k,k-1,k+1)});
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();mesh(g,q,m).castShadow=true
 }
 // 車側小字和標誌。一節車一張圖，只放照片讀得出來的內容：
 // 5（EMC 左側：座位 52、立位 112、E、①）、30（EMC 右側：形式 700、皮重 40.76、45／40、②）、
 // 18（ET 右側：形式 700、皮重 36.53、40／35、②；EP 右側：座位 50、立位 120、E）、13（門上車號牌）、43（路徽＋車號）。
 // EM 右側：座位 60、立位 122（車端近照）。EM 的重量、其他車另一側的字看不清或沒有照片，不放。
 const skinX=y=>{let i=1;while(i<cross.length-1&&cross[i][1]<y)i++;const [x0,y0]=cross[i-1],[x1,y1]=cross[i];return x0+(x1-x0)*Math.max(0,(y-y0)/(y1-y0))};
 function marks(g,a,endZ){
  const ink='#3a55a8',list=[],add=(e,z,y,w,h,paint)=>list.push({e,z,y,w,h,paint});
  const say=(c,t,x,y,h,w,o={})=>{c.fillStyle=o.f||ink;c.font=(o.b||'500')+' '+h*1.36+'px '+(o.n||'"Noto Sans CJK TC","Microsoft JhengHei",Arial,sans-serif');c.textAlign='left';c.textBaseline='alphabetic';// 多字時把字距拉開到指定寬度，字本身不拉寬。字級太小時瀏覽器會把字寬取整，所以放大一千倍再縮回來畫。
   const T=[...t];c.save();c.translate(x,y);c.scale(.001,.001);c.font=(o.b||'500')+' '+h*1360+'px '+(o.n||'"Noto Sans CJK TC","Microsoft JhengHei",Arial,sans-serif');
   const q=T.map(v=>c.measureText(v).width),sum=q.reduce((a,b)=>a+b,0),W=w*1000,gap=T.length>1?(W-sum)/(T.length-1):0;let at=0;
   if(T.length>1&&gap>=0)T.forEach((v,i)=>{c.fillText(v,at,0);at+=q[i]+gap});else{c.scale(W/sum,1);c.fillText(t,0,0)}c.restore()};
  const ring=(c,n)=>{c.strokeStyle=ink;c.lineWidth=.005;c.beginPath();c.arc(.04,.04,.034,0,7);c.stroke();say(c,n,n==='1'?.032:.024,.058,.036,n==='1'?.014:.031)};
  const form=(t,w1,w0)=>c=>{[['形',0],['式',.05]].forEach(([q,x])=>say(c,q,x,.036,.032,.034));say(c,'700',.108,.036,.034,.083);
   [['皮',0],['重',.05]].forEach(([q,x])=>say(c,q,x,.083,.032,.034));say(c,t,.108,.083,.034,.132);say(c,'公',.252,.083,.032,.033);say(c,'噸',.297,.083,.032,.033);
   say(c,'重',.05,.123,.030,.033);say(c,w1,.216,.123,.033,.058);say(c,'空',.05,.161,.030,.033);say(c,w0,.216,.161,.033,.058)};
  const seat=(n,m)=>c=>{say(c,'座',0,.032,.027,.029);say(c,'位',.044,.032,.027,.029);say(c,n,.092,.032,.030,.054);say(c,'立',0,.075,.027,.029);say(c,'位',.044,.075,.027,.029);say(c,m,.092,.075,.030,.085);say(c,'E',.25,.066,.046,.032)};
  const num={EMC:'45EMC',EP:'45EP',ET:'40ET',EM:'45EM'}[a.type];
  for(const e of sides){
   // z 是觀看方向左緣；e=+1 時左邊朝車頭
   for(const d of a.doors)add(e,d+e*.077,3.314,.154,.15,c=>{rect(c,.002,.002,.15,.146,.018,ink);rect(c,.006,.006,.142,.138,.015,'#eceff2');say(c,String(a.n),.052,.108,.088,.052,{b:'700',n:'"Times New Roman","Liberation Serif",serif'});say(c,'car',.012,.132,.018,.032,{b:'700',n:'"Times New Roman","Liberation Serif",serif'});say(c,'車',.116,.132,.02,.022)});
   add(e,a.doors[1]-e*1.64,1.58,.58,.48,c=>{c.save();c.translate(.29,.187);c.scale(.178,.178);emb8(c,ink);c.restore();const w=num.length>4?.235:.195,x=(.58-w-.265)/2;say(c,num,x,.462,.05,w,{b:'600 italic'})});// 後面的車號在 no7
   if(a.cab){
    // 左側（e=+1）車頭在觀看方向左邊，右側相反。車側 TRA 有橫線刷痕
    const z0=e>0?8.33:7.53;
    add(e,z0,1.552,.70,.205,c=>{brand(c,0,.004,.70,.19,'#1c1f22','Taiwan Railway Administration',700);c.globalCompositeOperation='destination-out';for(let i=0;i<7;i++)c.fillRect(0,.012+i*.0178,.70,.0078-i*.0009);c.globalCompositeOperation='source-over'});
    if(e>0){add(e,8.54,1.076,.3,.085,seat('52','112'));add(e,7.81,1.078,.08,.08,c=>ring(c,'1'))}
    else{add(e,z0+.37,1.305,.34,.17,form('40.76','45','40'));add(e,z0+.105,1.078,.08,.08,c=>ring(c,'2'))}
   }
   if(a.et&&e<0){add(e,9.235,1.305,.34,.17,form('36.53','40','35'));add(e,8.38,1.078,.08,.08,c=>ring(c,'2'))}
   // ET 靠無障礙空間那扇門旁的白底輪椅標示（兩側都有）
   if(a.et)add(e,a.doors[0]+.78+e*.1,2.98,.2,.2,c=>{rect(c,0,0,.2,.2,.008,'#dfe3e6');c.strokeStyle=c.fillStyle='#5f9bd0';c.lineWidth=.016;c.lineCap=c.lineJoin='round';c.beginPath();c.arc(.086,.038,.014,0,7);c.fill();c.beginPath();c.moveTo(.088,.065);c.lineTo(.096,.112);c.lineTo(.132,.112);c.lineTo(.15,.16);c.moveTo(.092,.085);c.lineTo(.124,.085);c.stroke();c.beginPath();c.arc(.09,.13,.042,-2.5,1.2,true);c.stroke()});
   if(a.ep&&e<0)add(e,-9.875+.09,1.076,.3,.085,seat('50','120'));
   // 兩節 EM 之間的近照：座位 60、立位 122，在觀看方向左端
   if(a.type==='EM'&&e<0)add(e,-9.875+.14,1.076,.3,.085,seat('60','122'))
  }
  const S=1024,k=620,at=[];let x=4,y=4,row=0;
  for(const o of [...list].sort((p,q)=>q.h-p.h)){const w=Math.ceil(o.w*k),h=Math.ceil(o.h*k);if(x+w>S-4){x=4;y+=row+6;row=0}at.push([o,x,y,w,h]);x+=w+6;row=Math.max(row,h)}
  const H=y+row+4>512?1024:512,m=mat('mark'+a.n,()=>{
   const t=ctex(mob?S/2:S,mob?H/2:H,c=>{if(mob)c.scale(.5,.5);for(const [o,x,y] of at){c.save();c.translate(x,y);c.scale(k,k);o.paint(c);c.restore()}});
   t.anisotropy=mob?2:8;return LAMB({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})});
  const p=[],uv=[],ix=[],n=[];
  for(const [o,x,y,w,h] of at){
   const z1=o.z-o.e*o.w,Y=[o.y,...cross.map(q=>q[1]).filter(q=>q<o.y&&q>o.y-o.h).sort((q,r)=>r-q),o.y-o.h];
   for(let j=1;j<Y.length;j++){
   const i=p.length/3,x0=skinX(Y[j-1])+.006,x1=skinX(Y[j])+.006,V=q=>1-(y+(o.y-q)/o.h*h)/H;
   p.push(o.e*x0,Y[j-1],o.z, o.e*x0,Y[j-1],z1, o.e*x1,Y[j],z1, o.e*x1,Y[j],o.z);
   uv.push(x/S,V(Y[j-1]),(x+w)/S,V(Y[j-1]),(x+w)/S,V(Y[j]),x/S,V(Y[j]));
   for(let q=0;q<4;q++)n.push(o.e,0,0);ix.push(i,i+2,i+1,i,i+3,i+2)
   }
  }
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);
  mesh(g,q,m,'mark7').renderOrder=1
 }
 // 空調（照 5、13、18、29、739）。一台＝朝車端的小罩、深色梯形端板、斜側面格柵＋銘板、兩顆左右並排的風扇、朝車中央的斜罩。
 // zo 是端板位置，dir 是朝車端的方向。銘板上的商標不畫。
 function ac7(F,zo,dir,nose,low){
  const {b,box}=F,yb=3.56,yt=3.97,wb=1.12,wt=.65,L=2.75,zi=zo-dir*L,z=d=>zo-dir*d;
  const tan=0xb9ae9d,hood=0x8f7861,dark=0x66625c,black=0x1f1d1b;
  const Q=(v,c,o)=>facing(b,v,c,o);
  const sx=(t,o=0)=>wb+(wt-wb)*t+o,sy=(t,o=0)=>yb+(yt-yb)*t+o;
  const face=(e,d0,d1,t0,t1,c,o)=>Q([[e*sx(t0,o),sy(t0,o),z(d0)],[e*sx(t0,o),sy(t0,o),z(d1)],[e*sx(t1,o),sy(t1,o),z(d1)],[e*sx(t1,o),sy(t1,o),z(d0)]],c,[e,1,0]);
  Q([[-wt,yt,zo],[wt,yt,zo],[wt,yt,zi],[-wt,yt,zi]],tan,[0,1,0]);
  Q([[-wb-.02,yb,zo+dir*.01],[wb+.02,yb,zo+dir*.01],[wt+.015,yt+.015,zo+dir*.01],[-wt-.015,yt+.015,zo+dir*.01]],dark,[0,0,dir]);
  const ze=zi-dir*.52;
  Q([[-wt,yt,zi],[wt,yt,zi],[wt-.1,3.74,ze],[-wt+.1,3.74,ze]],hood,[0,1,-dir]);
  Q([[-wb+.1,3.6,ze],[wb-.1,3.6,ze],[wt-.1,3.74,ze],[-wt+.1,3.74,ze]],dark,[0,0,-dir]);
  for(const e of sides){
   face(e,0,L,0,1,0xc0bdb6,0);
   Q([[e*wb,yb,zi],[e*wt,yt,zi],[e*(wt-.1),3.74,ze],[e*(wb-.1),3.6,ze]],hood,[e,1,0]);
   face(e,.14,1.72,.14,.88,black,.01);
   if(!low){
    for(let i=0;i<8;i++)face(e,.16,1.70,.17+i*.09,.195+i*.09,0x77706a,.016);
    face(e,1.82,2.42,.34,.85,0xb4b5b2,.01);face(e,2.5,2.64,.5,.72,0x3a3633,.01);
    box(e*1.15,3.567,(zo+zi)/2,.24,.024,L+.5,0x57504a)
   }
  }
  // 小罩：寬 0.78 m，上緣倒角，前緣斜下
  const w=.39,h=3.955,zn=zo+dir*nose,zk=zo+dir*(nose-.2);
  Q([[-w+.07,h,zo],[w-.07,h,zo],[w-.07,h,zk],[-w+.07,h,zk]],hood,[0,1,0]);
  Q([[-w+.07,h,zk],[w-.07,h,zk],[w,3.66,zn],[-w,3.66,zn]],0x8d7a63,[0,.3,dir]);
  for(const e of sides){
   Q([[e*(w-.07),h,zo],[e*(w-.07),h,zk],[e*w,h-.08,zk],[e*w,h-.08,zo]],hood,[e,1,0]);
   Q([[e*w,h-.08,zo],[e*w,h-.08,zk],[e*w,3.64,zn],[e*w,3.64,zo]],0x85745f,[e,0,0]);
   Q([[e*(w-.07),h,zk],[e*w,h-.08,zk],[e*w,3.66,zn]],0x85745f,[e,.3,dir]);
   if(!low)for(let i=0;i<5;i++)box(e*(w+.004),3.71+i*.034,zo+dir*.3,.01,.017,.38,black)
  }
  if(low)return;
  for(const e of sides){
   const x=e*.33,zf=z(.48);
   b.cy(x,zf,.285,yt-.03,yt+.006,color(0x2a2725),16);b.cy(x,zf,.07,yt,yt+.018,color(0x6d3a33),10);
   for(let i=0;i<7;i++){const t=Math.PI*2*i/7,v=(r,d)=>[x+r*Math.cos(t)-d*Math.sin(t),yt+.012,zf+r*Math.sin(t)+d*Math.cos(t)];Q([v(.07,.02),v(.26,.055),v(.25,-.03),v(.07,-.015)],0x45413d,[0,1,0])}
   box(e*(wt-.06),yt+.02,z(.15),.03,.04,.06,dark);box(e*(wt-.06),yt+.02,z(L-.2),.03,.04,.06,dark)
  }
  box(0,yt+.008,z(1.28),1.16,.016,.72,0xc0b5a4);box(0,yt+.005,z(2.2),1.2,.01,.02,0x837a6e)
 }
 const coolers=a=>a.cab?[[7.72,1,.98],[a.doors[0]-3.72,-1,.72]]:[[a.ep?5.3:9.12,1,.7],[a.et?-8.2:-9.12,-1,.7]];
 // 車門狀態燈：第二、三扇門之間上方，三格直排（720、722、739、44）。點燈意義沒有資料，只做外形。
 function stateLamp(B,a){
  const z=a.doors[1]-1.84;
  for(const e of sides){
   B.box(e*1.452,3.055,z,.03,.27,.075,0x6b6862);
   for(const j of [-1,0,1]){B.box(e*1.492,3.055+j*.084,z,.062,.06,.062,0x56534e);B.box(e*1.492,3.09+j*.084,z,.085,.012,.078,0x3f3c39)}
  }
 }
 // 車下設備的正面細節共用一張圖：格柵、檢修門、散熱風扇、水箱、SIV 箱門、法蘭蓋、小白箱。
 // 依 KASHIWA 各節左右側面照和設備近照自己畫。警告牌只留色塊，小字和商標不畫。
 const gear=()=>mat('gear7',()=>{
  const t=ctex(mob?512:1024,mob?256:512,(c,w,h)=>{
   c.scale(w/1024,h/512);const R=(x,y,a,b,f,r=0)=>rect(c,x,y,a,b,r,f),O=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
   const warn=(x,y)=>{R(x,y,40,26,'#b9b5ac',2);R(x,y,40,9,'#a5322b',2);R(x+5,y+13,12,9,'#57534d')};
   // 格柵 512×200：淺灰框，衝孔板分上下兩段
   R(0,0,512,200,'#aeaea9');R(0,0,512,7,'#c9c9c4');R(0,190,512,10,'#7b7b76');R(26,20,460,158,'#908f88');
   for(let i=0;i<46;i++)for(const y of [26,38,150,162])R(30+i*10,y,5,7,'#23221f');
   for(let i=0;i<46;i++)for(const y of [88,98,108])R(30+i*10,y,7,7,'#1f1e1c');
   for(const y of [52,122]){R(30,y,452,24,'#a5a399');for(let i=0;i<30;i++)R(36+i*15,y+15,5,5,'#35332f')}
   for(const x of [9,494])for(let i=0;i<9;i++)R(x,24+i*17,8,8,'#2e2c29');
   R(232,40,44,20,'#b9794a',2);R(232,40,44,6,'#c9c4b9',2);
   // 格柵下面往內斜的暗百葉
   R(0,200,512,56,'#48443f');for(let i=0;i<85;i++)R(i*6+2,206,3,44,'#2a2724');R(0,200,512,4,'#5d5953');
   // 檢修門 256×200，0 有警告牌、1 沒有
   for(const k of [0,1]){
    const x=512+256*k;R(x,0,256,200,'#646b71');R(x,0,256,5,'#858987');R(x,0,3,200,'#7d8180');R(x+252,0,4,200,'#3e403f');R(x,192,256,8,'#4b4d4c');
    const g=c.createLinearGradient(0,0,0,200);g.addColorStop(0,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(60,44,28,.24)');c.fillStyle=g;c.fillRect(x,0,256,200);
    for(const q of [32,216])for(const y of [18,88]){R(x+q+3,y+2,10,34,'#3e4140',3);R(x+q,y,9,34,'#8b8f8c',3)}
    for(let i=0;i<5;i++)O(x+22+i*53,183,4.5,'#2b2b2a');if(!k)warn(x+112,84)
   }
   // 散熱風扇 256×256：圓框、上段四片導風板、下段護網與馬達
   c.save();c.beginPath();c.arc(128,384,127,0,7);c.clip();R(0,256,256,256,'#7b736a');O(128,384,113,'#1f1f22');
   O(128,384,62,'#2e2f31');O(128,374,41,'#625f5a');O(128,374,24,'#76726c');
   c.strokeStyle='#4a474566';c.lineWidth=1.5;for(let i=0;i<30;i++){c.beginPath();c.moveTo(128,384);c.lineTo(128+113*Math.cos(i*.2094),384+113*Math.sin(i*.2094));c.stroke()}
   for(const r of [78,95]){c.beginPath();c.arc(128,384,r,0,7);c.stroke()}
   c.beginPath();c.arc(128,384,113,0,7);c.clip();for(let i=0;i<4;i++){R(10,278+i*22,236,15,'#8b8379');R(10,293+i*22,236,3,'#33302d')}c.restore();
   // 水箱 384×128：白鋁板、合頁、黑色液位窗
   R(256,256,384,128,'#b9babb');for(let i=0;i<60;i++)R(256+i*6.4,256,2,128,i%3?'#00000008':'#ffffff14');R(256,256,384,4,'#d4d4d3');R(256,376,384,8,'#8b8b89');R(446,258,3,122,'#5e5e5e');
   for(const x of [436,452])for(const y of [292,348])O(x,y,5,'#77706a');R(480,268,42,42,'#1c1c1e',8);R(488,284,26,12,'#3d3f42');
   // SIV 箱門 128×200
   R(640,256,128,200,'#70726e');R(640,256,128,5,'#8d8f8a');R(640,256,3,200,'#8a8c87');R(764,256,4,200,'#3c3d3b');R(640,447,128,9,'#454644');
   for(const q of [18,98]){R(640+q+3,318,11,56,'#3c3d3b',3);R(640+q,316,10,56,'#96988f',3);R(640+q-3,262,18,13,'#8f9189',2)}
   warn(684,300);R(684,340,40,18,'#a7a59c',1);for(let i=0;i<3;i++)O(662+i*42,436,4.5,'#2b2b2a');
   // 小箱 128×128
   R(768,256,128,128,'#9a9d9b');R(768,256,128,5,'#b9bbb8');R(768,376,128,8,'#6a6c6a');R(806,308,52,13,'#c5c5c0');for(const x of [777,887])for(const y of [265,370])O(x,y,3.6,'#55534f');
   // 法蘭圓蓋 128×128
   c.save();c.beginPath();c.arc(320,448,63,0,7);c.clip();R(256,384,128,128,'#8f8b84');O(320,448,52,'#9f9b93');O(320,448,15,'#6d6963');O(320,448,8,'#b1ada5');for(let i=0;i<6;i++)O(320+36*Math.cos(i*1.047),448+36*Math.sin(i*1.047),4.4,'#57534d');for(let i=0;i<14;i++)O(320+57*Math.cos(i*.449),448+57*Math.sin(i*.449),2.6,'#5f5b55');c.restore();
   // 風缸端蓋 128×128（鏽色）
   for(const [x,f,d] of [[384,'#6f5c4e','#4e3d33'],[512,'#5d5d5b','#434342']]){c.save();c.beginPath();c.arc(x+64,448,63,0,7);c.clip();R(x,384,128,128,d);const g=c.createRadialGradient(x+50,432,4,x+64,448,62);g.addColorStop(0,f);g.addColorStop(1,d);c.fillStyle=g;c.fillRect(x,384,128,128);O(x+64,448,7,'#2d2926');c.restore()}
  });t.anisotropy=mob?2:8;return LAMB({map:t,alphaTest:.5})});
 const CELL={G:[2,2,508,196],V:[2,202,508,52],P:[514,2,252,196],p:[770,2,252,196],F:[0,256,256,256],W:[258,258,380,124],S:[642,258,124,196],B:[770,258,124,124],O:[256,384,128,128],r:[384,384,128,128],d:[512,384,128,128]};
 // 各節左（L，面朝 EMC 端的左手）、右（R）兩側的設備。u 是公尺，兩轉向架中點為 0、觀看方向往右為正。
 // 形式：G 格柵、P／p 檢修門、S SIV 箱門、B 淺色小箱、W 水箱、D 暗箱、T 風缸 [中心,半徑,r 鏽／d 灰,高]、F 風扇、U 管閥架、Y 橫向圓筒。
 // 量自 KASHIWA 723、724 兩編組側面照；
 // 2027-01-02 再照臺鐵 EMU700 操作手冊四種車的車下配置圖核對；手冊側面圖是 L 側。車端小箱、EP 左側的直流成分箱／110V 電瓶箱／比流器箱、ET 的 160L 風缸是這次補正的。
 const GEAR={
  EMC:{
   L:[['U',-5.25,-4.7],['p',-4.2,-3.42],['B',-3.32,-2.4],['C',-1.95,-1.6],['P',-1.45,-.88],['G',-.85,-.22],['G',-.16,.48],['P',.5,1.48],['G',1.53,2.67],['U',3.5,4.45],['B',3.55,3.8,.5,.8],['B',4.17,4.45,.3,.78],['U',4.5,5.5],['B',-8.93,-8.48,.45,.78],['B',8.99,9.51,.37,.8]],
   R:[['p',-4.52,-4.12],['U',-4.05,-3.55],['G',-2.7,-1.58],['P',-1.53,-.55],['G',-.52,.14],['P',.16,1.47],['D',2.42,3.33],['D',3.43,4.22],['U',4.75,5.3],['B',-9.4,-9,.38,.76]]},
  EP:{
   L:[['B',-9.8,-9.15,.2,.82],['T',-5.14,.29,'r'],['T',-4.4,.3,'d'],['S',-3.63,-3.16,.26,.86],['S',-3.15,-2.61,.26,.86],['p',-2.39,-1.53,.18,.86],['P',-1.4,-.33,.22,.82],['P',-.31,.76,.22,.82],['B',.82,1.04,.5,.78],['R',1.38,3.45],['B',3.5,3.9,.2,.86],['U',4,5.4],['B',8.98,9.46,.33,.85]],
   R:[['B',-5.13,-4.75],['U',-4.7,-4.1],['F',-3.6,.38],['M',-3.2,-2],['B',-1.8,-1.2,.3,.62],['D',-.73,1.4],['Y',.05,1.1,.58,.15],['D',1.57,1.87],['P',1.9,2.8],['p',2.92,3.7],['T',4.36,.31,'r'],['T',5.1,.27,'d'],['B',-9.4,-9,.38,.76],['B',9,9.4,.38,.76]]},
  ET:{
   L:[['T',-5,.25,'d'],['p',-4.72,-3.93],['P',-3.7,-2.8],['S',-2.27,-1.4],['S',-1.38,-.47],['S',-.45,.2],['Y',.39,1.58,.57,.21,.93],['U',1.6,1.85],['p',1.85,2.4],['U',2.4,3.1],['B',3.12,3.4],['T',4.36,.31,'r'],['T',5.05,.29,'d'],['B',-9.49,-8.98,.3,.78],['B',8.99,9.51,.3,.8]],
   R:[['T',-5,.27,'d'],['T',-4.3,.3,'r'],['S',-3.35,-2.48],['S',-2.46,-1.59],['S',-1.57,-.88],['U',-.15,2.35],['B',.06,.28,.34,.6],['B',.48,.87,.3,.8],['Y',1.7,2.35,.5,.2],['W',2.43,3.97,.62,.86],['W',4,4.57,.63,.8],['K',2.75,3.9],['D',3.97,4.6,.3,.58],['B',-9.4,-9,.38,.76],['B',9,9.4,.38,.76]]},
  EM:{
   L:[['U',-5.25,-4.65],['p',-4.2,-3.4],['B',-3.3,-2.38],['G',-1.4,-.27],['P',-.25,.77],['G',.8,1.43],['P',1.47,2.1],['P',2.12,2.77],['U',3.6,4.55],['B',3.62,3.88,.5,.8],['B',4.25,4.55,.3,.78],['p',4.9,5.37],['B',-9.49,-8.98,.31,.76],['B',8.96,9.42,.36,.76]],
   R:[['D',-5.27,-4.77],['p',-4.47,-4.08],['U',-4,-3.53],['P',-2.66,-2.1],['G',-2.08,-1.43],['G',-1.37,-.73],['P',-.7,.3],['G',.35,1.5],['D',2.45,3.35],['D',3.47,4.25],['U',4.8,5.3],['B',-9.4,-9,.34,.78],['B',9,9.4,.34,.78]]}
 };
 function under(a,B,g){
  const {b,box}=B,mid=a.cab?-.35:0,A=[],copper=color(0x684b3a),iron=color(0x77746c),cable=color(0x1d1c1b);
  box(0,.9,mid,1.5,.1,10.9,0x2f2c2a);
  for(const e of sides){
   const Z=u=>mid-e*u,pt=(x,y,u)=>[e*x,y,Z(u)];
   // 正面貼圖。x 可給上下不同，做往內斜的面
   const face=(k,u0,u1,y0,y1,x,x0=x)=>A.push([[pt(x0,y0,u0),pt(x0,y0,u1),pt(x,y1,u1),pt(x,y1,u0)],CELL[k]]);
   const block=(u0,u1,y0,y1,c,x1=1.17,x0=.2)=>box(e*(x0+x1)/2,(y0+y1)/2,Z((u0+u1)/2),x1-x0,y1-y0,u1-u0,c);
   const disc=(k,u,y,r,x)=>face(k,u-r,u+r,y-r,y+r,x);
   const tube=(p,w,c)=>{for(let i=1;i<p.length;i++)b.rod(pt(...p[i-1]),pt(...p[i]),w,c)};
   const drum=(u0,u1,y,r,x,c)=>{const n=mob?8:12,P=(u,i)=>pt(x+r*Math.cos(i/n*6.2832),y+r*Math.sin(i/n*6.2832),u);
    for(let i=0;i<n;i++){const m=(i+.5)/n*6.2832,o=[e*Math.cos(m),Math.sin(m),0];facing(b,[P(u0,i),P(u1,i),P(u1,i+1),P(u0,i+1)],c,o);
     for(const [u,s] of [[u0,1],[u1,-1]])facing(b,[pt(x,y,u),P(u,i),P(u,i+1)],c,[0,0,e*s])}};
   for(const [k,u0,u1,y0=.23,y1=.86,ax=1.04] of GEAR[a.type][e>0?'L':'R']){
    const w=u1-u0,m=(u0+u1)/2;
    if('PpSBW'.includes(k)){
     block(u0,u1,y0,y1,k==='B'||k==='W'?0x7f817f:0x565957);face(k,u0,u1,y0,y1,1.174);
     if(y0===.23)for(const u of [u0+.05,u1-.05])box(e*1.1,.905,Z(u),.05,.1,.04,0x6a665f)
    }else if(k==='G'){
     block(u0,u1,.25,.86,0x4b4843,1.1);block(u0+.01,u1-.01,.42,.83,0xa3a39e,1.2);face('G',u0,u1,.42,.83,1.204);
     face('V',u0+.02,u1-.02,.235,.42,1.19,1.11)
    }else if(k==='D'){
     block(u0,u1,y0+.03,y1,0x35322f,1.12);for(let i=0,n=Math.max(2,Math.round(w/.34));i<=n;i++)box(e*1.125,(y0+y1)/2+.015,Z(u0+.02+(w-.04)*i/n),.02,y1-y0-.05,.03,0x4a4641);
     box(e*1.13,y0+.06,Z(m),.03,.05,w,0x4f4a45)
    }else if(k==='T'){
     // 橫向風缸：端蓋朝外，兩條束帶
     const r=u1,y=.86-r,c=y0==='r'?0x4d4037:0x484745;b.wh(e*.72,y,Z(u0),r,.44,color(c),color(c));disc(y0,u0,y,r*.99,1.164);
     for(const x of [.5,.98])b.wh(e*x,y,Z(u0),r+.012,.022,color(0x3a3733),color(0x3a3733))
    }else if(k==='F'){
     b.wh(e*.9,.53,Z(u0),u1,.25,color(0x6d655c),color(0x6d655c));disc('F',u0,.53,u1,1.153)
    }else if(k==='M'){
     // EP 右側主變壓器油泵與送風機（近照）
     block(u0+.02,u0+.3,.5,.84,0x6f6a61,1.1);face('B',u0+.02,u0+.3,.5,.84,1.104);
     drum(-2.5,-2.12,.56,.16,.94,0x67635b);drum(-2.12,-2.05,.56,.18,.94,0x746f66);drum(-2.05,-1.86,.56,.075,.94,0x827e76);
     disc('O',-2.42,.68,.115,1.14);disc('O',-2.66,.71,.07,1.12);disc('O',-2.63,.375,.15,1.17);b.wh(e*1.06,.375,Z(-2.63),.15,.1,iron,iron);
     tube([[1.02,.4,-3.1],[1.06,.39,-2.96],[1.06,.38,-2.76]],.085,color(0x8b877f));tube([[1,.6,-2.9],[1.02,.56,-2.72],[1.02,.5,-2.63]],.05,color(0x5b564f));
     tube([[1.16,.8,-3.4],[1.16,.79,-2.5]],.02,iron);tube([[1,.3,-2.5],[1,.3,-1.95]],.05,color(0x4a4641))
    }else if(k==='R'){
     // EP 左側散熱器：上寬下窄
     facing(b,[pt(1.17,.84,u0),pt(1.17,.84,u1),pt(1.1,.3,u1-.16),pt(1.1,.3,u0+.16)],0x4c4945,[e,0,0]);block(u0+.16,u1-.16,.3,.84,0x403d39,1.08);
     for(let i=0;i<13;i++)box(e*(1.11+.005*i),.33+i*.04,Z(m),.02,.014,w-.3+.02*i,0x6b675f);box(e*1.16,.855,Z(m),.07,.04,w+.02,0x7b776f)
    }else if(k==='Y'){drum(u0,u1,y0,y1,ax,0x6c6861);if(y1>.18)for(const q of [.2,.8]){const u=u0+w*q;drum(u-.02,u+.02,y0,y1+.01,ax,0x3a3733)}}
    else if(k==='K'){
     // ET 右側主風泵
     drum(2.85,3.62,.44,.15,.9,0x6a6e70);drum(3.2,3.34,.44,.17,.9,0x565a5c);block(3.66,3.88,.27,.52,0x748089,1.12);face('B',3.7,3.86,.28,.5,1.126);
     block(2.8,3.4,.22,.3,0x9a9a97,1.14,.9);for(const u of [2.98,3.22])box(e*1.145,.26,Z(u),.03,.13,.07,0x5b5b59);tube([[1.1,.36,2.72],[1.1,.34,3.1],[1.08,.4,3.3]],.035,iron)
    }else if(k==='C')for(const [r,o] of [[.16,.9],[.13,1],[.17,1.08]])tube(Array.from({length:10},(_,i)=>[o,.56+r*1.35*Math.cos(i*.698),m+r*Math.sin(i*.698)]),.02,cable);
    else if(k==='U'){
     // 管閥架：直立吊架、暗色閥座、銅管、白色考克
     const n=Math.max(1,Math.round(w/.42));
     for(let i=0;i<=n;i++)box(e*1.02,.64,Z(u0+.03+(w-.06)*i/n),.05,.48,.03,i%2?0x77736b:0x5c5852);
     block(u0,u1,.5,.84,0x393633,.84);
     for(let i=0;i<n;i++){const u=u0+w*(i+.5)/n;drum(u-.09,u+.09,.56-.05*(i%2),.075,.96,0x5f5b55);box(e*1.07,.7,Z(u+.05),.07,.05,.09,0xa5a198);box(e*1.09,.645,Z(u-.06),.04,.035,.06,0xb9b5ac);b.rod(pt(1.07,.7,u),pt(1.05,.36,u),.018,cable)}
     tube([[1.1,.76,u0],[1.1,.76,m],[1.1,.68,m+.04],[1.1,.68,u1]],.016,copper);tube([[1.08,.60,u0+.04],[1.08,.60,u1-.1],[1.06,.42,u1-.05]],.014,copper)
    }
   }
   // 車下縱向風管、車端附近的梯子
   tube([[1.19,.885,-5.3],[1.19,.885,5.3]],.022,iron);tube([[1.02,.33,-5.45],[1.02,.33,-4.9]],.03,cable);
   for(const u of [5.5,-5.5]){for(const o of [-.11,.11])b.rod(pt(1.2,.92,u+o),pt(1.2,.42,u+o),.016,iron);for(const y of [.43,.62,.8])b.rod(pt(1.2,y,u-.11),pt(1.2,y,u+.11),.016,iron)}
  }
  const q=mesh(g,uv8(A,1024,512),gear());q.castShadow=true
 }
 // ND-737／737T 轉向架（KASHIWA 5-1、5-2 及照片 25、27）：海鷗翼側梁、中央長八角枕座、每軸兩個錐形橡膠簧。
 // 軸距 2.3 m、兩轉向架距 14.3 m、輪徑依台灣車輛規格；其他尺寸以軸距為尺從側面照量。
 function bogie(B,z){
  const {b,box}=B,dk=color(0x302e2c),rub=color(0x1f1f1e),lite=0x7c7d79,midg=0x6a6a66,deep=0x4d4c49,rust=color(0x3c332c);
  box(0,.62,z,1.7,.2,1.5,0x312f2c);box(0,.50,z,1.2,.3,.5,0x2b2927);
  for(const e of sides){
   const Z=u=>z-e*u,pt=(x,y,u)=>[e*x,y,Z(u)];
   // 沿側面輪廓擠出：上下兩條折線，x0～x1 厚
   const slab=(top,low,x0,x1,c)=>{for(let i=1;i<top.length;i++){
    const T0=top[i-1],T1=top[i],L0=low[i-1],L1=low[i];
    facing(b,[pt(x1,L0[1],L0[0]),pt(x1,L1[1],L1[0]),pt(x1,T1[1],T1[0]),pt(x1,T0[1],T0[0])],c,[e,0,0]);
    facing(b,[pt(x0,T0[1],T0[0]),pt(x0,T1[1],T1[0]),pt(x1,T1[1],T1[0]),pt(x1,T0[1],T0[0])],lite,[0,1,0]);
    facing(b,[pt(x0,L0[1],L0[0]),pt(x0,L1[1],L1[0]),pt(x1,L1[1],L1[0]),pt(x1,L0[1],L0[0])],deep,[0,-1,0])}};
   slab([[-1.62,.76],[-.62,.76],[-.38,.67],[.38,.67],[.62,.76],[1.62,.76]],[[-1.62,.60],[-.8,.59],[-.52,.44],[.52,.44],[.8,.59],[1.62,.60]],.93,1.1,midg);
   // 梁底兩腳的托座，中間留空
   slab([[-.52,.46],[-.2,.42],[.2,.42],[.52,.46]],[[-.5,.24],[-.26,.33],[.26,.33],[.5,.24]],.95,1.08,0x62625e);
   for(const u of [-.44,.44])box(e*1.085,.30,Z(u),.02,.12,.07,lite);
   // 中央枕座與兩顆大螺栓
   slab([[-.36,.575],[-.24,.66],[.24,.66],[.36,.575]],[[-.36,.49],[-.24,.41],[.24,.41],[.36,.49]],1.1,1.165,0x8a8c89);
   for(const u of [-.23,.23]){b.wh(e*1.175,.535,Z(u),.052,.016,color(0x6f6c65),color(0xa9a69d));box(e*1.195,.535,Z(u),.02,.05,.05,0xb5b2a8)}
   // 空氣簧、上蓋板、高度閥，以及懸吊直桿
   b.cy(e*.99,Z(0),.33,.77,.87,rub,mob?10:16);b.cy(e*.99,Z(0),.36,.87,.9,color(0x57544f),mob?10:16);b.cy(e*.99,Z(0),.29,.70,.77,color(0x4b4945),mob?10:16);
   b.cy(e*1.12,Z(-.66),.07,.73,.83,color(0xa4a29a),8);box(e*1.12,.865,Z(-.66),.16,.05,.24,0x8f8d86);
   for(const o of [-.035,.035])b.rod(pt(1.16,.87,.48+o),pt(1.16,.15,.48+o),.024,color(0x7f7e79));box(e*1.15,.17,Z(.48),.05,.05,.11,lite);
   b.rod(pt(1.13,.66,-.05),pt(1.13,.8,-.05),.03,rust);
   for(const s of sides){
    const u=1.15*s,t=Z(u);
    // 車輪內側面和車軸，從另一側看過去才不會只剩輪緣
    for(let i=0;i<7;i++){const P=k=>[e*.535,.43+.425*Math.sin(k*Math.PI/7),t+.425*Math.cos(k*Math.PI/7)],v=[[e*.535,.43,t],P(2*i),P(2*i+1),P(2*i+2)];b.q(e>0?v:v.reverse(),dk)}
    if(e>0)box(0,.43,t,1.1,.15,.15,0x3a3734);
    b.wh(e*.602,.43,t,.43,.063,rust,color(0x4a4038));b.wh(e*.672,.43,t,.34,.012,color(0x2c2a28),color(0x37322d));
    // 軸箱下方翼臂，兩端托住橡膠簧
    slab([[u-.37,.36],[u-.17,.36],[u-.11,.30],[u+.11,.30],[u+.17,.36],[u+.37,.36]],[[u-.35,.30],[u-.2,.25],[u-.11,.17],[u+.11,.17],[u+.2,.25],[u+.35,.30]],.96,1.14,0x858680);
    for(const j of sides){
     const k=t+j*.285;
     b.cy(e*1.05,k,.10,.355,.43,color(0x6b6b66),mob?8:12);b.cy(e*1.05,k,.118,.43,.462,rub,mob?8:12);b.cy(e*1.05,k,.124,.462,.575,color(0x7e7f7a),mob?8:12,.112);b.cy(e*1.05,k,.135,.575,.6,color(0x8e8f89),mob?8:12)
    }
    // 軸箱：切角方蓋、四顆螺栓；每側一個軸端是圓形感測器座
    slab([[u-.135,.44],[u-.09,.50],[u+.09,.50],[u+.135,.44]],[[u-.135,.27],[u-.09,.21],[u+.09,.21],[u+.135,.27]],1.0,1.185,0x80817c);
    if(s>0){b.wh(e*1.2,.36,t,.095,.03,color(0x6c6c68),color(0x8b8b85));b.wh(e*1.235,.36,t,.05,.03,color(0x55524d),color(0x77746d));b.rod(pt(1.24,.35,u+.04),pt(1.16,.28,u+.3),.022,rub)}
    else for(const p of sides)for(const q of sides)box(e*1.19,.355+p*.095,t+q*.085,.014,.026,.026,0x45433f);
    // 起吊環
    for(const j of sides)b.rod(pt(1.15,.5,u+j*.05),pt(1.15,.66,u+j*.05),.026,color(0x8a8b86));b.rod(pt(1.15,.66,u-.06),pt(1.15,.66,u+.06),.028,color(0x8a8b86));
    // 踏面清掃器與砂管
    b.rod(pt(.72,.66,u-s*.5),pt(.66,.45,u-s*.44),.06,rust)
   }
  }
 }
 function equipment(a,B,g){
  const {b,box}=B,mid=a.cab?-.35:0;
  box(0,1.05,mid,2.659,.187,a.cab?18.99:19.716,0x393838);
  for(const k of sides)bogie(B,mid+7.15*k);
  under(a,B,g);
  for(const [z,d,n] of coolers(a))ac7(B,z,d,n);
  stateLamp(B,a);
  const roof={B:b.B,V:(...v)=>vtr(b.P,b.N,b.C,b.I,...v),cy:b.cy};
  if(a.ep)pan8(roof,b.rod,v=>9.822-v);
 }
 function end(g,a,B,s,z){
  const {box}=B,t=z+s*.108;
  // 貫通口維持開放，兩車之間的風擋只圍邊。
  for(const e of sides){
   // 端板照車身斷面封到外緣
   for(let i=1;i<cross.length;i++){
    const [x0,b0]=cross[i-1],[x1,y1]=cross[i],y0=Math.max(.955,b0),t=z+s*.004,v=[[e*.397,y0,t],[e*x0,y0,t],[e*x1,y1,t],[e*.397,y1,t]];
    B.b.q(e*s>0?v:v.reverse(),color(0x67635d))
   }
   box(e*.526,2.195,t,.204,2.151,.216,0x272626);
   box(e*.657,2.195,t,.031,2.162,.212,0x393635);
   for(let j=0;j<5;j++)box(e*.699,2.189,z+s*(.035+j*.052),.077,2.161,.024,j%2?0x8d8981:0xa09c94);
   B.b.rod([e*1.27,1.02,z+s*.03],[e*1.27,3.2,z+s*.03],.03,color(0xaeaca6));B.b.rod([e*1.3,1.3,z+s*.055],[e*1.3,2.9,z+s*.055],.016,color(0xbcbdbf))
  }
  B.b.rod([0,.79,z],[0,.541,z+s*.282],.045,color(0x353334));
  for(const e of sides)B.b.rod([e*.685,.936,z],[e*.534,.52,z+s*.278],.047,color(0x433834));
  // 兩車之間三道紅色防墜桿，往中間微垂；下面幾條下垂的跳接纜和紅色考克（KASHIWA 3-6）
  for(const e of sides){
   for(const y of [1.42,1.9,2.4]){B.b.rod([e*1.27,y,z+s*.03],[e*1.27,y-.068,z+s*.277],.034,color(0x9c3b3a));box(e*1.27,y,z+s*.022,.05,.07,.04,0x8b8983)}
   B.b.rod([e*1.12,.99,z+s*.02],[e*1.12,.9,z+s*.09],.045,color(0x8c2f2a));
   for(const [x,y,w] of [[1.12,.5,.022],[1.0,.62,.026],[.86,.42,.032]]){const p=[[e*x,.93,z+s*.04],[e*x,(y+.93)/2-.05,z+s*.10],[e*(x-.02),y+.03,z+s*.19],[e*(x-.03),y,z+s*.277]];for(let i=1;i<4;i++)B.b.rod(p[i-1],p[i],w,color(0x22201f))}
  }
  box(0,3.428,z,2.44,.194,.028,0x999995);box(0,3.192,t,1.127,.203,.218,0x373737);
  box(0,1.102,t,1.231,.134,.309,0x323233);box(0,.808,t,.197,.186,.302,0x534942)
 }
 // 保留細部機件供近看，較遠處用同一轉向架中心、冷氣和集電弓輪廓。
 function distanceParts(g,a){
  const lod=new THREE.LOD(),far=new THREE.Group(),F=batch(far,true);
  const near=new THREE.Group();
  near.add(...g.children.filter(m=>!m.name&&(m.material===mat('ex')||m.material===gear())));
  const {box,b}=F,z0=a.cab?-.35:0;
  box(0,1.035,z0,2.68,.203,a.cab?18.82:19.72,0x4f4b48);
  box(0,.68,0,2.29,.54,9.7,0x787675);
  for(const k of sides){
   const z=z0+k*7.15;
   box(0,.58,z,2.17,.69,3.077,0x36332f);
   for(const e of sides)for(const s of sides){
    const p=z+1.15*s;
    box(e*.61,.419,p,.14,.838,.58,0x272524);
    box(e*1.119,.455,p,.083,.34,.343,0x6f6b65)
   }
   if(a.cab&&k===1){
    box(0,.345,9.147,2.06,.33,.425,0x2d2e2c);
   }else box(0,2.155,(a.length/2+.118)*k,1.33,2.365,.27,0x403f41)
  }
  for(const [z,d,n] of coolers(a))ac7(F,z,d,n,true);
  if(a.ep){
   box(0,3.758,8.071,1.7,.221,2.984,0x706b62);
   b.rod([0,3.81,7.13],[0,4.5,8.13],.056,color(0x655f5d));
   b.rod([0,4.5,8.13],[0,4.97,7.04],.038,color(0x655f5d));
   box(0,5,7.04,1.453,.04,.24,0x332f2c)
  }
  F.finish();lod.name="lod7";lod.addLevel(near,0);lod.addLevel(far,mob?27:35,.06);g.add(lod)
 }
 function car(n){
  if(paintingTile)paintingTile.has7=true;else X7.keep=true;
  if(T.has(n))return T.get(n).clone();
  const a=cars[n-1],g=new THREE.Group(),B=batch(g,true),start=-a.length/2,endZ=a.cab?seam-.51:a.length/2;
  g.userData={key:'emu700',L:a.length,t7:n};
  for(const e of sides)sheet(g,a,B,e,start,endZ);
  roofTop(g,start,endZ,a.cab&&endZ);marks(g,a,endZ);
  if(a.cab){const front=new THREE.Group(),N=batch(front,true);nose(front,a,N);N.finish();g.add(front)}else end(g,a,B,1,endZ);
  end(g,a,B,-1,start);equipment(a,B,g);B.finish();
  // 合批會丟掉平面的法線，吃燈光的材質要補
  for(const m of g.children)if(m.isMesh&&!m.geometry.attributes.normal)m.geometry.computeVertexNormals();
  distanceParts(g,a);
  const door=new THREE.Group();door.position.y=floor;door.name='doors7';X7.leaves(door,a,true);g.add(door);
  g.add(X7.lightShell(a));T.set(n,g);return g.clone()
 }
 // ---- 車外行先顯示器：車頭 DD、車側 DI ----
 // 依據：9 支實車影片（車外 8 支 141 幀＋2017 斗六 1 支）和 2016、2427junction 三張近照。
 // 72×24 點，中文 24×24 三個字剛好滿版；玻璃窗約 76×28 點。車次紅 → 車種紅 → 經由綠 → 終點中文紅 → 終點英文橘，整頁由下往上捲。
 // 每頁 2.3 秒（8 支量到 2.25～2.4，另一支 1.5），其中約 0.4 秒在捲。沒有「往」字、也沒有「次」字。
 // 9 支裡有 2 支（5412 次、2017 斗六）在英文後面多「第8車／Car8」兩頁，所以約兩成編組有；哪幾列有沒有紀錄。
 const DD={W:72,H:24,P:mob?4:6,hold:2.3,roll:.4,ink:{r:'#ff4a33',g:'#a2dc3c',o:'#ffa53c'}},G_=4;
 const DIG={0:'0780CC1861861861861861861861861861861861861861860CC078',1:'0300F00300300300300300300300300300300300300300300301FE',2:'0780CC18618618600600600C0080180300600C00801821021FE1FE',3:'0780CC18618600600600C03800C0060030030031831831860CC078',4:'00C01C01C02C02C04C04C08C08C10C10C20C3FF00C00C00C00C03F',5:'0FE0FE0800801801801B81CC1860060030030031831861860CC078',6:'03C0660C20801801801B81CC1861861861861861861860CC0CC078',7:'1FE1FE18210600400C008008018018010030030030030030030030',8:'0780CC1861861861860CC0780DC1861861861861861861860CC078',9:'0780CC0CC1861861861861861861860CE07600600600410C1980F0'};
 // 英文是 8×16 粗體。實拍的 i、l、r 沒有底下的橫襯線，跟車內舊版不同
 const THIN={i:'00000000181800181818181818000000',l:'00000000181818181818181818000000',r:'000000000000006C7060606060000000'};
 const carPage=set=>(set-701>>1)%5===2;
 function pages7(I,n){
  const L=[];
  if(I.no)L.push(['d'+I.no,'r']);
  L.push([I.kq?'z區間快':'z區間車','r']);
  if(I.via)L.push(['z'+I.via,'g']);
  if(I.to){L.push(['z'+I.to,'r']);if(I.en&&I.en.length<=12)L.push(['e'+I.en,'o'])}// 超過 12 字一面放不下，實車怎麼排沒有拍到，不放英文頁（時刻表的終點都不會遇到）
  if(I.set&&carPage(I.set))L.push(['c'+n,'r'],['C'+n,'r']);
  return L
 }
 const dotMap=new Map;
 function dots7(key){
  if(dotMap.has(key))return dotMap.get(key);
  const a=new Uint8Array(DD.W*DD.H),on=(x,y)=>{if(x>=0&&x<DD.W&&y>=0&&y<DD.H)a[y*DD.W+x]=1};
  const put=(q,w,h,x,y)=>{if(q)for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(q[j*w+i])on(x+i,y+j)};
  const digit=(ch,x)=>{const s=DIG[ch];if(s)for(let j=0;j<18;j++){const v=parseInt(s.substr(j*3,3),16);for(let i=0;i<10;i++)if(v>>9-i&1)on(x+1+i,3+j)}};
  const zh=(ch,x)=>{const q=gl8('z',ch,24,24);if(q)return put(q,24,24,x,0);const s=gl8('m',ch,16,16);// 沒有 24 點字模時用 16 點置中，不留白
   if(s)put(s,16,16,x+4,4)};
  const kind=key[0],s=key.slice(1),N=[...s];
  if(kind==='d'){const x=(DD.W-12*N.length)/2;N.forEach((v,i)=>digit(v,Math.round(x+12*i)))}
  else if(kind==='z'){const step=Math.min(24,(DD.W-24)/Math.max(1,N.length-1)),x=(DD.W-24-step*(N.length-1))/2;N.forEach((v,i)=>zh(v,Math.round(x+step*i)))}
  else if(kind==='c'){zh('第',0);digit(s,30);zh('車',48)}
  else if(kind==='C'){['C','a','r'].forEach((v,i)=>put(gl8('h',v,12,24),12,24,12+12*i,0));digit(s,48)}
  else if(N.length<=9){let x=(DD.W-8*N.length)/2;for(const ch of N){const t=THIN[ch];if(t)for(let j=0;j<16;j++){const v=parseInt(t.substr(j*2,2),16);for(let i=0;i<8;i++)if(v>>7-i&1)on(x+i,2+j)}else put(gl8('v',ch,8,16),8,16,x,2);x+=8}}
  else{let x=Math.max(0,(DD.W-6*N.length)/2|0);for(const ch of N){put(gl8('s',ch,6,16),6,16,x,2);x+=6}}// 10 字以上（新左營）沒有實拍，改 6 點寬，推定
  if(dotMap.size>120)dotMap.clear();
  dotMap.set(key,a);return a
 }
 const stamp7={};
 const stamp=col=>stamp7[col]??=(()=>{
  const P=DD.P,c=document.createElement('canvas');c.width=c.height=P*3;const x=c.getContext('2d'),m=P*1.5;
  const g=x.createRadialGradient(m,m,P*.3,m,m,P*1.45);g.addColorStop(0,col+'70');g.addColorStop(.45,col+'26');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,P*3,P*3);
  x.fillStyle=col;x.beginPath();x.arc(m,m,P*.45,0,7);x.fill();
  x.fillStyle='rgba(255,246,214,.5)';x.beginPath();x.arc(m,m,P*.2,0,7);x.fill();return c})();
 // 一列車一張：3 欄 7 列共 21 格。0～4 是共用頁，5 起是各車的「第幾車」「Car」
 const tile=i=>[i%3*(DD.W*DD.P+G_),Math.floor(i/3)*(DD.H*DD.P+G_)];
 const SW=3*(DD.W*DD.P+G_),SH=7*(DD.H*DD.P+G_);
 function paint7(x,i,key,ink){
  const P=DD.P,[X,Y]=tile(i),w=DD.W*P,h=DD.H*P,a=dots7(key),s=stamp(DD.ink[ink]);
  x.clearRect(X,Y,w+G_,h+G_);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  // 底先鋪一層很淡的同色光，縮小時字的邊緣才不會變黑；玻璃本身畫在車殼上，夜裡會跟著變暗
  x.fillStyle=DD.ink[ink]+'12';x.fillRect(X,Y,w,h);
  x.fillStyle='rgba(255,222,214,.10)';for(let j=0;j<DD.H;j++)for(let k=0;k<DD.W;k++)if(!a[j*DD.W+k])x.fillRect(X+(k+.36)*P,Y+(j+.36)*P,P*.28,P*.28);
  for(let j=0;j<DD.H;j++)for(let k=0;k<DD.W;k++)if(a[j*DD.W+k])x.drawImage(s,X+(k-1)*P,Y+(j-1)*P);
  x.restore()
 }
 // 每面兩個四邊形：上半是捲走的舊頁、下半是捲進來的新頁。換頁只改頂點，貼圖不重傳
 function panel7(list){
  const g=new THREE.BufferGeometry(),n=list.length,ix=[];
  for(let i=0;i<2*n;i++)ix.push(4*i,4*i+1,4*i+2,4*i,4*i+2,4*i+3);
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(24*n),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(16*n),2));g.setIndex(ix);
  for(const q of Object.values(g.attributes))q.setUsage(THREE.DynamicDrawUsage);
  g.userData.list=list;return g
 }
 function roll7(mesh,from,to,s){
  const g=mesh.geometry,k=from+','+to+','+s;if(g.userData.k===k)return;g.userData.k=k;
  const p=g.attributes.position.array,u=g.attributes.uv.array,P=DD.P,H=DD.H,f=s/H;let i=0,j=0;
  for(const at of g.userData.list)for(const [v0,v1,t,r0,r1] of [[f,1,from,s,H],[0,f,to,0,s]]){
   const [X,Y]=tile(t),a=X/SW,b=(X+DD.W*P)/SW,top=1-(Y+r0*P)/SH,bottom=1-(Y+r1*P)/SH;
   for(const [U,V,c,d] of [[-1,v0,a,bottom],[1,v0,b,bottom],[1,v1,b,top],[-1,v1,a,top]]){const q=at(U,V);p[i++]=q[0];p[i++]=q[1];p[i++]=q[2];u[j++]=c;u[j++]=d}
  }
  g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true
 }
 const spot=list=>{const v=list.map(at=>at(0,.5)),c=new THREE.Vector3();v.forEach(q=>c.add(new THREE.Vector3(...q)));c.divideScalar(v.length);return new THREE.Sphere(c,12)};
 // 車號與顯示器玻璃上的路徽：一列車一張小圖。車側 2 個號碼、車頭 2 個、玻璃窗、路徽
 const NW=512,NH=320;
 function plate7(r,set){
  if(r.no7===set)return;r.no7=set;
  const x=r.num7.image.getContext('2d');x.clearRect(0,0,NW,NH);
  for(const i of [0,1]){
   const s=String(set+i);x.save();x.translate(i*250+4,4);x.scale(900/1000,900/1000);x.fillStyle='#3a55a8';x.textAlign='left';x.textBaseline='alphabetic';x.font='italic 600 106px "Noto Sans CJK TC","Microsoft JhengHei",Arial,sans-serif';
   const w=x.measureText(s).width;x.scale(235/w,1);x.fillText(s,4,88);x.restore();
   text(x,'EMC'+s,i*250+125,165,56,'#e3ebe8',238,'700')
  }
  x.save();x.translate(40,226);x.scale(24,24);emb8(x,'#cfd2d0');x.restore();
  // 車側玻璃窗：黑邊框、圓角、玻璃（76×28 點的比例）
  rect(x,128,196,316,120,19,'#0f1011');rect(x,131.5,199.5,309,113,16,'#332c2e');
  // 路徽底下還有一排小字，近照也讀不出來，不畫
  r.num7.needsUpdate=true
 }
 // 兩組車尾對尾。列車方向只改取車次序與朝向，編號與內裝不換。
 let direction='S';
 const fallbackCar=carOf,fallbackTrain=trainOf,spawn=train,glow=glowT;
 carOf=function(k,h,p,...rest){return k==='emu700'?car(h?1:p?2:4):fallbackCar(k,h,p,...rest)};
 trainOf=function(type,opt={}){
  if(type!=='emu700')return fallbackTrain(type,opt);
  let d=0;const list=[],count=opt.n||8;
  for(let i=0;i<count;i++){
   const n=i<count/2?i+1:9-count+i,a=cars[direction==='N'?8-n:n-1],c=car(a.n);
   c.userData.flip=(direction==='N')!==!!a.unit;c.userData.d=d+a.length/2;
   d+=a.length+.55;list.push(c)
  }
  return {cars:list,len:d-.55,type}
 };
 function attach(r){
  r.k7=direction;
  for(const [list,x,y] of [[r.hl,.157,3.33],[r.hi,.611,1.818],[r.tl,.902,1.818]]){
   list.forEach((m,i)=>{m.position.set((i?1:-1)*x,y,frontZ(x,y)+.1);if(list===r.hl)yl8(m)})
  }
  const t=r.map7=ctex(256,256,ctx=>{ctx.fillStyle='#171418';ctx.fillRect(0,0,256,256)});
  const m=basic({map:t});
  // 行先顯示器自己發光；車號和路徽吃外面的光
  const L=r.led7=ctex(SW,SH,()=>{}),lm=basic({map:L,transparent:true,depthWrite:false});L.anisotropy=mob?2:8;
  const N=r.num7=ctex(NW,NH,()=>{}),nm=LAMB({map:N,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});N.anisotropy=mob?2:8;
  r.dd7=[];
  for(const c of r.cars){
   const a=cars[c.userData.t7-1],A=[],D=[],M=[];
   for(const e of sides){
    for(const z of signs(a)){
     {const f=(u,v)=>[e*1.449,3.119+.1*v,z-e*u*.263];M.push([[f(-1,-1),f(1,-1),f(1,1),f(-1,1)],[128,196,316,120]])}
     D.push((u,v)=>[e*1.452,3.0335+.171*v,z-e*u*.2495]);
     const q=(u,v)=>[e*1.4545,3.0665+.0133*v,z-e*(-.263+.0472+.0133*u)];// 路徽：離左緣 6.8 點、離上緣 21.7 點
     M.push([[q(-1,-1),q(1,-1),q(1,1),q(-1,1)],[16,202,48,48]]);
     if(a.et){
      const Z=stateZ(z),p=(i,j)=>[e*1.452,3.119+j*.079,Z-e*i*.275];
      A.push([[p(-1,-1),p(1,-1),p(1,1),p(-1,1)],[0,(c.userData.flip?-e:e)===1?84:168,256,80]])
     }
    }
    // 車側車號，分兩段貼著折線
    const num={EMC:'45EMC',EP:'45EP',ET:'40ET',EM:'45EM'}[a.type],wn=num.length>4?.235:.195,z0=a.doors[1]-e*1.64-e*((.58-wn-.265)/2+wn+.03),Y=[1.212,1.18,1.108],top=1.212;
    for(let i=1;i<3;i++){const k=(y,z)=>[e*(skinX(y)+.007),y,z],h=f=>4+(top-f)*900;M.push([[k(Y[i],z0+e*.004),k(Y[i],z0-e*.239),k(Y[i-1],z0-e*.239),k(Y[i-1],z0+e*.004)],[a.unit*250+4,h(Y[i-1]),219,h(Y[i])-h(Y[i-1])]])}
   }
   if(a.cab){
    D.push((u,v)=>{const x=.756+u*.2175,y=3.2405+.145*v;return [x,y,frontZ(x,y)+.041]});
    const q=(u,v)=>{const x=.5585+.0125*u,y=3.2575+.0125*v;return [x,y,frontZ(x,y)+.043]};M.push([[q(-1,-1),q(1,-1),q(1,1),q(-1,1)],[16,202,48,48]]);
    for(let i=0;i<4;i++){const k=(j,v)=>{const x=-.774+(j/4-.5)*.5,y=2.927+.065*v;return [x,y,frontZ(x,y)+.006]};M.push([[k(i,-1),k(i+1,-1),k(i+1,1),k(i,1)],[a.unit*250+i*62.5,133,62.5,64]])}
   }
   const g=panel7(D);g.boundingSphere=spot(D);
   const sign=mesh(c,g,lm,'led7');sign.renderOrder=2;r.lights.push(sign);r.dd7.push(sign);
   const plate=mesh(c,uv8(M,NW,NH),nm,'no7');plate.renderOrder=1;r.lights.push(plate);
   if(A.length)r.lights.push(mesh(c,uv8(A,256,256),m,'lamp7'));
   c.lod7=c.getObjectByName("lod7");c.d7=c.getObjectByName('doors7').children;c.shell7=c.getObjectByName('sh')
  }
 }
 train=function(slot,key,opt){
  if(key!=='emu700')return spawn(slot,key,opt);
  direction=(slot==='on'||slot==='on2')?(st.k==='S'?'N':'S'):st.k;
  const prev=TR_.get(slot);
  if(prev?.k7&&prev.k7!==direction){releaseTrain(prev);TR_.delete(slot)}
  const r=spawn(slot,key,opt);if(!r.k7)attach(r);return r
 };
 function show7(r,I,clock){
  plate7(r,I.set||705);
  const all=r.cars.map(c=>pages7(I,c.userData.t7)),L=all[0],n=L.length,own=I.set&&carPage(I.set)?2:0,key=JSON.stringify([L.slice(0,n-own),own]);
  if(r.p7!==key){
   r.p7=key;const x=r.led7.image.getContext('2d');
   L.slice(0,n-own).forEach((q,i)=>paint7(x,i,...q));
   if(own)for(const q of all){const c=+q[n-2][0].slice(1);paint7(x,3+2*c,...q[n-2]);paint7(x,4+2*c,...q[n-1])}
   r.led7.needsUpdate=true
  }
  const at=clock/DD.hold,i=(Math.floor(at)%n+n)%n,left=DD.hold*(1-(at-Math.floor(at))),s=left<DD.roll&&n>1?Math.min(DD.H-1,Math.floor((1-left/DD.roll)*DD.H)):0;
  r.page7={i,n,s,keys:L.map(q=>q[0]),ink:L.map(q=>q[1])};
  r.dd7.forEach((m,k)=>{const c=r.cars[k].userData.t7,slot=j=>j<n-own?j:3+2*c+j-(n-own);roll7(m,slot(i),slot((i+1)%n),s)})
 }
 function tick(r,I,clock){
  const op=I.op||0,dr=I.dr||0;
  show7(r,I,clock);
  for(const c of r.cars){
   c.lod7.levels[1].distance=(mob?27:35)*Math.max(1,.39/Math.tan(cam.fov*Math.PI/360));
   const side=c.userData.flip?-dr:dr;
   X7.slide(c.d7,side,op)
  }
  const state=[dr,op>0].join('/');
  if(state===r.s7)return;
  r.s7=state;
  const t=r.map7,c=t.image.getContext('2d');
  for(const e of sides){
   const on=e===dr&&op>0;
   const y=e===1?84:168;c.fillStyle='#161b1f';c.fillRect(0,y,256,80);
   for(const i of [0,1]){
    // 左邊字、右邊一格指示燈；亮燈的那一行變色（照片 21）
    const h=y+i*40,f=on===!!i?(on?'#78eabb':'#f25c49'):'#5b666f';
    text(c,i?'車　門　開　啟':'車　門　關　閉',100,h+11,21,f,170);
    text(c,i?'Doors opening':'Doors closing',100,h+31,16,f,158);
    c.fillStyle=on===!!i?(on?'#a9eebf':'#f0705c'):'#9a9c98';c.beginPath();c.roundRect(198,h+(i?1:3),50,36,i?[0,0,16,0]:[0,16,0,0]);c.fill()
   }
  }
  t.needsUpdate=true
 }
 glowT=function(o){
  glow(o);
  for(const [k,data] of [['me',o.self],['on',o.onc],['on2',o.onc2],['ov',o.ovt],['wt',o.wt]]){
   const r=TR_.get(k);if(!r?.k7||!data)continue;
   tick(r,data.l7||{},o.in8?.t??performance.now()*.001)
  }
 };
 // 只生成目前選到的完整車廂，離開該列時釋放實例與螢幕。
 const prevView=in8,prevTap=W3.wcTap;
 W3.wcTap=(x,y)=>{
  const g=TR_.get('me')?.room7;
  if(!g?.visible||!g.parent.visible)return prevTap?.(x,y);
  const ray=new THREE.Raycaster();ray.far=2.35;
  ray.setFromCamera(new THREE.Vector2(x*2-1,1-y*2),cam);
  for(const leaf of g.userData.ends)if(ray.intersectObject(leaf,true).length){
   leaf.userData.t=2.25;return true
  }
  const inv=g.matrixWorld.clone().invert(),local=ray.ray.clone().applyMatrix4(inv);
  for(const s of g.userData.shades){
   const t=(1.296*s.e-local.origin.x)/local.direction.x;if(!(t>0&&t<2.35))continue;
   const point=local.at(t,new THREE.Vector3);
   if(Math.abs(point.z-s.z)<.605&&Math.abs(point.y-floor-1.255)<.405){
    s.step=(s.step+1)%3;return true
   }
  }
  return false
 };
 function passage(u,dt){
  for(const s of u.shades){
   const target=s.step/2;
   if(s.depth===target)continue;
   s.depth+=Math.max(-1.55*dt,Math.min(target-s.depth,1.55*dt));
   const depth=.016+.688*s.depth;
   s.cloth.position.y=-depth/2;s.cloth.scale.y=depth/.704;
   s.bar.position.y=-depth-.004
  }
  for(const door of u.ends){
   const s=door.userData;
   if(!s.t&&!s.op)continue;
   s.t=Math.max(0,s.t-dt);s.op=Math.min(1,Math.max(0,s.op+dt*(s.t?1.65:-.96)));
   door.position.x=-s.k*s.dir*.674*s.op*s.op*(3-2*s.op)
  }
 }
 function dropRoom(r){
  const g=r.room7;if(!g)return;
  g.removeFromParent();
  if(WK.g===g)WK.g=null;
  g.traverse(p=>{if(p.isInstancedMesh)p.dispose();else if(p.geometry)p.geometry.dispose()});
  for(const {m,t} of Object.values(g.userData.screens)){t.dispose();m.dispose()}
  r.room7=null
 }
 in8=function(r,o){
  if(!r.k7)return prevView(r,o);
  const ci=o.ext-5,c=r.cars[ci];
  for(const v of r.cars)v.shell7.visible=v!==c;
  if(!c){if(r.room7)r.room7.visible=false;return}
  // 第一次進車內時車外還沒畫過，編組要直接看這趟的設定，不能等 no7
  const set=o.self?.l7?.set||r.no7||705;
  if(r.room7?.parent!==c||r.room7.userData.set!==set){
   dropRoom(r);
   const room=r.room7=new THREE.Group(),detail=X7.interior(c.userData.t7,set);
   room.add(detail);room.userData=detail.userData;c.add(room)
  }
  const g=r.room7,u=g.userData,q=o.in8||{},fl=c.userData.flip?-1:1;
  g.visible=c.visible=true;
  if(o.run)passage(u,Math.min(.1,o.dt||0));
  q.dst=o.self?.l7?.to||q.dst;q.dstE=o.self?.l7?.en||q.dstE;
  disp8Tick(o,q);X7.slide(u.leaves,q.sd*fl,q.open||0);X7.show(g,q,fl);
  c.updateMatrixWorld(true);swing8(c,o,q.t||0,q.mu);
  walk8(g,u.cam[0],u.cam[1],look[0]);
  cam.position.set(u.cam[0]+WK.x,floor+1.435,u.cam[1]+WK.z).applyMatrix4(c.matrixWorld);
  cam.rotation.set(look[1]-.071,c.rotation.y+look[0],0,'YXZ');cam.updateMatrixWorld()
 };
 X7.release=r=>{dropRoom(r);for(const t of [r.map7,r.led7,r.num7])t.dispose()};
 X7.free=gone=>{
  if(X7.keep)return;
  for(const t of TILES.values())if(gone!==t&&t.has7)return;
  const geo=new Set,materials=new Set;
  for(const c of T.values())c.traverse(m=>{if(m.geometry)geo.add(m.geometry);if(m.material)materials.add(m.material)});
  for(const g of geo)g.dispose();
  for(const m of materials){m.map?.dispose();m.dispose()}
  T.clear();X7.invalidate(materials)
 };
 Object.assign(X7,{tick,car,frontZ,passage,pages7,dots7,DD,GEAR})
}
