"""3D 版電門、速控和制動。模板仍供原 2D 版使用。"""
from pathlib import Path

ROOT=Path(__file__).resolve().parent


def splice(text, begin, end, replacement):
    i=text.index(begin)
    j=text.index(end,i+len(begin))
    return text[:i]+replacement+text[j:]


def patch(h,r):
    # 手機會把不可聚焦元素邊緣的點按修正到附近按鈕。避免滿電門誤觸逆轉機或汽笛。
    h=r(h,'<div id="lever"></div>',
        '<div id="lever" tabindex="0" role="group" aria-label="電門、油門和司軔閥" aria-keyshortcuts="ArrowUp ArrowDown"></div>')
    controller=(ROOT/'controller.js').read_text()+'\n'+(ROOT/'control30.js').read_text()
    regulator=(ROOT/'regulator.js').read_text()
    h=splice(h,'const NOTCH_LBL=', 'let annOn=true',controller+'\n'+regulator+'\n')
    h=splice(h,'function setLeverLabels(T)', '\nfunction setNotch(n)', 'function setLeverLabels(){leverBuild()}')
    h=splice(h,'function setNotch(n){','\n','')
    h=splice(h,'NOTCH_LBL.forEach(', "lever.addEventListener('pointerdown'", 'leverBuild();\n')
    h=splice(h,'function scOK(){', 'function updWxBtns()', '')
    h=r(h,'scMode:false,scTgt:0','scMode:canSpeed(T)&&!profile(T)[1],scTgt:0')
    h=h.replace("G.notch>0?'P'+G.notch:G.notch===0?'運轉':G.notch===-9?'緊急':'常'+(-G.notch)","airLbl(G.notch)")
    h=h.replace("G.notch/5:0","handlePower():0").replace("clamp(G.notch,0,5)/5","handlePower()")
    h=h.replace("clamp(-G.notch/9,-1,1)","handleBrake()").replace("clamp(G.notch/8,-1,1)","handlePower()-handleBrake()")
    h=h.replace("G.notch<0?-G.notch/9:0","handleBrake()")
    h=r(h,"const sc=clamp(G.notch,-8,5);","const sc=G.notch;")
    h=splice(h,'   for(let k=-2;k<=2;k++){const n=sc+k;', '\n',
             "   ctx.fillText(notchLabel(sc),dx+dw/2,dy+dhh*.5,dw*.9);\n")
    h=splice(h,'  let tT=0,tB=0,eb=false;', '  // 逆轉機：中立',
        """  let tT=0,tB=0,eb=G.notch===-9,edb=0;
  const md9=typeof tcxMd==='function'?tcxMd():'';
  G.scAct=!!(G.scMode&&G.scOn&&G.notch>=0&&!G.doors&&!G.atp&&G.dir!==0&&!G.neut);
  if(G.notch<0)tB=md9==='EO'?1:handleBrake();
  else if(inchOn())tT=e5Inch(T,kmh);
  else if(G.scAct)[tT,tB,edb]=speedControl(T,h,kmh);
  else if(G.e5Dyn){
    if(!G.neut&&!G.doors&&!G.atp)edb=handlePower()*clamp((kmh-3)/12,0,1);
  }
  else if(!G.scMode)tT=handlePower();
  if(!G.scAct){G.scPv=Math.abs(G.v);G.scI=0;G.scA=0}
""")
    h=r(h,"// E500 機車電氣（再生）制動：僅速控模式超速時自動使用",
        "// E500 速控或牽引力模式的電軔位指令。自動軔機的電氣分配另見 selectBrake。")
    h=r(h,"if(G.edb<0.005)G.edb=0;","if(G.neut||eb||G.edb<0.005)G.edb=0;")
    h=r(h,"function revSet(d){if(!G)return;",
        "function revSet(d){if(!G)return;if(G.e5Dyn&&d>0){e5Electric();return}")
    h=r(h,"G.dir=nd;audioInit();", "G.dir=nd;G.e5Dyn=false;audioInit();")
    h=r(h,"function revCycle(){if(!G)return;",
        "function revCycle(){if(!G)return;if(G.e5Dyn||(G.T.vv==='e500'&&!G.scMode&&G.dir===1&&Math.abs(G.v)>.05)){e5Electric();return}")
    h=r(h,"b.textContent='逆轉 '+(G.dir>0?", "b.textContent=G.e5Dyn?'電軔':'逆轉 '+(G.dir>0?")
    h=r(h,"if(b)b.style.background=G&&G.dir<0?", "if(b)b.style.background=G?.e5Dyn?'#9b5217':G&&G.dir<0?")
    h=r(h,"case 'KeyR':revSet(", "case 'KeyD':if(!e.repeat)e5Electric();break;\n    case 'KeyR':revSet(")
    h=r(h,"let cmd=G.notch<0?-G.notch:0;if(eb)cmd=9;",
        "let cmd=eb?9:G.atp?NB(T):G.notch<0?-G.notch:Math.ceil(tB*NB(T));")
    h=r(h,"if(wetK>0)aB*=1-0.12*wetK;", "if(wetK>0)aB*=1-0.12*wetK;\n  selectBrake(T,vk,aB,eb);")
    h=r(h,"if(!T.noRegen&&vms>1.4&&G.br>0.02)P-=Math.min(aB,0.9)*M*vms*0.8*(T.loco?0:1)*(typeof tcxMot==='function'?tcxMot(1):1);",
        "if(G.electricBrake>0&&T.id!=='emu500')P-=G.electricBrake*M*vms*.8;")
    h=r(h,"/G.air.n:G.br*3.6;","/G.air.n:(aB>0?G.br*3.6*G.airBrake/aB:0);")
    h=h.replace("on=G.notch>0,bk=G.notch<0","on=G.tr>.02,bk=G.br>.02||G.edb>.02")
    h=h.replace("bk=G.notch<0,bc=","bk=G.br>.02||G.edb>.02,bc=")
    # 標示「力」「軔」的棒圖顯示實際出力，MC、BV 位置表仍跟隨把手。
    h=h.replace("b(0.855,G.notch>0?handlePower():0,gn);b(0.935,bk?-G.notch/9:0,or);",
                "b(0.855,G.tr,gn);b(0.935,G.br,or);")
    h=r(h,"進入無電區前請回 N（惰行）","進入無電區前請回 OFF（惰行）")
    h=r(h,"' 制動試驗：拉至 B7 以上再回 B3～N'",
          "' 制動試驗　拉至 '+notchLabel(-7)+' 以上，再鬆至 '+notchLabel(-3)+' 以下'")
    h=r(h,"ctx.fillText(nl,colX+nb/2,colY+nh*0.55);",
          "ctx.fillText(nl,colX+nb/2,colY+nh*0.55,nb-5);")
    h=r(h,"if(G.scMode){const at=ang(G.scTgt);","if(G.scMode&&G.scOn){const at=ang(G.scTgt);")
    h=r(h,"'定速 '+G.scTgt+(G.scAct&&G.scEff<G.scTgt-1?'→'+Math.round(G.scEff):'')","'設定 '+G.scTgt")
    h=r(h,"G.scMode?'速控 '+G.scTgt+(G.scAct?(G.edb>0.05?' 電制':' 作動'):' 待機'):'速控'",
        "inchOn()?'INCH':G.e5Dyn?'電軔位':G.scMode?(G.scOn?'速控 '+G.scTgt+' km/h':'速控 OFF'):throttleSteps(G.T)?'油門':'牽引力'")
    h=r(h,"lamp(G.atp,'ATP 作動'", "lamp((G.electricBrake>0||G.edb>.01),'電軔','#81d4fa')+lamp(G.airBrake>.01,'氣軔','#ffe082')+lamp(G.atp,'ATP 作動'")
    h=splice(h,"    case 'KeyZ':setNotch(", "    case 'KeyV':TTon", """    case 'KeyZ':if(G.notch<0)setNotch(0);else stepLever(1,e.shiftKey);break;
    case 'KeyA':if(G.notch!==0)stepLever(G.notch>0?-1:1,e.shiftKey);else setNotch(0);break;
    case 'KeyQ':if(G.notch>0)setNotch(0);else stepLever(-1,e.shiftKey);break;
    case 'Comma':if(G.notch<0)stepLever(1);break;
    case 'Period':if(G.notch>=0)setNotch(-1);else stepLever(-1);break;
    case 'KeyS':case 'KeyN':case 'Digit0':setNotch(0);break;
    case 'ArrowDown':stepLever(1,e.shiftKey);break;
    case 'ArrowUp':stepLever(-1,e.shiftKey);break;
""")
    h=r(h,"推 P':'綠燈亮後把控制桿推到 P'","操作'+(throttleSteps(T)?'油門':'電門'):'綠燈亮後操作'+(throttleSteps(T)?'油門':'電門')")
    h=splice(h,'右側控制桿：點按','<kbd>H</kbd> 空氣笛',
        """右側控制桿可點按或拖曳。速控以 km/h 設定目標，電聯車的 0 會減速停車，OFF 為惰行。E500 依序為 OFF、INCH 吋動、5～130 km/h，吋動結束後須先回 OFF 才能再次吋動。E500 牽引力模式向前行駛時，回 OFF 後點逆轉機或按 D 可切換電軔位。牽引力模式按行程輸出，百分比為遊戲顯示。柴油客車有 6 段，EMD 柴電機車有 8 段。柴油客車手動換檔時先回中立，再按液聯／直聯（X）。<br>
      <kbd>Z</kbd> 增加速度、牽引力或油門，<kbd>A</kbd> 往惰行退一格，<kbd>S</kbd> 直接回 OFF 或中立。速控一擋 10 km/h，E500 牽引的車一次 5 km/h。按住 Shift 時牽引力每次調 1%，E500 調 1 km/h。<kbd>,</kbd> 緩解一段，<kbd>.</kbd> 加軔一段（力行中直接進 B1），<kbd>Q</kbd> 力行時先收電門，再按加軔。<kbd>↓</kbd> 往力行，<kbd>↑</kbd> 往制動，<kbd>1</kbd> 緊急制動。常用軔力依車型分 7 或 8 段，未確認車型的 8 段為模擬。""")
    h=splice(h,'速控模式（電聯車、E500 牽引列車）','<br>',
        "速控只維持指定速度，降速限前請自行收電門或制動。C 切換速控與牽引力控制，切換時電門回 OFF。電門刻度未確認的車型沿用模擬刻度。")
    h=h.replace('設定速度 ∓5 km/h','調整設定速度或牽引力，每次 5 km/h 或 5%')
    h=h.replace('主控制器 N 或制動','主控制器在 OFF、中立或制動位')
    h=h.replace('手動／速控','牽引力／速控')
    h=h.replace('主控制器在 N 或制動','主控制器在 OFF、中立或制動位')
    # 編組資料在分出四輛版本之前套用。EMU800 的緊急值採運轉手冊，保留 1.3。
    for id,old,new in [
        ("emu500","brk:1.0,eb:1.2","brk:.79,eb:.87"),
        ("emu600","brk:1.0,eb:1.2","brk:.79,eb:.97"),
        ("semi","brk:1.2,eb:1.3","brk:.76,eb:1.18"),
        ("dr3100","brk:0.83,eb:0.9","brk:.83,eb:.83"),
        ("dr1000","brk:0.83,eb:0.95","brk:.68,eb:.68")
    ]:
        i=h.index("  "+id+":{id:")
        j=h.index("\n",i)
        h=h[:i]+r(h[i:j],old,new)+h[j:]
    # R200 原說明把不同來源的牽引力和模擬用的 26L 寫成實車規格。
    # 依臺鐵 C11202533、C11301225、C11300530：輪周 1,680 kW、起動 395 kN（外媒 430）／連續 343 kN、8 段油門／LCMS 速控。
    h=r(h,'2,013 kW・標稱起動牽引力 430 kN・歐規五期排放',
        '輪周 1,680 kW・起動牽引力 395／430 kN（臺鐵報告 395／連續 343，外媒 430）・8 段油門／LCMS 速控・歐規五期排放')
    h=r(h,"' t）・26L 空氣軔機・最高 '+Math.min(L.max,K.max)",
        "' t）・'+(lk==='r200'?'CCB-II（以簡化軔管模擬）':'26L 空氣軔機')+'・最高 '+Math.min(L.max,K.max)")
    h=r(h,"T.air?'26L 自動空氣軔機：BP＝制動管、AR＝副風缸",
        "T.air?(T.DE?.n==='R200'?'CCB-II（模擬）':'簡化自動空氣軔機')+'　BP＝制動管、AR＝副風缸")
    assert "bk?-G.notch/9" not in h
    return h
