// Five-column pixel lettering shared by the two local arcade experiences.
CSLPlay.arcade=({$,surface,speaker,t},title,subtitle,controls)=>{
  const letters={
    A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
    D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
    G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
    J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
    M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
    P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
    V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
    Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
    0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],
    3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
    6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14]
  };
  function pixels(text){
    let path='';
    for(let i=0;i<text.length;i++){
      letters[text[i]]?.forEach((bits,y)=>{
        for(let j=0;j<5;j++)if(bits&(16>>j))path+='M'+(i*6+j)+' '+y+'h1v1h-1z';
      });
    }
    return '<svg viewBox="0 0 '+(text.length*6-1)+' 7" fill="currentColor" aria-label="'+text+'" role="img"><path d="'+path+'"/></svg>';
  }
  surface.innerHTML=`<div class="cabinet">
    <div class="marquee"><span class="pixel-type">${pixels(title)}</span>
      <button class="sound" type="button"></button></div>
    <div class="readout">${subtitle}</div>
    <div class="field"><canvas tabindex="0"></canvas></div>
    <div class="deck">${controls}</div></div>`;
  speaker($('.sound'));
  const canvas=$('canvas');
  const bg=document.createElement('canvas');
  function backdrop({w,h,scale},kind){
    bg.width=canvas.width;bg.height=canvas.height;
    const c=bg.getContext('2d');c.scale(scale,scale);
    const gradient=c.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#0b0b24');gradient.addColorStop(.7,'#171038');gradient.addColorStop(1,'#21113e');
    c.fillStyle=gradient;c.fillRect(0,0,w,h);
    for(let i=0;i<94;i++){
      const x=((i+3)*.754877666%1)*w,y=((i+2)*.56984029%1)*h;
      c.fillStyle=i%5?'#92aeff66':'#ffccff99';c.fillRect(x,y,1.1,1.1);
      if(i%13===1){c.fillRect(x-1.5,y,4,1);c.fillRect(x,y-1.5,1,4)}
    }
    c.beginPath();c.lineWidth=.75;
    if(kind==='fourier'){
      c.strokeStyle='#5260a031';const size=Math.max(18,w/18);
      for(let x=w/2%size;x<w;x+=size){c.moveTo(x,0);c.lineTo(x,h)}
      for(let y=h/2%size;y<h;y+=size){c.moveTo(0,y);c.lineTo(w,y)}
      c.stroke();c.beginPath();c.strokeStyle='#646fbd4f';
      c.moveTo(w/2,0);c.lineTo(w/2,h);c.moveTo(0,h/2);c.lineTo(w,h/2);
    }else{
      const level=h*.68;
      const sunset=c.createLinearGradient(0,h*.38,0,level);
      sunset.addColorStop(0,'#fb516c45');sunset.addColorStop(1,'#ff348a17');
      c.save();c.beginPath();c.arc(w/2,level,.275*h,Math.PI,2*Math.PI);c.clip();
      c.fillStyle=sunset;
      for(let i=0;i<15;i++)c.fillRect(0,level-i*h*.02,w,h*(.005+.0009*i));
      c.restore();c.beginPath();c.strokeStyle='#c449ec67';
      for(let i=0;i<=9;i++){const y=level+(i/9)**2*h*.32;c.moveTo(0,y);c.lineTo(w,y)}
      for(let i=-16;i<=16;i++){
        c.moveTo(w/2+i*w*.035,level);c.lineTo(w/2+i*w*.14,h);
      }
    }
    c.stroke();
    return c=>c.drawImage(bg,0,0,w,h);
  }
  function icon(el,desc,symbol){
    el.title=desc;el.setAttribute('aria-label',desc);
    el.innerHTML='<svg viewBox="0 0 20 20" width="19" height="19" fill="currentColor"><path d="'+symbol+'"/></svg>';
  }
  const play='M4 2L18 10 4 18Z',pause='M4 3h4v14H4zm8 0h4v14h-4z';
  return {canvas,backdrop,pixels,icon,play,pause};
};
