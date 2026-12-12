/* hidden floor plan: an architectural plan lies under the background of every section of the page (light, red and dark ones alike) and is revealed in a soft circle around the mouse, or under the finger on phones and tablets. Photos, cards and text stay on top of it. */
(()=>{
const SRC='img/plan.svg?v=2',TW=1400,TH=1000;
const st=document.createElement('style');
st.textContent='.fp-ov{position:absolute;inset:0;z-index:0;pointer-events:none;background:url('+SRC+') 0 0/'+TW+'px '+TH+'px repeat;opacity:0;--mx:-999px;--my:-999px;--r:190px;'+
 '-webkit-mask-image:radial-gradient(circle var(--r) at var(--mx) var(--my),#000 0,rgba(0,0,0,.9) 40%,transparent 100%);mask-image:radial-gradient(circle var(--r) at var(--mx) var(--my),#000 0,rgba(0,0,0,.9) 40%,transparent 100%)}'+
 '.fp-dark .fp-ov{filter:brightness(1.15)}'+
 ':root[data-theme=dark] .band:not(.vm):not(.pj):not(.cta) .fp-ov{filter:invert(1) hue-rotate(180deg)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .band:not(.vm):not(.pj):not(.cta) .fp-ov{filter:invert(1) hue-rotate(180deg)}}';
document.head.appendChild(st);
const hosts=[...document.querySelectorAll('body > section:not(.hero), body > .ticker, body > footer')];
const ovs=hosts.map(h=>{if(getComputedStyle(h).position==='static')h.style.position='relative';
 [...h.children].forEach(c=>{if(getComputedStyle(c).position==='static'){c.style.position='relative';c.style.zIndex='1'}});
 const o=document.createElement('div');o.className='fp-ov';o.setAttribute('aria-hidden','true');h.prepend(o);return o});
let off=[];
function place(){off=hosts.map(h=>{const r=h.getBoundingClientRect();return{top:r.top+scrollY,left:r.left+scrollX}});
 const pw=document.documentElement.clientWidth,x0=(pw-TW)/2;
 ovs.forEach((o,i)=>{o.style.backgroundPosition=(x0-off[i].left)+'px '+(-off[i].top)+'px'})}
addEventListener('resize',()=>{place();wake()});addEventListener('load',place);setTimeout(place,800);place();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let tx=-999,ty=-999,x=-999,y=-999,o=0,to=0,raf=0,fade=.12,R=190;
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(){raf=0;const k=reduce?1:.22;if(x<-900){x=tx;y=ty}x+=(tx-x)*k;y+=(ty-y)*k;o+=(to-o)*(to?.15:fade);
 hosts.forEach((h,i)=>{const r=h.getBoundingClientRect(),ov=ovs[i];
  if(o>.005&&y>r.top-R&&y<r.bottom+R){ov.style.setProperty('--mx',(x-r.left).toFixed(1)+'px');ov.style.setProperty('--my',(y-r.top).toFixed(1)+'px');ov.style.opacity=o.toFixed(3)}
  else if(ov.style.opacity!=='0')ov.style.opacity='0'});
 if(Math.abs(tx-x)+Math.abs(ty-y)>.3||Math.abs(to-o)>.005)wake()}
addEventListener('scroll',wake,{passive:true});
if(matchMedia('(pointer:fine)').matches){
 document.addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY;to=1;fade=.12;wake()},{passive:true});
 document.documentElement.addEventListener('mouseleave',()=>{to=0;wake()});
}
document.addEventListener('touchstart',e=>{const t=e.touches[0];if(!t)return;tx=x=t.clientX;ty=y=t.clientY;R=150;ovs.forEach(v=>v.style.setProperty('--r','150px'));to=1;wake()},{passive:true});
document.addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;tx=t.clientX;ty=t.clientY;wake()},{passive:true});
const lift=e=>{if(e.touches.length)return;to=0;fade=.06;wake()};
document.addEventListener('touchend',lift,{passive:true});document.addEventListener('touchcancel',lift,{passive:true});
})();
