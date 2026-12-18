/* CandleReader — chrome, preferences, widgets. Language lives in the path (/ and /ja/ and /zh-tw/).
   Mode and calm are already on <html> before first paint; this only keeps them in step. */
'use strict';
const store=(()=>{try{localStorage.setItem('__cr','1');localStorage.removeItem('__cr');return localStorage;}
  catch(e){try{sessionStorage.setItem('__cr','1');sessionStorage.removeItem('__cr');return sessionStorage;}
  catch(e2){return {getItem:()=>null,setItem:()=>{},removeItem:()=>{}};}}})();
const fileOf=p=>p.split('/').pop()||'index.html';

/* Language detection: / → en, /ja/ → ja, /zh-tw/ → zh-tw */
const currentLang=()=>{
  const p=location.pathname;
  if(p.indexOf('/ja/')>-1||p.endsWith('/ja'))return 'ja';
  if(p.indexOf('/zh-tw/')>-1||p.endsWith('/zh-tw'))return 'zh-tw';
  return 'en';
};
const pre=()=>{const l=currentLang();return l==='en'?'':'../';};
const rootDir=()=>{
  const p=location.pathname;
  const jaIdx=p.indexOf('/ja/');
  const twIdx=p.indexOf('/zh-tw/');
  if(jaIdx>-1)return p.slice(0,jaIdx+1);
  if(twIdx>-1)return p.slice(0,twIdx+1);
  return p.replace(/[^/]*$/,'');
};
function counterpartFor(lang){
  const f=fileOf(location.pathname);
  if(location.protocol==='file:'){
    if(lang==='ja')return 'ja/'+f;
    if(lang==='zh-tw')return 'zh-tw/'+f;
    return '../'+f;
  }
  const r=rootDir();
  if(lang==='ja')return r+'ja/'+f;
  if(lang==='zh-tw')return r+'zh-tw/'+f;
  return r+f;
}
function siblingUrls(){
  return {en:counterpartFor('en'),ja:counterpartFor('ja'),'zh-tw':counterpartFor('zh-tw')};
}

let LANG=currentLang();
document.documentElement.lang=LANG==='zh-tw'?'zh-TW':LANG;
const params=new URLSearchParams(location.search);
(function(){
  const want=params.get('ui');if(!want||!['en','ja','zh-tw'].includes(want))return;
  const q=new URLSearchParams(params);q.delete('ui');
  const tail=(q.toString()?'?'+q:'')+location.hash;
  const target=counterpartFor(want);
  if(target&&target!==location.pathname)location.replace(target+tail);
})();
const $=id=>document.getElementById(id);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const THEMES=['porcelain','vesper','honey'];
const S={lang:'jp',theme:'porcelain',font:17,lh:1.9};
const DEF=JSON.parse(JSON.stringify(S));
const D={lang:'jp'};
let CALM=true,MODE='light';
const PRESETS={vespernight:{theme:'vesper',font:16,lh:2.1},porcelainday:{theme:'porcelain',font:18,lh:1.8},honeydusk:{theme:'honey',font:17,lh:2.0}};
const smallIcon=()=>[pre()+'image_icon_small.png','/image_icon_small.png'];
const bigIcon=()=>[pre()+'image_icon.png','/image_icon.png'];
const shotSources=()=>({dict:[pre()+'image_dict.png','/image_dict.png'],
                        lib:[pre()+'image_library.png',pre()+'image_librart.png','/image_library.png']});
