import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import shopLink from '../shop-link.js';

const guides=[
  {city:'yokohama',key:'visit-or-delivery',label:'横浜',short:'出張と来店の総額比較',
   title:'横浜のタイマッサージ｜ホテル出張と馬車道への来店はいくら違う？',
   intro:'横浜で90分のタイ古式を受ける場合、出張先が馬車道か横浜駅かで予算が変わります。タイマッサージ横浜の来店と出張について、割引前の料金と交通費を比べます。',
   rows:[['馬車道へ来店','13,000円〜','自分の移動費は別'],['馬車道に出張','15,000円〜','交通費無料の範囲'],['桜木町・関内に出張','15,000〜17,000円','交通費0〜2,000円'],['みなとみらいに出張','17,000〜18,000円','交通費2,000〜3,000円'],['横浜駅に出張','18,000〜19,000円','交通費3,000〜4,000円']],
   head:['利用場所','90分の試算','内訳の補足'],
   notes:[['横浜駅で迷ったときの計算例','出張の基本料を15,000円と仮定した試算です。横浜駅周辺の交通費を足すと18,000〜19,000円。馬車道の来店基本料13,000円との差は5,000〜6,000円です。ここから自分の往復交通費を引くと、移動を省くためにいくら多く払うかが分かります。延長や別料金は含めていません。'],
   ['ホテルの予約前に確認すること','まず宿泊先に外部セラピストの入室可否を確認します。次に店舗へホテル名と最寄り駅、希望開始時刻を伝え、交通費込みの総額と到着見込みを聞きましょう。エリアの境界ではホテル名で確認する方が確実です。']],
   shops:[['タイマッサージ横浜','来店専用の案内。店舗までの移動時間を見込んで予約します。'],['出張マッサージ横浜','訪問先で受ける場合はこちら。受付終了と施術終了は異なります。']]},
  {city:'sendai',key:'station',label:'仙台',short:'仙台駅から徒歩で行く2店',
   title:'仙台駅周辺のタイ古式マッサージ｜中央と東口・新寺の2店を比較',
   intro:'駅の近くで時間を節約したいか、東口から歩いて一人で過ごせる貸切サロンを選ぶか。仙台駅から歩ける2店を、待ち合わせや列車の予定に合わせて比較します。',
   rows:[['アジエスタ仙台駅前店','約1〜2分','青葉区中央・ビル5階'],['ウオ','東口から約7分','若林区新寺・401号室']],
   head:['店舗','駅からの徒歩','目印'],
   notes:[['18時に駅へ戻る場合','アジエスタで60分受けて徒歩2分で戻る場合、16時58分開始では会計時間が残りません。ウオで70分受けて7分歩く場合も16時43分では余裕がありません。着替えやホームまでの移動を考えて、さらに早い予約枠を選びましょう。'],
   ['同じ6,600円でも特典の条件が違います','予約サイトのアジエスタ初回特典はInstagramのフォローと対象投稿へのいいねが条件です。公式のタイ式ストレッチ＆もみほぐし60分は7,700円。ウオの70分6,600円は新規限定のタイ古式です。適用条件は各予約画面で確認してください。']],
   shops:[['アジエスタ 仙台駅前店(ASIESTA)','公式は徒歩1分・22時まで、予約サイトは徒歩2分・23時までと記載が異なります。夜の利用は開始時刻と終了時刻を店舗にご確認ください。'],['ウオ(Uo.)','貸切で受けたい場合の候補です。予約サイトでは平日の最終受付は20時、土日祝は19時です。施術中は折り返しになる場合があります。']]},
  {city:'sendai',key:'villa-miyaginosaiwaicho',label:'仙台',short:'ヴィラ宮城野幸町店の駐車場と予約',
   title:'ヴィラ宮城野幸町店のタイ古式｜駐車場・45分料金と口コミの見方',
   intro:'車で仙台のヴィラ宮城野幸町店へ行くときは、店名の「幸町」ではなく住所の「宮城野区大梶1-3」を地図に入力すると目的地を絞れます。店舗横の駐車場と、初回に見込む時間をまとめました。',
   head:['確認する項目','目安','補足'],rows:[['駐車場','店舗横9台','無料・空きは要確認'],['初回来店','予約の5分前','着替え等に約15分'],['45分メニュー','最終受付19時15分','長いコースは別途確認']],
   notes:[['45分コースでも約65分を確保','たとえば15時予約なら14時55分に到着し、施術45分と着替え等15分で16時ごろに出る計算です。駐車や道路の混雑は別に考えましょう。予約サイトでは県道8号沿い、JR仙山線の踏切脇が目印です。'],
   ['口コミを読むときは施術名に注目','この店舗では全身もみほぐし、タイ古式、バリ式リンパなど複数のメニューを扱います。口コミページで「タイ古式」「ストレッチ」を探し、同じ施術時間の投稿から読むと、強さの相談や時間配分を比較しやすくなります。']],
   shops:[['アジアンリラクゼーション ヴィラ 宮城野幸町店','公式の45分料金は全身もみほぐしとタイ古式で異なります。予約サイトには12月30日〜1月3日が年末年始休業と記載されています。']]}
];

