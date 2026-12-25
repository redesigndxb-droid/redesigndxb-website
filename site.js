{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* hero slides */
const slides=[['Living','living','Double-height living room with floor-to-ceiling glazing, travertine and oak'],['Workplace','office','Open-plan office with timber-slat ceiling, green wall and Dubai skyline views'],['Kitchen','kitchen','Kitchen with marble waterfall island, walnut tall units and brass pendants'],['Retail','retail','Boutique with arched walnut shelving and a curved travertine display counter'],['Hospitality','lobby','Hotel lobby with travertine reception desk, walnut slats and crystal chandelier'],['Bedroom','bedroom','Master bedroom with walnut panelled headboard wall and garden view']];
if($('#slides')){
$('#slides').innerHTML=slides.map(([n,k,alt],i)=>`<div class="slide${i?'':' on'}"><img src="img/hero-${k}.jpg" alt="${alt}" ${i?'loading="lazy"':'fetchpriority="high"'}></div>`).join('');
$('#stages').innerHTML=slides.map(([n],i)=>`<button type="button" data-i="${i}" class="${i?'':'on'}"><i></i>${n}</button>`).join('');
let cur=0,timer;const sl=[...document.querySelectorAll('.slide')],sb=[...document.querySelectorAll('#stages button')];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function go(i){cur=(i+sl.length)%sl.length;sl.forEach((s,k)=>s.classList.toggle('on',k===cur));sb.forEach((b,k)=>{b.classList.remove('on','done');void b.offsetWidth;if(k<cur)b.classList.add('done');if(k===cur)b.classList.add('on')});$('#count').textContent=`0${cur+1} / 0${sl.length}`;clearTimeout(timer);if(!reduce)timer=setTimeout(()=>go(cur+1),6000)}
$('#stages').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});
go(0);
}
/* hero video: phone or desktop version, keep playing on loop, still image if it cannot play */
{const h=document.querySelector('.hero h1.rot');if(h&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const s=[...h.children];let i=0;setInterval(()=>{if(document.hidden||window.rdSnow)return;s[i].classList.remove('on');s[i].setAttribute('aria-hidden','true');i=(i+1)%s.length;s[i].classList.add('on');s[i].removeAttribute('aria-hidden')},4200)}}
{const v=$('#hvid');if(v){const m=matchMedia('(max-width:700px)').matches,src='img/hero'+(m?'-m':'')+'.mp4?v=2';
 v.poster='img/hero-poster'+(m?'-m':'')+'.jpg?v=2';
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const going=()=>!v.paused&&v.currentTime>0,play=()=>{v.muted=true;const p=v.play();if(p&&p.catch)p.catch(()=>{})};
  v.defaultMuted=true;v.src=src;play();
  // some phones will not stream it: load the whole file and try again
  let tried=false;const whole=()=>{if(tried||going())return;tried=true;fetch(src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{if(going())return;v.src=URL.createObjectURL(new Blob([b],{type:'video/mp4'}));play()}).catch(()=>{})};
  v.addEventListener('error',whole);setTimeout(whole,3500);
  // battery saver blocks autoplay: show a photo, and start on the first touch
  setTimeout(()=>{if(!going())v.poster='img/hero-retail.jpg'},5000);
  for(const e of['touchend','click'])addEventListener(e,()=>{if(v.paused)play()},{passive:true});
  for(const e of['pageshow','visibilitychange'])addEventListener(e,()=>{if(!document.hidden&&v.paused)play()},true);
 }}}

