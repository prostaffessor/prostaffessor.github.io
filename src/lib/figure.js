(() => {
  const figure=document.querySelector('.model');
  const canvas=figure.querySelector('canvas'), ctx=canvas.getContext('2d');
  const names=JSON.parse(figure.dataset.names);
  const tau=2*Math.PI, {sin,cos,hypot}=Math;
  let index=0, yaw=0, pitch=0, drag=null, frame=0, points=[];
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const unit=v=>v.map(x=>x/hypot(...v));
  // The cross section of each tube follows the local normal plane of its centreline.
  function tube(path,radius,n,m){
    for(let i=0;i<n;i++){
      const t=tau*i/n, p=path(t), q=path(t+.001);
      const dir=unit(q.map((x,k)=>x-p[k]));
      const u=unit(cross(dir,[0,0,1])), v=cross(dir,u);
      for(let j=0;j<m;j++){
        const a=tau*j/m;
        points.push(p.map((x,k)=>x+radius*(cos(a)*u[k]+sin(a)*v[k])));
      }
    }
  }
  function model(){
    points=[];
    if(index===0){
      tube(t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.22*sin(3*t)],.75,565,71);
    }else if(index===1){
      for(let i=0;i<422;i++)for(let j=0;j<86;j++){
        const t=tau*i/422, v=2.74*j/85-1.37;
        points.push([(2+v*cos(t*1.5))*cos(t),(2+v*cos(t*1.5))*sin(t),v*sin(t*1.5)]);
      }
    }else{
      for(const sign of [-1,1])tube(t=>[(2.25+sign*cos(t*2))*cos(t),(2.25+sign*cos(t*2))*sin(t),sign*sin(2*t)],.59,346,55);
    }
  }
  function draw(){
    frame=0;
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const a=yaw+[.06,-.24,.62][index], b=pitch+[-.018,.88,.58][index], c=[-.32,.32,-.53][index];
    const A=cos(a),B=sin(a),C=cos(b),D=sin(b),E=cos(c),F=sin(c);
    let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity;
    const groups=Array.from({length:22},()=>[]);
    for(let i=0;i<points.length;i++){
      const [x,y,z]=points[i], X=A*x+B*z,Z=A*z-B*x,Y=C*y-D*Z,depth=C*Z+D*y;
      const perspective=16/(16-depth);
      const u=(X*E-Y*F)*perspective,v=(X*F+Y*E)*perspective;
      xmin=Math.min(xmin,u);xmax=Math.max(xmax,u);ymin=Math.min(ymin,v);ymax=Math.max(ymax,v);
      groups[Math.max(0,Math.min(21,Math.floor(11+depth*3)))].push(u,v);
    }
    const s=Math.min(.97*w/(xmax-xmin),.98*h/(ymax-ymin));
    const x0=(w-s*(xmin+xmax))/2, y0=(h-s*(ymin+ymax))/2;
    for(let k=0;k<groups.length;k++){
      const band=groups[k],f=k/21;
      ctx.fillStyle='rgba('+(48-47*f)+','+(103-85*f)+',223,'+(.14+.85*f)+')';
      const d=(.73+f*1.65)*w/600;
      for(let i=0;i<band.length;i+=2)ctx.fillRect(x0+s*band[i],y0+s*band[i+1],d,d);
    }
  }
  function update(){
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function select(n){
    index=(n+names.length)%names.length;
    yaw=pitch=0;
    figure.querySelector('figcaption b').textContent='FIG. 0'+(index+1);
    figure.querySelector('figcaption span span').textContent=names[index];
    model();draw();
  }
  figure.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>select(index+(i?1:-1)));
  canvas.onpointerdown=e=>{
    drag=[e.clientX,e.clientY,yaw,pitch];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=drag[2]+(e.clientX-drag[0])*.009;
    pitch=drag[3]+(e.clientY-drag[1])*.009;update();
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    const step={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,-.14],ArrowDown:[0,.14]}[e.key];
    if(step){e.preventDefault();yaw+=step[0];pitch+=step[1];update()}
    if(e.key==='Home')select(index);
  };
  select(0);
})();
