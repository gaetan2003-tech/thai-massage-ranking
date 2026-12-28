// One renderer for the national list and the statically generated guides.
function shopCoupon(s, lang='ja') {
  const names=['タイマッサージ横浜','出張マッサージ横浜','タイマッサージ横浜駅 Wellness Lounge'];
  if(!s.featured || ![1,2,3].includes(s.rank) || !names.includes(s.name) || s.couponEnabled!==true) return '';
  const yen=s.couponYen, until=s.couponUntil||'';
  if(!Number.isSafeInteger(yen)||yen<1) return '';
  if(until && (!/^\d{4}-\d{2}-\d{2}$/.test(until) || !Number.isFinite(Date.parse(until)) || new Date(until).toISOString().slice(0,10)!==until)) return '';
  const text={
    ja:['当サイト限定','円引き','利用方法','予約時に「タイマッサージランキングを見た」とお伝えください。','利用条件','有効期限'],
    en:['Site exclusive',' off','How to redeem','Mention “Thai Massage Ranking” when booking.','Conditions (Japanese)','Valid through'],
    'zh-Hant':['本站限定',' 折扣','使用方式','預約時請告知店家您看過「タイマッサージランキング」。','使用條件（日文）','有效期限'],
    'zh-Hans':['本站专享',' 优惠','使用方法','预约时请告知商家您看过「タイマッサージランキング」。','使用条件（日文）','有效期至'],
    ko:['사이트 한정',' 할인','사용 방법','예약할 때 「タイマッサージランキング」을 봤다고 말씀해 주세요.','이용 조건 (일본어)','유효 기한'],
    th:['เฉพาะเว็บไซต์นี้',' เยน','วิธีใช้','เมื่อจอง โปรดแจ้งว่าเห็นร้านจากเว็บไซต์「タイマッサージランキング」','เงื่อนไข (ภาษาญี่ปุ่น)','ใช้ได้ถึง']
  }[lang];
  if(!text) return '';
  const eligibility={
    ja:['新規のお客様限定','この店舗を初めてご利用の方が対象です。'],
    en:['First visit only','For first-time customers at this business only. '],
    'zh-Hant':['限首次消費','僅限首次使用本店服務的顧客。'],
    'zh-Hans':['仅限新客','仅限首次使用本店服务的顾客。'],
    ko:['첫 이용 고객 한정','이 업체를 처음 이용하는 고객만 해당됩니다. '],
    th:['ลูกค้าใหม่เท่านั้น','สำหรับผู้ที่ใช้บริการร้านนี้เป็นครั้งแรกเท่านั้น ']
  }[lang];
  const first=s.couponFirstVisit!==false;
  const amount=(lang==='ja'?'':lang==='th'?'ลด ':'¥')+yen.toLocaleString('en-US')+text[1];
  const terms=String(s.couponTerms||'').trim().replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return `<details class="shop-coupon" data-nosnippet ${until?'hidden data-until="'+until+'"':''}>
    <summary><span>${first?eligibility[0]:text[0]}</span><strong>${amount}</strong><small>${text[2]}</small></summary>
    <div>${first?eligibility[1]:''}${text[3]}</div>
    ${terms?'<div><b>'+text[4]+'</b> <span lang="ja">'+terms+'</span></div>':''}
    ${until?'<div>'+text[5]+' '+until+' (JST)</div>':''}
  </details>`;
}
if(typeof module!=='undefined') module.exports=shopCoupon;
else {
  function refreshCoupons(){
    const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
    document.querySelectorAll('.shop-coupon[data-until]').forEach(el=>{el.hidden=el.dataset.until<today});
  }
  window.refreshCoupons=refreshCoupons;
  window.addEventListener('pageshow',refreshCoupons);
  document.addEventListener('visibilitychange',refreshCoupons);
  setInterval(refreshCoupons,30000);
}