const FALLBACK_ICON="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2.7C13.8 4.7 14.5 5.6 14.5 6.9A2.5 2.5 0 1 1 9.5 6.9C9.5 5.6 10.2 4.7 12 2.7Z' fill='%23C2337E'/%3E%3Crect x='8.9' y='11.6' width='6.2' height='8.8' rx='1.2' fill='none' stroke='%23E9C46A' stroke-width='2'/%3E%3C/svg%3E";
const LABELS={
  en:{home:'Home',features:'Features',typography:'Typography',extras:'Extras',platforms:'Platforms',faq:'FAQ'},
  ja:{home:'ホーム',features:'機能',typography:'組版',extras:'追加機能',platforms:'対応環境',faq:'よくある質問'},
  'zh-tw':{home:'首頁',features:'功能',typography:'排版',extras:'額外',platforms:'平台',faq:'常見問題'}
};
const UI={
  en:{toDark:'Light: switch to dark',toLight:'Dark: switch to light',
      calmOff:'Ambience: calm the drifting light',calmOn:'Ambience: still — restore drifting light',
      night:'Night page — candle ink',day:'Day page — watercolor paper',
      calmed:'Ambience calmed — still light',restored:'Ambience restored — drifting light',
      comfort:'Comfort · ',reset:'Specimen reset',menu:'Open navigation',close:'Close navigation',
      lookup:'Look up ',dnJp:'Japanese lookup · stays inside the book',dnEn:'English→Japanese lookup · stays inside the book',
      prefs:'Reading preferences',langBtn:'Language: English — open menu to switch',
      langMenu:'Switch language',en:'English',ja:'日本語','zh-tw':'繁體中文'},
  ja:{toDark:'ライト：ダークに切り替え',toLight:'ダーク：ライトに切り替え',
      calmOff:'揺らめき：止める',calmOn:'揺らめき：静止中 — 戻す',
      night:'夜のページ — 蝋燭の墨',day:'昼のページ — 水彩の紙',
      calmed:'揺らめきを止めました',restored:'揺らめきを戻しました',
      comfort:'心地よさ · ',reset:'見本をリセットしました',menu:'ナビゲーションを開く',close:'ナビゲーションを閉じる',
      lookup:'調べる：',dnJp:'日本語の調べもの · 本の中に留まります',dnEn:'英和の調べもの · 本の中に留まります',
      prefs:'読書の設定',langBtn:'言語：日本語 — 切り替えメニューを開く',
      langMenu:'言語を切り替え',en:'English',ja:'日本語','zh-tw':'繁體中文'},
  'zh-tw':{toDark:'淺色：切換至深色',toLight:'深色：切換至淺色',
      calmOff:'氛圍：讓背景更寧靜',calmOn:'氛圍：靜謐中 — 恢復動態',
      night:'深色頁面 — 燭光墨色',day:'淺色頁面 — 水彩紙張',
      calmed:'氛圍已靜謐',restored:'氛圍已恢復',
      comfort:'舒適 · ',reset:'樣本已重置',menu:'開啟導覽',close:'關閉導覽',
      lookup:'查詢：',dnJp:'日文查詢 · 留在書中',dnEn:'英日查詢 · 留在書中',
      prefs:'閱讀偏好設定',langBtn:'語言：繁體中文 — 開啟選單切換',
      langMenu:'切換語言',en:'English',ja:'日本語','zh-tw':'繁體中文'}
};
const t=k=>UI[LANG][k];
function prefsQuery(){
  return '?mode='+MODE+'&calm='+(CALM?1:0)+'&theme='+encodeURIComponent(S.theme)+'&bl='+S.lang+'&fs='+S.font+'&ls='+S.lh;
}
function decorateLinks(){
  const q=prefsQuery();
  document.querySelectorAll('a[href]').forEach(a=>{
    const raw=a.getAttribute('href')||'';
    if(/^[a-z][a-z0-9+.-]*:/i.test(raw))return;
    if(!/\.html(?:#.*)?$/.test(raw.split('?')[0]+(raw.includes('#')?'#'+raw.split('#')[1]:'')))return;
    if(!a.dataset.hrefBase){a.dataset.hrefBase=raw.split('?')[0].split('#')[0];a.dataset.hrefHash=raw.includes('#')?'#'+raw.split('#')[1]:'';}
    a.setAttribute('href',a.dataset.hrefBase+q+a.dataset.hrefHash);
  });
}
function savePrefs(){
  try{store.setItem('cr-site',JSON.stringify({theme:S.theme,lang:S.lang,font:S.font,lh:S.lh,calm:CALM,mode:MODE}));}catch(e){}
  decorateLinks();
}
let saveTimer=null;
function savePrefsSoon(){clearTimeout(saveTimer);saveTimer=setTimeout(savePrefs,250);}
function loadPrefs(){
  let p=null;try{p=JSON.parse(store.getItem('cr-site')||'null');}catch(e){}
  const sysDark=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;
  MODE=(p&&p.mode==='dark')?'dark':(p&&p.mode==='light')?'light':(sysDark?'dark':'light');
  CALM=p?!!p.calm:true;
  if(p){if(THEMES.includes(p.theme))S.theme=p.theme;if(p.lang==='jp'||p.lang==='en')S.lang=p.lang;if(p.font)S.font=p.font;if(p.lh)S.lh=p.lh;}
  if(params.has('mode'))MODE=params.get('mode')==='dark'?'dark':'light';
  if(params.has('calm'))CALM=params.get('calm')==='1';
  const th=params.get('theme');if(THEMES.includes(th))S.theme=th;
  const bl=params.get('bl');if(bl==='jp'||bl==='en')S.lang=bl;
  const fs=parseFloat(params.get('fs'));if(!isNaN(fs))S.font=Math.min(26,Math.max(13,fs));
  const ls=parseFloat(params.get('ls'));if(!isNaN(ls))S.lh=Math.min(2.6,Math.max(1.4,ls));
}
window.CR_STATE=()=>({mode:MODE,calm:CALM,theme:S.theme,bl:S.lang,fs:S.font,ls:S.lh});
window.CR_RESTORE=s=>{
  if(!s)return;
  MODE=s.mode==='dark'?'dark':'light';CALM=!!s.calm;
  if(THEMES.includes(s.theme))S.theme=s.theme;
  if(s.bl==='jp'||s.bl==='en')S.lang=s.bl;
  if(s.fs)S.font=s.fs;if(s.ls)S.lh=s.ls;
  applyMode();applyCalm();syncThemeUI();
  if($('specPage')){specContent();specType();syncLangUI();}
  if($('dPage')){samplerContent();samplerTheme();}
  savePrefs();
};
function iconLink(rel){
  let el=document.head.querySelector('link[rel="'+rel+'"]');
  if(!el){el=document.createElement('link');el.rel=rel;document.head.appendChild(el);}
  return el;
}
function writeIcon(href,type){
  const a=iconLink('icon');a.type=type;a.setAttribute('sizes','any');a.href=href;
  const b=iconLink('apple-touch-icon');b.removeAttribute('type');b.href=href;
  const c=iconLink('shortcut icon');c.type=type;c.href=href;
}
function applyFavicon(){
  const list=smallIcon(),first=list[0];
  writeIcon(first,'image/png');
  const tryAt=i=>{
    if(i>=list.length){writeIcon(FALLBACK_ICON,'image/svg+xml');return;}
    const probe=new Image();
    probe.onload=()=>{if(list[i]!==first)writeIcon(list[i],'image/png');};
    probe.onerror=()=>tryAt(i+1);
    probe.src=list[i];
  };
  tryAt(0);
}
let langMenuOpen=false;
function setLangMenu(open){
  langMenuOpen=open;
  const menu=$('langMenu'),btn=$('langBtn');
  if(menu){menu.hidden=!open;menu.classList.toggle('on',open);}
  if(btn)btn.setAttribute('aria-expanded',String(open));
}
function syncLangMenu(){
  const menu=$('langMenu');if(!menu)return;
  const siblings=siblingUrls();
  const q=prefsQuery();
  menu.querySelectorAll('[data-lang]').forEach(a=>{
    const l=a.dataset.lang;
    const on=l===LANG;
    a.href=siblings[l]+q;
    a.classList.toggle('on',on);
    a.setAttribute('aria-current',on?'true':'false');
    a.textContent=t(l);
  });
}
function applyChrome(){
  const page=document.body.dataset.page;
  const lb=$('langBtn');
  if(lb){
    const codes={en:'EN',ja:'日本語','zh-tw':'繁中'};
    lb.textContent=codes[LANG];
    lb.title=t('langBtn');
    lb.setAttribute('aria-label',t('langBtn'));
    lb.setAttribute('aria-haspopup','true');
  }
  const pr=$('prefs');if(pr){pr.title=t('prefs');pr.setAttribute('aria-label',t('prefs'));}
  const bg=$('burger');if(bg)bg.setAttribute('aria-label',t('menu'));
  const dc=$('dclose');if(dc)dc.setAttribute('aria-label',t('close'));
  applyMode();applyCalm();setCurrent(page);syncLangMenu();
  if($('specPage')){specContent();specType();syncLangUI();}
  syncThemeUI();
  if($('dPage')){samplerContent();samplerTheme();}
  document.querySelectorAll('.acc>button[aria-expanded="true"]').forEach(b=>{
    const body=b.nextElementSibling;if(body)body.style.maxHeight=body.scrollHeight+'px';});
  syncHeaderHeight();decorateLinks();
}
function makePrefs(){
  const actions=document.querySelector('.actions');if(!actions||$('prefs'))return;
  const wrap=document.createElement('div');
  wrap.className='prefs';wrap.id='prefs';wrap.setAttribute('role','group');

  /* Language dropdown */
  const langWrap=document.createElement('div');
  langWrap.className='lang-wrap';
  const lang=document.createElement('button');
  lang.type='button';lang.id='langBtn';lang.className='prefs-btn lang';
  lang.setAttribute('aria-expanded','false');lang.setAttribute('aria-haspopup','true');
  const codes={en:'EN',ja:'日本語','zh-tw':'繁中'};
  lang.textContent=codes[LANG];
  const menu=document.createElement('div');
  menu.id='langMenu';menu.className='lang-menu';menu.hidden=true;menu.setAttribute('role','menu');
  ['en','ja','zh-tw'].forEach(l=>{
    const a=document.createElement('a');
    a.dataset.lang=l;a.setAttribute('role','menuitem');a.href='#';
    a.textContent=t(l);
    a.addEventListener('click',e=>{e.preventDefault();setLangMenu(false);savePrefs();});
    menu.appendChild(a);
  });
  langWrap.appendChild(lang);langWrap.appendChild(menu);
  wrap.appendChild(langWrap);

  /* Mode toggle */
  const mode=document.createElement('button');
  mode.type='button';mode.id='modeBtn';mode.className='prefs-btn';
  mode.innerHTML='<svg class="ic-moon" viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true"><path d="M12 3a7 7 0 1 0 7 7 5.5 5.5 0 0 1-7-7z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
    +'<svg class="ic-sun" viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  wrap.appendChild(mode);
  actions.insertBefore(wrap,actions.firstChild);

  /* Calm button */
  const calm=$('calmBtn');
  if(calm){
    calm.className='prefs-btn';calm.type='button';
    calm.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">'
      +'<path class="spark" d="M11 3.4l1.6 4.3 4.3 1.6-4.3 1.6L11 15.2l-1.6-4.3L5.1 9.3l4.3-1.6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
      +'<path class="spark" d="M17.8 15.1l.75 2 2 .75-2 .75-.75 2-.75-2-2-.75 2-.75z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
    wrap.appendChild(calm);
    calm.onclick=()=>{CALM=!CALM;applyCalm();savePrefs();onScroll();toast(CALM?t('calmed'):t('restored'));};
  }

  lang.onclick=()=>setLangMenu(!langMenuOpen);
  mode.onclick=()=>{MODE=MODE==='dark'?'light':'dark';applyMode();savePrefs();toast(MODE==='dark'?t('night'):t('day'));};
}
const COLS=[
 [{r:'wagahai',b:'吾輩',f:'わがはい'},{p:'は'},{r:'neko',b:'猫',f:'ねこ'},{p:'である。'}],
 [{r:'namae',b:'名前',f:'なまえ'},{p:'はまだ無い。どこで'}],
 [{r:'umareta',b:'生れた',f:'うまれた'},{p:'かとんと'},{r:'kentou',b:'見当',f:'けんとう'},{p:'がつかぬ。何でも'}],
 [{r:'usugurai',b:'薄暗い',f:'うすぐらい'},{p:'じめじめした所で'}],
 [{p:'ニャーニャー'},{r:'naite',b:'泣いて',f:'ないて'},{p:'いた事だけは'}],
 [{r:'kioku',b:'記憶',f:'きおく'},{p:'している。'}]
];
function tateHTML(){
  return '<div class="tate">'+COLS.map(col=>'<div class="tcol">'+col.map(seg=>
    seg.p?'<span class="vrun">'+seg.p+'</span>'
    :'<button class="wv" data-w="'+seg.r+'" aria-label="'+t('lookup')+seg.b+'"><span class="vbase">'+seg.b+'</span><span class="vread">'+seg.f+'</span></button>'
  ).join('')+'</div>').join('')+'</div>';
}
const EN_SAMPLE='<p>It is a <button class="w" data-w="truth">truth</button> universally <button class="w" data-w="acknowledged">acknowledged</button>, that a single man in <button class="w" data-w="possession">possession</button> of a good <button class="w" data-w="fortune">fortune</button>, must be in want of a <button class="w" data-w="wife">wife</button>.</p><p>However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered as the rightful property of some one or other of their daughters.</p>';
function enHTML(){return '<div class="hpad">'+EN_SAMPLE+'</div>';}
const GLOSS_JP={
 wagahai:['吾輩','わがはい','I; me — an archaic, faintly pompous first person.'],
 neko:['猫','ねこ','cat.'],namae:['名前','なまえ','name.'],
 umareta:['生れた','うまれた','was born (older spelling of 生まれた).'],
 kentou:['見当','けんとう','guess; estimate. とんと見当がつかぬ = "no idea at all".'],
 usugurai:['薄暗い','うすぐらい','dim; gloomy; faintly lit.'],
 naite:['泣いて','ないて','crying; weeping (te-form of 泣く).'],
 kioku:['記憶','きおく','memory; recollection.']};
const GLOSS_EN={
 truth:['truth','真理 · しんり','a truth; "universally acknowledged" = 誰もが認める.'],
 acknowledged:['acknowledged','認められた · みとめられた','accepted as true; recognised.'],
 possession:['possession','所有 · しょゆう','ownership; holding.'],
 fortune:['fortune','財産 · ざいさん','wealth; "a good fortune" = 相当な財産.'],
 wife:['wife','妻 · つま','a wife.']};
function toast(msg){const box=$('toasts');if(!box)return;
  while(box.children.length>=3)box.firstChild.remove();
  const el=document.createElement('div');el.className='toast';
  el.innerHTML='<span class="tdot"></span><span>'+esc(msg)+'</span>';box.appendChild(el);
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),300);},2400);}
function applyMode(){
  document.documentElement.setAttribute('data-mode',MODE);
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',MODE==='dark'?'#14111C':'#F4EFF4');
  const b=$('modeBtn');
  if(b){const dark=MODE==='dark';b.setAttribute('aria-pressed',String(dark));
    b.title=dark?t('toLight'):t('toDark');b.setAttribute('aria-label',b.title);}}
