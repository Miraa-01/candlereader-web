/* CandleReader — SEO sync. Detects en / ja / zh-tw from the path and keeps canonical,
   social URL, og:locale and hreflang alternates aligned with the current language. */
(function(){
'use strict';
var ORIGIN='https://candlereader.app';
var LANGS=['en','ja','zh-tw'];

function currentLang(){
  var p=location.pathname;
  if(p.indexOf('/ja/')>-1||p.endsWith('/ja'))return 'ja';
  if(p.indexOf('/zh-tw/')>-1||p.endsWith('/zh-tw'))return 'zh-tw';
  return 'en';
}
function rootDir(lang){
  var p=location.pathname;
  if(lang==='ja'){var i=p.indexOf('/ja/');return i>-1?p.slice(0,i+1):p;}
  if(lang==='zh-tw'){var j=p.indexOf('/zh-tw/');return j>-1?p.slice(0,j+1):p;}
  return p;
}
function clean(){
  var p=location.pathname;
  if(/\/index\.html$/.test(p))p=p.replace(/index\.html$/,'');
  if(p.charAt(p.length-1)!=='/'&&p.indexOf('.html')<0)p+='/';
  return ORIGIN+p;
}
function fileOf(p){var f=p.split('/').pop();return f||'index.html';}
function siblingFor(lang){
  var cur=currentLang();
  if(lang===cur)return clean();
  /* Strip current language prefix to get the base file */
  var p=location.pathname;
  if(cur==='ja'){var i=p.indexOf('/ja/');p=i>-1?p.slice(i+4):p;}
  else if(cur==='zh-tw'){var j=p.indexOf('/zh-tw/');p=j>-1?p.slice(j+7):p;}
  if(/\/index\.html$/.test(p))p=p.replace(/index\.html$/,'');
  if(p.charAt(p.length-1)!=='/'&&p.indexOf('.html')<0)p+='/';
  /* Build the target path */
  if(lang==='en')return ORIGIN+p;
  /* For ja/zh-tw, the file goes after the prefix */
  var f=fileOf(p);
  var base=p.replace(/[^/]*$/,'');
  return ORIGIN+base+lang+'/'+f;
}
var LOCALE_MAP={en:'en_US',ja:'ja_JP','zh-tw':'zh_TW'};
function put(sel,attr,val){var el=document.head.querySelector(sel);if(el&&val!=null)el.setAttribute(attr,val);}
function alt(lang,href){
  var el=document.head.querySelector('link[rel="alternate"][hreflang="'+lang+'"]');
  if(!el){el=document.createElement('link');el.rel='alternate';el.setAttribute('hreflang',lang);document.head.appendChild(el);}
  el.href=href;
}
function sync(){
  var cur=currentLang();
  var u=clean();
  put('meta[property="og:url"]','content',u);
  put('meta[property="og:locale"]','content',LOCALE_MAP[cur]);
  /* Set og:locale:alternate for the other two languages */
  var alts=document.head.querySelectorAll('meta[property="og:locale:alternate"]');
  alts.forEach(function(el){el.parentNode.removeChild(el);});
  LANGS.forEach(function(l){
    if(l===cur)return;
    var m=document.createElement('meta');
    m.setAttribute('property','og:locale:alternate');
    m.setAttribute('content',LOCALE_MAP[l]);
    document.head.appendChild(m);
  });
  var c=document.head.querySelector('link[rel="canonical"]');if(c)c.href=u;
  /* Set hreflang for all three languages plus x-default */
  LANGS.forEach(function(l){alt(l,siblingFor(l));});
  alt('x-default',siblingFor('en'));
}
sync();
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
