{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* hero slides */
const slides=[['Living','living','Double-height living room with floor-to-ceiling glazing, travertine and oak'],['Workplace','office','Open-plan office with timber-slat ceiling, green wall and Dubai skyline views'],['Kitchen','kitchen','Kitchen with marble waterfall island, walnut tall units and brass pendants'],['Retail','retail','Boutique with arched walnut shelving and a curved travertine display counter'],['Hospitality','lobby','Hotel lobby with travertine reception desk, walnut slats and crystal chandelier'],['Bedroom','bedroom','Master bedroom with walnut panelled headboard wall and garden view']];
$('#slides').innerHTML=slides.map(([n,k,alt],i)=>`<div class="slide${i?'':' on'}"><img src="img/hero-${k}.jpg" alt="${alt}" ${i?'loading="lazy"':'fetchpriority="high"'}></div>`).join('');
$('#stages').innerHTML=slides.map(([n],i)=>`<button type="button" data-i="${i}" class="${i?'':'on'}"><i></i>${n}</button>`).join('');
let cur=0,timer;const sl=[...document.querySelectorAll('.slide')],sb=[...document.querySelectorAll('#stages button')];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function go(i){cur=(i+sl.length)%sl.length;sl.forEach((s,k)=>s.classList.toggle('on',k===cur));sb.forEach((b,k)=>{b.classList.remove('on','done');void b.offsetWidth;if(k<cur)b.classList.add('done');if(k===cur)b.classList.add('on')});$('#count').textContent=`0${cur+1} / 0${sl.length}`;clearTimeout(timer);if(!reduce)timer=setTimeout(()=>go(cur+1),6000)}
$('#stages').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});
go(0);

/* ticker + areas */
const areas=['Palm Jumeirah','Emirates Hills','Downtown Dubai','Dubai Hills Estate','Arabian Ranches','Jumeirah','Business Bay','Dubai Marina','JVC','Al Barari','Meydan','DIFC'];
const t=areas.map(a=>`<span>${a}</span>`).join('');$('#tick').innerHTML=t+t;
$('#alist').innerHTML=areas.map(a=>`<a href="#contact" data-a="${a}">${a}</a>`).join('');
$('#f-area').innerHTML=areas.concat('Other').map(a=>`<option>${a}</option>`).join('');
$('#alist').addEventListener('click',e=>{const a=e.target.closest('a');if(a)$('#f-area').value=a.dataset.a});
// stylised coast map
const pins=[['Palm Jumeirah',150,250],['Dubai Marina',95,330],['Jumeirah',300,190],['Downtown Dubai',420,215],['Business Bay',430,255],['DIFC',395,180],['Dubai Hills Estate',330,330],['Emirates Hills',210,355],['Arabian Ranches',300,430],['Meydan',470,300],['Al Barari',470,390],['JVC',190,420]];
$('#map').innerHTML=`<svg viewBox="0 0 560 460"><defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="var(--line)"/></pattern></defs>
<path d="M0 0 H560 V40 C470 70 420 120 360 140 C300 160 250 170 200 220 C160 260 120 290 70 320 C40 340 20 360 0 380Z" fill="color-mix(in srgb,var(--red) 8%,var(--bg2))"/>
<path d="M0 380 C20 360 40 340 70 320 C120 290 160 260 200 220 C250 170 300 160 360 140 C420 120 470 70 560 40 V460 H0Z" fill="url(#dots)"/>
<g fill="none" stroke="var(--red2)" stroke-width="2"><path d="M150 250 l-40 -30 m40 30 l-44 -6 m44 6 l-42 18 m42 -18 l-30 34 m30 -34 v-60"/><circle cx="110" cy="190" r="26"/></g>
<text x="40" y="70" font-family="Saira" font-size="15" fill="var(--mute)" font-style="italic">Arabian Gulf</text>
${pins.map(([n,x,y])=>`<g><circle cx="${x}" cy="${y}" r="5" fill="var(--red2)"/><circle cx="${x}" cy="${y}" r="11" fill="none" stroke="var(--red2)" opacity=".35"/><text x="${x+12}" y="${y+4}" font-family="Manrope" font-size="12.5" fill="var(--ink)">${n}</text></g>`).join('')}</svg>`;

