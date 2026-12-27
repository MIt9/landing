(() => {
  const city = document.querySelector('.city');
  const canvas = city.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 1200;
  canvas.height = 480;
  ctx.scale(2,2);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const arrival = document.querySelector('#arrival');
  arrival.addEventListener('pointermove', e=>{
    if(reduced.matches || e.pointerType!=='mouse') return;
    const bounds=arrival.getBoundingClientRect();
    arrival.style.setProperty('--lift', (e.clientY-bounds.top-bounds.height/2)*.018+'px');
  });
  arrival.addEventListener('pointerleave',()=>arrival.style.removeProperty('--lift'));

  document.querySelectorAll('.compare button').forEach((button,index,buttons)=>{
    button.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
      document.querySelector('.meter i').style.transform='scaleX('+(index ? .95 : .6)+')';
      document.querySelector('#score').textContent=index?'After fixes · 95 / 100':'Before fixes · 60 / 100';
    };
  });
  const basket=document.querySelector('#basket');
  document.querySelectorAll('.ingredients button').forEach(button=>{
    button.onclick=()=>{
      const adding=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',adding);
      const count=document.querySelectorAll('.ingredients [aria-pressed=true]').length;
      basket.textContent='Basket · '+count+' of 3';
      if(reduced.matches) return;
      const a=button.getBoundingClientRect(), b=basket.getBoundingClientRect();
      const chip=document.createElement('span');
      chip.textContent=button.textContent;
      chip.style.cssText='position:fixed;pointer-events:none;z-index:60;background:#191b19;color:white;padding:5px 10px;border-radius:30px;left:'+a.left+'px;top:'+a.top+'px';
      document.body.append(chip);
      const flight=chip.animate([{}, {transform:'translate('+(b.left+b.width/2-a.left-chip.offsetWidth/2)+'px,'+(b.top-a.top)+'px) scale(.6)',opacity:0}],
        {duration:330,direction:adding?'normal':'reverse',easing:'ease-in-out'});
      flight.onfinish=()=>chip.remove();
    };
  });
  const tracks=document.querySelector('.tracks');
  const raceButton=document.querySelector('.race button');
  function syncMotion(){
    tracks.classList.remove('show-values','running');
    raceButton.textContent=reduced.matches?'Compare':'Run demo ↻';
    px=-500;
    paint(1);
  }
  raceButton.onclick=()=>{
    if(reduced.matches){
      const show=tracks.classList.toggle('show-values');
      document.querySelector('.race button').textContent=show?'Hide comparison':'Compare';
      return;
    }
    tracks.classList.remove('running');
    void tracks.offsetWidth;
    tracks.classList.add('running');
  };

  const nightButton=document.querySelector('.night');
  let night=false, px=-500, py=0, pending=false, phase=1;
  function refresh(){
    if(pending) return;
    pending=true;
    requestAnimationFrame(()=>{pending=false;paint(phase)});
  }
  nightButton.onclick=()=>{
    night=!night;
    nightButton.setAttribute('aria-pressed',night);
    city.style.backgroundColor=night?'#070e26':'';
    refresh();
  };
  city.onpointermove=e=>{
    if(reduced.matches) return;
    const rect=canvas.getBoundingClientRect();
    px=(e.clientX-rect.left)*600/rect.width;
    py=(e.clientY-rect.top)*240/rect.height;
    refresh();
  };
  city.onpointerleave=city.onpointercancel=()=>{px=-500;refresh()};
  function paint(progress){
    phase=progress;
    ctx.clearRect(0,0,600,240);
    for(let row=0;row<30;row++){
      for(let col=-16;col<17;col++){
        const x=300+col*22+row%2*11, y=row*11-24;
        if(Math.abs(x-340-90*Math.sin(y/85))<38) continue;
        const seed=Math.sin(row*13+col*51)**2;
        const lift=reduced.matches?0:Math.max(0,1-Math.hypot(x-px,y-py)/85)*32;
        const h=3+lift+Math.max(0,Math.min(1,progress*2-x/700))*seed**4*56;
        function face(color,...points){
          ctx.fillStyle=color;
          ctx.beginPath();
          for(let i=0;i<points.length;i+=2) ctx.lineTo(x+points[i],y+points[i+1]);
          ctx.fill();
        }
        face(night?'#293355':'#603b33',-9,-h,0,5-h,0,5,-9,0);
        face(night?'#13182c':'#372d2c',9,-h,0,5-h,0,5,9,0);
        face(night?(seed>.82?'#ffc976':'#40496e'):seed>.92?'#ff8354':'#b58870',-9,-h,0,-5-h,9,-h,0,5-h);
      }
    }
  }
  reduced.addEventListener('change',syncMotion);
  if(reduced.matches) syncMotion();
  else paint(0);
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
