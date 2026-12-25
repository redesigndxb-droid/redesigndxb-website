/* Winter snow. scene() = falling snow over a dark area that settles on its headline and buttons.
   ledge() = a fluffy layer resting on the top edge of a section, photo, card or button.
   Used on the homepage and /reimagine. Switches itself off after SNOW_ENDS (Dubai time). Loaded by functions/_middleware.js; to stop it sooner, set SNOW to false there. */
if(Date.now()<Date.parse('2027-01-11T00:00:00+04:00')){ // SNOW_ENDS: last snowy day is 10 January 2027
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,R=Math.random;
const HOLD=11000,GROW=7;            // ms each headline stays, seconds for snow to build
const D=Math.min(devicePixelRatio||1,2),all=[];
let amount=1,settle=true;           // amount: 1 = light, 2.4 = heavy
const css=document.createElement('style');
css.textContent='.snow-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.snow-edge{position:relative;height:0;z-index:4;pointer-events:none}.snow-ledge{position:absolute;height:54px;z-index:4;pointer-events:none}.rim-top{position:relative;overflow:hidden;isolation:isolate}.rim-top .in{position:relative;z-index:2}';
document.head.append(css);

// soft round flake, drawn once
const dot=document.createElement('canvas');dot.width=dot.height=32;
{const c=dot.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.45,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,32,32)}

