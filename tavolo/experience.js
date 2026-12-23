
(()=>{'use strict';
const sec=document.getElementById('scena-01'); if(!sec)return;
const sticky=sec.querySelector('.tv-sticky'),table=sec.querySelector('.tv-papers'),papers=[...sec.querySelectorAll('.tv-paper')],shadow=sec.querySelector('.tv-handshadow'),title=sec.querySelector('h1'),message=sec.querySelector('.tv-message'),guide=sec.querySelector('.tv-guide'),step=sec.querySelector('.tv-step'),skip=sec.querySelector('.tv-skip');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:699px)');
let current=-1,phase=-1,raf=0; const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,p)=>a+(b-a)*p;
const initial=[[50,42,-5],[35,52,15],[61,40,-12],[65,60,12],[25,62,-18],[44,71,7]];
const mobileInitial=[[50,42,-5],[30,30,13],[71,36,-10],[64,62,8],[32,61,-13],[45,77,5]];
const final=i=>mobile.matches?[i%2===0?25:75,16+34*Math.floor(i/2),[-1,1,0,1,-1,0][i]]:[17+33*(i%3),i<3?24:74,[-1,1,0,1,-1,0][i]];
const setTitle=(p)=>{
let n=p<.36?0:p<.81?1:p<.90?2:3;if(n===phase)return;phase=n;
const t=n===0?'Il cliente ti chiede altro.':n===1?'Servizi specialistici per i clienti dello Studio.':'Molte esigenze. Un unico partner.';
title.style.opacity='0';requestAnimationFrame(()=>{title.textContent=t;title.style.opacity='1'});
message.textContent=n===3?'Consulenza e servizi specialistici per Studi professionali e imprese.':n===1?'CHP organizza gli interventi dei professionisti coinvolti.':n===2?'Lo Studio mantiene il rapporto con il cliente.':'Il tuo Studio resta il riferimento. CHP coordina le competenze che servono ai tuoi clienti.';
guide.textContent=n===3?'Tocca un foglio per approfondire.':'Scorri per mettere ordine.';
step.textContent=['Le richieste','Le competenze','La soluzione','La soluzione'][n];skip.textContent=n===3?'Prosegui':'Salta';
};
function render(p){current=p;sticky.style.setProperty('--p',p);sticky.style.setProperty('--zoom',1+.05*smooth(p/.32)*(1-smooth((p-.81)/.09)));sticky.style.setProperty('--cool',1-.7*smooth((p-.36)/.45));setTitle(p);
const starts=mobile.matches?mobileInitial:initial;let active=[];
papers.forEach((card,i)=>{
const arrive=i===0?1:smooth((p-(.08+(i-1)*.045))/.042);
const u=clamp((p-(.36+i*.065))/.125),m=smooth((u-.30)/.45),t=final(i),q=starts[i],h=Math.sin(Math.PI*m);
const fall=(1-arrive)*(i%2===0?-38:38);
const x=lerp(q[0],t[0],m)+fall*.55,y=lerp(q[1],t[1],m)+fall;
const r=lerp(q[2],t[2],m)+(1-arrive)*17;
card.style.setProperty('--x',x+'%');card.style.setProperty('--y',y+'%');card.style.setProperty('--r',r+'deg');card.style.setProperty('--s',.82+.18*arrive+.07*h);card.style.setProperty('--o',arrive.toFixed(3));card.style.setProperty('--pointer',arrive>.9?'auto':'none');card.style.setProperty('--layer',u>0&&u<1?15:1+i);
card.style.setProperty('--sx',(3+6*h)+'px');card.style.setProperty('--sy',(6+34*h)+'px');card.style.setProperty('--blur',(12+30*h)+'px');
card.dataset.resolved=String(u>=.75||p>=.81);card.querySelector('button').tabIndex=arrive>.9?0:-1;card.setAttribute('aria-hidden',arrive>.9?'false':'true');
if(u>0&&u<1)active.push({u,x,y,i});
});
if(active.length){const a=active[active.length-1],side=a.i%2===0?1:-1;const inout=a.u<.30?smooth(a.u/.30):a.u>.75?1-smooth((a.u-.75)/.25):1;const x=side===1?lerp(-110,a.x-51,inout):lerp(150,a.x-4,inout);shadow.style.left=x+'%';shadow.style.top=(a.y-15)+'%';shadow.style.transform='translate3d(0,0,0) scaleX('+side+')';shadow.style.opacity=(.22*inout).toFixed(3)}else{shadow.style.opacity=0}
}
function update(){raf=0;const box=sec.getBoundingClientRect();const p=reduced.matches?1:clamp(-box.top/Math.max(1,sec.offsetHeight-sticky.offsetHeight));document.body.classList.toggle('tv-in',box.top<=1&&box.bottom>60);if(Math.abs(p-current)>.00008||current<0)render(p);}
function schedule(){if(!raf)raf=requestAnimationFrame(update)}
sec.classList.add('tv-live');if(reduced.matches)render(1);else render(0);
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{current=-1;schedule()},{passive:true});
reduced.addEventListener('change',()=>{current=-1;schedule()});
skip.addEventListener('click',()=>{if(current>=.9||reduced.matches){document.querySelector('#scena-02').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});return}const top=window.scrollY+sec.getBoundingClientRect().top;window.scrollTo({top:top+sec.offsetHeight-sticky.offsetHeight,behavior:'instant'});render(1);skip.focus({preventScroll:true})});
papers.forEach(card=>{const btn=card.querySelector('button'),link=card.querySelector('a');btn.addEventListener('click',()=>{const open=!card.classList.contains('is-open');papers.forEach(c=>{c.classList.remove('is-open');c.querySelector('button').setAttribute('aria-expanded','false');c.querySelector('a').tabIndex=-1});if(open){card.classList.add('is-open');btn.setAttribute('aria-expanded','true');link.tabIndex=0}})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const active=sec.querySelector('.is-open');if(active){active.querySelector('button').click();active.querySelector('button').focus()}}});
schedule();
})();
