const SolarModel=(()=>{
const facilities=[
{id:0,capacityKw:978.4,name:'농협',q:1363.4,rec:2045,w:1.5,cap:155219,premium:0,refSpot:306972000,refFixed:258569000},
{id:1,capacityKw:164.64,name:'탄현',q:202.4,rec:227,w:1.121,cap:155219,premium:0,refSpot:40209000,refFixed:33101000},
{id:2,capacityKw:285.2,name:'장항야구장',q:348.3,rec:523,w:1.5,cap:146915,premium:7000,refSpot:78457000,refFixed:65368000},
{id:3,capacityKw:343.35,name:'현천동 사면',q:412.2,rec:436,w:1.058,cap:146915,premium:7000,refSpot:80053000,refFixed:65063000},
{id:4,capacityKw:781.2,name:'장항동 사면',q:748.3,rec:757,w:1.025,cap:146915,premium:7000,refSpot:142903000,refFixed:116435000},
{id:5,capacityKw:258.58,name:'킨텍스 옥상',q:333.4,rec:500,w:1.5,cap:146915,premium:7000,refSpot:75058000,refFixed:62573000}];
function defaults(){return {capacityDataVersion:1,capDecline:5,viewYear:2027,smp:120160,rec:70000,bid:100,gen:0,recBasis:'reported',smpGrowth:0,recGrowth:0,degradation:.5,facilities:facilities.map(f=>({...f,mode:'spot',round:1,bid:100,opex:null}))}}
function terms(f,s){const round=Math.min(4,Math.max(1,Number(f.round)||1)),start=2026+round,cap=f.cap*Math.pow(1-(s.capDecline??5)/100,round-1),premium=round===1?f.premium:0,bid=Math.round(cap*f.bid/100),k=86350+(bid+premium-86350)*f.w;return{round,start,cap,premium,bid,k}}
function calc(f,s,t=0,recPrice=s.rec){const term=terms(f,s),factor=(1+s.gen/100)*Math.pow(1-s.degradation/100,t),q=f.q*factor,r=(s.recBasis==='weight'?f.q*f.w:f.rec)*factor,smp=s.smp*Math.pow(1+s.smpGrowth/100,t),rp=recPrice*Math.pow(1+s.recGrowth/100,t),spotSmp=q*smp,spotRec=r*rp,spot=spotSmp+spotRec,active=2027+t>=term.start,contractRevenue=q*term.k,fixed=active?contractRevenue:spot,fixedSmp=active?q*Math.min(smp,term.k):spotSmp,fixedRec=fixed-fixedSmp,chosen=f.mode==='fixed'?fixed:spot;return{...term,q,r,smp,rp,active,contractRevenue,spot,fixed,spotSmp,spotRec,fixedSmp,fixedRec,chosen,delta:fixed-spot,breakEven:r>0&&active?(fixed-spotSmp)/r:null,net:f.opex===null?null:chosen-f.opex}}
function compareRounds(f,s){const spot=Array.from({length:10},(_,t)=>calc(f,s,t).spot).reduce((a,v)=>a+v,0),rounds=[1,2,3,4].map(round=>{const candidate={...f,round,mode:'fixed'},term=terms(candidate,s),revenue=Array.from({length:10},(_,t)=>calc(candidate,s,t).chosen).reduce((a,v)=>a+v,0);return{...term,revenue,delta:revenue-spot}}),best=Math.max(spot,...rounds.map(r=>r.revenue)),bestFixed=Math.max(...rounds.map(r=>r.revenue));return{spot,rounds,best,bestFixed}}
function forecastTotals(s,t=0){const current=totals(s,t),first=s.facilities.reduce((sum,f)=>sum+calc({...f,round:1,mode:'fixed'},s,t).chosen,0);return{spot:current.spot,first,chosen:current.chosen}}
function totals(s,t=0,recPrice=s.rec){return s.facilities.map(f=>calc(f,s,t,recPrice)).reduce((a,c)=>{for(const k of ['spot','fixed','chosen','q','r'])a[k]+=c[k];return a},{spot:0,fixed:0,chosen:0,q:0,r:0})}return{defaults,terms,calc,totals,compareRounds,forecastTotals};})();
if(typeof module!=='undefined')module.exports=SolarModel;
