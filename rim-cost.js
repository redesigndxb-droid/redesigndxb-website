/* re imagine: "Get the cost to build this" button under the AI design, and the approximate cost card it opens.
   Sizes and work items come from /api/room-cost (AI); prices come from the same rates as the instant estimate page. */
(function(){
var $=function(i){return document.getElementById(i)};
var after=$('after'),before=$('before'),cmp=$('cmp');if(!after||!cmp)return;
var DEMO=/\.pages\.dev$/.test(location.hostname);
var FIN=['Standard','Premium','Luxury'];
/* which finish level each design style starts on: 0 Standard, 1 Premium, 2 Luxury */
var STYLE_FIN={minimal:0,scandi:0,modern:1,japandi:1,industrial:1,own:1,luxury:2,arabic:2,classic:2};
var AI_RANGE=.2,OK_RANGE=.1;   /* wider range while the size is only an AI guess */

var css=document.createElement('style');css.textContent=
'.rc{scroll-margin-top:96px;background:#1c1a19;color:#eee9e1;padding:clamp(20px,3vw,34px);margin-top:20px}'+
'.rc [hidden],.rc[hidden]{display:none!important}.rc h3{font:300 clamp(24px,2.8vw,34px)/1.1 Saira,sans-serif;margin:0 0 6px;color:#fff}'+
'.rc p{margin:0;color:#b9b1a7;font-size:15px}'+
'.rc .big{font:300 clamp(32px,5vw,54px)/1.05 Saira,sans-serif;color:#fff;margin:14px 0 8px}'+
'.rc .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:28px 44px;margin-top:26px}'+
'.rc h4{font:500 18px Saira,sans-serif;color:#fff;margin:0 0 10px}'+
'.rc .dim{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #35312d;font-size:15px}'+
'.rc .st{display:flex;align-items:center;gap:6px}'+
'.rc .st button{width:44px;height:44px;border:1px solid #57504a;background:none;color:#fff;font-size:20px;cursor:pointer;border-radius:2px}'+
'.rc .st input{width:76px;min-height:44px;text-align:center;background:#2a2725;color:#fff;border:1px solid #57504a;font:600 16px Manrope,sans-serif;padding:6px;border-radius:2px}'+
'.rc .areas{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:12px;font-size:14px;color:#cfc8c0}'+
'.rc .conf{margin-top:14px;min-height:44px;padding:0 18px;border:1px solid #eee9e1;background:none;color:#fff;font:600 14px Manrope,sans-serif;cursor:pointer;border-radius:2px}'+
'.rc .conf[aria-pressed=true]{background:#eee9e1;color:#1c1a19}'+
'.rc .fin{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px}'+
'.rc .fin button{min-height:44px;padding:0 16px;border:1px solid #57504a;background:none;color:#eee9e1;font:500 14px Manrope,sans-serif;cursor:pointer;border-radius:2px}'+
'.rc .fin button[aria-pressed=true]{background:#ba3430;border-color:#ba3430;color:#fff}'+
'.rc .ln{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #35312d;font-size:15px;cursor:pointer;min-height:44px}'+
'.rc .ln input{width:20px;height:20px;min-height:0;margin:0;accent-color:#ba3430;padding:0}'+
'.rc .ln small{display:block;color:#a69f97;font-size:13px}.rc .ln span:last-child{white-space:nowrap}'+
'.rc .ln.off{opacity:.55}'+
'.rc .no{margin-top:22px;padding-top:16px;border-top:1px solid #35312d;font-size:14px}.rc .no b{color:#eee9e1}'+
'.rc .ld{height:4px;background:#35312d;margin-top:18px;overflow:hidden}.rc .ld i{display:block;width:35%;height:100%;background:#ba3430;animation:rcl 1.3s ease-in-out infinite}@keyframes rcl{from{transform:translateX(-100%)}to{transform:translateX(300%)}}'+
'.rc :focus-visible{outline:2px solid #fff;outline-offset:2px}'+
'@media(max-width:820px){.rc .g{grid-template-columns:minmax(0,1fr)}}@media(prefers-reduced-motion:reduce){.rc .ld i{animation:none;width:100%}}';
document.head.appendChild(css);

var box=document.createElement('section');box.className='rc';box.id='rc';box.hidden=true;box.setAttribute('aria-label','Approximate cost');var acts=document.querySelector('#res .acts');acts.insertAdjacentElement('afterend',box);
var btn=document.createElement('button');btn.type='button';btn.id='costBtn';btn.className='btn';btn.textContent='Get the cost to build this';
btn.style.cssText='background:var(--ink);border-color:var(--ink);color:var(--bg)';acts.insertBefore(btn,acts.children[1]||null);
var S=null,run=0,summary='';
var sel=function(g){var b=document.querySelector('#'+g+' [aria-pressed=true]');return b?b.dataset.v:''};
var r1=function(n){return Math.round(n*10)/10};
var money=function(n){return Math.max(500,Math.round(n/500)*500).toLocaleString('en-US')};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};

async function small(src){
  var i=new Image();await new Promise(function(ok,no){i.onload=ok;i.onerror=no;i.src=src});   /* not decode(): it stalls when the page is in the background */
  var s=Math.min(1,1024/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
  return new Promise(function(ok){c.toBlob(ok,'image/jpeg',.85)});
}

/* what the chosen design needs, using the sizes on screen */
function lines(){
  var l=S.l,w=S.w,h=S.h,floor=l*w,walls=2*(l+w)*h,sc=S.scope,R=S.items,out=[];
  var add=function(k,q,note,on){if(R[k])out.push({k:k,name:R[k].name,q:q,note:note,on:S.on[k]!==undefined?S.on[k]:on,amt:q*R[k].rate[S.fin]})};
  var panel=Math.min(sc.wall,2*(l+w))*h,join=Math.min(sc.join,l+w)*Math.min(h,2.7);
  if(S.room==='bathroom'){
    add('bath',1,'Tiles, sanitaryware and fittings',true);
    add('ceil',floor,r1(floor)+' sq m',true);
    return out;
  }
  if(S.room==='kitchen')add('kit',1,'Cabinets, worktops and fittings',true);
  add('floor',floor,r1(floor)+' sq m',true);
  add('ceil',floor,r1(floor)+' sq m',sc.ceil);
  if(sc.wall>0)add('wall',panel,r1(panel)+' sq m',true);
  if(sc.tv)add('tv',1,'1 feature wall',true);
  if(sc.join>0)add('join',join,r1(join)+' sq m front area',true);
  /* 15% off the walls for doors and windows; panelled and joinery walls are not painted; ceiling included */
  var paint=Math.max(0,walls*.85-panel-join)+floor;
  add('paint',paint,r1(paint)+' sq m, walls and ceiling',true);
  return out;
}

function draw(){
  var has=S.l&&S.w&&S.h;
  [].forEach.call($('rcFin').children,function(b,i){b.setAttribute('aria-pressed',i===S.fin)});
  $('rcOk').hidden=!has;$('rcOk').setAttribute('aria-pressed',S.ok);$('rcOk').textContent=S.ok?'\u2713 Size confirmed':'This size is right';
  $('rcWork').hidden=!has;
  if(!has){$('rcBig').textContent='Add your room size';$('rcNote').textContent='Enter the length, width and wall height to see your cost.';$('rcLines').innerHTML='';$('rcAreas').textContent='';summary='';return}
  var L=lines(),sum=L.reduce(function(a,x){return a+(x.on?x.amt:0)},0),rg=S.ok?OK_RANGE:AI_RANGE;
  $('rcBig').textContent=sum?'AED '+money(sum*(1-rg))+' \u2013 '+money(sum*(1+rg)):'AED 0';
  $('rcNote').textContent=S.ok?'Approximate cost, excluding VAT, using the room size you confirmed.':'Approximate cost, excluding VAT. Check the room size below for a closer price.';
  $('rcAreas').innerHTML='<span>Floor <b>'+r1(S.l*S.w)+' sq m</b></span><span>Walls <b>'+r1(2*(S.l+S.w)*S.h)+' sq m</b></span>';
  $('rcLines').innerHTML=L.map(function(x){return '<label class="ln'+(x.on?'':' off')+'"><input type="checkbox" data-k="'+x.k+'"'+(x.on?' checked':'')+'><span>'+esc(x.name)+'<small>'+esc(x.note)+'</small></span><span>AED '+(Math.round(x.amt/50)*50).toLocaleString('en-US')+'</span></label>'}).join('');
  summary=$('rcBig').textContent+' (excl. VAT) | '+r1(S.l)+' x '+r1(S.w)+' m, height '+r1(S.h)+' m ('+(S.ok?'confirmed by customer':'AI guess')+') | '+FIN[S.fin]+' | '+L.filter(function(x){return x.on}).map(function(x){return x.name+': '+x.note}).join('; ');
}

function card(){
  var dim=function(k,t){return '<div class="dim"><label for="rc_'+k+'" style="display:block">'+t+'</label><span class="st"><button type="button" data-d="'+k+'" data-n="-0.1" aria-label="'+t+' smaller">\u2212</button><input id="rc_'+k+'" type="number" inputmode="decimal" step="0.1" min="1" max="30" value="'+(S[k]?r1(S[k]):'')+'"><button type="button" data-d="'+k+'" data-n="0.1" aria-label="'+t+' larger">+</button></span></div>'};
  box.innerHTML='<div aria-live="polite"><h3>Approximate cost to build this</h3><div class="big" id="rcBig"></div><p id="rcNote"></p></div>'+
   '<div class="g"><div><h4>Room size in metres</h4><p>'+(S.ai?'Our AI estimated this from your photo'+(S.refs?', using: '+esc(S.refs):'')+'. Change it if you know the real size.':'We could not read the size from this photo. Please enter it here.')+'</p>'+
   dim('l','Length')+dim('w','Width')+dim('h','Wall height')+'<div class="areas" id="rcAreas"></div><button type="button" class="conf" id="rcOk"></button></div>'+
   '<div><h4>Finish level</h4><div class="fin" id="rcFin">'+FIN.map(function(f,i){return '<button type="button" data-f="'+i+'">'+f+'</button>'}).join('')+'</div><div id="rcWork"><h4>Work in this design</h4><div id="rcLines"></div></div></div></div>'+
   '<p class="no"><b>Not included:</b> furniture, lighting and electrical, AC, plumbing changes, curtains, approvals and transport. This is not a quotation. We confirm the final price after a free site visit and measurement.</p><button type="button" class="btn solid" id="rcCall" style="margin-top:20px">I like it, need a call back</button>';
  draw();
}
box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!S)return;
  if(b.id==='rcCall'){$('cbBtn').click();return}
  if(b.dataset.d){var k=b.dataset.d;S[k]=Math.min(30,Math.max(1,r1((S[k]||3)+parseFloat(b.dataset.n))));$('rc_'+k).value=S[k];S.ok=true}
  else if(b.dataset.f)S.fin=+b.dataset.f;
  else if(b.id==='rcOk')S.ok=!S.ok;
  draw()});
