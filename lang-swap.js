/* CandleReader — instant language switching between real static pages.
   Cache keyed by origin+path; the pushed address carries preferences.
   Mode and calm live on <html>, which a swap never replaces. */
(function(){
'use strict';
var cache=Object.create(null),ready=Object.create(null),busy=false;
var current=location.pathname;
var PREF_KEYS=['mode','calm','theme','bl','fs','ls'];
var LANGS=['en','ja','zh-tw'];
function fileOf(p){var f=p.split('/').pop();return f||'index.html';}
function currentLang(){
  var p=location.pathname;
  if(p.indexOf('/ja/')>-1||p.endsWith('/ja'))return 'ja';
  if(p.indexOf('/zh-tw/')>-1||p.endsWith('/zh-tw'))return 'zh-tw';
  return 'en';
}
function rootDir(){
  var p=location.pathname;
  var jaIdx=p.indexOf('/ja/');
  var twIdx=p.indexOf('/zh-tw/');
  if(jaIdx>-1)return p.slice(0,jaIdx+1);
  if(twIdx>-1)return p.slice(0,twIdx+1);
  return p.replace(/[^/]*$/,'');
}
function counterpart(lang){
  var f=fileOf(location.pathname);
  if(location.protocol==='file:'){
    if(lang==='ja')return 'ja/'+f;
    if(lang==='zh-tw')return 'zh-tw/'+f;
    return '../'+f;
  }
  var r=rootDir();
  if(lang==='ja')return r+'ja/'+f;
  if(lang==='zh-tw')return r+'zh-tw/'+f;
  return r+f;
}
function resolve(u){try{return new URL(u,location.href);}catch(e){return null;}}
function keyOf(u){var a=resolve(u);return a?a.origin+a.pathname:null;}
function pathOf(u){var a=resolve(u);return a?a.pathname:null;}
function sameOrigin(u){var a=resolve(u);return !!a&&a.origin===location.origin;}
function livePrefs(){
  var s=window.CR_STATE?window.CR_STATE():null;
  var q=new URLSearchParams(location.search);
  if(s){
    q.set('mode',s.mode==='dark'?'dark':'light');
    q.set('calm',s.calm?'1':'0');
    if(s.theme)q.set('theme',s.theme);
    if(s.bl)q.set('bl',s.bl);
    if(s.fs)q.set('fs',String(s.fs));
    if(s.ls)q.set('ls',String(s.ls));
  }
  return q;
}
function navHref(u){
  var a=resolve(u);if(!a)return null;
  var live=livePrefs();
  for(var i=0;i<PREF_KEYS.length;i++){var k=PREF_KEYS[i];if(live.has(k))a.searchParams.set(k,live.get(k));}
  a.searchParams.delete('ui');
  return a.href;
}
function probe(key){
  if(key in ready)return Promise.resolve(ready[key]);
  if(location.protocol==='file:')return Promise.resolve(ready[key]=false);
  return fetch(key,{method:'HEAD',credentials:'same-origin'})
    .then(function(r){return ready[key]=!!r.ok;})
    .catch(function(){return ready[key]=false;});
}
function load(key){
  if(cache[key])return Promise.resolve(cache[key]);
  return fetch(key,{credentials:'same-origin'}).then(function(r){
    if(!r.ok)throw new Error(r.status);return r.text();
  }).then(function(t){cache[key]=t;return t;});
}
var HEAD_SEL='meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[rel="alternate"][hreflang],script[type="application/ld+json"]';
function adoptHead(doc){
  document.title=doc.title;
  var old=document.head.querySelectorAll(HEAD_SEL);
  for(var i=0;i<old.length;i++){if(old[i].parentNode)old[i].parentNode.removeChild(old[i]);}
  var fresh=doc.head.querySelectorAll(HEAD_SEL);
  for(var j=0;j<fresh.length;j++)document.head.appendChild(fresh[j].cloneNode(true));
}
function adoptBody(doc){
  var y=window.scrollY;
  document.documentElement.lang=doc.documentElement.lang||'en';
  document.body.className=doc.body.className.replace(/\block\b/g,'').replace(/\bcalm\b/g,'').replace(/\s+/g,' ').trim();
  var at=doc.body.attributes;
  for(var i=0;i<at.length;i++){var a=at[i];
    if(a.name!=='class'&&a.name!=='style')document.body.setAttribute(a.name,a.value);}
  document.body.innerHTML=doc.body.innerHTML;
  var main=document.querySelector('main');
  if(main){main.setAttribute('tabindex','-1');main.focus({preventScroll:true});}
  var max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
  window.scrollTo(0,Math.min(y,max));
}
function warm(){
  var cur=currentLang();
  for(var i=0;i<LANGS.length;i++){
    if(LANGS[i]===cur)continue;
    var key=keyOf(counterpart(LANGS[i]));
    if(!key)continue;
    probe(key).then(function(ok,k){if(ok)load(k).catch(function(){});}.bind(null,key)).catch(function(){});
  }
}
function go(target,opts){
  opts=opts||{};
  var key=keyOf(target),nav=navHref(target);
  if(busy||!key||!nav||!sameOrigin(target))return Promise.resolve(false);
  if(pathOf(target)===current&&opts.push!==false)return Promise.resolve(true);
  busy=true;
  var keep=window.CR_STATE?window.CR_STATE():null;
  return load(key).then(function(html){
    var doc=new DOMParser().parseFromString(html,'text/html');
    if(!doc.body)throw new Error('empty document');
    adoptHead(doc);adoptBody(doc);
    if(opts.push!==false)history.pushState({cr:nav},'',nav);
    current=pathOf(target);
    var detail={url:nav,lang:currentLang(),claimed:false};
    var evt=new CustomEvent('cr:page',{cancelable:true,detail:detail});
    document.dispatchEvent(evt);
    var claimed=evt.defaultPrevented||detail.claimed===true;
    if(keep&&window.CR_RESTORE)window.CR_RESTORE(keep);
    busy=false;
    if(!claimed){location.assign(nav);return false;}
    warm();return true;
  }).catch(function(){
    busy=false;
    if(opts.push===false)location.reload();else location.assign(nav);
    return false;
  });
}
function targetFor(el){
  /* Language menu links carry their own href */
  if(el.tagName==='A'&&el.closest('.lang-menu'))return el.href;
  var explicit=el.getAttribute?el.getAttribute('data-lang-href'):null;
  return explicit||counterpart('en');
}
function switcher(node){
  return node&&node.closest?node.closest('.lang-menu a,#langBtn,[data-lang-link]'):null;
}
document.addEventListener('click',function(e){
  if(window.CR_PAGE_READY!==true)return;
  var el=switcher(e.target);if(!el)return;
  /* The langBtn itself just toggles the menu; let app.js handle it */
  if(el.id==='langBtn')return;
  var target=targetFor(el);
  /* Prevent default navigation immediately, then try instant swap */
  e.preventDefault();
  e.stopPropagation();
  /* Try instant swap if cached, otherwise fall back to normal navigation */
  var key=keyOf(target);
  if(key&&ready[key]===true){
    go(target);
  }else{
    location.assign(target);
  }
},true);
function prefetch(e){
  var el=switcher(e.target);if(!el||el.id==='langBtn')return;
  var key=keyOf(targetFor(el));if(!key)return;
  probe(key).then(function(ok){if(ok)load(key).catch(function(){});});
}
document.addEventListener('pointerenter',prefetch,true);
document.addEventListener('focusin',prefetch,true);
window.addEventListener('popstate',function(e){
  if(window.CR_PAGE_READY!==true)return;
  var target=(e.state&&e.state.cr)||location.href;
  if(!sameOrigin(target))return;
  go(target,{push:false});
});
if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1500});else setTimeout(warm,600);
window.CR_LANG={go:go,counterpart:counterpart,probe:probe,ready:ready};
})();