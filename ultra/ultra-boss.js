let bossTime = 0,
  bossShot = 0,
  bossKills = 0,
  bullets = [];
function startBoss() {
  bossTime = 10;
  bossShot = 1.2;
  bullets = [];
  spikes = [];
  item = null;
  shake = 12;
  say('보스 등장!', CX, 180, '#ff5d8f', 40);
  sound(70, 300, 0.9, 'sawtooth', 0.12);
}
function fire() {
  const ways = Math.min(1 + bossKills, 3);
  for (let i = 0; i < ways; i++) {
    bullets.push({ a: angle + dir * (1.4 + i * 1.3), r: 0, v: 90 + bossKills * 15 });
  }
  sound(
    240,
    90,
    0.15,
    '\
square',
    0.05,
  );
}
function bossStep(dt) {
  bossTime -= dt;
  if ((bossShot -= dt) <= 0 && bossTime > 2) {
    bossShot = Math.max(0.6, 1.3 - bossKills * 0.2);
    fire();
  }
  bullets.forEach((b) => {
    b.r += b.v * dt;
  });
  bullets = bullets.filter((b) => b.r < 210);
  const [px, py] = spot(angle, radius);
  const shot = bullets.find((b) => {
    const [x, y] = spot(b.a, b.r);
    return Math.hypot(x - px, y - py) < 16;
  });
  if (shot) {
    bullets = bullets.filter((b) => b !== shot);
    hit();
  }
  if (state === 'play' && bossTime <= 0) {
    bossKills++;
    score += 10 * bossKills;
    bullets = [];
    explode(
      CX,
      CY,
      '\
#ffb454',
      140,
    );
    say('보스 격파! +' + 10 * bossKills, CX, 180, '#ffb454', 32);
    sound(
      300,
      1400,
      0.7,
      '\
triangle',
      0.12,
    );
    place();
  }
}
function drawBoss() {
  if (state !== 'play' || bossTime <= 0) return;
  const size = 30 + Math.sin(clock * 8) * 3;
  g.save();
  g.translate(CX, CY);
  g.rotate(clock * 2);
  g.fillStyle = '#ff5d8f';
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU,
      r = i % 2 ? size * 0.7 : size;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
  g.restore();
  circle(CX - 9, CY - 5, 5, '#fff3c4');
  circle(CX + 9, CY - 5, 5, '#fff3c4');
  circle(CX - 9, CY - 4, 2, '#0f0b26');
  circle(CX + 9, CY - 4, 2, '#0f0b26');
  bullets.forEach((b) => {
    const [x, y] = spot(b.a, b.r);
    circle(x, y, 8, '#ffb454');
    circle(x, y, 4, '#fff3c4');
  });
  write('보스전 ' + Math.ceil(bossTime) + '초', CX, 130 + 24, 18, '#ff5d8f');
}
const bossPlace = place,
  bossCollect = collect,
  bossUpdate = update;
const bossReset = reset,
  bossDraw = drawWorld;
place = function () {
  bossPlace();
  if (bossTime > 0) {
    spikes = [];
    item = null;
  }
};
collect = function () {
  bossCollect();
  if (gems % 10 === 5 && gems > 10 && bossTime <= 0) startBoss();
};
update = function (dt) {
  if (paused) return;
  if (gems >= 5)
    spikes.forEach((s, i) => {
      if (i % 2) s.a += Math.sin(clock * 2 + i) * 0.5 * dt;
    });
  bossUpdate(dt);
  if (state === 'play' && bossTime > 0) bossStep(dt);
};
reset = function () {
  bossTime = bossKills = 0;
  bullets = [];
  bossReset();
};
drawWorld = function () {
  bossDraw();
  drawBoss();
};
