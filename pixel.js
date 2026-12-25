/* Meta Pixel for redesigndxb.com (Re Design Interiors Pixel 3554355461436650).
   Tracks page views, estimator and contact-form submissions (Lead) and WhatsApp/phone clicks (Contact). */
/* test sites (*.pages.dev, anything that isn't redesigndxb.com) send nothing to Meta: this empty stand-in stops the pixel loading */
if(!/(^|\.)redesigndxb\.com$/i.test(location.hostname))window.fbq=function(){};
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','3554355461436650');
fbq('track','PageView');
/* remember if this visit came from a Meta ad (links tagged utm_source=meta) */
try{if(/[?&](utm_source=meta\b|fbclid=)/.test(location.search))sessionStorage.setItem('rd_ad','1')}catch(e){}
/* counts actions for the admin page (redesigndxb.com/admin); your own devices are skipped */
window.rdEvent=function(t){try{
  if(window.rdAuto||localStorage.getItem('rd_owner')==='1')return;
  var ad=sessionStorage.getItem('rd_ad')==='1'?'&ad=1':'';
  navigator.sendBeacon('/api/event?t='+t+ad);
}catch(e){}};
/* helper other scripts can call safely: sends to Meta and to the admin counter */
window.rdTrack=function(ev,params){params=params||{};
  try{window.fbq&&fbq('track',ev,params)}catch(e){}
  if(ev==='Lead')rdEvent(params.content_name==='Contact form'?'form':'est');
  else if(ev==='Contact')rdEvent(/phone/i.test(params.content_name||'')?'call':'wa');
};
/* WhatsApp and phone link clicks count as Contact */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href')||'';
  if(/wa\.me|whatsapp\.com/i.test(h))rdTrack('Contact',{content_name:'WhatsApp click'});
  else if(/^tel:/i.test(h))rdTrack('Contact',{content_name:'Phone click'});
},true);
/* time on site, pages opened and gallery photos viewed, for the admin page (see /engage.js) */
(function(){try{var s=document.createElement('script');s.src='/engage.js?v=2';s.async=true;(document.head||document.documentElement).appendChild(s)}catch(e){}})();
