/* laser level cursor: hairline red cross with uneven arms (the long arm trails behind the mouse's horizontal direction) that fade at their ends follows the mouse; a click jots a small grey hand-written measurement on a diagonal */
(()=>{
if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const FONT='Architects Daughter';
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Architects+Daughter&display=swap';document.head.appendChild(lk);
document.fonts&&document.fonts.load('14px "'+FONT+'"').catch(()=>{});
const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:35';
document.body.appendChild(cv);const ctx=cv.getContext('2d');
const ARMS={l:425,r:100,u:150,d:255},RGB='186,36,42',GREY='128,121,114';
let W=0,H=0,dpr=1,tgt=null,p=null,vis=0,on=false,marks=[],raf=0,vx=0,side=1,sideT=1,sideV=0;
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);wake()};
addEventListener('resize',size);
document.addEventListener('mousemove',e=>{if(tgt){vx=vx*.7+(e.clientX-tgt.x)*.3;if(vx>1.2)sideT=1;else if(vx<-1.2)sideT=-1}tgt={x:e.clientX,y:e.clientY};if(!p)p={...tgt};on=true;wake()},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{on=false;wake()});
document.addEventListener('mousedown',e=>{if(e.button!==0)return;const n=Math.round((300+Math.random()*5600)/5)*5;
 marks.push({x:e.clientX,y:e.clientY,t:performance.now(),n:n.toLocaleString('en-US')+' mm'});if(marks.length>8)marks.shift();wake()},{passive:true});
function arm(x,y,dx,dy,len,a){const ex=x+dx*len,ey=y+dy*len,g=ctx.createLinearGradient(x,y,ex,ey);
 g.addColorStop(0,'rgba('+RGB+','+.95*a+')');g.addColorStop(.55,'rgba('+RGB+','+.8*a+')');g.addColorStop(1,'rgba('+RGB+',0)');
 ctx.strokeStyle=g;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke()}
function frame(now){raf=0;ctx.clearRect(0,0,W,H);let busy=false;
 vis+=((on?1:0)-vis)*.15;if(Math.abs((on?1:0)-vis)>.01)busy=true;
 if(p&&tgt){p.x+=(tgt.x-p.x)*.45;p.y+=(tgt.y-p.y)*.45;if(Math.abs(tgt.x-p.x)+Math.abs(tgt.y-p.y)>.3)busy=true}
 sideV=(sideV+(sideT-side)*.06)*.78;side+=sideV;if(Math.abs(sideT-side)>.002||Math.abs(sideV)>.002)busy=true;
 if(p&&vis>.01){const x=Math.round(p.x)+.5,y=Math.round(p.y)+.5;const k=(side+1)/2,L=ARMS.r+(ARMS.l-ARMS.r)*k,Rr=Math.max(20,ARMS.l+ARMS.r-L);arm(x,y,-1,0,L,vis);arm(x,y,1,0,Rr,vis);arm(x,y,0,-1,ARMS.u,vis);arm(x,y,0,1,ARMS.d,vis)}
 marks=marks.filter(m=>now-m.t<1800);
 for(const m of marks){const t=(now-m.t)/1800,a=t<.12?t/.12:1-Math.max(0,(t-.5)/.5),drift=8*t;busy=true;
  ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.translate(m.x+10+drift,m.y-10-drift);ctx.rotate(-Math.PI/5);
  ctx.fillStyle='rgb('+GREY+')';ctx.font='14px "'+FONT+'",cursive';ctx.fillText(m.n,0,0);ctx.restore()}
 if(busy)wake()}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
size();
})();
