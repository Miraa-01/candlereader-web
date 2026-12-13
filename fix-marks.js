// fix-marks.js  →  node fix-marks.js
const fs=require('fs'),path=require('path');
const files=['index.html','features.html','typography.html','extras.html','platforms.html','faq.html',
'ja/index.html','ja/features.html','ja/typography.html','ja/extras.html','ja/platforms.html','ja/faq.html'];

const SVG22=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M12 2.7C13.8 4.7 14.5 5.6 14.5 6.9A2.5 2.5 0 1 1 9.5 6.9C9.5 5.6 10.2 4.7 12 2.7Z" fill="currentColor"/><path d="M8.9 11.6h6.2v8.8H8.9z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M5.8 20.4h12.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const SVG20=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M12 2.7C13.8 4.7 14.5 5.6 14.5 6.9A2.5 2.5 0 1 1 9.5 6.9C9.5 5.6 10.2 4.7 12 2.7Z" fill="currentColor"/><path d="M8.9 11.6h6.2v8.8H8.9z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M5.8 20.4h12.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;

const ERR=`var n=(+this.dataset.t||0)+1;this.dataset.t=n;if(n===1)this.src='image_icon.png';else if(n===2)this.src='../image_icon.png';else{this.hidden=true;this.nextElementSibling.hidden=false;}`;
const OLD_ERR=`this.hidden=true;this.nextElementSibling.hidden=false`;

const HEAD_NEW=`<img class="brand-mark mark-raw" src="/image_icon.png" alt="CandleReader" width="22" height="22" decoding="async" onerror="${ERR}">`;
const FOOT_NEW=`<img class="fbrand-mark mark-raw" src="/image_icon.png" alt="CandleReader" width="20" height="20" decoding="async" onerror="${ERR}">`;
const WRAP=s=>`<span class="brand-fallback" style="display:inline-grid;place-items:center" hidden>${s}</span>`;

const olds=(cls,w)=>[
`<img class="${cls} mark-raw" src="image_icon.png" alt="CandleReader" width="${w}" height="${w}" decoding="async" onerror="${OLD_ERR}">`,
`<img class="${cls} mark-raw" src="../image_icon.png" alt="CandleReader" width="${w}" height="${w}" decoding="async" onerror="${OLD_ERR}">`,
`<img class="${cls} mark-raw" src="/image_icon.png" alt="CandleReader" width="${w}" height="${w}" decoding="async" onerror="${OLD_ERR}">`];

let changed=0;
for(const f of files){
  const p=path.join(__dirname,f);
  if(!fs.existsSync(p)){console.log('missing',f);continue;}
  let s=fs.readFileSync(p,'utf8');const before=s;
  if(!s.includes('class="brand-mark'))s=s.split(SVG22).join(HEAD_NEW+WRAP(SVG22));
  if(!s.includes('class="fbrand-mark'))s=s.split(SVG20).join(FOOT_NEW+WRAP(SVG20));
  olds('brand-mark',22).forEach(o=>{s=s.split(o).join(HEAD_NEW);});
  olds('fbrand-mark',20).forEach(o=>{s=s.split(o).join(FOOT_NEW);});
  if(s!==before){fs.writeFileSync(p,s);changed++;console.log('fixed  ',f);}
  else console.log('skip   ',f);
}
console.log(changed+' file(s) updated');
