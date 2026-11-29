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
    const state = () => page.evaluate(() => {
      const s = tumbleworks.state;
      return {phase:s.phase,time:s.time,count:s.bodies.length,players:s.bodies.filter(b=>!b.plugin.challenge).length,balls:s.balls,dropped:s.dropped,load:s.load?{x:s.load.position.x,y:s.load.position.y,speed:s.load.speed}:null,result:s.result,metrics:s.metrics,peak:s.peak,projectiles:s.bodies.filter(b=>b.plugin.challenge&&b.label==='wreck').length};
    });
    const mode = m => page.click(`[data-mode="${m}"]`);
    const log = (name, data) => console.log(name, JSON.stringify(data));
    await page.goto(url);
    await page.waitForFunction(() => window.tumbleworks);
    await mode('bridge');
    await page.waitForTimeout(2100);
    const hit = await page.evaluate(() => ({opacity:getComputedStyle(document.getElementById('toast')).opacity,targets:[608,736].map(x=>document.elementFromPoint(x,648).id)}));
    assert.equal(hit.opacity, '0');
    assert.deepEqual(hit.targets, ['world','world']);
    await page.click('[data-part="steel"]');
    for (const x of [608,736]) await page.mouse.click(x,648);
    assert.equal((await state()).count, 2);
    log('toast placement', {hit,...await state()});
    const live = await page.locator('#live').boundingBox();
    assert.ok(live.y + live.height < 664);
    log('status above floor', live);

    await mode('tower');
    await page.click('[data-part="wood"]');
    await page.keyboard.press('Shift+r');
    for (const y of [608,480,352]) for (const x of [720,816]) await page.mouse.click(x,y);
    await page.click('[data-part="steel"]');
    for(let i=0;i<3;i++) await page.keyboard.press('Shift+r');
    for(const y of [544,416,288]) await page.mouse.click(768,y);
    assert.equal((await state()).count, 9);
    await page.click('#run');
    await page.waitForFunction(() => tumbleworks.state.time >= 2);
    await page.click('#finish');
    const early = await state();
    assert.ok(early.time < 3 && early.metrics.height >= 8 && early.metrics.stability >= 60);
    assert.equal(early.result.success, false);
    log('tower early finish', early);
    await page.click('#repair');
    await page.click('#run');
    await page.waitForFunction(() => tumbleworks.state.phase === 'result', null, {timeout:20000});
    const tower = await state();
    assert.ok(tower.time >= 12);
    assert.equal(tower.result.success, true);
    log('tower full run', tower);

    await mode('bridge');
    await page.click('[data-part="steel"]');
    for (const x of [480,608,736,864,992]) await page.mouse.click(x,608);
    assert.equal((await state()).count,5);
    await page.click('#run');
    await page.waitForFunction(() => !!tumbleworks.state.load, null, {timeout:6000});
    log('bridge dropped load', await state());
    await page.waitForFunction(() => tumbleworks.state.phase === 'result', null, {timeout:20000});
    const bridge = await state();
    assert.ok(bridge.result.peak > 1.5 && bridge.result.peak < 1.8);
    assert.ok(bridge.load.speed < .35);
    assert.equal(bridge.result.success,true);
    log('bridge held load', bridge);
    await page.click('#repair');
    assert.equal((await state()).count,5);
    assert.equal((await state()).load,null);
    assert.equal((await state()).dropped,false);
    await page.click('#clear');
    await page.click('#run'); // empty blueprint feedback must not block subsequent placement
    await page.click('[data-part="steel"]');
    for (const x of [480,992]) await page.mouse.click(x,608);
    await page.click('#run');
    await page.waitForFunction(() => tumbleworks.state.phase === 'result', null, {timeout:20000});
    assert.equal((await state()).result.success,false);
    log('unsupported bridge fails', await state());

    await mode('bridge');
    await page.click('[data-part="stone"]');
    for (let i=0;i<150;i++) await page.mouse.click(344+(i%3)*56,272+Math.floor(i/3)*5);
    assert.equal((await state()).players,150);
    await page.mouse.click(460,500);
    assert.equal((await state()).players,150);
    // Force one failed drop to exercise the actual main-loop retry, then restore normal spawning.
    await page.evaluate(() => {
      const b=tumbleworks.build, place=b.place;
      window.__dropAttempts=0;
      b.place=function(...args){if(args[0]==='ball'&&args[5]){window.__dropAttempts++;if(window.__dropAttempts===1)return null;}return place.apply(b,args);};
    });
    await page.click('#run');
    await page.waitForFunction(() => !!tumbleworks.state.load, null, {timeout:7000});
    const fullBridge=await state();
    assert.equal(fullBridge.dropped,true);
    assert.ok(fullBridge.load);
    assert.equal(await page.evaluate(()=>window.__dropAttempts),2);
    log('full bridge and drop retry',fullBridge);
    await mode('wreck');
    const reset=await state();
    assert.equal(reset.load,null);assert.equal(reset.dropped,false);assert.equal(reset.time,0);assert.equal(reset.balls,3);
    log('mode reset',reset);
    await page.click('[data-part="stone"]');
    for(let i=0;i<139;i++) await page.mouse.click(344+(i%3)*56,272+Math.floor(i/3)*5);
    assert.equal((await state()).players,150);
    await page.click('#run');
    for(let i=0;i<3;i++) await page.mouse.click(1050,500);
    const wreck=await state();
    assert.equal(wreck.balls,0);assert.equal(wreck.projectiles,3);
    await page.mouse.click(1050,500);
    assert.equal((await state()).projectiles,3);
    log('full wreck launches all three',wreck);
    assert.deepEqual(errors,[]);
    console.log('BUILD-worker smoke checks passed; no browser errors or external requests.');
  } finally { if(browser) await browser.close();server.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
