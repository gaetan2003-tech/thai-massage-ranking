function shopPhone(shop,lang='ja'){
 const value=String(shop.phone??'').normalize('NFKC').trim();
 if(!/^0[0-9]+(?:-[0-9]+){0,2}$/.test(value))return '';
 const n=value.replaceAll('-','');
 if(!/^(?:0[5789]0[0-9]{8}|(?!0[5789]0)0[1-9][0-9]{8})$/.test(n))return '';
 const label={ja:'電話する',en:'Call','zh-Hant':'撥打電話','zh-Hans':'拨打电话',ko:'전화하기',th:'โทรเลย'}[lang]||'電話する';
 const name=String(shop.name||'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 return ' <a class="shop-call" href="tel:+81'+n.slice(1)+'" aria-label="'+label+' '+name+' '+value+'"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.12.37 2.33.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.26.2 2.47.57 3.6a1 1 0 0 1-.25 1z"/></svg>'+label+' <bdi>'+value+'</bdi></a>';
}
// Keep editorial/booking links distinct from verified salon websites.
function shopLink(shop,lang='ja'){
 const labels={
  ja:['公式サイトはこちら','ホットペッパーで店舗情報を見る','店舗紹介ページを見る','Googleマップで探す','予約ページを見る'],
  en:['Official website','View on Hot Pepper Beauty','View shop details','Find on Google Maps','Booking page'],
  'zh-Hant':['官方網站','在 Hot Pepper Beauty 查看','查看店家介紹','在 Google 地圖搜尋','預約頁面'],
  'zh-Hans':['官方网站','在 Hot Pepper Beauty 查看','查看商家介绍','在 Google 地图搜索','预约页面'],
  ko:['공식 홈페이지','Hot Pepper Beauty에서 보기','매장 정보','Google 지도에서 찾기','예약 페이지'],
  th:['เว็บไซต์ทางการ','ดูใน Hot Pepper Beauty','ข้อมูลร้าน','ค้นหาใน Google Maps','หน้าจองบริการ']
 }[lang];
 const platforms=['beauty.hotpepper.jp','massage-jp.com','hogushineko.com','localjapan.net','reserveinjp.com','google.com','goo.gl','instagram.com','facebook.com','lin.ee','line.me','x.com','tiktok.com','youtube.com'];
 function valid(v){
   if(!v)return null;
   try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u:null}catch{return null}
 }
 const official=valid(shop.officialUrl);
 const info=valid(shop.hpUrl?.replace('/review/','/'))||valid(shop.url);
 const allowed=official&&((official.hostname==="sites.google.com"&&official.pathname.startsWith("/view/"))||!platforms.some(h=>official.hostname===h||official.hostname.endsWith('.'+h)));
 const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(shop.name+' '+(shop.address||shop.area));
 const url=allowed?official:info;
 const type=allowed?0:!info?3:info.hostname==='beauty.hotpepper.jp'?1:info.hostname.endsWith('reserveinjp.com')?4:2;
 const href=(url?.href||map).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 return `<a class="official shop-destination" data-kind="${type}" href="${href}" rel="noopener noreferrer" target="_blank">${labels[type]}</a>`+shopPhone(shop,lang);
}
shopLink.phone=shopPhone;
if(typeof module!=='undefined')module.exports=shopLink;
