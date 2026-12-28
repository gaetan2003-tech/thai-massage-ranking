const $=id=>document.getElementById(id);
const groups=[...$('shop').querySelectorAll('optgroup')];
const options=[...$('type').options];
groups.forEach((g,i)=>$('area').add(new Option(g.label,i)));
function changeArea(){
  const group=groups[$('area').selectedIndex];
  $('shop').replaceChildren(...Array.from(group.children,o=>o.cloneNode(true)));
  $('shop').selectedIndex=0;
  updateTypes();
}
function updateTypes(){
  const {pick,expiry}=$('shop').selectedOptions[0].dataset;
  const date=new Date(Date.now()+32400000).toISOString().slice(0,10);
  options[1].disabled=pick!=='yes';
  options[2].disabled=!expiry||(expiry!=='unlimited'&&expiry<date);
  if($('type').selectedOptions[0]?.disabled)$('type').value='listed';
  preview();
}
function preview(){
  const wide=document.querySelector('[name=shape]:checked').value==='wide';
  const width=wide?460:250,height=wide?150:250;
  const file=$('type').value+'-'+(wide?'wide':'square')+'.png';
  const host='https://thai-massage-ranking.com';
  const url=host+$('shop').value;
  const alt='全国タイマッサージランキング '+$('type').selectedOptions[0].text;
  const src='/banners/img/'+file;
  Object.assign($('art'),{src,alt,width,height});
  Object.assign($('download'),{href:src,download:file});
  $('visit').href=url;
  $('code').value=`<a href="${url}" rel="nofollow noopener" target="_blank"><img src="${host}${src}" alt="${alt}" width="${width}" height="${height}" style="max-width:100%;height:auto" loading="lazy"></a>`;
  $('status').textContent='';
}
$('copy').onclick=async()=>{
  const code=$('code');
  try {await navigator.clipboard.writeText(code.value);$('status').textContent='HTMLをコピーしました。'}
  catch {code.focus();code.select();$('status').textContent='選択したHTMLをコピーしてください。'}
};
$('area').onchange=changeArea;
$('shop').onchange=updateTypes;
$('type').onchange=preview;
document.querySelectorAll('[name=shape]').forEach(r=>r.onchange=preview);
changeArea();
