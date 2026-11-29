// Deterministic screenshot routes use the same build and simulation APIs as the player.
export function stageShot(name,s,build,tick){
  s.title=false;s.gravityScale=1;s.timeScale=1;s.slowMo=false;s.heatmap=name==='cover';
  if(name==='start'){build.mode('free');build.demo();s.title=true;return;}
  if(name==='build'){build.mode('tower');build.demo();s.pointer={x:694,y:430,inside:true};s.selected='spring';s.angle=.12;build.measure();return;}
  build.mode('wreck');build.demo();build.run();
  for(let i=0;i<34;i++)tick(false);
  build.launch(800,455);build.launch(800,520);build.launch(800,575);
  const steps=name==='result'?780:24;for(let i=0;i<steps;i++)tick(false);
  if(name==='result')build.finish();
}
