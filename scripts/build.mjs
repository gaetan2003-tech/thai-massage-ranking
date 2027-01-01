import {bangkok} from './bangkok.mjs';
import {localGuides} from './local-guides.mjs';
import {comparisonGuides} from './comparison-guides.mjs';
import shopLink from '../shop-link.js';
import shopSocial from '../social.js';
import {shopAnchor,buildBanners} from './banners.mjs';
import shopCoupon from '../coupons.js';
import {buildAreas} from './areas.mjs';
import {tags,nav,generate} from './languages.mjs';
import shopPhotos from '../shop-photos.js';
// SEO用静的ページ生成スクリプト
// data/shops.json から横浜ページ・sitemap.xml・robots.txt を生成する。
// Cloudflare のビルドコマンドに `node scripts/build.mjs` を設定すると、
// 管理画面で保存するたびに自動で再生成される。
import { readFileSync, writeFileSync, mkdirSync} from "node:fs";
import { dirname, join} from "node:path";
import { fileURLToPath} from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://thai-massage-ranking.com";
const data = JSON.parse(readFileSync(join(root, "data/shops.json"), "utf8"));
const shops = data.shops;
// data/shops.json の並び順は管理画面の保存で変わることがあるため、
// 横浜ページは必ず rank（順位）順に並べ替える。
const yokohama = shops
.filter((s) => /^(神奈川県)?横浜市/.test(s.address || ""))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const tokyo = shops
.filter((s) => (s.area ?? "").startsWith("東京") && !/^(東京都)?町田市/.test(s.address || ""))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const osaka = shops
.filter((s) => (s.area ?? "").startsWith("大阪"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const nagoya = shops
.filter((s) => (s.area ?? "").includes("名古屋"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const fukuoka = shops
.filter((s) => (s.area ?? "").startsWith("福岡"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const kyoto = shops
.filter((s) => (s.area ?? "").startsWith("京都"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const sapporo = shops
.filter((s) => (s.area ?? "").includes("札幌"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const kobe = shops
.filter((s) => (s.area ?? "").includes("神戸"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const sendai = shops
.filter((s) => (s.area ?? "").includes("仙台"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const hiroshima = shops
.filter((s) => (s.area ?? "").startsWith("広島"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const saitama = shops
.filter((s) => (s.area ?? "").includes("さいたま"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const shizuoka = shops
.filter((s) => (s.area ?? "").startsWith("静岡"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const okayama = shops
.filter((s) => (s.area ?? "").startsWith("岡山"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const kumamoto = shops
.filter((s) => (s.area ?? "").startsWith("熊本"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const niigata = shops
.filter((s) => (s.area ?? "").startsWith("新潟"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const kagoshima = shops
.filter((s) => (s.area ?? "").startsWith("鹿児島"))
.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
const cities = {
  sapporo:['札幌',sapporo], sendai:['仙台',sendai],
  yokohama:['横浜',yokohama], tokyo:['東京',tokyo], saitama:['さいたま',saitama],
  nagoya:['名古屋',nagoya], shizuoka:['静岡',shizuoka], niigata:['新潟',niigata],
  osaka:['大阪',osaka], kyoto:['京都',kyoto], kobe:['神戸',kobe],
  hiroshima:['広島',hiroshima], okayama:['岡山',okayama],
  fukuoka:['福岡',fukuoka], kumamoto:['熊本',kumamoto], kagoshima:['鹿児島',kagoshima]
};
const today = new Date().toISOString().slice(0, 10);
const [y, m] = today.split("-");

const esc = (s) =>
String(s?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

function stars(rating) {
if (rating == null) return "";
const full = Math.round(rating);
return "★".repeat(full) + "☆".repeat(5 - full);
}

// ---- いいねボタン＋PC左右余白装飾（2026-12-21、トップページと統一） ----
// 左右余白装飾はPC（1200px以上）のみ。トップの .wrap は1080px、
// エリアページは880px（about/enは860px）のため、帯が余白をちょうど
// 埋めるよう幅は880px基準に合わせている（about/enでは左右10pxずつ
// 余るが、見た目上の差はほぼない）。
const sideDecorCss = `
/* Side decoration (PC only) : 2026-12-21, same as top page */
@media (min-width: 1200px) {
  body::before, body::after {
    content: ""; position: fixed; top: 0; bottom: 0; z-index: 0;
    width: calc((100vw - 880px) / 2); pointer-events: none;
    background:
      radial-gradient(ellipse 120% 42% at 50% 0%, rgba(238, 196, 79, .20), transparent 70%),
      repeating-linear-gradient(45deg, rgba(238, 196, 79, .14) 0 1px, transparent 1px 20px),
      repeating-linear-gradient(-45deg, rgba(238, 196, 79, .14) 0 1px, transparent 1px 20px),
      linear-gradient(180deg, #0d5c48, #093f31 55%, #072e24);
  }
  body::before { left: 0; box-shadow: inset -2px 0 0 rgba(217, 165, 33, .55), inset -18px 0 28px -18px rgba(0, 0, 0, .45); }
  body::after { right: 0; box-shadow: inset 2px 0 0 rgba(217, 165, 33, .55), inset 18px 0 28px -18px rgba(0, 0, 0, .45); }
  body > header, body > section, body > main, body > footer { position: relative; z-index: 1; }
}
@media (min-width: 1200px) and (prefers-color-scheme: dark) {
  body::before, body::after {
    background:
      radial-gradient(ellipse 120% 42% at 50% 0%, rgba(238, 196, 79, .10), transparent 70%),
      repeating-linear-gradient(45deg, rgba(238, 196, 79, .08) 0 1px, transparent 1px 20px),
      repeating-linear-gradient(-45deg, rgba(238, 196, 79, .08) 0 1px, transparent 1px 20px),
      linear-gradient(180deg, #0a2e24, #071a14 55%, #050f0c);
  }
}
`;

// いいねボタン（トップページと同じ見た目。--surface / --star-off が
// 無いページ向けにフォールバック値を付けている）
const likeBtnCss = `
.like-btn {
  margin-left: auto; display: inline-flex; align-items: center; gap: 5px;
  min-height: 2.25rem; padding: 3px 14px; border-radius: 999px;
  border: 1.5px solid var(--line, #d8e2da); background: var(--surface, #fff);
  color: var(--ink-soft, #49635a); font: inherit; font-size: .85rem; font-weight: 800;
  cursor: pointer; transition: border-color .15s ease, background .15s ease, color .15s ease;
}
.like-btn .heart { font-size: 1rem; line-height: 1; color: var(--star-off, #cfd8d2); transition: color .15s ease, transform .15s ease; }
.like-btn:hover, .like-btn:focus-visible { border-color: #e0245e; color: #e0245e; }
.like-btn:hover .heart { color: #f48fb1; }
.like-btn.liked { border-color: #e0245e; background: #fdeef4; color: #c2185b; }
.like-btn.liked .heart { color: #e0245e; }
@media (prefers-color-scheme: dark) {
  .like-btn.liked { background: #3a1626; color: #f48fb1; }
}
@keyframes like-pop { 0% { transform: scale(1); } 40% { transform: scale(1.45); } 100% { transform: scale(1); } }
.like-btn.pop .heart { animation: like-pop .35s ease; }
@media (prefers-reduced-motion: reduce) { .like-btn.pop .heart { animation: none; } }
`;

// いいねボタン（端末保存型）: localStorage に店名を保存。再訪時も保持される。
// 全ユーザーの集計はしない（サーバー側の仕組みは持たない試作）。
// トップページと同じキー tmr-likes-v1 を使うので、トップで付けた
// いいねはエリアページ／enページでも ♥ 表示になる（逆も同じ）。
const likeScript = `<script>
(function () {
  var LIKE_KEY = "tmr-likes-v1";
  var likedShops = (function () {
    try {
      var arr = JSON.parse(localStorage.getItem(LIKE_KEY) || "[]");
      var set = {};
      if (Array.isArray(arr)) arr.forEach(function (n) { set[n] = true; });
      return set;
    } catch (e) { return {}; }
  })();
  function saveLikes() {
    try { localStorage.setItem(LIKE_KEY, JSON.stringify(Object.keys(likedShops))); } catch (e) {}
  }
  function syncBtn(btn) {
    var liked = !!likedShops[btn.getAttribute("data-shop")];
    btn.classList.toggle("liked", liked);
    btn.setAttribute("aria-pressed", liked ? "true" : "false");
    var heart = btn.querySelector(".heart");
    if (heart) heart.textContent = liked ? "♥" : "♡";
    return liked;
  }
  var btns = document.querySelectorAll(".like-btn");
  for (var i = 0; i < btns.length; i++) syncBtn(btns[i]);
  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".like-btn") : null;
    if (!btn) return;
    var name = btn.getAttribute("data-shop");
    if (likedShops[name]) { delete likedShops[name]; } else { likedShops[name] = true; }
    saveLikes();
    var liked = false;
    for (var j = 0; j < btns.length; j++) {
      if (btns[j].getAttribute("data-shop") === name) liked = syncBtn(btns[j]);
    }
    if (liked) {
      btn.classList.remove("pop");
      void btn.offsetWidth;
      btn.classList.add("pop");
    }
  });
})();
</script>
`;

function shopCard(s, i) {
const rank = i + 1;
const medal = rank === 1? "🥇": rank === 2? "🥈": rank === 3? "🥉": "";
const dualParts = [];
if (s.hpRating != null) dualParts.push(`<b>ホットペッパービューティー</b> ★${Number(s.hpRating).toFixed(2)}（口コミ${Number(s.hpReviews).toLocaleString()}件）`);
else if (s.hpNote) dualParts.push(`<b>ホットペッパービューティー</b> ${s.hpNote.includes("掲載なし") ? "掲載なし" : esc(s.hpNote)}`);
if (s.googleRating != null) dualParts.push(`<b>Google口コミ</b> ★${s.googleRating}（口コミ${Number(s.googleReviews).toLocaleString()}件）`);
else if (s.googleNote) dualParts.push(`<b>Google口コミ</b> ${esc(s.googleNote)}`);
const ratingHtml =
s.rating!= null
? `<span class="stars" aria-hidden="true">${stars(s.rating)}</span> <b>${s.rating}</b>（口コミ${Number(s.reviews).toLocaleString()}件・${esc(s.source)}）`
: `口コミ評価は集計対象外（公式サイト情報のみ掲載）`;
const dualHtml = dualParts.length ? `<p class="dual-ratings">${dualParts.join(" ／ ")}</p>` : "";
const quotesHtml = (s.quotes && s.quotes.length)
? `<div class="review-quotes">${s.quotes.map((q) => `<blockquote>「${esc(q.text)}」<cite>${q.stars ? "★" + q.stars + " " : ""}${q.author ? esc(q.author) : ""}${q.date ? "・" + esc(q.date) : ""}・${esc(q.platform)}</cite></blockquote>`).join("")}</div>`
: "";
return `
<article class="shop" id="shop-${rank}">
<span id="${shopAnchor(s)}" style="display:block;scroll-margin-top:80px"></span>
<div class="shop-head">
<span class="rank">${medal} ${rank}位</span>
${s.featured? '<span class="badge">玄人のおすすめ</span>': ""}
<span class="area">${esc(s.area)}</span>
<button type="button" class="like-btn" data-shop="${esc(s.name)}" aria-pressed="false" aria-label="${esc(s.name)}にいいね" title="いいね（この端末に保存されます）"><span class="heart" aria-hidden="true">♡</span>いいね</button>
</div>
<h3>${esc(s.name)}</h3>
${shopPhotos(s,false)}
${shopCoupon(s)}
${shopSocial(s)}
<p class="rating">${ratingHtml}</p>
${dualHtml}
${quotesHtml}
<p>${esc(s.point)}</p>
<dl>
${s.address? `<div><dt>住所</dt><dd>${esc(s.address)}</dd></div>`: ""}
${s.hours? `<div><dt>営業時間</dt><dd>${esc(s.hours)}</dd></div>`: ""}
${s.price? `<div><dt>料金目安</dt><dd>${esc(s.price)}</dd></div>`: ""}
</dl>
<p>${shopLink(s)}</p>
${s.mapUrl? `<p><a class="official" href="${esc(s.mapUrl)}" rel="noopener" target="_blank">${esc(s.name)}のGoogleマップ・口コミはこちら</a></p>`: ""}
</article>`;
}

const faqs = [
{
q: "横浜でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "横浜駅周辺はアクセスが良く、仕事帰りや買い物のついでに立ち寄りやすいエリアです。関内・馬車道エリアは完全個室の落ち着いたサロンが多く、深夜まで営業しているお店もあります。自宅やホテルで受けたい場合は、出張マッサージという選択肢もあります。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "横浜のタイマッサージの相場はどれくらいですか？",
a: "関内のファーサイは60分5,500円、横浜駅のASIESTAは60分7,700円です。出張サービスは交通費や追加料金の有無も確認しましょう。",
},
{
q: "深夜でも受けられるタイマッサージはありますか？",
a: "はい。横浜には深夜5時まで営業しているお店や、深夜帯に対応する出張マッサージがあります。終電を逃したときや夜勤明けにも利用しやすいのが横浜エリアの特徴です。営業時間は各店舗情報をご確認ください。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "1〜3位は玄人のおすすめ枠として固定掲載し、それ以外はGoogleやホットペッパービューティーの口コミ評価と件数をもとに順位付けしています。評価・口コミ件数は各店舗に明記し、推定値で補うことはしていません。",
},
];

const itemListLd = {
"@context": "https://schema.org",
"@type": "ItemList",
name: "横浜のタイマッサージおすすめランキング",
itemListOrder: "https://schema.org/ItemListOrderDescending",
numberOfItems: yokohama.length,
itemListElement: yokohama.map((s, i) => ({
"@type": "ListItem",
position: i + 1,
name: s.name,
url: `${SITE}/yokohama/#shop-${i + 1}`,
})),
};
const faqLd = {
"@context": "https://schema.org",
"@type": "FAQPage",
mainEntity: faqs.map((f) => ({
"@type": "Question",
name: f.q,
acceptedAnswer: { "@type": "Answer", text: f.a},
})),
};
const breadcrumbLd = {
"@context": "https://schema.org",
"@type": "BreadcrumbList",
itemListElement: [
{ "@type": "ListItem", position: 1, name: "全国タイマッサージおすすめランキング", item: `${SITE}/`},
{ "@type": "ListItem", position: 2, name: "横浜のタイマッサージおすすめランキング", item: `${SITE}/yokohama/`},
],
};

const title = `横浜のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${yokohama.length}店`;
const description = `横浜でタイマッサージを受けるならどこがいい？横浜駅・関内・馬車道エリアの人気店を口コミ評価・件数・料金・営業時間で比較。深夜5時まで営業の完全個室サロンや出張マッサージなど、玄人のおすすめを含む${yokohama.length}店をランキング形式で紹介します。`;

const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${SITE}/yokohama/" />
${tags(SITE,true)}
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${SITE}/yokohama/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
<script type="application/ld+json">${JSON.stringify(itemListLd)}</script>
<script type="application/ld+json">${JSON.stringify(faqLd)}</script>
<script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0.4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
<link rel="stylesheet" href="/coupons.css"><script defer src="/coupons.js"></script>
<link rel="stylesheet" href="/shop-photos.css">
<script src="/shop-photos.js" defer></script>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 横浜</nav>
<h1>横浜のタイマッサージおすすめランキング</h1>
<p>横浜駅・関内・馬車道エリアで本格タイ古式マッサージを受けられる人気店を、口コミ評価・料金・営業時間で比較しました。完全個室のサロンから深夜対応、出張マッサージまで、目的に合わせて選べる${yokohama.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日</p>
</div>
</header>
<main class="wrap">
<div class="toc">
${nav("ja",true)}
<h2>横浜のタイ古式マッサージ 料金・営業時間早見表</h2>
<p>来店型と出張型を分けて比較できます。時間の異なるコースは換算していません。</p>
<ol>
${yokohama.map((s,i)=>`<li style="padding:10px 0;border-bottom:1px solid #ddd"><a href="#shop-${i+1}">${esc(s.name)}</a><br>${esc(s.area.includes("出張")?"出張・横浜市内":"来店・"+s.area.replace("神奈川・",""))} ｜ ${esc(s.hours||"時間要確認")}<br><strong>${esc(s.price||"料金要確認")}</strong><br><small>${esc(s.source)}　${esc(s.rating)}（${esc(s.reviews)}件）</small></li>`).join("")}
</ol>
</div>

<section aria-label="ランキング">
<h2>横浜タイマッサージ おすすめランキング</h2>
${yokohama.map(shopCard).join("\n")}
</section>

<section>
<h2>横浜でタイマッサージ店を選ぶポイント</h2><p><a href="/guide/60-or-90/">60分と90分、どちらを選ぶ？ 差額と所要時間を比べる</a></p>
<h3>エリアで選ぶ：横浜駅・関内・馬車道</h3>
<p>横浜駅周辺は乗り換えや買い物のついでに立ち寄りやすく、店舗数も豊富です。関内・馬車道エリアは完全個室の落ち着いたサロンが集まり、仕事帰りにゆっくり過ごしたい方に向いています。自宅やホテルから出たくない日は、出張マッサージなら移動なしで本格タイ古式を受けられます。</p>
<h3>営業時間で選ぶ：深夜まで開いているお店も</h3>
<p>横浜には深夜5時まで営業するタイマッサージ店があり、終電後や夜勤明けでも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>

<section class="faq">
<h2>横浜のタイマッサージ よくある質問</h2>
${faqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>

<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>1〜3位は玄人のおすすめ枠として、タイマッサージ横浜（馬車道本店）・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge の3店を固定掲載しています。4位以降はGoogleやホットペッパービューティーの口コミ評価と件数をもとに順位付けしています。出張マッサージ横浜の評価・口コミ件数はGoogle口コミ（2026年12月14日確認時点で評価4.7・口コミ29件）を掲載し、対応エリア・営業時間・料金は公式サイトの情報を掲載しています。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアも探すなら、<a href="/kawasaki/">川崎</a>・<a href="/chiba/">千葉市</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>や<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;

mkdirSync(join(root, "yokohama"), { recursive: true});
writeFileSync(join(root, "yokohama/index.html"), html);


// ---- 東京ページ ----
const tokyoFaqs = [
{
q: "東京でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "浅草・銀座・六本木・赤坂・渋谷・恵比寿・新橋・蒲田など、掲載店は主要駅の近くに集まっています。観光や買い物のついでなら浅草・銀座、仕事帰りなら新橋・赤坂・蒲田のように、移動の動線に合わせて選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝Google口コミの平均評価 × log₁₀（口コミ件数））で、東京の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const tokyoTitle = `東京のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${tokyo.length}店`;
const tokyoDesc = `東京でタイマッサージを受けるならどこがいい？浅草・銀座・六本木・渋谷・恵比寿など人気エリアの${tokyo.length}店を、Google口コミの評価と件数で比較してランキング形式で紹介します。`;
const tokyoLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"東京のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:tokyo.length,itemListElement:tokyo.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/tokyo/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:tokyoFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"東京のタイマッサージおすすめランキング",item:`${SITE}/tokyo/`}]},
];
const tokyoHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(tokyoTitle)}</title>
<meta name="description" content="${esc(tokyoDesc)}" />
<link rel="canonical" href="${SITE}/tokyo/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(tokyoTitle)}" />
<meta property="og:description" content="${esc(tokyoDesc)}" />
<meta property="og:url" content="${SITE}/tokyo/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${tokyoLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 東京</nav>
<h1>東京のタイマッサージおすすめランキング</h1>
<p>多摩地域で探す方は<a href="/machida/">町田駅周辺のタイ古式マッサージ比較</a>へ。JRと小田急線の出口別に探せます。</p>
<p>浅草・銀座・六本木・赤坂・渋谷・恵比寿・新橋・蒲田で本格タイ古式マッサージを受けられる人気店を、Google口コミの評価と件数で比較しました。口コミ3,000件超の満点評価店から、仕事帰りに寄りやすい駅近の店まで${tokyo.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>東京タイマッサージ ランキング早見表</b>
<ol>
${tokyo.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>東京タイマッサージ おすすめランキング</h2>
${tokyo.map(shopCard).join("\n")}
</section>
<section>
<h2>東京でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：観光・買い物・仕事帰り</h3>
<p>浅草・銀座は観光や買い物のついでに立ち寄りやすく、口コミ件数の多い実力店が集まっています。新橋・赤坂・蒲田は仕事帰りに寄りやすい駅近の店が中心です。渋谷・恵比寿・六本木は夜の予定の前後にも組み込みやすいエリアです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>東京のタイマッサージ よくある質問</h2>
${tokyoFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝Google口コミの平均評価 × log₁₀（口コミ件数））で東京の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日時点の調査に基づき、推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "tokyo"), { recursive: true });
writeFileSync(join(root, "tokyo/index.html"), tokyoHtml);


// ---- 大阪ページ ----
const osakaFaqs = [
{
q: "大阪でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "梅田・心斎橋・難波・本町・上本町・福島など、掲載店は主要駅の近くに集まっています。買い物や観光のついでなら梅田・心斎橋・難波、仕事帰りなら本町・梅田のように、移動の動線に合わせて選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、大阪の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜15日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const osakaTitle = `大阪のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${osaka.length}店`;
const osakaDesc = `大阪でタイマッサージを受けるならどこがいい？梅田・心斎橋・難波・本町・上本町など人気エリアの${osaka.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const osakaLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"大阪のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:osaka.length,itemListElement:osaka.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/osaka/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:osakaFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"大阪のタイマッサージおすすめランキング",item:`${SITE}/osaka/`}]},
];
const osakaHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(osakaTitle)}</title>
<meta name="description" content="${esc(osakaDesc)}" />
<link rel="canonical" href="${SITE}/osaka/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(osakaTitle)}" />
<meta property="og:description" content="${esc(osakaDesc)}" />
<meta property="og:url" content="${SITE}/osaka/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${osakaLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 大阪</nav>
<h1>大阪のタイマッサージおすすめランキング</h1>
<p>梅田・心斎橋・難波・本町・上本町・福島で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ900件超の満点評価店から、朝6時まで営業する深夜対応の店まで${osaka.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜15日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>大阪タイマッサージ ランキング早見表</b>
<ol>
${osaka.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>大阪タイマッサージ おすすめランキング</h2>
${osaka.map(shopCard).join("\n")}
</section>
<section>
<h2>大阪でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：梅田・ミナミ・本町</h3>
<p>梅田は大阪駅前ビルを中心に駅近の店が集まり、仕事帰りや乗り換えのついでに寄りやすいエリアです。心斎橋・難波のミナミは買い物や観光の合間に、本町・上本町は落ち着いた個室サロンでゆっくり受けたいときに向いています。</p>
<h3>営業時間で選ぶ：深夜・朝まで開いているお店も</h3>
<p>大阪には朝6時まで営業する店や深夜0時まで開いている店があり、終電後や夜勤明けでも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>大阪のタイマッサージ よくある質問</h2>
${osakaFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で大阪の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜15日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "osaka"), { recursive: true });
writeFileSync(join(root, "osaka/index.html"), osakaHtml);



// ---- 名古屋ページ ----
const nagoyaFaqs = [
{
q: "名古屋でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "名駅・栄・錦・上前津・黒川など、掲載店は主要駅の近くに集まっています。出張や乗り換えのついでなら名駅、買い物や飲み会の前後なら栄・錦のように、移動の動線に合わせて選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、名古屋の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数の調査日はホットペッパービューティーが2026年12月31日、Googleが同月10日〜16日です。推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const nagoyaTitle = `名古屋のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${nagoya.length}店`;
const nagoyaDesc = `名古屋でタイマッサージを受けるならどこがいい？名駅・栄・錦・上前津など人気エリアの${nagoya.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const nagoyaLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"名古屋のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:nagoya.length,itemListElement:nagoya.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/nagoya/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:nagoyaFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"名古屋のタイマッサージおすすめランキング",item:`${SITE}/nagoya/`}]},
];
const nagoyaHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(nagoyaTitle)}</title>
<meta name="description" content="${esc(nagoyaDesc)}" />
<link rel="canonical" href="${SITE}/nagoya/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(nagoyaTitle)}" />
<meta property="og:description" content="${esc(nagoyaDesc)}" />
<meta property="og:url" content="${SITE}/nagoya/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${nagoyaLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 名古屋</nav>
<h1>名古屋のタイマッサージおすすめランキング</h1>
<p>名駅・栄・錦・上前津・黒川で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ260件超の24時間営業店から、満点評価5.00の完全個室店まで${nagoya.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数の調査日はホットペッパービューティーが2026年12月31日、Googleが同月10日〜16日）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>名古屋タイマッサージ ランキング早見表</b>
<ol>
${nagoya.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>名古屋タイマッサージ おすすめランキング</h2>
${nagoya.map(shopCard).join("\n")}
</section>
<section>
<h2>名古屋でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：名駅・栄・錦</h3>
<p>名駅は出張や乗り換えのついでに寄りやすく、栄・錦は買い物や飲み会の前後に立ち寄りやすいエリアです。上前津・黒川は落ち着いた個室サロンでゆっくり受けたいときに向いています。</p>
<h3>営業時間で選ぶ：24時間営業のお店も</h3>
<p>栄のCM Thaiは23時閉店ですが21時開始まで、名駅のうたたねは24時閉店で最終受付は22時30分です。錦の手もみ職人は24時間営業。夜はタイ古式の担当者がいる時間も確認しましょう。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>名古屋のタイマッサージ よくある質問</h2>
${nagoyaFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で名古屋の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数の調査日はホットペッパービューティーが2026年12月31日、Googleが同月10日〜16日です。ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "nagoya"), { recursive: true });
writeFileSync(join(root, "nagoya/index.html"), nagoyaHtml);




// ---- 福岡ページ ----
const fukuokaFaqs = [
{
q: "福岡でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "天神・博多・中洲など中心部に加え、千早・南福岡など地元で通いやすいエリアにも掲載店があります。観光や出張なら博多・天神・中洲、普段使いなら自宅近くの駅で選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、福岡の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜17日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const fukuokaTitle = `福岡のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${fukuoka.length}店`;
const fukuokaDesc = `福岡でタイマッサージを受けるならどこがいい？天神・博多・中洲・千早など人気エリアの${fukuoka.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const fukuokaLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"福岡のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:fukuoka.length,itemListElement:fukuoka.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/fukuoka/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:fukuokaFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"福岡のタイマッサージおすすめランキング",item:`${SITE}/fukuoka/`}]},
];
const fukuokaHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(fukuokaTitle)}</title>
<meta name="description" content="${esc(fukuokaDesc)}" />
<link rel="canonical" href="${SITE}/fukuoka/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(fukuokaTitle)}" />
<meta property="og:description" content="${esc(fukuokaDesc)}" />
<meta property="og:url" content="${SITE}/fukuoka/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${fukuokaLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 福岡</nav>
<h1>福岡のタイマッサージおすすめランキング</h1>
<p>天神・博多・中洲・千早・南福岡で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ700件超の完全個室店から、深夜2時まで営業する中洲の専門店まで${fukuoka.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜17日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>福岡タイマッサージ ランキング早見表</b>
<ol>
${fukuoka.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>福岡タイマッサージ おすすめランキング</h2>
${fukuoka.map(shopCard).join("\n")}
</section>
<section>
<h2>福岡でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：天神・博多・中洲</h3>
<p>博多は出張や乗り換えのついで、天神・大名は買い物の前後、中洲は飲み会の後に寄りやすいエリアです。千早・南福岡は地元で通いやすい完全個室店が集まっています。</p>
<h3>営業時間で選ぶ：深夜2時まで開いているお店も</h3>
<p>福岡には深夜2時まで営業する中洲の店があり、飲み会の後や夜勤明けでも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>福岡のタイマッサージ よくある質問</h2>
${fukuokaFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で福岡の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜17日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "fukuoka"), { recursive: true });
writeFileSync(join(root, "fukuoka/index.html"), fukuokaHtml);





// ---- 京都ページ ----
const kyotoFaqs = [
{
q: "京都でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "河原町・四条烏丸・京都駅など、掲載店は観光と買い物の動線に集まっています。観光の合間なら河原町・四条烏丸、帰りの電車前なら京都駅のように、移動に合わせて選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、京都の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜17日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const kyotoTitle = `京都のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${kyoto.length}店`;
const kyotoDesc = `京都でタイマッサージを受けるならどこがいい？河原町・四条烏丸・京都駅など人気エリアの${kyoto.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const kyotoLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"京都のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:kyoto.length,itemListElement:kyoto.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/kyoto/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:kyotoFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"京都のタイマッサージおすすめランキング",item:`${SITE}/kyoto/`}]},
];
const kyotoHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(kyotoTitle)}</title>
<meta name="description" content="${esc(kyotoDesc)}" />
<link rel="canonical" href="${SITE}/kyoto/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(kyotoTitle)}" />
<meta property="og:description" content="${esc(kyotoDesc)}" />
<meta property="og:url" content="${SITE}/kyoto/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${kyotoLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 京都</nav>
<h1>京都のタイマッサージおすすめランキング</h1>
<p>河原町・四条烏丸・京都駅で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ390件超のおなかセラピー専門店から、深夜1時まで営業する完全個室店まで${kyoto.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜17日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>京都タイマッサージ ランキング早見表</b>
<ol>
${kyoto.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>京都タイマッサージ おすすめランキング</h2>
${kyoto.map(shopCard).join("\n")}
</section>
<section>
<h2>京都でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：河原町・四条烏丸・京都駅</h3>
<p>河原町・四条烏丸は観光や買い物の合間に寄りやすく、完全個室の落ち着いたサロンが集まっています。京都駅周辺は帰りの電車やバスの前に立ち寄りやすいエリアです。</p>
<h3>営業時間で選ぶ：深夜1時まで開いているお店も</h3>
<p>京都には深夜1時まで営業する店や23時まで開いている店があり、観光や飲み会の後でも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>京都のタイマッサージ よくある質問</h2>
${kyotoFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で京都の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜17日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "kyoto"), { recursive: true });
writeFileSync(join(root, "kyoto/index.html"), kyotoHtml);





// ---- 札幌ページ ----
const sapporoFaqs = [
{
q: "札幌でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "すすきの・大通など中心部に加え、東札幌・北18条など地元で通いやすいエリアにも掲載店があります。観光ならすすきの・大通、普段使いなら自宅近くの駅で選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、札幌の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜18日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const sapporoTitle = `札幌のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${sapporo.length}店`;
const sapporoDesc = `札幌でタイマッサージを受けるならどこがいい？すすきの・大通・東札幌など人気エリアの${sapporo.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const sapporoLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"札幌のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:sapporo.length,itemListElement:sapporo.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/sapporo/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:sapporoFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"札幌のタイマッサージおすすめランキング",item:`${SITE}/sapporo/`}]},
];
const sapporoHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(sapporoTitle)}</title>
<meta name="description" content="${esc(sapporoDesc)}" />
<link rel="canonical" href="${SITE}/sapporo/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(sapporoTitle)}" />
<meta property="og:description" content="${esc(sapporoDesc)}" />
<meta property="og:url" content="${SITE}/sapporo/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${sapporoLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 札幌</nav>
<h1>札幌のタイマッサージおすすめランキング</h1>
<p>すすきの・大通・東札幌・北18条で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ370件超の受賞歴ある店から、深夜1時まで営業する中心部の店まで${sapporo.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜18日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>札幌タイマッサージ ランキング早見表</b>
<ol>
${sapporo.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>札幌タイマッサージ おすすめランキング</h2>
${sapporo.map(shopCard).join("\n")}
</section>
<section>
<h2>札幌でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：すすきの・大通</h3>
<p>すすきの・大通は観光や買い物の合間に寄りやすく、東札幌・北18条は地元で通いやすい完全個室店があります。</p>
<h3>営業時間で選ぶ：深夜1時まで開いているお店も</h3>
<p>札幌には深夜1時まで営業する中心部の店があり、観光や飲み会の後でも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>札幌のタイマッサージ よくある質問</h2>
${sapporoFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で札幌の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜18日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "sapporo"), { recursive: true });
writeFileSync(join(root, "sapporo/index.html"), sapporoHtml);






// ---- 神戸ページ ----
const kobeFaqs = [
{
q: "神戸でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "三宮・元町など中心部に加え、深江など地元で通いやすいエリアにも掲載店があります。観光や買い物なら三宮・元町、普段使いなら自宅近くの駅で選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、神戸の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜18日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const kobeTitle = `神戸のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${kobe.length}店`;
const kobeDesc = `神戸でタイマッサージを受けるならどこがいい？三宮・元町・深江など人気エリアの${kobe.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const kobeLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"神戸のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:kobe.length,itemListElement:kobe.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/kobe/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:kobeFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"神戸のタイマッサージおすすめランキング",item:`${SITE}/kobe/`}]},
];
const kobeHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(kobeTitle)}</title>
<meta name="description" content="${esc(kobeDesc)}" />
<link rel="canonical" href="${SITE}/kobe/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(kobeTitle)}" />
<meta property="og:description" content="${esc(kobeDesc)}" />
<meta property="og:url" content="${SITE}/kobe/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${kobeLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 神戸</nav>
<h1>神戸のタイマッサージおすすめランキング</h1>
<p>三宮・元町・深江で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ530件超の認定セラピスト在籍店から、深夜0時まで営業する三宮の店まで${kobe.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜18日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>神戸タイマッサージ ランキング早見表</b>
<ol>
${kobe.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>神戸タイマッサージ おすすめランキング</h2>
${kobe.map(shopCard).join("\n")}
</section>
<section>
<h2>神戸でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：三宮・元町</h3>
<p>三宮は乗り換えや買い物のついで、元町は観光や商店街散策の前後に寄りやすいエリアです。深江は地元で通いやすい店があります。</p>
<h3>営業時間で選ぶ：深夜0時まで開いているお店も</h3>
<p>神戸には深夜0時まで営業する三宮の店があり、仕事帰りや飲み会の後でも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>神戸のタイマッサージ よくある質問</h2>
${kobeFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で神戸の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜18日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "kobe"), { recursive: true });
writeFileSync(join(root, "kobe/index.html"), kobeHtml);






// ---- 仙台ページ ----
const sendaiFaqs = [
{
q: "仙台でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "仙台駅前・一番町など中心部に加え、宮城野幸町など地元で通いやすいエリアにも掲載店があります。出張や乗り換えなら仙台駅前、買い物の前後なら一番町が便利です。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、仙台の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜19日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const sendaiTitle = `仙台のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${sendai.length}店`;
const sendaiDesc = `仙台でタイマッサージを受けるならどこがいい？仙台駅前・一番町・錦町など人気エリアの${sendai.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const sendaiLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"仙台のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:sendai.length,itemListElement:sendai.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/sendai/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:sendaiFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"仙台のタイマッサージおすすめランキング",item:`${SITE}/sendai/`}]},
];
const sendaiHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(sendaiTitle)}</title>
<meta name="description" content="${esc(sendaiDesc)}" />
<link rel="canonical" href="${SITE}/sendai/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(sendaiTitle)}" />
<meta property="og:description" content="${esc(sendaiDesc)}" />
<meta property="og:url" content="${SITE}/sendai/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${sendaiLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 仙台</nav>
<h1>仙台のタイマッサージおすすめランキング</h1>
<p>仙台駅前・一番町・錦町・宮城野幸町で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ300件超の完全個室店から、評価5.00の貸切プライベートサロンまで${sendai.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜19日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>仙台タイマッサージ ランキング早見表</b>
<ol>
${sendai.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>仙台タイマッサージ おすすめランキング</h2>
${sendai.map(shopCard).join("\n")}
</section>
<section>
<h2>仙台でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：仙台駅前・一番町</h3>
<p>仙台駅前は出張や乗り換えのついで、一番町・錦町は買い物の前後に寄りやすいエリアです。宮城野幸町は地元で通いやすい完全個室店があります。</p>
<h3>営業時間で選ぶ：23時まで開いているお店も</h3>
<p>一番町店の公式案内は23時まで。仙台駅前店は公式と予約サイトで閉店時刻が異なるため、夜の予約は店舗に直接ご確認ください。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>仙台のタイマッサージ よくある質問</h2>
${sendaiFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で仙台の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜19日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "sendai"), { recursive: true });
writeFileSync(join(root, "sendai/index.html"), sendaiHtml);







// ---- 広島ページ ----
const hiroshimaFaqs = [
{
q: "広島でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "紙屋町・本通など中心部に加え、段原・廿日市など地元で通いやすいエリアにも掲載店があります。観光や買い物なら紙屋町・本通、普段使いなら自宅近くの駅で選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、広島の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜19日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const hiroshimaTitle = `広島のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${hiroshima.length}店`;
const hiroshimaDesc = `広島でタイマッサージを受けるならどこがいい？紙屋町・本通・段原など人気エリアの${hiroshima.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const hiroshimaLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"広島のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:hiroshima.length,itemListElement:hiroshima.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/hiroshima/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:hiroshimaFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"広島のタイマッサージおすすめランキング",item:`${SITE}/hiroshima/`}]},
];
const hiroshimaHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(hiroshimaTitle)}</title>
<meta name="description" content="${esc(hiroshimaDesc)}" />
<link rel="canonical" href="${SITE}/hiroshima/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(hiroshimaTitle)}" />
<meta property="og:description" content="${esc(hiroshimaDesc)}" />
<meta property="og:url" content="${SITE}/hiroshima/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${hiroshimaLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 広島</nav>
<h1>広島のタイマッサージおすすめランキング</h1>
<p>紙屋町・本通・本川町・段原・廿日市で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ330件超で評価4.95の店から、シャレオ地下街の専門店まで${hiroshima.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜19日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>広島タイマッサージ ランキング早見表</b>
<ol>
${hiroshima.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>広島タイマッサージ おすすめランキング</h2>
${hiroshima.map(shopCard).join("\n")}
</section>
<section>
<h2>広島でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：紙屋町・本通</h3>
<p>紙屋町・本通は観光や買い物の合間に寄りやすく、段原・廿日市は地元で通いやすい店があります。</p>
<h3>営業時間で選ぶ：朝9時から開いているお店も</h3>
<p>広島には朝9時から営業する本川町の店や、21時まで営業する大手町の店があります。利用したい時間帯に合わせて、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>広島のタイマッサージ よくある質問</h2>
${hiroshimaFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で広島の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜19日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "hiroshima"), { recursive: true });
writeFileSync(join(root, "hiroshima/index.html"), hiroshimaHtml);







// ---- さいたまページ ----
const saitamaFaqs = [
{
q: "さいたまでタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "大宮・浦和の中心部に掲載店が集まっています。乗り換えや買い物なら大宮、仕事帰りや普段使いなら浦和が便利です。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、さいたまの掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月28日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const saitamaTitle = `大宮・浦和のタイマッサージおすすめ${saitama.length}店｜通常料金・駅からの徒歩時間を比較`;
const saitamaDesc = `さいたま市の大宮駅・浦和駅周辺でタイ古式マッサージを比較。通常料金、駅の出口、個室の種類、最終受付と足浴の有無を確認できます。`;
const saitamaLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"さいたまのタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:saitama.length,itemListElement:saitama.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/saitama/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:saitamaFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"さいたまのタイマッサージおすすめランキング",item:`${SITE}/saitama/`}]},
];
const saitamaHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(saitamaTitle)}</title>
<meta name="description" content="${esc(saitamaDesc)}" />
<link rel="canonical" href="${SITE}/saitama/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(saitamaTitle)}" />
<meta property="og:description" content="${esc(saitamaDesc)}" />
<meta property="og:url" content="${SITE}/saitama/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${saitamaLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ さいたま</nav>
<h1>さいたまのタイマッサージおすすめランキング</h1>
<p>大宮と浦和で、駅の出口からの徒歩時間、個室の種類、タイ古式の通常料金を比べました。電話受付と施術の最終受付の違いも確認できます。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月28日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<h2>大宮・浦和の駅別料金比較</h2>
<p>以下は来店型の5店です。初回割引を除くタイ古式60分の料金は、大宮東口のアジエスタ、西口側のヴィラ、浦和東口のラダシアで比較できます。アルン2店は足浴10分込みの70分です。車の場合、ヴィラには専用の駐車枠が4台分あり、ラダシアは近隣の有料駐車場を利用します。</p>
${["大宮","浦和"].map(station=>`<h3>${station}駅周辺</h3>${saitama.map((s,i)=>s.area.includes(station)?`<div style="padding:14px 0;border-top:1px solid var(--line)"><a href="#shop-${i+1}"><strong>${esc(s.name)}</strong></a><br>${esc(s.price)}<br>${esc(s.hours)}<br>${esc(s.point.split("。")[0])}。<br><small>ホットペッパービューティー ★${esc(s.hpRating)}（${esc(s.hpReviews)}件）</small>　<a href="${esc(s.hpUrl)}coupon/">料金表を見る</a></div>`:"").join("")}`).join("")}
<p><a href="/guide/60-or-90/">60分と90分の料金差・所要時間の考え方</a></p>
</div>
<section aria-label="ランキング">
<h2>さいたまタイマッサージ おすすめランキング</h2>
${saitama.map(shopCard).join("\n")}
</section>
<section>
<h2>さいたまでタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：大宮・浦和</h3>
<p>大宮駅は東口と西口で歩く距離が変わります。浦和駅東口には徒歩2分のアルンと徒歩5分のラダシアがあり、西口には半個室のアルンがあります。</p>
<h3>営業時間で選ぶ：23時まで開いているお店も</h3>
<p>アジエスタ大宮店は23時閉店ですが、電話受付は21時まで。ヴィラ大宮店の20時15分受付は45分コース限定です。60分以上の施術を希望する場合は、予約画面でコースを先に選びましょう。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>早見表の出典はホットペッパービューティーです。浦和のアルンは支店別に口コミが分かれます。予約先と同じ支店で、希望する施術名や部屋の使い方に触れた投稿を探してみましょう。</p>
</section>
<section class="faq">
<h2>さいたまのタイマッサージ よくある質問</h2>
${saitamaFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））でさいたまの掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月28日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "saitama"), { recursive: true });
writeFileSync(join(root, "saitama/index.html"), saitamaHtml);







// ---- 静岡ページ ----
const shizuokaFaqs = [
{
q: "静岡でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "静岡駅・新静岡など中心部に加え、用宗・浜松など地元で通いやすいエリアにも掲載店があります。観光や買い物なら静岡駅・新静岡、普段使いなら自宅近くの駅で選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、静岡の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜21日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const shizuokaTitle = `静岡のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${shizuoka.length}店`;
const shizuokaDesc = `静岡でタイマッサージを受けるならどこがいい？静岡駅・新静岡・用宗など人気エリアの${shizuoka.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const shizuokaLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"静岡のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:shizuoka.length,itemListElement:shizuoka.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/shizuoka/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:shizuokaFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"静岡のタイマッサージおすすめランキング",item:`${SITE}/shizuoka/`}]},
];
const shizuokaHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(shizuokaTitle)}</title>
<meta name="description" content="${esc(shizuokaDesc)}" />
<link rel="canonical" href="${SITE}/shizuoka/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(shizuokaTitle)}" />
<meta property="og:description" content="${esc(shizuokaDesc)}" />
<meta property="og:url" content="${SITE}/shizuoka/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${shizuokaLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 静岡</nav>
<h1>静岡のタイマッサージおすすめランキング</h1>
<p>静岡駅・新静岡・用宗・浜松で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ389件のタイ古式カフェから、海沿いHUTPARKの完全個室店まで${shizuoka.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜21日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>静岡タイマッサージ ランキング早見表</b>
<ol>
${shizuoka.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>静岡タイマッサージ おすすめランキング</h2>
${shizuoka.map(shopCard).join("\n")}
</section>
<section>
<h2>静岡でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：静岡駅・新静岡</h3>
<p>静岡駅・新静岡は観光や買い物の合間に寄りやすく、用宗は海沿いの完全個室店、浜松は地元で通いやすい店があります。</p>
<h3>営業時間で選ぶ：23時まで開いているお店も</h3>
<p>静岡には23時まで営業する新静岡駅前の店があり、仕事帰りや飲み会の後でも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>静岡のタイマッサージ よくある質問</h2>
${shizuokaFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で静岡の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜21日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "shizuoka"), { recursive: true });
writeFileSync(join(root, "shizuoka/index.html"), shizuokaHtml);







// ---- 岡山ページ ----
const okayamaFaqs = [
{
q: "岡山でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "岡山駅前・錦町など中心部に加え、倉敷駅前や北区の住宅地にも掲載店があります。観光や買い物なら岡山駅前、普段使いなら倉敷・自宅近くの店が便利です。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、岡山の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜23日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const okayamaTitle = `岡山のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${okayama.length}店`;
const okayamaDesc = `岡山でタイマッサージを受けるならどこがいい？岡山駅前・倉敷など人気エリアの${okayama.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const okayamaLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"岡山のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:okayama.length,itemListElement:okayama.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/okayama/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:okayamaFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"岡山のタイマッサージおすすめランキング",item:`${SITE}/okayama/`}]},
];
const okayamaHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(okayamaTitle)}</title>
<meta name="description" content="${esc(okayamaDesc)}" />
<link rel="canonical" href="${SITE}/okayama/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(okayamaTitle)}" />
<meta property="og:description" content="${esc(okayamaDesc)}" />
<meta property="og:url" content="${SITE}/okayama/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${okayamaLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 岡山</nav>
<h1>岡山のタイマッサージおすすめランキング</h1>
<p>岡山駅前・倉敷・北区で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。評価5.00の倉敷のスクール併設店から、岡山駅徒歩4分の本場タイ人スタッフの店まで${okayama.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜23日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>岡山タイマッサージ ランキング早見表</b>
<ol>
${okayama.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>岡山タイマッサージ おすすめランキング</h2>
${okayama.map(shopCard).join("\n")}
</section>
<section>
<h2>岡山でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：岡山駅前・倉敷</h3>
<p>岡山駅前は観光や買い物の合間に寄りやすく、倉敷駅前や北区の店は地元で通いやすい完全個室店があります。</p>
<h3>営業時間で選ぶ：22時半受付のお店も</h3>
<p>岡山には最終受付22:30の店や22時まで営業する駅前の店があり、仕事帰りや飲み会の後でも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>岡山のタイマッサージ よくある質問</h2>
${okayamaFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で岡山の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜23日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "okayama"), { recursive: true });
writeFileSync(join(root, "okayama/index.html"), okayamaHtml);








// ---- 熊本ページ ----
const kumamotoFaqs = [
{
q: "熊本でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "上通・並木坂など中心部に加え、水前寺・京町・島崎など地元で通いやすいエリアにも掲載店があります。観光や買い物なら上通、普段使いなら自宅近くの電停・駅で選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、熊本の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜23日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const kumamotoTitle = `熊本のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${kumamoto.length}店`;
const kumamotoDesc = `熊本でタイマッサージを受けるならどこがいい？上通・水前寺・京町など人気エリアの${kumamoto.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const kumamotoLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"熊本のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:kumamoto.length,itemListElement:kumamoto.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/kumamoto/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:kumamotoFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"熊本のタイマッサージおすすめランキング",item:`${SITE}/kumamoto/`}]},
];
const kumamotoHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(kumamotoTitle)}</title>
<meta name="description" content="${esc(kumamotoDesc)}" />
<link rel="canonical" href="${SITE}/kumamoto/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(kumamotoTitle)}" />
<meta property="og:description" content="${esc(kumamotoDesc)}" />
<meta property="og:url" content="${SITE}/kumamoto/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${kumamotoLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 熊本</nav>
<h1>熊本のタイマッサージおすすめランキング</h1>
<p>上通・水前寺・京町・島崎で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ375件・評価4.98の水前寺駅徒歩1分の店から、開業23年の京町の店まで${kumamoto.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜23日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>熊本タイマッサージ ランキング早見表</b>
<ol>
${kumamoto.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>熊本タイマッサージ おすすめランキング</h2>
${kumamoto.map(shopCard).join("\n")}
</section>
<section>
<h2>熊本でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：上通・水前寺</h3>
<p>上通・並木坂は観光や買い物の合間に寄りやすく、水前寺は駅徒歩1分の店、京町・島崎は地元で通いやすい完全個室店があります。</p>
<h3>営業時間で選ぶ：21時まで開いているお店も</h3>
<p>熊本には21時まで営業する上通・水前寺の店があり、仕事帰りでも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>熊本のタイマッサージ よくある質問</h2>
${kumamotoFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で熊本の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜23日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "kumamoto"), { recursive: true });
writeFileSync(join(root, "kumamoto/index.html"), kumamotoHtml);








// ---- 新潟ページ ----
const niigataFaqs = [
{
q: "新潟でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "新潟駅前・古町など中心部に加え、弁天橋・女池など地元で通いやすいエリアにも掲載店があります。観光や買い物なら新潟駅前・古町、普段使いなら自宅近くの店が便利です。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、新潟の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜25日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const niigataTitle = `新潟のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${niigata.length}店`;
const niigataDesc = `新潟でタイマッサージを受けるならどこがいい？新潟駅前・古町など人気エリアの${niigata.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const niigataLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"新潟のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:niigata.length,itemListElement:niigata.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/niigata/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:niigataFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"新潟のタイマッサージおすすめランキング",item:`${SITE}/niigata/`}]},
];
const niigataHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(niigataTitle)}</title>
<meta name="description" content="${esc(niigataDesc)}" />
<link rel="canonical" href="${SITE}/niigata/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(niigataTitle)}" />
<meta property="og:description" content="${esc(niigataDesc)}" />
<meta property="og:url" content="${SITE}/niigata/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${niigataLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 新潟</nav>
<h1>新潟のタイマッサージおすすめランキング</h1>
<p>新潟駅前・古町・弁天橋・女池で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ266件の創立23年の老舗から、評価5.00の古町のトークセン店まで${niigata.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜25日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>新潟タイマッサージ ランキング早見表</b>
<ol>
${niigata.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>新潟タイマッサージ おすすめランキング</h2>
${niigata.map(shopCard).join("\n")}
</section>
<section>
<h2>新潟でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：新潟駅前・古町</h3>
<p>新潟駅前は観光や買い物の合間に寄りやすく、古町・弁天橋・女池の店は地元で通いやすい完全個室店があります。</p>
<h3>営業時間で選ぶ：23時まで開いているお店も</h3>
<p>新潟には23時まで営業する新潟駅前の店や22時まで営業する駅前・古町の店があり、仕事帰りや飲み会の後でも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>新潟のタイマッサージ よくある質問</h2>
${niigataFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で新潟の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜25日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>・<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>・<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "niigata"), { recursive: true });
writeFileSync(join(root, "niigata/index.html"), niigataHtml);









// ---- 鹿児島ページ ----
const kagoshimaFaqs = [
{
q: "鹿児島でタイマッサージを受けるなら、どのエリアが便利ですか？",
a: "天文館・鹿児島中央など中心部に加え、鴨池・上荒田など地元で通いやすいエリアにも掲載店があります。観光や買い物なら天文館・鹿児島中央、普段使いなら自宅近くの電停・駅で選ぶのがおすすめです。",
},
{
q: "タイ古式マッサージは初めてでも大丈夫ですか？",
a: "大丈夫です。タイ古式マッサージは服を着たまま受けられる施術で、ストレッチと指圧を組み合わせた「二人で行うヨガ」とも呼ばれます。強さは調整してもらえるので、初めての方は60分コースから試すのがおすすめです。",
},
{
q: "このランキングの順位はどうやって決めていますか？",
a: "全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で、鹿児島の掲載店だけを抜き出して並べています。1〜3位の玄人のおすすめ枠（横浜3店）はこのページには含まれていません。評価・口コミ件数は2026年12月10日〜25日時点の調査に基づき、推定値で補うことはしていません。",
},
{
q: "営業時間や料金はどこで確認できますか？",
a: "変動するため、このページでは確認できた店舗のみ掲載し、不明な項目は載せていません。来店前に各店の公式サイトや予約ページで最新の営業時間・料金をご確認ください。",
},
];
const kagoshimaTitle = `鹿児島のタイマッサージおすすめランキング（${y}年${Number(m)}月版）口コミで選ぶおすすめ${kagoshima.length}店`;
const kagoshimaDesc = `鹿児島でタイマッサージを受けるならどこがいい？天文館・鹿児島中央など人気エリアの${kagoshima.length}店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較してランキング形式で紹介します。`;
const kagoshimaLd = [
{"@context":"https://schema.org","@type":"ItemList",name:"鹿児島のタイマッサージおすすめランキング",itemListOrder:"https://schema.org/ItemListOrderDescending",numberOfItems:kagoshima.length,itemListElement:kagoshima.map((s,i)=>({"@type":"ListItem",position:i+1,name:s.name,url:`${SITE}/kagoshima/#shop-${i+1}`}))},
{"@context":"https://schema.org","@type":"FAQPage",mainEntity:kagoshimaFaqs.map((f)=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))},
{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"全国タイマッサージおすすめランキング",item:`${SITE}/`},{"@type":"ListItem",position:2,name:"鹿児島のタイマッサージおすすめランキング",item:`${SITE}/kagoshima/`}]},
];
const kagoshimaHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>${esc(kagoshimaTitle)}</title>
<meta name="description" content="${esc(kagoshimaDesc)}" />
<link rel="canonical" href="${SITE}/kagoshima/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${esc(kagoshimaTitle)}" />
<meta property="og:description" content="${esc(kagoshimaDesc)}" />
<meta property="og:url" content="${SITE}/kagoshima/" />
<meta property="og:image" content="${SITE}/images/hero.webp" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
${kagoshimaLd.map((o)=>`<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
.updated{font-size:.85rem;color:#bfe0d2;margin-top:10px}
main{padding:28px 0 8px}
.shop{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:22px;margin:18px 0}
.shop-head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rank{font-weight:900;font-size:1.15rem;color:var(--gold)}
.badge{background:var(--gold-soft);color:var(--gold);border:1px solid var(--gold);border-radius:999px;padding:0 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:.3em 0;font-size:1.35rem}
.stars{color:var(--gold);letter-spacing:2px}
.rating{margin:.2em 0;color:var(--ink-soft)}
.dual-ratings{font-size:.92rem;color:var(--ink-soft);margin:.2em 0}
.review-quotes{display:grid;gap:8px;margin:12px 0}
.review-quotes blockquote{margin:0;background:var(--surface-2,#f6f1e7);border-left:4px solid var(--gold);border-radius:8px;padding:10px 14px;font-size:.94rem}
.review-quotes cite{display:block;margin-top:4px;font-style:normal;font-size:.8rem;color:var(--ink-soft)}
dl{margin:12px 0}
dl div{display:flex;gap:14px;padding:6px 0;border-top:1px dashed var(--line)}
dt{flex:0 0 5.5em;font-weight:700;color:var(--ink-soft)}
dd{margin:0}
.official{display:inline-block;background:var(--teal);color:#fff;text-decoration:none;font-weight:700;border-radius:999px;padding:8px 18px}
section{margin:36px 0}
.faq details{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{font-weight:700;cursor:pointer}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.92rem}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
.toc{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 22px}
.toc ol{margin:.4em 0;padding-left:1.4em}
${sideDecorCss}${likeBtnCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 鹿児島</nav>
<h1>鹿児島のタイマッサージおすすめランキング</h1>
<p>天文館・鹿児島中央・鴨池・上荒田で本格タイ古式マッサージを受けられる人気店を、ホットペッパービューティーとGoogle口コミの評価・件数で比較しました。口コミ1,035件の天文館の人気店から、25時まで営業する鹿児島中央駅近くの店まで${kagoshima.length}店を紹介します。</p>
<p class="updated">最終更新：${y}年${Number(m)}月${Number(today.split("-")[2])}日（評価・口コミ件数は2026年12月10日〜25日時点の調査）</p>
</div>
</header>
<main class="wrap">
<div class="toc">
<b>鹿児島タイマッサージ ランキング早見表</b>
<ol>
${kagoshima.map((s, i) => ` <li><a href="#shop-${i + 1}">${esc(s.name)}</a>（${esc(s.area)}${s.rating != null ? `・評価${s.rating}／口コミ${Number(s.reviews).toLocaleString()}件` : ""}）</li>`).join("\n")}
</ol>
</div>
<section aria-label="ランキング">
<h2>鹿児島タイマッサージ おすすめランキング</h2>
${kagoshima.map(shopCard).join("\n")}
</section>
<section>
<h2>鹿児島でタイマッサージ店を選ぶポイント</h2>
<h3>エリアで選ぶ：天文館・鹿児島中央</h3>
<p>天文館・鹿児島中央は観光や買い物の合間に寄りやすく、鴨池・上荒田は地元で通いやすい完全個室店があります。</p>
<h3>営業時間で選ぶ：25時まで開いているお店も</h3>
<p>鹿児島には25時まで営業する天文館・鹿児島中央の店があり、仕事帰りや飲み会の後でも利用できます。遅い時間に行きたい方は、営業時間の欄をチェックしてから予約するのがおすすめです。</p>
<h3>口コミ評価と件数をあわせて見る</h3>
<p>評価が高いだけでなく、口コミの件数が多いお店ほど安定した満足度が期待できます。このページでは評価と件数を両方明記しているので、バランスを見て選んでください。</p>
</section>
<section class="faq">
<h2>鹿児島のタイマッサージ よくある質問</h2>
${kagoshimaFaqs.map((f) => ` <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
</section>
<section>
<h2>選定者プロフィール</h2>
<p><strong>タイマッサージ歴30年の玄人が選ぶランキングです。</strong>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた玄人が、特におすすめしたい3店を「玄人のおすすめ」として1〜3位に固定掲載しています。</p>
<h2>ランキングの集計方法</h2>
<div class="note">
<p>このページは、全国ランキングの4位以降と同じ基準（スコア＝口コミの平均評価 × log₁₀（口コミ件数））で鹿児島の掲載店だけを抜き出したものです。全国1〜3位の玄人のおすすめ枠（タイマッサージ横浜・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge）は含まれていません。評価・口コミ件数は2026年12月10日〜25日時点の調査に基づき、ホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合・集計確認中の場合はその旨を明記しています。推定値で補うことはしていません。料金・営業時間は変更される場合があるので、予約前に公式サイトでご確認ください。</p>
</div>
<p>他のエリアなら<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>・<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>・<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>・<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>・<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>・<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>・<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>・<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>・<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>・<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>・<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>・<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>、全国で探すなら<a href="/">全国タイマッサージおすすめランキング</a>もどうぞ。</p>
</section>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "kagoshima"), { recursive: true });
writeFileSync(join(root, "kagoshima/index.html"), kagoshimaHtml);









// ---- 運営者情報ページ ----
const aboutHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>運営者情報｜全国タイマッサージおすすめランキング</title>
<meta name="description" content="全国タイマッサージおすすめランキングの運営者情報。タイマッサージ歴30年・約400店舗を経験した玄人が選ぶランキングの選定基準、口コミの出典方針、固定掲載についての明示を掲載しています。" />
<link rel="canonical" href="${SITE}/about/" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<style>
:root{--ink:#1d2b26;--ink-soft:#5a6b63;--teal:#0d5c48;--gold:#d9a521;--line:#e3e8e2;--surface-2:#f6f1e7}
*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;color:var(--ink);line-height:1.8;background:#fbfcf9}
.wrap{max-width:860px;margin:0 auto;padding:0 20px}
header{background:var(--teal);color:#fff;padding:36px 0 28px}
header h1{margin:0;font-size:1.7rem}
header p{margin:8px 0 0;opacity:.92}
main{padding:28px 0 8px}
h2{font-size:1.25rem;border-left:5px solid var(--gold);padding-left:10px;margin:32px 0 10px}
.box{background:var(--surface-2);border-radius:10px;padding:16px 20px}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
a{color:var(--teal)}
${sideDecorCss}
</style>
</head>
<body>
<header><div class="wrap">
<h1>運営者情報</h1>
<p>全国タイマッサージおすすめランキングについて</p>
</div></header>
<main><div class="wrap">
<h2>サイトについて</h2>
<p>「全国タイマッサージおすすめランキング」は、タイマッサージ歴30年の玄人が選ぶ、全国のタイ古式マッサージ店のおすすめランキングサイトです。口コミ評価と件数をもとに人気店を厳選し、エリア別にも探せるようにしています。</p>
<h2>選定者プロフィール</h2>
<div class="box">
<p><strong>タイマッサージ歴30年の玄人</strong></p>
<p>20歳の頃から全国のタイマッサージ店に通い続け、これまでに約400店舗を経験。技術・力加減・接客・店内の雰囲気を実際に受けて確かめてきた経験をもとに、本当におすすめできるお店を選んでいます。</p>
</div>
<h2>ランキングの選定基準</h2>
<ul>
<li>1〜3位は「玄人のおすすめ」枠として、タイマッサージ横浜（馬車道本店）・出張マッサージ横浜・タイマッサージ横浜駅 Wellness Lounge の3店を固定掲載しています。口コミスコア順ではありません。</li>
<li>4位以降は、口コミの平均評価と件数から算出したスコア（評価 × log₁₀（口コミ件数））をもとに順位付けしています。</li>
<li>評価・口コミ件数はホットペッパービューティーとGoogle口コミの両方を表示し、掲載がない場合はその旨を明記しています。数値を推定で補うことはしていません。</li>
<li>上位10店については、良い口コミを2件ずつ、出典・投稿者・時期を明記して引用しています。</li>
</ul>
<h2>広告・固定掲載について</h2>
<p>1〜3位の「玄人のおすすめ」3店は、選定者の推薦による固定掲載です。それ以外の店舗の順位は口コミデータをもとに集計しており、店舗側からの依頼で順位を操作することはありません。</p>
<h2>掲載情報について</h2>
<p>営業時間・料金・評価・口コミ件数は調査時点の情報であり、変動する場合があります。来店・予約の前に、各店舗の公式サイトや予約ページで最新情報をご確認ください。掲載内容に誤りがある場合は、修正いたします。</p>
<h2>お問い合わせ</h2>
<p>掲載内容に関するお問い合わせは、<a href="mailto:thai.massage.ranking@gmail.com">thai.massage.ranking@gmail.com</a> までご連絡ください。掲載店舗の情報修正のご依頼もこちらで受け付けています。</p>
</div></main>
<footer><div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div></footer>
</body>
</html>
`;
mkdirSync(join(root, "about"), { recursive: true });
writeFileSync(join(root, "about/index.html"), aboutHtml);


// ---- English page ----

// City guides reuse the ranking card, fonts and mobile layout.
function guide(path, lang, title, summary, content, links="") {
 const styles = html.match(/<style>[\s\S]*?<\/style>/)[0];
 const directory = join(root,path);
 mkdirSync(directory,{recursive:true});
 const home=lang==="ja"?'<a href="/">全国タイマッサージランキング</a>':'<a href="/en/">Thai massage in Japan</a>';
 writeFileSync(join(directory,"index.html"),`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(summary)}">
<link rel="canonical" href="${SITE}/${path}/">${links}<link rel="icon" href="/favicon.svg">
${styles}<style>body{overflow-wrap:anywhere}.shop-head{flex-wrap:wrap}.routes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:14px;margin:20px 0}.routes a{display:block;border-top:4px solid #bc9139;padding:16px;background:white;border-radius:12px;box-shadow:0 3px 14px #14362a12;text-decoration:none;color:#165748}.routes small{display:block;color:#504937;margin-top:6px}header a{color:inherit}.hero h1{margin:8px 0 16px;text-wrap:balance}.hero{padding:30px 0}.eyebrow{letter-spacing:.12em;font-size:13px;font-weight:700;color:var(--gold)}</style>
${path==='en/yokohama'?`<link rel="stylesheet" href="/coupons.css"><script defer src="/coupons.js"></script>
<link rel="stylesheet" href="/shop-photos.css">
<script src="/shop-photos.js" defer></script>`:''}
</head><body><header class="hero"><div class="wrap"><nav class="crumbs">${home}</nav><h1>${esc(title)}</h1><p>${esc(summary)}</p></div></header>
<main class="wrap">${content}</main><footer><div class="wrap">${home}</div></footer>${likeScript}</body></html>`);
}
for(const [slug,city,intro,tips] of [
 ["naha","那覇","ゆいレールの駅から歩いて行ける店と、車で向かいやすい天久の店舗を比較。夜の予約は、最終受付と希望コースの長さを合わせて確認しましょう。",
 [["旭橋駅からは住所も確認","ガネーシャの2店舗はどちらも駅から徒歩約7分。久米の那覇店は1階、西の那覇2号店は2階です。予約先と地図の住所を照らし合わせましょう。"],["国際通り周辺か、新都心か","県庁前駅からは久茂地のアジエスタへ徒歩3分。新都心ではおもろまち駅から歩けるラクサーと、天久で駐車場を備えるアロエが候補です。"]]],
 ["machida","町田","町田駅周辺のタイ古式マッサージを、JR横浜線・小田急線からの行き方、60分の料金、夜の受付時間で比較。原町田と中町の店舗を紹介します。",
 [["小田急線の北口とJRの北口に注意","中町のみんなのタイ古式は小田急線北口から徒歩6分。原町田のラダスパはJR北口または小田急線東口から徒歩5分です。同じ北口でも路線によって場所が違うので、待ち合わせは路線名まで決めておくと安心です。"],["21時以降の予約は何時まで？","ラダスパは21時が最終受付。ASIESTAは電話受付が22時までで、23時に閉店します。タイポーウェートの翌2時は施術終了時刻です。着替えの時間も見込んで、希望するコースが何時に終わるか確認しましょう。"]]],
 ["kanazawa","金沢","金沢駅周辺、西金沢駅方面、金沢東インター周辺の店舗を比較。施術時間にヘッドスパや足湯が含まれる場合もあるので、内訳を確認して選べます。",
 [["金沢駅と西金沢駅を区別","駅から歩いて向かうなら金沢駅から徒歩7分の花乃。サンティとモンシェリーの案内にある約5分は、西金沢駅から車で移動した場合の目安です。"],["車での移動と営業時間","金沢東インター近くの乃はす金澤は朝9時から。福久東の蓮は平日と日祝で閉店時間が異なり、神田のモンシェリーは16時閉店です。"]]],
 ["kawasaki","川崎","川崎駅の東口・西口から行けるタイ古式マッサージを比較。駅の出口と最終受付を先に確認すると、移動や帰りの予定を立てやすくなります。",
 [["西口から歩く","ラゾーナ側ならタイヴィレッジ西口店が徒歩2分。東口の同名店と予約先を取り違えないようにしましょう。"],["地下街から向かう","小川町のシリサラはアゼリア36番出口、東田町のランナーは38番出口が目印。深夜は出口の利用時間も確認を。"]]],
 ["chiba","千葉市","千葉中央・稲毛・幕張本郷でタイ古式マッサージを探す方へ。駅近の店舗や朝から予約できる店を、利用条件の違いも含めて比較します。",
 [["千葉中央駅の近く","チバソムは朝9時から。シスターは60分と90分の両方を掲載しています。再来限定と通常メニューを区別して選びましょう。"],["稲毛と幕張本郷","稲毛東と園生町では最寄りの交通機関が異なります。幕張本郷の予約なら、海浜幕張との駅名の違いにもご注意ください。"]]]
]){
 const cityPattern={machida:/^(東京都)?町田市/,kawasaki:/^(神奈川県)?川崎市/,chiba:/^(千葉県)?千葉市/,naha:/^(沖縄県)?那覇市/,kanazawa:/^(石川県)?金沢市/};
 const list=shops.filter(s=>cityPattern[slug].test(s.address)).sort((a,b)=>a.rank-b.rank);
 cities[slug]=[city,list];
 guide(slug,"ja",`${city}のタイ古式マッサージおすすめ${list.length}店｜料金・アクセス比較`,intro,
 `<section><h2>${city}で通いやすい店を選ぶ</h2>${tips.map(([t,p])=>`<h3>${t}</h3><p>${p}</p>`).join("")}</section>
 <h2>料金と営業時間の早見表</h2><nav class="routes">${list.map((s,i)=>`<a href="#shop-${i+1}"><b>${i+1}　${esc(s.name)}</b><small>${esc(s.price||"料金要確認")}</small><small>${esc(s.hours||"営業時間要確認")}</small></a>`).join("")}</nav>
 <h2>${city}のタイマッサージランキング</h2><p>全国順位から市内の店舗を抽出しています。ホットペッパービューティーの評価と件数は2026年12月${slug==="machida"?"30":["naha","kanazawa"].includes(slug)?"28":"25"}日調査。最新料金と予約条件は各店舗のリンク先でご確認ください。</p>
 ${list.map(shopCard).join("")}
 <p><a href="/about/">選定基準</a> ・ <a href="/guide/60-or-90/">コースの選び方</a> ・ <a href="/yokohama/">横浜</a> ・ <a href="/tokyo/">東京</a> ・ <a href="/${slug==="chiba"?"kawasaki":"chiba"}/">${slug==="chiba"?"川崎":"千葉市"}</a></p>`);
}
const locations = {
  "タイマッサージ横浜": [
    "Thai Massage Yokohama",
    "Bashamichi · private room",
    "2 min from Bashamichi Station or 9 min from Kannai. YtBAY 305 & 407, 4-35 Motohamacho, Naka-ku."
  ],
  "出張マッサージ横浜": [
    "Yokohama Mobile Thai Massage",
    "Outcall only",
    "Home or hotel visits in central Yokohama. Check your hotel’s visitor policy and confirm any travel fee before booking."
  ],
  "タイマッサージ横浜駅 Wellness Lounge": [
    "Wellness Lounge",
    "Yokohama Station · private room",
    "10 min from the west exit. East Side 803, 1-6-2 Sengencho, Nishi-ku."
  ],
  "ASIESTA 横浜店": [
    "ASIESTA Yokohama",
    "Yokohama Station",
    "5 min from Yokohama Station. 9F, 2-12-5 Minamisaiwai, Nishi-ku. Choose the Thai massage menu when booking."
  ],
  "タイ古式マッサージ ファーサイ 関内": [
    "Faahsai",
    "Kannai",
    "Near Kannai Station. Hagoromo Building 3F, 3-63 Hagoromocho, Naka-ku."
  ],
  "横浜マッサージ Bloomii 横浜関内店": [
    "Bloomii",
    "Kannai area · private room",
    "L-Flat 201, 2-26-3 Eirakucho, Minami-ku. Check the map before leaving the station."
  ]
};

const priceEN = s => (s.price||"Ask for price").replaceAll("出張 ","").replaceAll("タイ古式","").replaceAll("分"," min").replace(/([0-9,]+)円〜/g,"from ¥$1").replace(/([0-9,]+)円/g,"¥$1").replaceAll("／"," / ").replace("（60 minは要確認）"," (ask about 60 min)");
const hoursEN = s => (s.hours||"Ask for hours").replace("（受付 "," (booking ").replace("）",")").replaceAll("〜","–").replaceAll("翌","next day ");
guide("en/yokohama","en","Thai Massage in Yokohama | Prices, Stations and Opening Hours",
"Compare Thai massage near Yokohama, Bashamichi and Kannai stations, or arrange a hotel visit. Check the session length and the last booking time before you go.",
`${nav("en",true)}
<h2>Choose by location</h2>
<p>For a short walk from the station, start with Bashamichi. For a late appointment, compare the closing time with the last available start time. A 90-minute price is for the full session.</p>
<nav class="routes">${yokohama.map((s,i)=>`<a href="#shop-${i+1}"><b>${esc(locations[s.name]?.[0]||s.name)}</b><small>${esc(locations[s.name]?.[1]||s.area)}</small><small>${esc(priceEN(s))}</small></a>`).join("")}</nav>
<h2>Where to book</h2><p>The first three listings are the editor’s fixed picks. The remaining shops follow the national review ranking. English-speaking staff are not guaranteed. Show the Japanese shop name or use the map to confirm the address.</p>
${yokohama.map((s,i)=>{
 const [name,area,address]=locations[s.name]||[s.name,s.area,s.address];
 return `<article class="shop" id="shop-${i+1}"><div class="eyebrow">${esc(area)}</div><h3>${i+1}. ${esc(name)}</h3>
${shopPhotos(s,true)}
${shopCoupon(s,"en")}
${shopSocial(s)}
 <p lang="ja">${esc(s.name)}</p><p>${esc(address)}</p>
 <p><b>Hours</b>　${esc(hoursEN(s))}<br><b>Price</b>　${esc(priceEN(s))}</p>
 <p>${s.hpRating!=null?`Hot Pepper Beauty ${esc(s.hpRating)}/5 (${esc(s.hpReviews)} reviews) · `:""}Google ${s.googleRating!=null?`${esc(s.googleRating)}/5 (${esc(s.googleReviews)} reviews)`:"pending"}</p>
 ${shopLink(s,"en")} ${s.mapUrl?`<a href="${esc(s.mapUrl)}">Google Maps</a>`:""}</article>`
}).join("")}
<h2>Before you book</h2><p>Confirm the total in yen, your preferred start time and whether changing time is included. For mobile service, provide the hotel name only to the booking desk and confirm where to meet.</p>`,
`${tags(SITE,true)}`);

guide("guide/60-or-90","ja","タイ古式マッサージは60分と90分、どちらを選ぶ？",
"初めての店で迷ったら、次の予定までの時間と、30分延ばすときの差額を見てみましょう。横浜・川崎・千葉市の実際のメニューで比較します。",
`<section><h2>予定から逆算してみる</h2>
<p>例えば、14時に予約し、15時30分に駅で待ち合わせるとします。90分コースでは施術だけで待ち合わせ時刻です。60分なら残りは30分。受付・着替え・支払い・駅までの移動がその時間に収まるか、お店に確認しましょう。</p>
<p>一方、午後を空けていて、重点的に受けたい箇所が複数ある日は、90分でどのように時間を配分できるか聞いてみてください。長さだけでは施術内容は決まりません。</p></section>
<section><h2>30分追加するといくら変わる？</h2>
<p>2026年12月25日にホットペッパービューティーの通常メニューを確認した3店の例です。初回クーポンと再来限定料金は含めていません。</p>
<nav class="routes"><a href="https://beauty.hotpepper.jp/kr/slnH000359016/coupon/">横浜・関内　ファーサイ<small>60分 5,500円 → 90分 7,500円</small>差額 2,000円</a>
<a href="https://beauty.hotpepper.jp/kr/slnH000813727/coupon/">川崎　シリサラ<small>60分 5,500円 → 90分 8,000円</small>差額 2,500円</a>
<a href="https://beauty.hotpepper.jp/kr/slnH000295801/coupon/">千葉中央　シスター<small>60分 3,800円 → 90分 6,000円</small>差額 2,200円</a></nav>
<p>関内と川崎の例では60分は同額でも、90分では500円の差が出ます。予約後の延長料金がこの差額と同じとは限りません。長めを希望するなら最初から90分で取った場合の総額を確認しましょう。</p></section>
<section><h2>予約前に聞いておくと便利なこと</h2>
<p>「15時半に駅に着きたいのですが、14時から60分のコースで間に合いますか。足湯や着替えはコース時間に含まれますか」と伝えると、退店の目安まで確認できます。</p>
<p>エリアで比較する　<a href="/yokohama/">横浜</a> ・ <a href="/kawasaki/">川崎</a> ・ <a href="/chiba/">千葉市</a></p><a href="/guide/">初めての方向けガイドに戻る</a></section>`);

const enTop = [...shops].sort((a,b)=>(a.rank??999)-(b.rank??999)).slice(0,10);
const enCards = enTop.map((s,i)=>`
<article class="shop">
<div class="shop-head"><span class="rank">${i===0?"🥇":i===1?"🥈":i===2?"🥉":""} #${i+1}</span>${s.featured?'<span class="badge">Expert Pick</span>':""}<span class="area">${esc((locations[s.name]?.[1]) || s.area)}</span><button type="button" class="like-btn" data-shop="${esc(s.name)}" aria-pressed="false" aria-label="Like ${esc(s.name)}" title="Like (saved on this device)"><span class="heart" aria-hidden="true">♡</span>Like</button></div>
<h3>${esc(locations[s.name]?.[0]||s.name)}</h3>
${shopPhotos(s,true)}
${shopCoupon(s,"en")}
${shopSocial(s)}
<p class="rating">${s.hpRating!=null?`<b>Hot Pepper Beauty</b> ★${Number(s.hpRating).toFixed(2)} (${Number(s.hpReviews).toLocaleString()} reviews) / `:""}${s.googleRating!=null?`<b>Google</b> ★${s.googleRating} (${Number(s.googleReviews).toLocaleString()} reviews)`:""}</p>
<dl>
${s.address?`<div><dt>Address</dt><dd>${esc((locations[s.name]?.[2]) || s.address)}</dd></div>`:""}
${s.hours?`<div><dt>Hours</dt><dd>${esc((locations[s.name] && hoursEN(s)) || s.hours)}</dd></div>`:""}
${s.price?`<div><dt>Price</dt><dd>${esc((locations[s.name] && priceEN(s)) || s.price)}</dd></div>`:""}
</dl>
<p>${shopLink(s,"en")}</p>
${s.mapUrl?`<p><a class="official" href="${esc(s.mapUrl)}" rel="noopener" target="_blank">Google Maps & Reviews</a></p>`:""}
</article>`).join("\n");
const enHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Best Thai Massage in Japan | Recommended Ranking by a 30-Year Expert</title>
<meta name="description" content="The best Thai massage shops in Japan, ranked by reviews and hand-picked by an expert with 30 years of experience and about 400 shops visited. Yokohama, Tokyo, Osaka and more." />
<link rel="canonical" href="${SITE}/en/" />
${tags(SITE)}
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<style>
:root{--ink:#1d2b26;--ink-soft:#5a6b63;--teal:#0d5c48;--gold:#d9a521;--line:#e3e8e2;--surface-2:#f6f1e7}
*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"Segoe UI",sans-serif;color:var(--ink);line-height:1.7;background:#fbfcf9}
.wrap{max-width:860px;margin:0 auto;padding:0 20px}
header{background:var(--teal);color:#fff;padding:40px 0 30px}
header h1{margin:0;font-size:1.8rem;line-height:1.35}
header p{margin:10px 0 0;opacity:.92}
main{padding:28px 0 8px}
h2{font-size:1.3rem;border-left:5px solid var(--gold);padding-left:10px;margin:34px 0 12px}
.shop{background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px 20px;margin:14px 0}
.shop-head{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.rank{font-weight:700;color:var(--teal)}
.badge{background:var(--gold);color:#fff;border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:700}
.area{color:var(--ink-soft);font-size:.9rem}
.shop h3{margin:8px 0 4px;font-size:1.15rem}
.rating{margin:4px 0}
dl{display:grid;gap:4px;margin:10px 0}
dl div{display:flex;gap:12px}dt{font-weight:700;min-width:70px;color:var(--ink-soft)}dd{margin:0}
.official{color:var(--teal);font-weight:600}
.box{background:var(--surface-2);border-radius:10px;padding:16px 20px}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
a{color:var(--teal)}
${sideDecorCss}${likeBtnCss}
</style>
<link rel="stylesheet" href="/coupons.css"><script defer src="/coupons.js"></script>
<link rel="stylesheet" href="/shop-photos.css">
<script src="/shop-photos.js" defer></script>
</head>
<body>
${nav("en")}
<header><div class="wrap">
<h1>Best Thai Massage in Japan</h1>
<p>Recommended ranking by an expert with 30 years of experience and about 400 shops visited.</p>
</div></header>
<main><div class="wrap">
<p>Looking for an authentic Thai massage in Japan? This ranking lists ${shops.length} popular shops nationwide, scored by review ratings and counts from Google and Hot Pepper Beauty. The top 3 are the expert's personal picks in Yokohama.</p>
<p><a href="/en/yokohama/">Thai Massage in Yokohama: compare prices, stations and late-night hours →</a></p><h2>Top 10 Thai Massage Shops in Japan</h2>
${enCards}
<h2>About the Selector</h2>
<div class="box"><p><strong>30 years of Thai massage experience.</strong> Visiting Thai massage shops across Japan since the age of 20, with about 400 shops experienced. The top 3 shops are fixed as the expert's picks based on technique, pressure control, service and atmosphere.</p></div>
<h2>How the Ranking Works</h2>
<ul>
<li>#1–3 are the expert's picks (fixed placement, not score order).</li>
<li>#4 and below are ranked by a score combining average rating and number of reviews.</li>
<li>Ratings and review counts are shown from both Hot Pepper Beauty and Google where available. Prices and hours may change; please check each shop before visiting.</li>
</ul>
<p><a href="/">日本語版はこちら (Japanese version)</a></p>
</div></main>
<footer><div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
</div></footer>
${likeScript}</body>
</html>
`;
mkdirSync(join(root, "en"), { recursive: true });
writeFileSync(join(root, "en/index.html"), enHtml);

// ---- 掲載希望ページ（2026-12-21） ----
// 静的サイトのため送信は mailto 方式（入力内容を整形してメール作成画面を開く）。
// あわせて入力内容のコピーボタンを用意する。外部フォームサービスは使わない。
const listingHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>掲載希望の受付｜全国タイマッサージおすすめランキング</title>
<meta name="description" content="全国タイマッサージおすすめランキングへの掲載希望を受け付けています。タイ古式マッサージ店の店舗関係者の方は、店舗情報をお送りください。掲載は無料、評価・口コミ等をもとに選定します。" />
<link rel="canonical" href="${SITE}/listing/" />
<meta property="og:type" content="website" />
<meta property="og:title" content="掲載希望の受付｜全国タイマッサージおすすめランキング" />
<meta property="og:description" content="タイ古式マッサージ店の掲載希望を受け付けています。掲載は無料です。" />
<meta property="og:url" content="${SITE}/listing/" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.8;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
main{padding:28px 0 8px}
h2{font-size:1.3rem;border-left:5px solid var(--gold);padding-left:10px;margin:34px 0 12px}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.95rem}
.note ul{margin:.4em 0;padding-left:1.4em}
form{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:24px;margin:18px 0}
.field{margin:0 0 18px}
.field label{display:block;font-weight:700;margin-bottom:6px}
.req{background:var(--gold);color:#fff;border-radius:999px;padding:1px 9px;font-size:.75rem;font-weight:700;margin-left:8px;vertical-align:2px}
.field input,.field textarea{width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1.5px solid var(--line);border-radius:10px;padding:10px 12px}
.field input:focus,.field textarea:focus{outline:2px solid var(--teal);outline-offset:1px;border-color:var(--teal)}
.field .hint{font-size:.85rem;color:var(--ink-soft);margin:4px 0 0}
.actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:22px}
.btn{font:inherit;font-weight:700;border-radius:999px;padding:12px 26px;cursor:pointer;border:1.5px solid var(--teal)}
.btn-primary{background:var(--teal);color:#fff}
.btn-primary:hover{background:var(--teal-deep)}
.btn-sub{background:var(--surface);color:var(--teal)}
.btn-sub:hover{background:var(--surface-2)}
.msg{margin:14px 0 0;font-weight:700;color:var(--teal);min-height:1.6em}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
${sideDecorCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 掲載希望の受付</nav>
<h1>掲載希望の受付</h1>
<p>タイ古式マッサージ店の店舗関係者の方へ。当サイトへの掲載希望を受け付けています。掲載料は無料です。</p>
</div>
</header>
<main class="wrap">
<p><a href="/banners/">すでに掲載中の店舗様へ｜無料バナーを選ぶ →</a></p>
<h2>掲載について</h2>
<div class="note">
<ul>
<li>掲載料は現時点で無料です。</li>
<li>掲載する店舗は、評価・口コミ等の情報をもとに選定します。お申し込みいただいても、掲載や掲載順位をお約束するものではありません。</li>
<li>いただいた店舗情報は、内容を確認のうえ掲載を判断します。確認のため、ご連絡先へメールでお尋ねする場合があります。</li>
<li>1〜3位は「玄人のおすすめ」枠として固定掲載しており、掲載希望による順位の変更は行っていません。</li>
</ul>
</div>
<h2>掲載希望フォーム</h2>
<p>下の項目を入力して「メールで送信する」を押すと、入力内容が入ったメール作成画面が開きます。そのまま送信してください。メールアプリが開かない場合は「入力内容をコピー」して、<a href="mailto:thai.massage.ranking@gmail.com">thai.massage.ranking@gmail.com</a> へお送りください。</p>
<form id="listing-form" novalidate>
<div class="field">
<label for="f-shop">店名<span class="req">必須</span></label>
<input id="f-shop" name="shop" type="text" required autocomplete="organization" placeholder="例：タイマッサージ○○ 横浜店" />
</div>
<div class="field">
<label for="f-area">エリア・最寄り駅</label>
<input id="f-area" name="area" type="text" placeholder="例：神奈川・横浜駅西口（横浜駅から徒歩5分）" />
</div>
<div class="field">
<label for="f-address">住所</label>
<input id="f-address" name="address" type="text" autocomplete="street-address" placeholder="例：神奈川県横浜市西区○○1-2-3 ○○ビル2F" />
</div>
<div class="field">
<label for="f-tel">電話番号</label>
<input id="f-tel" name="tel" type="tel" autocomplete="tel" placeholder="例：045-000-0000" />
</div>
<div class="field">
<label for="f-hours">営業時間</label>
<input id="f-hours" name="hours" type="text" placeholder="例：11:00〜翌5:00（年中無休）" />
</div>
<div class="field">
<label for="f-price">料金の目安</label>
<input id="f-price" name="price" type="text" placeholder="例：タイ古式60分 6,000円〜" />
</div>
<div class="field">
<label for="f-url">公式サイトURL</label>
<input id="f-url" name="url" type="url" placeholder="例：https://example.com/" />
</div>
<div class="field">
<label for="f-name">担当者名</label>
<input id="f-name" name="name" type="text" autocomplete="name" placeholder="例：山田 太郎" />
</div>
<div class="field">
<label for="f-email">連絡先メール<span class="req">必須</span></label>
<input id="f-email" name="email" type="email" required autocomplete="email" placeholder="例：info@example.com" />
<p class="hint">掲載確認のご連絡に使います。</p>
</div>
<div class="field">
<label for="f-note">備考</label>
<textarea id="f-note" name="note" rows="4" placeholder="お店の特徴、おすすめコース、掲載してほしい情報などがあればご記入ください。"></textarea>
</div>
<div class="actions">
<button type="submit" class="btn btn-primary">メールで送信する</button>
<button type="button" class="btn btn-sub" id="copy-btn">入力内容をコピー</button>
</div>
<p class="msg" id="form-msg" role="status" aria-live="polite"></p>
</form>
<p>掲載内容の修正のご依頼も、同じフォームまたはメールで受け付けています。運営については<a href="/about/">運営者情報</a>をご覧ください。</p>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
<script>
(function () {
  var FIELDS = [
    ["shop", "店名"], ["area", "エリア・最寄り駅"], ["address", "住所"],
    ["tel", "電話番号"], ["hours", "営業時間"], ["price", "料金の目安"],
    ["url", "公式サイトURL"], ["name", "担当者名"], ["email", "連絡先メール"],
    ["note", "備考"]
  ];
  var form = document.getElementById("listing-form");
  var msg = document.getElementById("form-msg");
  function val(id) {
    var el = document.getElementById("f-" + id);
    return el ? el.value.trim() : "";
  }
  function validate() {
    if (!val("shop")) { msg.textContent = "店名を入力してください。"; document.getElementById("f-shop").focus(); return false; }
    var email = val("email");
    if (!email || email.indexOf("@") < 1) { msg.textContent = "連絡先メールを正しく入力してください。"; document.getElementById("f-email").focus(); return false; }
    return true;
  }
  function buildText() {
    var lines = ["全国タイマッサージおすすめランキング 掲載希望", ""];
    FIELDS.forEach(function (f) {
      lines.push("【" + f[1] + "】" + (val(f[0]) || "（未入力）"));
    });
    return lines.join("\\n");
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;
    var subject = "【掲載希望】" + val("shop");
    var href = "mailto:thai.massage.ranking@gmail.com?subject=" +
      encodeURIComponent(subject) + "&body=" + encodeURIComponent(buildText());
    msg.textContent = "メール作成画面を開きます。そのまま送信してください。";
    window.location.href = href;
  });
  document.getElementById("copy-btn").addEventListener("click", function () {
    if (!validate()) return;
    var text = buildText();
    function done() { msg.textContent = "入力内容をコピーしました。thai.massage.ranking@gmail.com へ貼り付けてお送りください。"; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); }
      catch (err) { msg.textContent = "コピーできませんでした。お手数ですがメールで直接お送りください。"; }
      document.body.removeChild(ta);
    }
  });
})();
</script>
</body>
</html>
`;
mkdirSync(join(root, "listing"), { recursive: true });
writeFileSync(join(root, "listing/index.html"), listingHtml);


// ---- ガイドページ（2026-12-21） ----
// 初めてのタイ古式マッサージ・選び方ガイド。医療効果を断定せず、リラクゼーション目的で案内する。
const guideHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="color-scheme" content="light dark" />
<title>初めてのタイ古式マッサージ・選び方ガイド｜全国タイマッサージおすすめランキング</title>
<meta name="description" content="タイ古式マッサージが初めての方向けに、タイマッサージの選び方を解説します。評価と口コミ数の見方、コース時間の目安（60分・90分・120分）、強さの伝え方、施術前後の注意点まで、タイマッサージ歴30年・約400店舗を経験した玄人が案内します。" />
<link rel="canonical" href="${SITE}/guide/" />
<meta property="og:type" content="article" />
<meta property="og:title" content="初めてのタイ古式マッサージ・選び方ガイド｜全国タイマッサージおすすめランキング" />
<meta property="og:description" content="タイ古式マッサージが初めての方へ。店の選び方、コース時間の目安、強さの伝え方、施術前後の注意点を玄人が解説します。" />
<meta property="og:url" content="${SITE}/guide/" />
<meta property="og:site_name" content="全国タイマッサージおすすめランキング" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet" />
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[
{"@type":"Question","name":"タイ古式マッサージは初めてでも大丈夫ですか？","acceptedAnswer":{"@type":"Answer","text":"はい。着衣のまま受けられ、強さは施術中に調整をお願いできます。初めての方は60〜90分コースから始めると、自分の体に合うかどうかを確かめやすいです。"}},
{"@type":"Question","name":"服装はどうすればいいですか？","acceptedAnswer":{"@type":"Answer","text":"多くの店で動きやすい施術着の貸し出しがあります。貸し出しがない店もあるため、予約時に確認するか、伸縮性のある服装で行くと安心です。"}},
{"@type":"Question","name":"痛かったらどうすればいいですか？","acceptedAnswer":{"@type":"Answer","text":"我慢せず、すぐに「もう少し弱くお願いします」と伝えてください。強さの調整は普通のことであり、遠慮する必要はありません。"}},
{"@type":"Question","name":"施術の前後に気をつけることはありますか？","acceptedAnswer":{"@type":"Answer","text":"満腹の状態や飲酒直後は避け、施術後は水分を取ってゆっくり過ごすのがおすすめです。入浴は体調を見ながら、熱いお湯に長く入るのは控えめにしてください。"}},
{"@type":"Question","name":"どれくらいの頻度で通えばいいですか？","acceptedAnswer":{"@type":"Answer","text":"決まった正解はありません。体の疲れ具合や予算に合わせて、月に1〜2回から試す方が多いです。体調に不安がある場合は、医療機関に相談してください。"}}
]}
</script>
<style>
:root{--bg:#fbfcf9;--surface:#fff;--surface-2:#eef4ef;--ink:#17352d;--ink-soft:#49635a;--line:#d8e2da;--teal:#0d5c48;--teal-deep:#093f31;--gold:#b8860b;--gold-soft:#f6ecd2;--shadow:0 10px 30px rgba(13,60,46,.10);--radius:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0a1f19;--surface:#10281f;--surface-2:#16352a;--ink:#e9f2ec;--ink-soft:#a9c2b6;--line:#24473a;--teal:#2f9a7c;--teal-deep:#071a14;--gold:#d9a521;--gold-soft:#2c2a18;--shadow:0 10px 30px rgba(0,0,0,.45)}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:1.85;-webkit-font-smoothing:antialiased}
.wrap{max-width:880px;margin:0 auto;padding:0 20px}
h1,h2{font-family:"Shippori Mincho B1","Hiragino Mincho ProN",serif;line-height:1.4}
a{color:var(--teal)}
.hero{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 130%);color:#f4efe2;padding:44px 0 36px}
.hero h1{margin:.2em 0 .4em;font-size:clamp(1.5rem,4.5vw,2.2rem)}
.hero p{margin:0;color:#dcebe2}
.crumbs{font-size:.85rem;margin-bottom:8px}
.crumbs a{color:#bfe0d2}
main{padding:28px 0 8px}
h2{font-size:1.3rem;border-left:5px solid var(--gold);padding-left:10px;margin:38px 0 12px}
h3{font-size:1.05rem;margin:24px 0 6px}
.note{background:var(--surface-2);border-radius:14px;padding:16px 20px;font-size:.95rem}
.note ul{margin:.4em 0;padding-left:1.4em}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:16px 0}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:18px}
.card .time{font-family:"Shippori Mincho B1",serif;font-size:1.25rem;font-weight:800;color:var(--teal)}
.card p{margin:.4em 0 0;font-size:.92rem;color:var(--ink-soft)}
@media(max-width:640px){.cards{grid-template-columns:1fr}}
table{width:100%;border-collapse:collapse;margin:14px 0;background:var(--surface);border-radius:12px;overflow:hidden}
th,td{border:1px solid var(--line);padding:10px 12px;text-align:left;font-size:.95rem;vertical-align:top}
th{background:var(--surface-2)}
details{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin:10px 0}
summary{font-weight:700;cursor:pointer}
details p{margin:.6em 0 0;color:var(--ink-soft)}
.cta{background:linear-gradient(160deg,var(--teal-deep),var(--teal) 140%);color:#f4efe2;border-radius:var(--radius);padding:24px;margin:36px 0 8px;text-align:center}
.cta p{margin:0 0 14px}
.cta a{display:inline-block;background:var(--gold-soft);color:var(--teal-deep);font-weight:700;border-radius:999px;padding:12px 28px;text-decoration:none}
footer{border-top:1px solid var(--line);margin-top:44px;padding:24px 0 40px;color:var(--ink-soft);font-size:.9rem}
${sideDecorCss}
</style>
</head>
<body>
<header class="hero">
<div class="wrap">
<nav class="crumbs" aria-label="パンくずリスト"><a href="/">全国タイマッサージおすすめランキング</a> ＞ 初めてのタイ古式マッサージ・選び方ガイド</nav>
<h1>初めてのタイ古式マッサージ・選び方ガイド</h1>
<p>タイ古式マッサージが初めての方へ。タイマッサージ歴30年、20歳の頃から全国で約400店舗を経験してきた玄人が、失敗しない店の選び方と受け方のコツを案内します。</p>
</div>
</header>
<main class="wrap">
<div class="note">
<p style="margin:0;">このガイドはリラクゼーション目的の案内です。タイ古式マッサージは医療行為ではなく、病気や症状の治療を目的としたものではありません。体調に不安がある方、妊娠中の方、持病のある方は、事前に医療機関やお店に相談してください。</p>
</div>

<h2>タイ古式マッサージとは</h2>
<p>タイ古式マッサージは、タイで古くから受け継がれてきた施術で、「二人でするヨガ」とも呼ばれます。セラピストが手のひらや指、肘、膝などを使って体を押しながら、ストレッチのように関節をゆっくり伸ばしていくのが特徴です。押すだけのもみほぐしとは違い、全身を動かしながらほぐしていく感覚があります。</p>
<p>大きな特徴は、服を着たまま受けられることです。多くの店では動きやすい施術着の貸し出しがあり、着替えてベッドやマットに横になるだけで始められます。オイルマッサージのように肌にオイルを塗る施術ではないため、施術後にシャワーを浴びる必要がなく、仕事帰りや買い物の合間にも立ち寄りやすいのが魅力です。</p>
<table>
<tr><th></th><th>タイ古式マッサージ</th><th>オイルマッサージ</th></tr>
<tr><td>服装</td><td>着衣（施術着の貸し出しが多い）</td><td>肌にオイルを塗るため脱衣が基本</td></tr>
<tr><td>施術の中心</td><td>指圧＋ストレッチで全身を動かす</td><td>オイルを使った流すような手技</td></tr>
<tr><td>施術後の感覚</td><td>体が伸びて軽くなったような感覚</td><td>しっとりとくつろいだ感覚</td></tr>
</table>
<p>どちらが優れているというものではなく、好みの問題です。「体をしっかり伸ばしてほしい」「着替えやシャワーの手間を省きたい」という方には、タイ古式が向いています。</p>

<h2>初めての人が失敗しない店の選び方</h2>
<p>タイマッサージの選び方で大切なのは、ひとつの数字だけで決めないことです。約400店舗を回ってきた経験から、初めての方に確認してほしいポイントをまとめました。</p>
<h3>1. 評価と口コミ数の両方を見る</h3>
<p>評価が5.0でも口コミが数件だけでは、判断材料としては弱いものです。逆に、口コミが数百件あって評価が4.5前後を保っている店は、多くの人が満足している証拠です。当サイトのランキングでも、評価の高さと口コミ数の両方を反映させて順位を付けています。口コミの本文も読み、「力加減の調整が上手い」「説明が丁寧」といった具体的な声がある店は安心感があります。</p>
<h3>2. 指名制度があるか</h3>
<p>気に入ったセラピストを次回も指名できる店は、通い続けるうえで大きな安心材料です。指名料がかかる店とかからない店があるので、料金ページで確認しておきましょう。初めてのときは指名なしで受けて、相性の良いセラピストが見つかったら次回から指名する、という流れがおすすめです。</p>
<h3>3. 料金の総額とオプションを確認する</h3>
<p>表示価格だけでなく、指名料、延長料金、オプション（ヘッドマッサージやオイル追加など）を含めた総額を事前に確認しましょう。初回限定クーポンやネット予約割引がある店も多く、通常料金とクーポン料金で差がある場合があります。会計のときに想定より高くならないよう、予約画面や料金表をよく読むことが大切です。</p>
<h3>4. アクセスと営業時間</h3>
<p>駅から近い店、仕事帰りに寄れる営業時間の店は、無理なく続けられます。深夜まで営業している店も多いので、自分の生活リズムに合うかどうかも選ぶ基準になります。</p>
<h3>5. 予約の取りやすさ</h3>
<p>ネット予約に対応している店は、空き状況をその場で確認できて便利です。人気店は週末の夕方以降が埋まりやすいため、初めての方は平日の昼間など比較的空いている時間帯を狙うと、落ち着いて受けられます。</p>

<h2>コース時間の目安</h2>
<p>タイ古式は全身をゆっくりほぐしていく施術のため、時間が長いほど全身に時間をかけられます。初めての方は、まず60〜90分で自分の体に合うかどうかを確かめるのがおすすめです。</p>
<div class="cards">
<div class="card"><div class="time">60分</div><p>気になる部位を中心に受ける入門コース。初めての体験や、時間がないときの息抜きに向いています。全身をまんべんなく、というより重点部位を絞る形になることが多いです。</p></div>
<div class="card"><div class="time">90分</div><p>全身をひと通りほぐせる定番コース。初めての方でも満足感が得やすく、迷ったら90分が目安です。玄人も普段はこの長さを選ぶことが多いです。</p></div>
<div class="card"><div class="time">120分</div><p>全身をじっくり、部位ごとに時間をかけて受けられるコース。疲れがたまっているときや、ゆったり過ごしたい休日におすすめです。</p></div>
</div>

<h2>強さの伝え方・痛いときの対処</h2>
<p>タイ古式は「痛気持ちいい」くらいの強さが基本とされますが、痛みを我慢する必要はまったくありません。強さの感じ方は人によっても、その日の体調によっても変わります。</p>
<div class="note">
<ul>
<li>施術が始まる前に「初めてです」「強めが苦手です」と伝えておくと安心です。</li>
<li>痛いと感じたら、その場で「もう少し弱くお願いします」と伝えましょう。遠慮は不要です。</li>
<li>逆に物足りないときも「もう少し強くても大丈夫です」と伝えて構いません。</li>
<li>ストレッチで体が伸びる感覚は自然なものですが、鋭い痛みやしびれを感じたらすぐに伝えてください。</li>
</ul>
</div>
<p>上手なセラピストほど、こちらの反応を見ながら力加減を細かく調整してくれます。強さの希望を伝えやすい雰囲気かどうかも、良い店を見分けるポイントです。</p>

<h2>施術前後の注意点</h2>
<h3>施術前</h3>
<p>満腹の状態や飲酒直後は避け、食事は施術の1〜2時間前までに済ませておくのがおすすめです。体を締め付ける服装は避け、施術着の貸し出しがない店では伸縮性のある服を用意しましょう。体調がすぐれない日は、無理をせず日を改めることも大切です。</p>
<h3>施術後</h3>
<p>施術後は水分を取って、ゆっくり過ごしてください。入浴は体調を見ながらにし、熱いお湯に長く入るのは控えめにするのが無難です。施術の翌日に筋肉痛のようなだるさを感じることがあります（いわゆる「もみ返し」）。強い施術を受けたときや久しぶりのときに起こりやすいため、初めての方は弱めから始めるのがおすすめです。痛みが長く続く場合は、医療機関に相談してください。</p>

<h2>よくある質問</h2>
<details>
<summary>タイ古式マッサージは初めてでも大丈夫ですか？</summary>
<p>はい。着衣のまま受けられ、強さは施術中に調整をお願いできます。初めての方は60〜90分コースから始めると、自分の体に合うかどうかを確かめやすいです。</p>
</details>
<details>
<summary>服装はどうすればいいですか？</summary>
<p>多くの店で動きやすい施術着の貸し出しがあります。貸し出しがない店もあるため、予約時に確認するか、伸縮性のある服装で行くと安心です。</p>
</details>
<details>
<summary>痛かったらどうすればいいですか？</summary>
<p>我慢せず、すぐに「もう少し弱くお願いします」と伝えてください。強さの調整は普通のことであり、遠慮する必要はありません。</p>
</details>
<details>
<summary>施術の前後に気をつけることはありますか？</summary>
<p>満腹の状態や飲酒直後は避け、施術後は水分を取ってゆっくり過ごすのがおすすめです。入浴は体調を見ながら、熱いお湯に長く入るのは控えめにしてください。</p>
</details>
<details>
<summary>どれくらいの頻度で通えばいいですか？</summary>
<p>決まった正解はありません。体の疲れ具合や予算に合わせて、月に1〜2回から試す方が多いです。体調に不安がある場合は、医療機関に相談してください。</p>
</details>

<div class="cta">
<p>選び方の基本が分かったら、次はお近くのエリアで評判の良い店を探してみてください。</p>
<a href="/">全国タイマッサージおすすめランキングを見る</a>
</div>
</main>
<footer>
<div class="wrap">
<p><a href="/">全国タイマッサージおすすめランキング</a>｜<a href="/yokohama/">横浜のタイマッサージおすすめランキング</a>｜<a href="/tokyo/">東京のタイマッサージおすすめランキング</a>｜<a href="/osaka/">大阪のタイマッサージおすすめランキング</a>｜<a href="/nagoya/">名古屋のタイマッサージおすすめランキング</a>｜<a href="/fukuoka/">福岡のタイマッサージおすすめランキング</a>｜<a href="/kyoto/">京都のタイマッサージおすすめランキング</a>｜<a href="/sapporo/">札幌のタイマッサージおすすめランキング</a>｜<a href="/kobe/">神戸のタイマッサージおすすめランキング</a>｜<a href="/sendai/">仙台のタイマッサージおすすめランキング</a>｜<a href="/hiroshima/">広島のタイマッサージおすすめランキング</a>｜<a href="/saitama/">さいたまのタイマッサージおすすめランキング</a>｜<a href="/shizuoka/">静岡のタイマッサージおすすめランキング</a>｜<a href="/okayama/">岡山のタイマッサージおすすめランキング</a>｜<a href="/kumamoto/">熊本のタイマッサージおすすめランキング</a>｜<a href="/niigata/">新潟のタイマッサージおすすめランキング</a>｜<a href="/kagoshima/">鹿児島のタイマッサージおすすめランキング</a>｜<a href="/about/">運営者情報</a>｜<a href="/guide/">初めてのタイ古式マッサージ・選び方ガイド</a>｜<a href="/listing/">掲載希望の受付</a></p>
<p>掲載情報は各店舗の公式サイトおよび口コミサイトをもとに編集しています。</p>
</div>
</footer>
</body>
</html>
`;
mkdirSync(join(root, "guide"), { recursive: true });
writeFileSync(join(root, "guide/index.html"), guideHtml.replace("</main>",'<p style="text-align:center"><a href="/guide/60-or-90/">60分と90分の選び方と料金差を実例で比較 →</a></p></main>'));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${SITE}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
<url><loc>${SITE}/yokohama/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/en/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
<url><loc>${SITE}/about/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.5</priority></url>
<url><loc>${SITE}/tokyo/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/osaka/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/nagoya/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/fukuoka/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/kyoto/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/sapporo/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/kobe/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/sendai/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/hiroshima/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/saitama/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/shizuoka/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/okayama/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/kumamoto/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/niigata/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/kagoshima/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
<url><loc>${SITE}/guide/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>
<url><loc>${SITE}/banners/</loc></url>
<url><loc>${SITE}/listing/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.4</priority></url>
<url><loc>${SITE}/kawasaki/</loc></url>
<url><loc>${SITE}/chiba/</loc></url>
<url><loc>${SITE}/en/yokohama/</loc></url>
<url><loc>${SITE}/guide/60-or-90/</loc></url>
<url><loc>${SITE}/naha/</loc></url>
<url><loc>${SITE}/machida/</loc></url>
<url><loc>${SITE}/kanazawa/</loc></url>
${generate({root,SITE,esc,enTop,yokohama,locations})}
${comparisonGuides(root,shops,esc,SITE)}
${localGuides(root,shops,esc,SITE)}
${bangkok(root,guide,esc,SITE)}
</urlset>
`;
// Only load social assets on generated pages containing social links.
for(const slug of [...Object.keys(cities),'en','en/yokohama']){
  const file=join(root,slug,'index.html');
  const page=readFileSync(file,'utf8');
  const assets='<link rel="stylesheet" href="/phone.css">'+(page.includes('class="shop-social"')?'<link rel="stylesheet" href="/social.css"><script defer src="/social.js"></script>':'');
  writeFileSync(file,page.replace('</head>',assets+'</head>'));
}
buildAreas(root,cities,sitemap,esc,shops.length);
buildBanners(root,cities,esc);
writeFileSync(join(root, "sitemap.xml"), sitemap);

writeFileSync(
join(root, "robots.txt"),
`User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`
);

console.log(`generated yokohama/index.html (${yokohama.length} shops), tokyo/index.html (${tokyo.length} shops), osaka/index.html (${osaka.length} shops), nagoya/index.html (${nagoya.length} shops), fukuoka/index.html (${fukuoka.length} shops), kyoto/index.html (${kyoto.length} shops), sapporo/index.html (${sapporo.length} shops), kobe/index.html (${kobe.length} shops), sendai/index.html (${sendai.length} shops), hiroshima/index.html (${hiroshima.length} shops), saitama/index.html (${saitama.length} shops), shizuoka/index.html (${shizuoka.length} shops), okayama/index.html (${okayama.length} shops), kumamoto/index.html (${kumamoto.length} shops), niigata/index.html (${niigata.length} shops), kagoshima/index.html (${kagoshima.length} shops), listing/index.html, guide/index.html, sitemap.xml, robots.txt`);
