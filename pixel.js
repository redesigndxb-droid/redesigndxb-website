/* Meta Pixel for redesigndxb.com (Re Design Interiors Pixel 3554355461436650).
   Tracks page views, estimator and contact-form submissions (Lead) and WhatsApp/phone clicks (Contact). */
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','3554355461436650');
fbq('track','PageView');
/* helper other scripts can call safely */
window.rdTrack=function(ev,params){try{window.fbq&&fbq('track',ev,params||{})}catch(e){}};
/* WhatsApp and phone link clicks count as Contact */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href')||'';
  if(/wa\.me|whatsapp\.com/i.test(h))rdTrack('Contact',{content_name:'WhatsApp click'});
  else if(/^tel:/i.test(h))rdTrack('Contact',{content_name:'Phone click'});
},true);