/* ticker + areas */
const areas=['Palm Jumeirah','Emirates Hills','Downtown Dubai','Dubai Hills Estate','Arabian Ranches','Jumeirah','Business Bay','Dubai Marina','JVC','Al Barari','Meydan','DIFC'];
const emirates=['Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah'];
const t=emirates.concat(areas).map(a=>`<span>${a}</span>`).join('');$('#tick').innerHTML=t+t;
$('#elist').innerHTML=emirates.map(e=>`<span>${e}</span>`).join('');
$('#alist').innerHTML=areas.map(a=>`<a href="#contact" data-a="${a}">${a}</a>`).join('');
$('#f-area').innerHTML=areas.concat(emirates.slice(1),'Other').map(a=>`<option>${a}</option>`).join('');
$('#alist').addEventListener('click',e=>{const a=e.target.closest('a');if(a)$('#f-area').value=a.dataset.a});
// stylised UAE map: emirates with completed projects
const land='M39.5 240.8 L71.0 267.8 L110.3 257.0 L139.8 246.2 L179.1 251.6 L218.4 257.0 L257.7 262.4 L287.2 246.2 L311.8 219.2 L336.3 192.2 L365.8 165.2 L385.5 154.4 L405.1 130.6 L414.9 122.0 L424.8 114.4 L434.6 98.2 L449.3 89.6 L469.0 73.4 L481.8 46.4 L493.6 57.2 L488.7 89.6 L500.5 95.0 L508.3 122.0 L510.3 146.8 L509.3 162.0 L493.6 170.6 L473.9 186.8 L459.2 219.2 L452.3 240.8 L429.7 273.2 L414.9 321.8 L400.2 408.2 L277.4 397.4 L139.8 381.2 L41.5 257.0Z';
const pins=[['Abu Dhabi',313.7,219.2,252,196],['Dubai',402.2,138.2,338,150],['Sharjah',416.9,122.0,360,112],['Ajman',425.8,115.5,388,82],['Ras Al Khaimah',469.0,74.5,440,40]];
$('#map').setAttribute('aria-label','Map of the UAE marking Dubai, Abu Dhabi, Sharjah, Ajman and Ras Al Khaimah, where we have completed projects');
$('#map').innerHTML=`<svg viewBox="0 0 560 440"><style>.pulse{transform-box:fill-box;transform-origin:center;animation:mpulse 2.4s ease-out infinite}@keyframes mpulse{0%{transform:scale(.6);opacity:.35}100%{transform:scale(2);opacity:0}}@media (prefers-reduced-motion:reduce){.pulse{animation:none}}</style><defs><pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="var(--line)"/></pattern></defs>
<rect width="560" height="440" fill="color-mix(in srgb,var(--red) 7%,var(--bg2))"/>
<path d="${land}" fill="var(--bg)"/><path d="${land}" fill="url(#dots)" stroke="var(--red2)" stroke-width="1.2" stroke-linejoin="round"/>
<text x="70" y="120" font-family="Saira" font-size="16" fill="var(--mute)" font-style="italic">Arabian Gulf</text>
<text x="538" y="205" font-family="Saira" font-size="13" fill="var(--mute)" font-style="italic" transform="rotate(90 538 205)">Gulf of Oman</text>
<text x="150" y="335" font-family="Saira" font-size="13" letter-spacing="4" fill="var(--mute)">UNITED ARAB EMIRATES</text>
${pins.map(([n,x,y,lx,ly])=>`<g class="mpin"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="var(--ink)" stroke-width=".6" opacity=".5"/><circle cx="${x}" cy="${y}" r="10" fill="var(--red2)" opacity=".18" class="pulse"/><circle cx="${x}" cy="${y}" r="5" fill="var(--red2)"/><text x="${lx-6}" y="${ly+4}" text-anchor="end" font-family="Manrope" font-size="13" font-weight="600" fill="var(--ink)">${n}</text></g>`).join('')}</svg>`;

