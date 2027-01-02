// ===== 主選單：模式 → 路線 → 列車 → 出發 =====
{const M=$('menu'),TT_={home:'',line:'選路線',train:'選列車',go:'出發準備',set:'設定',help:'操作說明',src:'資料來源',log:'運轉紀錄'};let mode='svc',fil='全部',ret='home',Lcache={};
const COL={對號:'#d8432b',區間快:'#1f9a55',區間:'#2a6fc9',迴送:'#7b5ea7',貨物:'#6d5a45'},FN={對號:'自強・莒光',區間快:'區間快',區間:'區間車',迴送:'客迴',貨物:'貨物'},LC={north:'#186b7d',sea:'#127db6',cheng:'#745193',south:'#2a6fc9',southlink:'#0f9aa8',taitung:'#1f9a55',suao:'#b0762a'};
const STR={north:['基隆','臺北','桃園','新竹','苗栗','臺中','彰化'],sea:['基隆','臺北','竹南','通霄','大甲','沙鹿','彰化'],cheng:['追分','成功'],south:['彰化','斗六','嘉義','臺南','高雄','屏東','枋寮'],southlink:['枋寮','大武','金崙','知本','臺東'],taitung:['臺東','玉里','花蓮','宜蘭','八堵','臺北','南樹林'],suao:['蘇澳','宜蘭','瑞芳','臺北','南樹林']};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),im=k=>window.UIP&&UIP[k]?'url('+UIP[k]+')':'';
const NM=L=>L.name.split('｜')[0].replace(/（.*/,'');
const go=p=>{if(['set','help','src','log'].includes(p)){if(!['set','help','src','log'].includes(M.dataset.p))ret=M.dataset.p;}
  M.dataset.p=p;$('nTtl').textContent=TT_[p];$('nMain').scrollTop=0;const o=['line','train','go'],i=o.indexOf(p);for(const li of $('nStp').children){const j=o.indexOf(li.dataset.g);li.className=j===i?'on':j>i?'no':'';}
  if(p==='line')lines();if(p==='train')cars();if(p==='go')ready();if(p==='log')logs();if(p==='home')cont();};
const back=()=>{const p=M.dataset.p;go({line:'home',train:'line',go:'train'}[p]||ret);};
// loadLine 先改 CUR，成功後才完成 3D 切線。失敗後重試不能只憑 CUR 跳過。
let lineReady=true;
const setLine=(l,d)=>{
  if(lineReady&&selLine.value===l&&(selDir.value||'f')===d&&CUR.id===lineId()&&!selSvc.value)return;
  lineReady=false;
  selLine.value=l;fillDir();selDir.value=d;blkRowUpd();
  loadLine(lineId());demoReset();fillSvc();fillFrom();
  lineReady=true;
};
function list(id){if(Lcache[id])return Lcache[id];const A=[];for(const r of TT){if(!r[5].split(';').some(q=>q.split(':')[0]===id))continue;const sv=SVC.find(x=>x.no===r[0])||ttGet(r[0]),st=sv&&svcStops(sv);if(!st)continue;const a=st[0],b=st[st.length-1];A.push({no:r[0],cat:r[1],tr:sv.train,lab:sv.label.replace(/（.*/,''),nt:(r[2].match(/（([^（）]*(?:行駛|停駛)[^（）]*)）/)||[])[1]||'',a,b,n:st.length-1,od:r[4]});}
  for(const sv of SVC)if(sv.seg[id]&&!A.some(x=>x.no===sv.no)){const st=svcStops(sv);if(st)A.push({no:sv.no,cat:sv.cat,tr:sv.train,lab:sv.label.replace(/（.*/,''),nt:'',a:st[0],b:st[st.length-1],n:st.length-1,od:sv.od});}
  return Lcache[id]=A.sort((x,y)=>x.a.dep%86400-y.a.dep%86400);}