box.addEventListener('input',function(e){var t=e.target;if(!S)return;
  if(t.id&&t.id.indexOf('rc_')===0){var v=parseFloat(t.value);S[t.id.slice(3)]=v>=1&&v<=30?v:0;S.ok=true;draw()}});
box.addEventListener('change',function(e){var t=e.target;if(S&&t.dataset.k){var k=t.dataset.k;S.on[k]=t.checked;draw();var n=box.querySelector('[data-k="'+k+'"]');n&&n.focus()}});

async function cost(){
  var me=++run,room=made.room,style=made.style;S=null;summary='';
  box.hidden=false;box.innerHTML='<h3>Working out your approximate cost\u2026</h3><p>Estimating the room size from your photo and pricing the work in this design.</p><div class="ld"><i></i></div>';
  try{
    var im=await Promise.all([small(before.src),small(after.src)]),fd=new FormData();
    fd.append('before',im[0],'before.jpg');fd.append('after',im[1],'after.jpg');fd.append('room',room);
    var ac=new AbortController(),tm=setTimeout(function(){ac.abort()},40000);
    var r=await fetch('/api/room-cost',{method:'POST',body:fd,signal:ac.signal});clearTimeout(tm);if(!r.ok)throw 0;
    var j=await r.json();if(me!==run)return;
    var z=j.size||{};
    S={l:z.l?r1(z.l):0,w:z.w?r1(z.w):0,h:z.h?r1(z.h):0,refs:z.refs||'',ai:!!j.size,ok:false,items:j.items,scope:j.scope||{ceil:true,tv:false,wall:0,join:0},room:room,fin:STYLE_FIN[style]===undefined?1:STYLE_FIN[style],on:{}};
    card();detail();
  }catch(e){if(me!==run)return;detail();asked=false;box.innerHTML='<h3>We could not work out the cost this time</h3><p>Press "Get the cost to build this" to try again, use our <a href="/estimate" style="color:#fff">instant estimate</a>, or ask for a call back and we will price it for you.</p>'}
}
function fresh(){try{localStorage.removeItem('rim_used');localStorage.removeItem('rim_until')}catch(e){}}
/* admin page: count each press once per design, and list what was shown. Your own devices are skipped */
function beacon(t,data){try{if(localStorage.getItem('rd_owner')==='1')return;
  var ad=sessionStorage.getItem('rd_ad')==='1'||/[?&](utm_source=meta\b|fbclid=)/.test(location.search)?'&ad=1':'';
  navigator.sendBeacon('/api/event?t='+t+ad,data?JSON.stringify(data):undefined)}catch(e){}}
