/* line-drawn details: underlines, kicker lines, icons and map draw themselves on scroll */
{
const NS='http://www.w3.org/2000/svg',targets=[];
document.querySelectorAll('h2 em').forEach(em=>{const s=document.createElementNS(NS,'svg');s.setAttribute('class','scrib ld');s.setAttribute('viewBox','0 0 200 14');s.setAttribute('preserveAspectRatio','none');s.setAttribute('aria-hidden','true');
 s.innerHTML='<path class="ld-line" pathLength="1" d="M3 9.5C38 4 82 11.5 124 6.5S182 4.5 197 8"/>';em.appendChild(s);targets.push(s)});
document.querySelectorAll('.kick').forEach(k=>{k.classList.add('ld','kl');targets.push(k)});
document.querySelectorAll('.scard .ic svg').forEach((svg,c)=>{svg.classList.add('ld');[...svg.querySelectorAll('path,line,rect,circle,ellipse,polyline,polygon')].forEach((el,i)=>{el.setAttribute('pathLength','1');el.classList.add('ld-line');el.style.transitionDelay=(c*.12+i*.18)+'s'});targets.push(svg)});
const map=document.querySelector('#map svg');
if(map){const ps=[...map.querySelectorAll(':scope > path')];const dots=ps.find(p=>p.getAttribute('stroke'));
 if(dots){const line=dots.cloneNode();line.setAttribute('fill','none');line.setAttribute('pathLength','1');line.classList.add('ld-line');dots.removeAttribute('stroke');dots.after(line)}
 ps.forEach(p=>p.classList.add('ld-fade'));
 map.querySelectorAll('.mpin').forEach((g,k)=>{g.classList.add('ld-fade');g.style.transitionDelay=(1.6+k*.15)+'s'});
 map.classList.add('ld');targets.push(map)}
const show=el=>el.classList.add('in');
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))targets.forEach(show);
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}),{threshold:.3,rootMargin:'0px 0px -8% 0px'});targets.forEach(t=>io.observe(t))}
}
