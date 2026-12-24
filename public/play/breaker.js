// One round is scored independently from rendering, frame rate and persistent records.
class BreakerRound {
  static ranks=[['SSS',850],['SS',800],['S',750],['A',700],['B',600],['C',500],['D',0]];
  life=3;
  bricks=0;
  chain=0;
  longest=0;
  bonus=0;
  elapsed=0;
  start=null;
  result=null;

  resume(now){if(this.start===null&&!this.result)this.start=now}
  pause(now){
    if(this.start===null)return;
    this.elapsed+=Math.max(0,now-this.start);
    this.start=null;
  }
  seconds(now){
    return Math.floor((this.elapsed+(this.start===null?0:Math.max(0,now-this.start)))/1000);
  }
  get score(){return this.result?.total??(10*this.bricks+this.bonus)}
  hit(){
    const extra=Math.min(10,this.chain*2);
    this.bricks++;
    this.chain++;
    this.longest=Math.max(this.longest,this.chain);
    this.bonus+=extra;
    return 10+extra;
  }
  bounce(){this.chain=0}
  miss(){this.bounce();this.life--}
  finish(won,now){
    if(this.result)return this.result;
    this.pause(now);
    const base=10*this.bricks, combo=this.bonus;
    const speed=won?Math.max(0,180-this.seconds(now)):0;
    const life=won?50*(this.life-1):0;
    const total=base+speed+life+combo;
    const grade=BreakerRound.ranks.find(([,min])=>total>=min)[0];
    return this.result={base,speed,life,combo,total,grade};
  }
}

