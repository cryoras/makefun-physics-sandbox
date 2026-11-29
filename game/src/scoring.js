// Each blueprint body earns one destruction award, shared by impact, blast and collapse.
export function resetScoring(s){s.earned=0;s.chain=0;s.lastBreak=-Infinity;s.broken=new Set();s.targetIds=new Set();s.targetDown=new Set();s.popups=[];s.demolitionMark=0;s.milestonePoints=0;}
export function beginScoring(s){resetScoring(s);s.targetIds=new Set(s.bodies.filter(b=>b.plugin.target).map(b=>b.id));}
export function breakPart(s,b,kind='SHATTER'){
  // Damage is recorded only by strong collisions or blast impulses; gravity alone is insufficient.
  if(!b?.plugin.part||b.plugin.challenge||s.broken.has(b.id)||!(b.plugin.damage>5||b.plugin.jointBroken||b.plugin.exploded))return false;
  s.broken.add(b.id);if(b.plugin.target)s.targetDown.add(b.id);
  s.chain=s.time-s.lastBreak<2?Math.min(8,s.chain+1):1;s.lastBreak=s.time;
  const points=(kind==='BLAST'?150:kind==='SHATTER'?90:30)*s.chain;s.earned+=points;s.milestonePoints+=points;
  s.popups.push({text:`${kind} x${s.chain} +${points}`,x:b.position.x,y:b.position.y,born:s.time});
  // A milestone reports the real count; its points are already in the per-body awards.
  if(s.broken.size>=s.demolitionMark+7){s.demolitionMark=s.broken.size;s.popups.push({text:`DEMOLITION! ${s.broken.size} PARTS DOWN +${s.milestonePoints}`,x:b.position.x,y:b.position.y,born:s.time});s.milestonePoints=0;}
  return true;
}
export function updateScoring(s){
  for(const b of s.bodies){if(!b.plugin.start||b.plugin.challenge)continue;
    const displacement=Math.hypot(b.position.x-b.plugin.start.x,b.position.y-b.plugin.start.y),rotation=Math.abs(Math.sin(b.angle-b.plugin.startAngle));
    if((displacement>48||rotation>.5)&&(b.plugin.damage>5||b.plugin.jointBroken))breakPart(s,b,b.plugin.breakKind||'COLLAPSE');
  }
  if(s.time-s.lastBreak>=2)s.chain=0;
  s.popups=s.popups.filter(p=>s.time-p.born<1.7).slice(-40);
}