/* services */
const svc=[['Interior design','Concept, space planning and distribution, lighting, complete or partial furnishing and every visual detail.','design'],['Interior architecture & 3D','We turn your brand and personality into 3D environments, and you approve photoreal renders before anything is built.','3d'],['Turnkey fit-out','Research, design, supervision and execution under one contract, from bare shell to handover.','turnkey'],['Fabrication & joinery','Bespoke joinery made in our own Dubai workshop, however unique or extraordinary the brief.','joinery'],['Events & exhibitions','Event and exhibition production: stands, stages, kiosks and brand environments, designed and built in-house.','exhib']];
const ICON={"design": "<path d=\"M7 31v-6a3 3 0 0 1 3-3h20a3 3 0 0 1 3 3v6\"/><path d=\"M5 31h30v6H5z\"/><path d=\"M8 37v3M32 37v3\"/><path d=\"M13 22v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3\"/><path d=\"M41 40V14\"/><path d=\"M37 14h8l-2-7h-4z\"/><path d=\"M38 40h6\"/>", "3d": "<path d=\"M24 5l16 9v20l-16 9-16-9V14z\"/><path d=\"M8 14l16 9 16-9\"/><path d=\"M24 23v20\"/>", "turnkey": "<path d=\"M6 22L24 8l18 14\"/><path d=\"M10 19v21h28V19\"/><circle cx=\"24\" cy=\"26\" r=\"4\"/><path d=\"M24 30v7M24 34h3\"/>", "joinery": "<path d=\"M10 5h28v34H10z\"/><path d=\"M24 5v34\"/><path d=\"M21 20v5M27 20v5\"/><path d=\"M10 11h28\"/><path d=\"M13 39v4M35 39v4\"/>", "exhib": "<path d=\"M6 40V12h36v28\"/><path d=\"M6 12h36v7H6z\"/><path d=\"M15 28h18v12H15z\"/><path d=\"M15 32h18\"/><path d=\"M11 24v3M37 24v3\"/>"};
$('#sect').innerHTML=['Residential homes & villas','Commercial offices','Retail showrooms & boutiques','F&B','Hospitality','Interior decoration','Health care','Exhibition stands & stalls','Kiosk building','Branding'].map(x=>`<li>${x}</li>`).join('');
const SL={design:'/interior-design-dubai','3d':'/interior-design-dubai',turnkey:'/fit-out-company-dubai',joinery:'/joinery-dubai',exhib:'/exhibition-stand-design-dubai'};
$('#cards').innerHTML=svc.map(([t,d,k],i)=>`<a class="scard" href="${SL[k]}"><div class="ic"><svg viewBox="0 0 48 48" aria-hidden="true">${ICON[k]}</svg><small>0${i+1}</small></div><div class="b"><h3>${t}</h3><p>${d}</p></div></a>`).join('');


