// Development-only capture tool. The game itself has no package dependencies.
const {createServer}=require('node:http');
const {readFileSync}=require('node:fs');
const {resolve,extname}=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=resolve(__dirname,'../game');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=createServer((req,res)=>{try{const pathname=new URL(req.url,'http://localhost').pathname;const path=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!path.startsWith(root+'/'))throw Error('outside root');res.setHeader('Content-Type',types[extname(path)]||'application/octet-stream');res.end(readFileSync(path));}catch{res.writeHead(404);res.end();}});
server.listen(8080,'127.0.0.1',async()=>{let browser;try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
 const errors=[],external=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8080/')&&!r.url().startsWith('data:'))external.push(r.url());});
 for(const shot of require('../shots.json')){await page.goto('http://127.0.0.1:8080/'+shot.query);await page.waitForFunction(()=>window.__shotReady);await page.screenshot({path:resolve(__dirname,'../screenshots',shot.name),type:'jpeg',quality:88});console.log(shot.name,await page.evaluate(()=>({metrics:tumbleworks.state.metrics,explosions:tumbleworks.state.explosions})));}
 if(errors.length||external.length)throw Error(JSON.stringify({errors,external}));
 console.log('Four real renders captured; zero browser errors or external requests.');
 }catch(e){console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();server.close();}
});
