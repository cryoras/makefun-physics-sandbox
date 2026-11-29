import {PARTS,drawPart,makePart} from './parts.js';
import {MODES} from './config.js';
import {GOALS,updateGoals} from './goals.js';
const $=id=>document.getElementById(id);

export function createRenderer(s,physics){
  const c=$('world').getContext('2d');const amber='#e8a33d';let goalKey='',resultKey='';
  function line(x,y,x2,y2,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();}
  function text(t,x,y,size=11,color='#919b9b',weight=500){c.font=`${weight} ${size}px system-ui`;c.fillStyle=color;c.fillText(t,x,y);}
  function softCloud(x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);c.shadowColor='#fff0c2aa';c.shadowBlur=20;c.fillStyle='#ffe8bd55';
    c.beginPath();c.ellipse(0,5,61,13,0,0,Math.PI*2);c.ellipse(-27,0,25,17,0,0,Math.PI*2);c.ellipse(1,-9,31,24,0,0,Math.PI*2);c.ellipse(31,1,27,17,0,0,Math.PI*2);c.fill();
    c.shadowBlur=0;c.fillStyle='#fff1d044';c.beginPath();c.ellipse(0,8,50,7,0,0,Math.PI*2);c.fill();c.restore();
  }
  function skyline(){
    c.save();
    c.fillStyle='#95664c88';c.beginPath();c.moveTo(250,558);c.lineTo(250,493);c.lineTo(330,472);c.lineTo(390,493);c.lineTo(468,444);c.lineTo(530,482);c.lineTo(608,458);c.lineTo(686,495);c.lineTo(758,455);c.lineTo(834,486);c.lineTo(914,449);c.lineTo(1000,492);c.lineTo(1086,462);c.lineTo(1170,493);c.lineTo(1265,456);c.lineTo(1265,568);c.closePath();c.fill();
    c.fillStyle='#755443aa';c.beginPath();c.moveTo(250,566);c.lineTo(250,530);c.lineTo(306,530);c.lineTo(306,508);c.lineTo(344,508);c.lineTo(344,534);c.lineTo(381,534);c.lineTo(381,515);c.lineTo(432,515);c.lineTo(432,539);c.lineTo(474,539);c.lineTo(474,501);c.lineTo(520,501);c.lineTo(520,537);c.lineTo(572,537);c.lineTo(572,519);c.lineTo(624,519);c.lineTo(624,544);c.lineTo(677,544);c.lineTo(677,506);c.lineTo(720,506);c.lineTo(720,542);c.lineTo(781,542);c.lineTo(781,516);c.lineTo(828,516);c.lineTo(828,539);c.lineTo(891,539);c.lineTo(891,500);c.lineTo(940,500);c.lineTo(940,541);c.lineTo(1002,541);c.lineTo(1002,518);c.lineTo(1050,518);c.lineTo(1050,540);c.lineTo(1112,540);c.lineTo(1112,506);c.lineTo(1160,506);c.lineTo(1160,541);c.lineTo(1265,541);c.lineTo(1265,568);c.closePath();c.fill();
    for(const x of [276,360,496,592,704,808,928,1030,1150,1216]){c.fillStyle='#efb56e66';c.fillRect(x,526+(x%3)*3,8,5);c.fillRect(x+14,526+(x%3)*3,8,5);}
    c.restore();
  }
  function balloonLift(){
    if(!s.coverLift)return;
    const cart=s.bodies.find(b=>b.id===s.coverCartId);if(!cart)return;
    const x=950,y=274,rx=35,ry=49;
    c.save();const glow=c.createRadialGradient(x,y,4,x,y,88);glow.addColorStop(0,'#ffe5a877');glow.addColorStop(1,'#ffbd6000');c.fillStyle=glow;c.fillRect(x-90,y-90,180,180);
    c.fillStyle='#c86c3e';c.strokeStyle='#523c30';c.lineWidth=3;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();c.stroke();
    c.save();c.beginPath();c.ellipse(x,y,rx-2,ry-2,0,0,Math.PI*2);c.clip();c.fillStyle='#f1c879';c.fillRect(x-16,y-55,32,110);c.fillStyle='#e49a50';c.beginPath();c.moveTo(x-35,y-37);c.quadraticCurveTo(x-14,y-9,x-21,y+30);c.lineTo(x-35,y+44);c.fill();c.beginPath();c.moveTo(x+35,y-37);c.quadraticCurveTo(x+14,y-9,x+21,y+30);c.lineTo(x+35,y+44);c.fill();
    c.strokeStyle='#ffe4a0aa';c.lineWidth=2;c.beginPath();c.moveTo(x,y-44);c.quadraticCurveTo(x-7,y,x,y+45);c.moveTo(x-25,y-28);c.quadraticCurveTo(x-7,y-5,x-16,y+28);c.moveTo(x+25,y-28);c.quadraticCurveTo(x+7,y-5,x+16,y+28);c.stroke();c.restore();
    c.fillStyle='#79513a';c.beginPath();c.moveTo(x-10,y+46);c.lineTo(x+10,y+46);c.lineTo(x+6,y+55);c.lineTo(x-6,y+55);c.closePath();c.fill();
    c.strokeStyle='#4b4338';c.lineWidth=3;c.beginPath();c.moveTo(x-13,y+51);c.lineTo(cart.position.x-22,cart.position.y-7);c.moveTo(x+13,y+51);c.lineTo(cart.position.x+22,cart.position.y-7);c.stroke();
    c.strokeStyle='#f5d59a';c.lineWidth=1;c.beginPath();c.moveTo(x-13,y+51);c.lineTo(cart.position.x-22,cart.position.y-7);c.moveTo(x+13,y+51);c.lineTo(cart.position.x+22,cart.position.y-7);c.stroke();c.restore();
  }
  function background(){
    c.fillStyle='#23272f';c.fillRect(0,0,1280,800);
    const sky=c.createLinearGradient(250,135,250,664);sky.addColorStop(0,'#765845');sky.addColorStop(.24,'#b8764d');sky.addColorStop(.5,'#e6a360');sky.addColorStop(.68,'#f4bd73');sky.addColorStop(1,'#9a674e');c.fillStyle=sky;c.fillRect(250,135,1015,529);
    const horizon=c.createRadialGradient(690,431,10,690,431,520);horizon.addColorStop(0,'#ffda8b88');horizon.addColorStop(.45,'#f7b36345');horizon.addColorStop(1,'#f1a65b00');c.fillStyle=horizon;c.fillRect(250,135,1015,529);
    softCloud(445,190,1.1);softCloud(690,223,.72);softCloud(1160,185,.82);
    const sunGlow=c.createRadialGradient(642,376,15,642,376,122);sunGlow.addColorStop(0,'#fff1bd99');sunGlow.addColorStop(.45,'#ffd17b48');sunGlow.addColorStop(1,'#ffc26100');c.fillStyle=sunGlow;c.fillRect(500,234,284,284);c.fillStyle='#ffdc91';c.beginPath();c.arc(642,376,48,0,Math.PI*2);c.fill();c.strokeStyle='#fff0bd';c.lineWidth=3;c.stroke();
    skyline();
    c.fillStyle='#5a493e22';c.fillRect(250,135,1015,529);
    for(let x=270;x<1260;x+=32)for(let y=270;y<660;y+=32){c.fillStyle='#4e463b33';c.fillRect(x,y,1,1);}
    for(let x=300;x<1280;x+=160)line(x,240,x,663,'#453d3544');for(let y=270;y<664;y+=80)line(255,y,1260,y,'#51453b33');
    // Keep the workshop's charcoal uprights, bracing, and hanging chains against the open sky.
    for(const x of [330,570,810,1050]){line(x,164,x-30,664,'#151d23',9);line(x+150,164,x+180,664,'#151d23',9);}
    for(const x of [410,500,690,930,1160]){line(x,141,x,225,'#11191f',3);c.strokeStyle='#9b7441';c.lineWidth=1;c.beginPath();c.arc(x,229,5,0,Math.PI*2);c.stroke();for(let y=234;y<276;y+=8)line(x,y,x+(y%16?3:-3),y+7,'#9b7441',1);}
    c.fillStyle='#20282e';c.fillRect(256,240,1004,8);for(let x=280;x<1260;x+=95){c.fillStyle='#68716b';c.beginPath();c.arc(x,244,2,0,7);c.fill();}
    balloonLift();
    for(let m=0;m<10;m++){let y=664-m*40;line(263,y,273+(m%2?0:8),y,'#81918f');if(m%2===0)text(`${m}m`,284,y-5,9,'#83918e');}
    if(s.mode==='tower'){c.setLineDash([8,6]);line(310,344,1240,344,amber);c.setLineDash([]);text('8 m / TARGET HEIGHT',1070,334,10,amber,800);}
    if(s.mode==='wreck'){c.setLineDash([6,6]);line(690,546,1050,546,'#b6854b');c.setLineDash([]);if(s.phase!=='result')text('TOPPLE BELOW THIS LINE',1000,536,9,amber,700);}
    const ground=(x,w)=>{c.fillStyle='#63685e';c.fillRect(x,664,w,60);c.fillStyle='#b8ad8c';c.fillRect(x,664,w,7);c.save();c.beginPath();c.rect(x,671,w,12);c.clip();for(let xx=x-20;xx<x+w;xx+=30){c.fillStyle='#293138';c.beginPath();c.moveTo(xx,671);c.lineTo(xx+14,671);c.lineTo(xx+2,683);c.lineTo(xx-12,683);c.fill();}c.restore();line(x,684,x+w,684,'#434d48',3);};
    if(s.mode==='bridge'){ground(254,270);ground(980,280);text('456 cm / LOAD TEST GAP',650,704,11,amber,700);c.fillStyle='#171f27';c.fillRect(524,718,456,6);}else ground(254,1006);
    text('T / W',1178,702,16,'#8c907c',900);text('EXPERIMENT BAY 01',310,703,10,'#c7bea4',700);
  }
  function draw(){
    c.clearRect(0,0,1280,800);background();c.save();if(s.shake>0)c.translate(Math.sin(s.time*97)*s.shake,Math.cos(s.time*113)*s.shake*.6);
    for(const e of s.explosions){const age=s.time-e.born,r=65+age*240;c.save();const g=c.createRadialGradient(e.x,e.y,0,e.x,e.y,r);g.addColorStop(0,'#fff2ba');g.addColorStop(.2,'#ffca56dd');g.addColorStop(.55,'#f37b2288');g.addColorStop(1,'#ef671000');c.fillStyle=g;c.fillRect(e.x-r,e.y-r,r*2,r*2);c.globalAlpha=1-age/.75;c.strokeStyle='#ffd185';c.lineWidth=5;c.beginPath();c.arc(e.x,e.y,r*.8,0,7);c.stroke();c.restore();}
    for(const b of s.bodies){if(s.phase!=='build'&&b.speed>2){const t=b.plugin.trail;for(let i=1;i<t.length;i++)line(t[i-1].x,t[i-1].y,t[i].x,t[i].y,`rgba(232,163,61,${i/t.length*.3})`,2);}drawPart(c,b,false,s.heatmap);}
    for(const p of s.dust){c.globalAlpha=Math.min(1,p.life/20)*.65;c.fillStyle=p.hot?'#ffc360':'#dbbd83';c.fillRect(p.x,p.y,p.size,p.size);}c.globalAlpha=1;
    for(const joint of Matter.Composite.allConstraints(physics.engine.world)){if(s.coverLift&&[s.coverCartId,...(s.coverMotorIds||[])].some(id=>id===joint.bodyA?.id||id===joint.bodyB?.id))continue;const a=Matter.Constraint.pointAWorld(joint),b=Matter.Constraint.pointBWorld(joint);let color=amber;if(s.heatmap&&joint.plugin){const v=Math.min(1,joint.plugin.strain||0);color=v>.7?'#d4573d':v>.3?'#e8a33d':'#65b477';}line(a.x,a.y,b.x,b.y,color,s.heatmap?3:1);c.fillStyle=color;c.beginPath();c.arc(a.x,a.y,3,0,7);c.fill();c.beginPath();c.arc(b.x,b.y,3,0,7);c.fill();}
    if(s.phase==='build'&&s.pointer.inside){const b=makePart(s.selected,s.pointer.x,s.pointer.y,s.angle);drawPart(c,b,true);c.setLineDash([4,4]);c.strokeStyle=amber;c.lineWidth=1;const p=b.plugin.part;if(p.r){c.beginPath();c.arc(b.position.x,b.position.y,p.r+6,0,7);c.stroke();}else{c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);c.strokeRect(-p.w/2-5,-p.h/2-5,p.w+10,p.h+10);c.restore();}c.setLineDash([]);line(s.pointer.x-8,s.pointer.y,s.pointer.x+8,s.pointer.y,amber);line(s.pointer.x,s.pointer.y-8,s.pointer.x,s.pointer.y+8,amber);text(`${Math.round(s.angle*180/Math.PI)}°  /  CLICK TO PLACE`,s.pointer.x-45,s.pointer.y-30,9,amber,700);}
    c.restore();
    const recent=['BLAST','SHATTER','COLLAPSE','DEMOLITION!'].map(kind=>s.popups.findLast(p=>p.text.startsWith(kind))).filter(Boolean);
    const labels=[],panelIds=['objective','goals','budgetRow','metrics','telemetry','simulation','live'];
    const blocked=s.phase==='result'||s.title||!recent.length?[]:panelIds.map(id=>document.getElementById(id)).filter(Boolean).map(el=>({x:el.offsetLeft,y:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight})).map(b=>({x:b.x-8,y:b.y-8,w:b.w+16,h:b.h+16}));
    if(s.phase!=='result'&&!s.title&&recent.length)blocked.push({x:258,y:150,w:600,h:100});
    const overlaps=(a,b)=>a.x<b.x+b.w+6&&a.x+a.w+6>b.x&&a.y<b.y+b.h+6&&a.y+a.h+6>b.y;
    for(const p of recent){const age=s.time-p.born;c.save();c.globalAlpha=Math.min(1,(1.7-age)*2);c.font='900 18px system-ui';
      const w=c.measureText(p.text).width,x=Math.max(264,Math.min(1250-w,p.x-w/2)),y=Math.max(154,Math.min(688,p.y-18-age*22));
      let box=s.coverLift?{x:680-w/2,y:378+labels.length*34,w,h:24}:{x,y:y-18,w,h:24};
      if(!s.coverLift){
        // Prefer the event location, then nearby rows; reserve room for panels and controls.
        for(const offset of [0,-30,30,-60,60,-90,90,-120,120,-150,150,-180,180,-210,210]){const candidate={x,y:Math.max(154,Math.min(670,y-18+offset)),w,h:24};if(![...blocked,...labels].some(b=>overlaps(candidate,b))){box=candidate;break;}}
        if([...blocked,...labels].some(b=>overlaps(box,b)))box.y=Math.max(154,Math.min(670,box.y+42));
      }
      labels.push(box);c.lineWidth=5;c.strokeStyle='#20252b';c.strokeText(p.text,box.x,box.y+18);c.fillStyle=p.text.startsWith('BLAST')?'#ffd382':'#f5e8c8';c.fillText(p.text,box.x,box.y+18);c.restore();}
    updateHUD();
  }
  function updateHUD(){
    const m=s.metrics;updateGoals(s);$('budget').textContent=`$${s.spent||0} / ${Number.isFinite(s.budget)?'$'+s.budget:'UNLIMITED'}`;const t=s.telemetry;$('energy').textContent=Math.round(t.energy).toLocaleString('en-US')+' J';$('impact').textContent=Math.round(t.peakForce).toLocaleString('en-US')+' N';$('debris').textContent=`${t.shards} SHARDS / ${t.blasts} BLASTS`;document.querySelectorAll('[data-mode]').forEach(el=>el.classList.toggle('active',el.dataset.mode===s.mode));document.querySelectorAll('.part').forEach(el=>el.classList.toggle('active',el.dataset.part===s.selected));
    $('count').textContent=`${s.bodies.filter(b=>!b.plugin.challenge&&!b.plugin.target).length} / 150`;$('contract').textContent=s.mode==='free'?'OPEN WORKSHOP':MODES[s.mode].name.toUpperCase();$('goal').textContent=MODES[s.mode].title;$('hint').textContent=MODES[s.mode].hint;
    $('height').innerHTML=`${m.height.toFixed(1)} <small>m</small>`;$('stability').innerHTML=`${m.stability}<small>%</small>`;$('score').textContent=String(m.score).padStart(4,'0');$('scoreLabel').textContent=s.mode==='wreck'?`DESTRUCTION ${m.destruction}%`:'WORKSHOP SCORE';
    $('phase').textContent=s.phase==='build'?'● BUILD MODE':s.phase==='run'?'● SIMULATION LIVE':s.phase==='paused'?'Ⅱ PAUSED':'■ RESULTS';$('run').innerHTML=s.phase==='run'?'Ⅱ PAUSE <kbd>SPACE</kbd>':s.phase==='paused'?'▶ RESUME <kbd>SPACE</kbd>':'▶ RUN SIMULATION <kbd>SPACE</kbd>';
    $('liveText').textContent=s.phase==='build'?`BLUEPRINT / ${s.snap?'GRID SNAP 8 px':'FREE PLACEMENT'} / ROTATION ${Math.round(s.angle*180/Math.PI)}°`:s.phase==='result'?`COMPLETE / ${s.time.toFixed(1)} s / ${s.mode==='wreck'?`${3-s.balls} BALL${3-s.balls===1?'':'S'} USED`:'FIXED 60 Hz'}`:s.mode==='wreck'?`LIVE / ${s.time.toFixed(1)} s / ${s.balls} BALLS LEFT · CLICK TO LAUNCH`:`LIVE / ${s.time.toFixed(1)} s / FIXED 60 Hz`;$('snap').textContent=s.snap?'ON':'OFF';
    $('gravityValue').textContent=`${(s.gravityScale||1).toFixed(1)}×`;$('timeValue').textContent=`${(s.timeScale||1).toFixed(2)}×`;$('simState').textContent=s.slowMo?'SLOW-MO':s.heatmap?'HEATMAP':'LIVE';$('slowMo').classList.toggle('active',!!s.slowMo);$('heatmap').classList.toggle('active',!!s.heatmap);
    const defs=GOALS[s.mode]||GOALS.free;const nextGoalKey=`${s.mode}:${s.goals?.join('')}:${s.phase}`;$('starCount').textContent=`${s.stars||0} / 3`;if(nextGoalKey!==goalKey){goalKey=nextGoalKey;$('goalList').innerHTML=defs.map((goal,i)=>`<div class="goal ${s.goals?.[i]?'done':''}"><b>${s.goals?.[i]?'★':'☆'}</b>${goal[0]}</div>`).join('');}
    $('title').classList.toggle('hidden',!s.title);$('result').classList.toggle('hidden',s.phase!=='result');if(s.result){const r=s.result;$('resultMode').textContent=MODES[s.mode].name;$('resultTitle').textContent=r.success?'A beautiful experiment.':'A good idea. Try again.';$('resultCopy').textContent=s.mode==='wreck'?`${r.destruction}% of the target tower displaced. Make every impact count.`:'Gravity tested your design. Repair the weak points and run it again.';const nextResultKey=`${s.mode}:${s.goals?.join('')}:${r.score}`;if(nextResultKey!==resultKey){resultKey=nextResultKey;$('resultStars').innerHTML=defs.map((goal,i)=>`<span class="${s.goals?.[i]?'earned':''}"><b>${s.goals?.[i]?'★':'☆'}</b> ${goal[0]}</span>`).join('');}$('finalScore').textContent=r.score.toLocaleString('en-US');$('finalHeight').textContent=`${r.peak.toFixed(1)} m`;$('finalParts').textContent=r.used;$('finalStability').textContent=`${r.stability}%`;$('finalDestruction').textContent=`${r.destruction}%`;}
  }
  function icons(){for(const p of PARTS){const button=document.createElement('button');button.className='part';button.dataset.part=p.id;button.innerHTML=`<canvas width="108" height="88"></canvas><b>${p.name}</b><small>$${p.cost} · ${p.note}</small><span class="key">${(PARTS.indexOf(p)+1)%10}</span>`;$('parts').append(button);const ctx=button.querySelector('canvas').getContext('2d');ctx.scale(2,2);ctx.translate(27,22);const b=makePart(p.id,0,0);ctx.scale(.37,.37);drawPart(ctx,b);}}
  icons();return{draw};
}
