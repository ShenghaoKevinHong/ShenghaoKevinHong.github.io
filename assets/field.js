(function(){
  var c=document.getElementById('field'); if(!c||!c.getContext) return;
  var ctx=c.getContext('2d'), hero=c.parentElement;
  var W=0,H=0,dpr=1,parts=[],running=false,visible=true,raf=0,t=0;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // teal sequential ramp, mist to deep
  var ramp=[[221,227,225],[140,193,185],[70,128,127],[42,95,98]];
  function color(s){ // s in 0..1
    s=Math.max(0,Math.min(1,s))*(ramp.length-1);
    var i=Math.min(ramp.length-2,Math.floor(s)),f=s-i,a=ramp[i],b=ramp[i+1];
    return 'rgb('+Math.round(a[0]+(b[0]-a[0])*f)+','+Math.round(a[1]+(b[1]-a[1])*f)+','+Math.round(a[2]+(b[2]-a[2])*f)+')';
  }
  // synthetic field: uniform stream plus a few regularized vortices
  var vort=[{x:.62,y:.30,g:1.0},{x:.80,y:.68,g:-0.9},{x:.42,y:.74,g:0.6},{x:.93,y:.22,g:-0.5}];
  function vel(x,y,time){
    var u=0.55,v=0,L=Math.min(W,H),rc=0.16*L;
    for(var k=0;k<vort.length;k++){
      var q=vort[k];
      var cx=(q.x+0.02*Math.sin(time*0.0004+k*1.7))*W, cy=(q.y+0.03*Math.cos(time*0.0003+k))*H;
      var dx=x-cx,dy=y-cy,r2=dx*dx+dy*dy+1e-6;
      var s=q.g*90*(1-Math.exp(-r2/(rc*rc)))/r2*L*0.012;
      u+=-dy*s; v+=dx*s;
    }
    return [u,v];
  }
  function seed(p,anywhere){
    p.x=anywhere?Math.random()*W:(Math.random()<0.7?0:Math.random()*W);
    p.y=Math.random()*H; p.life=120+Math.random()*260;
  }
  function size(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    W=hero.clientWidth; H=hero.clientHeight;
    c.width=Math.round(W*dpr); c.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,W,H);
    var n=Math.round(Math.min(700,Math.max(220,W*H/1500)));
    parts=[]; for(var i=0;i<n;i++){var p={};seed(p,true);parts.push(p);}
    if(reduce) still();
  }
  function step(){
    raf=0; if(!running) return;
    t+=16;
    ctx.fillStyle='rgba(255,255,255,0.09)'; ctx.fillRect(0,0,W,H);
    ctx.lineWidth=1.1; ctx.lineCap='round';
    for(var i=0;i<parts.length;i++){
      var p=parts[i], w=vel(p.x,p.y,t), sp=Math.sqrt(w[0]*w[0]+w[1]*w[1]);
      var nx=p.x+w[0]*1.6, ny=p.y+w[1]*1.6;
      ctx.strokeStyle=color((sp-0.25)/1.6);
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(nx,ny); ctx.stroke();
      p.x=nx; p.y=ny; p.life--;
      if(p.life<0||nx<-4||nx>W+4||ny<-4||ny>H+4) seed(p,false);
    }
    raf=requestAnimationFrame(step);
  }
  function still(){ // static streamlines for reduced motion
    ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,W,H); ctx.lineWidth=1;
    for(var j=0;j<70;j++){
      var x=Math.random()*W,y=Math.random()*H;
      for(var k=0;k<160;k++){
        var w=vel(x,y,0), sp=Math.sqrt(w[0]*w[0]+w[1]*w[1]), nx=x+w[0]*2, ny=y+w[1]*2;
        ctx.strokeStyle=color((sp-0.25)/1.6);
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(nx,ny); ctx.stroke();
        x=nx; y=ny; if(x<0||x>W||y<0||y>H) break;
      }
    }
  }
  function sync(){
    var should=!reduce&&visible&&!document.hidden;
    if(should&&!running){running=true; if(!raf) raf=requestAnimationFrame(step);}
    else if(!should){running=false;}
  }
  var rt; window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(hero.clientWidth!==W||Math.abs(hero.clientHeight-H)>2){size();sync();}},150);});
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(e){visible=e[0].isIntersecting;sync();},{threshold:0}).observe(hero);
  }
  size(); sync();
})();
