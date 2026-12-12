/* hidden floor plan: an architectural plan lies under the empty parts of the page and is revealed in a soft circle around the mouse (or under the finger on phones and tablets) */
(()=>{
const layer=document.createElement('div');layer.setAttribute('aria-hidden','true');
layer.style.cssText='position:fixed;inset:0;z-index:-1;pointer-events:none;background:url(img/plan.svg?v=2) center 0/1400px 1000px repeat;opacity:0;--mx:-999px;--my:-999px;--r:190px;'+
 '-webkit-mask-image:radial-gradient(circle var(--r) at var(--mx) var(--my),#000 0,rgba(0,0,0,.9) 40%,transparent 100%);mask-image:radial-gradient(circle var(--r) at var(--mx) var(--my),#000 0,rgba(0,0,0,.9) 40%,transparent 100%)';
document.body.prepend(layer);
const st=document.createElement('style');st.textContent=':root[data-theme=dark] .fp-layer{filter:invert(1) hue-rotate(180deg)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .fp-layer{filter:invert(1) hue-rotate(180deg)}}';
document.head.appendChild(st);layer.className='fp-layer';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let tx=-999,ty=-999,x=-999,y=-999,o=0,to=0,raf=0,fade=.12;
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(){raf=0;const k=reduce?1:.22;if(x<-900){x=tx;y=ty}x+=(tx-x)*k;y+=(ty-y)*k;o+=(to-o)*(to?.15:fade);
 layer.style.setProperty('--mx',x.toFixed(1)+'px');layer.style.setProperty('--my',y.toFixed(1)+'px');layer.style.opacity=o.toFixed(3);
 layer.style.backgroundPosition='center '+(-scrollY)+'px';
 if(Math.abs(tx-x)+Math.abs(ty-y)>.3||Math.abs(to-o)>.005)wake()}
addEventListener('scroll',wake,{passive:true});
if(matchMedia('(pointer:fine)').matches){
 document.addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY;to=1;fade=.12;wake()},{passive:true});
 document.documentElement.addEventListener('mouseleave',()=>{to=0;wake()});
}
document.addEventListener('touchstart',e=>{const t=e.touches[0];if(!t)return;tx=x=t.clientX;ty=y=t.clientY;layer.style.setProperty('--r','150px');to=1;wake()},{passive:true});
document.addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;tx=t.clientX;ty=t.clientY;wake()},{passive:true});
const lift=e=>{if(e.touches.length)return;to=0;fade=.06;wake()};
document.addEventListener('touchend',lift,{passive:true});document.addEventListener('touchcancel',lift,{passive:true});
})();
