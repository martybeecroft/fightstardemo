/* Share with friends: front end only, no backend.
   - WhatsApp, X, Facebook open their own share screens with the message and link filled in.
     Nothing posts until the user sends it in that app.
   - The link preview (WhatsApp, X, Facebook) comes from the og:/twitter: tags on the page: a fixed
     branded card, a/share_og.jpg. It is the same for everyone (a per-user score card needs a backend).
   - Instagram has no web share link. On phones we hand the story image (a/share_story.jpg, or the
     page's <html data-story> image, e.g. the pre-register one) to the
     phone's share menu, so the user can pick Instagram > Story. Elsewhere we save the image.
     Either way the message and link are copied so they can paste them or add a link sticker.
   At launch: set BASE to https://mmamind.fightstarchampionship.com and point the og:image tags at it. */
(function(){
  const BASE=location.origin;
  const LINK=BASE+'/#fighter-mind';
  const STORY=document.documentElement.dataset.story||'/a/share_story.jpg';
  let story=null;
  const enc=encodeURIComponent;
  function prefetch(){
    if(story)return;
    fetch(STORY).then(r=>r.blob()).then(b=>{story=new File([b],'fsc-mma-mind-story.jpg',{type:'image/jpeg'})}).catch(()=>{});
  }
  function copy(t){try{navigator.clipboard.writeText(t).catch(()=>{})}catch(e){}}
  function pop(u){window.open(u,'_blank','noopener,noreferrer')}
  async function instagram(full,say){
    copy(full);
    if(story&&navigator.canShare&&navigator.canShare({files:[story]})){
      try{await navigator.share({files:[story]});say('Pick Instagram, then Story. Your message and link are copied for a link sticker.');return}
      catch(e){if(e&&e.name==='AbortError')return}
    }
    const a=document.createElement('a');a.href=STORY;a.download='fsc-mma-mind-story.jpg';document.body.appendChild(a);a.click();a.remove();
    say('Story image saved and your message copied. Post the image to your Instagram story and add a link sticker.');
  }
  function go(via,msg,link,say){
    link=link||LINK;say=say||(()=>{});
    const full=msg?msg+' '+link:link;
    switch(via){
      case 'WhatsApp':pop('https://wa.me/?text='+enc(full));say('Opening WhatsApp with your message.');break;
      case 'X':pop('https://x.com/intent/post?text='+enc(msg||'')+'&url='+enc(link));say('Opening X with your message.');break;
      case 'Facebook':copy(full);pop('https://www.facebook.com/sharer/sharer.php?u='+enc(link));say('Opening Facebook. Your message is copied: paste it into the post.');break;
      case 'Text':location.href='sms:?&body='+enc(full);break;
      case 'Instagram':instagram(full,say);break;
      default:copy(full);say('Message and link copied.');
    }
  }
  window.FSCShare={go,prefetch,LINK,host:()=>new URL(LINK).host,OG:'/a/share_og.jpg'};
})();
