/* tape measure: drag anywhere on the page (press and hold, then drag, on phones and tablets) to pull out a tape measure with a live reading; let go and it snaps back into its case */
(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:35';
document.body.appendChild(cv);const ctx=cv.getContext('2d');
const MM=4,SKIP='a,button,input,select,textarea,label,summary,dialog,[role=button],.wa,.cmp,.stages';
let W=0,H=0,dpr=1,raf=0,ac=null;
let s=null,e=null,state='idle',pend=null,lt=null,ret=0,retLen=0,lastTick=0;
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);wake()};
addEventListener('resize',size);
function audio(){try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(_){}}
function click(v,f){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+.025);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.03)}
function zip(){if(!ac)return;for(let i=0;i<9;i++)setTimeout(()=>click(.03+.01*i,1400+i*120),i*Math.max(12,42-i*4));setTimeout(()=>click(.12,320),360)}
const len=()=>s&&e?Math.hypot(e.x-s.x,e.y-s.y):0;
function begin(x,y){s={x,y};e={x,y};state='pull';audio();click(.08,600);getSelection&&getSelection().removeAllRanges();document.documentElement.style.userSelect='none';wake()}
function end(){if(state!=='pull')return;state='ret';ret=performance.now();retLen=len();document.documentElement.style.userSelect='';zip();wake()}
function move(x,y){if(state!=='pull')return;e={x,y};const mm=len()*MM;if(Math.abs(mm-lastTick)>=100){lastTick=Math.round(mm/100)*100;click(.015,2200)}wake()}
/* mouse: drag on any empty part of the page */
document.addEventListener('mousedown',ev=>{if(ev.button!==0||ev.target.closest(SKIP))return;pend={x:ev.clientX,y:ev.clientY}},{passive:true});
document.addEventListener('mousemove',ev=>{if(pend&&state!=='pull'&&Math.hypot(ev.clientX-pend.x,ev.clientY-pend.y)>8){begin(pend.x,pend.y);pend=null}move(ev.clientX,ev.clientY)},{passive:true});
addEventListener('mouseup',()=>{pend=null;end()});addEventListener('blur',()=>{pend=null;end()});
/* touch: press and hold, then drag */
document.addEventListener('touchstart',ev=>{const t=ev.touches[0];if(!t||ev.touches.length>1||ev.target.closest(SKIP))return;const p0={x:t.clientX,y:t.clientY};clearTimeout(lt);
 lt=setTimeout(()=>{begin(p0.x,p0.y);navigator.vibrate&&navigator.vibrate(12)},380);pend=p0},{passive:true});
document.addEventListener('touchmove',ev=>{const t=ev.touches[0];if(!t)return;if(state==='pull'){ev.preventDefault();move(t.clientX,t.clientY)}else if(pend&&Math.hypot(t.clientX-pend.x,t.clientY-pend.y)>8){clearTimeout(lt);pend=null}},{passive:false});
const tend=()=>{clearTimeout(lt);pend=null;end()};document.addEventListener('touchend',tend,{passive:true});document.addEventListener('touchcancel',tend,{passive:true});
document.addEventListener('contextmenu',ev=>{if(state==='pull')ev.preventDefault()});
function drawTape(L,ang,alpha){ctx.save();ctx.globalAlpha=alpha;ctx.translate(s.x,s.y);ctx.rotate(ang);
 const off=22,TW=15,run=Math.max(0,L-off);
 if(run>0){ctx.fillStyle='#f3c623';ctx.fillRect(off,-TW/2,run,TW);ctx.fillStyle='rgba(0,0,0,.12)';ctx.fillRect(off,TW/2-2,run,2);
  ctx.strokeStyle='#1c1a19';ctx.lineWidth=.8;ctx.beginPath();
  for(let d=0;d*1<=run;d+=5){const x=off+d,mm=d*MM,big=mm%100===0,mid=mm%50===0;const h=big?7:mid?5:3;ctx.moveTo(x,-TW/2);ctx.lineTo(x,-TW/2+h)}ctx.stroke();
  ctx.fillStyle='#1c1a19';ctx.font='600 8px Manrope,system-ui,sans-serif';ctx.textAlign='center';
  for(let d=25;d<=run;d+=25){ctx.fillText(String(d*MM/10),off+d,TW/2-2.5)}
  ctx.fillStyle='#ba3430';ctx.font='600 7px Manrope,system-ui,sans-serif';for(let d=250;d<=run;d+=250)ctx.fillText('▼',off+d,-TW/2+11)
  ctx.fillStyle='#9a9590';ctx.fillRect(off+run-1,-TW/2-3,4,TW+6);ctx.fillStyle='#6b645d';ctx.fillRect(off+run+2,-TW/2-3,2,TW+6)}
 ctx.fillStyle='#ba3430';ctx.beginPath();ctx.roundRect?ctx.roundRect(-24,-24,48,48,12):ctx.rect(-24,-24,48,48);ctx.fill();
 ctx.fillStyle='#9a2a27';ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.fill();ctx.fillStyle='#e9e2d6';ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fill();
 ctx.fillStyle='#1c1a19';ctx.fillRect(18,-10,8,20);
 ctx.restore()}
function frame(now){raf=0;ctx.clearRect(0,0,W,H);let busy=false;
 if(state==='pull'&&s&&e){const L=len(),ang=Math.atan2(e.y-s.y,e.x-s.x);drawTape(L,ang,1);
  const mm=Math.round(L*MM/5)*5,txt=mm.toLocaleString('en-US')+' mm';ctx.font='600 13px Manrope,system-ui,sans-serif';const w=ctx.measureText(txt).width+18;
  let bx=e.x+14,by=e.y-38;if(bx+w>W-6)bx=e.x-14-w;if(by<6)by=e.y+16;ctx.fillStyle='#1c1a19';ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,w,26,13):ctx.rect(bx,by,w,26);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText(txt,bx+9,by+17.5)}
 else if(state==='ret'){const t=Math.min(1,(now-ret)/380),k=t*t*t,ang=Math.atan2(e.y-s.y,e.x-s.x),L=retLen*(1-k);
  drawTape(L,ang,t<.75?1:1-(t-.75)/.25);busy=true;if(t>=1){state='idle';lastTick=0}}
 if(busy)wake()}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
size();
})();
