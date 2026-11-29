// Focused BUILD-worker regression checks; formal verification is performed separately.
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const {readFileSync} = require('node:fs');
const {resolve, extname} = require('node:path');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = resolve(__dirname, '../game');
const server = createServer((req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + '/')) throw Error('outside root');
    res.setHeader('Content-Type', {'.html':'text/html','.js':'text/javascript','.css':'text/css'}[extname(file)] || 'application/octet-stream');
    res.end(readFileSync(file));
  } catch { res.writeHead(404); res.end(); }
});
(async () => {
  let browser;
  try {
    await new Promise((r, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', r); });
    const url = `http://127.0.0.1:${server.address().port}/?seed=1`;
    browser = await chromium.launch({headless:true,args:['--no-sandbox']});
    const page = await browser.newPage({viewport:{width:1280,height:800}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('request', r => { if (!r.url().startsWith(url.split('?')[0]) && !r.url().startsWith('data:')) errors.push(`External request: ${r.url()}`); });
    await page.goto(url);
    await page.waitForFunction(() => window.tumbleworks);
    const checks = await page.evaluate(() => {
      const {state:s,build:b,physics:p}=tumbleworks;
      const check=(ok,message)=>{if(!ok)throw Error(message);};
      const step=n=>{for(let i=0;i<n;i++)p.step();b.measure();};
      s.title=false;b.mode('free');
      for(const [i,type] of ['wood','steel','stone','wheel','motor','spring','rope','ball','wreck','tnt'].entries())check(b.place(type,400+i*70,600),'place '+type);
      b.measure();check(s.bodies.length===10&&s.spent>0,'ten priced parts');
      b.mode('wreck');b.measure();const targets=s.bodies.length;
      check(s.spent===0,'starter targets exempt');
      for(let i=0;i<6;i++)check(b.place('tnt',400+i*45,630),'budget placement');
      check(!b.place('tnt',700,630)&&s.placementError.includes('Budget'),'budget block');
      b.undo();b.measure();check(s.spent===600,'undo refund');
      b.remove(s.bodies.at(-1));b.measure();check(s.spent===480,'remove refund');
      b.run();check(s.used===4,'target used count exemption');
      step(175);check(s.telemetry.blasts===4&&s.earned>0,'Wreck fuse events');
      check(s.targetIds.size===targets,'original target denominator');
      const savedSpent=s.spent;b.rebuild();b.measure();
      check(s.spent===savedSpent&&s.telemetry.blasts===0&&s.earned===0&&s.broken.size===0,'rebuild accounting and reset');
      b.mode('free');const bomb=b.place('tnt',700,635),beam=b.place('wood',750,630);
      b.run();Matter.Body.setVelocity(bomb,{x:12,y:9});step(15);
      check(s.telemetry.blasts===1&&s.explosions.length&&s.popups.length,'impact TNT and real popup');
      check(s.telemetry.energy>0&&s.telemetry.peakForce>0&&beam.speed>1,'radial impulse and telemetry');
      check(s.earned>0&&s.broken.size>0,'event scoring');
      step(90);for(const body of s.bodies)Matter.Body.setStatic(body,true);
      const earned=s.earned;step(150);check(s.earned===earned&&s.chain===0,'once-only scoring and chain decay');
      b.finish();check(s.result.score>=earned,'final earned score');
      b.rebuild();b.measure();check(s.bodies.length===2&&s.earned===0&&s.spent===132,'restore exploded blueprint');
      b.mode('bridge');for(const x of [464,592,720,848,976,1104])b.place('steel',x,648);
      b.run();step(180);s.load=b.place('ball',752,270,0,false,true);step(250);b.finish();
      check(s.result.success,'existing bridge solution');
      b.mode('free');for(let i=0;i<160;i++)b.place('wood',450,600);
      b.run();s.mode='wreck';for(let i=0;i<3;i++)b.launch(800,500);
      check(s.balls===0&&Matter.Composite.allBodies(p.engine.world).length<=150,'body cap and three exempt launch balls');
      return {parts:10,budgets:'block/refund/rebuild',tnt:'impact + fuse + radial impulse',scoring:'event / once / decay / final',telemetry:'energy + force + shards + blasts',bridge:'held load',cap:Matter.Composite.allBodies(p.engine.world).length};
    });
    await page.keyboard.press('0');
    assert.equal(await page.evaluate(()=>tumbleworks.state.selected),'tnt');
    assert.deepEqual(errors,[]);
    console.log('Basic BUILD smoke passed:',JSON.stringify(checks));
    console.log('Zero console errors or external requests.');
  } finally { if(browser) await browser.close();server.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
