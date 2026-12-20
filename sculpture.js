// Project a twisted tube along a trefoil. The line families share a vertex grid.
(() => {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { sin, cos, PI } = Math;
  const motion = document.querySelector('#motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = preference.matches;
  let visible = true;
  let ticker = 0, last = 0, angle = 0, tilt = 0, target = 0;
  const rings = 180, sides = 36;
  const mesh = [];
  const points = [];
  const dust = Array.from({ length: 115 }, () => [Math.random()*720, Math.random()*720, Math.random()]);
  for (let i = 0; i < rings; i++) {
    const t = 2 * PI * i / rings;
    const r = 169 + 65 * cos(3*t);
    for (let j = 0; j < sides; j++) {
      const u = 2 * PI * j / sides + t;
      const radius = r + 54 * cos(u);
      mesh.push([radius*sin(2*t), -radius*cos(2*t), 106*sin(3*t) + 62*sin(u)]);
      points.push([0,0,0]);
    }
  }
  function draw() {
    const light = document.documentElement.classList.contains('light');
    ctx.clearRect(0, 0, 720, 720);
    ctx.fillStyle = light ? '#006453' : '#87ceeb';
    for (const [x,y,size] of dust) {
      ctx.globalAlpha = .18 + size*.58;
      ctx.fillRect(x, y + 6*sin(x+angle*4), size*2, size*2);
    }
    const a = -.28 + angle, b = .32 + tilt + .13*sin(angle*3);
    const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
    for (let k=0; k<mesh.length; k++) {
      const [x,y,z] = mesh[k];
      const depth = z*cb - y*sb;
      const scale = 1030/(1030-depth);
      const h = y*cb + z*sb;
      points[k][0] = 360 + (x*ca - h*sa)*scale;
      points[k][1] = 360 + (x*sa + h*ca)*scale;
      points[k][2] = depth;
    }
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
    const colors = light ? ['#145d91','#006154','#006453'] : ['#3170bd','#25b9c6','#57efbe'];
    for (let i=0; i<rings; i++) {
      const start = i*sides;
      const next = (i+1)%rings*sides;
      const depth = (points[start][2]+points[start+sides/2][2])/2;
      ctx.strokeStyle = colors[depth < -36 ? 0 : depth < 48 ? 1 : 2];
      ctx.globalAlpha = Math.max(.12,.42+depth*.0016);
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      for (let j=0; j<sides; j++) {
        const p = points[start+j], q = points[next+j];
        ctx.moveTo(p[0],p[1]);
        ctx.lineTo(q[0],q[1]);
        if (i%3 === 0) {
          const v = points[start+(j+1)%sides];
          ctx.moveTo(p[0],p[1]);
          ctx.lineTo(v[0],v[1]);
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  function animate(time) {
    if (time-last >= 40) {
      angle += Math.min(60,time-last)*.000085;
      tilt += (target-tilt)*.1;
      last = time;
      draw();
    }
    ticker = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(ticker);
    motion.textContent = paused ? '▶' : 'Ⅱ';
    motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    draw();
    if (visible && !paused && !document.hidden) ticker = requestAnimationFrame(animate);
  }
  canvas.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    target = (event.clientX-rect.left)/rect.width - .5;
  });
  canvas.addEventListener('pointerleave', () => target = 0);
  document.querySelector('figcaption').hidden = false;
  motion.addEventListener('click', () => { paused = !paused; sync(); });
  document.querySelector('#theme').addEventListener('click', draw);
  document.addEventListener('visibilitychange', sync);
  preference.addEventListener('change', () => { paused = preference.matches; sync(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  }
  sync();
})();
