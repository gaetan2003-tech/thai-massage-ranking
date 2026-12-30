import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const regions = [
  ['北海道・東北', ['hokkaido','tohoku']],
  ['関東', ['kanto','kanagawa']],
  ['中部・北陸', ['chubu','hokuriku']],
  ['関西', ['kansai','kinki']],
  ['中国・四国', ['chugoku','shikoku']],
  ['九州・沖縄', ['kyushu','okinawa']]
];

// Use the same ordered shop arrays as the city pages, including newly added guides.
export function buildAreas(root, cities, sitemap, esc, shopCount) {
  const groups = regions.map(()=>[]);
  for(const [slug,[name,list]] of Object.entries(cities)){
    if(!list.length) continue;
    const group = regions.findIndex(([,keys])=>keys.includes(list[0].region));
    if(group<0 || !/^[a-z0-9-]+$/.test(slug) || !sitemap.includes('/'+slug+'/</loc>'))
      throw Error('Check city region or sitemap: '+slug);
    groups[group].push({name:esc(name),slug,count:list.length});
  }
  const rows = groups.map((cities,i)=>{
    if(!cities.length) return '';
    const label=regions[i][0];
    const preview=cities.map(c=>'<span>'+c.name+'</span>').join('');
    const links=cities.map(c=>`<a href="/${c.slug}/" aria-label="${c.name}のタイマッサージ ${c.count}店">${c.name}<span>${c.count}店</span></a>`);
    return `        <div class="district">
          <h3>${label}</h3>
          <button type="button" hidden aria-expanded="false" aria-controls="cities-${i}">${label}<small>${preview}</small></button>
          <div class="city-list" id="cities-${i}">
            ${links.join('\n            ')}
          </div>
        </div>`;
  });
  const total=groups.flat().length;
  const section=`<!-- areas:start -->
      <h2 id="areaLinksTitle">エリアから探す <span>全国${total}エリア</span></h2>
      <nav aria-label="エリア別タイマッサージランキング">
${rows.join('\n')}
      </nav>
      <!-- areas:end -->`;
  const path=join(root,'index.html');
  const html=readFileSync(path,'utf8');
  const pattern=/<!-- areas:start -->[\s\S]*?<!-- areas:end -->/;
  if(!pattern.test(html)) throw Error('Missing area navigation');
  writeFileSync(path,html.replace(pattern,()=>section)
    .replace(/人気店TOP\d+/g,'人気店TOP'+shopCount)
    .replace(/<b id="statShops">\d+店/,'<b id="statShops">'+shopCount+'店')
    .replace(/<b>\d+エリア<\/b><span>対象エリア/,'<b>'+total+'エリア</b><span>対象エリア'));
}
