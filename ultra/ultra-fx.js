const canvas = document.getElementById('game'),
  g = canvas.getContext('2d'),
  TAU = Math.PI * 2;
const W = 400,
  H = 600,
  colors = ['#3ee6c1', '#ff5d8f', '#ffb454', '#6ec6ff', '#c59bff'];
g.scale(2, 2);
const rand = (min, max) => min + Math.random() * (max - min);
const stars = Array.from({ length: 140 }, () => ({
  x: rand(0, W),
  y: rand(0, H),
  z: rand(0.3, 2.4),
}));
let sparks = [],
  rings = [],
  texts = [],
  shake = 0,
  flash = 0,
  audio = null;
function sound(freq, end, length, type = 'square', volume = 0.06) {
  if (!audio) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    now = audio.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + length);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + length);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(now + length);
}
function explode(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = rand(0, TAU),
      speed = rand(40, 280);
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color,
    });
  }
  rings.push({ x, y, radius: 6, life: 1, color });
}
function say(label, x, y, color, size = 20) {
  texts.push({ label, x, y, color, size, life: 1 });
}
function circle(x, y, radius, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, radius, 0, TAU);
  g.fill();
}
function write(label, x, y, size, color) {
  g.fillStyle = color;
  g.font = size + 'px Jua, sans-serif';
  g.textAlign = 'center';
  g.fillText(label, x, y);
}
function drawSky(dt) {
  g.fillStyle = '#0f0b26';
  g.fillRect(-20, -20, W + 40, H + 40);
  stars.forEach((star) => {
    star.y = (star.y + star.z * 60 * dt) % H;
    g.fillStyle = star.z > 1.8 ? '#fff3c4' : '#6b5bb5';
    g.fillRect(star.x, star.y, star.z, star.z * 4);
  });
}
function drawEffects(dt) {
  g.globalCompositeOperation = 'lighter';
  sparks.forEach((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt * 1.5;
    g.globalAlpha = Math.max(0, p.life);
    circle(p.x, p.y, 1 + p.life * 3, p.color);
  });
  rings.forEach((ring) => {
    ring.radius += 220 * dt;
    ring.life -= dt * 2;
    g.globalAlpha = Math.max(0, ring.life);
    g.strokeStyle = ring.color;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(ring.x, ring.y, ring.radius, 0, TAU);
    g.stroke();
  });
  g.globalCompositeOperation = 'source-over';
  texts.forEach((t) => {
    t.y -= 40 * dt;
    t.life -= dt;
    g.globalAlpha = Math.max(0, t.life);
    write(t.label, t.x, t.y, t.size, t.color);
  });
  g.globalAlpha = Math.max(0, flash) * 0.35;
  g.fillStyle = '#fff3c4';
  g.fillRect(0, 0, W, H);
  g.globalAlpha = 1;
  sparks = sparks.filter((p) => p.life > 0);
  rings = rings.filter((r) => r.life > 0);
  texts = texts.filter((t) => t.life > 0);
}