export function localGuides(root,shops,esc,site){
  const path=g=>'/'+g.city+'/'+g.key+'/';
  const link=g=>'<a href="'+path(g)+'">'+g.short+'</a>';
  for(const g of guides){
    const cards=g.shops.map(([name,note])=>{
      const s=shops.find(x=>x.name===name);
      if(!s)throw Error('掲載店の照合が必要です '+name);
      const hp=s.hpUrl?.match(/^https:\/\/beauty\.hotpepper\.jp\/kr\/slnH\d+\//)?.[0];
      return `<section><h2>${esc(name)}</h2><p>${note}</p><dl>${[['料金',s.price],['営業時間',s.hours],['所在地・対応地域',s.address]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v||'要確認')+'</dd>').join('')}</dl>${shopLink(s)}
      ${hp?'<p><a href="'+hp+'review/">ホットペッパービューティーの口コミを読む</a></p>':''}</section>`;
    }).join('');
    const dir=join(root,g.city,g.key);
    mkdirSync(dir,{recursive:true});
    writeFileSync(join(dir,'index.html'),`<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${g.title}</title><meta name="description" content="${g.intro}"><link rel="canonical" href="${site+path(g)}">
<link rel="stylesheet" href="/phone.css"><style>
body{margin:0;background:#f6f8f4;color:#183a31;font:16px/1.85 system-ui,sans-serif;overflow-wrap:anywhere}
header{background:#073f32}nav,main{max-width:780px;margin:auto;padding:18px}nav a{color:white}a{color:#075740;text-underline-offset:4px}
h1,h2{font-family:serif;line-height:1.5}h1{font-size:clamp(1.55rem,4vw,2.3rem)}h2{font-size:1.3rem;margin:0}
section,aside,table{background:white;border:1px solid #d6e2d9;border-radius:14px;margin:18px 0}section,aside{padding:20px}
table{border-spacing:0;width:100%;table-layout:fixed;font-size:clamp(.84rem,2vw,1rem)}th,td{text-align:left;padding:10px 7px}th{color:#805712}td{border-top:1px solid #d6e2d9}
dt{font-weight:700}dd{margin:0 0 10px}.shop-destination,aside a{display:inline-block;padding:10px 8px}small{color:#53675b}
</style></head><body><header><nav><a href="/">全国ランキング</a>　/　<a href="/${g.city}/">${g.label}の店舗一覧</a></nav></header>
<main><h1>${g.title}</h1><p>${g.intro}</p><table aria-label="${g.short}"><thead><tr>${g.head.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${g.rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</tbody></table>
<small>比較・試算は2026年12月30日時点。最新の料金、受付時間、休業日は店舗へご確認ください。</small>
${g.notes.map(([h,t])=>'<section><h2>'+h+'</h2><p>'+t+'</p></section>').join('')}${cards}
<aside><h2>あわせて確認</h2>${guides.filter(x=>x.city===g.city&&x!==g).map(link).join('')}<a href="/guide/price-check/">料金表の読み方</a><a href="/${g.city}/">${g.label}のランキングに戻る</a></aside></main></body></html>`);
  }
  for(const city of ['sendai','yokohama','hiroshima']){
    const f=join(root,city,'index.html'),html=readFileSync(f,'utf8'),marker='<main class="wrap">';
    if(!html.includes(marker))throw Error(city);
    const panel=city==='hiroshima'?`<aside class="toc"><h2>紙屋町・本通で60分と90分を比べるとき</h2>
    <p>紙屋町シャレオの<a href="https://chai.jp/course-price/hiroshima/">Chai公式料金表</a>ではタイ式ボディ60分が6,600円、90分が9,900円。30分延ばす場合の差額は3,300円です。20時閉店のため、90分なら18時30分開始でも施術だけで閉店時刻になります。</p>
    <p>本通のラストリゾートの掲載料金は初回限定、段原のヴィラは複数施術の組み合わせです。通常料金だけで比べるときは対象から外しましょう。宮内串戸のNeruは広島市外の廿日市市にあります。</p></aside>`:
      '<aside class="toc"><strong>目的から探す</strong>'+guides.filter(g=>g.city===city).map(g=>'<p>'+link(g)+'</p>').join('')+'</aside>';
    writeFileSync(f,html.replace(marker,marker+panel));
  }
  return guides.map(g=>'<url><loc>'+site+path(g)+'</loc></url>').join('\n');
}