function tuft(k){
  const e=k.p*(2-k.p),c=k.img,o=k.over,P=4,up=k.max+5;k.at=k.p;k.cw=k.w+2*o+2*P;k.ch=up+k.span+8;k.cx=k.x-o-P;k.cy=k.y0-up;
  c.width=Math.ceil(k.cw*D);c.height=Math.ceil(k.ch*D);
  const g=c.getContext('2d');g.scale(D,D);g.translate(P+o,up);
  const n=k.t.length,T=[];
  for(let x=-o;x<=k.w+o+.01;x+=.5){
    const u=(x+o)/(k.w+2*o),dome=Math.max(0,1-Math.abs(2*u-1)**2.4)**.5;let l=k.lumps.length?.6:1;
    for(const q of k.lumps){const v=(x-q.x)/q.r;if(v>-1&&v<1)l=Math.max(l,q.h*(1-v*v)**.5)}
    const y=k.t[Math.min(n-1,Math.max(0,Math.round(x*D)))]-k.y0;T.push([x,y-k.max*dome*l*e,y+(.5+1.5*dome*(.6+.4*Math.sin(x*.8+k.x)))*e])}
  g.beginPath();T.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));for(let i=T.length;i--;)g.lineTo(T[i][0],T[i][2]);g.closePath();
  g.lineJoin='round';g.fillStyle='#fff';g.fill();
  g.globalCompositeOperation='source-atop';                // cool shade underneath, follows the letter
  for(const[lw,al]of[[4.2,.22],[2.4,.34],[1.1,.5]]){g.beginPath();T.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[2]));g.strokeStyle=`rgba(116,150,184,${al})`;g.lineWidth=lw;g.stroke()}
  g.globalCompositeOperation='source-over';
  for(const f of k.fuzz){const q=T[Math.floor(f.u*(T.length-1))],r=f.r*1.35*Math.min(1,e*1.4),y=f.d>.35?q[1]+(f.s-.4)*1.3:q[1]+(q[2]-q[1])*f.s*.7;g.globalAlpha=.8;g.drawImage(dot,q[0]-r,y-r,2*r,2*r)}
}
// a fluffy pile: round lumps on top, soft drips over the edge, shaded and grainy
function pile(x,y,w,z=1){
  const lumps=[],drips=[],fuzz=[],big=(innerWidth<700?10:13)*z;
  for(let q=2;q<w-2;){const r=(9+R()*17)*z*z;lumps.push({x:q+r*.5,r,h:big*(.5+R()*.5)});q+=r*(.75+R()*.45)}
  for(let q=5+R()*8;q<w-6;){const r=(5+R()*11)*z;drips.push({x:q,r,h:2.5+R()*R()*9*z});q+=r*(1.1+R()*1.5)}
  for(let i=0,n=w*1.5;i<n;i++)fuzz.push({u:R(),d:R(),r:.7+R()*1.5,s:R()});
  return{x,w,y,z,lumps,drips,fuzz,p:still?1:0,rate:1/(GROW*1.1),btn:true,img:document.createElement('canvas'),at:-1};
}
const PX=16,PY=30,PH=54;
function paint(k){
  const e=k.p*(2-k.p),c=k.img,w=k.w;k.at=k.p;c.width=(w+2*PX)*D;c.height=PH*D;
  const g=c.getContext('2d');g.scale(D,D);g.translate(PX,PY);
  const side=x=>Math.min(1,Math.max(0,Math.min(x+3,w+3-x)/11))**.5;
  const top=x=>{let h=k.base||2.5;for(const l of k.lumps){const u=(x-l.x)/l.r;if(u>-1&&u<1)h=Math.max(h,l.h*(1-u*u)**.6)}return(h+Math.sin(x*.9)*.35)*e*side(x)};
  const low=x=>{let h=1.2;for(const l of k.drips){const u=(x-l.x)/l.r;if(u>-1&&u<1)h=Math.max(h,1.2+l.h*(1-u*u)**1.3)}return h*Math.max(0,e*1.25-.25)*side(x)};
  const T=[];for(let x=-3;x<=w+3;x++)T.push([x,(top(x-2)+top(x-1)+top(x)*2+top(x+1)+top(x+2))/6,low(x)]);
  const shape=dy=>{g.beginPath();T.forEach(([x,t],i)=>g[i?'lineTo':'moveTo'](x,dy-t));for(let i=T.length;i--;)g.lineTo(T[i][0],T[i][2]+dy);g.closePath()};
  g.fillStyle='rgba(10,14,20,.2)';shape(2.2);g.fill();shape(1.1);g.fill();     // shadow on the button
  const b=g.createLinearGradient(0,-13*k.z,0,k.z>1?14:11);b.addColorStop(0,'#fff');b.addColorStop(.5,'#f7fafd');b.addColorStop(.74,'#dbe6f0');b.addColorStop(1,'#b4c8da');
  g.fillStyle=b;shape(0);g.fill();
  g.globalCompositeOperation='source-atop';
  for(const l of k.lumps){const y=-l.h*e*.25,q=g.createRadialGradient(l.x+l.r*.55,y+4,0,l.x+l.r*.55,y+4,l.r*.7);q.addColorStop(0,'rgba(150,178,204,.34)');q.addColorStop(1,'rgba(150,178,204,0)');g.fillStyle=q;g.fillRect(l.x-l.r,-30,l.r*3,54);
    const v=-l.h*e*.62,z=g.createRadialGradient(l.x-l.r*.15,v,0,l.x-l.r*.15,v,l.r*.65);z.addColorStop(0,'rgba(255,255,255,.95)');z.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=z;g.fillRect(l.x-l.r,-30,l.r*2,54)}
  for(const f of k.fuzz){const t=T[Math.floor(f.u*(T.length-1))];g.fillStyle=f.s>.3?'rgba(255,255,255,.8)':'rgba(140,168,196,.16)';g.beginPath();g.arc(t[0],-t[1]+f.d*(t[1]+t[2]),f.r*.55,0,7);g.fill()}
  g.globalCompositeOperation='source-over';
  for(const f of k.fuzz){const t=T[Math.floor(f.s*(T.length-1))],edge=f.d>.3?-t[1]-(f.u-.5)*1.8:t[2]+(f.u-.6)*1.6,q=f.r*1.25*Math.min(1,e*1.5);g.globalAlpha=f.d>.3?.75:.45;g.drawImage(dot,t[0]-q,edge-q,q*2,q*2)} // powdery edge
}
const stale=(k,step)=>k.at<0||Math.abs(k.p-k.at)>step||(k.p!==k.at&&(k.p===1||k.p===0));
const grow=(k,dt)=>{
  if(k.drop){k.p=Math.max(0,k.p-dt*6);if(!k.p){k.drop=false;k.rest=1.4+R()}return} // brushed off, then waits
  if(k.rest>0){k.rest-=dt;return}
  if(k.p<1)k.p=Math.min(1,k.p+k.rate*dt*(amount>1?1.6:1))};