/* recent work: photo descriptions */
const WALT={22:'Office reception with herringbone floor and glass partitions',23:'Office entrance with timber wall panelling and cove lighting',24:'Manager office with leather chairs and display shelving',25:'Office corridor with glass offices and timber slat wall',26:'Frosted glass office partitions and meeting room',27:'Office reception desk with fluted panelling and waiting area',28:'Office reception with timber feature wall and glass partition',29:'Mall kiosk with custom curved counter',30:'Property exhibition stand in a shopping mall',31:'Exhibition stand with timber frame, lounge and screens',32:'Sales gallery with scale model display table',33:'Sales centre with model tables and city view',34:'Serviced apartment living room with corner sofa and layered curtains',35:'Office glass partition with frosted triangle pattern and timber floor',36:'Lighting showroom with chandeliers, open-cell ceiling and illuminated counters',37:'Exhibition stand with curved illuminated canopy',38:'Food exhibition stand with curved red fascia and ribbed reception counter',39:'Apartment kitchen in dark timber with white breakfast counter',40:'Pharmacy with oak wall panels, display shelving and rounded island',41:'Shipping company reception with white slatted desk and black pendants',42:'Retail shop with backlit white shelving and glass-top counters',43:'Country pavilion with angled timber columns and lounge',44:'Exhibition pavilion with glass display cabinets and timber fascia',45:'Travel agency with circular cove-lit ceiling and long service counter',46:'Office reception with angled white and orange desk',47:'Restaurant with cherry blossom mural and tan banquette seating',48:'Open-plan travel office with yellow feature wall and black glass',49:'Exhibition stand with curved canopy, reception counters and LED edge lighting',50:'Conference stage with branded backdrop, lectern and panel seating',51:'LED lighting showroom with display gondolas and illuminated wall',52:'Watch kiosk with glass showcases and blue LED base',53:'Event stage in reclaimed timber with skyline backdrop',54:'Food exhibition stand with tomato and leaf shaped display shelving',55:'Mall watch kiosk with stepped glass showcases and LED base',56:'Fashion brand display wall with lime green shelving',57:'Retail shop with backlit shelving, white counters and gold metal screen',58:'Outdoor night event with painted skyline stage, festoon lights and bean bags',59:'Exhibition stand with timber portal, glass meeting room and illuminated canopy',60:'Hotel bedroom with dark timber headboard and geometric wallpaper',61:'Pharmacy with curved white counter, backlit niches and black display wall'};
/* gallery: two moving rows. To move a photo, move its number (img/work-NN.jpg) between the lists */
const GAL=[
 ['Events & Exhibitions',[54,58,38,53,43,59,49,31,50,44,12,37,30,5,52,55,7,29,10]],
 ['Interiors',[47,39,45,60,46,41,36,34,57,40,51,56,35,42,48,61,1,2,3,4,6,8,9,11,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,32,33]]
].map(([title,nums])=>({title,nums}));
const file=n=>'img/work-'+String(n).padStart(2,'0'),alt=n=>WALT[n]||'Re Design Interiors project photo '+n;
const lbx=$('#lb');let gi=0,cur=GAL[0];
{const old=$('#pgrid'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,SPEED=28; // SPEED = pixels per second
GAL.forEach(G=>{
 const n=G.nums.length,sec=document.createElement('div');sec.className='psec';
 /* three copies of the row, so it can run round without an end; only the middle one is read out or tabbed to */
 sec.innerHTML=`<h3>${esc(G.title)}</h3><div class="pstrip"><div class="pgrid">${[0,1,2].map(c=>G.nums.map((k,i)=>`<button type="button" class="wtile" data-i="${i}" ${c===1?`aria-label="${esc(G.title)}: view photo ${i+1} of ${n}"`:'tabindex="-1" aria-hidden="true"'}><img src="${file(k)}-s.jpg" srcset="${file(k)}-s.jpg 760w, ${file(k)}.jpg 1600w" sizes="(max-width:560px) 90vw, (max-width:900px) 45vw, 404px" alt="${esc(alt(k))} – Re Design Interiors, Dubai" loading="lazy" draggable="false"></button>`).join('')).join('')}</div><button type="button" class="parr prev" aria-label="Previous photos">&larr;</button><button type="button" class="parr next" aria-label="More photos">&rarr;</button></div>`;
 old.before(sec);
 const g=sec.querySelector('.pgrid');
 let pos=0,goal=null,wait=0,hover=false,touch=false,seen=false,last=0,focus=false;
 const step=()=>g.children[1].offsetLeft-g.children[0].offsetLeft,loop=()=>step()*n;
 const wrap=()=>{const L=loop();if(!L)return;let d=0;if(pos>=2*L)d=-L;else if(pos<L*.5)d=L;if(d){pos+=d;if(goal!==null)goal+=d}};
 const home=()=>{pos=loop();goal=null;g.scrollLeft=pos};home();
 let w=g.clientWidth;addEventListener('resize',()=>{if(g.clientWidth!==w){w=g.clientWidth;home()}});
 const move=d=>{const s=step(),per=Math.max(1,Math.round(g.clientWidth/s));pos=g.scrollLeft;wrap();goal=Math.round((goal===null?pos:goal)/s+d*per)*s;wait=performance.now()+6000;if(still){pos=goal;goal=null;wrap();g.scrollLeft=pos}};
 sec.querySelector('.prev').onclick=()=>move(-1);sec.querySelector('.next').onclick=()=>move(1);
 g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=true});g.addEventListener('pointerleave',()=>{hover=false});
 g.addEventListener('focusin',e=>{focus=e.target.matches(':focus-visible')});g.addEventListener('focusout',()=>{focus=false});
 g.addEventListener('touchstart',()=>{touch=true;goal=null},{passive:true});
 for(const e of['touchend','touchcancel'])g.addEventListener(e,()=>{touch=false;wait=performance.now()+3000},{passive:true});
 g.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){goal=null;wait=performance.now()+3000}},{passive:true});
 const tick=t=>{if(!seen)return;requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000);last=t;
  if(goal!==null){pos+=(goal-pos)*(1-Math.exp(-dt*6));if(Math.abs(goal-pos)<.6){pos=goal;goal=null}wrap();g.scrollLeft=pos;return}
  if(still||hover||touch||focus||t<wait||lbx.open){pos=g.scrollLeft;return}
  if(Math.abs(g.scrollLeft-pos)>2)pos=g.scrollLeft;pos+=SPEED*dt;wrap();g.scrollLeft=pos};
 new IntersectionObserver(([e])=>{const was=seen;seen=e.isIntersecting;if(seen&&!was){last=performance.now();requestAnimationFrame(tick)}}).observe(g);
 g.addEventListener('click',e=>{const c=e.target.closest('.wtile');if(!c)return;cur=G;gi=+c.dataset.i;$('#lbT').textContent=G.title;$('#lbTh').innerHTML=G.nums.map(k=>`<img src="${file(k)}-s.jpg" alt="" loading="lazy">`).join('');try{lbx.showModal()}catch{lbx.setAttribute('open','')}show()});
});
old.remove();}