function lines(){$('nLines').innerHTML=Object.keys(STR).map(l=>{const L=LINES[l],S=L.sta,km=TRAKm.distance(S),a=S[0][0],b=S[S.length-1][0],on=d=>selLine.value===l&&(selDir.value||'f')===d;
    return '<article class="nL" style="--c:'+LC[l]+'"><div class="ph" style="background-image:'+im('l_'+l)+'"><b>'+NM(L)+'</b></div><ol class="nStr">'+STR[l].map(n=>'<li>'+n+'</li>').join('')+'</ol><p>'+km.toFixed(1)+' 公里・'+S.length+' 站</p><div class="nDir"><button type="button" data-l="'+l+'" data-d="f" aria-pressed="'+on('f')+'">往'+b+'<small>逆行　'+a+' → '+b+'</small></button><button type="button" data-l="'+l+'" data-d="r" aria-pressed="'+on('r')+'">往'+a+'<small>順行　'+b+' → '+a+'</small></button></div></article>';}).join('');}
const T5=t=>fmtT(t).slice(0,5);
function cars(){const C=$('nCars'),F=$('nFil');C.className=mode==='free'?'fr':'';
  if(mode==='free'){F.style.display='none';C.innerHTML=[...selTrain.options].filter(o=>o.value!=='chukuangge'||1).map(o=>{const[a,b]=o.textContent.split('｜'),p=/^(太魯閣|普悠瑪|柴聯)/.test(a)?a.split(' ').reverse():a.split(' '),c=/^區間快/.test(a)?'區間快':/^(區間|普通)/.test(a)?'區間':/^貨/.test(a)?'貨物':'對號';return '<button type="button" class="nT" data-t="'+o.value+'"'+(o.disabled?' disabled':'')+' style="--c:'+COL[c]+'"><span class="im" style="background-image:'+im(o.value)+'"></span><span class="tx"><span class="n">'+esc(p.slice(1).join(' ')||p[0])+'</span><span class="o">'+esc(p.length>1?p[0]:'')+(b?(p.length>1?'・':'')+esc(b):'')+'</span></span></button>';}).join('');return;}
  const A=list(CUR.id),cs=['全部',...Object.keys(FN).filter(c=>A.some(x=>x.cat===c))];if(!cs.includes(fil))fil='全部';F.style.display='';F.innerHTML=cs.map(c=>'<button type="button" data-c="'+c+'" aria-pressed="'+(c===fil)+'">'+(FN[c]||c)+' '+(c==='全部'?A.length:A.filter(x=>x.cat===c).length)+'</button>').join('');
  const L=fil==='全部'?A:A.filter(x=>x.cat===fil);C.innerHTML=L.map(x=>'<button type="button" class="nT" data-no="'+x.no+'" style="--c:'+COL[x.cat]+'"><span class="im" style="background-image:'+im(x.tr)+'"></span><span class="tx"><span class="n">'+x.no+'<small>'+esc(x.lab)+'</small></span><span class="r"><b>'+T5(x.a.dep)+'</b> '+x.a.st.n+' → <b>'+T5(x.b.arr)+'</b> '+x.b.st.n+'</span><span class="o">停 '+x.n+' 站'+(x.nt?'・'+esc(x.nt):'')+'・全程 '+esc(x.od)+'</span></span></button>').join('')||'<p class="nEm">這個方向沒有這種車。</p>';
  // 先捲到現在時間附近的班次
  const d=new Date,now=d.getHours()*3600+d.getMinutes()*60,i=L.findIndex(x=>x.a.dep%86400>=now);if(i>1){const e=C.children[i];if(e)$('nMain').scrollTop=Math.max(0,e.offsetTop-$('nFil').offsetHeight-8);}}
function pick(no){let sv=SVC.find(x=>x.no===no);if(!sv){sv=ttGet(no);if(!sv)return;SVC.push(sv);}
  if(![...selSvc.options].some(o=>o.value===no)){const o=document.createElement('option');o.value=no;o.textContent=no;selSvc.append(o);}
  selSvc.value=no;svcApply();go('go');}
