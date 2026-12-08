/* CandleReader — instant language switching between real static pages.
   Counterparts resolve relative to the document, so /ja/ steps back one folder.
   Where fetch is unavailable (file://), the pill falls back to an ordinary page turn. */
(function(){
'use strict';
var cache=Object.create(null),ready=Object.create(null),busy=false;
var current=location.pathname;
function fileOf(p){var f=p.split('/').pop();return f||'index.html';}
function isJa(){return location.pathname.indexOf('/ja/')>-1;}
function counterpart(lang){var f=fileOf(location.pathname);return lang==='ja'?'ja/'+f:'../'+f;}
function abs(u){try{return new URL(u,location.href);}catch(e){return null;}}
function sameOrigin(u){var a=abs(u);return !!a&&a.origin===location.origin;}
function pathOf(u){var a=abs(u);return a?a.pathname:u;}
function probe(url){
  if(url in ready)return Promise.resolve(ready[url]);
  if(location.protocol==='file:')return Promise.resolve(ready[url]=false);
  return fetch(url,{method:'HEAD',credentials:'same-origin'})
    .then(function(r){return ready[url]=!!r.ok;})
    .catch(function(){return ready[url]=false;});
}
function load(url){
  if(cache[url])return Promise.resolve(cache[url]);
  return fetch(url,{credentials:'same-origin'}).then(function(r){
    if(!r.ok)throw new Error(r.status);return r.text();
  }).then(function(t){cache[url]=t;return t;});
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
  document.body.className=doc.body.className.replace(/\block\b/g,'').replace(/\s+/g,' ').trim();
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
  var url=counterpart(isJa()?'en':'ja');
  probe(url).then(function(ok){if(ok)load(url).catch(function(){});});
}
function go(url,opts){
  opts=opts||{};
  if(busy||!sameOrigin(url))return Promise.resolve(false);
  if(pathOf(url)===current&&opts.push!==false)return Promise.resolve(true);
  busy=true;
  return load(url).then(function(html){
    var doc=new DOMParser().parseFromString(html,'text/html');
    if(!doc.body)throw new Error('empty document');
    adoptHead(doc);adoptBody(doc);
    if(opts.push!==false)history.pushState({cr:url},'',url);
    current=pathOf(url);
    var handled=document.dispatchEvent(new CustomEvent('cr:page',{cancelable:true,detail:{url:url,lang:isJa()?'ja':'en'}}));
    busy=false;
    if(!handled){location.assign(url);return false;}
    warm();return true;
  }).catch(function(){
    busy=false;
    if(opts.push===false)location.reload();else location.assign(url);
    return false;
  });
}
function targetFor(el){
  var explicit=el.getAttribute?el.getAttribute('data-lang-href'):null;
  return explicit||counterpart(isJa()?'en':'ja');
}
function switcher(node){return node&&node.closest?node.closest('#langBtn,[data-lang-link]'):null;}
document.addEventListener('click',function(e){
  var el=switcher(e.target);if(!el)return;
  var url=targetFor(el);
  if(ready[url]!==true)return;
  e.preventDefault();e.stopImmediatePropagation();go(url);
},true);
function prefetch(e){
  var el=switcher(e.target);if(!el)return;
  var url=targetFor(el);
  probe(url).then(function(ok){if(ok)load(url).catch(function(){});});
}
document.addEventListener('pointerenter',prefetch,true);
document.addEventListener('focusin',prefetch,true);
window.addEventListener('popstate',function(e){
  var url=(e.state&&e.state.cr)||(location.pathname+location.search);
  if(!sameOrigin(url))return;
  go(url,{push:false});
});
if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1500});else setTimeout(warm,600);
window.CR_LANG={go:go,counterpart:counterpart,probe:probe,ready:ready};
})();