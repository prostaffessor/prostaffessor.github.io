CSLPlay.fourier=api=>{
  const {$,t,label,coords,resize,wake,motion,tone}=api;
  const {canvas,backdrop,icon,play,pause}=api.arcade(api,'FOURIER DRAW',
    '<span class="draw-message" aria-live="polite"></span><b>DFT</b>',
    `<label class="slide"><span>${t('WAVES','주파수')} <output>32</output></span><input type="range" min="1" max="96" value="32"></label>
    <button class="run"></button><button class="erase">${t('CLEAR','지우기')}</button><button class="demo">${t('DEMO','예시')}</button>`);
  const run=$('.run'),slider=$('.slide input'),message=$('.draw-message');
  label(canvas,t('Draw one continuous line. Release to reconstruct.','한 획으로 그린 뒤 손을 떼면 복원합니다.'));
  label(slider,t('Number of Fourier terms','푸리에 성분 수'));
  canvas.style.cursor='crosshair';
  let aspectX=1,aspectY=1;
  let box,bg,path=[],terms=[],trace=[],shift,active=null,playing=!motion.matches,progress=.56,then=0;
  const size=256,TAU=Math.PI*2,cos=Math.cos,sin=Math.sin;
  // Close the stroke and sample by arc length, independent of pen speed.
  function uniform(p){
    const loop=p.concat([p[0]]),arcs=[0],out=[];
    for(let i=1;i<loop.length;i++)arcs.push(arcs[i-1]+Math.hypot(loop[i][0]-loop[i-1][0],loop[i][1]-loop[i-1][1]));
    if(arcs.at(-1)<.04)return [];
    let j=1;
    for(let k=0;k<size;k++){
      const d=k*arcs.at(-1)/size;
      while(arcs[j]<d)j++;
      const a=(d-arcs[j-1])/(arcs[j]-arcs[j-1]||1);
      out.push(loop[j-1].map((v,i)=>v+(loop[j][i]-v)*a));
    }
    return out;
  }
  function calculate(){
    const z=uniform(path);if(!z.length){clear();return false}
    // Complex DFT. Keep the DC offset separate; rank rotating vectors by magnitude.
    const bins=Array.from({length:size},(_,i)=>{
      const f=i>size/2?i-size:i;
      let x=0,y=0;
      z.forEach(([a,b],n)=>{
        const angle=TAU*f*n/size,u=cos(angle),v=sin(angle);
        x+=a*u+b*v;y+=b*u-a*v;
      });
      return {x:x/size,y:y/size,amp:Math.hypot(x,y)/size,phase:Math.atan2(y,x),f};
    });
    shift=bins.shift();terms=bins.sort((a,b)=>b.amp-a.amp);rebuild();return true;
  }
  function rebuild(){
    const count=Number(slider.value);$('.slide output').value=count;
    trace=[];
    if(terms.length)for(let n=0;n<=512;n++){
      let x=shift.x,y=shift.y;
      for(let i=0;i<count;i++){
        const b=terms[i],a=TAU*b.f*n/512+b.phase;x+=cos(a)*b.amp;y+=sin(a)*b.amp;
      }
      trace.push([x,y]);
    }
    wake();
  }
  function update(){
    icon(run,playing?t('Pause','일시정지'):t('Play','재생'),playing?pause:play);
    run.disabled=!terms.length;run.style.opacity=run.disabled ? .4 : 1;
    message.textContent=active!==null?t('Release to replay','손을 떼면 복원합니다'):t('Draw a line • Lift to replay','한 획으로 그린 뒤 손을 떼세요');
    then=0;wake();
  }
  function clear(){active=null;path=[];terms=[];trace=[];playing=false;progress=0;update()}
  let demoIndex=0;
  function demo(){
    clear();aspectX=aspectY=1;const sample=demoIndex++%3;
    for(let j=0;j<400;j++){
      const a=TAU*j/400;
      if(sample===0)path.push([.5+sin(a)**3*.35,.45-.026*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]);
      if(sample===1)path.push([.5+.37*cos(3*a+.42),.5+.36*sin(2*a)]);
      if(sample===2){const r=.25+.11*cos(7*a);path.push([.5+r*cos(a),.5+1.07*r*sin(a)])}
    }
    calculate();progress=.63;playing=!motion.matches;update();
  }
  slider.oninput=()=>{rebuild();tone(240+4*Number(slider.value),42,'sine')};
  $('.erase').onclick=()=>{clear();tone(155,80)};
  $('.demo').onclick=()=>{demo();tone(660)};
  run.onclick=()=>{playing=!playing;update();tone(playing?570:280)};
  function strokePoint(e){
    const [x,y]=coords(canvas,e);return [x*aspectX,y*aspectY];
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    clear();active=e.pointerId;canvas.setPointerCapture(active);
    const unit=Math.min(box.w,box.h);aspectX=box.w/unit;aspectY=box.h/unit;
    path=[strokePoint(e)];update();
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==active)return;
    for(const ev of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){
      const p=strokePoint(ev),q=path.at(-1);
      if(Math.hypot(p[0]-q[0],p[1]-q[1])>.002)path.push(p);
    }
    if(path.length>4096)path=path.filter((_,i)=>i%2===0);
    wake();
  };
  canvas.onpointerup=e=>{
    if(e.pointerId!==active)return;
    active=null;path.push(strokePoint(e));
    if(calculate()){playing=true;progress=0;update();tone(524,180,'triangle',.09)}
  };
  canvas.onpointercancel=()=>{if(active!==null)clear()};
  canvas.onkeydown=e=>{
    if(e.key===' '){e.preventDefault();run.click()}
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();clear()}
    if(e.key==='Enter')demo();
  };
  demo();
  return {
    resize(){box=resize(canvas);bg=backdrop(box,'fourier')},
    pause(){then=0},
    tick(now){
      const {w,h,c}=box;
      if(playing&&then)progress=(progress+Math.min(55,now-then)/6500)%1;
      then=now;bg(c);
      const unit=Math.min(w/aspectX,h/aspectY);
      const left=(w-unit*aspectX)/2,top=(h-unit*aspectY)/2;
      c.lineCap='round';c.lineJoin='round';
      const poly=(points,col,thickness,end=points.length)=>{
        c.beginPath();c.lineWidth=thickness;c.strokeStyle=col;
        for(let i=0;i<end;i++)c.lineTo(left+points[i][0]*unit,top+points[i][1]*unit);
        c.stroke();
      };
      if(!terms.length){
        if(active!==null){c.shadowColor='#36ffd7';c.shadowBlur=7;poly(path,'#7affdf',3);c.shadowBlur=0}
        else{c.fillStyle='#9c93c9';c.textAlign='center';c.font='15px Plex, monospace';c.fillText(t('DRAW HERE','여기에 그리세요'),w/2,h/2)}
        return false;
      }
      poly(path,'#aca8d364',1);
      poly(trace,'#fe53a595',1.6);
      let x=left+shift.x*unit,y=top+shift.y*unit;
      c.lineWidth=1;
      for(let i=0;i<+slider.value;i++){
        const {amp,phase,f}=terms[i],angle=TAU*f*progress+phase;
        if(amp*unit>1.5){
          c.beginPath();c.strokeStyle='#74affb85';c.arc(x,y,unit*amp,0,TAU);c.stroke();
          c.beginPath();c.moveTo(x,y);c.strokeStyle='#ffe377';
        }
        x+=amp*unit*cos(angle);y+=amp*unit*sin(angle);
        if(amp*unit>1.5){c.lineTo(x,y);c.stroke()}
      }
      c.shadowColor='#1cfff5';c.shadowBlur=8;
      poly(trace,'#53ffef',2.7,Math.floor(512*progress)+1);
      c.beginPath();c.arc(x,y,4,0,TAU);c.fillStyle='white';c.fill();c.shadowBlur=0;
      return playing;
    }
  };
};
