import {chromium,firefox,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const engine=process.env.BROWSER||'chromium';
const target=process.env.TARGET_URL;
const root=resolve('.');
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.circ':'application/xml','.vhd':'text/plain'};
let server;
if(!target){
 server=createServer(async(req,res)=>{try{const pathname=new URL(req.url,'http://localhost').pathname;const filename=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!filename.startsWith(root+sep))throw Error('Invalid path');const data=await readFile(filename);res.writeHead(200,{'content-type':mime[extname(filename)]||'text/plain'});res.end(data);}catch{if(!res.headersSent)res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
}
const base=target||('http://127.0.0.1:'+server.address().port+'/');
const label=(target?'live':'local')+'-'+engine;
let browser;
const passed=[];
const mark=n=>{passed.push(n);console.log('PASS '+label+' / '+n);};
try{
 browser=await ({chromium,firefox,webkit}[engine]).launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 const page=await context.newPage();const errors=[],networkErrors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)networkErrors.push(r.status()+' '+r.url());});
 page.setDefaultTimeout(12000);
 const resp=await page.goto(base,{waitUntil:'domcontentloaded'});assert.ok(resp?.ok(),'Page HTTP status');
 await page.getByRole('heading',{name:'From binary to brilliance.'}).waitFor();mark('HTTP response and JavaScript startup');
 const names={overview:'From binary to brilliance.',hardware:'Hardware workbench',fsm:'FSM & control unit',timing:'Timing analyzer',memory:'Memory inspector',signal:'Signal laboratory',logic:'Digital logic laboratory',verify:'Verification suite',hdl:'VHDL studio',guide:'Project guide'};
 const go=async(route)=>{await page.locator('#nav a[href="#'+route+'"]').click();await page.getByRole('heading',{name:names[route],exact:true}).waitFor();assert.equal(await page.locator('#nav a[aria-current="page"]').getAttribute('href'),'#'+route);};
 const act=async(n)=>page.locator('[data-act="'+n+'"]').first().click();
 const text=async()=>page.locator('main').innerText();
 const section=title=>page.locator('section.card').filter({has:page.getByRole('heading',{name:title,exact:true})});
 const csv=async(action,name,match)=>{const p=page.waitForEvent('download');await act(action);const d=await p;assert.equal(d.suggestedFilename(),name);const value=await readFile(await d.path(),'utf8');assert.match(value,match);};
 await mkdir('screenshots',{recursive:true});
 await page.screenshot({path:'screenshots/'+label+'-overview.png',fullPage:true});
 for(const route of Object.keys(names)){await go(route);assert.equal(await page.locator('main h1').count(),1);mark('route '+route);}
 await go('hardware');await act('reset');
 await page.locator('[data-chip="FIFO"]').click();assert.match(await page.locator('.callout').innerText(),/Eight 8-bit storage stages/);
 await page.locator('[data-chip="ROM"]').focus();await page.keyboard.press('Enter');assert.match(await page.locator('.callout').innerText(),/256 × 8-bit/);mark('PCB mouse and keyboard inspection');
 for(let i=0;i<4;i++)await act('tick');
 assert.match(await page.locator('.pill').innerText(),/S4/);assert.match(await text(),/8/);mark('Manual clock stepping');
 await page.locator('#speed').selectOption('900');await act('run');await page.locator('.pill').filter({hasText:'S5'}).waitFor();await act('run');
 const paused=await page.locator('.pill').innerText();await page.waitForTimeout(1100);assert.equal(await page.locator('.pill').innerText(),paused);mark('Automatic clock and pause');
 await act('finish');assert.match(await page.locator('.pill').innerText(),/S7 · Done/);assert.equal(await page.locator('[data-act="tick"]').isDisabled(),true);mark('Run to completion and done lock');
 await page.screenshot({path:'screenshots/'+label+'-hardware.png',fullPage:true});
 await go('fsm');assert.equal(await page.locator('.kmap').count(),3);assert.equal(await page.getByRole('img',{name:'Live FSM state transition graph'}).count(),1);mark('FSM graph, tables and three K-maps');
 await go('timing');assert.equal(await page.getByRole('img',{name:'Control signal timing diagram'}).count(),1);assert.equal(await page.locator('tbody tr').count(),26);await csv('tracecsv','lumilogic-trace.csv',/cycle,state,next,i,sum,avg/);mark('26-edge timing and CSV download');
 await go('memory');await page.locator('#romdata').fill('256');await act('load');assert.match(await page.locator('#input-error').innerText(),/0–255/);mark('Invalid ROM validation');
 await page.locator('#romdata').fill('8,16,24,32,40,48,56,64,72');await act('load');await act('finish');assert.deepEqual((await page.locator('tbody tr').last().locator('td').allTextContents()).slice(-1),['44']);await csv('ramcsv','lumilogic-memory.csv',/8,72,44/);mark('ROM editing, FIFO replacement and RAM CSV');
 await act('original');assert.equal(await page.locator('#romdata').inputValue(),'8, 8, 8, 8');mark('Original ROM restoration');
 await go('signal');for(const kind of ['sine','square','temperature','impulse']){await page.locator('#kind').selectOption(kind);await page.locator('#noise').fill('30');await act('generate');assert.match(await text(),/Output RMSE/);assert.equal(await page.locator('#kind').inputValue(),kind);mark('Signal '+kind);}
 await go('logic');
 for(const gate of ['AND','OR','NOT','XOR','NAND','NOR','XNOR']){await page.locator('#gate').selectOption(gate);await act('a');const a=Number((await page.locator('[data-act="a"]').innerText()).slice(-1));const b=Number((await page.locator('[data-act="b"]').innerText()).slice(-1));const expected={AND:a&b,OR:a|b,NOT:1-a,XOR:a^b,NAND:1-(a&b),NOR:1-(a|b),XNOR:1-(a^b)}[gate];assert.equal(await section('Combinational gates').locator('.outputbit').innerText(),String(expected));mark('Gate '+gate);}
 for(const ff of ['D','T','JK','SR']){await page.locator('#ff').selectOption(ff);await act('ffreset');const x=page.locator('[data-act="x"]'),y=page.locator('[data-act="y"]');if((await x.innerText()).endsWith('0'))await act('x');if(!(await y.isDisabled())&&(await y.innerText()).endsWith('1'))await act('y');await act('ffclock');assert.equal(await section('Sequential flip-flops').locator('.outputbit').innerText(),'Q = 1');mark('Flip-flop '+ff);}
 await page.locator('#aa').fill('255');await page.locator('#ab').fill('1');await act('arithmetic');assert.match(await text(),/Carry out: 1/);mark('Binary arithmetic overflow');
 await act('muxsel3');assert.equal(await section('4-to-1 multiplexer').locator('.outputbit').innerText(),'Y = 1');await act('muxinput3');assert.equal(await section('4-to-1 multiplexer').locator('.outputbit').innerText(),'Y = 0');mark('Multiplexer selection');
 await act('demux');assert.deepEqual(await section('1-to-4 demultiplexer').locator('.fifo b').allTextContents(),['0','0','0','0']);mark('Demultiplexer routing');
 await act('encoder7');assert.equal(await section('8-to-3 priority encoder').locator('.outputbit').innerText(),'111');mark('Priority encoder');
 await act('down');assert.equal(await section('4-bit synchronous up/down counter').locator('.outputbit').innerText(),'1111');await act('up');assert.equal(await section('4-bit synchronous up/down counter').locator('.outputbit').innerText(),'0000');mark('Counter wraparound');
 await go('verify');await act('retest');assert.equal(await page.locator('td .pass').count(),13);assert.equal(await page.locator('td .fail').count(),0);mark('13 browser-executed regression tests');
 await go('hdl');await csv('vhdl','moving_average.vhd',/entity moving_average is/);
 for(const [href,pattern] of [['vhdl/tb_moving_average.vhd',/entity tb_moving_average/],['circuits/Digital_proj.circ',/<project source="4.1.0"/]]){const r=await context.request.get(new URL(href,base).href);assert.ok(r.ok());assert.match(await r.text(),pattern);}mark('RTL, testbench and original circuit assets');
 await go('guide');await page.locator('[data-answer="0"]').click();assert.match(await text(),/Score 1 \/ 5/);await act('nextquiz');assert.match(await text(),/Viva practice · 2\/5/);mark('Viva quiz score and progression');
 await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.reload();await page.getByRole('heading',{name:'Project guide',exact:true}).waitFor();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');mark('Theme persisted across reload');
 await page.locator('#present').click();assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('presentation')),true);await page.keyboard.press('Escape');assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('presentation')),false);mark('Presentation mode and Escape');
 await page.setViewportSize({width:390,height:844});await page.locator('#menu').click();await go('overview');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:'screenshots/'+label+'-mobile.png',fullPage:true});mark('390px mobile navigation and no page overflow');
 assert.deepEqual(errors,[]);assert.deepEqual(networkErrors,[]);mark('No uncaught JavaScript errors or first-party HTTP errors');
 console.log('TOTAL '+label+': '+passed.length+' checks passed');
}finally{if(browser)await browser.close();if(server)server.close();}