function applyCalm(){
  document.documentElement.classList.toggle('calm',CALM);
  const b=$('calmBtn');if(!b)return;
  b.setAttribute('aria-pressed',String(CALM));b.classList.toggle('lit',!CALM);
  b.title=CALM?t('calmOn'):t('calmOff');b.setAttribute('aria-label',b.title);
  if(CALM)['.bw1','.bw2','.bw3'].forEach(s=>{const el=document.querySelector(s);if(el)el.style.transform='';});}
function syncHeaderHeight(){const h=document.querySelector('header');if(!h)return;
  document.documentElement.style.setProperty('--header-h',h.offsetHeight+'px');}
let drawerOpen=false,lastFocus=null;
function setDrawer(open){drawerOpen=open;
  const d=$('drawer'),sc=$('scrim'),b=$('burger');
  if(d)d.classList.toggle('on',open);
  if(sc)sc.classList.toggle('on',open);
  if(b)b.setAttribute('aria-expanded',String(open));
  document.body.classList.toggle('lock',open);
  if(open){lastFocus=document.activeElement;const f=d&&d.querySelector('a.dlink');if(f)f.focus({preventScroll:true});}
  else if(lastFocus&&lastFocus.isConnected){lastFocus.focus({preventScroll:true});lastFocus=null;}
  syncHeaderHeight();}
