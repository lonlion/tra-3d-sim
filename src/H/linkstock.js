// 217 次沿途的靜置車輛。採圖磚 R 的實際側線折線，車廂依兩轉向架的連線擺放。
// 本線、待避與聯鎖使用的股道仍由原來的行車模組管理。
const linkStock=(()=>{
  const tyre=[.024,.023,.022],base=[.053,.046,.041],axle=[.121,.11,.094];
  const brown=[.25,.146,.079],metal=[.373,.36,.327],pale=[.715,.703,.644],coal=[.046,.051,.057];
  const orange=[.861,.396,.044],yellow=[.969,.592,.04],red=[.612,.078,.024];
  function siding(t,id,s){
    if(typeof id==='function'){
      const o=id(s),[x,,z]=LF(t,s,o);return {x,z,o};
    }
    const p=t.R[id]?.p;
    if(!p)return;
    const [x,,z,q]=LF(t,s,0);
    let a=p[0],u=(a[0]-x)*q.dx+(a[1]-z)*q.dz;
    for(let i=1;i<p.length;i++){
      const b=p[i],v=(b[0]-x)*q.dx+(b[1]-z)*q.dz;
      if((u>=0)!==(v>=0)){
        const f=u/(u-v),X=a[0]+(b[0]-a[0])*f,Z=a[1]+(b[1]-a[1])*f;
        return {x:X,z:Z,o:(X-x)*q.nx+(Z-z)*q.nz};
      }
      a=b;u=v;
    }
  }
  // 東澳彎道上 S 股與停車外股的弦長不同。沿實際側線找前後轉向架及相鄰車心，
  // 不用車身全長直接增加 S，否則機車前的連結器會多出三十多公分。
  function chord(t,id,s,delta){
    const a=siding(t,id,s);
    let u=s+delta;
    if(!a)return u;
    for(let i=0;i<3;i++){
      const b=siding(t,id,u);
      if(!b)break;
      u+=delta-Math.sign(delta)*Math.hypot(b.x-a.x,b.z-a.z);
    }
    return u;
  }
  function frame(t,id,s,len){
    const m=len*.322,fit=s>=560825&&s<569160;
    const a=siding(t,id,fit?chord(t,id,s,-m):s-m),b=siding(t,id,fit?chord(t,id,s,m):s+m);
    if(!a||!b||Math.min(Math.abs(a.o),Math.abs(b.o),Math.abs(a.o-nOff(s-m)),Math.abs(b.o-nOff(s+m)))<3.5)return;
    const l=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;
    const x=(a.x+b.x)/2,z=(a.z+b.z)/2,yaw=Math.atan2(dx,dz),size=len-.44;
    const P=(v,o,h)=>[x+v*dx-o*dz,h,z+v*dz+o*dx];
    const B=(v,o,h,w,H,L,c,mat='col',unit=2)=>{
      const p=P(v,o,h);box(mat,p[0],h,p[2],w,H,L,yaw,c,unit,false);
    };
    const edge=(a,b,w,c)=>bar('col',P(...a),P(...b),w,c);
    const normal=d=>[-dz*d,0,dx*d];
    const plate=(d,offset,y,u,v,h,c,mat='col')=>{
      const o=d*offset;
      quad(bl(mat,x,z),P(u,o,y),P(v,o,y),P(v,o,y+h),P(u,o,y+h),UV(d>0?0:1,d>0?1:0,0,1),normal(d),c);
    };
    return {x,z,yaw,P,B,edge,plate,normal,size,m,len};
  }
  function bogies(f,low=false){
    const {B,P,normal,m,size,x,z}=f;
    const h=low?.73:.926;
    B(0,0,h-.126,2.38,.215,size,base);
    for(const d of [-1,1]){
      B(d*(size/2+.108),0,.708,.305,.213,.322,base);
      B(d*m,0,.45,1.77,.328,2.46,tyre);
      for(const j of [-1,1]){
        B(d*m,j*.864,.405,.18,.247,2.51,base);
        for(const a of [-.826,.826]){
          const s=d*m+a,y=.398;
          if(!mob){
            const point=i=>P(s+.4*Math.cos(Math.PI*i/5),j*.79,y+.397*Math.sin(Math.PI*i/5));
            for(let i=0;i<5;i++)quad(bl('col',x,z),point(i),point(i+1),point(9-i),point(10-i),UV(0,1,0,1),normal(j),tyre);
          }
          B(s,j*.968,.274,.224,.264,.282,axle);
        }
      }
    }
  }
  function hopperLabel(number){
    const key='nlCement'+number;
    if(M[key])return key;
    const map=linkArt.texture(512,(c,n,R)=>{
      c.fillStyle='#c4c2bb';c.fillRect(0,0,n,n);
      for(let i=0;i<86;i++){
        c.fillStyle='rgba(76,60,49,'+(.11*R())+')';c.fillRect(R()*n,0,2+R()*8,R()*n);
      }
      c.fillStyle='#292a2c';c.textAlign='center';c.textBaseline='middle';
      c.font='bold 89px sans-serif';c.fillText('P35CH',256,77);
      c.font='bold 132px sans-serif';c.fillText(number,256,216);
      c.font='bold 65px "Noto Sans CJK TC",sans-serif';
      [...'司公泥水福幸'].forEach((v,i)=>c.fillText(v,54+81*i,403));
    });
    M[key]=L({map});NOCAST.add(key);return key;
  }
  // 花蓮 00:00、00:50、01:00。箱形側壁、高出屋頂的裝料口、滑門和車端梯。
  function cement(f,s,number){
    const {B,P,edge,size,plate,x,z}=f,c=linkArt.scale([.737,.74,.72],.8+.26*rand217(s));
    const end=size/2-.41;
    B(0,0,.954,2.68,2.43,size-.82,c,'nlFreight',3);
    B(0,0,3.365,2.27,.193,size-1.05,c,'nlFreight',4);
    for(const v of [-2.78,0,2.78]){
      const p=P(v,0,0);
      cylz('col',p[0],p[2],3.53,3.751,.59,.449,metal,10);
      cylz('col',p[0],p[2],3.74,3.795,.53,.535,pale,10);
    }
    for(const d of [-1,1]){
      B(0,1.329*d,3.225,.058,.095,2*end,pale);
      B(0,1.323*d,1.045,.093,.106,2*end,metal);
      B(0,1.344*d,1.28,.065,1.95,2.83,c,'nlFreight');
      for(let j=0;j<=10;j++){
        const v=(j/5-1)*end;
        if(number&&Math.abs(v)<1.16)continue;
        B(v,1.354*d,1.077,.094,2.34,.108,linkArt.scale(c,.82));
      }
      for(const v of [-1.45,1.45])B(v,1.378*d,1.14,.135,2.144,.133,c);
      if(number)plate(d,1.417,1.47,-1.279,1.279,1.275,[1.33,1.33,1.33],hopperLabel(number));
      B(d*end,0,1.07,2.74,2.08,.103,c,'nlFreight');
      B(d*end,0,1.25,.117,2.2,.18,pale);
    }
    const u=-end-.135;
    for(const o of [-.93,-.519])B(u,o,.877,.05,3.02,.05,metal);
    for(let j=0;j<9;j++)B(u,-.725,1.07+.333*j,.419,.044,.053,pale);
    const wheel=j=>[u-.13,.72+Math.cos(j*Math.PI/6)*.238,1.65+Math.sin(j*Math.PI/6)*.238];
    for(let j=0;j<12;j++)edge(wheel(j),wheel(j+1),.039,pale);
    for(let j=0;j<3;j++)edge(wheel(j*4),[u-.13,.72,1.65],.029,pale);
    B(u+.08,.72,1.04,.105,.701,.112,metal);
  }
  // 36:52.3 黑敞車。上緣低於端板，沿側牆可辨成排落板及下垂卡鉤，不填車號。
  function nanaoWagon(f,s){
    const {B,P,edge,size,normal}=f,end=size*.5-.065;
    const paint=linkArt.scale([.069,.068,.074],.83+.35*rand217(s)),rim=linkArt.scale(paint,1.46);
    B(0,0,.932,2.645,.141,size,base);
    for(const d of [-1,1]){
      const o=1.276*d;
      B(0,o,1.053,.104,.917,size,paint);
      B(0,o,1.949,.172,.075,size,rim);
      B(0,o,.966,.169,.077,size,rim);
      B(end*d,0,.979,2.604,.983,.119,paint);
      const u=d*(end+.013);
      // 斜肩端板有正反兩面。
      for(const side of [-1,1]){
        const at=(x,h)=>P(u+side*.048,x,h),p=at(-1.292,1.94);
        const q=normal(1);
        quad(bl('col',p[0],p[2]),p,at(1.292,1.94),at(.942,2.458),at(-.942,2.458),
          UV(0,1,0,1),[q[2]*side,0,-q[0]*side],paint);
      }
      const steps=mob?6:12;
      for(let i=0;i<=steps;i++){
        const v=end*(2*i/steps-1),x=o+d*.096;
        B(v,x,1.027,.092,.901,.087,rim);
        if(i%2===0)edge([v,x,1.206],[v+.04,x+d*.082,.791],.053,metal);
      }
      for(const k of [-.371,.178,.392]){
        B(k*size,o+d*.057,1.612,.019,.166,.357,pale);
        B(k*size,o+d*.057,1.445,.019,.059,.288,metal);
      }
    }
  }
  // 東澳灰色有蓋車的車端比側面淺，端肋延伸到白灰色頂蓋下緣。40:34.18、40:41.4。
  function dongaoWagon(f,s){
    const {B,edge,size}=f,r=size*.5-.07;
    const lead=linkArt.scale([.203,.214,.264],.862+.319*rand217(s));
    const c=linkArt.scale([.566,.582,.589],.77+.337*rand217(s-9)),rib=linkArt.scale(lead,.63);
    B(0,0,1.006,2.663,1.996,size-.11,lead,'nlFreight',2.61);
    B(0,0,2.967,2.721,.136,size-.025,c,'nlFreight');
    B(0,0,3.079,2.332,.089,size-.061,c,'nlFreight');
    for(const d of [-1,1]){
      const o=1.339*d;
      B(0,o,1.017,.122,.103,size,rib);
      B(d*r,0,1.032,2.686,1.954,.119,c,'nlFreight');
      for(const x of [-.991,0,.99])B((r+.069)*d,x,1.147,.112,1.78,.061,rib);
      for(let i=0;i<=8;i++){
        const v=size*(i-4)*.121;
        B(v,o,1.127,.094,1.812,.083,linkArt.scale(lead,.791));
        if(i%2===0&&!mob)edge([v,o,2.889],[v,o+d*.072,3.019],.037,metal);
      }
      if(!mob)for(let i=0;i<3;i++)B(-.274*size,o,1.633+i*.092,.054,.046,1.627-i*.37,rib);
    }
  }
  function wagon(f,s,type){
    const {B,edge,plate,size}=f;
    const flat=type==='works',high=type==='gondola',dark=type==='low'||high;
    const h=flat?.18:high?1.72:.88;
    const c=linkArt.scale(flat?yellow:dark?coal:[.321,.329,.311],.77+.38*rand217(s));
    const rim=linkArt.scale(c,1.41),floor=flat?.759:.99;
    B(0,0,floor,2.755,.116,size,base);
    for(const d of [-1,1]){
      const o=1.308*d;
      B(0,o,floor,.107,h,size,c);
      B(0,o,floor+h,.196,.062,size,rim);
      B(d*(size*.5-.067),0,floor,2.58,h,.132,c);
      if(type==='cementOpen'){
        if(!M.nlTcc){
          const map=linkArt.texture(128,(c,n)=>{
            c.fillStyle='#b9bebb';c.fillRect(0,0,n,n);c.fillStyle='#33433e';
            c.font='bold 59px sans-serif';c.textAlign='center';c.fillText('TCC',64,86,119);
          });
          M.nlTcc=L({map});NOCAST.add('nlTcc');
        }
        plate(d,1.381,1.31,-.66,.66,.58,[1.38,1.41,1.33],'nlTcc');
        for(let j=0;j<=3;j++)B(size*(-.487+.974*j/3),o+d*.081,floor,.17,h,.128,rim);
        B(0,o+d*.088,floor+.197,.044,.073,size,metal);
      }else if(!flat){
        for(let j=0;j<=8;j++)B(size*(-.49+.98*j/8),o+d*.072,floor,.108,h,.094,rim);
        B(0,o+d*.087,floor+.035,.068,.088,size,rim);
        for(let j=0;j<3;j++)B(size*(j-1)*.264,o+d*.061,floor+h*.58,.028,.095,.19,[.556,.54,.47]);
      }else{
        // 46:14.5 黃色平車上的成對槽架，中央保持低平。
        for(let j=0;j<4;j++){
          const u=size*(.18+j*.083),y=floor+h;
          B(u,o,y,.133,1.63,.163,yellow);
          edge([u,o,y+.93],[u+.29,o-d*.51,y],.082,orange);
        }
        for(let j=0;j<6;j++)B(size*(j-2.5)*.145,o*.78,floor+h,.421,.13,.342,base);
      }
    }
  }
  // 46:21.8～22.5 紅黃工程車。按可見的兩端駕駛窗、深色裙板及頂架製作。
  function service(f){
    const {B,edge,size}=f,h=size*.5;
    const wine=[.428,.021,.04],glass=[.025,.031,.044],alloy=[.496,.47,.41];
    B(0,0,.32,2.58,.73,size-.19,tyre);
    B(0,0,1.03,2.686,.958,size,wine);
    B(0,0,1.69,2.723,.129,size+.016,orange);
    B(0,0,1.947,2.68,1.116,size,orange);
    B(0,0,3.059,2.71,.133,size+.144,[.119,.117,.108]);
    B(0,0,3.19,2.31,.084,size-.03,axle);
    for(const d of [-1,1]){
      const o=1.359*d;
      for(let j=-3;j<=3;j++){
        const x=j*(size-5.1)/6,w=j===0?1.39:1.024;
        B(x,o,2.181,.055,.641,w+.08,brown);
        B(x,o+d*.03,2.209,.025,.573,w,glass);
      }
      for(const e of [-1,1]){
        B((h-.73)*e,o,2.19,.048,.62,.744,glass);
        B((h+.034)*e,d*.596,2.131,.984,.683,.074,glass);
        B((h+.084)*e,d*.91,1.706,.162,.129,.051,pale);
        B((h-1.37)*e,o,1.03,.067,1.94,.089,metal);
        for(const y of [.77,1.02])B((h-.82)*e,o,y,.193,.055,.978,alloy);
        edge([e*(h-2.31),d*.483,3.218],[e*(h-3.03),d*.483,3.56],.081,orange);
        edge([e*(h-3.03),d*.483,3.56],[e*(h-4.06),d*.483,3.218],.081,orange);
      }
      for(let j=-3;j<=3;j++){
        const x=j*.331;
        edge([d*(h+.042),x-.178,.49],[d*(h+.042),x+.107,.797],.139,yellow);
      }
    }
    B(0,0,3.31,1.57,.2,2.79,orange);
  }

  // 已有對應車型的列車沿用本體。停放的車不加行車用的頭燈、尾燈與駕駛邏輯。
  function parked(f,key,j,n){
    const car=key==='emu500'?X5.park(j,n):parkedCar(key,j===0||j===n-1?1:0,0);
    car.position.set(f.x,0,f.z);
    car.rotation.y=f.yaw+((key==='emu500'?j%4<2:j===0)?Math.PI:0);
    car.updateMatrixWorld(true);
    add(car);
  }

  // 依 04:17、28:27、36:41、40:41、43:47、44:00 近景分辨的短調車機與長機罩車。
  // 未能辨識型號的車不編號，各自的窗格、側裙、端部踏板和駕駛室按輪廓處理。
  function motor(f,type){
    const {B,edge,size}=f,half=size*.5;
    const beipu=type==='beipu',works=type==='ballastMachine',short=beipu||type==='rust'||type==='short'||type==='crane';
    const color=beipu?[.863,.265,.069]:works?[.572,.207,.134]:type==='rust'?[.674,.323,.038]:type==='red'?[.444,.032,.015]:
      type==='crane'?yellow:[.876,.158,.028];
    const screen=[.026,.051,.052],cab=beipu?-half+1.99:works?-half+2.34:short?1.67:half-3.105;
    const front=-half+.96,tail=half-.972;
    const y=works?1.35:1.088,high=short?1.37:works?1.9:2.09,rail=short&&!beipu&&type!=='short'?yellow:pale;
    B(0,0,.912,2.739,.232,size,tyre);
    B(0,0,1.102,2.775,.155,size-.144,color);
    B(cab,0,1.1,2.63,2.38,short?2.045:2.47,color);
    B(cab,0,3.478,2.83,.177,short?2.312:2.75,axle);
    B(cab,0,3.645,2.57,.126,1.926,base);
    const hood=(a,b)=>{
      if(b-a<.2)return;
      const m=(a+b)*.5;
      B(m,0,y,1.922,high,b-a,color,'col');
      B(m,0,y+high,1.987,.14,b-a+.028,works?brown:base);
      B(m,0,y+high+.13,1.486,.065,b-a-.054,works?orange:axle);
      for(const d of [-1,1]){
        const n=Math.max(1,Math.floor((b-a)/1.5));
        for(let j=0;j<n;j++){
          const u=a+(b-a)*(j+.5)/n;
          B(u,d*.991,y+.33,.097,high*.53,(b-a)/n*.692,works&&j%2?tyre:linkArt.scale(color,.713));
          for(let q=0;q<5;q++)B(u,d*1.046,y+.375+q*.118,.038,.046,(b-a)/n*.645,axle);
        }
        if(type==='red'){
          edge([a,d*1.08,1.526],[a+(b-a)*.26,d*1.08,1.526],.089,pale);
          edge([a+(b-a)*.26,d*1.08,1.526],[a+(b-a)*.349,d*1.08,1.87],.089,pale);
          edge([a+(b-a)*.349,d*1.08,1.87],[b,d*1.08,1.87],.089,pale);
        }
        B(m,d*1.317,1.958,.044,.055,b-a+.84,rail);
        for(let j=0;j<=n;j++)B(a+j*(b-a)/n,d*1.317,1.194,.046,.789,.05,rail);
      }
    };
    const model=short?1.03:1.24;
    if(type!=='crane')hood(front,cab-model);
    hood(cab+model,tail);
    if(type==='crane'){
      B(-.72,0,1.274,1.41,1.71,1.075,orange);
      const blue=[.183,.417,.578];
      edge([-.71,0,2.83],[front+.26,0,2.39],.42,blue);
      edge([front+.26,0,2.39],[front+.98,0,1.53],.245,blue);
    }
    for(const d of [-1,1]){
      B(cab+model*d,0,2.445,2.28,.788,.053,screen);
      B(cab+model*d+d*.034,0,2.445,.089,.79,.052,color);
      B(cab,1.33*d,2.322,.063,.908,model*1.5,screen);
      B(cab,1.376*d,2.3,.063,.989,.072,color);
      B(d*half,0,.382,2.602,.661,.116,tyre);
      for(let i=1;i<=5;i++)for(const e of [-1,1]){
        const u=i*.233;
        edge([d*(half+.078),e*(u-.14),.419],[d*(half+.078),e*(u+.108),.856],.109,yellow);
      }
      const l=d<0?front:tail;
      for(const e of [-1,1]){
        B(d*(half-.18),e*1.245,1.168,.055,.901,.061,rail);
        B(d*(half-.554),e*1.272,.535,.218,.076,.683,metal);
        B(d*(half-.554),e*1.272,.795,.218,.076,.683,metal);
        if(!short||type==='short')edge([l+d*.027,0,1.55],[l+d*.027,e*.92,2.286],.108,pale);
      }
      B(d*(half-.18),0,2.048,2.51,.079,.061,rail);
    }
    if(beipu){
      for(const d of [-1,1]){
        edge([front-.035,0,1.619],[front-.035,d*1.178,2.283],.122,pale);
        B(cab,d*1.342,2.169,.071,.116,2.047,pale);
        B((tail+cab+model)*.5,d*1.065,2.181,.078,.09,tail-cab-model,pale);
      }
    }
    if(works){
      for(let j=-1;j<=1;j++){
        B(2.2+j*.84,0,.468,1.803,.53,.624,base);
        for(const d of [-1,1])B(2.2+j*.84,d*1.075,.351,.415,.966,.388,brown);
      }
    }
  }
  // 09:47 新城、12:27 崇德。近端紅色折臂、黃黑端板，短黃駕駛室與後段低車斗。
  // 兩車臂長、車斗和塗裝深淺不同。車號及折臂上的商標不可讀。
  function railCrane(f,atChongde){
    const {B,edge,size}=f,z=size*.5,v=-z+1.36,k=v+2.74,top=3.466;
    const paint=atChongde?[.903,.39,.021]:[1,.686,.042],wine=[.536,.032,.039],glass=[.019,.039,.046];
    B(0,0,.355,2.585,.716,size,tyre);
    B(0,0,1.065,2.749,.13,size,paint);
    B(k,0,1.14,2.62,2.19,2.04,paint);
    B(k,0,3.324,2.746,.141,2.236,paint);
    B(k+.14,0,top,2.203,.111,1.354,axle);
    const mid=(k+1.13+z-.1)/2,len=z-k-1.23,wall=atChongde?.888:1.174;
    B(mid,0,1.162,2.51,.13,len,brown);
    for(const x of [-1.14,1.14]){
      for(const u of [v-.18,k-.71,k+.71])B(u,x,1.09,.109,.144,.136,tyre);
      B(mid,x,1.126,.118,.101,len,pale);
    }
    for(const d of [-1,1]){
      B(k,1.318*d,2.199,.046,.881,1.582,glass);
      B(k+.342,1.356*d,2.18,.052,.932,.071,paint);
      B(k-.63,1.341*d,1.18,.043,1.01,.049,axle);
      B(k+.683,1.341*d,1.18,.043,1.01,.049,axle);
      B(k+.502,1.358*d,1.921,.052,.067,.202,base);
      B(k,1.387*d,.811,.173,.061,1.31,metal);
      B(k+1.04*d,0,2.164,2.217,.893,.061,glass);
      B(k+1.081*d,.57,2.157,.064,.938,.041,paint);
      B(mid,d*1.26,1.181,.136,wall,len,paint);
      B(mid,d*1.26,1.185+wall,.155,.054,len,metal);
      B(-z-.031,d*.912,.343,.908,.791,.109,tyre);
      for(let i=0;i<3;i++){
        const x=.258+i*.311;
        edge([-z-.111,x*d,.368],[-z-.111,(x+.39)*d,1.079],.114,yellow);
      }
      for(let i=0;i<=4;i++)B(mid+len*(i/4-.5),d*1.324,1.16,.061,wall+.11,.071,paint);
      B(-z+.241,d*1.243,1.11,.067,.969,.07,pale);
      edge([-z+.241,d*1.243,2.082],[-z+.849,d*1.243,1.105],.058,pale);
      B(v,d*1.198,1.096,.23,1.42,.374,wine);
    }
    B(z-.084,0,1.173,2.54,wall,.129,paint);
    B(v,0,1.165,2.66,.521,1.294,wine);
    B(v,0,1.655,.73,1.592,.726,red);
    B(v-.373,0,1.756,.535,.792,.167,[.28,.028,.02]);
    B(v-.365,.317,1.846,.083,1.448,.105,metal);
    B(v-.37,-.319,1.846,.084,1.448,.105,metal);
    B(v-.093,0,3.14,.594,.559,.569,wine);
    const armTip=v+(atChongde?2.4:-3.244);
    edge([v,0,3.484],[armTip,0,3.72],.389,red);
    edge([v,.24,3.306],[armTip,.24,3.51],.142,wine);
    edge([v+.09,.434,1.809],[v+(armTip-v)*.28,.434,3.454],.11,axle);
    edge([v+(armTip-v)*.182,.434,2.873],[v+(armTip-v)*.42,.434,3.504],.084,metal);
    if(!atChongde){
      edge([armTip,0,3.73],[armTip-.25,0,3.141],.236,wine);
      edge([armTip-.25,0,3.143],[armTip-.25,0,2.471],.037,base);
      B(armTip-.25,0,2.243,.207,.341,.167,red);
    }
  }

  function handlerFlat(f,load){
    const {B,size}=f;
    B(0,0,.801,2.58,.138,size,load?base:brown);
    for(const d of [-1,1])B(0,d*1.28,.652,.12,.245,size,load?metal:[.503,.239,.08]);
    if(load){
      B(0,0,.94,2.53,1.611,size-.36,[.563,.569,.584],'nlFreight',3.3);
      for(let j=-3;j<=3;j++)B(j*size*.145,0,.943,2.566,1.649,.054,metal);
    }
  }

  // 照既有圖資補可見的側線外形，與 t.R、進路表及動態列車分離。
  function stub(t,a,b,offset){
    const {P,rod}=linkArt.frame(t);
    for(let s=a;s<b;s+=5.55){
      const v=Math.min(b,s+5.55),x=offset(s),z=offset(v),p=P(s,x,0);
      if(s>=575517&&s<=575703)lbox(t,'ballast',s,v,x-1.64,x+1.64,-1.52,-.21,[.618,.59,.524]);
      quad(bl('track',p[0],p[2]),P(s,x-1.35,-.172),P(s,x+1.35,-.172),P(v,z+1.35,-.172),P(v,z-1.35,-.172),
        UV(0,1,s/4.8,v/4.8),[0,1,0],[.923,.884,.809]);
      for(const d of [-.534,.534])rod([s,x+d,-.062],[v,z+d,-.062],.109,[.204,.134,.083]);
    }
  }
  // 46:06.9～11。聖湖左隔孔的場內軌只在牆外和方窗內可見。
  // 依 r20 圖元 1342590443、1342590442、795846143，接上既有站場的外股。
  function shenghuSpur(t){
    const path=[[579289.2,-6.35],[579314.16,-6.54],[579338.14,-6.28],[579367.01,-5.89],
      [579439.06,-7.38],[579500.98,-7.59],[579559.4,siding(t,1,579559.4)?.o??-7.57]];
    const {P}=linkArt.frame(t);
    for(let i=1;i<path.length;i++){
      const [u,l]=path[i-1],[v,r]=path[i];
      const x=s=>l+(r-l)*(s-u)/(v-u);
      for(let s=u;s<v;s+=4.8){
        const e=Math.min(v,s+4.8),p=P(s,x(s),-.197);
        quad(bl('ballast',p[0],p[2]),P(s,x(s)-1.71,-.197),P(s,x(s)+1.71,-.197),
          P(e,x(e)+1.71,-.197),P(e,x(e)-1.71,-.197),UV(0,1.31,0,(e-s)/2.6),[0,1,0],[.741,.724,.69]);
      }
      stub(t,u,v,x);
    }
  }
  // 02:10 機庫外，白色兩端駕駛室、深色側牆及兩道白線。影格看不到車號。
  function depotDiesel(f){
    const {B,P,edge,size,plate}=f,h=size*.5,cab=h-1.49;
    const white=[.923,.916,.877],green=[.045,.071,.076],glass=[.026,.035,.043];
    B(0,0,.814,2.72,.493,size-.1,tyre);
    B(0,0,1.234,2.78,2.454,size-1.13,white);
    B(0,0,3.686,2.26,.277,size-1.07,metal);
    B(0,0,3.91,1.58,.223,6.42,base);
    B(0,0,.266,2.117,.625,6.449,base);
    for(const d of [-1,1]){
      B(0,d*1.396,1.284,.04,2.13,size-5.27,green);
      for(const y of [1.367,1.631])plate(d,1.43,y,-h+2.62,h-2.62,.064,white);
      for(let k=0;k<7;k++){
        const v=(k-3)*1.904;
        plate(d,1.435,1.83,v-.945,v+.878,1.48,k%3?[.081,.089,.085]:green);
        if(!mob)for(let j=0;j<9;j++)plate(d,1.45,1.878+.156*j,v-.906,v+.839,.064,coal);
      }
      // 車頭的腰線上收，前窗略向後斜，車鉤、排障器與頭燈都保持熄燈狀態。
      const x=(h-.108)*d;
      B(x-d*.196,0,1.279,2.68,1.32,.719,white);
      B(x,0,.445,2.324,1.096,.351,tyre);
      B(x-d*.287,0,3.544,2.342,.135,.426,white);
      B(x-d*.295,0,3.648,1.009,.137,.267,base);
      B(x,0,.844,.43,.277,.545,axle);
      const point=(o,y,k=0)=>P(x+d*(.174+k-(y-2.59)*.35),o,y);
      const normal=[d*Math.sin(f.yaw),.1,d*Math.cos(f.yaw)];
      const band=(a,b,y,z,c,q=0)=>quad(bl('col',f.x,f.z),point(-a,y,q),point(a,y,q),
        point(b,z,q),point(-b,z,q),UV(0,1,0,1),normal,c);
      band(1.345,1.183,2.577,3.654,white);
      band(.907,1.144,2.606,2.857,glass,.028);
      band(1.144,1.081,2.857,3.497,glass,.028);
      band(1.081,.941,3.497,3.592,glass,.028);
      band(.902,.871,3.378,3.477,[.096,.13,.143],.035);
      for(const g of [-1,1]){
        const a=P(x-d*.478,g*1.387,2.553),b=P(x-d*.478,g*1.387,3.667);
        quad(bl('col',f.x,f.z),a,b,point(g*1.183,3.654),point(g*1.345,2.577),UV(0,1,0,1),f.normal(g),white);
        edge([x-d*.238,g*1.102,3.61],[x-d*.485,g*.846,3.92],.178,white);
        B(x+d*.14,g*.944,1.947,.482,.242,.09,base);
        for(const o of [.827,1.06])B(x+d*.202,g*o,2.016,.103,.098,.031,metal);
        B(cab*d,1.407*g,1.223,.049,2.157,.784,metal);
        B(cab*d,1.437*g,1.281,.027,2.073,.719,white);
        B(cab*d,1.46*g,2.392,.02,.672,.441,glass);
        B((h-.605)*d,1.405*g,2.571,.065,.778,.712,glass);
      }
    }
  }
  // 併入場景的停放中間車，車頭才用既有曲面模型。車種分別保留窗、車門與腰線。
  function depotCoach(f,type){
    const {B,plate,size}=f,h=size*.5,orangeCar=type==='ck',stripe=type==='puyuma';
    const white=orangeCar?[.864,.666,.438]:[.864,.874,.873],edge=orangeCar?[.684,.162,.037]:[.62,.025,.059];
    const glass=[.013,.019,.021],roof=orangeCar?metal:stripe?white:[.26,.27,.281];
    bogies(f);
    B(0,0,.912,2.87,2.486,size-.037,white);
    B(0,0,3.398,2.641,.222,size-.132,roof);
    B(0,0,3.61,2.147,.14,size-.38,roof);
    B(0,0,.375,1.925,.537,7.347,base);
    for(const d of [-1,1]){
      const x=d*(h-1.064);
      B(d*(h-.031),0,1.03,1.063,2.131,.436,tyre);
      B(d*5.441,0,3.711,1.725,.293,3.42,metal);
      const w=orangeCar?1.565:stripe?.524:.714,n=orangeCar?7:16;
      for(let j=0;j<n;j++){
        const v=(size-4.444)*((j+.5)/n-.5);
        plate(d,1.449,2.067,v-w*.5,v+w*.5,.801,glass);
      }
      if(stripe||orangeCar)plate(d,1.448,orangeCar?.94:1.321,-h+.021,h-.021,orangeCar?1.074:.293,edge);
      if(stripe)plate(d,1.448,1.139,-h+.021,h-.021,.113,edge);
      if(!stripe&&!orangeCar)plate(d,1.448,3.324,-h+.021,h-.021,.074,edge);
      for(const u of [x,-x]){
        plate(d,1.453,1.04,u-.439,u+.439,2.127,orangeCar?brown:metal);
        plate(d,1.469,1.063,u-.404,u+.404,2.074,orangeCar?edge:white);
        plate(d,1.486,2.009,u-.223,u+.223,.847,glass);
      }
    }
  }
  // 01:49～02:13。圖磚的外圍側線與出入庫的短軌是兩處。只補影片可見的
  // 庫前軌面，兩個端點都不接行車股。每一條線只用一個橫距函式放軌與車。
  const tBay=()=>-12.6,orangeBay=()=>23.8;
  const redStripe=s=>{
    const u=Math.max(0,Math.min(1,(s-501172)/115));
    return 11.56+11.82*u*u*(3-2*u);
  };
  function* depotStock(t){
    // 鋪面比短軌低，進入棚內仍能看見軌條和兩側的工作通道。
    for(const [a,b,l,r] of [[501114,501325,-18.88,-6.53],[501118,501334,8.71,27.4],
      [501338,501542,-27,-6.93],[501389,501542,8.7,39.36]]){
      lbox(t,'nlDeck',a,b,l,r,-1.23,-.224,[.431,.416,.398],4.52);
    }
    for(const [a,b,x] of [[501115,501306,tBay],[501126,501333.6,redStripe],[501134,501223,orangeBay]]){
      stub(t,a,b,x);yield;
    }
    for(const x of [-22.04,-16.02,-10.14])stub(t,501339,x<-20?501435:501519,()=>x);
    for(const x of [11.24,16.24,21.24,26.24,31.24,36.24])stub(t,501399,501539,()=>x);
    yield;
    // T 庫僅畫到第一段被側牆遮住的部分，沒有再加一個朝庫內的車頭。
    for(const [id,type,a,n] of [[tBay,'emu3000r',501146.8,7],[redStripe,'puyuma',501164.6,8],[orangeBay,'ck',501149,3]]){
      let u=a;
      for(let j=0;j<n;j++){
        const head=type!=='ck'&&(!j||type==='puyuma'&&j===n-1);
        const k=type==='emu3000r'?'emu3000':type,len=head?HLEN[k]:LEN[k];
        const s=u+len*.5,f=frame(t,id,s,len);
        if(f){
          if(head)parked(f,type,j,n);
          else depotCoach(f,type);
        }
        linkArt.shade(t,u,u+len+1,z=>id(z)-1.79,z=>id(z)+1.79,-.117,true);
        u+=len+.42;
        if(j%2===0)yield;
      }
    }
    for(const [s,x,len] of [[501409,-22.04,17.2],[501482.4,11.24,19.8],[501502.2,11.24,19.8]]){
      const f=frame(t,()=>x,s,len);
      if(!f)continue;
      bogies(f);
      if(x<0)motor(f,'red');else depotDiesel(f);
      linkArt.shade(t,s-len*.54,s+len*.54,x-1.92,x+1.92,-.117,true);
      yield;
    }
  }
  // 北埔 04:17.98。黑平車靠近花蓮，短調車機的司機室朝平車。
  function* beipuStock(t){
    for(const s of [504993,505006.4,505018.66]){
      const cab=s>505010,len=cab?11.12:13.4,f=frame(t,5,s,len);
      if(!f)continue;
      bogies(f);
      if(cab)motor(f,'beipu');
      else{
        f.B(0,0,.959,2.734,.145,f.size,base);
        for(const d of [-1,1]){
          f.B(0,d*1.316,.823,.154,.244,f.size,coal);
          for(let i=-4;i<=4;i++)f.B(i*1.41,d*1.39,.838,.058,.211,.131,axle);
        }
      }
      const o=siding(t,5,s).o;
      linkArt.shade(t,s-len*.51,s+len*.51,o-1.79,o+1.79,-.099,true);
    }
    yield;
  }

  const yong=s=>s<575359.4?-11.98+(575359.4-s)*.067:-12.82+(s-575517.7)*.00169;
  const dong=s=>23.62-(s-569126)*.00268;

  // 和仁 20:56～21:28、21:52～22:15。灰色方形敞斗與黑色斜腹斗車，
  // 車端外露的手煞車輪、反光片，石料不高過車端太多。車身小字辨不清。
  function herenHopper(f,s,grey,side,first){
    const {B,P,m,size,x,z,normal,plate}=f;
    const steelGrey=[.224,.219,.213];
    const ink=bl('col',x,z),end=size*.5,body=end-.38,top=grey?2.93:2.68,waist=grey?1.07:1.33;
    const paint=linkArt.scale(grey?[.631,.661,.682]:[.047,.049,.053],.81+.34*rand217(s));
    const lip=linkArt.scale(paint,grey?1.17:2.88);
    const wall=(a,b,c,d,n,color)=>quad(ink,P(...a),P(...b),P(...c),P(...d),UV(0,1,0,1),n,color);
    B(0,0,.758,2.557,.27,size,base);
    // 轉向架與輪面併入現有色塊，不為每節車建立物件或貼圖。
    for(const d of [-1,1]){
      B(m*d,0,.31,1.98,.494,2.55,tyre);
      B(d*(end+.08),0,.619,.374,.22,.28,tyre);
      for(const a of [-.802,.802]){
        const v=d*m+a,o=1.008*side,n=normal(side);
        wall([v-.357,o,.06],[v+.357,o,.06],[v+.382,o,.599],[v-.382,o,.599],n,tyre);
        if(!mob)plate(side,1.024,.288,v-.14,v+.14,.237,axle);
      }
    }
    for(const d of [-1,1]){
      const o=d*1.358,u=d*body,n=normal(d),F=[d*Math.sin(f.yaw),0,d*Math.cos(f.yaw)];
      plate(d,1.358,waist,-body,body,top-waist,paint,grey?'nlFreight':'col');
      wall([-body,o,waist],[body,o,waist],[body,o*.73,.855],[-body,o*.73,.855],n,linkArt.scale(paint,.71));
      wall([u,-1.36,waist],[u,1.36,waist],[u,1.36,top],[u,-1.36,top],F,grey?linkArt.scale(paint,.75):paint);
      wall([u,-1.36,waist],[u,1.36,waist],[u,.98,.94],[u,-.98,.94],F,axle);
      plate(d,1.38,top-.094,-body,body,.105,lip);
      wall([-body,o,top],[body,o,top],[body,o*.91,top],[-body,o*.91,top],[0,1,0],lip);
      if(grey){
        // 淺灰車端三根直肋，側面為大塊鋼板。外側面向料場，略過細部。
        for(const k of [-.7,0,.7]){
          const v=u+d*.036;
          wall([v,k-.049,waist],[v,k+.049,waist],[v,k+.049,top-.097],[v,k-.049,top-.097],F,steelGrey);
        }
        if(d===side)for(const i of [-body+.11,body-.11])plate(d,1.385,waist,i-.061,i+.061,top-waist,lip);
      }else if(d===side){
        plate(d,1.393,waist,-body,body,.082,lip);
        plate(d,1.386,top-.169,-body,body,.046,axle);
        for(const v of [-body+.15,body-.15])plate(d,1.383,waist,v-.08,v+.08,top-waist,axle);
        plate(d,1.392,.987,-end,end,.065,axle);
        for(let k=0;k<11;k++){
          const v=(k-5)*body*.19,r=d*1.389;
          wall([v-.146,r,.99],[v-.068,r,.99],[v+.106,r,waist],[v+.026,r,waist],n,axle);
        }
      }
      if(first)for(const sign of [-1,1]){
        const v=d*(body+.056),r=sign*1.047,h=grey?1:1.862;
        wall([v,r-.135,h],[v,r+.135,h],[v,r+.135,h+.219],[v,r-.135,h+.219],F,red);
      }
    }
    // 敞口內側背光。零星車內的灰色碎石堆保留起伏。
    const load=grey&&rand217(s+34)>.64,h=top-(load?.132:.258);
    wall([-body,-1.325,h],[body,-1.325,h],[body,1.325,h],[-body,1.325,h],[0,1,0],load?metal:tyre);
    if(load){
      const pile=bl('peb',x,z);
      for(let j=0;j<3;j++){
        const a=body*(j*2/3-1),b=a+body*2/3,peak=P((a+b)/2,0,top+.19+rand217(s+j)*.227);
        const corners=[P(a,-1.25,h),P(b,-1.25,h),P(b,1.25,h),P(a,1.25,h)];
        for(let k=0;k<4;k++)quad(pile,corners[k],corners[(k+1)%4],peak,peak,UV(0,1,0,1),[0,1,0],pale);
      }
    }
    // 車端白輪採平面環與輪輻，從駕駛席看得到的部分保留輪廓。
    const u=-end-.036,o=.884*side,y=grey?.723:1.55;
    const pt=(j,r)=>[u,o+r*Math.cos(j*Math.PI/4),y+r*Math.sin(j*Math.PI/4)];
    const n=[-Math.sin(f.yaw),0,-Math.cos(f.yaw)],white=[1,.953,.808];
    if(!grey)B(u+.058,o,.858,.104,.696,.116,axle);
    for(let i=0;i<8;i++)wall(pt(i,.302),pt(i+1,.302),pt(i+1,.229),pt(i,.229),n,white);
    for(const j of [0,2])wall(pt(j-.176,.25),pt(j+.176,.25),pt(j+3.824,.25),pt(j+4.176,.25),n,white);
  }

  // 21:22 雙窗、奶油色車頂與白色人字紋。靜態車只用圖磚色塊，不套帶車號的車頭圖。
  function herenCab(f){
    const {B,edge,P,x,z,size,normal}=f,b=bl('col',x,z),end=size/2;
    const cream=[.887,.729,.487],body=[.828,.119,.029],screen=[.029,.046,.05];
    const wall=(a,c,d,e,n,color)=>quad(b,P(...a),P(...c),P(...d),P(...e),UV(0,1,0,1),n,color);
    const shoulders=[[1.465,2.592],[1.428,3.35],[1.31,3.58],[1.12,3.691],[.756,3.759],[0,3.794]];
    bogies(f);
    B(0,0,.96,2.931,1.591,size,body);
    B(0,0,2.55,2.932,.113,size,cream);
    B(0,0,3.783,1.424,.121,11.76,axle);
    B(0,0,3.898,1.195,.183,4.683,metal);
    B(0,0,.374,1.931,.639,6.409,base);
    for(const d of [-1,1]){
      const u=d*end,n=[d*Math.sin(f.yaw),0,d*Math.cos(f.yaw)];
      B(u,0,.319,2.769,.702,.102,base);
      B(u,0,1.015,2.921,.168,.037,body);
      B(u,0,2.423,2.931,.073,.04,cream);
      B(u,0,3.439,.371,.195,.101,pale);
      B(u,0,.691,.284,.218,.526,tyre);
      B(u,0,1.037,2.81,.139,.128,body);
      for(const g of [-1,1]){
        B(u+d*.077,g*.935,1.129,.15,.102,.044,pale);
        B(u+d*.069,g*.587,2.546,.478,.119,.044,base);
        edge([u+d*.118,.49*g,.661],[u+d*.133,.756*g,.323],.064,metal);
      }
      const taper=(j,g)=>[u,g*shoulders[j][0],shoulders[j][1]];
      for(let j=0;j<shoulders.length-1;j++){
        const [a,h]=shoulders[j],[c,H]=shoulders[j+1];
        wall(taper(j,-1),taper(j,1),taper(j+1,1),taper(j+1,-1),n,cream);
        wall([-end,a*d,h],[end,a*d,h],[end,c*d,H],[-end,c*d,H],normal(d),cream);
      }
      for(const g of [-1,1]){
        const v=u+d*.036;
        edge([v,0,1.606],[v,g*1.293,2.366],.139,pale);
        wall([v,g*.115,2.736],[v,g*1.214,2.736],[v,g*1.15,3.319],[v,g*.115,3.319],n,screen);
        B(d*(end-.638),g*1.45,2.76,.053,.575,1.031,screen);
        B(d*(end-1.68),g*1.474,2.665,.028,.612,.498,screen);
        B(d*(end-1.29),g*1.47,1.109,.038,2.28,.046,brown);
        B(d*(end-2.06),g*1.47,1.109,.038,2.28,.046,brown);
        B(d*(end-1.69),g*1.432,.814,.16,.076,.79,metal);
        B(d*(end-1.69),g*1.412,.562,.193,.069,.79,metal);
        B(d*(end-1.83),g*.512,3.766,.18,.306,1.48,metal);
        B(d*(end-1.67),g*1.474,2.051,.066,.047,.189,metal);
        B(d*(end-1.71),g*1.487,2.536,.047,.069,.689,cream);
        B(d*(end-4.02),g*1.465,1.267,.039,1.172,.03,brown);
      }
    }
  }

  function* herenStock(t){
    // R2、R7 保留進路。21:37 影像左側近車處 R3 與 R4 在圖磚仍匯合，
    // 因此依 21:52～22:01 料倉前看得見的車端，從確已分開的 R4 開始停放。
    // 車距沿各側線實長計，補償左右彎兩側與 S 股之間的弧長差。
    for(const [id,start,n,len,grey] of [
      [13,531521.6,15,13.4,true],[4,532017.3,15,13.35,false],
      [8,532058.7,19,13.48,true],[10,531983,14,13.4,false]
    ]){
      let s=start;
      for(let j=0;j<n;j++){
        const car=frame(t,id,s,len),a=siding(t,id,s);
        if(!car||!a)break;
        herenHopper(car,s,grey,id===4?1:-1,j===0);
        const d=len*.51;
        linkArt.shade(t,s-d,s+d,a.o-1.86,a.o+1.86,-.099,true);
        const q=siding(t,id,s+len);
        if(!q)break;
        s+=len*len/Math.hypot(q.x-a.x,q.z-a.z);
        if(j%4===3)yield;
      }
      yield;
    }
    // 21:22 奶油色雙窗、人字白線。22:14.5 外股為另一輛紅色長機罩車。
    const cab=frame(t,13,531728,16.5),hood=frame(t,11,532336.5,16.8);
    if(cab){
      herenCab(cab);
      linkArt.shade(t,531719.28,531736.72,11.25,14.79,-.099,true);
    }
    if(hood){
      bogies(hood);motor(hood,'red');
      linkArt.shade(t,532327.8,532345.2,30.26,33.87,-.099,true);
    }
    yield;
  }

  // 和平 26:10～26:25。淺灰的料斗側壁有直肋，近本線的黑車較低，側邊有兩條橫梁。
  // 車號無法可靠辨識，留下小塊淺色漆面。
  function hepingHopper(f,s,type){
    const {B,size,edge}=f,gray=type==='gravel',low=type==='redFlat',boxcar=type==='redBox';
    const color=linkArt.scale(gray?[.333,.349,.395]:boxcar?[.275,.05,.046]:low?[.184,.063,.05]:
      [.026,.024,.037],.81+.31*rand217(s)),rim=linkArt.scale(color,1.54);
    const h=gray?1.53:boxcar?2.18:low?.47:1.36,end=size*.5-.105;
    B(0,0,.94,2.58,.129,size,base);
    for(const d of [-1,1]){
      const o=d*1.316;
      B(d*end,0,1.01,2.62,h,.16,color);
      B(0,o,1.01,.116,h,size-.13,color);
      B(0,o,h+1.01,.179,.079,size,gray?pale:rim);
      if(!low)B(0,o,1.17,.16,.076,size,gray?axle:rim);
      if(boxcar||!gray&&!low)B(0,o,1+h*.58,.188,.086,size,rim);
      if(gray||boxcar){
        for(let j=-2;j<=2;j++)B(j*end*.474,o+d*.063,1.01,.113,h,.096,gray?metal:rim);
      }else if(!low){
        for(const v of [-.8,-.23,.22,.78]){
          B(v*end,o+d*.067,1.88,.018,.119,.233,metal);
          if(!mob)B(v*end,o+d*.068,2.039,.019,.057,.418,metal);
        }
      }
      if(!mob){
        for(const v of [-end,end])B(v,o+d*.04,.92,.14,h+.14,.113,rim);
        if(!low)edge([d*end,0,.96],[d*(end+.2),0,1.773],.106,base);
      }
    }
    if(gray)B(0,0,2.41,2.48,.161,size-.332,[.63,.609,.564],'nlFreight',4);
    if(boxcar)B(0,0,3.085,2.729,.162,size,brown);
  }
  // 漢本 28:27.18 山側白扶手、28:32.18 車庫前駕駛室朝相反方向的兩輛短車。
  function hanbenMotor(f,type){
    const {B,size,edge}=f,half=size/2,back=type==='rear',stripe=type==='handrail';
    const d=back?1:-1,cab=d*(half-2.27),a=-d*(half-.91),b=cab-1.11*d;
    const orange=stripe?[.652,.207,.061]:[.778,.238,.086],black=[.045,.037,.032],glass=[.046,.081,.083];
    B(0,0,.84,2.64,.249,size,tyre);
    B(cab,0,1.075,2.62,2.247,2.24,orange);
    B(cab,0,3.322,2.89,.139,2.597,black);
    B(cab,0,3.453,2.76,.095,2.46,stripe?pale:brown);
    const hood=(a+b)*.5,L=Math.abs(b-a);
    B(hood,0,1.061,1.76,1.172,L,orange);
    B(hood,0,2.231,1.796,.109,L,stripe?black:axle);
    B(a,0,1.232,1.34,.844,.067,black);
    for(let j=0;j<6;j++)B(a-d*.041,0,1.28+j*.135,1.32,.049,.043,orange);
    for(const e of [-1,1]){
      B(cab+1.127*e,0,2.414,2.239,.695,.067,glass);
      B(cab+1.172*e,0,2.38,.104,.757,.046,orange);
      B(cab,1.313*e,2.41,.056,.764,1.782,glass);
      B(cab,1.361*e,2.41,.055,.776,.092,orange);
      for(let j=0;j<3;j++){
        const v=a+(b-a)*(j+.5)/3;
        B(v,e*.896,1.172,.057,.918,L*.29,!back&&!stripe&&j!==1?black:[.481,.122,.029]);
        if(j===1||stripe)for(let k=0;k<6;k++)B(v,e*.931,1.23+k*.138,.032,.05,L*.273,orange);
      }
      B(hood,1.208*e,1.965,.052,.063,L+.64,pale);
      for(let j=0;j<5;j++)B(a+(b-a)*j/4,1.208*e,1.05,.049,.945,.047,pale);
      B(e*half,0,.36,2.539,.691,.118,black);
      for(const u of [-1,1]){
        B(e*(half-.416),1.23*u,.699,.25,.09,.63,metal);
        for(let j=0;j<3;j++)
          edge([e*(half+.073),u*(.326+j*.337),.425],[e*(half+.073),u*(.674+j*.337),.962],.136,
            stripe?pale:orange);
      }
      if(stripe||e!==d){
        B(e*(half-.14),0,1.968,2.49,.063,.059,pale);
        for(const u of [-1,1])B(e*(half-.14),1.203*u,1.056,.058,.951,.062,pale);
      }
      if(stripe)edge([d*(half-.049),0,1.174],[d*(half-.049),e*.76,1.99],.079,pale);
      if(!mob){
        // 近端機罩門、端面把手和駕駛室側踏階。
        B(cab+1.149*d,e*.885,1.284,.066,.618,.059,brown);
        B(cab+1.139*d,e*.441,1.966,.846,.062,.061,brown);
        B(cab,e*1.311,1.185,.049,.93,.071,brown);
        B(cab,e*1.356,.723,.198,.092,1.07,metal);
        B(cab+.51*d,e*1.32,2.044,.059,.038,.131,pale);
      }
    }
  }
  // 和平及漢本外側短股，依 OSM 1228832681、1228832674 在既有外股的交點以後接續。
  // 只作停放車下方的外觀，不改 t.R、不加入進路、道岔或行車控制。
  const hepingSpur=s=>s<540522.42?17.34+(540522.42-s)*.01793:17.34-(s-540522.42)*.1421;
  const hanbenSpur=s=>s<544451.86?-17.71+(544451.86-s)*.14996:-17.71-(s-544451.86)*.00576;
  function hepingSpurs(t){
    if(t.s[0]===540000)stub(t,540416.7,540541.35,hepingSpur);
    if(t.s[0]===542400)stub(t,544415.1,544479.64,hanbenSpur);
  }

  // 和平 R6 交界在 S540005.29，R2 在 S540003.28，兩側都要保留完整轉向架的取樣範圍。
  // [圖磚側線序號、第一節中心 S、輛數、中心距、車種]。每組都在同一張實體圖磚內。
  const yards={
    208:[
      [3,500417.5,28,12.54,'cement'],[3,500770.8,1,17,'ge'],
      [3,500792.7,4,19.87,'emu900'],[3,500879.4,12,13.48,'gondola'],[30,500831.4,8,X5.length+X5.gap,'emu500']
    ],
    // 36:41.3 黃車後端留在分岔前。黑敞車與灰蓋車依可見區間估列長，確切輛數未確認。
    210:[],
    215:[[3,516613.85,1,10.8,'flatBed'],[3,516624.75,1,11,'railCrane'],[3,516972,1,11.7,'greyLoad']],
    217:[[1,522025.4,1,12.86,'railCrane'],[3,521895.6,14,12.61,'gondola']],
    224:[
      [6,539694.31,24,13.16,'gravel'],[2,539811.04,15,13.16,'blackHopper']
    ],
    225:[
      [6,540010.15,9,13.16,'gravel'],[2,540008.44,4,13.16,'blackHopper'],
      [2,540061.08,10,13.16,'gravel'],[hepingSpur,540513.7,1,12.26,'redFlat'],[hepingSpur,540525.96,1,12.26,'redBox']
    ],
    226:[
      [4,544296.4,1,11.87,'handrail'],[hanbenSpur,544456.76,1,9.41,'front'],[hanbenSpur,544470.6,1,9.89,'rear']
    ],
    233:[[1,560837.1,1,11.56,'crane'],[2,561136.43,5,12.71,'nanao']],
    // 236.R2、237.R4 的共同端點投影為 S568802.94，接縫對齊車鉤，兩組轉向架各留在本磚。
    236:[[2,568729.79,6,13.3,'sheet']],
    237:[[4,568809.59,11,13.3,'sheet'],[4,568957.64,1,16.8,'red'],[dong,569136.1,1,17.9,'ballastMachine']],
    239:[[3,574858.8,23,13.36,'cementOpen'],[yong,575322.4,1,15.55,'red'],[yong,575697.2,1,10.95,'rust']],
    241:[
      [1,579553,1,13.8,'works'],[1,579655,2,13.8,'works'],[1,579770,1,17.6,'service'],
      [2,579874,7,12.48,'cement'],[1,580004.7,2,13.1,'gondola'],[1,580030.9,6,13.17,'low'],
      [6,579820,8,X5.length+X5.gap,'emu500']
    ]
  };
  function* build(t){
    if(brOn)return;
    if(t.s[0]===530400){
      linkArt.init();yield*herenStock(t);return;
    }
    if(!yards[t.s[0]/2400])return;
    linkArt.init();
    if(t.s[0]===499200)yield*depotStock(t);
    if(t.s[0]===504000)yield*beipuStock(t);
    hepingSpurs(t);
    if(t.s[0]===573600){
      stub(t,575305.2,575359.4,yong);stub(t,575517.7,575703.5,yong);
    }
    if(t.s[0]===568800)stub(t,569126,569162.6,dong);
    if(t.s[0]===578400)shenghuSpur(t);
    let previous=null;
    for(const [id,s0,n,len,type] of yards[t.s[0]/2400]){
      for(let j=0;j<n;j++){
        const couple=type==='nanao'||type==='sheet'||type==='red'&&id===4&&s0===568957.64;
        const s=couple&&previous?.id===id?chord(t,id,previous.s,(previous.len+len)*.5):s0+j*len;
        const f=frame(t,id,s,len);
        previous=couple?{id,s,len}:null;
        if(!f)continue;
        if(['ge','emd','emu500','emu900','puyuma'].includes(type))parked(f,type,j,n);
        else{
          bogies(f,type==='works'||type==='flatBed'||type==='greyLoad');
          if(type==='cement'){
            const number=s0===500417.5?j===13?'2401':j===17?'2506':null:null;
            cement(f,s,number);
          }else if(['gravel','blackHopper','redBox','redFlat'].includes(type))hepingHopper(f,s,type);
          else if(['handrail','front','rear'].includes(type))hanbenMotor(f,type);
          else if(type==='railCrane')railCrane(f,s>521000);
          else if(type==='flatBed'||type==='greyLoad')handlerFlat(f,type==='greyLoad');
          else if(type==='service')service(f);
          else if(['red','rust','crane','short','ballastMachine'].includes(type))motor(f,type);
          else if(type==='nanao')nanaoWagon(f,s);
          else if(type==='sheet')dongaoWagon(f,s);
          else if(['gondola','low','works','cementOpen'].includes(type))wagon(f,s,type);
          else throw Error('未定義的場內車種 '+type);
          // 崇德 12:27 右側黑敞車近側可見白色手輪。只加在近端，保留開口。
          if(type==='gondola'&&s>=521890&&s<=522080&&!mob){
            const {edge}=f,w=k=>[4.63+.239*Math.cos(k*Math.PI/5),-1.469,2.008+.24*Math.sin(k*Math.PI/5)];
            for(let k=0;k<10;k++)edge(w(k),w(k+1),.038,pale);
            for(const k of [0,3,6])edge(w(k),[4.63,-1.468,2.008],.025,pale);
          }
        }
        const o=siding(t,id,s).o;
        linkArt.shade(t,s-len*.509,s+len*.509,o-1.87,o+1.87,-.099,true);
        if(j%3===2)yield;
      }
      yield;
    }
  }
  return {build,siding};
})();
