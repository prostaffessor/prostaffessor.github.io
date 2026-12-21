(() => {
  const $=s=>document.querySelector(s);
  const el=[...document.querySelectorAll('.enlarge')],dialog=$('dialog'),picture=$('.full');
  let active=0, start, en=true;
  $('.language').hidden=false;
  $('.tools').hidden=false;
  const home=$('.back').href;
  $('.language').onclick=()=>{
    en=!en;
    document.documentElement.lang=en?'en':'ko';
    $('.language').textContent=en?'한국어':'EN';
    $('.album').textContent=en?'Family Journal':'가족 사진첩';
    $('.back').href=en?home:$('.back').dataset.ko;
    const label=(e,a,b)=>e.setAttribute('aria-label',en?a:b);
    label($('[data-mode="story"]'),'Story view','한 장씩');
    label($('[data-mode="grid"]'),'Grid view','모아 보기');
    label(dialog,'Photo viewer','사진 보기');
    label($('.previous'),'Previous','이전 사진');
    label($('.next'),'Next','다음 사진');
    label($('.close'),'Close','닫기');
    document.querySelectorAll('figcaption div').forEach(d=>d.hidden=d.lang!==document.documentElement.lang);
    el.forEach((b,i)=>{
      b.setAttribute('aria-label',(en?'Enlarge photo ':'사진 크게 보기 ')+(i+1));
      b.children[0].alt=b.nextElementSibling.querySelector('div:not([hidden]) h2').textContent||b.nextElementSibling.querySelector('time').dateTime;
    });
  };
  if(location.hash==='#ko')$('.language').click();
  document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{
    $('section').className=b.dataset.mode;
    document.querySelectorAll('.mode').forEach(t=>t.setAttribute('aria-pressed',t===b));
  });
  function show(n){
    active=(n+el.length)%el.length;
    const button=el[active],caption=button.nextElementSibling;
    picture.src=button.dataset.src;
    picture.alt=button.children[0].alt;
    $('.bar small').textContent=caption.querySelector('time').textContent+'    ·    '+caption.querySelector('span').textContent;
    $('.bar strong').textContent=caption.querySelector('div:not([hidden]) h2').textContent;
    if(!dialog.open){ dialog.showModal(); document.body.style.overflow='hidden' }
  }
  dialog.onclose=()=>document.body.style.overflow='';
  el.forEach((b,i)=>b.onclick=()=>show(i));
  $('.previous').onclick=()=>show(active-1);
  $('.next').onclick=()=>show(active+1);
  $('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onkeydown=e=>{
    if(e.key==='ArrowLeft')show(active-1);
    if(e.key==='ArrowRight')show(active+1);
  };
  dialog.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
  dialog.ontouchend=e=>{
    if(!start)return;
    const end=e.changedTouches[0],dx=end.clientX-start.clientX;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.8)show(active+(dx>0?-1:1));
    start=null;
  };
})();
