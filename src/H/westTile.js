// 西部的地面和軌面會起伏。所有構件共用圖磚原點，y 以本段的局部軌頂為基準。
const westScene=(()=>{
  const tintS=[.76,.75,.71],grey=[.53,.54,.53],dark=[.18,.19,.19],white=[.94,.94,.89];
  const up=[0,1,0],down=[0,-1,0];
  function shorts(data){
    const raw=atob(data),view=new DataView(new ArrayBuffer(raw.length));
    for(let i=0;i<raw.length;i++)view.setUint8(i,raw.charCodeAt(i));
    return i=>view.getInt16(i*2,true);
  }
  function run(a,b,step,fn){
    if(b<=a)return;
    const count=Math.max(1,Math.ceil((b-a)/step));
    for(let i=0;i<=count;i++)fn(a+(b-a)*i/count,i,count);
  }
  function datum(t,s){
    const q=gat('S',s),n=nOff(s),x=q.gx-t.o[0],z=q.gz-t.o[1],yaw=YAW(q);
    const pt=(o,h=0,u=0)=>[x+q.nx*o+q.dx*u,q.h+h,z+q.nz*o+q.dz*u];
    function block(mat,o,y,w,h,d,col,u=0,scale=0){
      const [px,py,pz]=pt(o,y,u);box(mat,px,py,pz,w,h,d,yaw,col,scale);
    }
    function rod(o,y,h,r,col,m='steel',count=8){
      const [px,py,pz]=pt(o,y);cylz(m,px,pz,py,py+h,r,r,col,count);
    }
    return {pt,block,rod,q,n,yaw,s,x,z,right:[q.nx,0,q.nz],left:[-q.nx,0,-q.nz]};
  }
  function strip(t,a,b,step,fn){
    let prev=null;
    run(Math.max(t.lo,a),Math.min(t.s[1],b),step,s=>{
      const cur=datum(t,s);
      if(prev){
        const dist=s-prev.s;
        const band=(mat,v,w,h,h1=h,col=W1,normal=up,u=3,z=3)=>{
          const e=(d,x)=>typeof x==='function'?x(d):x;
          const P=(d,o,y)=>d.pt(e(d,o),e(d,y)),lo=e(cur,v),hi=e(cur,w);
          const width=Math.hypot(hi-lo,e(cur,h1)-e(cur,h));
          quad(bl(mat,cur.x,cur.z),P(prev,v,h),P(prev,w,h1),P(cur,w,h1),P(cur,v,h),
               UV(0,width/u,(prev.s-a)/z,(s-a)/z),normal,col);
        };
        fn(prev,cur,band);
      }
      prev=cur;
    });
  }
  function* land(t){
    const [step,offsets,data,tiles]=t.land,h=shorts(data),kind=atob(tiles);
    const mt=['ground','water','rice','grass','ground','ground','earth','earth','sea'];
    const colors=[[.91,.96,.83],W1,[.82,.94,.65],[.57,.72,.49],[.68,.66,.6],[.83,.81,.77],[.95,.83,.72],[.87,.86,.79],[.095,.29,.365]];
    let prev;
    for(let j=0;j<kind.length/offsets.length;j++){
      const s=Math.min(t.s[1],t.lo+j*step),q=datum(t,s);
      const row=offsets.map((o,i)=>{
        const k=j*offsets.length+i;
        return [q.x+q.q.nx*(q.n/2+o),h(k)/10,q.z+q.q.nz*(q.n/2+o)];
      });
      if(j)for(let i=1;i<offsets.length;i++){
        const w=offsets[i]-offsets[i-1],p=row[i],k=kind.charCodeAt(j*offsets.length+i);
        const far=Math.abs(offsets[i])>180,scale=far?25:7;
        const c=k===2?colors[k].map(v=>v*(1+.08*Math.sin(i*115+Math.floor(s/60)*67))):colors[k];
        quad(bl(mt[k],p[0],p[2]),prev[i-1],prev[i],row[i],row[i-1],
             UV(0,w/scale,0,step/scale),up,c);
      }
      prev=row;
      if(j%18===0)yield;
    }
  }
  function* horizon(t){
    const read=shorts(t.farLand),n=atob(t.farLand).length/2;
    for(let i=0;i<n;i+=7){
      const x=read(i),z=read(i+1),sea=read(i+6),a=read(i+2),b=read(i+3),c=read(i+4),d=read(i+5);
      const v=.68+.18*Math.sin((t.o[0]+x)*.0041+(t.o[1]+z)*.00081);
      quad(bl(sea?'sea':'grass',x,z),[x,a,z],[x+150,b,z],[x+150,c,z+150],[x,d,z+150],
        UV(0,4,0,4),up,sea?[.08,.25,.32]:[v*.66,v*.83,v*.64]);
      if(i%1120===0)yield;
    }
  }
  const pairs=v=>Array.from({length:v.length/2},(_,i)=>v.slice(i*2,i*2+2));
  function* roads(t){
    let count=0;
    for(const [type,w,v,h] of t.roads){
      const p=pairs(v),half=w/2;
      ribbon(type===2?'water':w<5?'asph':w>10?'road2':'road1',p,h,0,-half,half,[1,14]);
      if(type===1){
        ribbon('conc',p,h,-1.1,-half,half,[w/4,5],grey,down);
        for(const sign of [-1,1]){
          const d=sign*half;
          ribbon('conc',p,h,-1.1,d,d,[.54,5],tintS,n=>[sign*n[0],0,sign*n[1]],.88);
          ribbon('conc',p,h,.88,d,d-sign*.28,[.1,5],tintS);
          ribbon('conc',p,h,.88,d-sign*.28,d-sign*.28,[.3,5],grey,n=>[-sign*n[0],0,-sign*n[1]],0);
        }
        let distance=18;
        for(let j=1;j<p.length;j++){
          const [x,z]=p[j],dx=x-p[j-1][0],dz=z-p[j-1][1];
          distance+=Math.hypot(dx,dz);
          if(distance<26||t.TD(x,z)<15)continue;
          const s=ptN(t,x,z);
          if(t.localSt.some(st=>Math.abs(st.s-s)<240))continue;
          distance=0;
          const a=Math.atan2(-dz,dx);
          box('conc',x,h[j]-17,z,1.6,15.9,Math.min(w*.42,4),a,tintS,3);
          box('conc',x,h[j]-2.3,z,2,1.23,w*.85,a,grey,3);
        }
      }
      if(++count%26===0)yield;
    }
  }
  function* transit(t){
    let parked=false;
    for(const [fast,v,h] of t.metro){
      const p=pairs(v),w=fast?2.68:2.45,normal=norms(p);
      ribbon('conc',p,h,-.21,-w,w,[1.4,3.2],tintS);
      ribbon('conc',p,h,-2.12,-w,w,[1.2,4.2],grey,down);
      for(const sign of [-1,1]){
        const x=sign*w;
        ribbon('conc',p,h,-2.12,x,x,[.97,4.2],tintS,q=>[sign*q[0],0,sign*q[1]],.47);
        ribbon('steel',p,h,.46,x,x-sign*.24,[.1,3.3],grey);
      }
      track(p,h,1,3);
      let spacing=15;
      for(let i=1;i<p.length;i++){
        const [x,z]=p[i],n=normal[i],yaw=Math.atan2(-n[1],n[0]);
        spacing+=Math.hypot(x-p[i-1][0],z-p[i-1][1]);
        if(spacing<31||t.TD(x,z)<13)continue;
        spacing=0;
        const s=ptN(t,x,z);
        if(t.localSt.some(st=>Math.abs(s-st.s)<240&&t.TD(x,z)<32))continue;
        box('conc',x,h[i]-28,z,1.83,25.94,2.26,yaw,tintS,4);
        box('conc',x,h[i]-3.22,z,w*1.86,1.22,2.43,yaw,tintS,4);
      }
      // 僅在新烏日交叉上方的高鐵臺中站區沿用現有 N700ST 展示模型。
      if(fast&&!parked&&t.s[0]<=867620&&t.s[1]>867620&&plen(p)>N7L+55){
        const length=plen(p),mid=length/2;
        for(const car of n7Train(p,mid-N7L/2,h[0]))add(car);
        parked=true;
      }
      yield;
    }
  }
  function branchTracks(t){
    for(const st of t.localSt){
      for(const [side,[l,b,c,r],w,face] of st.aux){
        const p=[],h=[],dir=side==='L'?-1:1;
        const blend=(v,lo,hi)=>{
          if(lo===hi)return 1;
          const x=Math.min(1,Math.max(0,(v-lo)/(hi-lo)));return x*x*(3-2*x);
        };
        run(Math.max(t.lo,l),Math.min(t.s[1],r),3,s=>{
          const d=datum(t,s),off=w*blend(s,l,b)*blend(s,r,c);
          const [x,y,z]=d.pt((dir>0?d.n:0)+dir*off);
          p.push([x,z]);h.push(y);
        });
        if(p.length>1)t.R.push({p,h});
      }
    }
  }
  function bed(p,h,idx,show=true){
    if(p.length<2)return;
    if(show)ribbon('ballast',p,h,-.21-idx*.003,-2.04,2.04,[1.25,3.2],[1.04,.96,.89]);
    for(const side of [-1,1])
      ribbon('ballast',p,h,-.211-idx*.003,side*2.03,side*2.75,[.25,3.2],[.84,.8,.72],up,-.82);
    track(p,h,0,idx);
  }
  function* line(t){
    const S=t.S1,N=t.N1;
    for(const st of t.localSt){
      // 站場道碴連到鄰股、月台和轉轍器外緣，避免在同一站內留一條草地。
      const ext=st.extraPF||st.n==='竹南'?26:st.aux.length?16:10;
      strip(t,st.S[0]-172,st.S[1]+176,5,(a,b,band)=>{
        band('ballast',-ext,p=>p.n+ext,-.31,-.31,[.79,.71,.62],[0,1,0],4,3.8);
      });
    }
    const slab=t.west==='K'&&LI.mt.find(([a,b,,n])=>n==='新竹仔嶺隧道'&&a<t.s[1]&&b>t.lo);
    if(slab){
      // 新竹仔嶺隧道為無道碴。分段保留原有兩股軌條，不能讓軌枕貼面透出版面。
      for(const k of ['S','N']){
        const n=k==='N',conv=s=>n?s2n(s):s;
        const lo=n?t.n[0]:t.lo,hi=n?t.n[1]:t.s[1];
        const a=Math.max(lo,conv(slab[0])),b=Math.min(hi,conv(slab[1]));
        for(const [start,end]of [[lo,a],[b,hi]])if(end>start+.01){
          const q=slice(k,start,end,t.o);bed(q.p,q.h,n?2:1);
        }
        const p=slice(k,a,b,t.o);
        ribbon('conc',p.p,p.h,-.185,-1.6,1.6,[.91,3.4],grey);
        for(const dir of [-1,1]){
          const x=dir*.5685;
          ribbon('conc',p.p,p.h,-.143,x-.26,x+.26,[.18,2.3],tintS);
          ribbon('rail',p.p,p.h,0,x-.034,x+.034,[1,1]);
          for(const side of [-1,1])ribbon('steel',p.p,p.h,0,x+side*.034,x+side*.034,
            [1,1],dark,v=>[side*v[0],0,side*v[1]],-.145);
        }
        yield;
      }
    }else{
    bed(S.p,S.h,1);yield;
    // 單線只畫一次。兩股從同一尖端逐漸分開，不另鋪重疊的道床。
    let current=t.n[0];
    for(const [a,b] of LI.westRoute.single){
      if(a>=t.s[1]||b<t.lo)continue;
      const end=s2n(a);
      if(end>current+.3){
        const q=slice('N',current,end,t.o);bed(q.p,q.h,2);
      }
      current=s2n(b);
    }
    if(current<t.n[1]-.3){
      const q=current===t.n[0]?N:slice('N',current,t.n[1],t.o);bed(q.p,q.h,2);
    }
    }
    yield;
    for(const r of t.R)bed(r.q||r.p,r.qh||r.h,3);
    let count=0;
    for(const {p,h} of t.visibleRails){
      bed(p,h,4);
      if(++count%6===0)yield;
    }
    yield*swDraw(t);
  }
  function deckEdge(t,dir,d){
    let w=3.55;
    const ease=x=>Math.max(0,Math.min(1,x));
    for(const st of t.localSt){
      const face=st.extraPF&&st.extraPF[3]===(dir<0?'L':'R')?23:st.width[dir<0?0:1];
      w=Math.max(w,3.55+face*ease((st.S[0]-d.s<0?st.S[1]-d.s:d.s-st.S[0])/100+1.3));
      for(const [side,[l,b,c,r],v] of st.aux){
        if((dir<0)!==(side==='L'))continue;
        w=Math.max(w,3.55+v*ease((d.s-l+45)/Math.max(1,b-l))*ease((r-d.s+45)/Math.max(1,r-c)));
      }
    }
    return dir<0?-w:d.n+w;
  }
  function* bridges(t){
    for(const [lo,hi]of LI.br){
      if(lo>=t.s[1]||hi<=t.lo)continue;
      const side=dir=>d=>deckEdge(t,dir,d);
      const l=side(-1),r=side(1);
      strip(t,lo,hi,6,(a,b,band)=>{
        band('conc',l,r,-.32,-.32,[.81,.8,.79]);
        band('conc',l,r,-1.88,-1.88,grey,down);
        for(const [edge,sign]of [[l,-1],[r,1]]){
          const x=d=>edge(d)-sign*.25;
          band('conc',edge,edge,-1.9,.76,tintS,sign<0?b.left:b.right);
          band('conc',x,x,-.33,.76,white,sign<0?b.right:b.left);
          band('conc',edge,x,.78,.78,white);
          band('col',edge,edge,-.12,.12,[.43,.52,.56],sign<0?b.left:b.right);
        }
      });
      const n=Math.max(1,Math.round((hi-lo)/30));
      for(let i=1;i<n;i++){
        const s=lo+(hi-lo)*i/n;
        if(s<t.lo||s>=t.s[1])continue;
        const d=datum(t,s);
        d.block('conc',d.n/2,-30,3.8,27.5,2.35,tintS,0,4);
        d.block('conc',d.n/2,-3.28,d.n+4.6,1.5,2.6,grey,0,3);
      }
      yield;
    }
  }
  function* tunnels(t){
    for(const [lo,hi,,name] of LI.mt){
      if(lo>=t.s[1]||hi<=t.lo)continue;
      const terminal=name==='基隆站地下段',boxTunnel=terminal||hi-lo<100,a=terminal?t.lo:lo;
      const width=d=>terminal?17:3.42+d.n/2+Math.max(0,...t.localSt.flatMap(st=>st.aux.map(([side,[l,b,e,r],w])=>{
        if(d.s<l||d.s>r)return 0;
        return w*Math.min(1,(d.s-l)/Math.max(1,b-l),(r-d.s)/Math.max(1,r-e));
      })));
      const profile=d=>{
        const w=width(d),c=d.n/2,edge=terminal?6.28:boxTunnel?6.95:4.35;
        const row=[[c-w,-.55],[c-w,edge]];
        if(!boxTunnel)for(let i=1;i<12;i++){
          const u=i*Math.PI/12;row.push([c-w*Math.cos(u),edge+3.9*Math.sin(u)]);
        }
        row.push([c+w,edge],[c+w,-.55]);
        return row;
      };
      strip(t,a,hi,6,(prev,d,band)=>{
        const v=profile(prev),w=profile(d);
        const e=Math.min(d.s-lo,hi-d.s),shade=terminal?.43:.22+.42*Math.max(0,1-e/40);
        for(let i=1;i<v.length;i++){
          const [x,y]=w[i-1],[z,h]=w[i],len=Math.hypot(z-x,h-y);
          const side=(d.n-x-z)/2;
          quad(bl('conc',d.x,d.z),prev.pt(...v[i-1]),prev.pt(...v[i]),d.pt(z,h),d.pt(x,y),
            UV(0,len/3,(prev.s-lo)/3,(d.s-lo)/3),[side*d.q.nx,3-(y+h)*.5,side*d.q.nz],[shade*.94,shade*.98,shade]);
        }
        band('conc',q=>q.n/2-width(q),q=>q.n/2+width(q),-.24,-.24,dark);
        if(terminal){
          for(const sign of [-1,1]){
            const x=q=>q.n/2+sign*.16;
            band('conc',x,x,-.39,6.3,[.55,.55,.56],sign<0?d.left:d.right);
          }
        }else for(const sign of [-1,1]){
          const x=q=>q.n/2+sign*(width(q)-.09);
          band('col',x,x,1.31,1.45,dark,sign<0?d.right:d.left);
          band('conc',x,q=>x(q)-sign*.68,.33,.33,grey);
          band('conc',q=>x(q)-sign*.68,q=>x(q)-sign*.68,-.3,.33,grey,sign<0?d.right:d.left);
        }
      });
      for(let s=lo+6;s<hi;s+=terminal?6:32){
        if(s<t.lo||s>=t.s[1])continue;
        const d=datum(t,s);
        for(const sign of [-1,1]){
          const x=d.n/2+sign*(terminal?1.22:width(d)-.26);
          d.block('lamp',x,terminal?6.03:2.46,.18,.11,terminal?3.4:1.42,[.97,.95,.86]);
          if(!terminal)d.block('steel',x,2.56,.36,.13,1.48,dark);
        }
      }
      for(const [s,sign] of [[lo,-1],[hi,1]]){
        if(s<t.lo||s>=t.s[1]||terminal&&sign<0)continue;
        const d=datum(t,s),w=width(d),row=profile(d),normal=[d.q.dx*sign,0,d.q.dz*sign];
        for(let i=1;i<row.length;i++){
          const [x,h]=row[i-1],[y,g]=row[i],vertical=x===y;
          const out=(u,z)=>d.pt((u-d.n/2)*1.14+d.n/2,z+(z>3?.9:0),sign*.32);
          quad(bl('conc',d.x,d.z),d.pt(x,h),d.pt(y,g),out(y,g),out(x,h),UV(0,1,0,.6),normal,[.71,.7,.66]);
          if(!vertical)quad(bl('conc',d.x,d.z),out(x,h),out(y,g),out(y,10.1),out(x,10.1),UV(0,1,0,1),normal,grey);
        }
        for(const v of [-1,1]){
          const p=d.n/2+v*(w+1.4);
          d.block('conc',p,-1,2.82,11.56,2.14,tintS,-sign,5);
          d.block('conc',p+v*1.3,-1.1,.68,5.42,14,tintS,sign*6,4);
          if(!terminal){
            d.block('earth',p+v*9,-1.4,18.4,12.2,9,[.65,.6,.55],-sign*5,5);
            for(let i=0;i<13;i++){
              const [x,y,z]=d.pt(p+v*(.7+rnd()*16),7.1+rnd()*2,-sign*(3+rnd()*6));
              veg(x,y,z,i%3,.76+rnd()*.45);
            }
          }
        }
        d.block('conc',d.n/2,10.35,w*2+6,.7,3,white,-sign,4);
        d.block(terminal?'conc':'grass',d.n/2,10.9,w*2+17,.36,11,tintS,-sign*5,4);
      }
      yield;
    }
  }
  function wh(t,s){
    let h=4.75;
    for(const x of t.localSt)h=Math.max(h,5-.25*Math.max(0,Math.abs(s-x.s)-155)/120);
    for(const [x]of LI.westRoute.xr)h=Math.max(h,5.4-.65*Math.abs(s-x)/130);
    return h;
  }
  function* wires(t){
    const greyM=[.42,.44,.45],wire=[.088,.075,.059],ins=[.25,.18,.14];
    let n=0;
    // 吊弦與接觸線採同一處斷面。單線只拉一組，隧道和跨站體下不立地面桿。
    strip(t,t.lo,t.s[1],6,(a,b,band)=>{
      const h=d=>wh(t,d.s),s=b.s;
      for(const second of [false,true]){
        if(second&&Math.max(a.n,b.n)<.35)continue;
        const off=d=>second?d.n:0;
        const lift=d=>westBore(d.s)?.27:.59+.17*Math.cos(2*Math.PI*d.s/40);
        bar('steel',a.pt(off(a),h(a)),b.pt(off(b),h(b)),.022,wire);
        bar('steel',a.pt(off(a),h(a)+lift(a)),b.pt(off(b),h(b)+lift(b)),.017,wire);
        if(!westBore(s))bar('steel',b.pt(off(b),h(b)),b.pt(off(b),h(b)+lift(b)),.012,greyM);
      }
    });
    for(let u=Math.ceil(t.lo/40)*40;u<t.s[1];u+=40){
      let s=u;
      for(const [x]of LI.westRoute.xr)if(Math.abs(x-s)<14)s=x+(x<s?15:-15);
      if(s<t.lo||s>=t.s[1]||westBore(s))continue;
      const d=datum(t,s),h=wh(t,s),{pt:P,n:gap,block:B}=d;
      const st=t.localSt.find(v=>Math.abs(s-v.s)<Math.max(190,(v.S[1]-v.S[0])/2+18));
      if(st&&westRoof(st,s))continue;
      const bridge=LI.br.some(([a,b])=>s>a&&s<b);
      const near=t.localSt.some(st=>st.aux.some(([,r])=>s>r[0]-12&&s<r[3]+12));
      const cantilever=(x,dir,pole)=>{
        const target=x+dir*.45,base=x+dir*.91;
        bar('steel',P(pole,h+1.3),P(target,h+.22),.055,greyM);
        bar('steel',P(pole,h+.22),P(target,h+.22),.052,greyM);
        bar('steel',P(base,h+.21),P(x,h),.034,greyM);
        bar('steel',P(base,h+.21),P(x,h+.76),.046,greyM);
        const origin=pole-dir*.19;
        for(let j=0;j<6;j++){
          const o=origin-j*dir*.069;
          B('col',o,h+.157,.033,.132,.132,ins);
          B('col',o,h+1.235-(o-pole)*1.08/(target-pole),.033,.14,.14,ins);
        }
      };
      const supports=[];
      for(const sign of [-1,1]){
        if(sign===1&&gap<.2&&!near&&!st)continue;
        let off=sign<0?-3.12:gap+3.12;
        if(st){
          const parts=platforms(st);
          for(const p of parts)if(s>p.l-4&&s<p.r+4)
            off=sign<0?Math.min(off,p.a(d)-2.7):Math.max(off,p.b(d)+2.7);
        }
        off=sideClear.outer(t,s,off,2.7);
        // 511 次 1:46～2:20 與 1137 次 2:03:44～2:04:04，鶯歌、新豐站外的股間單桿。
        // 兩側都要能容納桿身和混凝土座。股距太小才改由軌外門架跨越。
        const between=sign<0&&t.west==='W'&&
          (s>716150&&s<717600||s>=761560&&s<=761840);
        const free=v=>{const [x,,z]=P(v);return t.TD(x,z)>(between?2.05:2.58)};
        if(between&&!free(off)){
          for(let v=-3;v<-2.05;v+=.08)if(free(v)){off=v;break}
        }
        while(!free(off)&&Math.abs(off)<45)off+=sign*.6;
        if(!free(off))continue;
        supports.push([sign,off]);
      }
      const gantry=supports.length===2&&(near||st||supports[0][1]<-4.6||supports[1][1]>gap+4.6);
      for(const [sign,o]of supports){
        const base=bridge?-.35:-.85;
        if(bridge||gantry)B('steel',o,base,.245,7.96-base,.26,[.45,.49,.51]);
        else d.rod(o,base,8.42,.17,[.58,.59,.56],'conc',8);
        // 桿座須接到地面，尤其是道床斜面與鄰股之間。
        B('conc',o,bridge?base:-1.6,.57,bridge?.71:1.49,.57,grey);
        if(!gantry)cantilever(sign<0?0:gap,sign,o);
      }
      if(gantry){
        const l=supports[0][1],r=supports[1][1];
        for(const h of [7.21,7.96])B('steel',(l+r)/2,h,r-l+.32,.104,.21,greyM);
        const count=Math.ceil((r-l)/.85);
        for(let i=0;i<count;i++)bar('steel',P(l+i*(r-l)/count,i%2?7.96:7.25),P(l+(i+1)*(r-l)/count,i%2?7.25:7.96),.049,greyM);
        for(const sign of [-1,1]){
          if(sign>0&&gap<.35)continue;
          const x=sign<0?0:gap,v=x+sign*1.3;
          B('steel',v,h+.27,.075,7.21-h-.27,.08,greyM);
          cantilever(x,sign,v);
        }
      }
      if(++n%6===0)yield;
    }
  }
  // 天橋與跨站體取影像的相對位置，軌面以上高度和長度為模型推定。
  const shortRoof=new Set('三姓橋 香山 崎頂 新富 南勢 造橋 談文 龍港 日南'.split(' '));
  const spanAt=st=>st.s+({三義:76,內壢:-18,鳳鳴:35,北湖:44,談文:-8,大山:-15,龍港:-46,白沙屯:10,新埔:77,苑裡:47,清水:23,龍井:48,成功:westKey==='L'?-104:74}[st.n]||0);
  const spanWidth=st=>st.n==='豐原'?0:st.type==='hall'?({山佳:27,鳳鳴:12,桃園:51,新烏日:70,竹南:48,豐原:96,平鎮:14}[st.n]||35):st.type==='foot'?5:0;
  const arcade=st=>st.type==='arch'||st.n==='臺中'||st.n==='豐原';
  const openBridge=st=>st.type==='foot'&&(westKey==='C'&&st.s>790000&&st.n!=='彰化'||st.n==='成功');
  function westRoof(st,s){
    if(arcade(st)||st.n==='後龍')return s>st.S[0]+6&&s<st.S[1]-6;
    return Math.abs(s-spanAt(st))<spanWidth(st)/2+1;
  }
  function platforms(st){
    const [l,r]=st.S,[u,v]=st.N.map(n2s),island=st.side[0]==='I';
    const out=island?[{l,r,a:d=>1.76,b:d=>d.n-1.76,both:true}]:
      [{l,r,a:d=>-1.76-st.width[0],b:d=>-1.76,both:st.pass.includes('L')},
       {l:u,r:v,a:d=>d.n+1.76,b:d=>d.n+1.76+st.width[1],both:st.pass.includes('R')}];
    for(const [side,,w,face] of st.aux){
      if(!island||!face||st.extraPF&&st.extraPF[3]===side)continue;
      const left=side==='L';
      out.push({l:l+3,r:r-3,a:left?d=>-w-6:d=>d.n+w+1.76,b:left?d=>-w-1.76:d=>d.n+w+6});
    }
    if(st.extraPF){
      const [,l,r,dir,w]=st.extraPF,outer=st.aux.find(v=>v[0]===dir);
      const near=outer?outer[2]+(st.side[0]==='I'?1.76:6.12):6.3;
      out.push(dir==='L'?{l,r,a:d=>-near-w,b:d=>-near}:{l,r,a:d=>d.n+near,b:d=>d.n+near+w});
    }
    return out;
  }
  function* platform(t,st,part,index){
    const {l,r,a,b}=part,center=d=>(a(d)+b(d))*.5;
    // 海風號畫面中的短棚、露天面與天橋。棚長、端點、色彩均為推定。
    const narrow=shortRoof.has(st.n),mid=(l+r)/2;
    const half=({談文:12,大山:index?0:17,龍港:index?0:16,新埔:0,白沙屯:42,
      龍井:55,大肚:61,臺中港:index?30:12,通霄:98,沙鹿:115,成功:105}[st.n]??(narrow?29:Infinity));
    const l0=Math.max(l+9,mid-half),r0=Math.min(r-9,mid+half);
    const high=arcade(st)||st.n==='後龍',buried=st.n==='基隆',open=!(high||buried),light=[1.11,1.08,.94];
    const temporary=['鳳鳴','平鎮','內壢','中壢','桃園'].includes(st.n);
    const colColor=({中壢:[.76,.67,.54],內壢:[.59,.29,.066],后里:[.43,.13,.13],八堵:[.12,.33,.41],
      三坑:[.81,.81,.76],山佳:[.14,.16,.18],鶯歌:[.56,.49,.31],竹南:[.12,.31,.28],
      苗栗:[.68,.67,.62],新竹:[.76,.73,.64],彰化:index?[.1,.34,.32]:[.19,.33,.47],埔心:[.65,.55,.39],
      基隆:[.66,.67,.67],造橋:[.62,.32,.22],談文:[.84,.83,.78],大山:[.71,.62,.52],白沙屯:[.96,.96,.94],
      新埔:[.82,.76,.66],通霄:[.48,.49,.46],苑裡:[.84,.76,.57],日南:[.49,.71,.55],大甲:[.86,.78,.66],
      臺中港:[.78,.79,.76],清水:[.83,.75,.56],沙鹿:[.84,.78,.67],龍井:[.14,.48,.39],大肚:[.31,.32,.32],
      追分:[.4,.43,.45],成功:[.54,.56,.56]}[st.n]|| (temporary?[.54,.56,.55]:[.48,.49,.48]));
    const fascia=({后里:index?[.16,.57,.29]:[.87,.84,.76],竹南:[.12,.25,.22],新竹:index===1?[.38,.18,.1]:[.24,.23,.21],
      鳳鳴:[.76,.77,.68],中壢:[.83,.8,.74],香山:[.34,.24,.14],彰化:[.73,.73,.68],三坑:[.65,.68,.7],
      桃園:[.21,.25,.29],大肚:[.35,.36,.36],談文:[.73,.75,.74],龍港:[.84,.79,.65],白沙屯:white,
      通霄:[.38,.37,.33],苑裡:[.81,.75,.59],日南:[.78,.85,.74],大甲:[.52,.38,.28],清水:[.83,.8,.69],
      沙鹿:[.36,.54,.34],龍井:[.15,.48,.39],追分:[.76,.76,.73],成功:[.43,.43,.41]}[st.n]|| (temporary?[.18,.31,.46]:[.39,.44,.45]));
    const masonry=st.n==='基隆'||st.n==='臺中'||st.n==='豐原',tileColor=masonry?[.94,.93,.91]:temporary?[.8,.79,.75]:[.8,.78,.73];
    const invert=st.n==='桃園'||st.n==='中壢'||st.n==='三坑';
    const round=['新竹','香山','大肚','通霄','彰化','龍井','成功','大肚'].includes(st.n);
    strip(t,l,r,4,(u,d,band)=>{
      band('plat',a,b,PY,PY,tileColor,up,masonry?1.85:3,masonry?1.85:3);
      if(masonry)band('plat',p=>center(p)-.53,p=>center(p)+.53,PY+.005,PY+.005,[.54,.55,.56],up,1.8,1.8);
      for(const [left,x,v]of [[true,a,1],[false,b,-1]]){
        const normal=left?d.left:d.right;
        band('conc',x,x,-.68,PY-.13,st.n==='彰化'?[.24,.24,.22]:[.41,.39,.37],normal);
        band('col',x,x,PY-.19,PY-.11,dark,normal);
        band('conc',x,x,PY-.13,PY,white,normal);
        band('conc',x,p=>x(p)+.15*v,PY+.006,PY+.006,white);
        const y=p=>x(p)+v*.6;
        band('yel',y,p=>y(p)+v*.10,PY+.019,PY+.019,[.93,.65,.07]);
        band('conc',p=>y(p)-v*.21,y,PY+.015,PY+.015,[.87,.74,.46]);
      }
    });
    // 梯道、電梯井處斷開棚頂，柱梁及座椅也不能穿過梯道。
    const gap=openBridge(st),s0=spanAt(st);
    const roofs=gap?[[l0,Math.min(r0,s0-4.9)],[Math.max(l0,s0+10.5),r0]]:[[l0,r0]];
    if(open)for(const [start,end] of roofs){
      strip(t,start,end,5,(u,d,band)=>{
        const edges=[p=>a(p)-.19,p=>b(p)+.19],h=temporary?4.49:4.67;
        for(const [i,edge] of edges.entries()){
          const side=i?d.right:d.left;
          if(round){
            const arc=v=>h+.63*Math.sqrt(Math.max(0,1-v*v))+.13;
            for(let j=0;j<5;j++){
              const at=u=>p=>center(p)+(edge(p)-center(p))*u,v=j/5,w=(j+1)/5;
              band('corr',at(v),at(w),arc(v),arc(w),fascia,up,3,3);
              band('corr',at(v),at(w),arc(v)-.14,arc(w)-.14,[.47,.46,.43],down,3,3);
            }
          }else{
            const ridge=invert?h-.12:h+.42;
            band('corr',center,edge,ridge,h+.14,tintS,up,2.8,3);
            band('corr',center,edge,ridge-.14,h-.03,[.54,.54,.52],down,3,3);
            if(invert)band('steel',p=>center(p)-.15,p=>center(p)+.15,h-.28,h-.28,dark,down);
          }
          band('steel',edge,edge,h-.155,h+.185,fascia,side);
          const x=p=>edge(p)+(i?-1:1)*.52;
          band('steel',x,x,h-.13,h+.02,grey,side);
        }
      });
    }
    let idx=0;
    for(let s=l+14;s<r-8;s+=buried?9:8.4,idx++){
      if(s<t.lo||s>=t.s[1])continue;
      const d=datum(t,s),{block:B,pt:P}=d,c=center(d),w=b(d)-a(d);
      const canopy=roofs.some(([start,end])=>s>=start&&s<end);
      const gate=gap?s>=s0-8&&s<=s0+13:spanWidth(st)&&Math.abs(s-s0)<spanWidth(st)/2+2;
      const height=buried?6.14:high?7.35:4.66;
      if((canopy||buried||high)&&!gate){
        if(buried)d.rod(c,PY,height-PY,.55,colColor,'conc',14);
        else if(!high){
          const top=height-(invert?.36:.3);
          if(round||st.n==='苗栗')d.rod(c,PY,top-PY,.163,colColor,'steel',9);
          else B('steel',c,PY,.245,top-PY,.27,colColor);
          B('conc',c,PY,.38,.45,.38,grey);
          if(['大甲','沙鹿','清水','龍井'].includes(st.n)){
            const band=st.n==='龍井'?colColor:st.n==='清水'?[.52,.43,.37]:[.51,.13,.11];
            B('col',c,PY,.39,1.05,.39,band);
          }
          if(st.n==='新竹'||st.n==='內壢')B('col',c,PY+.03,.34,1.07,.34,st.n==='新竹'?[.36,.15,.092]:[.57,.235,.038]);
          B('steel',c,top,w+.1,.21,.145,st.n==='中壢'?[.94,.88,.76]:grey);
          B('steel',c,top-.05,w+.18,.055,.2,fascia);
          if(st.n==='中壢'){
            for(let i=0;i<5;i++)B('col',c,PY+.32+i*.1,.32,.1,.316,i%2?[.92,.61,.065]:[.064,.06,.051]);
            B('steel',c+.45,top-.095,.065,.065,8.42,[.48,.055,.04]);
          }
          for(const sign of [-1,1]){
            bar('steel',P(c,height-1.26),P(c+sign*Math.min(1.6,w*.43),top+.09),st.n==='竹南'?.136:.084,st.n==='竹南'?[.46,.29,.17]:colColor);
            if(round||st.n==='竹南'||st.n==='鶯歌'){
              for(let j=0;j<5;j++){
                const u=j*.2,v=(j+1)*.2;
                const A=P(c+sign*u*(w/2),top+.06),C=P(c+sign*v*(w/2),top+.06);
                const Q=P(c+sign*(u+.1)*w/2,round?height+.45-.44*v:height+.14-.27*v);
                bar('steel',A,Q,.044,fascia);bar('steel',Q,C,.044,fascia);
              }
            }
            B('lamp',c+sign*(w/2-.7),height-.34,.12,.07,2.3,light,2.9);
          }
        }
        if(idx%4===1&&w>3.2){
          for(let row=-1;row<=1;row++){
            const o=c+row*.57;
            B('steel',o,PY+.44,.52,.116,.51,st.n==='桃園'?[.095,.082,.071]:[.095,.26,.43],2.51);
            B('steel',o,PY+.45,.52,.42,.082,st.n==='桃園'?[.12,.106,.091]:[.115,.31,.48],2.77);
          }
          for(const v of [-.63,.63])B('steel',c+v,PY,.067,.47,.32,grey,2.52);
        }
      }
      if(!part.both&&!buried&&!high){
        const x=a(d)<0?a(d)+.16:b(d)-.16;
        if(temporary){
          B('corr',x,PY,.125,2.5,8.44,[.75,.77,.79]);
          B('steel',x,PY,.18,2.55,.1,grey);
        }else if(narrow||st.n==='泰安'){
          B('steel',x,PY,.073,1.04,.074,grey);
          for(const y of [.48,1])B('steel',x,PY+y,.045,.045,8.42,grey);
        }
      }
      if(idx%8===2&&!gate&&w>2.85){
        const [px,y,pz]=P(c,PY+1.81,-2);
        // 牌面長邊沿月台方向，兩面分開，避免背面文字左右反寫。
        for(const dir of [-1,1]){
          const M=pane('west-board-'+westKey+'-'+st.n+dir,640,380,
            nameBoard(st.n,'#17803a',dir>0,LI.westRoute.st),1);
          const angle=Math.atan2(d.q.nx*dir,d.q.nz*dir);
          plane(M,1.68,.84,px+d.q.nx*dir*.039,y,pz+d.q.nz*dir*.039,angle);
        }
        for(const u of [-2.72,-1.28])B('steel',c,PY,.055,1.55,.06,grey,u);
        B('steel',c,PY+1.81,.07,.87,1.72,dark,-2);
      }
      if(idx%9===0)yield;
    }
    // 端面採每一側月台自己的實際終點。
    for(const s of [l,r])if(s>=t.lo&&s<t.s[1]){
      const d=datum(t,s);d.block('conc',center(d),-.6,b(d)-a(d),PY+.61,.08,grey);
    }
  }
  // 海風號 27:36～27:49。後龍的淺色鋼桁架跨過兩股，中央沒有封閉的橫向站房。
  function houlong(t,st,parts){
    const l=st.S[0]+12,r=st.S[1]-12,ivory=[.85,.82,.73];
    const width=d=>d.n/2+8.6,at=f=>d=>d.n/2+width(d)*f;
    const arc=f=>7.36+2.13*(1-f*f);
    strip(t,l,r,9,(a,d,band)=>{
      for(let i=-6;i<6;i++){
        const u=i/6,v=(i+1)/6;
        band('corr',at(u),at(v),arc(u),arc(v),tintS);
        band('corr',at(u),at(v),arc(u)-.13,arc(v)-.13,[.58,.55,.48],down);
      }
    });
    run(l,r,10,s=>{
      if(s<t.lo||s>=t.s[1])return;
      const d=datum(t,s),P=d.pt;
      for(const p of parts){
        const c=(p.a(d)+p.b(d))/2;
        d.rod(c,PY,6.58-PY,.245,ivory,'conc',12);
        for(const sign of [-1,1])bar('steel',P(c,5),P(c+sign*2.2,6.65),.14,ivory);
      }
      for(let i=-6;i<6;i++){
        const x=at(i/6)(d),z=at((i+1)/6)(d);
        const a=P(x,arc(i/6)-.17),b=P(z,arc((i+1)/6)-.17),c=P((x+z)/2,6.61);
        bar('steel',a,b,.14,ivory);bar('steel',a,c,.093,ivory);bar('steel',c,b,.093,ivory);
      }
      d.block('steel',d.n/2,6.53,width(d)*2,.16,.22,ivory);
    });
  }
  // 成追雙軌化後追分改走地下道。只建畫面可見的玻璃出入口。
  function entrance(t,st,parts){
    const s=st.s+(westKey==='L'?-5:-42);
    if(s<t.lo||s>=t.s[1])return;
    const d=datum(t,s);
    for(const p of parts){
      const c=(p.a(d)+p.b(d))/2,w=Math.min(2.6,p.b(d)-p.a(d)-1.8);
      if(w<1.3)continue;
      d.block('conc',c,PY,w,.46,5.2,grey);
      d.block('col',c,PY+.46,w,2.39,5.2,[.085,.22,.21]);
      for(const sign of [-1,1])for(let i=-2;i<=2;i++)
        d.block('steel',c+sign*w/2,PY,.085,2.93,.09,grey,1.29*i);
      d.block('steel',c,PY+2.85,w+.28,.17,5.46,tintS);
    }
  }
  function concourse(t,st,parts){
    if(st.n==='追分')return entrance(t,st,parts);
    const s=spanAt(st),len=spanWidth(st);
    if(!len||s<t.lo||s>=t.s[1])return;
    const d=datum(t,s),{block:B,pt:P,n}=d;
    const l=Math.min(...parts.map(p=>p.a(d)))-5,r=Math.max(...parts.map(p=>p.b(d)))+5;
    const w=r-l,x=(r+l)/2,h=7.55,hall=st.type==='hall';
    const coast=openBridge(st);
    const green=st.n==='龍井',frame=green?[.11,.43,.36]:[.69,.71,.71];
    B('conc',x,h,w,1.04,len,green?frame:tintS,0,4);
    B('corr',x,h+4.25,w+1,.33,len+1.2,[.48,.57,.59],0,3);
    for(const sign of [-1,1]){
      const v=(len/2-.17)*sign;
      B('conc',x,h+1.04,w,1.06,.3,white,v,4);
      if(!coast||st.n==='苑裡')B('col',x,h+2.1,w,2.15,.25,coast?[.43,.68,.74]:[.098,.165,.205],v);
      else for(let j=0;j<5;j++)B('steel',x,h+2.14+j*.41,w,.028,.048,frame,v);
      for(let i=l;i<r;i+=2.04){
        B('steel',i,h+1.64,.098,2.68,.38,frame,v);
        if(!hall&&!coast)for(const e of [-1,1])bar('steel',P(i,h+3.1+e,v),P(i+1.99,h+3.1-e,v),.075,[.62,.65,.67]);
      }
      B('steel',x,h+.74,w+.4,.14,.23,[.22,.39,.42],sign*len/2);
      B('lamp',x,h-.07,Math.min(w,14),.066,.12,[.91,.88,.74],v);
    }
    for(const p of parts){
      const c=(p.a(d)+p.b(d))/2,width=Math.min(p.b(d)-p.a(d)-1.4,hall?3:2);
      if(width<1)continue;
      if(['白沙屯','成功','苑裡','清水'].includes(st.n)){
        const glass=st.n==='成功'?[.12,.34,.36]:[.24,.31,.38];
        B('col',c,PY,width,11.68,2.3,glass,-3.6);
        for(const side of [-1,1]){
          for(const u of [-4.75,-2.45])B('steel',c+side*width/2,PY,.112,11.7,.12,grey,u);
          for(let j=1;j<=7;j++)B('steel',c+side*width/2,PY+1.52*j,.09,.065,2.38,grey,-3.6);
        }
        B('steel',c,PY+11.68,width+.22,.2,2.52,grey,-3.6);
      }
      for(const sign of [-1,1]){
        B('conc',c,PY,.77,h-PY,.93,tintS,sign*(len/2-.8));
        B('conc',c,h-.93,width,.95,2.9,tintS,sign*(len/2-.8));
      }
      if(hall)B('conc',c,PY,width,h-PY,Math.min(8,len-2),tintS,0,3);
      else{
        const z=len*.18;
        for(let i=0;i<32;i++)B('conc',c,PY+(h+.96-PY)*(31-i)/32,width,.235,.31,grey,z+i*.29);
        for(const sign of [-1,1]){
          const x=c+sign*width*.46;
          if(coast){
            bar('steel',P(x,h+3.86,z),P(x,PY+2.92,z+9.26),.095,frame);
            for(let j=0;j<=8;j++){
              const u=j/8,y=h+.85+(PY-h-.85)*u;
              B('steel',x,y,.064,3,.064,frame,z+u*9.26);
            }
            if(sign===1)for(let j=0;j<16;j++)
              B('corr',c,h+3.86-(h+.94-PY)*j/16,width+.29,.11,.66,tintS,z+j*9.26/16);
          }
          bar('steel',P(x,h+1.88,z),P(x,PY+1.04,z+9.26),.054,frame);
          bar('steel',P(x,h+.73,z),P(x,PY-.1,z+9.26),.22,grey);
        }
      }
    }
  }
  function vaulted(t,st,parts){
    const feng=st.n==='豐原',city=st.n==='臺中'||feng,lo=st.S[0]+6,hi=st.S[1]-6;
    // 以跨距作弧頂，各區間沿曲線逐跨構造。臺中為縱向天窗，通勤站則一跨一個圓窗。
    const W=d=>feng?18:city?29:Math.max(12,d.n/2+10.5);
    const roof=(d,v,h=0)=>d.pt(d.n/2+W(d)*v,8.13+(city?5.8:2.85)*(1-v*v)+h);
    const rib=[.56,.58,.59],ceiling=[.42,.43,.44],glazing=[.73,.84,.93];
    const div=city?13:10,spans=Math.round((hi-lo)/div),length=(hi-lo)/spans;
    function panel(p,a,b,c,d){
      quad(bl('corr',p.x,p.z),a,b,c,d,UV(0,2,0,2),down,ceiling);
      quad(bl('corr',p.x,p.z),a,b,c,d,UV(0,2,0,2),up,rib);
    }
    for(let i=0;i<spans;i++){
      const start=lo+length*i,end=start+length;
      if(end<=t.lo||start>=t.s[1])continue;
      const p=datum(t,start),q=datum(t,end),m=datum(t,(start+end)/2);
      const k=feng?.095:city?.18:.315;
      for(const dir of [-1,1]){
        for(let j=0;j<5;j++){
          const l=dir*(k+(1-k)*j/5),r=dir*(k+(1-k)*(j+1)/5);
          panel(p,roof(p,l),roof(p,r),roof(q,r),roof(q,l));
          bar('steel',roof(p,l,-.15),roof(p,r,-.15),.23,rib);
          bar('steel',roof(p,r,-.15),roof(q,r,-.15),.106,grey);
        }
        if(start>=t.lo&&start<t.s[1]){
          const e=parts[dir<0?0:1]||parts[0],c=(e.a(p)+e.b(p))/2;
          if(city){
            p.rod(c,PY,5.1,feng?.61:.47,[.84,.83,.8],'conc',14);
            for(const end of [dir*.34,dir*.85]){
              bar('steel',p.pt(c,5.48),roof(p,end,-.19),.27,rib);
              bar('steel',p.pt(c,4.7,2),roof(p,end,-.24),.148,rib);
            }
          }else{
            for(const sign of [-1,1]){
              const wide=p.pt(c,PY+.05,sign*3.38);
              bar('steel',wide,roof(p,.7*dir,-.24),.41,grey);
              bar('steel',wide,roof(p,.91*dir,-.26),.23,rib);
            }
          }
          const x=p.pt(c,4.46),y=q.pt((e.a(q)+e.b(q))/2,4.46);
          bar('steel',x,y,.13,grey);
          bar('lamp',[x[0],x[1]-.08,x[2]],[y[0],y[1]-.08,y[2]],.089,[.95,.94,.9]);
          bar('steel',p.pt(c,4.49),roof(p,dir*.52,-.23),.05,grey);
        }
      }
      if(city){
        for(const dir of [-1,1])bar('steel',roof(p,dir*k),roof(q,dir*k),.34,white);
        quad(bl('lamp',p.x,p.z),roof(p,-k),roof(p,k),roof(q,k),roof(q,-k),UV(0,1,0,1),down,glazing);
        bar('steel',roof(p,-k,-.18),roof(p,k,-.18),.26,white);
      }else{
        // 橢圓投影到方形屋頂板的環帶，保留圓形透光處而不以長條貼圖代替。
        const h=10.98-2.85*k*k;
        const point=(j,outer)=>{
          const x=Math.sin(j*Math.PI/12),v=Math.cos(j*Math.PI/12);
          const r=outer?1/Math.max(Math.abs(x),Math.abs(v)):.79;
          return m.pt(m.n/2+x*r*W(m)*k,h,v*r*length/2);
        };
        for(let j=0;j<24;j++){
          const a=point(j,false),b=point(j+1,false);
          panel(p,a,b,point(j+1,true),point(j,true));bar('steel',a,b,.14,white);
          const c=m.pt(m.n/2,h+.25);
          quad(bl('lamp',p.x,p.z),a,b,c,c,UV(0,1,0,1),down,glazing);
        }
      }
      if(start>=t.lo&&start<t.s[1])p.block('steel',p.n/2,7.82,Math.min(W(p)*1.78,27),.24,.22,grey);
    }
  }
  function* platformFinish(t,st,part,index){
    const {l,r,a,b}=part,paint=['基隆','中壢','桃園','竹南','新竹','臺中','豐原','苗栗','彰化'].includes(st.n);
    if(!paint)return;
    const center=d=>(a(d)+b(d))/2,slate=[.33,.35,.36],silver=[.78,.79,.76];
    const bright=st.n==='臺中'||st.n==='基隆',ns=st.n;
    const edges=part.both?[[a,1],[b,-1]]:index?[[a,1]]:[[b,-1]];
    for(const [edge,sign] of edges){
      const v=x=>d=>edge(d)+sign*x;
      strip(t,l,r,6,(p,d,band)=>{
        band('conc',v(.02),v(.36),PY+.015,PY+.015,ns==='新竹'?[.95,.62,.4]:[.96,.91,.8]);
        if(bright||ns==='竹南')band('conc',v(.83),v(.98),PY+.022,PY+.022,silver);
        if(ns==='豐原')band('plat',v(.82),v(1.32),PY+.021,PY+.021,slate,up,1.4,1.4);
      });
      let i=0;
      for(let s=l+6;s<r-3;s+=3.2,i++){
        if(s<t.lo||s>=t.s[1])continue;
        const d=datum(t,s),{block:B}=d;
        if(bright){
          const [x,y,z]=d.pt(v(.29)(d),PY+.018);
          cylz('steel',x,z,y,y+.008,.073,.073,dark,8);
          cylz('col',x,z,y+.008,y+.014,.057,.057,ns==='臺中'?[.85,.063,.045]:[.87,.85,.83],8);
        }
        if(!(i%3)&&['新竹','基隆','臺中','苗栗','桃園'].includes(ns)){
          const yellow=[.93,.68,.08],blue=[.065,.22,.5];
          B('col',v(1.12)(d),PY+.03,.31,.007,1.28,ns==='基隆'?yellow:ns==='苗栗'?[.46,.09,.06]:blue);
          if(ns==='臺中'||ns==='新竹')B('col',v(1.35)(d),PY+.03,.095,.009,1.28,yellow);
        }
        if(i%26===0)yield;
      }
    }
    if(ns==='基隆'){
      for(let s=l+14;s<r;s+=9){
        if(s<t.lo||s>=t.s[1])continue;
        const d=datum(t,s),c=center(d);
        d.rod(c,PY,.19,.565,slate);
        for(const h of [2.36,3.66,4.96])d.rod(c,h,.014,.553,grey);
      }
    }
  }
  function historicHall(t,st){
    // 第一月台外的米色站房、紅褐瓦和山牆圓窗。輪廓、柱距和高度只作景觀推定。
    if(st.n!=='新竹'||st.s<t.lo||st.s>=t.s[1])return;
    const d=datum(t,st.s),x=d.n+st.width[1]+6.6,stone=[.85,.78,.62],tile=[.33,.139,.085];
    const front=x-4.1,arch=[.87,.84,.75],glass=[.07,.107,.119];
    for(const [offset,length,rise] of [[-37,40,6.9],[0,32,9.85],[37,40,6.9]]){
      d.block('conc',x,-1.1,8,rise+1.1,length,stone,offset,5);
      d.block('col',front,rise-.32,.46,.42,length+.7,arch,offset);
      for(const side of [-1,1]){
        const l=offset-length/2-.65,r=offset+length/2+.65;
        const point=(o,h,u)=>d.pt(x+o,rise+h,u);
        quad(bl('corr',d.x,d.z),point(0,3,l),point(0,3,r),point(4.8*side,.18,r),point(4.8*side,.18,l),UV(0,length/2.5,0,2.5),up,tile);
      }
      for(let u=offset-length/2+2;u<offset+length/2;u+=4){
        d.block('col',front-.02,PY,.12,rise-2.2,2.2,glass,u);
        d.block('col',front-.11,3.8,.11,.13,2.3,arch,u);
        d.block('conc',front-.18,PY,.33,rise-PY,.41,arch,u-1.77);
      }
    }
    d.block('conc',front-.6,5,1,5.05,12.2,stone,0,4);
    const base=front-1.2,P=(u,h)=>d.pt(base,h,u);
    quad(bl('conc',d.x,d.z),P(-6.2,9.98),P(6.2,9.98),P(0,13.45),P(0,13.45),UV(0,3,0,1.2),d.left,stone);
    for(const s of [-1,1])bar('col',P(0,13.45),P(6.6*s,9.84),.3,arch);
    const center=P(0,10.23);
    for(let i=0;i<22;i++){
      const pt=j=>P(1.06*Math.cos(j*Math.PI/11),10.23+1.06*Math.sin(j*Math.PI/11));
      quad(bl('col',d.x,d.z),center,pt(i),pt(i+1),center,UV(0,1,0,1),d.left,glass);
      bar('col',pt(i),pt(i+1),.12,arch);
    }
  }
  function stationExterior(t,st,parts){
    const n=st.n;
    if(st.s<t.lo||st.s>=t.s[1])return;
    const d=datum(t,st.s),{block:B,pt:P}=d;
    if(n==='新竹')historicHall(t,st);
    if(n==='基隆'){
      // 終端後方的橫向通道。保留各股在月台外的車擋空間。
      const end=datum(t,st.S[0]-29);
      end.block('conc',end.n/2,-.31,34,1.39,6.8,tintS);
      end.block('conc',end.n/2,PY,34,5.2,.5,grey,-3.4,3);
      for(const z of [-9.52,0,end.n,end.n+10.92]){
        end.block('steel',z,-.22,2.05,1.32,.66,dark,3.4);
        end.block('col',z,.79,2.14,.18,.76,[.52,.085,.047],3.4);
      }
      const exit=pane('west-exit-kl',476,100,(ctx,w,h)=>{
        ctx.fillStyle='#f6c10c';ctx.fillRect(0,0,w,h);
        tx_(ctx,'出口  北站 North  →',w/2,h/2,39,'#171818',700);
      },1);
      for(const part of parts){
        const x=(part.a(d)+part.b(d))*.5;
        B('steel',x,4.92,.06,1.2,.04,grey,22);
        plane(exit,2.35,.49,...P(x,4.72,22),d.yaw);
      }
    }
    if(n==='臺中'||n==='豐原'){
      for(const sign of [-1,1]){
        const x=sign<0?-5.52:d.n+5.3;
        for(const u of [-64,66]){
          B('conc',x,PY,2.65,4.4,7.2,[.79,.77,.71],u,3);
          B('steel',x,PY,2.72,.42,7.3,grey,u);
          for(const side of [-1,1]){
            B('col',x,PY,2.24,2.67,.13,[.17,.22,.23],u+3.61*side);
            B('steel',x,PY,.055,2.65,.16,grey,u+3.63*side);
          }
        }
      }
    }
    if(['桃園','鳳鳴','中壢','內壢','平鎮'].includes(n)){
      // 臨時站兩側的施工界面。只做圍籬、工作面及牆體，不新增旅客月台或可行駛軌道。
      for(const dir of [-1,1]){
        const offset=(dir<0?0:d.n)+dir*(n==='內壢'?8.1:16.8);
        for(let i=-7;i<=7;i++){
          const e=datum(t,st.s+18*i),x=dir<0?offset:offset-d.n+e.n;
          e.block('conc',x,-1.06,.31,1.45,18.22,[.65,.64,.59],0,4);
          e.block('corr',x,.29,.08,2.46,18.22,n==='中壢'?[.18,.2,.22]:[.68,.74,.78],0,2.4);
          for(const u of [-8,-4,0,4,8])e.block('steel',x-.05*dir,.28,.13,2.51,.14,grey,u);
          e.block('steel',x,2.7,.21,.16,18.22,[.32,.43,.57]);
        }
      }
    }
  }
  function noiseScreens(t){
    // 110 次 1:32～1:37，臺中高架的外牆及豐原站順行出站後的綠色隔音屏。
    if(westKey==='C'){
      // 海風號 19:30，談文前橋面兩側藍白條紋。以橋面為界推定兩端。
      for(const sign of [-1,1]){
        const edge=d=>deckEdge(t,sign,d)-sign*.16;
        strip(t,795609.14,795895.76,3,(p,d,band)=>{
          for(let i=0;i<8;i++)band('col',edge,edge,.76+i*.19,.95+i*.19,
            i<4?[.41,.67,.79]:[.81,.87,.89],sign<0?d.right:d.left);
          d.block('steel',edge(d),.64,.085,1.73,.09,white);
        });
      }
    }
    if(westKey!=='M')return;
    const runs=[[844420,844960,-1],[845696,848730,1],[845688,847230,-1],
                [848750,852410,1],[852550,853590,-1],[857318,858260,1],
                [859385,859727,-1],[860710,862285,1]];
    for(const [a,b,sign]of runs){
      if(b<t.lo||a>t.s[1])continue;
      const x=d=>deckEdge(t,sign,d)-sign*.14;
      const green=a===844420;
      strip(t,a,b,4,(p,d,band)=>{
        const o=x(d),top=green?4.32:2.54;
        if(Math.abs(x(d)-x(p))>2)return;
        band('conc',x,x,.36,1.24,tintS,sign<0?d.right:d.left);
        band('col',x,x,1.24,top,green?[.27,.42,.38]:[.51,.59,.61],sign<0?d.right:d.left);
        band('steel',x,x,top,top+.085,white,sign<0?d.right:d.left);
        d.block('steel',o,.51,.115,top-.43,.12,white);
      });
    }
  }
  function stationLife(t,st,part,index){
    const {l,r,a,b}=part;
    const s=(l+r)*.5,d=datum(t,s),width=b(d)-a(d),faces=PIDS[st.n];
    const high=arcade(st)||st.n==='基隆'||st.n==='後龍';
    const lane=st.side[0]==='I'?['S','N']:index?['N']:['S'];
    if(faces&&index<(st.side[0]==='I'?1:2)){
      for(const k of lane){
        const u=k==='S'?s-49:s+49;
        if(u<t.lo||u>=t.s[1])continue;
        const z=datum(t,u),x=st.side[0]==='I'?(k==='S'?a(z)+1.3:b(z)-1.3):(a(z)+b(z))*.5;
        const m=pidMat(st.n,k),h=high?4.27:3.25;
        z.block('steel',x,h,2.04,.81,.21,m.dk?[.11,.13,.14]:[.81,.81,.78]);
        for(const side of [-1,1]){
          const w=new THREE.Mesh(PIDG,m.mat);
          w.position.set(...z.pt(x,h+.405,.115*side));
          w.rotation.y=z.yaw+(side<0?0:Math.PI);w.castShadow=false;w.updateMatrix();add(w);
          const top=st.n==='基隆'?6.18:high?7.7:4.5;
          bar('steel',z.pt(x+side*.67,h+.8),z.pt(x+side*.67,top),.04,dark);
        }
        useDisplay(u,m);
      }
    }
    // 沿用既有的無臉低面數候車人形。放在黃線內側，避開柱列、登梯口和長椅。
    const n=faces?17:shortRoof.has(st.n)?3:8;
    for(let i=0;i<n;i++){
      const u=s+(i/n-.5)*Math.min(164,r-l-18)+rnd()*1.8;
      if(u<t.lo||u>=t.s[1]||Math.abs(u-spanAt(st))<spanWidth(st)/2+8||width<3)continue;
      const z=datum(t,u),dir=index===0&&!part.both&&st.side[0]!=='I'?-1:index===1?1:i%3?-1:1;
      const x=dir>0?a(z)+1.26+rnd()*.33:b(z)-1.26-rnd()*.33;
      const [px,y,pz]=z.pt(x);
      if(t.TD(px,pz)<2.67)continue;
      t.waiting.push([px,pz,Math.atan2(z.q.nx*dir,z.q.nz*dir)+rnd()-.5,y]);
    }
  }
  function* stations(t){
    for(const st of t.localSt){
      if(st.S[0]>t.s[1]+120||st.S[1]<t.lo-120)continue;
      const parts=platforms(st);
      for(let i=0;i<parts.length;i++){
        yield*platform(t,st,parts[i],i);yield*platformFinish(t,st,parts[i],i);
        stationLife(t,st,parts[i],i);
      }
      stationExterior(t,st,parts);
      if(st.n==='後龍')houlong(t,st,parts);
      else if(arcade(st))vaulted(t,st,parts);
      else concourse(t,st,parts);
      yield;
    }
  }
  function neutralBoards(t){
    if(westKey!=='M')return;
    // 110 次順行前景。左右兩側均可辨識，位置用畫面相對併桿的間距推定。
    for(const [s,ch]of [[844595,'預'],[844408,'切'],[844365,'復']]){
      if(s<t.lo||s>=t.s[1])continue;
      const {n,pt,rod,yaw}=datum(t,s);
      for(const o of [-3.31,n+3.31]){
        rod(o,-.64,2.95,.038,grey);
        const g=new THREE.PlaneGeometry(.58,.58);g.rotateZ(Math.PI/4);
        const mesh=new THREE.Mesh(g,nzFace(ch));
        mesh.position.set(...pt(o,2.16,.065));mesh.rotation.y=yaw+Math.PI;add(mesh);
      }
    }
  }
  function* crossings(t){
    for(const g of t.XG){
      const q=datum(t,g.s),sin=Math.max(.45,Math.abs(g.d[0]*q.q.nx+g.d[1]*q.q.nz));
      g.level=q.q.h;
      crossing(g,t);
      // 公路底層一直延伸到兩側道路。斜交道口的路肩跟著道路方向，不在柵欄處切到草地。
      const half=g.w/2,q0=g.t.at(-1);
      for(const sign of [-1,1]){
        const start=(sign<0?0:q0)+sign*(1.75/sin+6.95);
        const P=(u,l)=>{
          const x=g.p[0]+g.d[0]*u+q.q.dx*l/sin,z=g.p[1]+g.d[1]*u+q.q.dz*l/sin;
          return [x,g.level-.619,z];
        };
        const pts=[start,start+sign*10,start+sign*25,start+sign*50];
        for(let i=0;i<3;i++){
          const a=pts[i],b=pts[i+1];
          if(t.TD(...[P(b,0)[0],P(b,0)[2]])<2)break;
          quad(bl('asph',...g.p),P(a,-half),P(a,half),P(b,half),P(b,-half),UV(0,half/3,0,Math.abs(b-a)/6),up);
        }
      }
      yield;
    }
  }
  function* surroundings(t){
    for(let i=0;i<t.H.length;i++){
      house(t.H[i]);if(i%23===0)yield;
    }
    if(tanks.length){
      const im=new THREE.InstancedMesh(TANKG,TANKM,tanks.length),m=new THREE.Matrix4;
      tanks.forEach(([x,y,z],i)=>im.setMatrixAt(i,m.makeTranslation(x,y,z)));
      im.castShadow=true;add(im);
    }
    const data=shorts(t.trees),n=atob(t.trees).length/2;
    for(let i=0;i<n;i+=5){
      const x=data(i)/10,z=data(i+1)/10,y=data(i+2)/10,k=data(i+3),size=data(i+4)/100;
      if(t.TD(x,z)>1.85+VH[k]*VR[k]*size*.5)veg(x,y,z,k,size,0,k>=4&&i%2);
      if(i%650===0)yield;
    }
    if(t.car.length){
      const im=new THREE.InstancedMesh(CARG,CARM,t.car.length),m=new THREE.Object3D;
      t.car.forEach(([x,z,yaw,h],i)=>{
        m.position.set(x,GY+.03+h,z);m.rotation.y=yaw;m.updateMatrix();im.setMatrixAt(i,m.matrix);
        im.setColorAt(i,CARC[Math.floor(rnd()*9)]);
      });
      im.castShadow=true;add(im);
    }
  }
  function* build(t){
    t.localSt=LI.westRoute.st.filter(v=>v.type&&v.s>t.lo-800&&v.s<t.s[1]+800);
    t.car=[];t.R=[];t.plat=[];t.waiting=[];
    for(const st of t.localSt)for(const part of platforms(st)){
      const a=[],b=[];
      run(part.l,part.r,9,s=>{
        const d=datum(t,s);
        for(const [list,f]of [[a,part.a],[b,part.b]]){
          const [x,,z]=d.pt(f(d));list.push([x,z]);
        }
      });
      t.plat.push({p:a.concat(b.reverse())});
    }
    t.S1=slice('S',t.lo,t.s[1],t.o);
    t.N1=slice('N',t.n[0],t.n[1],t.o);
    t.visibleRails=t.extra.map(([v,h])=>({p:pairs(v),h}));
    branchTracks(t);sideClear.prepare(t);swPrep(t);
    TDG=trackDist(t);CTX.tr=t.R.map(r=>r.p);
    yield*land(t);yield*horizon(t);yield*roads(t);yield*transit(t);yield*bridges(t);yield*line(t);
    yield*tunnels(t);yield*stations(t);people({can:[],waiting:t.waiting});noiseScreens(t);yield*wires(t);
    yield*crossings(t);neutralBoards(t);signals(t);
    yield*surroundings(t);
    TDG=null;
    yield*flush();
  }
  return {build};
})();
function*buildWestTile(t){yield*westScene.build(t)}
