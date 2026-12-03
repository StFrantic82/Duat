// Entraînement hors ligne des poids de l'IA Facile (même méthode que l'onglet « Entraîner l'IA »)
const D=require('../engine.js');const fs=require('fs');
const KEYS=["res","gate","guardNear","sc","ankh","heartFix","heartBad","synergy","balIcon","flatPV","perPV","future","cost","river","top","bottom","claimMax"];
const ADD={top:1,bottom:1};
let best=Object.fromEntries(KEYS.map(k=>[k,D.defaultWeights()[k]]));
const out=process.argv[2], GENS=+process.argv[3]||300, PER=+process.argv[4]||300, TMAX=+process.argv[5]||540000;
let seed=+(process.argv[6]||1)*1e6;
if(fs.existsSync(out)) best=JSON.parse(fs.readFileSync(out)).best;
function rnd(){seed=(seed*1103515245+12345)>>>0;return seed/4294967296;}
function mutate(w,s){const o={};for(const k in w){if(k==="claimMax"){o[k]=Math.max(0,Math.min(6,w[k]+(rnd()<0.3?(rnd()<0.5?-1:1):0)));continue;}
 if(ADD[k]){o[k]=Math.round((w[k]+(rnd()*2-1)*4*s)*100)/100;continue;}o[k]=Math.max(0,Math.round(w[k]*Math.exp((rnd()*2-1)*s)*1000)/1000);}return o;}
(async()=>{const t0=Date.now();let adopted=0,gen=0;
 while(gen<GENS&&Date.now()-t0<TMAX){gen++;const ch=mutate(best,0.25);let wins=0,exp=0,n=0;
  for(let g=0;g<PER;g++){const N=2+(g%4);const ws=Array.from({length:N},(_,k)=>((k+g)%2===0)?ch:best);
   const G=await D.simGame(N,(rnd()*2**32)>>>0,ws,'classic');const seats=ws.map((w,k)=>w===ch?k:-1).filter(k=>k>=0);
   exp+=seats.length/N;n++;const W=G.result.winners;if(W.length)wins+=W.filter(k=>seats.includes(k)).length/W.length;}
  const e=exp/n,r=wins/n,m=1.65*Math.sqrt(e*(1-e)/n);if(r>e+m){best=ch;adopted++;}
 }
 const prev=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)):{gens:0,adopted:0};
 fs.writeFileSync(out,JSON.stringify({best,gens:prev.gens+gen,adopted:prev.adopted+adopted}));
 console.log('gens',gen,'adopted',adopted,'total',prev.gens+gen);})();
