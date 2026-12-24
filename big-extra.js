let comets=[];let cometTimer=2;let nextParty=50;function spawnComet(){comets.push({x:rand(
0,W),y:-20,vx:rand(-160,160),vy:rand(220,380),life:1.6,color:colors[Math.floor(rand(0,colors.
length))]})}function drawComets(dt){cometTimer-=dt;if(cometTimer<=0){cometTimer=rand(1.2,3.5);
spawnComet()}comets.forEach(c=>{c.x+=c.vx*dt;c.y+=c.vy*dt;c.life-=dt;g.globalAlpha=Math.max(
0,Math.min(1,c.life));g.strokeStyle=c.color;g.lineWidth=2;g.beginPath();g.moveTo(c.x,c.y);
g.lineTo(c.x-c.vx*.12,c.y-c.vy*.12);g.stroke();circle(c.x,c.y,2.5,"#fff3c4")});g.globalAlpha=
1;comets=comets.filter(c=>c.life>0)}function drawComboGauge(){const left=Math.max(0,1-travel/
TAU);if(state!=="play"||left===0)return;g.strokeStyle=left>.35?"#3ee6c1":"#ff5d8f";g.lineWidth=
5;g.lineCap="round";g.beginPath();g.arc(CX,CY,46,-TAU/4,-TAU/4+TAU*left);g.stroke();g.lineCap=
"butt"}function drawBeamMeter(){if(state!=="play")return;const filled=gems%10;for(let i=0;i<
10;i++){g.fillStyle=i<filled?colors[i%colors.length]:"#4b3f86";g.fillRect(105+i*19,540,15,
8)}write("다음 빔까지 "+(10-filled)+"개",CX,565,14,"#a99be0")}function drawMoons(){if(state!==
"play"||combo<2)return;for(let i=0;i<combo;i++){const a=clock*1.8+i/combo*TAU;const x=CX+Math.
cos(a)*190;const y=CY+Math.sin(a)*190;g.globalAlpha=.3;circle(x,y,9,colors[i%colors.length]);
g.globalAlpha=1;circle(x,y,4,colors[i%colors.length])}}function party(){if(state!=="play"||
score<nextParty)return;say(nextParty+"점 돌파!",CX,235,"#ffb454",30);for(let i=0;i<4;i++){
explode(rand(50,W-50),rand(120,480),colors[i],40)}sound(660,1320,.4,"triangle",.1);nextParty+=
50}function drawAura(){if(state!=="play")return;const color=shield?"#6ec6ff":slow>0?"#c59b\
ff":null;if(!color)return;g.strokeStyle=color;for(let i=0;i<3;i++){g.globalAlpha=.35-i*.1;
g.lineWidth=6;g.strokeRect(i*6,i*6,W-i*12,H-i*12)}g.globalAlpha=1;if(slow>0){write("슬로우 "+
Math.ceil(slow)+"초",CX,515,16,"#c59bff")}}const extraDraw=drawWorld;const extraReset=reset;
reset=function(){extraReset();nextParty=50;comets=[];cometTimer=2};drawWorld=function(){const dt=paused?
0:1/60;drawComets(dt);extraDraw();if(paused)return;drawComboGauge();drawBeamMeter();drawMoons();
party();drawAura()};
