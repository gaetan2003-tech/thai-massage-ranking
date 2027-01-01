import {readFileSync} from 'node:fs';
import {join} from 'node:path';

export function bangkok(root,guide,esc,site) {
  const {shops}=JSON.parse(readFileSync(join(root,'data/bangkok.json'),'utf8'));
  const slug='thailand/bangkok';
  const durations=['min60','min90','min120'];
  const price=(s,k)=>s[k]?esc(s[k]):'—';
  const external=(url,label)=>{
    if(new URL(url).protocol!=='https:')throw Error('HTTPS required: '+label);
    return '<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+label+'</a>';
  };
  if(!shops.length || new Set(shops.map(s=>s.phone.replace(/\s/g,''))).size!==shops.length)throw Error('Check Bangkok list');
  const rows=shops.map((s,i)=>`<tr><th scope="row"><a href="#bkk-${i}">${esc(s.name)}</a><small>${esc(s.area)}</small></th>${durations.map(k=>'<td>'+price(s,k)+'</td>').join('')}</tr>`).join('');
  const cards=shops.map((s,i)=>{
    const tel=s.phone.replace(/[ -]/g,'');
    if(!/^\+66[1-9]\d{7,8}$/.test(tel)||!durations.some(k=>s[k])||!s.checked)throw Error('Check Bangkok data: '+s.name);
    const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.name+' '+s.address+' Thailand');
    return `<article id="bkk-${i}">
      <small>${esc(s.area)} ｜ ${esc(s.hours)}（現地時間）</small>
      <h2>${esc(s.name)}</h2>
      <strong>${esc(s.station)}</strong>
      <p>${esc(s.note)}</p>
      <p>${durations.filter(k=>s[k]).map(k=>k.slice(3)+'分 '+price(s,k)+'バーツ').join(' ／ ')}</p>
      <address lang="en">${esc(s.address)}</address>
      <div class="bkk-actions">${external(s.officialUrl,'公式サイトはこちら')}
      <a href="tel:${tel}">電話する ${esc(s.phone)}</a>
      ${external(map,'地図で探す')}
      ${s.priceUrl?external(s.priceUrl,'公式料金表'):''}
      ${s.lineUrl?external(s.lineUrl,'LINEで予約'):''}
      ${s.instagramUrl?external(s.instagramUrl,'Instagram'):''}</div>
      <small>公式情報の確認日　${esc(s.checked)}</small>
    </article>`;
  }).join('');
  const title='バンコクのタイ古式マッサージ'+shops.length+'店｜駅別の行き方と60分・120分の料金';
  const intro='タイ旅行中に立ち寄れるバンコクの店舗を、BTS・MRTの最寄駅、タイバーツでの施術料金、現地の営業時間で比較できます。';
  const style=`<style>
  .bkk{max-width:860px;margin:24px auto 46px;line-height:1.85;color:#143c33}
  .bkk article,.bkk section{background:white;border:1px solid #d4e3db;border-radius:16px;padding:clamp(14px,3vw,28px);margin:18px 0;scroll-margin-top:20px}
  .bkk h2{margin:6px 0 12px;font-size:1.25rem;line-height:1.5}.bkk p{margin:12px 0}
  .bkk table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:clamp(.82rem,2vw,1rem)}
  .bkk th,.bkk td{padding:10px 2px;text-align:center;border-bottom:1px solid #d4e3db}
  .bkk th:first-child{text-align:left;width:43%}.bkk small{display:block;color:#466259}
  .bkk a{color:#075740;text-decoration:underline;text-underline-offset:3px}.bkk address{font-style:normal}
  .bkk-actions{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}
  .bkk-actions a{display:flex;align-items:center;justify-content:center;padding:9px 14px;min-height:44px;border-radius:10px;background:#e9f4eb;text-decoration:none;font-weight:bold}
  .bkk-actions a:first-child{background:#075740;color:white}
  @media(max-width:520px){.bkk-actions a{width:100%}}
  </style>`;
  guide(slug,'ja',title,intro,`<div class="bkk"><section><h2>タイ古式の料金比較（タイバーツ）</h2>
  <table aria-label="タイ古式の料金（タイバーツ）"><thead><tr><th scope="col">店舗・エリア</th><th scope="col">60分</th><th scope="col">90分</th><th scope="col">120分</th></tr></thead><tbody>${rows}</tbody></table>
  <small>店名を押すと詳細へ移動します。表はランキング順ではありません。「—」は料金未確認、「〜」は最低料金です。</small>
  <p>シーロムで短いコースを探すなら、ソイ2/1のLek Massageには60分の案内があります。駅近くの商業施設を目印にするなら、Silom Edgeの3階にあるLet’s Relaxの120分コースも比較できます。</p>
  <p>表は通常のタイ古式が対象です。オイルやハーブ、施術者2人のコースは含みません。税・サービス料の扱いや当日の空きは店舗に確認してください。</p></section>
  ${cards}
  <section><h2>予約時に支店と終了時刻を確認する</h2>
  <p>予約画面の支店名と住所を照合し、施術時間に加えて着替えと会計の時間を確保しましょう。閉店時間と最終受付は異なる場合があります。</p>
  <p lang="en">Can I book a 60-minute traditional Thai massage for two people at 6 pm today? What is the total price for both of us?</p>
  <p>「今日の午後6時から、2人で60分のタイ古式を予約できますか。2人分の合計はいくらですか」という確認例です。</p>
  <a href="/guide/pair-booking/">2人で予約するときの確認事項</a> ・ <a href="/">日本国内のランキングへ</a></section></div>`,style);
  return '<url><loc>'+site+'/'+slug+'/</loc></url>';
}