/* Scatter: a finger or mouse passing over the snow blows it off softly, and it settles again. */
const COL=3;                         // piles are cleared in 3px columns
let dust=[],air=null,A=null;
function puff(x,y,r,dx,dy){          // x,y on screen; dust lives on one layer over the page
  if(dust.length>420)return;
  const a=R()*6.3,sp=12+R()*46;
  dust.push({x,y:y+scrollY,vx:Math.cos(a)*sp+dx*(2+R()*4),vy:Math.sin(a)*sp*.7-26-R()*34+dy*(1+R()*2),r,p:R()*6.3,a:1,life:1.1+R()*1.1});
}
function blow(dt,t){
  if(!dust.length){if(air&&air.style.display!=='none')air.style.display='none';return}
  if(!air){air=document.createElement('canvas');air.setAttribute('aria-hidden','true');air.style.cssText='position:fixed;left:0;top:0;pointer-events:none;z-index:35';document.body.append(air);A=air.getContext('2d')}
  const w=document.documentElement.clientWidth,h=innerHeight;air.style.display='';
  if(air.width!==Math.round(w*D)||air.height!==Math.round(h*D)){air.width=Math.round(w*D);air.height=Math.round(h*D);air.style.width=w+'px';air.style.height=h+'px'}
  A.setTransform(D,0,0,D,0,0);A.clearRect(0,0,w,h);
  const drag=Math.exp(-dt*2.6);
  dust=dust.filter(b=>(b.a-=dt/b.life)>0);
  for(const b of dust){b.vx*=drag;b.vy=b.vy*drag+62*dt;b.x+=(b.vx+Math.sin(t/260+b.p)*9)*dt;b.y+=b.vy*dt;
    const q=b.r*1.5;A.globalAlpha=Math.min(1,b.a*1.6)*.95;A.drawImage(dot,b.x-q,b.y-scrollY-q,q*2,q*2)}
}
// clear a pile around lx; ox,oy = where the pile sits on screen
function brush(k,lx,rad,ox,oy,dx,dy){
  if(k.p<.15)return;
  if(!k.m){const n=Math.ceil((k.w+2*PX)/COL);k.m=new Float32Array(n).fill(1);k.g=new Float32Array(n).fill(1);k.wait=new Float32Array(n)}
  const a=Math.max(0,Math.floor((lx-rad+PX)/COL)),b=Math.min(k.m.length-1,Math.ceil((lx+rad+PX)/COL));
  for(let i=a;i<=b;i++){const x=i*COL-PX,d=Math.min(1,Math.abs(x-lx)/rad),to=d*d*(3-2*d),off=k.g[i]-to;
    if(off<=0){if(to<.6)k.wait[i]=1.2;continue}
    k.g[i]=to;k.wait[i]=1.2+R()*.5;k.live=true;
    if(x>-3&&x<k.w+3&&R()<off*(k.w>500?.75:1.1))puff(ox+x,oy-R()*12*k.z*k.p,.9+R()*2.1,dx,dy)}
}
function heal(k,dt){                 // returns true while the pile is changing shape
  if(!k.live)return false;let busy=false;
  for(let i=0;i<k.m.length;i++){
    if(k.wait[i]>0)k.wait[i]-=dt;else if(k.g[i]<1)k.g[i]=Math.min(1,k.g[i]+dt*.2);
    k.m[i]+=(k.g[i]-k.m[i])*Math.min(1,dt*13);if(k.m[i]<.997)busy=true}
  if(!busy){k.live=false;k.m.fill(1)}
  return true;
}
function show(c,k,x,y){              // draw a pile, thinner where it was brushed
  if(!k.live){c.drawImage(k.img,x,y,k.w+2*PX,PH);return}
  const W=k.w+2*PX;let i=0;const n=k.m.length;
  while(i<n){let j=i+1;const m=k.m[i];if(m>.997)while(j<n&&k.m[j]>.997)j++;
    const X=i*COL,w=Math.min(W,j*COL)-X;if(w>0&&m>.08)c.drawImage(k.img,X*D,0,w*D,PH*D,x+X,y+PY*(1-m),w,PH*m);i=j}
}