// ---- 運轉紀錄 ----
const LB=id=>{const L=LINES[id.split('~')[0]],S=L.sta;return[NM(L),/~r$/.test(id)?S[0][0]:S[S.length-1][0]]},dt=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return(d.getMonth()+1)+'/'+d.getDate()+' '+z(d.getHours())+':'+z(d.getMinutes())},hm=s=>s>=3600?(s/3600|0)+' 小時 '+((s%3600)/60|0)+' 分':Math.max(1,Math.round(s/60))+' 分鐘',rn=r=>(r.no?r.no+' 次　':'')+r.nm,wh=r=>r.ok?'開完':'開到 '+r.at+(r.dp>150&&r.nx?'～'+r.nx+' 之間':' 站');
let lgM='',lgA='',lgT='';
function cont(){const r=rlLoad().runs.find(x=>x.sv&&!x.ok),b=$('nCon');b.style.display=r?'':'none';if(r){b.dataset.r=r.id;b.innerHTML='<b>接著開</b><span>'+esc(rn(r))+'　'+esc(r.a)+' → '+esc(r.b)+'<small>'+esc(wh(r))+'・'+dt(r.u)+'</small></span>'}}
function logs(){const L=rlLoad(),R=L.runs,km=R.reduce((a,r)=>a+(+r.km||0),0),se=R.reduce((a,r)=>a+(+r.s||0),0),ok=R.filter(r=>r.ok).length;
  const bar=Object.keys(STR).map(l=>['','~r'].map(x=>{const n=LINES[l].sta.length,S=L.seen[l+x]||{},k=LINES[l].sta.filter(s=>S[s[0]]).length,[a,b]=LB(l+x);return'<li style="--c:'+LC[l]+'"><span>'+esc(a)+'　往'+esc(b)+'</span><i><u style="width:'+(k/n*100).toFixed(1)+'%"></u></i><b>'+k+'／'+n+' 站</b></li>'}).join('')).join('');
  $('nLog').innerHTML='<div class="lgS"><div><b>'+km.toFixed(km<100?1:0)+'</b>公里</div><div><b>'+(se/3600).toFixed(1)+'</b>小時</div><div><b>'+R.length+'</b>趟</div><div><b>'+ok+'</b>趟開完</div></div>'+(lgM?'<p class="lgM" role="status">'+esc(lgM)+'</p>':'')+'<h2>開過的車</h2>'+(R.length?'<ul class="lgR">'+R.map(r=>'<li><div><b>'+esc(rn(r))+'</b><span>'+esc(r.a)+' → '+esc(r.b)+'　'+esc(wh(r))+'</span><small>'+dt(r.d)+'・'+(+r.km||0).toFixed(1)+' km・'+hm(+r.s||0)+'・得分 '+(+r.sc||0)+(r.rk?'・評價 '+esc(r.rk):'')+'</small></div>'+(r.sv&&!r.ok?'<button type="button" class="go" data-r="'+esc(r.id)+'">接著開</button>':'')+'<button type="button" class="x" data-x="'+esc(r.id)+'" aria-label="刪除這筆">'+(lgA===r.id?'確定刪':'✕')+'</button></li>').join('')+'</ul>':'<p class="nEm">還沒有紀錄。開車超過 300 公尺就會自動記下來，中途離開也能回來接著開。</p>')+'<h2>走過的車站</h2><ul class="lgB">'+bar+'</ul><h2>換手機、換電腦</h2><p>紀錄只存在這台裝置的這個瀏覽器，清除瀏覽資料會一起消失。要搬到別台，在這裡匯出一段碼，到另一台貼上匯入；兩邊的紀錄會合併。</p><div class="lgX"><button type="button" data-k="out">匯出碼</button><button type="button" data-k="in">匯入碼</button>'+(R.length?'<button type="button" data-k="clr">'+(lgA==='all'?'再按一次，全部刪掉':'全部清除')+'</button>':'')+'</div>'+(lgT?'<textarea id="lgC" rows="4" spellcheck="false" aria-label="運轉紀錄碼" placeholder="把匯出的碼整段貼在這裡"></textarea><div class="lgX"><button type="button" data-k="'+(lgT==='in'?'imp':'cpy')+'">'+(lgT==='in'?'匯入':'複製')+'</button></div>':'');}