CSLPlay.breaker=api=>{
  const {surface,$,t,clamp,label,coords,resize,wake,tone,motion}=api;
  const {canvas,backdrop,pixels}=api.arcade(api,'CSL BREAKER',
    `<span>${t('SCORE','점수')} <b class="score"></b></span>
     <span>${t('BEST','최고')} <b class="best"></b></span>
     <span>${t('TIME','시간')} <b class="clock"></b></span>
     <span>${t('LIFE','목숨')} <b class="lives"></b></span>`,
    `<span class="instruction" role="status"></span><div class="player-controls"><button class="reset">↻</button><button class="coin"></button></div>`);
  const board=$('.field'), coin=$('.coin'), reset=$('.reset');
  $('.cabinet').classList.add('breaker');
  $('.pixel-type').insertAdjacentHTML('afterend','<b class="edition">2.0</b><button type="button" class="how" aria-expanded="false">?</button>');
  const help=$('.how');
  const comboWords=['','','DOUBLE','TRIPLE','GREAT','AMAZING','UNSTOPPABLE'];
  const ranks=BreakerRound.ranks;
  board.insertAdjacentHTML('beforeend',`
    <div class="streak" hidden></div>
    <button type="button" class="splash" aria-live="polite"></button>
    <div class="finish" hidden></div>
    <div class="guide" hidden>
      <strong>${t('HOW TO SCORE','점수 계산법')}</strong>
      <div>${t('Bricks start at 10 points. Each consecutive hit adds 2, up to 20. A paddle hit or miss breaks the chain.','기본 10점에서 연속 파괴마다 2점씩 올라 최대 20점입니다. 패들에 닿거나 공을 놓치면 콤보가 끝납니다.')}</div>
      <div>${t('Clear all 44 bricks for 1 point per second left under 3 minutes and 50 per spare life.','44개를 모두 깨면 3분에서 남은 초당 1점, 여분의 목숨 하나당 50점을 더합니다.')}</div>
      <div class="ranks">${ranks.map(([g,n])=>'<span><b>'+g+'</b> '+n+'+</span>').join('')}</div>
    </div>`);
  $('.deck').insertAdjacentHTML('beforeend',`<button type="button" class="dismiss" hidden>${t('Close','닫기')}</button>`);
  const dismiss=$('.dismiss');
  const splash=$('.splash'),clock=$('.clock'),streak=$('.streak'),finish=$('.finish'),guide=$('.guide');
  const instructions=$('.instruction'),lifeIcons=$('.lives');
  label(reset,t('Restart game','처음부터'));
  label(help,t('Scoring and grades','점수와 등급 안내'));
  // Keep instructions accessible without a native tooltip over the playfield.
  const controlsLabel=t('Move with touch or arrows. Space starts or pauses.','터치 또는 화살표로 이동, 스페이스바로 시작과 일시정지');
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
  const energy=['#67fff0','#67fff0','#78caff','#bc95ff','#ff66bc','#ffa050','#ffe579'];
  const key='csl.bricks.v2.best';
  function readBest(){
    try{
      const value=Number(localStorage.getItem(key));
      if(Number.isSafeInteger(value)&&value>0)return value;
    }catch{}
    return 0;
  }
  let best=readBest(),previous=best;
  let box,bg,blocks,particles,tail,labels,px,pw,ball,mode,run,last=null,acc=0,stepDir=0,touchId=null;
  let lastSecond=-1,endAt=0,tallies=[],celebrate=false,calloutAge=0;
  const two=n=>String(n).padStart(2,'0'),digits=n=>String(n).padStart(4,'0');
  function updateTime(now){
    const s=run.seconds(now);
    if(s===lastSecond)return;
    lastSecond=s;clock.textContent=two(Math.floor(s/60))+':'+two(s%60);
  }
  function hud(){
    $('.score').textContent=digits(run.score);
    $('.best').textContent=digits(best);
    const heart='<svg aria-hidden="true" viewBox="0 0 11 10"><path fill="currentColor" d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1Z"/></svg>';
    lifeIcons.innerHTML=heart.repeat(run.life)+'<i>'+heart.repeat(3-run.life)+'</i>';
    lifeIcons.setAttribute('aria-label',run.life+t(' lives','번 남음'));
    updateTime(performance.now());
  }
  function storeBest(){
    if(run.score<=best)return;
    const saved=readBest();
    if(saved>best)previous=Math.max(previous,saved);
    best=Math.max(run.score,saved);
    if(run.score>saved){
      try{localStorage.setItem(key,String(best))}catch{}
    }
  }
  function syncBest(e){
    if(e.key!==key&&e.key!==null)return;
    best=readBest();previous=Math.max(previous,best);hud();
  }
  function status(next){
    const now=performance.now();
    if(next==='play')run.resume(now);else run.pause(now);
    mode=next;touchId=null;last=null;acc=0;stepDir=0;
    const live=mode==='play',done=!!run.result;
    const txt={ready:t('Start','시작'),serve:t('Launch','발사'),play:t('Pause','정지'),
      pause:t('Resume','계속'),win:t('Replay','다시'),over:t('Retry','다시')};
    const banner={ready:'PRESS START',serve:'TRY AGAIN',pause:'PAUSED'};
    coin.textContent=txt[mode];splash.hidden=live||done;
    if(!splash.hidden){splash.innerHTML=pixels(banner[mode]);splash.setAttribute('aria-label',txt[mode])}
    finish.hidden=!done;
    streak.hidden=!live||run.chain<2||calloutAge<=0;
    instructions.textContent=done?t('Max combo ×','최대 콤보 ×')+run.longest:t('Drag or use ← →','드래그 또는 ← → 이동');
    canvas.style.cursor=live?'ew-resize':done?'default':'pointer';
    canvas.style.touchAction=live?'none':'pan-y';
    hud();wake();
  }
  function showGuide(open){
    if(open&&mode==='play')status('pause');
    guide.hidden=dismiss.hidden=!open;
    $('.player-controls').hidden=open;
    instructions.hidden=open;
    splash.inert=open;
    canvas.inert=open;
    help.setAttribute('aria-expanded',String(open));
    if(open){guide.scrollTop=0;dismiss.focus({preventScroll:true})}
  }
  help.onclick=()=>showGuide(guide.hidden);
  dismiss.onclick=()=>{showGuide(false);help.focus({preventScroll:true})};
  function serve(){
    tail=[];px=W/2;pw=115;
    const dir=Math.random()<.5?-1:1;
    ball={x:px,y:py-r-.5,vx:dir*114,vy:-212};
  }
  function restart(){
    canvas.setAttribute('aria-label',controlsLabel);
    instructions.removeAttribute('aria-label');
    showGuide(false);run=new BreakerRound();previous=best;particles=[];blocks=[];labels=[];
    endAt=0;lastSecond=-1;calloutAge=0;celebrate=false;tallies=[];finish.replaceChildren();
    rows.forEach((row,i)=>[...row].forEach((ch,j)=>{
      if(ch==='1')blocks.push({x:(W-bw*row.length)/2+j*bw,y:22+i*bh,w:bw-3,h:bh-3,col:paint[i]});
    }));
    serve();status('ready');
  }
  function action(){
    showGuide(false);
    if(mode==='play'){status('pause');return}
    if(run.result)restart();
    status('play');tone(493,115);
  }
  function move(x){
    px=clamp(x,pw/2,W-pw/2);
    if(mode==='ready'||mode==='serve')ball.x=px;
    wake();
  }
  function complete(won){
    endAt=performance.now();
    const result=run.finish(won,endAt);
    storeBest();
    celebrate=result.total>previous;
    status(won?'win':'over');
    const rows=[
      [t('Bricks','벽돌 점수'),result.base],
      [t('Time bonus','시간 보너스'),result.speed],
      [t('Life bonus','생존 보너스'),result.life],
      [t('Combo bonus','콤보 보너스'),result.combo],
      [t('Total','최종 점수'),result.total]
    ];
    const title=won?'YOU WIN':'GAME OVER';
    const record=t('NEW HIGH SCORE','최고 기록 경신');
    const grade=t('Grade','등급');
    const headline=t(won?'You win':'Game over',won?'클리어':'게임 종료');
    finish.innerHTML=`
      <div class="end-title" aria-hidden="true">${pixels(title)}</div>
      <div class="results-body" aria-hidden="true">
        <div class="emblem">
          <span>${grade}</span>
          <div class="rank">${pixels(result.grade)}</div>
          <div class="starline">✦ ★ ✦</div>
        </div>
        <div class="ledger">${rows.map(([name])=>'<div><span>'+name+'</span><i></i><b></b></div>').join('')}</div>
      </div>
      <div class="new-best" aria-hidden="true">${celebrate?'★ '+record+' ★':''}</div>`;
    finish.dataset.win=String(won);
    const counters=finish.querySelectorAll('.ledger b');
    tallies=rows.map(([,n],i)=>({n,el:counters[i],prefix:i>0&&i<4?'+':''}));
    const summary=[headline,grade+' '+result.grade,...rows.map(v=>v.join(' '))];
    if(celebrate)summary.push(record);
    canvas.setAttribute('aria-label',summary.join(', '));
    splash.setAttribute('aria-label',headline);
    instructions.setAttribute('aria-label',summary.join(', '));
    animateResults(motion.matches?3000:0);
  }
  function animateResults(ms){
    for(const [i,{el,n,prefix}] of tallies.entries()){
      const progress=clamp((ms-i*215)/270,0,1);
      const value=prefix+Math.round(n*(1-(1-progress)**3));
      if(el.textContent!==value)el.textContent=value;
    }
    finish.classList.toggle('tallied',ms>=1130);
  }
  function lose(){
    run.miss();tone(110,260,'sawtooth',.026);
    if(!run.life)complete(false);else{serve();status('serve')}
  }
  function hit(i){
    const b=blocks[i];blocks.splice(i,1);
    const points=run.hit(),level=Math.min(6,run.chain),ink=energy[level];
    const x=b.x+b.w*.5,y=b.y+b.h*.5;
    if(!motion.matches){
      for(let j=0;j<6+level*3;j++){
        const angle=Math.random()*2*Math.PI,v=45+Math.random()*(70+level*16);
        particles.push({x,y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v-40,l:.42,col:j%2?ink:b.col});
      }
      // Keep two recent hits visible on opposite sides of the impact.
      const offset=Math.max(26,19*W/box.w);
      const side=run.chain%2?1:-1;
      const fx=clamp(x+side*offset,offset,W-offset);
      labels=labels.filter(msg=>Math.abs(msg.x-fx)>2*offset*.85).slice(-1);
      labels.push({x:fx,y:Math.max(44,y),points,ink,l:.55});
    }
    if(level>=2){
      streak.innerHTML='<b>×'+run.chain+'</b>'+pixels(comboWords[level])+'<strong>!</strong>';
      streak.style.color=ink;streak.hidden=false;calloutAge=1.05;
    }
    tone(392*2**((7-Math.floor((b.y-22)/bh))/12),90);
    // Tie paddle growth and ball speed to progress, regardless of bonus points.
    if(run.bricks%10===0){pw=Math.min(155,pw+9);move(px)}
    if(!blocks.length){complete(true);tone(988,420,'triangle',.1)}
    else{storeBest();hud()}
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
      run.bounce();streak.hidden=true;calloutAge=0;
      const angle=clamp((b.x-px)/(pw*.5),-1,1)*1.06;
      const v=Math.min(385,252+run.bricks*2.8);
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
    for(const msg of labels)msg.l-=dt;
    labels=labels.filter(msg=>msg.l>0);
    if(calloutAge>0){
      calloutAge-=dt;
      if(calloutAge<=0)streak.hidden=true;
    }
    if(!motion.matches){
      tail.push([b.x,b.y]);
      const length=14+Math.min(6,run.chain)*3;
      if(tail.length>length)tail.splice(0,tail.length-length);
    }
  }
  // Draw finite, time-based fireworks. The board stops requesting frames after the finale.
  function fireworks(c,ms,w,h){
    const size=Math.min(w,h);
    for(let n=0;n<8;n++){
      const age=(ms-800-235*n)/910;
      if(age<0||age>=1)continue;
      const x=(n%2?.95:.05)*w, y=h*(.08+((n*3)%7)*.12);
      const radius=size*(.14+.02*(n%3))*(1-(1-age)**3);
      c.globalAlpha=1-age*age;
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12+n, r=radius*(i%2?1:.72);
        c.fillStyle=i%3?'#ffcb47':'#fffbd0';
        const k=Math.max(2,size*.012)*(1-age*.6);
        const sx=x+Math.cos(a)*r, sy=y+Math.sin(a)*r+size*.12*age*age;
        if(sx>w*.07&&sx<w*.93&&sy>h*.23&&sy<h*.78)continue;
        c.fillRect(sx,sy,k,k);
      }
    }
    c.globalAlpha=1;
  }
  function draw(now){
    const {c,w,h}=box;
    bg(c);
    if(run.result){
      const ms=motion.matches?4000:Math.max(0,now-endAt);
      c.fillStyle='#0909239c';c.fillRect(0,0,w,h);
      animateResults(ms);
      if(celebrate)fireworks(c,ms,w,h);
      return ms<(celebrate?3450:1210);
    }
    c.save();c.scale(w/W,h/H);
    for(const b of blocks){
      c.fillStyle=b.col;c.fillRect(b.x,b.y,b.w,b.h);
      c.fillStyle='#ffffff99';c.fillRect(b.x,b.y,b.w,2);c.fillRect(b.x,b.y,2,b.h-3);
      c.fillStyle='#28004060';c.fillRect(b.x,b.y+b.h-3,b.w,3);
    }
    const ink=energy[Math.min(6,run.chain)];
    if(!motion.matches){
      for(const p of particles){
        c.globalAlpha=Math.min(1,p.l*4);c.fillStyle=p.col;c.fillRect(p.x,p.y,4,4);
      }
      for(let i=0;i<tail.length;i++){
        const k=i/tail.length,side=4+7*k;
        c.globalAlpha=.72*k*k;c.fillStyle=ink;
        c.fillRect(tail[i][0]-side/2,tail[i][1]-side/2,side,side);
      }
    }
    c.globalAlpha=1;
    c.shadowColor=ink;c.shadowBlur=10;
    c.fillStyle=ink;c.fillRect(px-pw/2,py,pw,11);
    c.fillStyle='#c3fffd';c.fillRect(px-pw/2,py,pw,3);
    c.fillStyle='#ff58b1';
    for(const x of [px-pw/2,px+pw/2-10])c.fillRect(x,py,10,11);
    c.restore();
    const radius=Math.max(4,r*w/W);
    c.save();
    c.textAlign='center';c.lineJoin='round';c.strokeStyle='#10092d';c.lineWidth=4;
    c.font='bold '+clamp(w*.032,14,25)+'px Plex, monospace';
    if(!motion.matches)for(const msg of labels){
      const x=msg.x*w/W,y=Math.max(16,msg.y*h/H-(.55-msg.l)*h*.18);
      c.globalAlpha=Math.min(1,msg.l*3.5);c.fillStyle=msg.ink;
      c.strokeText('+'+msg.points,x,y);c.fillText('+'+msg.points,x,y);
    }
    c.globalAlpha=1;
    c.fillStyle=run.chain>1?ink:'#ffffff';c.shadowColor=ink;c.shadowBlur=14;
    c.beginPath();c.arc(ball.x*w/W,ball.y*h/H,radius,0,Math.PI*2);c.fill();
    c.shadowBlur=0;c.fillStyle='white';
    c.beginPath();c.arc(ball.x*w/W-1,ball.y*h/H-1,radius*.52,0,Math.PI*2);c.fill();
    c.restore();
    if(!streak.hidden)streak.style.opacity=Math.abs(ball.y/H-.57)<.08?'0.45':'1';
    return mode==='play';
  }
  canvas.onpointerdown=e=>{
    if(run.result||!guide.hidden||e.button!==0||!e.isPrimary)return;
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
    if(!guide.hidden){
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss.click()}
      return;
    }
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
  window.addEventListener('storage',syncBest);
  reset.onclick=restart;
  splash.onclick=coin.onclick=()=>{action();canvas.focus({preventScroll:true})};
  restart();
  return {
    stop(){
      window.removeEventListener('storage',syncBest);
      surface.removeEventListener('keydown',keydown);
      surface.removeEventListener('keyup',release);
      window.removeEventListener('blur',suspend);
      window.removeEventListener('orientationchange',suspend);
    },
    pause:suspend,
    resize(){box=resize(canvas);bg=backdrop(box,'breaker')},
    tick(now){
      if(mode==='play'){
        acc+=last===null?0:clamp((now-last)*.001,0,.06);last=now;
        while(acc>=1/144&&mode==='play'){acc-=1/144;step(1/144)}
        updateTime(now);
      }
      return draw(now);
    }
  };
};
