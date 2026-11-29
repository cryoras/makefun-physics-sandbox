// Deterministic screenshot routes use the same build and simulation APIs as the player.
export function stageShot(name,s,build,tick){
  s.title=false;s.gravityScale=1;s.timeScale=1;s.slowMo=false;s.heatmap=name==='cover';
  if(name==='start'){build.mode('free');build.demo();s.title=true;return;}
  if(name==='build'){build.mode('tower');build.demo();build.place('tnt',976,640);s.pointer={x:694,y:430,inside:true};s.selected='spring';s.angle=.12;build.measure();return;}
  build.mode('wreck');build.demo();build.place('tnt',775,380);build.place('tnt',850,380);build.place('wood',756,210,Math.PI/2,true);build.place('wood',864,210,Math.PI/2,true);build.place('steel',810,150,0,true);build.run();
  for(let i=0;i<8;i++)tick(false);
  build.launch(800,430);build.launch(800,520);build.launch(800,575);
  const steps=name==='result'?780:28;for(let i=0;i<steps;i++)tick(false);
  if(name==='result')build.finish();
}
