const get = id => document.getElementById(id);
let english = false;
let current = 'whoami';
function calculate() {
  const duration = Number(get('duration').value);
  const size = Number(get('size').value);
  const raw = Math.floor(size * 8192 / duration) - 96;
  const rate = Math.max(350, Math.min(2800, raw));
  get('seconds').textContent = duration + (english ? ' s' : ' с');
  get('mb').textContent = size + (english ? ' MB' : ' МБ');
  get('result').textContent = rate + (english ? ' kbps' : ' кбит/с');
  get('warning').textContent = raw < 350 ? (english ? 'Increase the file size to fit the minimum bitrate.' : 'Увеличь размер файла для минимального битрейта.') : '';
}
const commands = {
  whoami: () => 'Ali / @0xsave\nSoftware engineer',
  focus: () => english ? 'Media automation, defensive networking, AI workflows' : 'Обработка видео, диагностика сетей, ИИ',
  stack: () => 'Python · FFmpeg · Docker · Redis\nLinux · GitHub Actions · TypeScript',
  projects: () => 'media-pipeline-engine\nnet-diagnostics-lab\nyt-trend-analytics\n0-x-save · BOT',
  contact: () => 'Instagram @0xsave\nTelegram @OxSave_BOT',
  help: () => Object.keys(commands).join('  '),
  clear: () => ''
};
function run(name) {
  current = Object.hasOwn(commands, name) ? name : 'help';
  get('answer').textContent = current === 'clear' ? '' : '$ ' + current + '\n' + commands[current]();
}
for (const name of Object.keys(commands)) {
  const button = document.createElement('button');
  button.textContent = name;
  button.onclick = () => run(name);
  get('shortcuts').append(button);
}
get('terminal').onsubmit = event => {
  event.preventDefault();
  run(get('cmd').value.trim().toLowerCase());
  get('cmd').value = '';
};
get('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText('@0xsave');
    get('copy').textContent = english ? 'Copied' : 'Скопировано';
    setTimeout(() => get('copy').textContent = '@0xsave ⧉', 1500);
  } catch {
    get('copy').textContent = '@0xsave';
  }
};
get('size').oninput = get('duration').oninput = calculate;
function localize() {
  document.documentElement.lang = english ? 'en' : 'ru';
  get('lang').textContent = english ? 'RU' : 'EN';
  const labels = english ? ['Projects','Demo','Contact'] : ['Проекты','Демо','Связь'];
  document.querySelectorAll('nav a').forEach((a,i) => a.textContent = labels[i]);
  calculate();
  run(current);
}
get('lang').onclick = () => { english = !english; localize(); };
localize();

// Sample cross sections of a trefoil, then project its surface to the canvas.
const canvas = get('knot');
const ctx = canvas.getContext('2d');
const tau = Math.PI * 2;
const {sin, cos, hypot} = Math;
function curve(t) {
  return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
}
function unit(v) {
  const length = hypot(...v);
  return v.map(x => x / length);
}
function cross([x,y,z],[a,b,c]) {
  return [y*c-z*b,z*a-x*c,x*b-y*a];
}
const rings = Array.from({length:176}, (_,i) => {
  const t = tau * i / 176;
  const point = curve(t);
  const tangent = unit(curve(t+.001).map((v,j) => v-point[j]));
  const normal = unit(cross(tangent,[0,0,1]));
  const binormal = cross(tangent,normal);
  return Array.from({length:32},(_,k) => {
    const angle = k*tau/32;
    return point.map((v,j) => v + .67*(normal[j]*cos(angle)+binormal[j]*sin(angle)));
  });
});
canvas.width = canvas.height = 1100;
let phase = 0, tilt = -.39, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw() {
  ctx.clearRect(0,0,1100,1100);
  const yaw = phase*.21;
  const pitch = tilt+.18*sin(phase*.47);
  const points = rings.map(ring => ring.map(([x,y,z]) => {
    const a = x*cos(yaw)-z*sin(yaw);
    const b = x*sin(yaw)+z*cos(yaw);
    const h = y*cos(pitch)-b*sin(pitch);
    const depth = y*sin(pitch)+b*cos(pitch);
    const scale = 134*(1+depth*.035);
    return [550+a*scale,523+h*scale,depth];
  }));
  const panels = [];
  points.forEach((ring,i) => {
    const next = points[(i+1)%points.length];
    ring.forEach((p,k) => {
      const j = (k+1)%ring.length;
      const vertices = [p,ring[j],next[j],next[k]];
      const light = (p[2]+3.7)/7.4;
      panels.push({vertices,light,k,i,depth:(p[2]+next[j][2])/2});
    });
  });
  panels.sort((a,b) => a.depth-b.depth);
  ctx.lineWidth = 1.65;
  for (const {vertices,light,k,i} of panels) {
    ctx.beginPath();
    for (const [x,y] of vertices) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fillStyle = '#0c1b1b';
    ctx.fill();
    const flare = .5+.5*cos(i*tau/176*3-phase*1.5);
    ctx.strokeStyle = 'rgba(126,255,194,'+(.09+light*.43+flare*.15)+')';
    ctx.stroke();
    if (k%8===0) {
      ctx.beginPath();
      ctx.moveTo(vertices[0][0],vertices[0][1]);
      ctx.lineTo(vertices[3][0],vertices[3][1]);
      ctx.strokeStyle = '#b6ffda';
      ctx.stroke();
    }
  }
}
let previous = 0;
function animate(now) {
  if(!paused && now-previous>40 && canvas.getBoundingClientRect().bottom>0) {
    phase += Math.min(.09,(now-previous)/1000);
    previous = now;
    draw();
  }
  requestAnimationFrame(animate);
}
canvas.onpointermove = event => {
  if(event.buttons) {
    phase += event.movementX*.025;
    tilt += event.movementY*.01;
    draw();
  }
};
function updateControl() {
  get('pause').textContent = paused ? '▶' : 'Ⅱ';
  get('pause').setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
}
get('pause').onclick = () => {paused = !paused; updateControl();};
updateControl();
draw();
requestAnimationFrame(animate);
