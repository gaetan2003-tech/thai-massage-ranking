import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import coupon from '../coupons.js';

export const shopAnchor = s=>'salon-'+createHash('sha256').update(s.name).digest('hex').slice(0,14);

export function buildBanners(root,cities,esc){
  const groups=Object.entries(cities).filter(([, [,list]])=>list.length).map(([slug,[city,list]])=>{
    const ids=new Set();
    const options=list.map(s=>{
      const id=shopAnchor(s);
      if(ids.has(id))throw Error('Duplicate banner destination: '+slug+'/'+s.name);
      ids.add(id);
      const featured=s.featured&&s.rank<=3;
      const expiry=coupon(s)?s.couponUntil||'unlimited':'';
      return `<option value="/${slug}/#${id}" data-pick="${featured?'yes':'no'}" data-expiry="${esc(expiry)}">${esc(s.name)}</option>`;
    });
    return `<optgroup label="${esc(city)}">${options.join('\n')}</optgroup>`;
  });
  const path=join(root,'banners/index.html');
  const src=readFileSync(path,'utf8');
  writeFileSync(path,src.replace(/<!-- shops -->[^]*?<!-- endshops -->/,()=>`<!-- shops -->${groups.join('\n')}<!-- endshops -->`));
}
