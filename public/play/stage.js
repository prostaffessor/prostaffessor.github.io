(() => {
  const root=document.querySelector('.play');
  const $=s=>root.querySelector(s), ko=document.documentElement.lang==='ko';
  const t=(a,b)=>ko?b:a, surface=$('.surface'), menu=$('.choices'), slot=root.parentElement;
  const dialog=document.querySelector('.big-play'), expand=$('.expand'), chooser=$('.chooser');
  const path=new URL('.',document.currentScript.src);
  const modes=['magnetic','minimum','fourier','breaker'];
  const names=[...menu.querySelectorAll('button')].map(b=>b.dataset.name);
  const registry=window.CSLPlay=Object.create(null), pending=new Map();
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0, session, frame, serial=0, onScreen=true;
  let audio, sound=false;
  const label=(b,s)=>{b.setAttribute('aria-label',s);b.title=s};
  function tone(hz,ms=65,wave='square',gain=.024){
    if(!sound||!audio||audio.state!=='running')return;
    const osc=audio.createOscillator(),volume=audio.createGain(),now=audio.currentTime;
    osc.type=wave;osc.frequency.value=hz;
    volume.gain.setValueAtTime(gain,now);volume.gain.exponentialRampToValueAtTime(.0001,now+ms/1000);
    osc.connect(volume).connect(audio.destination);osc.start();osc.stop(now+ms/1000+.01);
  }
  function speaker(b){
    if(!window.AudioContext&&!window.webkitAudioContext){b.hidden=true;return}
    function state(){
      label(b,sound?t('Mute','소리 끄기'):t('Turn on sound','소리 켜기'));
      b.setAttribute('aria-pressed',String(sound));
      b.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(sound?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';
    }
    b.onclick=async()=>{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      sound=!sound;state();if(sound){await audio.resume();tone(660,100)}
    };state();
  }
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  function coords(canvas,e){
    const r=canvas.getBoundingClientRect();
    return [clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)];
  }
  function resize(canvas){
    const r=canvas.getBoundingClientRect(),scale=Math.min(2.5,Math.max(1.75,window.devicePixelRatio||1));
    const w=Math.max(1,Math.round(r.width*scale)),h=Math.max(1,Math.round(r.height*scale));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const c=canvas.getContext('2d');c.setTransform(scale,0,0,scale,0,0);
    return {c,w:w/scale,h:h/scale,scale};
  }
  function active(){return onScreen&&!document.hidden&&menu.hidden}
  function wake(){
    if(!frame&&active())frame=requestAnimationFrame(now=>{
      frame=0;if(active()&&session?.tick?.(now))wake();
    });
  }
  function visibility(){
    if(!active()){cancelAnimationFrame(frame);frame=0;session?.pause?.()}
    else wake();
  }
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;visibility()}).observe(root);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',()=>session?.pause?.());
  window.addEventListener('pageshow',e=>{
    if(e.persisted&&index===1)select(1,false);else wake();
  });
  const fit=()=>{session?.resize?.();wake()};
  new ResizeObserver(fit).observe(surface);
  function load(key){
    if(registry[key])return Promise.resolve(registry[key]);
    if(!pending.has(key))pending.set(key,new Promise((resolve,reject)=>{
      const js=document.createElement('script');js.src=new URL(key+'.js',path);
      js.onload=()=>registry[key]?resolve(registry[key]):reject();
      js.onerror=reject;document.head.append(js);
    }));
    return pending.get(key);
  }
  function showMenu(open){
    menu.hidden=!open;surface.inert=open;
    chooser.setAttribute('aria-expanded',String(open));
    if(open)menu.querySelector('[aria-current=true]').focus({preventScroll:true});
    visibility();
  }
  async function select(i,manual=true){
    const token=++serial;
    index=(i+4)%4;const key=modes[index];
    if(manual){
      // Keep the current game shareable without scrolling or adding history entries.
      try{history.replaceState(history.state,'','#'+key)}catch{}
      const language=document.querySelector('.switch');
      if(language)language.hash=key;
    }
    if(session){session.stop?.();session=null}
    menu.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',String(j===index)));
    const priorHeight=root.getBoundingClientRect().height;
    root.dataset.mode=key;
    if(token>1&&!dialog.open&&window.innerWidth<=700){
      const bounds=root.getBoundingClientRect();
      if(bounds.height>priorHeight&&bounds.bottom>innerHeight-8&&bounds.top>0)
        window.scrollBy(0,Math.min(bounds.top,bounds.bottom-innerHeight+12));
    }
    chooser.querySelector('b').textContent='0'+(index+1)+' / 04';
    chooser.querySelector('span').textContent=names[index];
    label(chooser,names[index]+' · '+t('Choose activity','체험 고르기'));
    showMenu(false);
    if(!surface.querySelector('.fallback')||index!==0)surface.textContent=t('Loading…','불러오는 중…');
    try{
      const [start]=await Promise.all([load(key),...(index>=2?[load('arcade')]:[])]);
      if(token!==serial)return;
      surface.replaceChildren();
      session=start({surface,t,ko,$,label,clamp,coords,resize,wake,motion,tone,speaker,arcade:registry.arcade});
      fit();visibility();
    }catch(err){
      if(token!==serial)return;
      console.error(err);pending.delete(key);pending.delete('arcade');
      if(index===0&&surface.querySelector('.fallback')){surface.innerHTML=surface.querySelector('noscript').textContent;return}
      const retry=document.createElement('button');retry.textContent=t('Retry','다시 불러오기');retry.onclick=()=>select(i,manual);
      surface.replaceChildren(retry);
    }
  }
  const previews=[...root.querySelectorAll('.preview-game')], back=$('.back-to-games');
  let latest=0;
  previews.forEach((b,i)=>b.onclick=()=>{
    const keyboard=b.matches(':focus-visible');
    latest=i;select(i+1);
    if(keyboard)back.focus({preventScroll:true});
  });
  function returnToGames(){
    const keyboard=back.matches(':focus-visible');
    select(0);
    if(keyboard)previews[latest].focus({preventScroll:true});
  }
  back.onclick=returnToGames;
  chooser.onclick=()=>showMenu(menu.hidden);
  menu.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    chooser.focus({preventScroll:true});
    if(index===i)showMenu(false);else select(i);
  });
  $('.next').onclick=()=>select(index+1);
  $('.prev').onclick=()=>select(index-1);
  function relabel(){label(expand,dialog.open?t('Exit large view','축소'):t('Expand','확대'))}
  function close(){
    session?.pause?.();
    if(dialog.open)dialog.close();
    slot.append(root);slot.style.removeProperty('--reserve');relabel();
    expand.focus({preventScroll:true});fit();
  }
  expand.onclick=()=>{
    if(dialog.open){close();return}
    session?.pause?.();
    slot.style.setProperty('--reserve',slot.getBoundingClientRect().height+'px');
    dialog.append(root);dialog.showModal();relabel();expand.focus({preventScroll:true});fit();
  };
  dialog.oncancel=e=>{e.preventDefault();if(!menu.hidden)showMenu(false);else close()};
  dialog.onclick=e=>{if(e.target===dialog)close()};
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.hidden&&!dialog.open&&index){e.preventDefault();returnToGames();return}
    if(e.key==='Escape'&&!menu.hidden){e.preventDefault();showMenu(false);chooser.focus()}
    if(e.target===chooser&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1));
    }
  });
  function fromLink(first=false){
    const n=modes.indexOf(location.hash.slice(1));
    if(n<0){if(first)select(0,false);return}
    select(n,false);
    requestAnimationFrame(()=>root.scrollIntoView({block:'center'}));
  }
  window.addEventListener('hashchange',()=>fromLink());
  relabel();$('figcaption').hidden=false;fromLink(true);
})();
