/* laser level cursor: a small hairline red cross follows the mouse (or the finger on phones and tablets); its crossing point slides along each line with the pointer's position on screen, and the arms fade at their ends.
   Press and hold (mouse button or finger) and the lines grow out to full size while a hand-written grey measurement counts up on a diagonal; release and the number fades and the cross shrinks back. */
(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const fine=matchMedia('(pointer:fine)').matches;
const FONT='Architects Daughter';
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Architects+Daughter&display=swap';document.head.appendChild(lk);
document.fonts&&document.fonts.load('14px "'+FONT+'"').catch(()=>{});
const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:35';
document.body.appendChild(cv);const ctx=cv.getContext('2d');
const MIN=40,RGB='186,36,42',GREY='128,121,114';
let W=0,H=0,dpr=1,HL=525,VL=405,SH=130,SV=100;
let tgt=null,p=null,vis=0,on=false,fade=.15,marks=[],raf=0,fx=.5,fy=.5;
let pressing=false,t0=0,start=null,still=true,g=0,live=null,lastTouch=0;
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 HL=Math.min(525,W*.85);VL=Math.min(405,H*.5);SH=fine?170:130;SV=fine?130:100;wake()};
addEventListener('resize',size);
function press(x,y){t0=performance.now();start={x,y};still=true;pressing=true;
 const a=250+Math.random()*350,b=2800+Math.random()*3100;live={x,y,a,b,n:'',live:true};marks.push(live);if(marks.length>8)marks.shift();wake()}
function release(){pressing=false;if(live){live.live=false;live.t=performance.now()-1800*.45;live=null}wake()}
function moved(x,y){if(start&&Math.hypot(x-start.x,y-start.y)>12)still=false}
if(fine){
 document.addEventListener('mousemove',e=>{tgt={x:e.clientX,y:e.clientY};if(!p)p={...tgt};on=true;fade=.15;if(pressing)moved(tgt.x,tgt.y);wake()},{passive:true});
 document.documentElement.addEventListener('mouseleave',()=>{fade=.15;on=false;if(pressing)release();wake()});
 document.addEventListener('mousedown',e=>{if(e.button!==0||performance.now()-lastTouch<800)return;tgt={x:e.clientX,y:e.clientY};if(!p)p={...tgt};on=true;press(tgt.x,tgt.y)},{passive:true});
 addEventListener('mouseup',e=>{if(e.button===0&&pressing)release()},{passive:true});
 addEventListener('blur',()=>{if(pressing)release()});
}
document.addEventListener('touchstart',e=>{const t=e.touches[0];if(!t)return;lastTouch=performance.now();fade=.2;tgt={x:t.clientX,y:t.clientY};p={...tgt};fx=tgt.x/W;fy=tgt.y/H;on=true;g=0;press(tgt.x,tgt.y)},{passive:true});
document.addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;tgt={x:t.clientX,y:t.clientY};moved(tgt.x,tgt.y);wake()},{passive:true});
const lift=e=>{if(e.touches.length)return;lastTouch=performance.now();fade=.06;on=false;release()};
document.addEventListener('touchend',lift,{passive:true});document.addEventListener('touchcancel',lift,{passive:true});
function arm(x,y,dx,dy,len,a){if(len<1)return;const ex=x+dx*len,ey=y+dy*len,gr=ctx.createLinearGradient(x,y,ex,ey);
 gr.addColorStop(0,'rgba('+RGB+','+.95*a+')');gr.addColorStop(.55,'rgba('+RGB+','+.8*a+')');gr.addColorStop(1,'rgba('+RGB+',0)');
 ctx.strokeStyle=gr;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke()}
function frame(now){raf=0;ctx.clearRect(0,0,W,H);let busy=false;
 vis+=((on?1:0)-vis)*(on?.2:fade);if(Math.abs((on?1:0)-vis)>.01)busy=true;
 if(p&&tgt){p.x+=(tgt.x-p.x)*.45;p.y+=(tgt.y-p.y)*.45;if(Math.abs(tgt.x-p.x)+Math.abs(tgt.y-p.y)>.3)busy=true}
 if(pressing){const hold=still?Math.min(1,Math.max(0,(now-t0-250)/1600)):0,k=hold*hold*(3-2*hold);g+=(k-g)*(still?.25:.1);busy=true;
  if(live&&p){const v=live.a+(live.b-live.a)*g;live.n=(Math.round(v/5)*5).toLocaleString('en-US')+' mm';live.x=p.x;live.y=p.y}}
 else if(g>.001){g+=(0-g)*.08;busy=true}else g=0;
 if(p&&vis>.01){const x=Math.round(p.x)+.5,y=Math.round(p.y)+.5,tx=Math.min(1,Math.max(0,p.x/W)),ty=Math.min(1,Math.max(0,p.y/H));
  fx+=(tx-fx)*.12;fy+=(ty-fy)*.12;if(Math.abs(tx-fx)+Math.abs(ty-fy)>.001)busy=true;
  const hl=SH+(HL-SH)*g,vl=SV+(VL-SV)*g,mh=Math.min(MIN,hl*.2),mv=Math.min(MIN,vl*.2),L=mh+(hl-2*mh)*fx,U=mv+(vl-2*mv)*fy;
  arm(x,y,-1,0,L,vis);arm(x,y,1,0,hl-L,vis);arm(x,y,0,-1,U,vis);arm(x,y,0,1,vl-U,vis)}
 marks=marks.filter(m=>m.live||now-m.t<1800);
 for(const m of marks){if(!m.n)continue;const t=m.live?.3:(now-m.t)/1800,a=t<.12?t/.12:1-Math.max(0,(t-.5)/.5),drift=8*t;busy=true;
  ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.translate(m.x+10+drift,m.y-10-drift);ctx.rotate(-Math.PI/5);
  ctx.fillStyle='rgb('+GREY+')';ctx.font='14px "'+FONT+'",cursive';ctx.fillText(m.n,0,0);ctx.restore()}
 if(busy)wake()}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
size();
})();
