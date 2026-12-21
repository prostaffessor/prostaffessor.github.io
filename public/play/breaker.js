CSLPlay.breaker=api=>{
  const {surface,$,t,clamp,label,coords,resize,wake,tone}=api;
  const {canvas,backdrop,pixels}=api.arcade(api,'CSL BREAKER',
    `<span>${t('SCORE','점수')} <b class="score"></b></span><span>${t('BEST','최고')} <b class="best"></b></span><span class="lives"></span>`,
    `<span class="instruction"></span><div class="player-controls"><button class="reset">↻</button><button class="coin"></button></div>`);
  const board=$('.field'),coin=$('.coin'),reset=$('.reset');
  board.insertAdjacentHTML('beforeend','<button class="splash" aria-live="polite"></button>');
  const splash=$('.splash');
  label(reset,t('Restart game','처음부터'));
  label(canvas,t('Move the paddle with touch or arrows. Space starts and pauses.','터치 또는 화살표로 이동, 스페이스바로 시작과 일시정지'));
  const W=600,H=390,py=341,r=7,bh=18,bw=29;
  const rows=[
    '01111 01111 10000',
    '11000 11000 10000',
    '10000 10000 10000',
    '10000 01110 10000',
    '10000 00001 10000',
    '11000 00011 11000',
    '01111 11110 11111'
  ];
  const paint=['#68ffef','#52c6ff','#8f86ff','#c272ff','#ff62af','#ff8764','#ffdf71'];
  const key='csl.bricks.best';
  let best=0;
  try{best=Number(localStorage.getItem(key))||0}catch{}
  let box,bg,blocks,particles,tail,px,pw,ball,mode,score,life,last=0,acc=0,stepDir=0,touchId=null;
  function hud(){
    $('.score').textContent=String(score).padStart(4,'0');
    $('.best').textContent=String(best).padStart(4,'0');
    $('.lives').textContent='♥'.repeat(life)+'♡'.repeat(3-life);
    $('.lives').setAttribute('aria-label',life+t(' lives','번 남음'));
  }
  function status(next){
    mode=next;touchId=null;last=0;acc=0;stepDir=0;
    const live=mode==='play',done=mode==='win'||mode==='over';
    const txt={ready:t('Start','시작'),serve:t('Launch','발사'),play:t('Pause','정지'),
      pause:t('Resume','계속'),win:t('Replay','다시'),over:t('Retry','다시')};
    const banner={ready:'PRESS START',serve:'TRY AGAIN',win:'YOU WIN',over:'GAME OVER',pause:'PAUSED'};
    coin.textContent=txt[mode];splash.hidden=live;
    if(!live){splash.innerHTML=pixels(banner[mode]);label(splash,txt[mode])}
    $('.instruction').textContent=done?(t('Final score ','최종 점수 ')+score):t('Drag or use ← →','드래그 또는 ← → 이동');
    canvas.style.cursor=live?'ew-resize':'pointer';
    canvas.style.touchAction=live?'none':'pan-y';
    hud();wake();
  }
  function serve(){
    tail=[];px=W/2;pw=115;
    const dir=Math.random()<.5?-1:1;
    ball={x:px,y:py-r-.5,vx:dir*114,vy:-212};
  }
  function restart(){
    score=0;life=3;particles=[];blocks=[];
    rows.forEach((row,i)=>[...row].forEach((ch,j)=>{
      if(ch==='1')blocks.push({x:(W-bw*row.length)/2+j*bw,y:22+i*bh,w:bw-3,h:bh-3,col:paint[i]});
    }));
    serve();status('ready');
  }
  function action(){
    if(mode==='play'){status('pause');return}
    if(mode==='win'||mode==='over')restart();
    status('play');tone(493,115);
  }
  function move(x){
    px=clamp(x,pw/2,W-pw/2);
    if(mode==='ready'||mode==='serve')ball.x=px;
    wake();
  }
  function lose(){
    life--;tone(110,260,'sawtooth',.026);
    if(life===0)status('over');else{serve();status('serve')}
  }
  function hit(i){
    const b=blocks[i];blocks.splice(i,1);
    for(let j=0;j<8;j++)particles.push({x:b.x+b.w*.5,y:b.y+b.h*.5,vx:Math.random()*190-95,vy:-Math.random()*145,l:.36,col:b.col});
    score+=10;
    if(score>best){
      best=score;
      try{localStorage.setItem(key,String(best))}catch{}
    }
    tone(392*2**((7-Math.floor((b.y-22)/bh))/12),90);
    if(score%100===0){pw=Math.min(155,pw+9);move(px)}
    hud();if(!blocks.length){status('win');tone(988,420,'triangle',.1)}
  }
  // Fixed time step keeps the maximum ball travel below the radius on slow phones.
  function step(dt){
    const b=ball;
    if(stepDir)move(px+stepDir*470*dt);
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<=r||b.x>=W-r){
      b.x=clamp(b.x,r,W-r);b.vx=b.x===r?Math.abs(b.vx):-Math.abs(b.vx);tone(220,40);
    }
    if(b.y<=r){b.y=r;b.vy=Math.abs(b.vy);tone(220,40)}
    if(b.y>H+r){lose();return}
    if(b.vy>0&&b.y+r>=py&&b.y-r<=py+4&&Math.abs(b.x-px)<=pw/2+r){
      const angle=clamp((b.x-px)/(pw*.5),-1,1)*1.06;
      const v=Math.min(385,252+score*.28);
      b.vx=v*Math.sin(angle);b.vy=-v*Math.cos(angle);b.y=py-r;
      tone(294,62);
    }
    for(let i=blocks.length-1;i>=0;i--){
      const brick=blocks[i];
      const dx=b.x-clamp(b.x,brick.x,brick.x+brick.w);
      const dy=b.y-clamp(b.y,brick.y,brick.y+brick.h);
      const d=Math.hypot(dx,dy);
      if(d>r||dx*b.vx+dy*b.vy>=0)continue;
      if(Math.abs(dx)>Math.abs(dy)){
        b.x=dx<0?brick.x-r:brick.x+brick.w+r;b.vx*=-1;
      }else{
        b.y=dy<0?brick.y-r:brick.y+brick.h+r;b.vy*=-1;
      }
      hit(i);break;
    }
    for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=350*dt;p.l-=dt}
    particles=particles.filter(p=>p.l>0);
    tail.push([b.x,b.y]);if(tail.length>15)tail.shift();
  }
  function draw(){
    const {c,w,h}=box;bg(c);
    c.save();c.scale(w/W,h/H);
    for(const b of blocks){
      c.fillStyle=b.col;c.fillRect(b.x,b.y,b.w,b.h);
      c.fillStyle='#ffffff69';c.fillRect(b.x,b.y,b.w,2);
      c.fillStyle='#28004060';c.fillRect(b.x,b.y+b.h-3,b.w,3);
    }
    for(const p of particles){c.fillStyle=p.col;c.fillRect(p.x,p.y,4,4)}
    for(let i=0;i<tail.length;i++){
      c.globalAlpha=.56*(i/15);c.fillStyle='#66eeff';
      c.fillRect(tail[i][0]-4,tail[i][1]-4,8,8);
    }
    c.globalAlpha=1;
    c.shadowColor='#32ffe7';c.shadowBlur=12;
    c.fillStyle='#66ffe9';c.fillRect(px-pw/2,py,pw,11);
    c.fillStyle='#c3fffd';c.fillRect(px-pw/2,py,pw,3);
    c.fillStyle='#ff58b1';
    for(const x of [px-pw/2,px+pw/2-10])c.fillRect(x,py,10,11);
    c.fillStyle='#ffffff';
    c.beginPath();c.ellipse(ball.x,ball.y,r,r*(w/W)/(h/H),0,0,2*Math.PI);c.fill();
    c.restore();
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    touchId=e.pointerId;canvas.setPointerCapture(touchId);
    if(mode==='play')move(coords(canvas,e)[0]*W);
  };
  canvas.onpointermove=e=>{
    if(mode==='play'&&(e.pointerType==='mouse'||touchId===e.pointerId))move(coords(canvas,e)[0]*W);
  };
  canvas.onpointerup=e=>{
    if(touchId!==e.pointerId)return;
    touchId=null;
    if(mode!=='play'&&mode!=='over'&&mode!=='win')action();
  };
  canvas.onpointercancel=()=>{touchId=null;if(mode==='play')status('pause')};
  function keydown(e){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();stepDir=e.key==='ArrowLeft'?-1:1;
      if(!e.repeat)move(px+stepDir*21);
    }
    if(e.target===canvas&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)action()}
  }
  surface.addEventListener('keydown',keydown);
  function release(){stepDir=0}
  surface.addEventListener('keyup',release);
  const suspend=()=>{if(mode==='play')status('pause')};
  window.addEventListener('blur',suspend);
  window.addEventListener('orientationchange',suspend);
  reset.onclick=restart;
  splash.onclick=coin.onclick=()=>{action();canvas.focus({preventScroll:true})};
  restart();
  return {
    stop(){surface.removeEventListener('keydown',keydown);surface.removeEventListener('keyup',release);window.removeEventListener('blur',suspend);window.removeEventListener('orientationchange',suspend)},
    pause:suspend,
    resize(){box=resize(canvas);bg=backdrop(box,'breaker')},
    tick(now){
      if(mode==='play'){
        acc+=last?Math.min(.06,(now-last)*.001):0;last=now;
        while(acc>=1/144&&mode==='play'){acc-=1/144;step(1/144)}
      }
      draw();return mode==='play';
    }
  };
};
