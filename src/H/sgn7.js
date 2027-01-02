// EMU700 車內。尺寸是貼圖的基準像素，實際倍率由 in7 決定。
// 圖號從 EMU700 清單首筆算 0。只量位置、取色和讀文字，沒有引用照片資料。
const SG7=(()=>{
  const navy='#151b40',red='#a02a24',paper='#e7e5e1',black='#292624';
  const tc='"Noto Sans CJK TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const en='Arial,"Liberation Sans",sans-serif',serif='"Times New Roman","Liberation Serif",serif';
  // 所有文字的範圍以可見筆畫的左右及上下界為準。這樣後備字型也不會擠到下一行。
  const label=(w,h,draw)=>[w,h,(c,W,H,value)=>{
    c.save();
    c.scale(W/w,H/h);
    c.lineJoin='round';
    const paint=(f,s,l)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
    const box=(x,y,a,b,f,r=0,s,l=2)=>{c.beginPath();c.roundRect(x,y,a,b,r);paint(f,s,l)};
    const dot=(x,y,r,f,s,l=2)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);paint(f,s,l)};
    const line=(p,f,s,l=2)=>{const q=new Path2D(p);if(f){c.fillStyle=f;c.fill(q)}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(q)}};
    const txt=(str,x,y,a,b,f,weight=500,font=tc)=>{
      c.save();c.font=weight+' 100px '+font;c.textAlign='left';c.textBaseline='alphabetic';
      const m=c.measureText(str);
      c.translate(x,y);c.scale(a/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight||m.width),b/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent||100));
      c.fillStyle=f;c.fillText(str,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);c.restore();
    };
    const pins=(x,y,a,b,r)=>{for(const i of[x,x+a])for(const j of[y,y+b]){
      dot(i,j,r,'#635f59');dot(i-r*.2,j-r*.23,r*.78,'#cbc9c2');dot(i,j,r*.35,'#615f5d');
    }};
    const metal=(h,colors)=>{const g=c.createLinearGradient(0,0,0,h);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g};
    draw({c,box,dot,line,txt,pins,metal},value);
    c.restore();
  }];

  // 換素色布以後的門內黃條（2023-03 實拍）：窗正下方一條，靠門縫是夾人圖，靠門框是無尾熊，中間兩組字。
  // 圖案跟 EMU800 是同一款，直接用那邊已經對過照片的重畫圖。無尾熊左右相反，夾人圖和字兩扇同方向。
  const strip=left=>label(1400,200,({c,box,txt})=>{
    const ink='#2b2618',at=(x,w)=>left?x:1400-x-w;
    box(0,0,1400,200,'#e9c22c');
    DEC8.icon(c,DEC8.koala,at(23,178),11,178,178,1400,1400,!left);
    DEC8.icon(c,DEC8.man,at(1174,208),11,208,178,700,600);
    txt('小心門縫夾手',at(324,285),48,285,42,ink,700);
    txt('Be aware of',at(324,285),103,182,27,ink,600,en);txt('your hands',at(324,285),139,168,30,ink,600,en);
    txt('關門時勿強行進出',at(783,355),48,355,42,ink,700);
    txt('Please stay clear of',at(783,355),103,300,30,ink,600,en);txt('closing doors',at(783,355),139,204,30,ink,600,en);
  });
  // 外側門上緣的黃條（43、720 及 2024-03 側面照）。靠門縫是夾人圖，兩扇都不鏡像。
  const out=left=>label(1060,170,({c,box,txt})=>{
    const ink='#2b2618',x=left?40:236;
    box(0,0,1060,170,'#e9c22c');
    DEC8.icon(c,DEC8.man,left?862:14,8,180,154,700,600);
    txt('關門時勿強行進出',x,30,782,62,ink,700);
    txt('Please stay clear of closing doors',x,112,782,38,ink,600,en);
  });
  // 門縫兩側的「勿倚靠車門」
  const lean=label(300,376,({c})=>DEC8.lean(c,0,0,300,376,false));
  // 門楣左側：藏青色的人靠著門，外加紅色禁止圈。上面那張紅字告示讀不全，不畫。
  const noLean=label(300,300,({box,dot,line})=>{
    box(0,0,300,300,'#eeecea',8);box(5,5,290,290,null,6,'#b9a9a6',3);
    line('M64 214H196V250H64Z M176 44H200V250H176Z',navy);
    dot(140,66,19,navy);
    line('M122 92Q146 84 160 102L168 168L196 226H168L142 180L128 222H98L116 160L112 120L88 150L74 138Z',navy);
    dot(160,140,70,null,'#c3312b',13);line('M111 91L209 189',null,'#c3312b',13);
  });
  // 門扇內側的直式凹槽把手
  const grip=label(104,260,({box,metal})=>{
    box(0,0,104,260,'#77746e',52);box(4,4,96,252,metal(260,['#dedbd4','#a9a69f','#cfccc4']),48);
    box(24,24,56,212,'#33312f',28);box(32,34,40,180,metal(260,['#4b4946','#8a8780','#5a5753']),20);
  });
  // 門旁座椅下不鏽鋼箱的紅框小門。門上的小字讀不出來，留白。
  const hatch=label(480,300,({box,dot,metal})=>{
    box(0,0,480,300,'#b5211d',6);box(26,26,428,248,metal(300,['#b9b6af','#a19e98','#c6c3bc']),3);
    box(60,60,150,46,'#dcd9d3',2);dot(412,150,11,'#4d4b47');dot(64,240,7,'#6a6762');dot(416,240,7,'#6a6762');
  });
  // 17 無階門。按門口四角拉正到 1200×153，六字中心距約 138，英文四字群分開。
  const gap=label(1800,230,({box,txt,metal})=>{
    box(0,0,1800,230,metal(230,['#c4953c','#dcae58','#e5bf74']));
    [...'注意月台間隙'].forEach((v,i)=>txt(v,330+i*207,30,105,93,'#84282b',400));
    for(const [s,x,w] of [['Mind',287,120],['the',465,68],['platform',613,190],['gap',859,73]])
      txt(s,x*1.5,134,w*1.5,s==='platform'||s==='gap'?57:46,'#84282b',500,en);
  });

  // 51 車長開關面板。按鍵顏色分別取自中心 x=293、y=197/246/293。
  const sw=label(272,752,({box,dot,txt,pins,metal})=>{
    const steel=metal(752,['#525356','#656465','#b7aca5','#9d928f','#c2b7ad','#888684']);
    box(0,0,272,752,'#484540',12);box(6,5,260,739,steel,9);
    pins(25,24,222,695,12);pins(25,378,222,0,12);
    box(55,67,159,183,'#25282b',10);box(62,62,153,176,'#999b99',10);
    dot(136,149,54,'#17191a');dot(136,143,44,'#862a32');box(131,116,11,55,'#421420',4);
    txt('KEY SW',77,257,118,24,black,500,en);
    for(const [y,f,t,ch] of [[374,'#1a543e','OPEN','開'],[596,'#7b1f1e','CLOSE','關']]){
      dot(135,y+5,57,'#363635');dot(136,y,54,'#d3d5d2');dot(136,y,51,'#484748');dot(136,y,47,f);
      txt(t,t==='OPEN'?78:67,y+78,t==='OPEN'?83:99,25,black,500,en);txt(ch,171,y+76,24,28,black);
    }
  });
  // 31、50 在門楣右下方的指向牌
  const wash=left=>label(420,198,({box,txt,line})=>{
    box(0,0,420,198,paper,7);box(5,5,410,188,null,5,navy,4);
    txt('洗手間',28,19,363,112,navy,500);txt('Lavatory',left?209:20,139,188,44,navy,500,en);
    line(left?'M191 145H76V133L24 160L76 186V172H191Z':'M221 145H338V133L395 160L338 186V172H221Z',red);
  });
  // 新版「優先席 Priority Seat」（龍萊恩 2027-01-02 拍 EM714）。五個人形跟 EMU800 同一款公告圖樣，直接用那張；標題的字重、字距照這張照片排。
  const priority=label(727,363,({c,txt})=>priS8(c,0,0,727,363,()=>{
    [...'優先席'].forEach((v,i)=>txt(v,44+i*84.5,37,68,67,'#fff',500));
    txt('Priority Seat',318,59,357,59,'#fff',500,'"Noto Sans","Open Sans","Segoe UI",Arial,sans-serif');
  }));
  // 右邊的緊急把手貼紙（同一張照片，轉正成 720×900 逐點描）。左下角的小字是 7
  const handle=label(720,900,({box,dot,line,txt})=>{
    const ink='#1a2a66',hot='#a3211d';
    box(0,0,720,900,'#e9e7e0',18);box(11,8,698,880,null,12,ink,10);
    line('M158 25Q158 21 163 21H185Q190 21 190 26L219 371Q219 386 206 386H149Z M240 409V396Q241 382 262 380L586 351Q625 350 625 386V409Z','#1b2f80');
    box(147,409,424,250,null,0,ink,4);
    line('M296 536H231Q216 537 216 548Q216 560 231 560H296',null,ink,5);box(294,527,29,40,'#e9e7e0',3,ink,5);box(323,537,18,21,null,2,ink,4);dot(305,549,9,null,ink,5);
    line('M287 582V611Q288 627 302 627Q316 627 317 611V582M283 578Q302 589 321 575M228 567Q243 611 284 614',null,ink,5);
    line('M357 562L461 543L428 575L505 590H659L628 619L659 648H502L418 597L422 635Z',hot);
    txt('開',326,624,29,22,hot,700);
    txt('上下車門緊急紅色把手在椅子下',32,700,638,39,hot,600);
    const say=(s,y)=>{let x=0;const f='Verdana,"DejaVu Sans",Arial,sans-serif';for(const [t,at,w,up,low] of s)txt(t,at,y+(up?0:8),w,(up?27:19)+(low?8:0),hot,500,f)};
    say([['Red',92,67,1,0],['emergency',186,202,0,1],['handle',414,120,1,0],['for',566,49,1,0]],766);
    say([['entrance',36,160,1,0],['door',217,82,1,0],['is',325,27,1,0],['under',377,105,1,0],['the',505,57,1,0],['seat',587,75,1,0]],817);
    txt('7',24,856,15,17,ink,700,en);
  });
  // 31 的英文及 35 的中文互補反光處。
  const chain=label(588,276,({box,txt,pins})=>{
    box(0,0,588,276,'#e2dfd8',6);box(6,6,576,264,null,4,'#9c2b2b',4);
    pins(21,22,546,233,7);
    txt('車門故障時，請掛上安全',36,37,519,48,'#9c2b2b',500);
    txt('鏈條，以策安全',36,97,329,48,'#9c2b2b',500);
    txt('Hang on the safety chain , when',36,164,484,33,'#9c2b2b',500,en);
    txt('door is out of order',36,213,294,28,'#9c2b2b',500,en);
  });
  // 四種車的「緊急操作須知」（龍萊恩 2027-01-02 拍 EMC／EP／ET／EM 各一張，轉正成 1400×620 逐行量）。內文四張相同，車種字和平面圖各車不同。
  const kai='"DFKai-SB","BiauKai","TW-Kai","Noto Serif CJK TC",serif',vd='Verdana,"DejaVu Sans",Arial,sans-serif';
  // 座椅格 [左, 右, 格數]；t 是背對背橫椅中心；d 是車門中心；A/B/C 是 [圈心x, 圈心y, 點x, 點y…]
  const PLAN={
    EMC:{x:[366,1137],y:[120,247],s:[[376,440,3],[629,674,2],[735,780,2],[866,911,2],[973,1117,7]],d:[470,706,940],t:[586,821],A:[[513,185,513,138,513,232],[746,185,746,138,661,236],[894,185,894,138,894,232]],B:[985,183,985,134],C:[1160,183,1128,155]},
    EP:{x:[267,1124],y:[108,235],s:[[385,430,2],[490,535,2],[620,665,2],[727,770,2],[857,902,2],[963,1107,7]],d:[460,697,930],t:[577,812],A:[[504,175,504,127,504,222],[737,175,737,127,652,225],[886,175,886,127,886,222]],B:[973,170,973,122],C:[1150,173,1117,143]},
    ET:{x:[272,1125],y:[111,238],s:[[628,671,2],[732,775,2],[861,906,2],[966,1107,7]],d:[467,702,935],t:[817],A:[[572,175,572,127,572,222],[662,175,747,125,662,222],[889,173,889,126,889,220]],B:[977,171,977,124],C:[1148,229,1117,200]},
    EM:{x:[272,1127],y:[115,245],s:[[290,432,7],[496,540,2],[624,669,2],[730,774,2],[860,906,2],[966,1108,7]],d:[463,699,933],t:[581,815],A:[[509,181,509,135,509,229],[741,180,741,135,655,230],[888,184,888,137,888,231]],B:[421,178,421,226],C:[247,122,278,151]}
  };
  const notice=type=>label(1400,620,({c,box,dot,line,txt})=>{
    const ink='#1d2a66',thin='#7f8bb4',P=PLAN[type],[x0,x1]=P.x,[y0,y1]=P.y,bar=(x,y,w,h,f=ink)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
    box(0,0,1400,620,'#e6e6e3',14);box(7,11,1386,596,null,12,ink,5);
    // 標題：EP、ET、EM 後面多空一格，第二個橫槓不動
    const dx=type==='EMC'?-5:0;
    txt('通勤電聯車',290+dx,40,290,57,ink,500);txt('緊急操作須知',750-(type==='EMC'?8:0),40,353,57,ink,500);
    txt(type,type==='EMC'?609:616,49,type==='EMC'?110:70,45,ink,500,vd);bar(583+dx,71,17,5);bar(type==='EMC'?723:730,71,15,5);
    // 平面圖
    const cell=(x,y,w,h)=>{c.strokeStyle=thin;c.lineWidth=1.3;c.strokeRect(x,y,w,h)};
    c.strokeStyle=thin;c.lineWidth=1.6;
    if(type==='EMC'){line(`M1137 ${y0}H282Q247 142 247 184Q247 226 282 ${y1}H1137Z M282 ${y0}Q274 124 274 132V236Q274 244 282 ${y1}M274 128H360V240H274M376 ${y0}V168M376 199V${y1}M360 168H376M360 199H376`,null,thin,1.6)}
    else cell(x0,y0,x1-x0,y1-y0);
    line(`M${x0+6} ${y0+6}H${x1-6}M${x0+6} ${y1-6}H${x1-6}`,null,thin,1);
    // 兩端通道門
    for(const x of type==='EMC'?[x1]:[x0,x1]){const q=x===x0?1:-1;bar(x-(q>0?0:5),165,5,38,thin);cell(q>0?x:x-12,y0,12,44);cell(q>0?x:x-12,y1-44,12,44)}
    const w0=22.5;
    for(const top of[1,0]){
      for(const [l,r,n] of P.s){const w=(r-l)/n;for(let i=0;i<n;i++)cell(l+i*w,top?y0+10:y1-34,w,24)}
      for(const m of P.t){for(const u of[-1,0])for(const v of[0,1])cell(m+u*w0-(u?2:-2),top?y0+6+v*19:y1-44+v*19,w0,19);line(`M${m} ${top?y0:y1-46}v46`,null,thin,2)}
      for(const d of P.d){
        line(`M${d-26} ${top?y0+4:y1-4}H${d+26}M${d-20} ${top?y0-2:y1+2}H${d+20}`,null,thin,2);
        for(const k of[-1,1]){if(type==='ET'&&d===467){cell(d+k*31-3,top?y0+8:y1-32,6,24);continue}line(`M${d+k*28} ${top?y0+8:y1-32}q${k*9} 12 0 24`,null,ink,3)}
      }
    }
    if(type==='EP'){
      // 前端上下兩間廁所
      cell(273,y0+2,104,42);cell(327,y0+2,50,42);line('M276 114l14 8M280 141q20-20 40 0M290 118l10 8M334 114h26v8h-26zM330 130h34M330 138h34M336 122v20M358 122v20',null,ink,1.6);
      cell(273,y1-45,104,43);line('M322 190v43M273 211h49M343 205l18 14M351 203l16 20M345 224h26M322 220l12 10',null,ink,1.8);dot(338,222,5,null,thin,1.6);
    }
    if(type==='ET'){
      // 上面無障礙廁所（斜角），下面電氣室
      line('M275 114H408V168H313L275 153Z',null,thin,2);line('M290 124h16q8 0 8 7t-8 7h-16zM290 143h20M318 152a7 7 0 1 0 .1 0M376 120l24 22M384 116l8 30M374 136l20-12',null,ink,1.6);
      cell(278,203,69,35);line('M304 203v-16q16 0 17 16M338 203v-16q-16 0-17 16M350 206v27M354 232H426',null,thin,1.8);line('M541 113v24M541 212v24',null,thin,1.8);
      for(const y of[y0+6,y1-44])for(const v of[0,1])cell(586,y+v*19,w0,19);
      line(`M581 ${y0}v50M581 ${y1-48}v48`,null,thin,2);
    }
    const ring=(ch,x,y)=>{dot(x,y,14,'#e6e6e3',ink,3);txt(ch,x-6,y-7.5,12,15,ink,600,vd)};
    for(const [ch,L] of[['A',P.A],['B',[P.B]],['C',[P.C]]])for(const q of L){
      for(let i=2;i<q.length;i+=2){line(`M${q[0]} ${q[1]}L${q[i]} ${q[i+1]}`,null,ink,2.6);dot(q[i],q[i+1],5,ink);if(ch==='A')c.strokeStyle=ink,c.lineWidth=2,c.strokeRect(q[i]-8,q[i+1]-8,16,16)}
      ring(ch,q[0],q[1]);
    }
    // 英文照照片的右緣拉字距，字形本身不拉寬
    const say=(s,x,y,right)=>{c.save();c.font='500 21px '+vd;c.fillStyle=ink;c.strokeStyle=ink;c.lineWidth=.8;const w=right-x,m=c.measureText(s).width,n=s.length-1;
      if('letterSpacing' in c&&m<w){c.letterSpacing=(w-m)/n+'px';c.strokeText(s,x,y);c.fillText(s,x,y)}else{c.translate(x,y);c.scale(w/m,1);c.strokeText(s,0,0);c.fillText(s,0,0)}c.restore()};
    for(const [ch,y,l] of[
      ['A',297,[['position—entrance door emergency valve',304,558],['Open the cover under the seat, turn the red',334,638],['emergency handle for entrance door to 90 degrees',363,703],['and you can manually open the door.',390,534]]],
      ['B',409,[['position— safety chain',416,348],['Chain box is placed under the seat and in case',445,672],['the door malfunctions, Please hang the safety',472,643],['chain before train gets to move.',499,484]]],
      ['C',517,[['position—fire extinguisher',525,381],['Open the cover, remove the anchor band and',554,640],['pull out the extinguisher.',580,386]]]])
      {ring(ch,50,y);for(const [s,v,r] of l)say(s,80,v,r)}
    for(const [ch,y,l] of[
      ['A',301,[['位置—上下車門緊急閥',302,1057],['先打開椅子下之蓋子，再將「上下車門緊急',341,1325],['紅色把手」轉90度即可用「手動」開啟車門。',380,1368]]],
      ['B',418,[['位置—安全鏈條',419,966],['椅子下方安裝有鏈條箱，假如車門無法關閉',458,1325],['請在列車啟動前掛上鏈條以策安全。',496,1246]]],
      ['C',534,[['位置—滅火器',534,937],['打開滅火器箱外蓋及按鈕，即可取出使用。',573,1321]]]])
      {ring(ch,733,y);for(const [s,v,r] of l){c.save();c.font='500 27px '+tc;c.fillStyle=ink;c.textBaseline='alphabetic';const w=r-769;c.translate(769,v+10);c.scale(w/c.measureText(s).width,1);c.fillText(s,0,0);c.restore()}}
  });
  // 38 EMC705 和 53。兩端車號由編組決定。
  const cabTop=n=>label(1740,348,({box,dot,line,txt,pins})=>{
    const blue='#0e1842';
    box(1,61,450,241,'#e4d7c7',4,red,6);pins(20,78,411,207,7);
    txt('非工作人員',89,93,278,52,red,600);txt('請勿進入',117,161,224,52,red,600);
    txt('Staff only',145,235,168,46,red,500,en);
    box(460,4,967,340,'#d2d0c8',12,'#9b9891',4);pins(484,26,921,296,9);
    for(const x of[525,845])box(x,31,285,285,null,32,blue,9);
    for(const x of[546,564,582])box(x,216,10,36,blue);
    box(602,216,183,36,blue);
    line('M560 196Q594 152 574 136Q548 113 582 67Q573 103 595 122Q622 146 560 196M598 195Q624 154 607 135Q589 113 610 88Q603 113 625 129Q653 153 598 195',blue);
    line('M545 299L789 47',null,red,28);
    box(918,90,89,209,red,20);box(918,164,89,135,red);
    line('M948 90V66H1029L1060 56V93L1030 84H952Q902 84 886 125H877Q884 84 948 73Z',red);dot(950,58,14,null,red,7);
    line('M1223 300V152L1162 210V132L1248 45L1336 132V210L1275 152V300Z',blue);
    box(1435,9,298,326,'#e1e1df',45,blue,10);
    txt(String(n),1519,50,126,195,blue,700,serif);txt('car',1453,263,93,40,blue,700,serif);txt('車',1650,259,49,50,blue);
  });
  const cab=label(720,360,({box,txt,pins,metal})=>{
    box(0,0,720,360,metal(360,['#c0bbb3','#6d6560','#a49f9b','#5c5a57']),12);
    box(55,41,610,277,paper,0,navy,5);pins(32,40,654,277,11);
    txt('駕駛室',110,74,507,142,navy,500);txt('Driver Cab',188,241,343,55,navy,500,en);
  });
  const cabWarn=label(680,440,({box,dot,txt})=>{
    box(0,0,680,440,'#e5d6cf',9,red,7);
    dot(82,94,54,'#ab0d09');box(42,85,80,18,'#fff9ee');
    txt('請勿進入駕駛室',155,55,494,68,red,500,'"DFKai-SB","BiauKai","Noto Serif CJK TC",serif');
  });
  const num=label(684,141,({box,txt,pins},value)=>{
    box(0,0,684,141,'#171616',5);
    if(value)txt(String(value),49,18,586,104,'#b2b0ae',400,en);
    pins(18,70,648,0,7);
  });
  // ---- 龍萊恩 2027-01-02 的車內設備近照：EP722、ET714、EM714 ----
  const hot='#a3262a',ink='#1b2561',pin=(p,...L)=>{for(const [x,y,r] of L){p.dot(x,y,r,'#5f5b55');p.dot(x-r*.15,y-r*.2,r*.8,'#c9c7c0');p.dot(x,y,r*.38,'#3b3936')}};
  const four=(p,w,h,m,r)=>pin(p,[m,m,r],[w-m,m,r],[m,h-m,r],[w-m,h-m,r]);
  // 對講機面板。on 是 ET714 那台：通話指示燈紅、呼叫指示燈綠都亮著；EP722、EM714 沒亮
  const panel=on=>label(640,800,p=>{
    const {box,dot,txt}=p;
    box(0,0,640,800,'#8d8a82',26);box(3,2,634,793,'#cbc9bf',24);four(p,640,800,33,16);
    for(let j=0;j<7;j++){const n=j?6*j:1;for(let i=0;i<n;i++){const a=i*Math.PI*2/n;dot(320+22*j*Math.sin(a),264+22*j*Math.cos(a),8,'#25241f')}}
    txt('通話指示燈',112,449,146,26,ink,600);txt('呼叫指示燈',380,452,146,26,ink,600);
    for(const [x,f,g] of[[186,on?'#ff3b58':'#8e2b3a','#ffc1cb'],[453,on?'#8fe22c':'#4f7d2e','#efffc2']]){dot(x,512,18,'#55524c');dot(x-2,509,15,'#bdbab2');dot(x,512,10,f);if(on)dot(x-3,509,4,g)}
    for(let i=0;i<7;i++)dot(320+(i?13*Math.sin(i*1.047):0),561+(i?13*Math.cos(i*1.047):0),4.6,'#25241f');
    box(411,587,84,84,'#6e6b63',3);box(415,591,76,76,'#1e1a18',2);box(431,on?601:605,46,46,on?'#e0392b':'#7c2223',3);box(435,on?605:609,38,14,on?'#f4705e':'#93393a',2);
    txt('呼叫鈕',411,692,84,28,ink,600);
  });
  const icName=label(900,300,p=>{
    p.box(0,0,900,300,'#e3e2dc',26);p.box(62,17,774,258,null,16,ink,11);pin(p,[29,148,18],[862,148,18]);
    [...'緊急對講機'].forEach((v,i)=>p.txt(v,106+i*149,50,92,104,ink,600));p.txt('Emergency',142,184,318,62,ink,700,en);p.txt('Intercom',500,184,250,50,ink,700,en);
  });
  // 紅框步驟牌。最下面「本車車號」跟著編組改
  const step=label(1000,760,(p,value)=>{
    const {c,box,dot,line,txt}=p;
    box(0,0,1000,760,'#e4e1db',16);box(14,12,972,728,null,12,hot,7);four(p,1000,760,52,21);
    txt('緊急時請按鈕與司機員連絡',188,48,620,56,hot,600);
    txt('In case of emergency, use the emergency',188,110,594,30,hot,400,en);txt('intercom to contact the driver.',188,148,428,28,hot,400,en);
    txt('1',92,208,34,82,hot,400,vd);txt('2',462,208,52,84,hot,400,vd);
    // 按鈕的手、對講機和說話的人
    box(182,238,58,58,hot);box(198,254,22,40,'#e4e1db');
    line('M203 262Q203 250 212 250Q221 250 221 262V322Q232 312 241 323Q252 313 262 325Q276 317 288 329L286 380Q284 400 272 412H206Q196 392 180 374Q160 350 172 344Q184 340 203 362Z','#e4e1db',hot,5);
    box(532,302,100,116,null,7,hot,4);line('M588 366l15 15l-15 15l-15-15zM612 358v28M600 365l24 14M600 379l24-14',null,hot,3.4);
    line('M680 362q-22 26 0 52M704 368q-16 20 0 40',null,hot,4);
    line('M716 392Q702 380 720 366L712 344Q708 296 752 284Q800 278 824 312Q844 348 822 388Q806 412 776 414Q742 420 732 402ZM716 380q16 2 24-8M730 300Q722 322 736 338Q760 300 800 300',null,hot,4);dot(746,352,6,hot);
    txt('按下按鈕',150,438,160,38,hot,600);txt('Press the button',112,484,236,34,hot,400,en);
    txt('綠燈亮起後，與司機員連絡',466,438,474,42,hot,600);txt('When the green light is on,',466,488,384,34,hot,400,en);txt('contact the driver',466,530,252,28,hot,400,en);
    txt('本車車號',272,612,188,48,hot,600);txt('Car No.',346,664,112,28,hot,400,en);dot(490,640,5,hot);dot(490,668,5,hot);
    if(value)txt(String(value),522,630,164,48,hot,500,vd);
  });
  const alarm=label(1200,760,({box,txt})=>{
    box(0,0,1200,760,'#e9e9e6',18);box(14,12,1170,728,null,6,ink,8);
    txt('警鈴響起或需要服務時，',78,58,1032,80,ink,500,kai);
    [...'敬請旅客通報服務員'].forEach((v,i)=>txt(v,76+i*122.5,162,70,78,ink,500,kai));
    txt('(',74,276,22,82,ink,400,serif);txt('可撥打',128,276,292,78,ink,500,kai);txt('02-2314-7808',450,282,516,68,ink,400,serif);txt(')',992,276,22,82,ink,400,serif);txt('或',1046,276,78,78,ink,500,kai);
    txt('傳送簡訊至',76,388,442,78,ink,500,kai);txt('0921-765125',542,396,474,68,ink,400,serif);txt('。',1066,424,30,30,ink,500,kai);
    txt('When hearing the alarm,please inform',76,508,1046,50,ink,400,vd);txt('the train crew (call 02-2314-7808) ,or',76,582,1046,50,ink,400,vd);txt('send short messages to 0921-765125.',78,656,1038,50,ink,400,vd);
  });
  const give=label(600,480,({box,txt})=>{
    box(0,0,600,480,'#eceae5',22);box(22,18,552,430,null,8,ink,14);
    ['禮讓輪椅','旅客使用'].forEach((l,j)=>[...l].forEach((v,i)=>txt(v,52+i*132,54+j*142,102,112,ink,600,kai)));
    txt('Please give priority to',62,328,462,44,ink,600,en);txt('wheelchair passengers',62,380,476,42,ink,600,en);
  });
  const wheel=label(600,600,({box,dot,line})=>{
    const w='#f0f0ec';box(0,0,600,600,'#1d3f8f',18);dot(223,94,46,w);
    line('M222 178V322Q224 340 246 340H388L448 490M240 252H362',null,w,0);
    for(const [d,l] of[['M224 182L236 328H392L446 486',62],['M246 251H358',34]]){line(d,null,w,l)}
    line('M192 268A140 140 0 1 0 398 466',null,w,26);
  });
  const breakTag=label(900,560,p=>{
    p.box(0,0,900,560,'#e6e3de',8);p.box(8,8,884,544,null,6,hot,7);four(p,900,560,44,17);
    p.txt('緊急時打破此蓋',112,80,676,112,hot,500);p.txt('取出破窗器使用',112,222,676,112,hot,500);
    p.txt('Breaking the cover for using the',60,358,600,48,hot,400,en);p.txt('window-break tool in case of emergency',60,424,752,48,hot,400,en);
  });
  // 破窗器盒的窗內：紅色破窗器、黑錘頭、繃著的透明膜。四周不鏽鋼框是立體的
  const hammer=label(440,850,({box,dot,line,metal})=>{
    box(0,0,440,850,metal(850,['#55534f','#6d6a66','#5b5955','#67645f']));
    line('M8 18L120 20L134 76L96 70L50 40L8 30Z','#15140f');line('M122 22L288 52Q312 60 304 92L292 142L262 138Q244 200 262 232L264 364H178L172 170Q176 110 110 74Z','#c8301d');
    line('M76 358H240Q266 360 266 388V716Q264 750 236 752H96Q56 744 54 716V392Q58 360 76 358ZM112 386Q98 386 98 400V722Q100 734 112 734H168V386Z','#c52d20');
    line('M168 560q14 12 0 30q14 12 0 30q14 12 0 30q14 12 0 30q14 12 0 30V734H264V560Z','#d43a27');for(let i=0;i<7;i++)box(182,566+i*25,70,8,'#96211a',4);
    dot(240,206,45,'#67776b');dot(238,204,41,'#9db0a1');line('M214 256L232 258L214 480L226 626L206 624L194 480Z','#ff8d78');
    for(const [d,a] of[['M14 30L36 34L200 402L180 420Z',.32],['M402 30L416 40L222 428L204 420Z',.26],['M182 440L198 448L72 822L10 830L8 806L44 790Z',.34],['M14 160L40 380L32 560L6 720Z',.3],['M434 220L412 380L430 640Z',.22],['M312 306L326 300L324 420L296 440Z',.4],['M300 500Q318 560 332 528L330 552Q312 580 298 520Z',.5],['M268 470Q300 620 346 650Q366 640 352 560L360 640Q360 668 340 660Q288 630 262 490Z',.35]])line(d,'rgba(244,246,244,'+a+')');
  });
  const bell=label(450,700,({box,dot,line,txt,metal})=>{
    box(0,0,450,700,metal(700,['#5e0a10','#8a1018','#a0141c','#7d0d15','#4f070c']),44);
    box(126,54,304,50,'rgba(255,240,240,.62)',12);line('M254 104V76Q254 54 278 54Q302 54 302 76V104Z','#5e0a10');
    dot(276,230,68,'#2a2226');dot(276,230,54,'#57474e');line('M222 222Q232 176 276 176Q320 176 330 222L302 218Q276 190 250 218ZM222 240Q232 284 276 284Q320 284 330 240L302 246Q276 270 250 246Z','#15100f');
    box(216,332,122,54,'#ddd9d6',6);
  });
  const bellTag=label(440,240,({box,txt})=>{
    box(0,0,440,240,'#e9e6e1',4);txt('緊急警報器',22,34,396,86,hot,600,kai);txt('Emergency Alarm',26,150,388,48,hot,600,serif);
  });
  const linger=label(900,590,({box,txt})=>{
    box(0,0,900,590,'#e2dfdb',26);box(26,28,852,534,null,10,hot,15);
    txt('請勿在車廂',88,112,722,132,hot,500);txt('間通道佇留',88,278,718,132,hot,500);txt('Do Not linger on the gateway.',88,438,726,54,hot,400,vd);
  });
  // 夾手：藍門框、紅色爆炸、藍色手掌
  const pinch=label(900,660,({box,line,txt})=>{
    const blue='#1c3f97',r='#c5291f';
    box(0,0,900,660,'#e4e0da',30);box(56,56,776,552,null,60,r,11);
    box(188,74,142,410,blue);line('M288 102L322 194L398 160V220L346 258V360L402 404L338 384L304 466L270 386L222 390L246 338L150 282L246 258L214 172L278 190Z',r);
    line('M332 226Q316 210 344 208H506L440 184Q428 160 458 158L640 206H706V340H640L600 362H344Q318 356 332 340Q312 330 332 314Q312 298 334 284Q310 262 332 252Z',blue);
    for(const y of[246,286,326])box(394,y-4,96,9,'#e4e0da',4);
    txt('小心門縫',418,384,362,62,r,400);txt('Beware of',446,466,306,40,r,600,vd);txt('the gap',450,530,232,50,r,600,vd);
  });
  const hv=label(900,560,p=>{
    const k='#221f1a';p.box(0,0,900,560,'#d9bd1d',26);p.box(20,30,848,498,null,16,k,15);
    p.txt('注',180,102,92,94,k,500);p.txt('意',608,92,98,104,k,500);p.line('M478 76L348 206L438 204L410 320L540 190L450 192Z',hot);
    pin(p,[74,274,24],[808,274,24]);p.txt('高壓電危險',150,340,594,100,k,500);p.txt('Danger! High Voltage',112,448,676,56,k,400,vd);
  });
  const acTag=label(900,340,p=>{
    p.box(0,0,900,340,'#e3e2dd',40);p.box(38,38,826,266,null,18,'#1c2f85',14);pin(p,[88,158,26],[806,164,26]);
    p.txt('冷氣配電盤',214,80,474,82,'#1c2f85',500);p.txt('AC.',152,218,92,50,'#1c2f85',400,en);p.txt('Control',308,218,208,50,'#1c2f85',400,en);p.txt('Panel',580,218,166,50,'#1c2f85',400,en);
  });
  // 冷氣配電盤的 6×2 指示燈。亮燈照 EM714 當時：電源、送風、兩台的 2 號壓縮機
  const lamps=label(1500,560,({c,box,dot,line,txt})=>{
    box(0,0,1500,560,'#4c4a45',10);box(40,14,1440,500,'#9b978e',6);box(40,514,1440,30,'#35332f');
    const T=[['電源','',0,1],['壓縮機運轉','NO:1-1',1,0],['壓縮機運轉','NO:1-2',1,1],['高低壓故障','NO:1-1',0,0],['高低壓故障','NO:1-2',0,0],['電熱','NO:1',1,0]],
     U=[['送風','',1,1],['壓縮機運轉','NO:2-1',1,0],['壓縮機運轉','NO:2-2',1,1],['高低壓故障','NO:2-1',0,0],['高低壓故障','NO:2-2',0,0],['電熱','NO:2',1,0]];
    const X=[102,332,564,796,1027,1256,1480];box(102,198,1378,128,'#c9c6bd');
    for(const x of X)box(x-1.5,198,3,128,'#45423c');for(const y of[198,262,326])box(102,y-1.5,1378,3,'#45423c');
    [[T,100,201],[U,404,265]].forEach(([L,y,v])=>L.forEach(([zh,no,green,on],i)=>{
      const m=(X[i]+X[i+1])/2-9;
      if(no)txt(no,m-26,v+5,56,15,'#33302b',500,'"DejaVu Sans Mono",monospace');
      if(zh.length===2){const u=no?26:16;txt(zh[0],X[i]+42,v+u,28,28,'#33302b',500);txt(zh[1],X[i+1]-68,v+u,28,28,'#33302b',500)}else txt(zh,X[i]+28,v+26,134,30,'#33302b',500);
      dot(m,y+5,78,'#2a2825');dot(m,y,76,green?'#0d3a24':'#3e0a0c');dot(m-3,y-1,66,on?green?'#12d63c':'#f0543f':green?'#0b4e2e':'#6c0d12');
      if(on){const g=c.createRadialGradient(m-3,y,4,m-3,y,66);g.addColorStop(0,green?'rgba(225,255,228,.95)':'rgba(255,214,190,.9)');g.addColorStop(.42,green?'rgba(70,255,104,.5)':'rgba(255,120,84,.5)');g.addColorStop(1,'rgba(0,0,0,0)');dot(m-3,y,66,g)}
      else line(`M${m-40} ${y-36}Q${m-4} ${y-64} ${m+34} ${y-42}`,null,'rgba(255,255,255,.16)',7);
    }));
  });
  const amp=label(900,480,p=>{
    p.box(0,0,900,480,'#e4e3de',8);p.box(10,10,880,460,null,8,ink,10);four(p,900,480,46,20);
    [...'廣播器'].forEach((v,i)=>p.txt(v,112+i*268,88,162,158,ink,500));p.txt('Power Amplifier',104,304,700,92,ink,400,vd);
  });
  // 溫控器。時間和溫度照拍照當下，不會動
  const temp=label(600,1000,({box,dot,line,txt})=>{
    const k='#22261f',seg='"DejaVu Sans Mono","Courier New",monospace';
    box(0,0,600,1000,'#cbc8be',26);box(28,24,546,930,null,20,'#aeaba1',5);box(34,146,266,682,'#8f9788',4);
    txt('22',66,242,130,130,k,500,seg);txt('.3c',200,322,92,52,k,500,seg);txt('1405',150,476,142,64,k,500,seg);
    txt('王牌冷氣',332,202,208,46,'#3f6d95',600);for(const y of[378,490,602]){dot(444,y,44,null,k,8);box(392,y-8,22,16,'#cbc8be')}line('M430 424h28l-14 12zM430 548h28l-14-12z',k);
    txt('國祥冷凍機械股份有限公司',50,860,460,34,'#4b4a45',600);txt('服務電話:(03)397-2271',50,900,460,30,'#4b4a45',600);
  });
  // 身高尺：上段全票、下段半票，各一條紅線（1.5 m、1.15 m）。EP722 照片
  const ruler=label(80,970,p=>{
    p.box(0,0,80,970,'#e2e1dc',5);pin(p,[40,24,10],[38,486,10],[38,950,10]);const q='#1f2c8a';
    [...'全票'].forEach((v,i)=>p.txt(v,17,38+i*56,48,50,q,600));p.txt('ADULT',8,164,64,16,q,600,en);p.txt('TICKET',6,186,68,16,q,600,en);p.box(0,213,80,7,'#c2272d');
    [...'半票'].forEach((v,i)=>p.txt(v,17,744+i*56,48,50,q,600));p.txt('CHILDREN',5,868,70,13,q,600,en);p.txt('TICKET',7,889,66,16,q,600,en);p.box(0,918,80,7,'#c2272d');
  });
  // 溫控器旁的資產貼紙。條碼只畫樣子，掃不出東西
  const qr=label(300,310,({c,box,txt},value)=>{
    box(0,0,300,310,'#f1f1ee',12);if(value)txt(String(value),68,30,166,28,'#1b1b1b',700,en);
    const r=rnd8(45);c.fillStyle='#1b1b1b';for(let j=0;j<21;j++)for(let i=0;i<21;i++)if(r()>.5)c.fillRect(66+i*8,92+j*8,8,8);
    for(const [x,y] of[[66,92],[178,92],[66,204]]){box(x-4,y-4,64,64,'#f1f1ee');box(x,y,56,56,'#1b1b1b');box(x+8,y+8,40,40,'#f1f1ee');box(x+16,y+16,24,24,'#1b1b1b')}
  });
  const carNo=n=>label(330,345,p=>{
    const q='#1c3a86';p.box(0,0,330,345,'#e9e9e6',34);p.box(6,6,318,333,null,30,q,7);four(p,330,345,34,8);
    p.txt(String(n),112,48,124,200,q,700,serif);p.txt('car',18,256,98,50,q,700,serif);p.txt('車',248,252,58,64,q,500,kai);
  });
  const wcLamp=label(350,400,p=>{
    const {c,box,line,dot,metal}=p;box(0,0,350,400,metal(400,['#8f8c86','#b9b6ae','#807d77','#a5a29a']),18);four(p,350,400,26,11);
    box(48,48,260,294,'#a9b0f2',16);const g=c.createRadialGradient(176,190,10,176,190,170);g.addColorStop(0,'#eef0ff');g.addColorStop(1,'rgba(170,172,246,0)');box(48,48,260,294,g,16);
    dot(112,100,20,'#2f49c8');line('M84 128H140L154 210L142 214L132 164V296H116V220H108V296H92V164L82 214L70 210Z','#2f49c8');
    dot(240,100,20,'#ef5f97');line('M222 128H258L282 206L270 212L256 168L274 246H254V296H244V246H236V296H226V246H206L224 168L210 212L198 206Z','#ef5f97');
  });
  return {stripL:strip(true),stripR:strip(false),outL:out(true),outR:out(false),lean,hatch,grip,noLean,gap,switch:sw,washL:wash(true),washR:wash(false),priority,handle,chain,noticeEMC:notice('EMC'),noticeEP:notice('EP'),noticeET:notice('ET'),noticeEM:notice('EM'),cabTop1:cabTop(1),cabTop8:cabTop(8),cab,cabWarn,num,intercom:panel(false),intercomOn:panel(true),icName,step,alarm,give,wheel,breakTag,hammer,bell,bellTag,linger,pinch,hv,acTag,lamps,amp,temp,ruler,qr,carNo2:carNo(2),carNo7:carNo(7),wcLamp};
})();