const popAnchor=new WeakMap();
function closePop(el){if(!el)return;const inside=el.contains(document.activeElement);el.classList.remove('on');
  if(inside){const a=popAnchor.get(el);if(a&&a.isConnected)a.focus({preventScroll:true});}}
function closeAllPops(){closePop($('specDict'));closePop($('dict'));}
function openPop(pageEl,popEl,key,lang,anchor){
  const g=(lang==='jp'?GLOSS_JP:GLOSS_EN)[key];if(!g||!popEl)return;
  popAnchor.set(popEl,anchor);
  popEl.querySelector('.dw').textContent=g[0];
  popEl.querySelector('.dw').style.fontFamily=lang==='en'?'var(--font-d)':'var(--font-min)';
  popEl.querySelector('.dr').textContent=g[1];
  popEl.querySelector('.dg').textContent=g[2];
  popEl.querySelector('.dn').textContent=lang==='jp'?t('dnJp'):t('dnEn');
  popEl.classList.add('on');
  const sr=pageEl.getBoundingClientRect(),ar=anchor.getBoundingClientRect();
  const w=popEl.offsetWidth||240,h=popEl.offsetHeight||150;
  let x=ar.left-sr.left+ar.width/2-w/2,y=ar.bottom-sr.top+10;
  x=Math.max(8,Math.min(x,sr.width-w-8));
  if(y+h>sr.height-8)y=Math.max(8,ar.top-sr.top-h-10);
  popEl.style.left=x+'px';popEl.style.top=y+'px';
  popEl.querySelector('button').focus({preventScroll:true});}
