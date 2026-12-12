/* laser level cursor: red cross-lines follow the mouse; a click drops a measurement that fades */
(()=>{
if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:35';
document.body.appendChild(cv);const ctx=cv.getContext('2d');
let W=0,H=0,dpr=1;
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);wake()};
let tgt=null,p=null,vis=0,on=false,marks=[],raf=0;
addEventListener('resize',size);
document.addEventListener('mousemove',e=>{tgt={x:e.clientX,y:e.clientY};if(!p)p={...tgt};on=true;wake()},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{on=false;wake()});
document.addEventListener('mousedown',e=>{if(e.button!==0)return;const n=Math.round((300+Math.random()*5600)/5)*5;
 marks.push({x:e.clientX,y:e.clientY,t:performance.now(),txt:n.toLocaleString('en-US')+' mm'});if(marks.length>8)marks.shift();wake()},{passive:true});
function line(x1,y1,x2,y2,a){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
 ctx.strokeStyle='rgba(255,40,30,'+.12*a+')';ctx.lineWidth=6;ctx.stroke();
 ctx.strokeStyle='rgba(255,45,35,'+.28*a+')';ctx.lineWidth=2.6;ctx.stroke();
 ctx.strokeStyle='rgba(255,60,45,'+.85*a+')';ctx.lineWidth=1;ctx.stroke()}
function frame(now){raf=0;ctx.clearRect(0,0,W,H);let busy=false;
 vis+=((on?1:0)-vis)*.15;if(Math.abs((on?1:0)-vis)>.01)busy=true;
 if(p&&tgt){p.x+=(tgt.x-p.x)*.4;p.y+=(tgt.y-p.y)*.4;if(Math.abs(tgt.x-p.x)+Math.abs(tgt.y-p.y)>.3)busy=true}
 if(p&&vis>.01){const a=vis*(.93+.07*Math.sin(now/41)*Math.sin(now/97));busy=true;
  line(0,p.y,W,p.y,a);line(p.x,0,p.x,H,a);
  ctx.fillStyle='rgba(255,40,30,'+.22*a+')';ctx.beginPath();ctx.arc(p.x,p.y,8,0,7);ctx.fill()}
 marks=marks.filter(m=>now-m.t<1600);
 for(const m of marks){const t=(now-m.t)/1600,a=t<.15?t/.15:1-Math.max(0,(t-.45)/.55),s=Math.min(1,t*6),dy=-18*t;busy=true;
  ctx.globalAlpha=Math.max(0,a);ctx.strokeStyle='#ff3b2f';ctx.lineWidth=1.5;ctx.beginPath();
  ctx.moveTo(m.x-9*s,m.y);ctx.lineTo(m.x+9*s,m.y);ctx.moveTo(m.x,m.y-9*s);ctx.lineTo(m.x,m.y+9*s);ctx.stroke();
  ctx.font='600 12px Manrope,system-ui,sans-serif';const w=ctx.measureText(m.txt).width+16;let bx=m.x+12,by=m.y-30+dy;if(bx+w>W-6)bx=m.x-12-w;if(by<6)by=m.y+14;
  ctx.fillStyle='#ba3430';ctx.fillRect(bx,by,w,22);ctx.fillStyle='#fff';ctx.fillText(m.txt,bx+8,by+15)}
 ctx.globalAlpha=1;if(busy)wake()}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
size();
})();