var label=function(g){var b=document.querySelector('#'+g+' [data-v="'+sel(g)+'"]');return b?(b.querySelector('b')||b).textContent.replace(/[^\w ]/g,'').trim():''};
function detail(){var ok=S&&S.l&&S.w&&S.h&&summary;
  beacon('rimcd',{room:made.roomName,style:made.styleName,size:ok?r1(S.l)+' x '+r1(S.w)+' x '+r1(S.h)+' m':'',cost:ok?$('rcBig').textContent:''})}
var see=function(){setTimeout(function(){box.scrollIntoView({behavior:'smooth',block:'start'})},60)};
var asked=false,counted=false,made={};
btn.addEventListener('click',function(){if(!asked){asked=true;if(!counted){counted=true;beacon('rimc')}cost()}see()});
/* a new design: close the old cost, the visitor asks again if they want it */
after.addEventListener('load',function(){asked=counted=false;made={room:sel('rooms'),style:sel('styles'),roomName:label('rooms'),styleName:label('styles')};run++;S=null;summary='';box.hidden=true;box.innerHTML='';if(DEMO)fresh()});

var of=window.fetch;window.fetch=function(u,o){
  try{
    /* add the estimate to the call back email */
    if(summary&&String(u).indexOf('formsubmit.co')>-1&&o&&o.body){
      if(o.body instanceof FormData)o.body.append('approximate_cost',summary);
      else if(typeof o.body==='string'){var d=JSON.parse(o.body);d.approximate_cost=summary;o.body=JSON.stringify(d)}}
    /* preview link only: every try counts as a new visitor, and is left out of the visitor stats */
    if(DEMO&&u==='/api/reimagine'){o.body.set('dev','demo'+Math.random().toString(36).slice(2,12));o.body.set('own','1')}
  }catch(e){}
  return of.apply(this,arguments)};

/* preview link only: a sample room to try */
if(DEMO){
  fresh();
  var up=$('up'),b=document.createElement('button');b.type='button';b.className='btn';b.id='sampleRoom';b.textContent='Use a sample office';
  document.querySelector('.pick').appendChild(b);
  b.addEventListener('click',async function(){var bl=await (await fetch('/img/14.jpg')).blob(),dt=new DataTransfer();dt.items.add(new File([bl],'room.jpg',{type:'image/jpeg'}));document.querySelector('#rooms [data-v=office]').click();up.files=dt.files;up.dispatchEvent(new Event('change'))});
}
})();
