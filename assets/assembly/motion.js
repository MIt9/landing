(() => {
  const city = document.querySelector('.city');
  const canvas = city.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 1200;
  canvas.height = 480;
  ctx.scale(2,2);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function paint(progress){
    ctx.clearRect(0,0,600,240);
    for(let row=0;row<30;row++){
      for(let col=-16;col<17;col++){
        const x=300+col*22+row%2*11, y=row*11-24;
        if(Math.abs(x-340-90*Math.sin(y/85))<38) continue;
        const seed=Math.sin(row*13+col*51)**2;
        const h=3+Math.max(0,Math.min(1,progress*2-x/700))*seed**4*56;
        function face(color,...points){
          ctx.fillStyle=color;
          ctx.beginPath();
          for(let i=0;i<points.length;i+=2) ctx.lineTo(x+points[i],y+points[i+1]);
          ctx.fill();
        }
        face('#603b33',-9,-h,0,5-h,0,5,-9,0);
        face('#372d2c',9,-h,0,5-h,0,5,9,0);
        face(seed>.92?'#ff8354':'#b58870',-9,-h,0,-5-h,9,-h,0,5-h);
      }
    }
  }
  paint(1);
  const observer = new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting) continue;
      observer.unobserve(target);
      if(reduced.matches) continue;
      if(target===city){
        const start=performance.now();
        requestAnimationFrame(function rise(now){
          const t=Math.max(0,(now-start)/1200);
          paint(reduced.matches?1:t);
          if(t<1&&!reduced.matches) requestAnimationFrame(rise);
        });
      } else {
        target.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],
          {duration:650,easing:'cubic-bezier(.2,.7,.2,1)'});
      }
    }
  },{threshold:.1});
  document.querySelectorAll('.city,.career div,.exhibit-copy,.results a,.contact-title').forEach(el=>observer.observe(el));
})();
