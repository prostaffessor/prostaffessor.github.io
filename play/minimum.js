CSLPlay.minimum=({surface,t,$,label,coords,resize,wake,clamp})=>{
  const limit=10,N=64, pi=Math.PI;
  const xy=(i,j)=>[i/N,j/N], dist=(u,v)=>(u[0]-v[0])**2+(u[1]-v[1])**2;
  const all=Array.from({length:(N+1)**2},(_,i)=>xy(i%(N+1),Math.floor(i/(N+1))));
  const index=([x,y])=>Math.round(y*N)*(N+1)+Math.round(x*N);
  const kernel=(a,b)=>Math.exp(-dist(a,b)/.068);
  let height,player,ai,best,complete,view3D,box,angle,drag,hint,cursor,phase,mapImage;
  // Sample a smooth random field. A new set of frequencies and phases is drawn each round.
  function terrain(){
    const normal=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.sin(2*pi*Math.random());
    const wave=Array.from({length:48},()=>[5.5*normal(),5.5*normal(),2*pi*Math.random(),normal()]);
    const raw=all.map(([x,y])=>wave.reduce((s,[a,b,c,k])=>s+Math.cos(a*x+b*y+c)*k,0)+
      7*((x-.5)**4+(y-.5)**4));
    const min=Math.min(...raw),max=Math.max(...raw);
    best=all[raw.indexOf(min)];
    return raw.map(z=>(z-min)*100/(max-min));
  }
  // Posterior mean and deviation for a GP with RBF kernel. Solve via Cholesky.
  function posterior(samples){
    const L=[],a=[];
    function forward(k,row){
      const out=[];
      for(let i=0;i<row;i++){
        let v=k[i];for(let j=0;j<i;j++)v-=L[i][j]*out[j];
        out.push(v/L[i][i]);
      }
      return out;
    }
    samples.forEach(({p,z},i)=>{
      const line=forward(samples.map(b=>kernel(p,b.p)),i);
      line.push(Math.sqrt(Math.max(1e-7,1.00001-line.reduce((s,u)=>s+u*u,0))));
      L.push(line);a.push((z-50)/23);
    });
    const y=forward(a,L.length);
    return p=>{
      const v=forward(samples.map(b=>kernel(p,b.p)),L.length);
      let mu=0,variance=1;
      for(let i=0;i<v.length;i++){mu+=y[i]*v[i];variance-=v[i]*v[i]}
      return [50+23*mu,23*Math.sqrt(Math.max(0,variance))];
    };
  }
  function low(list){return Math.min(...list.map(o=>o.z))}
  function display(list){return list.length?low(list).toFixed(1):'—'}
  function observe(list,p){list.push({p,z:height[index(p)]})}
  function bot(){
    let pick;
    if(ai.length<2){
      do{pick=all[Math.floor(Math.random()*all.length)]}while(ai.some(o=>dist(o.p,pick)<.17));
    }else{
      const gp=posterior(ai),target=low(ai)-.5;
      let highest=-1;
      // Expected improvement, with a rational approximation of the normal CDF.
      for(const p of all){
        const [mean,sigma]=gp(p);if(sigma<.15)continue;
        const v=(target-mean)/sigma, x=1/(1+.2316419*Math.abs(v));
        const pdf=Math.exp(-.5*v*v)/Math.sqrt(2*pi);
        const tail=pdf*x*(.319381530+x*(-.356563782+x*(1.781477937+x*(-1.821255978+x*1.330274429))));
        const ei=(target-mean)*(v>=0?1-tail:tail)+sigma*pdf;
        if(ei>highest){highest=ei;pick=p}
      }
    }
    observe(ai,pick);
  }
  surface.innerHTML=`<div class="survey">
    <div class="readings">
      <div>${t('YOU','나')} <b class="mine"></b></div>
      <div>${t('AI','AI')} <b class="theirs"></b></div>
      <div>${t('PROBES','측정')} <b class="turn"></b></div>
    </div>
    <div class="field"><canvas tabindex="0" role="application"></canvas></div>
    <div class="survey-foot">
      <div aria-live="polite" class="result"></div>
      <button class="perspective" hidden></button>
      <button class="reset" type="button">↻</button>
    </div></div>`;
  const canvas=$('canvas'),message=$('.result'),reset=$('.reset'),toggle=$('.perspective');
  label(reset,t('New terrain','새 지형'));
  function report(){
    $('.mine').textContent=display(player);
    $('.theirs').textContent=display(ai);
    $('.turn').textContent=player.length+' / '+limit;
    if(complete){
      const a=Number(display(player)),b=Number(display(ai));
      message.innerHTML='<b>'+(a===b?t('Draw','무승부'):a<b?t('You win!','승리!'):t('AI wins','AI 승리'))+
        '</b><br>'+(view3D?t('Drag to rotate','드래그로 회전'):t('★ Minimum 0.0','★ 최저점 0.0'));
    }else message.textContent=hint||t('Tap to probe. Lower is better.','눌러서 측정하세요. 낮을수록 좋습니다.');
    toggle.hidden=!complete;
    toggle.textContent=view3D?t('Map','지도'):'3D';
    label(canvas,complete?t('Revealed terrain','전체 지형'):t('Probe terrain. Arrow keys move, Enter samples.','방향키로 이동하고 엔터로 지형 측정'));
    canvas.style.cursor=complete?(view3D?'grab':'default'):'crosshair';
    wake();
  }
  function resetRound(){
    mapImage=null; height=terrain();phase=Math.random()*2*pi;player=[];ai=[];complete=view3D=false;
    angle=-.55;drag=cursor=hint=null;report();
  }
  reset.onclick=resetRound;
  toggle.onclick=()=>{view3D=!view3D;report()};
  function sample(p){
    if(complete)return;
    if(player.some(o=>index(o.p)===index(p))){
      hint=t('Already measured. Pick another spot.','이미 측정했습니다. 다른 곳을 눌러 보세요.');report();return;
    }
    mapImage=null; observe(player,p);bot();
    complete=view3D=player.length===limit;
    hint=complete?null:t('Last ','방금 ')+player.at(-1).z.toFixed(1)+t(' · Try deeper blue',' · 짙은 파란색을 찾아보세요');
    cursor=null;report();
  }
  const point=e=>{
    const [x,y]=coords(canvas,e);
    return xy(Math.round(x*N),Math.round(y*N));
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,a:angle};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!e.isPrimary)return;
    if(drag&&view3D){angle=drag.a+(e.clientX-drag.x)*.011;wake()}
    else if(e.pointerType==='mouse'&&!complete){cursor=point(e);wake()}
  };
  canvas.onpointerleave=()=>{cursor=null;wake()};
  canvas.onpointerup=e=>{
    if(drag&&e.isPrimary&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10)sample(point(e));
    drag=null;
  };
  canvas.onpointercancel=()=>drag=null;
  canvas.onkeydown=e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(d){
      e.preventDefault();
      if(view3D)angle+=.12*(d[0]+d[1]);
      else cursor=(cursor||[.5,.5]).map((u,i)=>clamp(u+d[i]/N,0,1));
      wake();
    }else if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)sample(cursor||[.5,.5])}
  };
  const blue='#164cd5',pink='#cc3659';
  function marker(c,x,y,col,rad=4){
    c.beginPath();c.arc(x,y,rad,0,2*pi);c.fillStyle=col;c.fill();
    c.strokeStyle='white';c.lineWidth=1.6;c.stroke();
  }
  function map(c,w,h){
    c.fillStyle='#edf3ff';c.fillRect(0,0,w,h);
    if(player.length&&!mapImage){
      const pred=complete?null:posterior(player);
      // Render only an estimate until both players have used their ten observations.
      const shades=all.map(p=>complete?height[index(p)]:pred(p)[0]);
      const tex=document.createElement('canvas');tex.width=300;tex.height=220;
      const ctx=tex.getContext('2d'),data=ctx.createImageData(tex.width,tex.height);
      for(let j=0,k=0;j<tex.height;j++)for(let i=0;i<tex.width;i++){
        const x=i/tex.width*N,y=j/tex.height*N,idx=(y|0)*(N+1)+(x|0),tx=x%1,ty=y%1;
        const a=shades[idx]*(1-tx)+shades[idx+1]*tx;
        const b=shades[idx+N+1]*(1-tx)+shades[idx+N+2]*tx;
        const z=clamp((a*(1-ty)+b*ty)/100,0,1);
        const cut=Math.max(0,1-Math.abs((z*15+.5)%1-.5)*13)*40;
        data.data[k++]=28+224*Math.min(1,z*1.85)-cut;
        data.data[k++]=84+161*Math.sin(z*2.46)-cut;
        data.data[k++]=249-128*Math.max(0,2*z-1)-cut;
        data.data[k++]=255;
      }
      ctx.putImageData(data,0,0);mapImage=tex;
    }
    if(mapImage)c.drawImage(mapImage,0,0,w,h);
    c.fillStyle='#2c51995a';
    for(let y=h/20;y<h;y+=h/10)for(let x=w/28;x<w;x+=w/14)c.fillRect(x,y,1.6,1.6);
    if(!player.length){
      c.save();c.translate(.5*w,.47*h);c.strokeStyle='#235eec31';c.lineWidth=1;
      for(let k=0;k<18;k++){
        c.beginPath();
        for(let i=0;i<=180;i++){
          const a=i/180*2*pi, r=.21+.027*k+.025*Math.sin(3*a+k*.2+phase)+.023*Math.sin(5*a-.5-phase);
          c.lineTo(Math.cos(a)*r*w*1.14,Math.sin(a)*r*h);
        }
        c.closePath();c.stroke();
      }
      const haze=c.createRadialGradient(0,0,0,0,0,w*.46);
      haze.addColorStop(0,'#edf3ff');haze.addColorStop(.7,'#edf3ff');haze.addColorStop(1,'#edf3ff00');
      c.save();c.scale(1,.5);c.fillStyle=haze;c.fillRect(-w*.5,-h,w,2*h);c.restore();
      c.textAlign='center';c.fillStyle='#1239b5';c.font='600 '+clamp(w*.055,17,30)+'px Inter, sans-serif';
      c.fillText(t('Find the minimum','최저점 찾기'),0,-2);
      c.font='13px Inter, sans-serif';c.fillText(t('10 probes vs. Bayesian AI','베이지안 AI와 10번의 탐색 대결'),0,22);c.restore();
    }
    function pins(rows,col){
      for(const {p,z} of rows){
        const x=clamp(p[0]*w,5,w-5),y=clamp(p[1]*h,5,h-5);
        marker(c,x,y,col,z===low(rows)?6:4);
        if(!complete||z===low(rows)){
          const left=clamp(x-18,1,w-37),top=y>31?y-29:y+9;
          c.fillStyle=col;c.fillRect(left,top,36,18);c.fillStyle='white';
          c.font='11px Plex, monospace';c.textAlign='center';c.fillText(z.toFixed(1),left+18,top+13);
        }
      }
    }
    if(complete)pins(ai,pink);
    pins(player,blue);
    if(complete){c.textAlign='center';c.font='bold 22px sans-serif';c.fillStyle='#14142d';c.fillText('★',clamp(best[0]*w,12,w-12),clamp(best[1]*h+7,21,h-3))}
    if(cursor&&!complete)marker(c,cursor[0]*w,cursor[1]*h,'#101c4b',5);
  }
  function relief(c,w,h){
    const sin=Math.sin(angle),cos=Math.cos(angle),s=Math.min(w*.645,h*.79);
    const project=([x,y],z)=>{
      x-=.5;y-=.5;
      return [w*.5+s*(x*cos-y*sin),h*.52+s*((x*sin+y*cos)*.47-(z/100-.5)*.45)];
    };
    const v=all.map((p,i)=>project(p,height[i]));
    const layer=[];
    for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2){
      const i=y*(N+1)+x;
      layer.push([x*sin+y*cos,i]);
    }
    layer.sort((a,b)=>a[0]-b[0]);c.lineWidth=.55;
    for(const [,i] of layer){
      c.beginPath();
      for(const j of [i,i+2,i+2*(N+2),i+2*(N+1)])c.lineTo(...v[j]);
      c.closePath();c.fillStyle='hsl('+(224-height[i]*.34)+' 92% '+(44+height[i]*.5)+'%)';
      c.fill();c.strokeStyle='#122e987c';c.stroke();
    }
    for(const [rows,color] of [[ai,pink],[player,blue]])for(const {p,z} of rows){
      const [x,y]=v[index(p)];marker(c,x,y,color,z===low(rows)?5:3);
    }
    const [x,y]=v[index(best)];c.textAlign='center';c.font='bold 21px sans-serif';
    c.strokeStyle='#131c52';c.lineWidth=3;c.strokeText('★',x,y+6);c.fillStyle='#ffea71';c.fillText('★',x,y+6);
  }
  resetRound();
  return {resize(){box=resize(canvas)},tick(){const {c,w,h}=box;c.clearRect(0,0,w,h);(view3D?relief:map)(c,w,h)}};
};
