// 台泥的石斗車、黏土斗車。2013 年照片還有黑色車，2016 年是灰白底三個橢圓標，2020、2023 年照片是灰白底 TCC 台泥企業團。
// 黏土斗車 P35AH1000 是 P35BH1300 後 50 輛改的，照片看外形一樣，共用車體網格
{const{hopT,TCC,TCCK,zh}=FRT;
 hopT('P35BH1400',TCC,{name:'P35BH1400 石斗車（灰白）',form:1400,ph:zh.BH,no:[1401,1540],tare:19.6,cap:35,c0:1,wt:[55,20],lv:'tcc',load:'stone',gk:'T'});
 hopT('P35AH1000',TCC,{cat:'黏土斗車',name:'P35AH1000 黏土斗車（灰白）',form:1000,ph:zh.AH,no:[1001,1050],tare:20.5,cap:35,wt:[56,21],ov:{1049:{lv:'tcc1',tare:18.4,c0:1,wt:[54,19]}},lv:'tcc',load:'clay',gk:'T'});
 hopT('P35BH1300',{...TCC,rim:0x9a5b4e},{name:'P35BH1300 石斗車（灰白，2016 年樣子）',form:1300,ph:zh.BH,no:[1301,1325],tare:17.2,cap:35,c0:1,wt:[53,18],lv:'tcc1',load:'stone',gk:'T13'});
 // 改漆前的黑色車：只用來對照「黑色車裝黏土」那篇目擊
 hopT('P35AH1000K',TCCK,{cat:'黏土斗車',name:'P35AH1000 黏土斗車（黑，2013 年舊塗裝）',form:1000,ph:zh.AH,no:[1001,1050],tare:17,cap:35,wt:[54,19],lv:'tcc0',load:'clay',gk:'K'});
 hopT('P35BH1400K',TCCK,{name:'P35BH1400 石斗車（黑，2013 年舊塗裝）',form:1400,ph:zh.BH,no:[1401,1540],tare:17.5,cap:35,wt:[52,17],lv:'tcc0',load:'stone',gk:'K'});
}