function scene(host,{lines=[],btns='',density=1}){
  const mk=z=>{const c=document.createElement('canvas');c.className='snow-cv';c.style.zIndex=z;c.setAttribute('aria-hidden','true');host.append(c);return c};
  const back=mk(1),front=mk(3),B=back.getContext('2d'),F=front.getContext('2d');
  let W=0,H=0,flakes=[],caps=[],bits=[],swap=0,timer=0,idx=Math.max(0,lines.findIndex(l=>l.classList.contains('on'))),seen=false,begun=false;
  const flake=y=>{const z=R();return{x:R()*(W+80)-40,y,z,r:1.1+z*z*3.4,v:22+z*48,p:R()*6.3,w:.4+R()*.8,a:.35+z*.55,px:0,py:0}};
  function fill(){const n=still?0:Math.round(Math.min(150,34+W/16)*amount*density);while(flakes.length<n)flakes.push(flake(R()*H));flakes.length=n}
  function size(){W=host.clientWidth;H=host.clientHeight;for(const c of[back,front]){c.width=W*D;c.height=H*D}fill()}
// find every upward-facing edge of the headline letters
function measure(keep){
  const old=caps;caps=[];if(!settle)return;
  const o=host.getBoundingClientRect(),span=lines[idx],c=document.createElement('canvas');c.width=W*D;c.height=H*D;
  const g=c.getContext('2d',{willReadFrequently:true});g.scale(D,D);g.textBaseline='alphabetic';
  const fs=parseFloat(getComputedStyle(span).fontSize),rows=new Map(),walk=document.createTreeWalker(span,4),rg=document.createRange();let t;
  while(t=walk.nextNode()){
    const s=getComputedStyle(t.parentNode);g.font=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m=g.measureText('x');
    for(let i=0;i<t.length;i++){if(!t.data[i].trim())continue;
      rg.setStart(t,i);rg.setEnd(t,i+1);const b=rg.getBoundingClientRect(),x=b.left-o.left,y=b.top-o.top;
      const asc=m.fontBoundingBoxAscent||fs*.9,desc=m.fontBoundingBoxDescent||fs*.25,base=y+(b.height-asc-desc)/2+asc;
      
      const k=Math.round(base/8),r=rows.get(k)||{y0:base-fs*.86,y1:base+2,x0:1e9,x1:0,ch:[]};r.x0=Math.min(r.x0,x-3);r.x1=Math.max(r.x1,b.right-o.left+6);r.ch.push([t.data[i],x,base,g.font]);rows.set(k,r)}
  }
  for(const r of rows.values()){ // one line at a time, so letters above never mix in
    g.clearRect(0,0,W,H);for(const[a,x,y,f]of r.ch){g.font=f;g.fillText(a,x,y)}
    const X=Math.max(0,Math.floor(r.x0*D)),Y=Math.max(0,Math.floor(r.y0*D)),w=Math.ceil((r.x1-r.x0)*D),h=Math.ceil((r.y1-r.y0)*D),d=g.getImageData(X,Y,w,h).data;
    let run=null,last=0;const end=()=>{if(run&&run.t.length>=2.5*D)cap(run.x/D,run.t.map(q=>q/D),fs);run=null};
    for(let x=0;x<w;x++){let y=0;while(y<h&&d[(y*w+x)*4+3]<110)y++;
      if(y>=h-fs*.36*D){end();continue}
      if(run&&Math.abs(y-last)>1.6*D)end();
      if(!run)run={x:X+x,t:[]};run.t.push(Y+y);last=y}
    end();
  }
  if(btns)for(const b of host.querySelectorAll(btns)){const q=b.getBoundingClientRect();if(q.width)caps.push(pile(q.left-o.left,q.top-o.top,Math.round(q.width)))}
  if(keep)for(const k of caps){const m=old.find(a=>a.btn&&k.btn&&Math.abs(a.x-k.x)<2&&Math.abs(a.y-k.y)<2);if(m)Object.assign(k,{p:m.p,lumps:m.lumps,drips:m.drips,fuzz:m.fuzz,m:m.m,g:m.g,wait:m.wait,live:m.live})}
}
function cap(x,t,fs){
  const n=t.length,w=n/D,over=Math.min(2.6,fs*.036),max=Math.min(fs*.17,3+w*.32+fs*.022),lumps=[],fuzz=[];
  if(w>9)for(let q=0;q<w;){const l=4+R()*7;lumps.push({x:q+l*.5,r:l,h:.72+R()*.28});q+=l*(.8+R()*.4)}
  for(let i=0,m=8+w*2.2;i<m;i++)fuzz.push({u:R(),d:R(),r:.55+R()*.85,s:R()});
  const y0=Math.min(...t),y1=Math.max(...t);
  caps.push({x,w,t,over,max,lumps,fuzz,y:Math.min(t[0],t[n>>1]),y0,span:y1-y0,p:still?1:0,rate:(.75+R()*.6)/GROW,img:document.createElement('canvas'),at:-1});
}
  function drawCap(k){
    if(stale(k,k.btn?.012:.035))(k.btn?paint:tuft)(k);
    if(k.p<.02)return;
    if(k.btn)show(F,k,k.x-PX,k.y-PY);else F.drawImage(k.img,k.cx,k.cy,k.img.width/D,k.img.height/D);
  }
  function shake(){ // snow slides off when the headline changes
    for(const k of caps)if(!k.btn)for(let i=0,n=Math.min(9,2+k.w/7)*k.p;i<n;i++)bits.push({x:k.x+R()*k.w,y:k.y-R()*5,vx:(R()-.5)*26,vy:R()*18,r:1+R()*2.4,a:1});
    caps=caps.filter(k=>k.btn);
  }
  function next(){
    if(document.hidden||!seen)return;
    shake();lines[idx].classList.remove('on');lines[idx].setAttribute('aria-hidden','true');
    idx=(idx+1)%lines.length;lines[idx].classList.add('on');lines[idx].removeAttribute('aria-hidden');
    clearTimeout(swap);swap=setTimeout(()=>measure(true),1650);
  }
  function draw(dt,now=0){
    B.setTransform(D,0,0,D,0,0);F.setTransform(D,0,0,D,0,0);B.clearRect(0,0,W,H);F.clearRect(0,0,W,H);
    const wind=Math.sin(now/5200)*9+Math.sin(now/1900)*4;
    for(const f of flakes){
      f.y+=f.v*dt;f.x+=(wind*(.4+f.z)+Math.sin(now/1000*f.w+f.p)*9)*dt;
      if(f.px||f.py){f.x+=f.px*dt;f.y+=f.py*dt;const q=Math.exp(-dt*2.2);f.px*=q;f.py*=q;if(Math.abs(f.px)+Math.abs(f.py)<.5)f.px=f.py=0}
      let hit=null;
      if(f.z>.45)for(const k of caps)if(f.x>k.x&&f.x<k.x+k.w&&f.y>=k.y-3&&f.y<k.y+4){hit=k;break}
      if(hit&&!hit.drop&&!(hit.rest>0)){hit.p=Math.min(1,hit.p+Math.min(.3,3/hit.w));Object.assign(f,flake(-8));continue}
      if(f.y>H+8||f.x<-60||f.x>W+60)Object.assign(f,flake(-8));
      const c=f.z>.45?F:B,r=f.r*1.5;c.globalAlpha=f.a;c.drawImage(dot,f.x-r,f.y-r,2*r,2*r);
    }
    F.globalAlpha=1;
    for(const k of caps){grow(k,dt);if(k.btn)heal(k,dt);drawCap(k)}
    bits=bits.filter(b=>(b.a-=dt*.75)>0);
    for(const b of bits){b.vy+=150*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;F.globalAlpha=b.a;F.drawImage(dot,b.x-b.r*1.4,b.y-b.r*1.4,b.r*2.8,b.r*2.8)}
    F.globalAlpha=1;
  }
  function restart(){
    caps=[];bits=[];clearTimeout(swap);clearInterval(timer);
    swap=setTimeout(()=>{measure();if(still)draw(0)},still?0:1650);
    if(lines.length>1&&!still)timer=setInterval(next,HOLD);
  }
  const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&!begun){begun=true;restart()}});io.observe(host);
  const ro=new ResizeObserver(()=>{if(host.clientWidth===W&&host.clientHeight===H)return;const g=caps.map(k=>k.p),had=caps.length;size();if(had){measure();caps.forEach((k,i)=>k.p=g[i]??1)}if(still)draw(0)});
  size();ro.observe(host);
  all.push({tick:(dt,t)=>{if(seen)draw(dt,t)},
    poke(x,y,dx,dy,press){
      if(!seen)return;const o=host.getBoundingClientRect(),lx=x-o.left,ly=y-o.top;if(ly<-30||ly>H+30)return;
      for(const f of flakes){const ax=f.x-lx,ay=f.y-ly,d=Math.hypot(ax,ay);if(d<80&&d>.1){const q=(1-d/80)*90;f.px+=ax/d*q+dx*2.5;f.py+=ay/d*q+dy*1.5;const v=Math.hypot(f.px,f.py);if(v>190){f.px*=190/v;f.py*=190/v}}}
      for(const k of caps){const a=lx-k.x,b=ly-k.y;
        if(k.btn){if(a>-24&&a<k.w+24&&b>-30&&b<18)brush(k,a,30,o.left+k.x,o.top+k.y,dx,dy);else if(press&&a>0&&a<k.w&&b>0&&b<52)brush(k,a,k.w*1.3,o.left+k.x,o.top+k.y,0,-6)}
        else if(!k.drop&&k.p>.12&&a>-15&&a<k.w+15&&b>-24&&b<k.span+22){k.drop=true;for(let i=0,n=3+Math.min(14,k.w*.5)*k.p;i<n;i++)puff(o.left+k.x+R()*k.w,o.top+k.y-R()*k.max,.7+R()*1.5,dx,dy)}}
    },restart:()=>{if(begun)restart()},fill,settle(){if(settle)measure();else{shake();caps=[]}if(still)draw(0)}});
}