function specContent(){const el=$('specInner');if(!el)return;el.innerHTML=S.lang==='jp'?tateHTML():enHTML();closePop($('specDict'));}
function specType(){const p=$('specPage');if(!p)return;
  p.style.setProperty('--sf',S.font+'px');p.style.setProperty('--sl',S.lh);
  const f=$('rFont'),o=$('oFont'),l=$('rLH'),ol=$('oLH');
  if(f)f.value=S.font;if(o)o.textContent=S.font+' px';
  if(l)l.value=S.lh;if(ol)ol.textContent=S.lh.toFixed(1);}
function samplerTheme(){const p=$('dPage');if(!p)return;p.dataset.theme=S.theme;
  p.style.setProperty('--sf','15px');p.style.setProperty('--sl','1.9');}
function samplerContent(){const el=$('dInner');if(!el)return;
  el.innerHTML=D.lang==='jp'?tateHTML():enHTML();closePop($('dict'));
  document.querySelectorAll('#dLangSeg button').forEach(b=>b.classList.toggle('on',b.dataset.dlang===D.lang));}
function syncThemeUI(){
  document.querySelectorAll('#themeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.th===S.theme));
  const p=$('specPage');if(p)p.dataset.theme=S.theme;
  samplerTheme();
  document.querySelectorAll('[data-preset]').forEach(b=>{const pr=PRESETS[b.dataset.preset];
    b.classList.toggle('on',pr.theme===S.theme&&pr.font===S.font&&Math.abs(pr.lh-S.lh)<.001);});}
function syncLangUI(){document.querySelectorAll('#langSeg button').forEach(b=>b.classList.toggle('on',b.dataset.lang===S.lang));}
function initShots(){const sec=$('inside');if(!sec)return;
  const sources=shotSources();
  const figs=Array.from(sec.querySelectorAll('.shot'));let settled=0,revealed=0;
  const finish=()=>{settled++;if(settled===figs.length&&revealed>0){sec.classList.add('on');syncHeaderHeight();}};
  figs.forEach(fig=>{const srcs=sources[fig.dataset.shot]||[];const img=fig.querySelector('img');let i=0;
    const tryNext=()=>{if(i>=srcs.length){finish();return;}
      const src=srcs[i++];const probe=new Image();
      probe.onload=()=>{img.src=src;fig.hidden=false;requestAnimationFrame(()=>fig.classList.add('in'));revealed++;finish();};
      probe.onerror=tryNext;probe.src=src;};
    tryNext();});}
function cleanMark(img){
  try{
    const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return null;
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0);
    const d=cx.getImageData(0,0,w,h);const p=d.data;
    if(p[3]>200&&p[0]>235&&p[1]>235&&p[2]>235){
      for(let i=0;i<p.length;i+=4)p[i+3]=Math.max(0,255-Math.min(p[i],p[i+1],p[i+2]));
      cx.putImageData(d,0,0);}
    let minX=w,minY=h,maxX=-1,maxY=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=p[(y*w+x)*4+3];
      if(a>10){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}}
    if(maxX<0)return null;
    const pad=Math.round(Math.max(w,h)*0.02);
    minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);
    maxX=Math.min(w-1,maxX+pad);maxY=Math.min(h-1,maxY+pad);
    const tw=maxX-minX+1,th=maxY-minY+1;
    const out=document.createElement('canvas');out.width=tw;out.height=th;
    out.getContext('2d').drawImage(cv,minX,minY,tw,th,0,0,tw,th);
    return out.toDataURL('image/png');
  }catch(e){return null;}
}
function applyMark(src,raw){
  document.querySelectorAll('.brand > svg, footer .fbrand > svg').forEach(svg=>{
    const img=document.createElement('img');
    img.src=src;img.alt='CandleReader';
    img.className=(svg.closest('footer')?'fbrand-mark':'brand-mark')+(raw?' mark-raw':'');
    svg.replaceWith(img);
  });
  const slot=$('heroMark');
  if(slot){slot.innerHTML='';
    const im=document.createElement('img');
    im.src=src;im.alt='';im.setAttribute('aria-hidden','true');
    im.className='hero-mark'+(raw?' mark-raw':'');
    slot.appendChild(im);slot.hidden=false;}
}
function initIcon(){
  const list=bigIcon();
  const tryAt=i=>{if(i>=list.length)return;
    const probe=new Image();
    probe.onload=()=>{const cleaned=cleanMark(probe);applyMark(cleaned||list[i],!cleaned);};
    probe.onerror=()=>tryAt(i+1);probe.src=list[i];};
  tryAt(0);
}
function onScroll(){const y=window.scrollY;
  const max=document.documentElement.scrollHeight-window.innerHeight;
  const sp=$('scrollProg');if(sp)sp.style.width=(max>0?Math.min(100,y/max*100):0)+'%';
  const tt=$('toTop');if(tt)tt.classList.toggle('on',y>600);
  if(!CALM)[['.bw1',.06],['.bw2',-.04],['.bw3',.03]].forEach(([s,k])=>{
    const el=document.querySelector(s);if(el)el.style.transform='translateY('+(y*k)+'px)';});}
