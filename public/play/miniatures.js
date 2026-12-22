// Short, passive demonstrations. Games and audio load only on selection.
(()=>{
  const TAU=Math.PI*2, {sin,cos}=Math;
  function dot(c,x,y,r,ink){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=ink;c.fill();
  }
  function line(c,x,y,X,Y){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function terrain(c,t){
    c.fillStyle='#e9f2ff';c.fillRect(0,0,240,120);
    c.fillStyle='#8ba4dc9c';
    for(let x=8;x<240;x+=12)for(let y=6;y<120;y+=12)c.fillRect(x,y,1.35,1.35);
    const n=26,angle=-.59+.46*sin(t*TAU),s=sin(angle),k=cos(angle);
    const project=(x,y)=>{
      const z=29*Math.exp(-((x+.22)**2+(y+.17)**2)*23)+25*Math.exp(-((x-.27)**2+(y-.08)**2)*33)
        -23*Math.exp(-((x+.025)**2+(y-.09)**2)*29)+4*sin(8*x+4*y);
      return [120+153*(k*x-s*y),63+65*(s*x+k*y)-z,z]
    };
    const pts=Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>project(i/n-.5,j/n-.5)));
    const quads=[];
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)quads.push([s*i+k*j,i,j]);
    c.lineWidth=.73;c.strokeStyle='#194ba9c4';c.lineJoin='round';
    for(const [,i,j] of quads.sort((a,b)=>a[0]-b[0])){
      const v=[pts[i][j],pts[i+1][j],pts[i+1][j+1],pts[i][j+1]];
      c.beginPath();for(const [x,y] of v)c.lineTo(x,y);c.closePath();
      c.fillStyle='hsl('+(215-.42*v[0][2])+' 96% '+(69+v[0][2]*.96)+'%)';
      c.fill();c.stroke();
    }
    for(const [u,v,col] of [[-.29,-.08,'#124eff'],[.34,.12,'#144fff'],[.04,.14,'#ff365e']]){
      const [x,y]=project(u,v);
      c.beginPath();c.strokeStyle=col;c.lineWidth=1.6;c.arc(x,y,7.5+4*sin(t*TAU)**2,0,TAU);c.stroke();
      dot(c,x,y,5.4,'#fff');dot(c,x,y,4.1,col);
    }
  }
  function night(c,grid){
    const g=c.createLinearGradient(0,0,0,120);
    g.addColorStop(0,'#0b0b24');g.addColorStop(1,'#211342');
    c.fillStyle=g;c.fillRect(0,0,240,120);
    for(let i=0;i<89;i++){
      const x=(i*.754877666%1)*240,y=(i*.56984029%1)*120;
      c.fillStyle=i%5?'#92aeff80':'#ffccff99';
      c.fillRect(x,y,1.1,1.1);
      if(i%17===1){c.fillRect(x-1.5,y,4,1);c.fillRect(x,y-1.5,1,4)}
    }
    if(grid){
      c.strokeStyle='#8391ec35';c.lineWidth=.75;
      for(let x=0;x<=240;x+=15)line(c,x,0,x,120);
      for(let y=0;y<=120;y+=15)line(c,0,y,240,y);
    }
  }
  function fourier(c,t){
    night(c,true);
    const progress=(.64+t)%1;
    c.lineCap='round';c.lineJoin='round';
    const path=(p,color,weight)=>{
      c.beginPath();
      for(let i=0;i<=240*p;i++){
        const a=TAU*i/240;
        c.lineTo(120+58*sin(a)**3,54-3.09*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)));
      }
      c.strokeStyle=color;c.lineWidth=weight;c.stroke();
    };
    // Counter-rotating components of x=16 sin³(a) and the four cosine terms of y.
    let x=120,y=54;
    const terms=[[1,12,-13],[2,0,5],[3,-4,2],[4,0,1]].flatMap(([f,a,b])=>
      [[f,(b*3.09-a*3.625)/2],[-f,(b*3.09+a*3.625)/2]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
    for(const [f,r] of terms){
      const angle=TAU*f*progress,X=x-r*sin(angle),Y=y+r*cos(angle);
      c.strokeStyle='#9bbcff9c';c.lineWidth=1.2;
      c.beginPath();c.arc(x,y,Math.abs(r),0,TAU);c.stroke();
      c.strokeStyle='#ffe077';line(c,x,y,X,Y);x=X;y=Y;
    }
    c.shadowBlur=12;c.shadowColor='#ff57ac';path(1,'#ff65ac',2.6);
    c.shadowColor='#29ffde';path(progress,'#5cffe6',3.7);
    dot(c,x,y,4.7,'white');c.shadowBlur=0;
  }
  function breaker(c,t){
    night(c,false);
    const sky=c.createLinearGradient(0,54,0,82);
    sky.addColorStop(0,'#fc507f75');sky.addColorStop(1,'#ed327c28');
    c.save();c.beginPath();c.arc(120,82,29,Math.PI,2*Math.PI);c.clip();c.fillStyle=sky;
    for(let j=0;j<9;j++)c.fillRect(88,80-j*3.6,64,1.3+j*.25);
    c.restore();c.strokeStyle='#c449eca8';c.lineWidth=.7;
    for(let i=0;i<8;i++)line(c,0,82+38*(i/8)**2,240,82+38*(i/8)**2);
    for(let i=-16;i<=16;i++)line(c,120+i*8,82,120+i*33,120);
    const rows=['01111 01111 10000','11000 11000 10000','10000 10000 10000','10000 01110 10000','10000 00001 10000','11000 00011 11000','01111 11110 11111'];
    const inks=['#68ffef','#52c6ff','#8f86ff','#c272ff','#ff62af','#ff8764','#ffdf71'];
    rows.forEach((row,i)=>[...row].forEach((v,j)=>{
      if(v!=='1')return;
      const x=27+j*11,y=12+i*6.8;
      c.fillStyle=inks[i];c.fillRect(x,y,10,5.8);c.fillStyle='#fff8';c.fillRect(x,y,10,1);
    }));
    const point=d=>[120+56*sin(TAU*(d+.115)),62+36*Math.abs(sin(TAU*(d+.425)))];
    const [x,y]=point(t),px=120+56*sin(TAU*(t+.16));
    for(let i=9;i>=1;i--){
      const [u,v]=point(t-i*.005);
      dot(c,u,v,3-i*.22,'rgba(120,237,255,'+(.8-i*.08)+')');
    }
    c.shadowColor='#23ffe9';c.shadowBlur=10;
    c.fillStyle='#6cfff3';c.fillRect(px-24,102,48,5);
    c.fillStyle='#ff68b7';c.fillRect(px-24,102,5,5);c.fillRect(px+19,102,5,5);
    dot(c,x,y,3.7,'white');c.shadowBlur=0;
  }
  document.querySelectorAll('.preview-game').forEach((btn,i)=>{
    const c=btn.querySelector('canvas').getContext('2d'),paint=[terrain,fourier,breaker][i];
    c.scale(2,2);
    let frame=0;
    function render(t){c.save();paint(c,t);c.restore()}
    // The resting tile uses a two-ink print. The animation restores the game's original palette.
    function stop(){
      cancelAnimationFrame(frame);frame=0;render(0);
      const image=c.getImageData(0,0,c.canvas.width,c.canvas.height),rgb=image.data;
      for(let j=0;j<rgb.length;j+=4){
        const lum=(rgb[j]*.32+rgb[j+1]*.53+rgb[j+2]*.15)/255;
        const v=Math.min(1,Math.max(0,i===0?(1-lum)*1.38:(lum-.065)*1.34));
        rgb[j]=10+v*244;rgb[j+1]=27+v*190;rgb[j+2]=47+v*85;
      }
      c.putImageData(image,0,0);
    }
    function start(){
      if(frame||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const begin=performance.now();
      function tick(now){
        const f=Math.max(0,(now-begin)/2650);
        if(f>=1||document.hidden||!btn.offsetWidth){stop();return}
        render(f);frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    btn.onpointerenter=e=>{if(e.pointerType==='mouse')start()};
    btn.onfocus=()=>{if(btn.matches(':focus-visible'))start()};
    btn.onpointerleave=btn.onblur=stop;
    stop();
  });
})();
