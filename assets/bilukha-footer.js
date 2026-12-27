// <bilukha-footer></bilukha-footer> + this script. Set home for local navigation.
if (!customElements.get('bilukha-footer')) customElements.define('bilukha-footer', class extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({mode:'open'});
    root.innerHTML = `
      <style>
        :host{display:block;background:#101114;color:#bcbbbe;font:15px/1.6 General,Arial,sans-serif}
        section{display:grid;grid-template-columns:2fr repeat(3,1fr);gap:36px;padding:7vw 6vw 5vw}
        strong{display:block;color:#fff;font-size:24px;letter-spacing:-.04em}
        b{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.16em;margin-bottom:20px}
        a{display:block;color:inherit;text-decoration:none;width:fit-content;padding:5px 0}
        a:hover,a:focus-visible{color:#ff865d;text-decoration:underline}
        small{display:block;margin-top:28px}
        canvas{display:block;width:98%;margin:auto;aspect-ratio:4;padding-bottom:2vw}
        @media(max-width:760px){
          section{grid-template-columns:1fr 1fr;padding-block:48px;font-size:14px}
          strong{font-size:20px}
        }
        @media(max-width:370px){section{gap:20px;font-size:12px}}
      </style>
      <section>
        <div><strong>Dmytro Bilukha</strong>Senior Full-Stack Engineer<br>Vinnytsia, Ukraine<small>© ${new Date().getFullYear()} Dmytro Bilukha</small></div>
        <div><b>Portfolio</b><a id="home">Home ↑</a><a href="https://bilukha.dev/#projects">Selected work</a><a href="https://bilukha.dev/cv/dmytro-bilukha-cv.pdf">CV in English ↗</a><a lang="uk" href="https://bilukha.dev/cv/dmytro-bilukha-cv-uk.pdf">Резюме ↗</a></div>
        <div><b>Explore</b><a href="https://vinnytsia.life/">Vinnytsia Live ↗</a><a href="https://github.com/MIt9/deye-cli">deye-cli ↗</a><a href="https://github.com/MIt9/bambu-p2s-cli">bambu-p2s-cli ↗</a></div>
        <div><b>Connect</b><a href="mailto:siniidrozd@gmail.com">Email ↗</a><a href="https://www.linkedin.com/in/dmytro-bilukha">LinkedIn ↗</a><a href="https://github.com/MIt9">GitHub ↗</a></div>
      </section>
      <canvas aria-hidden="true"></canvas>`;
    root.querySelector('#home').href = this.getAttribute('home') || 'https://bilukha.dev/';
    if (this.hasAttribute('home')) {
      for (const a of root.querySelectorAll('a[href^="https://bilukha.dev/"]')) {
        a.href = a.href.slice('https://bilukha.dev/'.length);
      }
    }
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const mask = document.createElement('canvas');
    mask.width = 240;
    mask.height = 60;
    const pen = mask.getContext('2d');
    pen.font = 'italic 900 72px Arial, sans-serif';
    pen.fillText('bilukha.', 1, 56, 235);
    const pixels = pen.getImageData(0,0,240,60).data;
    const dots = [];
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3]>50) dots.push([i/4%240, Math.floor(i/960), pixels[i+3]/255]);
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let x=-100, y=0, start, visible=false, frame;
    const draw = now => {
      frame = 0;
      const t = reduced.matches ? 1 : Math.min(1,(now-start)/1450);
      ctx.clearRect(0,0,240,60);
      for(const [u,v,alpha] of dots){
        const wave = Math.max(0,1-Math.abs(u-310*t+35)/34);
        const glow = reduced.matches ? 0 : Math.max(wave,1-Math.hypot(x-u,y-v)/27);
        ctx.fillStyle = 'rgb('+(105+150*glow)+','+(84+39*glow)+',70)';
        ctx.beginPath();
        ctx.arc(u+.5,v+.5-2*glow,.48*Math.sqrt(alpha),0,Math.PI*2);
        ctx.fill();
      }
      if(t<1 && visible) schedule();
    };
    const schedule = () => { if(!frame) frame=requestAnimationFrame(draw); };
    canvas.onpointermove = e => {
      if(reduced.matches || e.pointerType==='touch') return;
      x=e.offsetX*240/canvas.clientWidth;
      y=e.offsetY*240/canvas.clientWidth;
      schedule();
    };
    canvas.onpointerleave = () => {x=-100;schedule()};
    const size = new ResizeObserver(()=>{
      canvas.width=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));
      canvas.height=canvas.width/4;
      ctx.setTransform(canvas.width/240,0,0,canvas.height/60,0,0);
      if(visible) schedule();
    });
    size.observe(canvas);
    const observer = new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible){start=performance.now();schedule()}
    });
    observer.observe(canvas);
    this.cleanup=()=>{observer.disconnect();size.disconnect();cancelAnimationFrame(frame)};
  }
  disconnectedCallback(){this.cleanup?.()}
});
