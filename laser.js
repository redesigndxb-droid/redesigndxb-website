/* laser level cursor: hairline red cross that fades at its ends follows the mouse; a click jots a hand-written measurement that fades */
(()=>{
if(!matchMedia('(pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const FONT='Architects Daughter';
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Architects+Daughter&display=swap';document.head.appendChild(lk);
document.fonts&&document.fonts.load('22px "'+FONT+'"').catch(()=>{});
const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:35';
document.body.appendChild(cv);const ctx=cv.getContext('2d');
const ARM=170,RGB='186,36,42';
let W=0,H=0,dpr=1,tgt=null,p=null,vis=0,on=false,marks=[],raf=0;
const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);wake()};
addEventListener('resize',size);
document.addEventListener('mousemove',e=>{tgt={x:e.clientX,y:e.clientY};if(!p)p={...tgt};on=true;wake()},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{on=false;wake()});
document.addEventListener('mousedown',e=>{if(e.button!==0)return;const n=Math.round((300+Math.random()*5600)/5)*5;
 marks.push({x:e.clientX,y:e.clientY,t:performance.now(),n:n.toLocaleString('en-US'),r:(Math.random()-.5)*.14});if(marks.length>8)marks.shift();wake()},{passive:true});
function arm(x,y,horiz,a){const g=horiz?ctx.createLinearGradient(x-ARM,y,x+ARM,y):ctx.createLinearGradient(x,y-ARM,x,y+ARM);
 g.addColorStop(0,'rgba('+RGB+',0)');g.addColorStop(.28,'rgba('+RGB+','+.75*a+')');g.addColorStop(.5,'rgba('+RGB+','+.95*a+')');g.addColorStop(.72,'rgba('+RGB+','+.75*a+')');g.addColorStop(1,'rgba('+RGB+',0)');
 ctx.strokeStyle=g;ctx.lineWidth=.8;ctx.beginPath();if(horiz){ctx.moveTo(x-ARM,y);ctx.lineTo(x+ARM,y)}else{ctx.moveTo(x,y-ARM);ctx.lineTo(x,y+ARM)}ctx.stroke()}
function frame(now){raf=0;ctx.clearRect(0,0,W,H);let busy=false;
 vis+=((on?1:0)-vis)*.15;if(Math.abs((on?1:0)-vis)>.01)busy=true;
 if(p&&tgt){p.x+=(tgt.x-p.x)*.45;p.y+=(tgt.y-p.y)*.45;if(Math.abs(tgt.x-p.x)+Math.abs(tgt.y-p.y)>.3)busy=true}
 if(p&&vis>.01){const x=Math.round(p.x)+.5,y=Math.round(p.y)+.5;arm(x,y,true,vis);arm(x,y,false,vis)}
 marks=marks.filter(m=>now-m.t<1800);
 for(const m of marks){const t=(now-m.t)/1800,a=t<.12?t/.12:1-Math.max(0,(t-.5)/.5),dy=-14*t;busy=true;
  ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.translate(m.x+14,m.y-16+dy);ctx.rotate(m.r);
  ctx.fillStyle='rgb('+RGB+')';ctx.font='24px "'+FONT+'",cursive';ctx.fillText(m.n,0,0);
  const w=ctx.measureText(m.n).width;ctx.font='15px "'+FONT+'",cursive';ctx.fillText('mm',w+5,0);
  ctx.strokeStyle='rgba('+RGB+',.8)';ctx.lineWidth=1.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-2,7);ctx.quadraticCurveTo(w*.5,10,w+26,5);ctx.stroke();ctx.restore();
  ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.strokeStyle='rgb('+RGB+')';ctx.lineWidth=1;const s=6;ctx.beginPath();ctx.moveTo(m.x-s,m.y-s);ctx.lineTo(m.x+s,m.y+s);ctx.moveTo(m.x+s,m.y-s);ctx.lineTo(m.x-s,m.y+s);ctx.stroke();ctx.restore()}
 if(busy)wake()}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
size();
})();
