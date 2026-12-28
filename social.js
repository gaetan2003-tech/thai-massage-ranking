function shopSocial(shop) {
  const services = [
    ['lineUrl','LINE',['lin.ee','line.me','page.line.me']],
    ['instagramUrl','Instagram',['instagram.com']],
    ['xUrl','X',['x.com','twitter.com']],
    ['youtubeUrl','YouTube',['youtube.com','youtu.be','m.youtube.com']],
    ['tiktokUrl','TikTok',['tiktok.com','vm.tiktok.com']],
    ['facebookUrl','Facebook',['facebook.com','m.facebook.com','fb.me']]
  ];
  const links=[];
  for (const [field,brand,hosts] of services) {
    if (!shop[field]) continue;
    let url;
    try { url=new URL(shop[field]); } catch { continue; }
    const host=url.hostname.replace(/^www\./,'');
    if(url.protocol!=='https:' || url.username || url.password || url.port || !hosts.includes(host) || url.pathname==='/')continue;
    const href=url.href.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
    let video;
    if(field==='youtubeUrl'){
      const parts=url.pathname.split('/');
      video=host==='youtu.be'?parts[1]:parts[1]==='watch'?url.searchParams.get('v'):['shorts','live','embed'].includes(parts[1])?parts[2]:null;
    }
    if(video && /^[\w-]{11}$/.test(video)){
      links.push(`<button type="button" data-video="${video}" aria-expanded="false">▶ YouTube</button>`);
    }
    links.push(`<a class="${field}" target="_blank" rel="noopener noreferrer" href="${href}">${brand} <span aria-hidden="true">↗</span></a>`);
  }
  return links.length?'<div class="shop-social">'+links.join('')+'</div>':'';
}
if(typeof module!=='undefined')module.exports=shopSocial;
else document.addEventListener('click',event=>{
  const button=event.target.closest('.shop-social button[data-video]');
  if(!button || !/^[\w-]{11}$/.test(button.dataset.video))return;
  const box=button.parentElement;
  const previous=box.querySelector('iframe');
  if(previous)previous.remove();
  else{
    const frame=document.createElement('iframe');
    frame.title='YouTube';
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/'+button.dataset.video+'?autoplay=1';
    box.append(frame);
  }
  button.setAttribute('aria-expanded',String(!previous));
  button.textContent=previous?'▶ YouTube':'× YouTube';
});