/* large view: shows the row the photo was opened from */
function show(){const n=cur.nums.length;gi=(gi+n)%n;$('#lbI').src=file(cur.nums[gi])+'.jpg';$('#lbI').alt=alt(cur.nums[gi]);$('#lbC').textContent=`${gi+1} / ${n}`;[...$('#lbTh').children].forEach((t,k)=>t.classList.toggle('on',k===gi));const on=$('#lbTh').children[gi];on&&on.scrollIntoView({block:'nearest',inline:'center'})}
$('#lbTh').addEventListener('click',e=>{const t=e.target.closest('img');if(t){gi=[...t.parentNode.children].indexOf(t);show()}});
$('#lbP').onclick=()=>{gi--;show()};$('#lbN').onclick=()=>{gi++;show()};$('#lbX').onclick=()=>lbx.close();
lbx.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){gi--;show()}if(e.key==='ArrowRight'){gi++;show()}});
let tx=null;lbx.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});lbx.addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50){gi+=d<0?1:-1;show()}tx=null});
/* before/after */
const cmp=$('#cmp');cmp.querySelector('input').addEventListener('input',e=>cmp.style.setProperty('--x',e.target.value+'%'));
/* process + faq */
const steps=[['Think','We visit, measure and research: your brand, how the space is used, your budget and timeline.'],['Innovate','A design director shapes a concept that is unique to you, with mood boards and space planning.'],['Design','Photoreal 3D, working drawings, a material schedule and an itemised quotation for your approval.'],['Fabricate & review','Joinery is made in our workshop and installed on site, with quality reviews at every stage.'],['Hand over before time','Snagging, cleaning and styling, so you walk into a finished space on time and on budget.']];
$('#steps').innerHTML=steps.map(([t,d])=>`<li><h3>${t}</h3><p>${d}</p></li>`).join('');
const qs=[['Do you handle both design and fit-out?','Yes. We can design only, or take the project from concept through approvals, fabrication, construction and handover as one turnkey contract.'],['Do you make the joinery yourselves?','Yes. Our in-house workshop in Dubai produces bespoke joinery, from wardrobes and kitchens to reception desks, retail fixtures and exhibition stands.'],['How long does a typical project take?','A single-room refresh can take a few weeks; a full villa or office fit-out usually runs a few months. We give you a programme with the quotation.'],['Will I see the design before work starts?','Always. Every project is shown in photoreal 3D and signed off by you before we order materials or start on site.'],['Do you take care of approvals?','We prepare drawings and submissions for building management and the relevant authority, and coordinate inspections.'],['Is the first consultation free?','Yes — the first meeting and site visit in Dubai are free, with no obligation.']];
$('#qs').innerHTML=qs.map(([q,a],i)=>`<details${i?'':' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');

/* header + menu */
const hdr=$('#hdr');const onS=()=>hdr.classList.toggle('solid',scrollY>window.innerHeight*.75||$('#nav').classList.contains('open'));addEventListener('scroll',onS,{passive:true});onS();
const nav=$('#nav'),menu=$('#menu');
menu.onclick=()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o);onS()};
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');menu.setAttribute('aria-expanded',false);onS()}});

/* form: emails each enquiry to redesigndxb@gmail.com via FormSubmit */
const MAIL='redesigndxb@gmail.com';
$('#form').addEventListener('submit',async e=>{e.preventDefault();const n=$('#f-name').value.trim(),ph=$('#f-phone').value.trim(),m=$('#msg');m.style.display='block';
 if(!n||!ph){m.textContent='Please add your name and phone number so we can reach you.';return}
 const data={name:n,phone:ph,email:$('#f-email').value.trim(),project:$('#f-type').value,community:$('#f-area').value,message:$('#f-msg').value.trim(),_subject:'New website enquiry — '+n,_template:'table',_captcha:'false'};
 const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Sending…';
 let ok=false;try{const r=await fetch('https://formsubmit.co/ajax/'+MAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});ok=r.ok}catch(err){}
 btn.disabled=false;btn.textContent='Send enquiry';
 if(ok){window.rdTrack&&rdTrack('Lead',{content_name:'Contact form'});m.textContent='Thank you, '+n+'. Your enquiry has been sent — we’ll be in touch shortly.';e.target.reset()}
 else m.textContent='Sorry, your enquiry could not be sent just now. Please check your connection and try again.'});
$('#yr').textContent=new Date().getFullYear();
}