// inset pushes the layer down onto the dark side, for edges that meet a cream section
function ledge(el,{z=1,inset=0,full=false,host=null}={}){
  if(!el)return;
  const box=document.createElement('div');box.className='snow-ledge';box.setAttribute('aria-hidden','true');
  if(full){const e=document.createElement('div');e.className='snow-edge';el.before(e);e.append(box);box.style.cssText=`left:0;right:0;top:${inset-PY}px;overflow:hidden`}
  else{if(getComputedStyle(host).position==='static')host.style.position='relative';host.append(box)}
  let k=null,w=0,seen=false;const tap=el.matches('.btn'),cv=document.createElement('canvas'),C=cv.getContext('2d');
  const render=()=>{const W=Math.ceil((k.w+2*PX)*D);if(cv.width!==W||cv.height!==PH*D){cv.width=W;cv.height=PH*D}C.setTransform(D,0,0,D,0,0);C.clearRect(0,0,W,PH);show(C,k,0,0)};
  function lay(p){
    if(!full){const a=el.getBoundingClientRect(),b=host.getBoundingClientRect();box.style.cssText=`left:${a.left-b.left-host.clientLeft-PX}px;top:${a.top-b.top-host.clientTop-PY}px;width:${a.width+2*PX}px`}
    w=el.offsetWidth;const n=Math.round(full?w+24:w);if(n<8)return;
    k=pile(0,0,n,z);if(inset)k.base=inset+2.5;if(p!=null)k.p=p;cv.style.cssText=`position:absolute;top:0;left:${full?-12-PX:0}px;width:${n+2*PX}px;height:${PH}px`;if(!cv.parentNode)box.append(cv);paint(k);render();
  }
  const io=new IntersectionObserver(e=>seen=e[0].isIntersecting,{rootMargin:'0px 0px -6% 0px'});io.observe(box);
  const ro=new ResizeObserver(()=>{if(el.offsetWidth!==w)lay(k?k.p:null)});ro.observe(el);
  lay();
  all.push({tick(dt){if(!seen||!settle||!k)return;let ch=heal(k,dt);if(k.p<1){grow(k,dt);if(stale(k,.035)){paint(k);ch=true}}if(ch)render()},
    poke(x,y,dx,dy,press){
      if(!seen||!settle||!k)return;const o=cv.getBoundingClientRect(),ox=o.left+PX,oy=o.top+PY,a=x-ox,b=y-oy;
      if(a>-24&&a<k.w+24&&b>-34&&b<22)brush(k,a,full?38:30,ox,oy,dx,dy);
      else if(tap&&press&&a>0&&a<k.w&&b>0&&b<52)brush(k,a,k.w*1.3,ox,oy,0,-6);
    },restart(){lay()},fill(){},settle(){box.style.visibility=settle?'':'hidden'}});
}