async function logK(d){const L=rlLoad();if(d.r){lgM=resume(d.r)||'';if(lgM)go('log');return}
  if(d.x){if(lgA!==d.x){lgA=d.x;logs();return}L.runs=L.runs.filter(r=>r.id!==d.x);lgA='';lgM='刪掉了';rlStore();logs();return}
  if(d.k==='out'){lgT='out';lgM='';lgA='';logs();const v=await rlPack();if($('lgC')){$('lgC').value=v;$('lgC').readOnly=true;$('lgC').scrollIntoView({block:'nearest'})}return}
  if(d.k==='in'){lgT='in';lgM='';lgA='';logs();$('lgC').focus();return}
  if(d.k==='cpy'){const e=$('lgC');let ok=false;try{await navigator.clipboard.writeText(e.value);ok=true}catch(_){e.focus();e.select();e.setSelectionRange(0,e.value.length);try{ok=document.execCommand('copy')}catch(_){}}const b=M.querySelector('[data-k=cpy]');if(b)b.textContent=ok?'複製好了':'請長按上面的碼自己複製';return}
  if(d.k==='imp'){try{const n=await rlUnpack($('lgC').value);lgT='';lgM='匯入 '+n+' 筆';}catch(e){lgM=typeof e==='string'?e:'匯入失敗'}const v=lgT&&$('lgC')?$('lgC').value:'';logs();if(lgT)$('lgC').value=v;$('nMain').scrollTop=0;return}
  if(d.k==='clr'){if(lgA!=='all'){lgA='all';logs();return}lgA='';RLG.L={v:1,runs:[],seen:{}};rlStore();lgM='全部清掉了';logs();}}
function resume(id){const r=rlLoad().runs.find(x=>x.id===id);if(!r||!r.sv)return'這筆沒有可以接的進度';if(!(window.W3&&W3.ok))return'3D 還在載入，等一下再按';audioInit();try{if(annOn&&'speechSynthesis' in window){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}}catch(e){}
  const q=r.sv.ln.split('~');if(!LINES[q[0]])return'找不到這條路線';setLine(q[0],q[1]==='r'?'r':'f');const e=rlResume(id);if(!e){M.classList.add('hide');lgM=''}return e;}
const segs=()=>{for(const d of M.querySelectorAll('[data-f]')){const s=$(d.dataset.f);d.innerHTML=[...s.options].map(o=>'<button type="button" data-v="'+o.value+'" aria-pressed="'+(o.value===s.value)+'"'+(s.disabled?' disabled':'')+'>'+o.textContent.replace('（週三）','')+'</button>').join('');}};
function ready(){syncHornMenu();const sv=SVC.find(x=>x.no===selSvc.value),o=selTrain.selectedOptions[0],nm=o?o.textContent.split('｜')[0]:'';$('nHero').style.backgroundImage=im(selTrain.value);$('nHn').textContent=sv?sv.no+' 次':nm.split(' ').slice(1).join(' ')||nm;$('nHs').textContent=sv?sv.label.replace(/（.*/,'')+'　全程 '+sv.od:NM(LINES[CUR.id])+'　'+(CUR.rev?'順行':'逆行');$('nTr').style.display=sv?'':'none';$('nTod').style.display=sv?'none':'';segs();}
$('nMain').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.type==='submit')return;const d=b.dataset;
  if(d.r||d.x||d.k){if(b.id==='nCon'){const e=resume(d.r);if(e){lgM=e;go('log')}}else logK(d);return}if(d.m){mode=d.m;if(mode==='free'&&selSvc.value){selSvc.value='';svcApply();}go('line');}
  else if(d.g)go(d.g);else if(d.l){setLine(d.l,d.d);if(mode==='free'&&selSvc.value){selSvc.value='';svcApply();}go('train');}
  else if(d.c){fil=d.c;cars();}else if(d.no)pick(d.no);
  else if(d.t){if(selSvc.value){selSvc.value='';svcApply();}selTrain.value=d.t;selTrain.dispatchEvent(new Event('change'));go('go');}
  else if(d.v!==undefined&&b.parentNode.dataset.f){const s=$(b.parentNode.dataset.f);s.value=d.v;s.dispatchEvent(new Event('change'));segs();}});