/* services */
const svc=[['Interior design','Concept, space planning and distribution, lighting, complete or partial furnishing and every visual detail.','59-s'],['Interior architecture & 3D','We turn your brand and personality into 3D environments, and you approve photoreal renders before anything is built.','about-living'],['Turnkey fit-out','Research, design, supervision and execution under one contract, from bare shell to handover.','89-s'],['Fabrication & joinery','Bespoke joinery made in our own Dubai workshop, however unique or extraordinary the brief.','77-s'],['Exhibitions & branding','Stands, stalls, kiosks and brand environments, from concept to fabrication and installation.','126-s']];
$('#sect').innerHTML=['Residential homes & villas','Commercial offices','Retail showrooms & boutiques','F&B','Hospitality','Interior decoration','Health care','Exhibition stands & stalls','Kiosk building','Branding'].map(x=>`<li>${x}</li>`).join('');
$('#cards').innerHTML=svc.map(([t,d,k],i)=>`<a class="scard" href="#contact"><div class="im"><img src="img/${k}.jpg" alt="" loading="lazy"></div><div class="b"><small>0${i+1}</small><h3>${t}</h3><p>${d}</p></div></a>`).join('');
$('#fsvc').innerHTML=svc.map(s=>`<li><a href="#services">${s[0]}</a></li>`).join('');

/* projects */
const projects=[
 ['Offices','Executive office suite','Timber-slat ceiling, lit wall shelving and a 3D world-map feature wall',[14,15,16,17]],
 ['Hospitality & events','Corporate hospitality village','Indoor lounge, branded bar and an outdoor garden with arched seating walls',[40,43,30,36,35,38,44,41,37,42]],
 ['Retail','Auto accessories showroom','White lacquer shelving, display counters and marble flooring, before and after stocking',[3,9,6,2,5,10,13]],
 ['Offices','Corporate office with light-line walls','Linear LED feature walls, glass meeting rooms and a timber-clad reception',[58,59,55,57,54]],
 ['Offices','Shipping agency headquarters','Slatted feature wall, branded reception and private offices',[62,66,65,63,72,70]],
 ['Retail','Street-front auto parts store','Full shop fit-out with timber accents, built-in displays and a new glass frontage',[94,95,96,93,89]],
 ['Offices','Logistics company reception','Slatted timber wall with country signage and a branded reception counter',[85,81,84,83]],
 ['Offices','Managing director’s office','Feature wall with lettering, lit bookcase and executive furniture',[118,119]],
 ['Offices','Corporate office fit-out','Timber panelling with lit reveals, glass partitions and open workspace',[76,77,78,73]],
 ['Exhibitions','Exhibition stands','Custom-built stands with branded counters, graphics and display shelving',[126,127,125,129]],
 ['Hospitality & events','Event stages and installations','Stage sets, branded backdrops and outdoor beach installations',[111,113,104,105]],
 ['Offices','Open-plan workspace','Workstations, timber slat partitions and wall cladding',[21,22,27,25]]
];
const cats=['All','Offices','Retail','Hospitality & events','Exhibitions'];let cat='All';
function drawP(){const list=projects.map((p,i)=>[p,i]).filter(([p])=>cat==='All'||p[0]===cat);
 $('#pgrid').innerHTML=list.map(([[c,t,d,ims],pi],i)=>`<button type="button" class="pcard${i===0&&list.length>2&&(list.length+1)%3===0?' big':''}" data-p="${pi}" aria-label="Open ${esc(t)} gallery"><div class="ph"><img src="img/${ims[0]}${i===0&&(list.length+1)%3===0?'':'-s'}.jpg" alt="${esc(t)}" loading="lazy"><span class="tag">${esc(c)}</span><span class="n">${ims.length} photos</span></div><h3>${esc(t)}</h3><p>${esc(d)}</p></button>`).join('');
 $('#filters').innerHTML=cats.map(k=>`<button type="button" data-c="${k}" aria-pressed="${k===cat}">${k}</button>`).join('')}
drawP();$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;drawP()}});

/* gallery */
const lbx=$('#lb');let gp=null,gi=0;
function show(){const ims=projects[gp][3];gi=(gi+ims.length)%ims.length;$('#lbI').src=`img/${ims[gi]}.jpg`;$('#lbI').alt=projects[gp][1]+' photo '+(gi+1);$('#lbC').textContent=`${gi+1} / ${ims.length}`;[...$('#lbTh').children].forEach((t,k)=>t.classList.toggle('on',k===gi))}
$('#pgrid').addEventListener('click',e=>{const c=e.target.closest('.pcard');if(!c)return;gp=+c.dataset.p;gi=0;$('#lbT').textContent=projects[gp][1];$('#lbTh').innerHTML=projects[gp][3].map(k=>`<img src="img/${k}-s.jpg" alt="">`).join('');show();try{lbx.showModal()}catch{lbx.setAttribute('open','')}});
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
 if(ok){m.textContent='Thank you, '+n+'. Your enquiry has been sent — we’ll be in touch shortly.';e.target.reset()}
 else m.textContent='Sorry, your enquiry could not be sent just now. Please check your connection and try again.'});
$('#yr').textContent=new Date().getFullYear();
}
