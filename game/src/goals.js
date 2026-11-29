// Live, readable contracts make every challenge feel like an experiment with a payoff.
export const GOALS={
  free:[['10 parts','Build a ten-part idea'],['25 parts','Build a twenty-five-part machine'],['10 s stable','Survive 10 s of simulation']],
  tower:[['8 m','Reach the 8 m line'],['12 s upright','Stay upright for 12 s'],['< 20 parts','Use fewer than 20 parts']],
  bridge:[['Span the gap','A structure reaches both ledges'],['Carry the load','Survive the drop weight'],['Cart crosses','Drive a powered cart across']],
  wreck:[['Topple below line','Drop the tower below the mark'],['1 ball used','Spend a demolition ball'],['100% destruction','Displace every target part']]
};

export function resetGoals(s){s.goals=[false,false,false];s.cartCrossed=false;}

export function updateGoals(s){
  const m=s.metrics||{};const player=s.bodies.filter(b=>!b.plugin.challenge&&!b.plugin.target);const used=s.used||player.length;
  if(!s.goals||s.goals.length!==3)resetGoals(s);
  if(s.mode==='free')s.goals=[used>=10,used>=25,s.time>=10&&m.stability>=50];
  if(s.mode==='tower')s.goals=[m.height>=8,s.time>=12&&m.stability>=60,used>0&&used<20];
  if(s.mode==='bridge'){
    const min=Math.min(...player.map(b=>b.bounds.min.x),Infinity),max=Math.max(...player.map(b=>b.bounds.max.x),-Infinity);
    const span=min<535&&max>969;
    const load=s.load&&s.bodies.includes(s.load)&&s.load.speed<.35&&s.load.position.y<680;
    if(player.some(b=>b.label==='motor'&&b.position.x>985))s.cartCrossed=true;
    s.goals=[span,!!load,s.cartCrossed];
  }
  if(s.mode==='wreck')s.goals=[m.destruction>=70,s.balls<3,m.destruction>=100];
  s.stars=s.goals.filter(Boolean).length;
  return s.goals;
}
