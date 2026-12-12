/* laser level cursor: hairline red cross whose crossing point slides along each line with the mouse's position on screen (centre of screen = centre of line); arms fade at their ends (on phones and tablets a small cross appears under the finger; pressing and holding grows it to full size while the number counts up like a measurement; it fades when the finger lifts); a click or touch jots a small grey hand-written measurement on a diagonal */
(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const fine=matchMedia('(pointer:fine)').matches;
const FONT='Architects Daughter';
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Architects+Daughter&display=swap';document.head.appendChild(lk);
document.fonts&&document.fonts.load('14px "'+FONT+'"').catch(()=>{});
const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:35';
document.body.appendChild(cv);const ctx=cv.getContext('2d');
let HL=525,VL=405;const MIN=40,RGB='186,36,42',GREY='128,121,114';
let W=0,H=0,dpr=1,tgt=null,p=null,vis=0,on=false,marks=[],raf=0,fx=.5,fy=.5;
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);HL=Math.min(525,W*.85);VL=Math.min(405,H*.5);wake()};
addEventListener('resize',size);
let fade=.15,lastTouch=0,touching=false,t0=0,start=null,still=true,g=0,live=null;
const SH=130,SV=100;
const jot=(x,y)=>{const n=Math.round((300+Math.random()*5600)/5)*5;marks.push({x,y,t:performance.now(),n:n.toLocaleString('en-US')+' mm'});if(marks.length>8)marks.shift()};
if(fine){
document.addEventListener('mousemove',e=>{tgt={x:e.clientX,y:e.clientY};if(!p)p={...tgt};on=true;wake()},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{fade=.15;on=false;wake()});
document.addEventListener('mousedown',e=>{if(e.button!==0||performance.now()-lastTouch<800)return;fade=.15;jot(e.clientX,e.clientY);wake()},{passive:true});
}
document.addEventListener('touchstart',e=>{const t=e.touches[0];if(!t)return;lastTouch=t0=performance.now();fade=.2;tgt={x:t.clientX,y:t.clientY};p={...tgt};start={...tgt};fx=tgt.x/W;fy=tgt.y/H;on=touching=true;still=true;g=0;
 const a=250+Math.random()*350,b=2800+Math.random()*3100;live={x:tgt.x,y:tgt.y,t:t0,a,b,n:'',live:true};marks.push(live);if(marks.length>8)marks.shift();wake()},{passive:true});
document.addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;tgt={x:t.clientX,y:t.clientY};if(start&&Math.hypot(tgt.x-start.x,tgt.y-start.y)>12)still=false;wake()},{passive:true});
const lift=e=>{if(e.touches.length)return;fade=.06;on=touching=false;if(live){live.live=false;live.t=performance.now()-1800*.45;live=null}wake()};
document.addEventListener('touchend',lift,{passive:true});document.addEventListener('touchcancel',lift,{passive:true});
function arm(x,y,dx,dy,len,a){const ex=x+dx*len,ey=y+dy*len,g=ctx.createLinearGradient(x,y,ex,ey);
 g.addColorStop(0,'rgba('+RGB+','+.95*a+')');g.addColorStop(.55,'rgba('+RGB+','+.8*a+')');g.addColorStop(1,'rgba('+RGB+',0)');
 ctx.strokeStyle=g;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke()}
function frame(now){raf=0;ctx.clearRect(0,0,W,H);let busy=false;
 vis+=((on?1:0)-vis)*(on?.2:fade);if(Math.abs((on?1:0)-vis)>.01)busy=true;
 if(p&&tgt){p.x+=(tgt.x-p.x)*.45;p.y+=(tgt.y-p.y)*.45;if(Math.abs(tgt.x-p.x)+Math.abs(tgt.y-p.y)>.3)busy=true}
 if(touching){const hold=still?Math.min(1,Math.max(0,(now-t0-250)/1600)):0;const k=hold*hold*(3-2*hold);g+=(k-g)*(still?.25:.1);busy=true;if(live){const v=live.a+(live.b-live.a)*g;live.n=(Math.round(v/5)*5).toLocaleString('en-US')+' mm';live.x=p?p.x:live.x;live.y=p?p.y:live.y}}
 if(p&&vis>.01){const x=Math.round(p.x)+.5,y=Math.round(p.y)+.5;const tx=Math.min(1,Math.max(0,p.x/W)),ty=Math.min(1,Math.max(0,p.y/H));fx+=(tx-fx)*.12;fy+=(ty-fy)*.12;if(Math.abs(tx-fx)+Math.abs(ty-fy)>.001)busy=true;
  let hl=HL,vl=VL;if(!fine||touching||now-lastTouch<2500){hl=SH+(HL-SH)*g;vl=SV+(VL-SV)*g}const mn=Math.min(MIN,hl*.2),L=mn+(hl-2*mn)*fx,U=Math.min(MIN,vl*.2)+(vl-2*Math.min(MIN,vl*.2))*fy;arm(x,y,-1,0,L,vis);arm(x,y,1,0,hl-L,vis);arm(x,y,0,-1,U,vis);arm(x,y,0,1,vl-U,vis)}
 marks=marks.filter(m=>m.live||now-m.t<1800);
 for(const m of marks){const t=m.live?.3:(now-m.t)/1800,a=t<.12?t/.12:1-Math.max(0,(t-.5)/.5),drift=8*t;busy=true;
  ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.translate(m.x+10+drift,m.y-10-drift);ctx.rotate(-Math.PI/5);
  ctx.fillStyle='rgb('+GREY+')';ctx.font='14px "'+FONT+'",cursive';ctx.fillText(m.n,0,0);ctx.restore()}
 if(busy)wake()}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
size();
})();
