// 566 的開往與 ET 的本站為綠色提示、紅色站名，照片只見單行。
// 依需求加入下排英文。兩行的點數、下一站頁與每四秒切換均為推定。以行車時鐘同步全列。
function display5(u,q,info){
 const a=q.led,here=q.at||a?.ph===1||a?.ph===4;
 const dest=!here&&info.to&&Math.floor((q.t||0)/4)%2;
 const zh=dest?info.to:here?a?.c||q.cur||q.show:a?.n1||q.nx||q.show;
 const en=en8L(zh)||(dest?info.en:here?a?.cE||q.curE||q.en:a?.n1E||q.nxE||q.en);
 const head=dest?'開往：':here?'本站：':'下一站：',key=[head,zh,en].join('|');
 if(u.page===key)return;
 u.page=key;
 const w=240,h=32,H=u.HD,c=H.c.getContext('2d'),p=H.c.width/w;
 const l=u.lr;l.width=w;l.height=h;
 const x=l.getContext('2d');
 x.fillStyle='#302a29';x.fillRect(0,0,w,h);
 function write(s,X,Y,kind,W,col,limit){
  const scale=Math.min(1,limit/(s.length*W));
  x.fillStyle=col;x.textBaseline='middle';x.font='bold 14px '+LCF8;
  for(const ch of s){
   const bits=gl8(kind,ch,W,16)||(kind==='m'&&gl8('q',ch,16,16));
   if(bits){
    for(let j=0;j<16;j++)for(let i=0;i<W;i++)if(bits[j*W+i])x.fillRect(Math.floor(X+i*scale),Y+j,1,1);
   }else x.fillText(ch,X,Y+8,W*scale);
   X+=W*scale;
  }
 }
 if(zh){
  write(head,4,0,'m',16,'#88f337',72);
  write(zh,80,0,'m',16,'#ff4441',158);
  if(en)write(en,80,16,'v',8,'#ff534c',158);
 }
 c.imageSmoothingEnabled=false;c.drawImage(l,0,0,w*p,h*p);c.drawImage(dotM8(w,h,p),0,0);
 H.t.needsUpdate=true;
}
