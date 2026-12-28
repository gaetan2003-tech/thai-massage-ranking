function shopPhotos(shop, english = false, locale) {
  const photos = new Map([
    ['タイマッサージ横浜', [
      ['bashamichi','馬車道の施術室','Bashamichi treatment room'],
      ['bashamichi-detail','個室のソファ','Sofa and massage mat']
    ]],
    ['出張マッサージ横浜', [
      ['outcall','ホテル客室のイメージ','Example hotel room'],
      ['outcall-service','出張施術イメージ','Example mobile treatment']
    ]],
    ['タイマッサージ横浜駅 Wellness Lounge', [
      ['wellness','横浜駅西口の施術室','Yokohama Station treatment room'],
      ['wellness-detail','着替えスペース','Changing area']
    ]]
  ]);
  const pair = photos.get(shop.name);
  if (!shop.featured || !pair) return '';
  return '<div class="shop-photos">'+pair.map(([file,ja,en])=>{
    const label=locale?.captions[file] || (english?en:ja);
    const src='/images/interiors/'+file+'.webp';
    return `<a href="${src}" target="_blank" rel="noopener" aria-label="${label} · ${locale?.open || (english?'Open photo':'写真を拡大')}"><img src="${src}" alt="${shop.name}｜${label}" width="840" height="${file.startsWith('bashamichi')?560:file.startsWith('wellness')?631:630}" loading="lazy" decoding="async"><span>${label}</span></a>`;
  }).join('')+'</div>';
}
if(typeof module!=='undefined') module.exports=shopPhotos;
else document.addEventListener('click',event=>{
  const link=event.target.closest('.shop-photos a');
  if(!link || event.ctrlKey || event.metaKey || event.shiftKey || typeof HTMLDialogElement==='undefined')return;
  event.preventDefault();
  const dialog=document.createElement('dialog');
  dialog.className='photo-zoom';
  const photo=new Image();
  photo.src=link.href;
  photo.alt=link.querySelector('img').alt;
  const close=document.createElement('button');
  close.textContent='×';
  close.setAttribute('aria-label',document.body.dataset.close || (document.documentElement.lang==='en'?'Close':'閉じる'));
  const caption=document.createElement('div');
  caption.textContent=photo.alt;
  dialog.append(photo,caption,close);
  dialog.onclick=()=>dialog.close();
  dialog.onclose=()=>{dialog.remove();link.focus({preventScroll:true})};
  document.body.append(dialog);
  dialog.showModal();
});
