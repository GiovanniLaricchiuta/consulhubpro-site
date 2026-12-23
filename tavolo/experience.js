
(()=>{'use strict';
const sec=document.getElementById('scena-01'); if(!sec)return;
const sticky=sec.querySelector('.tv-sticky'),table=sec.querySelector('.tv-papers'),papers=[...sec.querySelectorAll('.tv-paper')],hand=sec.querySelector('.tv-hand'),title=sec.querySelector('h1'),message=sec.querySelector('.tv-message'),guide=sec.querySelector('.tv-guide'),step=sec.querySelector('.tv-step'),skip=sec.querySelector('.tv-skip');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:699px)');
let motionOptIn=false; const staticMotion=()=>reduced.matches&&!motionOptIn;
let autoFrame=0,autoElapsed=0,autoLast=0,autoProgress=0,autoActive=false,autoGeneration=0;
let current=-1,phase=-1,raf=0; const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,p)=>a+(b-a)*p;
const initial=[[47,35,-14],[76,54,17],[24,45,-11],[66,76,15],[32,73,-19],[78,20,9]];
const mobileInitial=[[37,24,-13],[71,42,16],[27,55,-11],[66,77,13],[37,83,-17],[70,16,10]];
const final=i=>mobile.matches?[i%2===0?25:75,16+34*Math.floor(i/2),[-1,1,0,1,-1,0][i]]:[17+33*(i%3),i<3?24:74,[-1,1,0,1,-1,0][i]];
const setTitle=(p)=>{
let n=p<.43?0:p<.86?1:p<.96?2:3;if(n===phase)return;phase=n;
const t=n===0?'Il cliente ti chiede altro.':n===1?'Servizi specialistici per i clienti dello Studio.':'Molte esigenze. Un unico partner.';
title.style.opacity='0';requestAnimationFrame(()=>{title.textContent=t;title.style.opacity='1'});
message.textContent=n===3?'Consulenza e servizi specialistici per Studi professionali e imprese.':n===1?'CHP organizza gli interventi dei professionisti coinvolti.':n===2?'Lo Studio mantiene il rapporto con il cliente.':'Il tuo Studio resta il riferimento. CHP coordina le competenze che servono ai tuoi clienti.';
guide.textContent=n===3?'Tocca un foglio per approfondire.':n===0?'Le richieste arrivano una dopo l’altra.':'CHP mette ordine, un’esigenza alla volta.';
step.textContent=['Le richieste','Le competenze','La soluzione','La soluzione'][n];skip.textContent=staticMotion()?'Riproduci animazione':n===3?'Prosegui':'Salta';
skip.setAttribute('aria-label',staticMotion()?'Riproduci animazione su richiesta':'');
};
function render(p){
 current=p;sticky.style.setProperty('--p',p);
 sticky.style.setProperty('--zoom',1+.035*smooth(p/.37)*(1-smooth((p-.43)/.38)));
 sticky.style.setProperty('--cool',1-.7*smooth((p-.43)/.47));setTitle(p);
 sec.dataset.storyPhase=p<.045?'empty':p<.37?'arrival':p<.43?'chaos':p<.94?'organize':'final';
 const starts=mobile.matches?mobileInitial:initial;let active=null;
 papers.forEach((card,i)=>{
  const arrive=smooth((p-(.045+i*.055))/.043);
  const u=clamp((p-(.43+i*.082))/.082),m=smooth((u-.24)/.50),t=final(i),q=starts[i];
  const h=Math.sin(Math.PI*m);
  // Incoming papers drift in from alternating edges, then remain visibly scattered.
  const dx=(i%2===0?-38:38)*(1-arrive),dy=(i%3===0?-30:i%3===1?20:38)*(1-arrive);
  const x=lerp(q[0],t[0],m)+dx,y=lerp(q[1],t[1],m)+dy;
  const r=lerp(q[2],t[2],m)+(1-arrive)*(i%2===0?-10:10);
  card.style.setProperty('--x',x+'%');card.style.setProperty('--y',y+'%');card.style.setProperty('--r',r+'deg');
  card.style.setProperty('--s',.87+.13*arrive+.025*h);card.style.setProperty('--o',arrive.toFixed(3));
  card.style.setProperty('--pointer',p>=.96?'auto':'none');card.style.setProperty('--layer',u>0&&u<1?15:1+i);
  card.style.setProperty('--sx',(3+3*h)+'px');card.style.setProperty('--sy',(6+8*h)+'px');card.style.setProperty('--blur',(12+7*h)+'px');
  card.dataset.resolved=String(u>=.74||p>=.94);
  card.querySelector('button').tabIndex=p>=.96?0:-1;card.setAttribute('aria-hidden',p>=.96?'false':'true');
  if(u>0&&u<1)active={u,x,y,i,m,q,t};
 });
 if(active){
  const a=active,right=a.q[0]<50,edge=right?112:-12;
  // Finger contact is locked to the moving article from grasp to release.
  const approach=smooth(a.u/.24),retreat=smooth((a.u-.74)/.26);
  let hx=a.u<.24?lerp(edge,a.q[0],approach):a.u>.74?lerp(a.t[0],edge,retreat):a.x;
  let hy=a.u<.24?lerp(a.q[1]-8,a.q[1],approach):a.u>.74?lerp(a.t[1],a.t[1]-7,retreat):a.y;
  const alpha=a.u<.24?Math.min(1,approach*3):a.u>.74?Math.min(1,(1-retreat)*3):1;
  hand.classList.toggle('from-right',right);hand.style.left=hx+'%';hand.style.top=hy+'%';
  hand.style.opacity=alpha.toFixed(3);hand.dataset.active=String(a.i);
 }else{hand.style.opacity='0';hand.dataset.active='';}
 document.documentElement.classList.remove('tv-booting');
}
function update(){raf=0;const box=sec.getBoundingClientRect();const p=staticMotion()?1:autoProgress;document.body.classList.toggle('tv-in',box.top<=1&&box.bottom>60);if(Math.abs(p-current)>.00008||current<0)render(p);}
function schedule(){if(!raf)raf=requestAnimationFrame(update)}
/* Header only: automatic narrative on desktop and mobile, independent of scrolling. Below-header scroll behavior remains unchanged. */
function stopAuto(){autoGeneration++;if(autoFrame)cancelAnimationFrame(autoFrame);autoFrame=0;autoActive=false;autoLast=0}
function autoTick(now){autoFrame=0;if(!autoActive||staticMotion())return;const box=sec.getBoundingClientRect();const dt=autoLast?Math.min(150,now-autoLast):0;autoLast=now;if(document.visibilityState==='visible'){autoElapsed+=dt;autoProgress=clamp((autoElapsed-950)/16800);if(Math.abs(autoProgress-current)>.0025||autoProgress===1)render(autoProgress)}if(autoProgress<1)autoFrame=requestAnimationFrame(autoTick);else stopAuto()}
function startAuto(){stopAuto();sec.classList.add('tv-auto-story');autoElapsed=0;autoProgress=0;phase=-1;render(0);autoActive=true;const generation=autoGeneration;const begin=()=>{if(autoActive&&generation===autoGeneration&&!autoFrame)autoFrame=requestAnimationFrame(autoTick)};const asset=hand.querySelector('img');const mediaReady=asset.decode?asset.decode().catch(()=>{}):Promise.resolve();Promise.race([Promise.all([document.fonts?.ready||Promise.resolve(),mediaReady]),new Promise(resolve=>setTimeout(resolve,1800))]).then(begin,begin)}
sec.classList.add('tv-live');if(staticMotion())render(1);else startAuto();
addEventListener('pageshow',e=>{if(e.persisted&&!staticMotion()&&window.scrollY<100)startAuto()});addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{current=-1;schedule()},{passive:true});
function motionChanged(){stopAuto();motionOptIn=false;sec.classList.remove('tv-motion-optin','tv-auto-story');current=-1;phase=-1;if(!staticMotion())startAuto();schedule()}
if(reduced.addEventListener)reduced.addEventListener('change',motionChanged);else if(reduced.addListener)reduced.addListener(motionChanged);
skip.addEventListener('click',()=>{if(staticMotion()){motionOptIn=true;sec.classList.add('tv-motion-optin');phase=-1;startAuto();const top=window.scrollY+sec.getBoundingClientRect().top;const old=document.documentElement.style.scrollBehavior;document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,top);document.documentElement.style.scrollBehavior=old;schedule();return}if(current>=.9){stopAuto();autoProgress=1;document.querySelector('#scena-02').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});return}stopAuto();autoProgress=1;render(1);skip.focus({preventScroll:true})});
papers.forEach(card=>{const btn=card.querySelector('button'),link=card.querySelector('a');btn.addEventListener('click',()=>{const open=!card.classList.contains('is-open');papers.forEach(c=>{c.classList.remove('is-open');c.querySelector('button').setAttribute('aria-expanded','false');c.querySelector('a').tabIndex=-1});if(open){card.classList.add('is-open');btn.setAttribute('aria-expanded','true');link.tabIndex=0}})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const active=sec.querySelector('.is-open');if(active){active.querySelector('button').click();active.querySelector('button').focus()}}});
schedule();
})();