$('nBack').addEventListener('click',back);$('nSet').addEventListener('click',()=>go('set'));
$('nStp').addEventListener('click',e=>{const l=e.target.closest('li');if(l&&!l.classList.contains('no')&&!l.classList.contains('on'))go(l.dataset.g);});
// 按找車時輸入框常會先 change，按 Enter 時則可能在 blur 後才 change。
// 只在提交表單時切換路線，失焦和自動完成都不重新建模。
const form=$('nQ'),query=$('svcQ'),feedback=$('svcMsg');
function searchMessage(text){
  feedback.textContent=text;
  feedback.classList.toggle('ok',!text);
}
searchMessage('');
query.oninput=()=>searchMessage('');
query.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing)return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat)$('svcGo').click();
});
function findService(){
  if(G||contextLost)return;
  const no=query.value.trim().replace(/[^0-9]/g,'');
  if(!no){searchMessage('請輸入車次');return}
  const sv=SVC.find(s=>s.no===no)||ttGet(no);
  const id=sv&&Object.keys(sv.seg)[0];
  if(!id){searchMessage('查無 '+no+' 次，請確認車次是否經過已開放路段');return}
  query.blur();
  try{
    mode='svc';
    setLine(id.replace(/~r$/,''),id.endsWith('~r')?'r':'f');
    pick(no);
    searchMessage('');
  }catch(error){
    console.error('找車失敗',no,error);
    go('home');
    searchMessage(no+' 次載入失敗，請重新找車');
  }
}
form.onsubmit=e=>{e.preventDefault();findService()};
selTrain.addEventListener('change',()=>{if(M.dataset.p==='go')ready();});
for(const id of ['selFLoco','selLoco','selSvc'])$(id).addEventListener('change',syncHornMenu);
const u0=updRouteInfo;updRouteInfo=function(){u0();const el=$('routeInfo'),h=el.innerHTML,i=h.search(/<br><span style="color: ?#8c9aab/);if(i>0){$('mMore').innerHTML=h.slice(i+4);el.innerHTML=h.slice(0,i);}else $('mMore').innerHTML='';};
const pics=()=>{$('nBg').style.backgroundImage=im('home');go(M.dataset.p);};if(window.UIP)pics();else addEventListener('load',pics);
{const m0=toMenu;toMenu=function(){rlSave();m0();RLG.id=null;go('home');}}
updRouteInfo();go('home');
if(form.dataset.pending!==undefined){
  const pending=form.dataset.pending;
  delete form.dataset.pending;
  if(query.value===pending)findService();
}
// 有新版：正式版的編號在 release.sh 填進來，跟網站上的 version.json 比。只在主選單首頁出現，不打斷開車。沒網路就安靜略過
{const V='@@R3VER@@',b=$('nUpd'),say=t=>{b.textContent=t;b.style.display='';};let nv='',at=-1e9;
const look=async()=>{if(location.protocol==='file:'||V[0]==='@'||nv||document.hidden||performance.now()-at<6e4)return;at=performance.now();
 try{const r=await fetch('version.json?'+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).v;if(typeof v==='string'&&v&&v!==V){nv=v;say('有新版，點這裡更新');}}catch(e){}};
b.addEventListener('click',async()=>{b.disabled=true;say('更新中…');
 try{const t=await(await fetch(location.href.split('#')[0],{cache:'reload'})).text();if(t.includes(nv)){location.reload();return;}say('新版還在傳送，過幾分鐘再點一次');}catch(e){say('連不上網路，等一下再點一次');}
 b.disabled=false;});
setTimeout(look,2500);setInterval(look,3e5);document.addEventListener('visibilitychange',look);}
}