function setCurrent(page){
  document.querySelectorAll('[data-nav]').forEach(a=>{const on=a.dataset.nav===page;
    a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  const sub=document.querySelector('.brand .sub');if(sub)sub.textContent=LABELS[LANG][page]||'';}
let booted=false,headerObs=null,revealObs=null;
function bootOnce(){
  if(booted)return;booted=true;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(langMenuOpen)setLangMenu(false);
      if(drawerOpen)setDrawer(false);
      closeAllPops();
    }
  });
  document.addEventListener('click',e=>{
    /* Close lang menu on outside click */
    if(langMenuOpen&&!e.target.closest('.lang-wrap'))setLangMenu(false);
    const c=e.target.closest('[data-close]');
    if(c){closePop($(c.dataset.close));return;}
    if(!e.target.closest('.dict')&&!e.target.closest('[data-w]'))closeAllPops();});
  window.addEventListener('resize',syncHeaderHeight,{passive:true});
  window.addEventListener('orientationchange',()=>setTimeout(syncHeaderHeight,120));
  window.addEventListener('pagehide',savePrefs);
  let tick=false;
  window.addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{onScroll();tick=false;});},{passive:true});
  document.addEventListener('cr:page',e=>{
    e.preventDefault();
    if(e.detail)e.detail.claimed=true;
    initPage();
  });
  window.CR_PAGE_READY=true;
  if(!document.querySelector('script[data-cr-swap]')){
    const s=document.createElement('script');
    s.src=pre()+'lang-swap.js';s.defer=true;s.setAttribute('data-cr-swap','');
    document.head.appendChild(s);}
}
function initPage(){
  LANG=currentLang();
  document.documentElement.lang=LANG==='zh-tw'?'zh-TW':LANG;
  applyFavicon();
  loadPrefs();makePrefs();applyChrome();
  initIcon();savePrefs();syncHeaderHeight();
  const h=document.querySelector('header');
  if('ResizeObserver' in window&&h){if(headerObs)headerObs.disconnect();headerObs=new ResizeObserver(syncHeaderHeight);headerObs.observe(h);}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(syncHeaderHeight).catch(()=>{});
  const burger=$('burger');if(burger)burger.onclick=()=>setDrawer(!drawerOpen);
  const scrim=$('scrim');if(scrim)scrim.onclick=()=>setDrawer(false);
  const dc=$('dclose');if(dc)dc.onclick=()=>setDrawer(false);
  document.querySelectorAll('.drawer a.dlink').forEach(a=>a.addEventListener('click',()=>{savePrefs();setDrawer(false);}));
  document.querySelectorAll('.topnav a, footer a, .explore a, .hero-cta a, .get a, .plat a').forEach(a=>a.addEventListener('click',savePrefs));
  const eb=$('embers');
  if(eb){eb.innerHTML='';
    for(let i=0;i<14;i++){const s=document.createElement('span');const sz=2+Math.random()*2.5;
      s.style.cssText='left:'+Math.random()*100+'vw;width:'+sz+'px;height:'+sz+'px;animation-duration:'+(9+Math.random()*9)+'s;animation-delay:'+(-Math.random()*18)+'s';
      eb.appendChild(s);}}
  const ls=$('langSeg');if(ls)ls.onclick=e=>{const b=e.target.closest('[data-lang]');
    if(b&&S.lang!==b.dataset.lang){S.lang=b.dataset.lang;specContent();syncLangUI();savePrefsSoon();}};
  const ts=$('themeSeg');if(ts)ts.onclick=e=>{const b=e.target.closest('[data-th]');
    if(b&&S.theme!==b.dataset.th){S.theme=b.dataset.th;syncThemeUI();savePrefsSoon();}};
  const rf=$('rFont');if(rf)rf.oninput=e=>{S.font=+e.target.value;specType();syncThemeUI();savePrefsSoon();};
  const rl=$('rLH');if(rl)rl.oninput=e=>{S.lh=+e.target.value;specType();syncThemeUI();savePrefsSoon();};
  document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
    Object.assign(S,PRESETS[b.dataset.preset]);specType();syncThemeUI();savePrefs();toast(t('comfort')+b.textContent);});
  const srst=$('specReset');if(srst)srst.onclick=()=>{Object.assign(S,JSON.parse(JSON.stringify(DEF)));
    specContent();specType();syncLangUI();syncThemeUI();savePrefs();toast(t('reset'));};
  const dl=$('dLangSeg');if(dl)dl.onclick=e=>{const b=e.target.closest('[data-dlang]');
    if(b&&D.lang!==b.dataset.dlang){D.lang=b.dataset.dlang;samplerContent();}};
  const si=$('specInner');if(si)si.onclick=e=>{const w=e.target.closest('[data-w]');
    if(!w)return;e.stopPropagation();openPop($('specPage'),$('specDict'),w.dataset.w,S.lang,w);};
  const di=$('dInner');if(di)di.onclick=e=>{const w=e.target.closest('[data-w]');
    if(!w)return;e.stopPropagation();openPop($('dPage'),$('dict'),w.dataset.w,D.lang,w);};
  initShots();
  const aw=$('accWrap');if(aw)aw.onclick=e=>{const b=e.target.closest('.acc>button');if(!b)return;
    const open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!open));
    const body=b.nextElementSibling;body.style.maxHeight=open?'0':body.scrollHeight+'px';};
  const tt=$('toTop');if(tt)tt.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
  if(revealObs)revealObs.disconnect();
  if('IntersectionObserver' in window){
    revealObs=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');revealObs.unobserve(x.target);}}),{threshold:.12});
    document.querySelectorAll('[data-reveal]').forEach(el=>revealObs.observe(el));
  }else document.querySelectorAll('[data-reveal]').forEach(el=>el.classList.add('in'));
  onScroll();
}
function init(){bootOnce();initPage();}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
