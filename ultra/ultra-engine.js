const STAGES = [].concat(STAGES_1, STAGES_2, STAGES_3);
let level = 0;
let levelGems = 0;
const stageNow = () => STAGES[level % STAGES.length];

function drawStage() {
  const s = stageNow();
  g.save();
  g.translate(CX, CY);
  g.rotate(clock * s.spin);
  g.strokeStyle = s.color;
  g.globalAlpha = 0.55;
  g.lineWidth = 2;
  for (let i = 0; i < s.decor; i++) {
    const a = (i / s.decor) * TAU;
    g.beginPath();
    for (let k = 0; k <= s.sides; k++) {
      const b = (k / s.sides) * TAU;
      g.lineTo(
        Math.cos(a) * s.distance + Math.cos(b) * s.size,
        Math.sin(a) * s.distance + Math.sin(b) * s.size,
      );
    }
    g.stroke();
  }
  g.restore();
  g.globalAlpha = 1;
  write(level + 1 + '. ' + s.name, CX, 60, 15, s.accent);
  write('스테이지 목표 ' + levelGems + '/' + s.goal, CX, 510, 13, s.accent);
}

const stageUpdate = update;
const stageCollect = collect;
const stageReset = reset;
const stageDraw = drawWorld;

update = function (dt) {
  stageUpdate(dt * stageNow().speed);
};

collect = function () {
  stageCollect();
  if (++levelGems < stageNow().goal) return;
  score += stageNow().bonus || 10;
  level++;
  levelGems = 0;
  say('스테이지 ' + (level + 1) + '!', CX, 210, stageNow().color, 34);
  explode(CX, CY, stageNow().accent, 90);
};

reset = function () {
  level = 0;
  levelGems = 0;
  stageReset();
};

drawWorld = function () {
  stageDraw();
  drawStage();
};
