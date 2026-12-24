const CX = W / 2, CY = 320, RING = [90, 145]; let state = 'ready', angle, radius
, lane, dir, score, gems, combo, travel, gem, spikes, item, shield, slow; let beams
, beamTimer, trail = [], best = 0, last = 0, endedAt = 0, clock = 0; try { best =
+localStorage.getItem('orbit-best') || 0; } catch (error) {} const spot = (a, r) =>
[CX + Math.cos(a) * r, CY + Math.sin(a) * r]; const touching = (a, l) => Math.abs
(Math.atan2(Math.sin(angle - a), Math.cos(angle - a))) * radius < 17 && Math.abs
(radius - RING[l]) < 19; function place() { const count = beams > 0 ? 0 : Math.min
(1 + Math.floor(gems / 2), 5); gem = { a: angle + dir * (TAU - 0.6), lane: Math.
floor(rand(0, 2)) }; spikes = Array.from({ length: count }, (_, i) => ({ a: angle
+ dir * (1.1 + (i + rand(0, 0.2)) * (TAU - 2.4) / count), lane: Math.floor(rand(
0, 2)), size: 0 })); item = gems % 4 === 2 ? { a: angle + dir * 3, lane: Math.floor
(rand(0, 2)), kind: rand(0, 1) < 0.5 ? 'shield' : 'slow' } : null; travel = 0; }
function reset() { angle = -TAU / 4; lane = 1; radius = RING[1]; dir = 1; score =
gems = combo = slow = beams = beamTimer = 0; shield = false; trail = []; place()
; } function tap() { audio = audio || new AudioContext(); audio.resume(); if (state
=== 'play') { lane = 1 - lane; sound(lane ? 420 : 320, 200, 0.07, 'triangle'); }
else if (performance.now() - endedAt > 500) { reset(); state = 'play'; } } canvas
.addEventListener('pointerdown', tap); addEventListener('keydown', event => { if
(event.code === 'Space') { event.preventDefault(); if (!event.repeat) tap(); } }
); function hit() { const [x, y] = spot(angle, radius); if (shield) { shield = false
; spikes = []; beams = 0; explode(x, y, '#6ec6ff', 60); say('방패 파괴!', x, y, '#6ec6ff'
); return; } state = 'over'; endedAt = performance.now(); shake = 18; flash = 1;
explode(x, y, '#ff5d8f', 160); sound(180, 30, 0.6, 'sawtooth', 0.14); if (score >
best) { best = score; try { localStorage.setItem('orbit-best', best); } catch (error
) {} } } function collect() { combo = travel < TAU ? Math.min(combo + 1, 8) : 1;
score += combo; gems++; dir = -dir; const [x, y] = spot(angle, radius); explode(
x, y, colors[combo % colors.length], 20 + combo * 8); say('+' + combo, x, y, '#3ee6c1'
, 20 + combo * 2); sound(400 + combo * 90, 900 + combo * 90, 0.18, 'triangle', 0.1
); if (gems % 10 === 0) { beams = 5; beamTimer = 0; say('중심핵 폭주!', CX, 180, '#ff5d8f'
, 40); sound(80, 500, 1); shake = 12; } place(); } function update(dt) { slow -=
dt; const step = Math.min(2 + gems * 0.08, 4.4) * (slow > 0 ? 0.6 : 1) * dt; angle
+= dir * step; travel += step; radius += (RING[lane] - radius) * Math.min(1, dt *
22); trail.push(spot(angle, radius)); if (trail.length > 26) trail.shift(); if (
beams > 0) { beamTimer += dt; if (beamTimer > 1.1 && Math.abs(radius - RING[beams
% 2]) < 22) hit(); if (beamTimer > 1.5) { beamTimer = 0; beams--; score += 2; if
(!beams) { say('돌파!', CX, 180, '#ffb454', 40); place(); } } } spikes.forEach(s =>
{ s.size = Math.min(1, s.size + dt * 5); }); if (spikes.some(s => touching(s.a, s
.lane))) hit(); if (state !== 'play') return; if (item && touching(item.a, item.
lane)) { if (item.kind === 'shield') shield = true; else slow = 5; say(item.kind
=== 'shield' ? '방패!' : '슬로우!', CX, 210, '#6ec6ff', 30); sound(600, 1200, 0.3); item
= null; } if (touching(gem.a, gem.lane)) collect(); } function ring(r, color, width
) { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(CX, CY, r, 0
, TAU); g.stroke(); } function drawWorld() { const hot = beams > 0, pulse = Math
.sin(clock * 6); for (let i = 5; i > 0; i--) { g.globalAlpha = 0.07; circle(CX, CY
, i * 13 + pulse * 4 + combo, hot ? '#ff5d8f' : '#c59bff'); } g.globalAlpha = 1;
RING.forEach((r, i) => { ring(r, '#4b3f86', 9); ring(r, colors[(Math.floor(gems /
5) + i) % colors.length], 2); }); g.setLineDash([4, 18]); g.lineDashOffset = clock
* 40 * dir; ring(178, '#6b5bb5', 2); g.setLineDash([]); if (hot) { const fire = beamTimer
> 1.1; g.globalAlpha = fire ? 0.9 : 0.25 + 0.2 * Math.sin(clock * 30); ring(RING
[beams % 2], '#ff5d8f', fire ? 30 : 16); g.globalAlpha = 1; } trail.forEach(([x,
y], i) => { g.globalAlpha = i / 40; circle(x, y, 2 + i * 0.35, colors[Math.floor
(i / 6 + combo) % 5]); }); g.globalAlpha = 1; circle(...spot(gem.a, RING[gem.lane
]), 15 + pulse * 2, '#1f6f6a'); circle(...spot(gem.a, RING[gem.lane]), 9, '#3ee6c1'
); if (item) { const [x, y] = spot(item.a, RING[item.lane]); circle(x, y, 13, '#6ec6ff'
); write(item.kind === 'shield' ? '방' : '슬', x, y + 5, 15, '#0f0b26'); } spikes.
forEach(s => { const [x, y] = spot(s.a, RING[s.lane]); g.save(); g.translate(x, y
); g.rotate(clock * 4); g.fillStyle = '#ff5d8f'; g.fillRect(-10 * s.size, -10 * s
.size, 20 * s.size, 20 * s.size); g.rotate(TAU / 8); g.fillRect(-10 * s.size, -10
* s.size, 20 * s.size, 20 * s.size); g.restore(); }); if (state !== 'over') circle
(...spot(angle, radius), 11, '#fff3c4'); if (shield && state === 'play') { const
[x, y] = spot(angle, radius); g.strokeStyle = '#6ec6ff'; g.lineWidth = 3; g.beginPath
(); g.arc(x, y, 18 + pulse * 2, 0, TAU); g.stroke(); } } function loop(time) { const
dt = Math.min((time - last) / 1000, 0.033); last = time; clock += dt; if (state ===
'play') update(dt); shake = Math.max(0, shake - dt * 40); flash -= dt * 3; g.save
(); g.translate(rand(-shake, shake) / 2, rand(-shake, shake) / 2); drawSky(dt); drawWorld
(); drawEffects(dt); g.restore(); write('궤도 점프 Ultra', CX, 70, 36, '#fff3c4'); write
('최고 ' + best, CX, 100, 18, '#a99be0'); write(score, CX, CY + 16, 46, '#fff3c4')
; if (state === 'ready') write('탭 / 스페이스로 궤도 바꾸기', CX, 530, 22, '#fff3c4'); if (
state === 'over') { write('쾅! ' + score + '점', CX, 520, 34, '#ff5d8f'); write('탭해서 한 판 더'
, CX, 554, 20, '#fff3c4'); } requestAnimationFrame(loop); } reset(); requestAnimationFrame
(loop);
