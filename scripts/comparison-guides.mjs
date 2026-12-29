import shopLink from '../shop-link.js';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';

export function comparisonGuides(root,shops,esc,SITE){
  const pages=[
    {slug:'yokohama/kannai-bashamichi',label:'関内・馬車道の3店',title:'関内・馬車道のタイ古式マッサージ3店｜料金と夜の予約',
    intro:'関内で仕事帰りに寄るなら、閉店だけでなく希望コースの終了時刻も確認しましょう。羽衣町・元浜町・永楽町の来店型3店を比べます。出張専門店は含めていません。',
    entries:[
      ['タイ古式マッサージ ファーサイ 関内','羽衣町で予算8,000円なら','タイ古式90分は7,500円、ふくらはぎ・ヘッドを含む90分は8,500円の別メニューです。予約画面で施術名まで照合してください。'],
      ['タイマッサージ横浜','馬車道駅から歩くなら','馬車道駅から徒歩約2分。案内先が305号室と407号室に分かれるので、予約の返信で部屋番号も確認しましょう。横浜駅西口の店舗とは別の場所です。'],
      ['横浜マッサージ Bloomii 横浜関内店','個室で時間を確保するなら','関内駅から徒歩約10分、伊勢佐木長者町駅から約4分。予約サイトにはタイ古式だけの90分と、ヘッド30分を含む90分の両方があります。掲載条件を確認しましょう。']],
    text:[['23時から90分受けると何時に終わる？','施術だけで翌0時30分です。掲載営業時間内に収まる候補はファーサイとタイマッサージ横浜。着替えや会計の時間も足して、帰りの交通手段を先に決めておくと安心です。'],
    ['午前中に施術を終えたいとき','10時開始で90分なら終了予定は11時30分。元浜町と永楽町が候補です。正午に予定があれば、受付や移動を含めて間に合うか予約時に確認してください。']]},
    {slug:'yokohama/station',label:'横浜駅西口の2店',title:'横浜駅のタイ古式マッサージ｜南幸・浅間町の2店を比較',
    intro:'横浜駅から徒歩で向かうなら、南幸の店舗は駅から約5分、浅間町の店舗は西口から約10分が目安です。出発口と予約時刻に合わせて選べるよう、横浜駅周辺の来店型2店をまとめました。',
    entries:[
      ['ASIESTA 横浜店','南幸で駅からの移動を短く','城勘ビル9階。公式メニューの「タイ式整体ほぐし」と「タイ古式ストレッチ＆もみほぐし」は別のコースです。このページではタイ古式の掲載料金を紹介しています。'],
      ['タイマッサージ横浜駅 Wellness Lounge','浅間町で朝から個室へ','川沿いのイーストサイド803号室。90分以上のコースには足湯が含まれます。午前の予約は前日までに空き状況を確認しておきましょう。']],
    text:[['横浜駅に18時に戻るには','90分コースと帰りの徒歩だけを逆算すると、南幸なら16時25分、浅間町なら16時20分が開始の限界です。会計や着替えに加えてホームまでの時間も必要なので、16時以前の枠から探すと余裕が生まれます。'],
    ['西口で店を取り違えないために','予約通知の住所が南幸か浅間町かをまず確認し、建物名まで地図に入力します。「タイマッサージ横浜」の馬車道店は中区元浜町にあるため、横浜駅の徒歩圏としてここには含めていません。']]},
    {slug:'guide/price-check',label:'料金表の読み方',title:'タイ古式マッサージの料金表の読み方｜予約前の確認例',
    intro:'「同じ90分なのに料金が違う」「初回価格が使えるか分からない」。候補が決まったら、予約画面を開いてコース名、時間の内訳、支払総額の順に確認してみてください。',
    entries:[],text:[
      ['01　同じ分数でも施術内容を見比べる','<a href="https://lp.faahsai.jp/">関内のファーサイ</a>では、タイ古式90分が7,500円、ふくらはぎ・ヘッドを含む90分が8,500円。差額は1,000円ですが、施術時間が延びるわけではありません。どこに時間を使いたいかで選べます。'],
      ['02　総時間と施術の内訳を分ける','<a href="https://beauty.hotpepper.jp/kr/slnH000733250/">Bloomiiの予約ページ</a>にはヘッド30分＋タイ古式ストレッチ60分という90分枠があります。タイ古式だけを90分受けたい場合は、合計時間だけで選ぶと希望とずれます。<a href="https://wellnesslounge-yokohama.com/">横浜駅のWellness Lounge</a>では90分以上に足湯が含まれます。'],
      ['03　割引の条件をチェックする','初回限定の基準が店舗単位か系列全体かを確認します。最低利用時間、対象曜日、他の割引との併用条件も確認し、予約画面の合計に割引が反映済みなら、さらに引いて計算しないようにしましょう。'],
      ['04　追加費用まで合計する','仮にコースが7,500円、指名料が500円、別途深夜料金が1,000円なら支払いは9,000円です。これは計算例です。出張の場合は交通費や訪問先のエリア料金も確認してください。'],
      ['そのまま使える予約時の質問','「初めての利用です。タイ古式を90分希望しています。足湯や着替えは90分に含まれますか？ 希望の時間帯で追加料金を含めると税込でいくらになりますか？」'],
      ['時間で迷ったら','<a href="/guide/60-or-90/">60分と90分の選び方を読む</a>']]}
  ];
  const link=p=>'<a href="/'+p.slug+'/">'+p.label+'</a>';
  for(const p of pages){
    const cards=p.entries.map(([name,heading,note])=>{
      const s=shops.find(x=>x.name===name);
      if(!s)throw Error('掲載店の変更を確認してください '+name);
      const url=s.officialUrl||s.hpUrl;
      return '<section><small>'+heading+'</small><h2>'+esc(name)+'</h2><p>'+note+'</p><dl>'+
        [['料金',s.price],['営業',s.hours],['住所',s.address]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v||'要確認')+'</dd>').join('')+
        '</dl>'+(/^https?:\/\//.test(url)?'<a href="'+esc(url)+'">'+(s.officialUrl?'公式サイト':'予約ページ')+'で確認する ↗</a>':'')+shopLink.phone(s)+'</section>';
    }).join('');
    const dir=join(root,p.slug);
    mkdirSync(dir,{recursive:true});
    writeFileSync(join(dir,'index.html'),`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title><link rel="canonical" href="${SITE}/${p.slug}/"><meta name="description" content="${p.intro}">
<style>
body{margin:0;background:#f7f8f3;color:#203d33;font:16px/1.85 system-ui,sans-serif;overflow-wrap:anywhere}
main,nav{max-width:760px;margin:auto;padding:22px}header{background:#073f32;color:white}header a{color:white}a{color:#065942;text-underline-offset:4px}h1,h2{font-family:serif;line-height:1.45}h1{font-size:clamp(1.6rem,4vw,2.3rem)}h2{font-size:1.3rem;margin:.35em 0}small{font-weight:bold;color:#795607}
section,aside{background:white;margin:18px 0;border:1px solid #d4e3d8;padding:clamp(16px,4vw,28px);border-radius:14px}dl{display:grid;grid-template-columns:3em 1fr;background:#eff5ef;padding:14px;gap:8px}dt{font-weight:bold}dd{margin:0}aside a{display:block;padding:8px 0}
</style><link rel="stylesheet" href="/phone.css"></head><body><header><nav><a href="/">全国ランキング</a>　/　${p.entries.length?'<a href="/yokohama/">横浜の店舗</a>':'<a href="/guide/">選び方ガイド</a>'}</nav></header>
<main><small>タイ古式マッサージ　／　${p.label}</small><h1>${p.title}</h1><p>${p.intro}</p>
<p>料金例・案内は2026年12月29日確認。最新の料金や最終受付は各店にご確認ください。</p>
${cards}${p.text.map(([h,t])=>'<section><h2>'+h+'</h2><p>'+t+'</p></section>').join('')}
<aside><h2>関連するページ</h2>${pages.filter(x=>x!==p).map(link).join('')}<a href="/yokohama/">横浜全体のランキング</a></aside></main></body></html>`);
  }
  for(const [slug,title,links] of [['yokohama','駅や予算から選ぶ',pages],['guide','予約の前に',pages.slice(2)],['saitama','大宮・浦和で夜の予約を取るとき',pages.slice(2)]]){
    const path=join(root,slug,'index.html'),html=readFileSync(path,'utf8');
    const note=slug==='saitama'?'<p>大宮のヴィラで20時15分の最終受付は45分コースのみ。60分希望なら開始できる時間を確認してください。浦和のラダシアで90分を希望する場合、22時閉店から逆算すると施術だけでも20時30分までの開始が必要です。</p>':'';
    const pos=html.indexOf('<main class="wrap">');
    if(pos<0)throw Error(slug);
    writeFileSync(path,html.replace('<main class="wrap">','<main class="wrap"><aside style="padding:12px 0"><strong>'+title+'</strong>'+note+links.map(x=>'<div style="padding:7px 0">'+link(x)+'</div>').join('')+'</aside>'));
  }
  return pages.map(p=>'<url><loc>'+SITE+'/'+p.slug+'/</loc></url>').join('\n');
}
