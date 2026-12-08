/* CandleReader — keeps canonical, social URL and language alternates aligned with the
   real path. Each page already ships its own prose and metadata; nothing is translated. */
(function(){
'use strict';
var ORIGIN='https://candlereader.app';
function clean(){
  var p=location.pathname;
  if(/\/index\.html$/.test(p))p=p.replace(/index\.html$/,'');
  if(p.charAt(p.length-1)!=='/'&&p.indexOf('.html')<0)p+='/';
  return ORIGIN+p;
}
function twin(u){
  var p=u.replace(ORIGIN,'');
  if(p.indexOf('/ja/')===0)return ORIGIN+(p==='/ja/'?'/':p.slice(4));
  return ORIGIN+'/ja'+(p==='/'?'/':p);
}
function put(sel,attr,val){var el=document.head.querySelector(sel);if(el&&val!=null)el.setAttribute(attr,val);}
function alt(lang,href){
  var el=document.head.querySelector('link[rel="alternate"][hreflang="'+lang+'"]');
  if(!el){el=document.createElement('link');el.rel='alternate';el.setAttribute('hreflang',lang);document.head.appendChild(el);}
  el.href=href;
}
function sync(){
  var u=clean(),ja=document.documentElement.lang==='ja';
  var en=ja?twin(u):u, jp=ja?u:twin(u);
  put('meta[property="og:url"]','content',u);
  put('meta[property="og:locale"]','content',ja?'ja_JP':'en_US');
  put('meta[property="og:locale:alternate"]','content',ja?'en_US':'ja_JP');
  var c=document.head.querySelector('link[rel="canonical"]');if(c)c.href=u;
  alt('en',en);alt('ja',jp);alt('x-default',en);
}
sync();
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();