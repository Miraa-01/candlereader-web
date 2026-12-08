/* CandleReader — instant language switching between real static pages.
   Targets resolve once to a full href, so /ja/ can never stack into /ja/ja/.
   A handler claims the swap with preventDefault() (or detail.claimed = true);
   only an unclaimed swap falls back to an ordinary page turn. */
(function(){
'use strict';
var cache=Object.create(null),ready=Object.create(null),busy=false;
var current=location.pathname;
function fileOf(p){var f=p.split('/').pop();return f||'index.html';}
function isJa(){return location.pathname.indexOf('/ja/')>-1;}
function rootDir(){var p=location.pathname,i=p.indexOf('/ja/');return i>-1?p.slice(0,i+1):p.replace(/[^/]*$/,'');}
function counterpart(lang){
  var f=fileOf(location.pathname);
  if(location.protocol==='file:')return lang==='ja'?'ja/'+f:'../'+f;
  var r=rootDir();
  return lang==='ja'?r+'ja/'+f:r+f;
}
function resolve(u){try{return new URL(u,location.href);}catch(e){return null;}}
function hrefOf(u){var a=resolve(u);return a?a.href:null;}
function pathOf(u){var a=resolve(u);return a?a.pathname:null;}
function sameOrigin(u){var a=resolve(u);return !!a&&a.origin===location.origin;}
function probe(href){
  if(href in ready)return Promise.resolve(ready[href]);
  if(location.protocol==='file:')return Promise.resolve(ready[href]=false);
  return fetch(href,{method:'HEAD',credentials:'same-origin'})
    .then(function(r){return ready[href]=!!r.ok;})
    .catch(function(){return ready[href]=false;});
}
function load(href){
  if(cache[href])return Promise.resolve(cache[href]);
  return fetch(href,{credentials:'same-origin'}).then(function(r){
    if(!r.ok)throw new Error(r.status);return r.text();
  }).then(function(t){cache[href]=t;return t;});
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
  var href=hrefOf(counterpart(isJa()?'en':'ja'));
  if(!href)return;
  probe(href).then(function(ok){if(ok)load(href).catch(function(){});});
}
function go(target,opts){
  opts=opts||{};
  var href=hrefOf(target);
  if(busy||!href||!sameOrigin(href))return Promise.resolve(false);
  if(pathOf(href)===current&&opts.push!==false)return Promise.resolve(true);
  busy=true;
  return load(href).then(function(html){
    var doc=new DOMParser().parseFromString(html,'text/html');
    if(!doc.body)throw new Error('empty document');
    adoptHead(doc);adoptBody(doc);
    if(opts.push!==false)history.pushState({cr:href},'',href);
    current=pathOf(href);
    var detail={url:href,lang:isJa()?'ja':'en',claimed:false};
    var evt=new CustomEvent('cr:page',{cancelable:true,detail:detail});
    document.dispatchEvent(evt);
    var claimed=evt.defaultPrevented||detail.claimed===true;
    busy=false;
    if(!claimed){location.assign(href);return false;}
    warm();return true;
  }).catch(function(){
    busy=false;
    if(opts.push===false)location.reload();else location.assign(href);
    return false;
  });
}
function targetFor(el){
  var explicit=el.getAttribute?el.getAttribute('data-lang-href'):null;
  return hrefOf(explicit||counterpart(isJa()?'en':'ja'));
}
function switcher(node){return node&&node.closest?node.closest('#langBtn,[data-lang-link]'):null;}
document.addEventListener('click',function(e){
  var el=switcher(e.target);if(!el)return;
  var href=targetFor(el);
  if(!href||ready[href]!==true)return;
  e.preventDefault();e.stopImmediatePropagation();go(href);
},true);
function prefetch(e){
  var el=switcher(e.target);if(!el)return;
  var href=targetFor(el);if(!href)return;
  probe(href).then(function(ok){if(ok)load(href).catch(function(){});});
}
document.addEventListener('pointerenter',prefetch,true);
document.addEventListener('focusin',prefetch,true);
window.addEventListener('popstate',function(e){
  var target=(e.state&&e.state.cr)||location.href;
  if(!sameOrigin(target))return;
  go(target,{push:false});
});
if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1500});else setTimeout(warm,600);
window.CR_LANG={go:go,counterpart:counterpart,probe:probe,ready:ready};
})();