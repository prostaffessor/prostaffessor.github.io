CSLPlay.magnetic=({surface,t,$,label,coords,resize,wake,motion})=>{
  surface.innerHTML=`
    <div class="regalia" aria-hidden="true"></div>
    <canvas tabindex="0" role="img"></canvas>
    <div class="invite"><svg viewBox="0 0 22 22" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m4 3 5 16 3-7 7-3zM2 10H0M10 2V0m-6 0v1m9 5 2-2"/></svg>${t('Touch or drag the logo','로고를 터치하거나 움직여 보세요')}</div>`;
  const canvas=$('canvas');
  label(canvas,t('Magnetic CSL. Drag or press space to scatter the particles.','마그네틱 CSL. 드래그하거나 스페이스바로 입자를 흩어 보세요.'));
 const frame=$('.regalia'),sw=240,sh=240;
 let ready=false,dead=false;
 const im=new Image();
 im.onload=()=>{if(!dead){ready=true;wake()}};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(surface.dataset.symbol.replace('width="240" height="240"','width="1024" height="1024"'));
 function draw(c,x,y,w){if(ready)c.drawImage(im,x,y,w,w)}
 let view,wn,left,top,pts=[],pointer,time=-5000,hold=false;
 function seed(){
   if(!ready||pts.length)return;
   const sample=document.createElement('canvas');sample.width=456;sample.height=Math.ceil(456*sh/sw);
   const ctx=sample.getContext('2d',{willReadFrequently:true});draw(ctx,0,0,456);
   const pixels=ctx.getImageData(0,0,sample.width,sample.height).data;
   for(let y=1;y<sample.height;y+=2)for(let x=1;x<456;x+=2){
     const offset=(y*456+x)*4;if(pixels[offset+3]<110)continue;
     pts.push([x/456,y/456,'rgb('+pixels[offset]+','+pixels[offset+1]+','+pixels[offset+2]+')',(Math.sin(x*59+y*17)+1)*.5]);
   }
 }
 function move(e){
   if(!e.isPrimary||motion.matches)return;
   pointer=coords(canvas,e);time=performance.now();seed();wake();
 }
 canvas.onpointerdown=e=>{if(e.isPrimary){canvas.setPointerCapture(e.pointerId);hold=true;move(e)}};
 canvas.onpointermove=e=>{if(e.pointerType!=='touch'||hold)move(e)};
 function up(){hold=false;time=Math.min(time,performance.now()-450);wake()}
 canvas.onpointercancel=canvas.onpointerup=canvas.onpointerleave=up;
 canvas.onkeydown=e=>{
   if(![' ','Enter'].includes(e.key))return;
   e.preventDefault();seed();time=performance.now();pointer=[.5,.46];wake();
 };
 return {
  stop(){dead=true},
  resize(){
   view=resize(canvas);const {w,h}=view;
   const space=h-(h<320?31:44),size=Math.min(w*.99,space);
   Object.assign(frame.style,{width:size+'px',height:size+'px',left:(w-size)/2+'px',top:(space-size)/2+'px'});
   wn=size*.51;
   left=(w-wn)/2;top=(space-wn)/2;
  },
  pause(){hold=false;pointer=null},
  tick(now){
    const {w,h,c}=view;
    c.clearRect(0,0,w,h);draw(c,left,top,wn);
    if(!pointer||motion.matches)return false;
    const strength=hold?1:Math.max(0,Math.min(1,(1020-(now-time))/530));
    if(!strength){pointer=null;return false}
    const px=pointer[0]*w,py=pointer[1]*h,reach=wn*.225*strength;
    c.save();c.globalCompositeOperation='destination-out';
    c.beginPath();c.arc(px,py,reach,0,2*Math.PI);c.fill();c.restore();
    for(const [u,v,ink,k] of pts){
      const x=left+u*wn-px,y=top+v*wn-py,rad=x*x+y*y;
      if(rad>reach*reach)continue;
      const power=(1-rad/(reach*reach))**2;
      const a=power*(2.7+k*5.2),wobble=power*(k-.5)*wn*.048;
      const size=wn/236*(1+.4*k);
      c.globalAlpha=1-power*.21;c.fillStyle=ink;
      c.fillRect(px+x+(x-y*.5)*a+wobble,py+y+(y+x*.5)*a+wobble,size,size);
    }
    c.globalAlpha=1;return !hold;
  }
 }
};
