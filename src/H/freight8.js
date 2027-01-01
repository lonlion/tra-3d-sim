// 行包車共用：客車轉向架、台鐵標誌。三型行包車（45PBK10500、45PBK32850、45MBK80000）在 freight9.js
{const{K,def,wheelset,coupler,airgear,pipe,word,run,ART,cell,W,IRON,DARK,TYPES,fit,shd}=FRT;
 // 客車轉向架：側梁兩端低、中間外掛枕簧，軸箱旁兩個圈簧（TR-41 外形照 MBK80008，細部推測）
 const bogieP=(k,d,z,o={})=>{const c=o.c||0x4d4a42,a=1.05;if(o.lo){for(const s of[-1,1])k.Y('x',-.64,.43,z+s*a,.43,1.28,0x3a3733,9,3);for(const e of[-1,1])k.B(e*.95,e*1.08,.42,.78,z-1.55,z+1.55,c);return}
  for(const s of[-1,1])wheelset(k,z+s*a,{r:.43,wc:0x46433e});
  for(const e of[-1,1]){k.at(z).X([[-1.6,.62],[-1.6,.8],[-.75,.84],[-.55,.72],[.55,.72],[.75,.84],[1.6,.8],[1.6,.62],[.7,.62],[.5,.5],[-.5,.5],[-.7,.62]],[],e*.94,e*1.06,c,0x3a3833);k.at(0);
   for(const s of[-1,1]){k.Y('x',e*.9,.43,z+s*a,.13,e*.22,c,10,2);k.B(e*.94,e*1.06,.3,.62,z+s*a-.13,z+s*a+.13,c);for(const t of[-.27,.27]){k.Y('y',e*1.0,.3,z+s*a+t,.06,.34,0x2a2826,8,0);for(let i=0;i<5;i++)d.Y('y',e*1.0,.3+i*.062,z+s*a+t,.085,.035,0x59564e,9,3,.085)}k.B(e*.93,e*1.07,.26,.3,z+s*a-.38,z+s*a+.38,c)}
   k.Y('y',e*1.12,.32,z,.17,.34,0x55524a,12,3);for(let i=0;i<4;i++)d.Y('y',e*1.12,.2+i*.05,z,.15,.03,0x6a675e,10,3,.15);k.B(e*.95,e*1.28,.66,.74,z-.24,z+.24,c);k.B(e*1.0,e*1.26,.14,.2,z-.5,z+.5,c);for(const s of[-1,1])d.R([e*1.2,.17,z+s*.46],[e*1.15,.74,z+s*.4],.05,c)}
  k.B(-1.1,1.1,.45,.7,z-.2,z+.2,IRON)};
 // 台鐵標誌：照樣子重畫的近似圖（上下兩個半圓環、中間鋼軌斷面）
 const tra=(h,c)=>cell('tra'+h+c,h,h,g=>{g.scale(h,h);g.strokeStyle=c;g.fillStyle=c;g.lineWidth=.085;g.beginPath();g.arc(.5,.5,.44,Math.PI*1.03,Math.PI*1.47);g.stroke();g.beginPath();g.arc(.5,.5,.44,Math.PI*1.53,Math.PI*1.97);g.stroke();g.beginPath();g.arc(.5,.5,.44,0,Math.PI);g.stroke();g.fillRect(.06,.37,.88,.075);g.fillRect(.06,.52,.88,.075);g.fillRect(.34,.14,.32,.1);g.fillRect(.45,.22,.1,.52);g.beginPath();g.moveTo(.45,.68);g.lineTo(.55,.68);g.lineTo(.78,.8);g.lineTo(.22,.8);g.fill()});
 Object.assign(FRT,{bogieP,tra});
}
