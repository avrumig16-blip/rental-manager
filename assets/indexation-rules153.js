/* Shared annual indexation dates and Flemish correction factors. */
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f(require('./indexation-cycle100'));else root.MR4UIndexation153=f(root.MR4UIndexation100)})(typeof window==='object'?window:globalThis,function(C){
 const source='https://www.vlaanderen.be/bouwen-wonen-en-energie/huren-en-verhuren/tijdens-de-huurovereenkomst/huurprijsindexatie-met-correctiefactoren';
 const factors={1:[.951950895,.903901791],2:[.961757813,.923515625],3:[.967996216,.935992433],4:[.965766823,.931533646],5:[.971941594,.943883189],6:[.972124068,.944248135],7:[.976119286,.952238571],8:[.977109655,.954219311],9:[.980049682,.960099363],10:[.949447646,.898895293],11:[.945356473,.890712946],12:[.951977401,.903954802]};
 function next(start,from=C.today(),includeToday=true){if(!C.day(start))return '';let year=Math.max(+from.slice(0,4),+start.slice(0,4)+1),date=C.anniversary(start,year);if(date<from||!includeToday&&date===from)date=C.anniversary(start,year+1);return date}
 function factor({region,start_date,epc_label,effective_date}){if(region!=='flanders'||start_date>='2022-10-01'||effective_date<'2023-10-01')return 1;const label=String(epc_label||'').toUpperCase();if(['A+','A','B','C'].includes(label))return 1;return factors[+String(effective_date).slice(5,7)]?.[label==='D'?0:1]||1}
 function calculation(i,initial,nextIndex,effective){const initialMonth=C.monthBefore(i.start_date>='2019-01-01'&&i.region==='flanders'?i.start_date:i.signature_date);if(!C.day(i.start_date)||!initialMonth||!(+i.base_rent>0)||!(+initial>0)||!(+nextIndex>0))throw Error('Check the original rent, contract dates and official indexes.');const f=factor({...i,effective_date:effective}),rent=Math.round((+i.base_rent*+nextIndex/+initial*f+Number.EPSILON)*100)/100;return {rent,factor:f,initialMonth,newMonth:C.monthBefore(effective)}}
 function autoReason(i){if(i.region!=='flanders')return 'Automatic sending currently supports Flemish residential leases. Owner reminders remain available.';if(!C.day(i.start_date)||!C.day(i.signature_date)||i.signature_date>i.start_date)return 'Check the lease start and signing dates.';if(!(Number(i.base_rent)>0))return 'Enter the original contractual base rent.';if(!['','NONE','A+','A','B','C','D','E','F'].includes(String(i.epc_label||'').toUpperCase()))return 'Check the EPC label.';return ''}
 function sendDate(date,timing){return timing==='second'&&date?.endsWith('-01')?date.slice(0,8)+'02':date}
 function upcoming(start,timing,today=C.today()){
  return next(start,timing==='second'&&today.endsWith('-02')?today.slice(0,8)+'01':today)
 }
 return {sendDate,upcoming,next,factor,calculation,autoReason,source};
});
