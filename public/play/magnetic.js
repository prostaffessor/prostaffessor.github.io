CSLPlay.magnetic=({surface,t,$,label,coords,resize,wake,motion})=>{
  surface.innerHTML=`
    <div class="crosses"><i></i><i></i><i></i><i></i></div>
    <canvas tabindex="0" role="img"></canvas>
    <div class="invite"><svg viewBox="0 0 22 22" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m4 3 5 16 3-7 7-3zM2 10H0M10 2V0m-6 0v1m9 5 2-2"/></svg>${t('Touch or drag the particles','입자를 터치하거나 움직여 보세요')}</div>`;
  const canvas=$('canvas');
  label(canvas,t('Magnetic CSL. Drag or press space to scatter the particles.','마그네틱 CSL. 드래그하거나 스페이스바로 입자를 흩어 보세요.'));
  let box,points=[],dust=[],pointer=null,release=false,hoverUntil=0,last=0,animated=0,age=0,awake=0,burst=0,alive=true;
  const TAU=Math.PI*2, colors=['#082dc6','#1242e9','#2158ff','#427aff','#789aff','#a9bcff'];
  // Deterministic blue-noise-like stippling throughout an extruded letter mask.
  function seed(){
    if(!alive)return;
    const mask=document.createElement('canvas');mask.width=1100;mask.height=470;
    const ctx=mask.getContext('2d',{willReadFrequently:true});
    ctx.font='910 470px Inter, Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.letterSpacing='26px';
    const m=ctx.measureText('CSL'),height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
    ctx.translate(550,235);ctx.scale(1060/m.width,410/height);
    ctx.fillText('CSL',13,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
    const data=ctx.getImageData(0,0,1100,470).data;
    let state=820;
    function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
    const ink=(x,y)=>data[4*(y*1100+x)+3]>80;
    points=[];dust=[];
    for(let j=0;j<470;j+=3)for(let i=0;i<1100;i+=3){
      const x=i+(rand()*3|0),y=j+(rand()*3|0);
      if(!ink(x,y))continue;
      const rim=!ink(x-5,y+6)||!ink(x+5,y-6);
      const z=rim?rand():rand()**5;
      const v=(y-235)/468;
      const shade=rim?0:Math.min(4,Math.floor(rand()*2.5+z+(.4-v)));
      points.push({x:(x-550)/1100,y:v,z,dx:0,dy:0,vx:0,vy:0,k:shade,r:(rim?1.18:.91)+rand()*.53});
      if(rand()<.16){
        const a=rand()*TAU,rad=rand()**3;
        dust.push({x:(x-550)/1100+Math.cos(a)*rad*.12,y:v+Math.sin(a)*rad*.36,a,k:rand()<.5?4:5,r:.55+rand()*.77});
      }
    }
    points.sort((a,b)=>b.k-a.k);
    for(let n=0;n<7;n++)for(let j=0;j<430;j++){
      const a=j*TAU/430;
      dust.push({orbit:n,a:a+.01*rand(),k:n%3===0?4:5,r:rand()*.9+.35});
    }
    wake();
  }
  function move(e){
    hoverUntil=e.pointerType==='mouse'&&!e.buttons?performance.now()+1050:0;
    const [x,y]=coords(canvas,e);pointer={x,y};release=false;awake=1;wake();
  }
  canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);move(e);burst=1};
  canvas.onpointermove=e=>{if(e.isPrimary)move(e)};
  canvas.onpointerup=()=>{release=true;wake()};
  canvas.onpointerleave=canvas.onpointercancel=()=>{if(!release)pointer=null;wake()};
  canvas.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();hoverUntil=0;pointer={x:.5,y:.5};burst=1;awake=1;wake()}
  };
  canvas.onkeyup=canvas.onblur=()=>{pointer=null};
  document.fonts.load('900 80px Inter','CSL').then(seed,seed);
  return {
    resize(){box=resize(canvas)},
    stop(){alive=false},
    pause(){pointer=null;last=0},
    tick(now){
      if(!box||!points.length)return false;
      if(last&&now-last<(awake?15:38)&&!motion.matches)return true;
      const {w,h,c}=box, dt=Math.min(2.8,(now-last)/16.7)||1;last=now;
      if(!motion.matches){age+=dt*.016;animated+=dt*.016}
      const room=h-(h<300?26:40), cy=room/2;
      const width=Math.min(w*.9,Math.max(1,room)*1.68),height=width*.417;
      const halo=Math.min(.94,(cy-6)/(height*.89)),tilt=Math.sin(age*.54)*.018-.061;
      if(hoverUntil&&now>hoverUntil)pointer=null;
      const px=pointer?.x*w,py=pointer?.y*h;
      const reach=width*(.17+.16*burst),r2=reach**2;
      c.clearRect(0,0,w,h);c.globalAlpha=.76;
      for(const p of dust){
        let x,y;
        if(p.orbit!==undefined){
          const u=p.orbit/6,a=p.a+age*.12;
          x=Math.cos(a)*(.492+u*.046);y=Math.sin(a)*(.63+u*.10);
          y+=x*(.67-u*1.25)+.08*Math.sin(3*a+u*2+age*.5);
        }else{
          x=p.x+.009*Math.sin(age+p.a);y=p.y+.018*Math.cos(age+p.a);
        }
        c.fillStyle=colors[p.k];
        const d=p.r*width/525;
        c.fillRect(w*.5+x*width*.978,cy+(y+tilt*x)*height*(p.orbit===undefined ? .94 : halo),d,d);
      }
      c.globalAlpha=.94;
      let color=-1,energy=0;
      for(const p of points){
        const fx=w*.5+width*(p.x-(.037+.014*Math.sin(age*.8))*(p.z-.28)+.01*p.y);
        const fy=cy+height*(p.y+tilt*p.x*2.25+.107*(p.z-.28)+.012*Math.sin(age*1.1+p.x*6+p.y*4));
        if(awake){
          const dx=fx-px,dy=fy-py,sq=dx*dx+dy*dy;
          if(pointer&&sq<r2){
            const f=(1-sq/r2)**2;
            const force=(.18+.48*burst)*f*dt;
            p.vx+=force*(dx-dy*.55);p.vy+=force*(dy+dx*.55);
          }
          const drag=.78**dt;
          p.vx=(p.vx-.052*p.dx*dt)*drag;p.vy=(p.vy-.052*p.dy*dt)*drag;
          p.dx+=p.vx*dt;p.dy+=p.vy*dt;energy+=Math.abs(p.dx)+Math.abs(p.dy);
        }
        if(color!==p.k){color=p.k;c.fillStyle=colors[color]}
        const d=p.r*width/484;
        c.fillRect(fx+p.dx,fy+p.dy,d,d);
      }
      if(release){pointer=null;release=false}
      burst*=.88**dt;awake=pointer||energy>8;
      return !!awake||(!motion.matches&&animated<8);
    }
  };
};
