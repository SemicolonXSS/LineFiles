const POWERS = {
  magnet: { label: '자', name: '자석', color: '#ff8fb3', time: 8 },
  double: { label: '2x', name: '점수 2배', color: '#ffd166', time: 10 },
  freeze: {
    label: '정',
    name: '시간 정지',
    color:
      '\
#6ec6ff',
    time: 4,
  },
};
const active = { magnet: 0, double: 0, freeze: 0 };
let power = null,
  powerWait = 6,
  used = 0;
const MISSIONS = [
  { text: '보석 5개 먹기', goal: 5, value: () => gems },
  { text: '콤보 4 만들기', goal: 4, value: () => combo },
  { text: '아이템 2개 쓰기', goal: 2, value: () => used },
  {
    text: '점수 80점\
 넘기',
    goal: 80,
    value: () => score,
  },
  { text: '보스 1번 잡기', goal: 1, value: () => bossKills },
  {
    text: '보석 30개 먹기',
    goal: 30,
    value: () => gems,
  },
  { text: '콤보 8 만들기', goal: 8, value: () => combo },
  { text: '점수 300점 넘기', goal: 300, value: () => score },
];
let mission = 0;
try {
  mission = +localStorage.getItem('orbit-mission') || 0;
} catch (error) {}
function spawnPower() {
  const kinds = Object.keys(POWERS);
  power = {
    kind: kinds[Math.floor(rand(0, kinds.length))],
    a: angle + dir * rand(2, 3.5),
    lane: Math.floor(rand(0, 2)),
    life: 7,
  };
}
function powerStep(dt) {
  for (const key in active) active[key] = Math.max(0, active[key] - dt);
  if (!power) {
    if ((powerWait -= dt) <= 0) spawnPower();
    return;
  }
  power.life -= dt;
  if (touching(power.a, power.lane)) {
    const info = POWERS[power.kind];
    active[power.kind] = info.time;
    used++;
    say(info.name + '!', CX, 235, info.color, 30);
    explode(...spot(power.a, RING[power.lane]), info.color, 40);
    sound(500, 1500, 0.35, 'triangle', 0.1);
    power = null;
  } else if (power.life <= 0) power = null;
  if (!power) powerWait = rand(7, 12);
}
function checkMission() {
  const m = MISSIONS[mission];
  if (!m || m.value() < m.goal) return;
  mission++;
  score += 15;
  say('미션 성공! +15', CX, 480, '#3ee6c1', 26);
  sound(
    700,
    1400,
    0.4,
    'trian\
gle',
    0.1,
  );
  try {
    localStorage.setItem('orbit-mission', mission);
  } catch (error) {}
}
function drawPower() {
  if (state === 'over') return;
  if (power && state === 'play') {
    const info = POWERS[power.kind],
      [x, y] = spot(power.a, RING[power.lane]);
    if (power.life > 2 || Math.sin(clock * 20) > 0) {
      circle(x, y, 14, info.color);
      write(power.label || info.label, x, y + 5, 14, '#0f0b26');
    }
  }
  let row = 0;
  for (const key in active) {
    if (!active[key]) continue;
    const info = POWERS[key],
      width = (80 * active[key]) / info.time;
    g.fillStyle = info.color;
    g.fillRect(12, 70 + row * 26, width, 6);
    write(info.name, 52, 92 + row * 26 - 4, 12, info.color);
    row++;
  }
  const m = MISSIONS[mission];
  const text = m
    ? '미션 ' +
      (mission + 1) +
      ': ' +
      m.text +
      ' (' +
      Math.min(m.goal, m.value()) +
      '/' +
      m.goal +
      ')'
    : '모든 미션 완료!';
  write(text, CX, 590, 15, '#fff3c4');
}
const itemUpdate = update,
  itemCollect = collect,
  itemReset = reset,
  itemDraw = drawWorld;
collect = function () {
  const before = score;
  itemCollect();
  if (active.double) score += score - before;
};
update = function (dt) {
  if (paused) return;
  if (active.magnet && Math.cos(gem.a - angle) > 0.85) gem.lane = lane;
  if (active.freeze) {
    beamTimer = 0;
    spikes = [];
    bullets = [];
  }
  itemUpdate(dt);
  if (state === 'play') {
    powerStep(dt);
    checkMission();
  }
};
reset = function () {
  for (const key in active) active[key] = 0;
  power = null;
  powerWait = 6;
  used = 0;
  itemReset();
};
drawWorld = function () {
  itemDraw();
  drawPower();
};
