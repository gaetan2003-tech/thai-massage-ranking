import shopLink from '../shop-link.js';
import shopSocial from '../social.js';
import shopCoupon from '../coupons.js';
import {copy} from './translations.mjs';
import photos from '../shop-photos.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const langs={ja:'日本語',en:'English','zh-Hant':'繁體中文','zh-Hans':'简体中文',ko:'한국어',th:'ไทย'};
const path=(l,y)=> (l==='ja'?'/':'/'+l.toLowerCase()+'/')+(y?'yokohama/':'');
export function tags(site,y=false){
 return '<link rel="stylesheet" href="/languages.css">\n'+[...Object.keys(langs),'x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${site}${path(l==='x-default'?'ja':l,y)}">`).join('\n');
}
export function nav(lang,y=false){
 return '<nav class="languages" aria-label="Language">'+Object.entries(langs).map(([l,name])=>`<a lang="${l}" href="${path(l,y)}"${l===lang?' aria-current="page"':''}>${name}</a>`).join('')+'</nav>';
}
const notes=['タイマッサージ横浜','出張マッサージ横浜','タイマッサージ横浜駅 Wellness Lounge','ASIESTA 横浜店','タイ古式マッサージ ファーサイ 関内','横浜マッサージ Bloomii 横浜関内店'];
export function generate({root,SITE,esc,enTop,yokohama,locations}){
 let urls=[];
 for(const [l,c] of Object.entries(copy)){
 const w=c[12].split('|'), cities=c[14].split('|');
 const captions=Object.fromEntries(['bashamichi','bashamichi-detail','outcall','outcall-service','wellness','wellness-detail'].map((id,i)=>[id,c[13].split('|')[i]]));
 const fmt=str=>(str||'').replace(/出張 |タイ古式/g,'').replace(/（60分は要確認）/g,' (60分 '+w[6]+')').replace(/（受付 /g,' ('+w[5]+' ').replaceAll('）',')').replaceAll('分',w[2]).replace(/([\d,]+)円(〜?)/g,(_,n,a)=>a&&l==='th'?w[3]+'¥'+n:'¥'+n+(a?w[3]:'')).replaceAll('翌',w[4]).replaceAll('〜',' – ').replaceAll('／',' / ');
 for(const y of [false,true]){
 const list=y?yokohama:enTop, url=SITE+path(l,y),title=c[+y],desc=c[2+Number(y)];
 const cards=list.map((s,i)=>{
 const k=notes.indexOf(s.name),city=['神奈川・横浜','東京','鹿児島','大阪'].findIndex(prefix=>s.area?.startsWith(prefix));
 const scores=[['Hot Pepper Beauty',s.hpRating,s.hpReviews],['Google',s.googleRating,s.googleReviews]].filter(a=>a[1]!=null).map(([name,r,n])=>name+' ★ '+esc(r)+(n!=null?' ('+esc(n)+w[9]+')':'')).join(' · ');
 const detail=(label,val)=>val?'<div><b>'+label+'</b> '+esc(val)+'</div>':'';
 const btn=(href,label)=>/^https?:\/\//i.test(href||'')?`<a href="${esc(href)}">${label} ↗</a>`:'';
 return `<article class="shop" id="shop-${i+1}">
 <small>#${i+1}　${esc(cities[city]||s.area||'')} ${s.featured?' · '+w[11]:''}</small>
 <h2>${esc(locations[s.name]?.[0]||s.name)}</h2>
 ${photos(s,false,{captions,open:w[12]})}
 ${locations[s.name]?'<strong lang="ja">'+esc(s.name)+'</strong>':''}
 ${k>=0?'<p>'+c[6+k]+'</p>':''}
 ${k!==1&&s.address?'<p lang="ja">'+esc(s.address)+'</p>':''}
 ${detail(w[0],k>=0?fmt(s.hours):s.hours?.match(/^\d+:\d+〜\d+:\d+$/)?fmt(s.hours):null)}
 ${detail(w[1],k>=0?fmt(s.price):/^全身タイ古式\d+分 [\d,]+円（/.test(s.price)?fmt(s.price.split('（')[0].slice(2)):s.price)}
 <p class="scores">${scores}</p>
 ${shopCoupon(s,l)}
${shopSocial(s)}
 ${shopLink(s,l)} ${k===1?'':btn(s.mapUrl,w[8])}</article>`;
 }).join('\n');
 const schema={'@context':'https://schema.org','@type':'ItemList',name:title,itemListElement:list.map((s,i)=>({'@type':'ListItem',position:i+1,name:s.name,url:url+'#shop-'+(i+1)}))};
 const dir=join(root,path(l,y));mkdirSync(dir,{recursive:true});
 writeFileSync(join(dir,'index.html'),`<!doctype html>
<html lang="${l}"><head>
<link rel="stylesheet" href="/phone.css"><link rel="stylesheet" href="/social.css"><script defer src="/social.js"></script>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<link rel="canonical" href="${url}">${tags(SITE,y)}
<link rel="stylesheet" href="/coupons.css"><script defer src="/coupons.js"></script>
<link rel="stylesheet" href="/shop-photos.css"><script defer src="/shop-photos.js"></script>
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script></head>
<body class="international" data-close="${w[13]}">${nav(l,y)}
<header><div><small>THAI MASSAGE RANKING　/　JAPAN</small><h1>${title}</h1><p>${desc}</p>
<a href="${path(l,!y)}">${w[y?14:15]} →</a></div></header>
<main><p>${c[4]}</p>${cards}<h2>${w[10]}</h2><p>${c[5]}</p>
<a href="${path(l,!y)}">${w[y?14:15]} →</a></main></body></html>`);
 urls.push('<url><loc>'+url+'</loc></url>');
 }
 }
 return urls.join('\n');
}