let prev=0;
function loop(t){const dt=Math.min(.05,(t-prev)/1000);prev=t;for(const a of all)a.tick(dt,t);blow(dt,t);requestAnimationFrame(loop)}

if(!still){
  let lx=0,ly=0,lt=0;
  const move=(x,y,press)=>{
    const n=performance.now(),fresh=press||n-lt>140,dx=fresh?0:x-lx,dy=fresh?0:y-ly,steps=Math.min(12,Math.max(1,Math.ceil(Math.hypot(dx,dy)/14)));
    const vx=Math.max(-14,Math.min(14,dx)),vy=Math.max(-10,Math.min(10,dy));
    for(let i=1;i<=steps;i++)for(const a of all)a.poke(x-dx*(1-i/steps),y-dy*(1-i/steps),vx,vy,press);
    lx=x;ly=y;lt=n};
  addEventListener('pointermove',e=>{if(e.pointerType!=='touch')move(e.clientX,e.clientY,false)},{passive:true});
  addEventListener('pointerdown',e=>move(e.clientX,e.clientY,true),{passive:true});
  addEventListener('touchmove',e=>{const t=e.touches[0];move(t.clientX,t.clientY,false)},{passive:true}); // also while scrolling
}

const $=q=>document.querySelector(q);
document.fonts.ready.then(()=>{
  window.rdSnow=true;                  // tells site.js to leave the headline timing to the snow
  if($('.rot')){                       // homepage
    scene($('#top'),{lines:[...document.querySelectorAll('.rot>span')],btns:'.ctas .btn'});
    ledge($('.ticker'),{full:true,z:1.45});
    ledge($('.vm'),{full:true,z:1.45,inset:9});
    ledge($('.pj'),{full:true,z:1.45,inset:9});
    ledge($('.wtile.big'),{host:$('.pgrid'),z:1.2});
    scene($('.cta'),{lines:[$('.cta h2')],btns:'.btn.solid',density:.8});
  }else{                               // re imagine page
    scene($('.rim-top'),{lines:[$('.rim-top h1')]});
    ledge($('#tool'),{host:$('#tool'),z:1.35});
    ledge($('.pick .btn.solid'),{host:$('.pick')});
  }
  ledge($('footer'),{full:true,z:1.45,inset:9});
  if(!still)requestAnimationFrame(loop);
});
}
