// Deterministic screenshot routes use the same build and simulation APIs as the player.
export function stageShot(name,s,build,tick){
  s.title=false;s.gravityScale=1;s.timeScale=1;s.slowMo=false;s.heatmap=name==='cover';s.coverLift=false;s.coverCartId=null;
  if(name==='start'){build.mode('free');build.demo();s.title=true;return;}
  if(name==='build'){build.mode('tower');build.demo();build.place('tnt',976,640);s.pointer={x:694,y:430,inside:true};s.selected='spring';s.angle=.12;build.measure();return;}
  build.mode('wreck');build.demo();
  if(name==='cover'){
    const floorMotors=s.bodies.filter(b=>b.label==='motor'&&b.position.x>1000&&b.position.y>620);
    const floorChassis=s.bodies.find(b=>b.label==='wood'&&Math.abs(b.position.x-1110)<2&&Math.abs(b.position.y-610)<2);
    floorMotors.forEach(build.remove);if(floorChassis)build.remove(floorChassis);
    build.cart(945,430);const chassis=s.bodies.find(b=>b.label==='wood'&&Math.abs(b.position.x-945)<2&&Math.abs(b.position.y-430)<2);
    s.coverLift=true;s.coverCartId=chassis?.id||null;s.coverMotorIds=s.bodies.filter(b=>b.label==='motor'&&b.position.y>450&&b.position.x>850&&b.position.x<1040).map(b=>b.id);
  }
  build.place('tnt',775,380);build.place('tnt',850,380);build.place('wood',756,210,Math.PI/2,true);build.place('wood',864,210,Math.PI/2,true);build.place('steel',810,150,0,true);build.run();
  if(name==='cover')for(const b of s.bodies.filter(body=>body.id===s.coverCartId||body.label==='motor'&&body.position.y>390&&body.position.x>840&&body.position.x<1015)){Matter.Body.setVelocity(b,{x:1.8,y:-7});Matter.Body.setAngularVelocity(b,.04);}
  for(let i=0;i<8;i++)tick(false);
  build.launch(800,430);build.launch(800,520);build.launch(800,575);
  const steps=name==='result'?780:28;for(let i=0;i<steps;i++)tick(false);
  if(name==='cover'){
    const chassis=s.bodies.find(b=>b.id===s.coverCartId),motors=s.coverMotorIds.map(id=>s.bodies.find(b=>b.id===id)).filter(Boolean);
    if(chassis&&motors.length===2){Matter.Body.setPosition(chassis,{x:950,y:366});Matter.Body.setAngle(chassis,-.16);Matter.Body.setVelocity(chassis,{x:3,y:-1});chassis.plugin.trail=[{x:884,y:384},{x:906,y:378},{x:928,y:372}];
      motors.forEach((b,i)=>{Matter.Body.setPosition(b,{x:905+i*90,y:405});Matter.Body.setAngle(b,i?-.3:.18);Matter.Body.setVelocity(b,{x:3,y:-1});b.plugin.trail=[{x:b.position.x-38,y:b.position.y+12},{x:b.position.x-24,y:b.position.y+8},{x:b.position.x-10,y:b.position.y+4}];});}
  }
  if(name==='result')build.finish();
}
