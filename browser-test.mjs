import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {mkdir} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('.');
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.circ':'application/xml','.vhd':'text/plain'};
const server=createServer(async(req,res)=>{try{const pathname=new URL(req.url,'http://localhost').pathname;const filename=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!filename.startsWith(root+sep))throw Error('Invalid path');res.writeHead(200,{'content-type':mime[extname(filename)]||'text/plain'});res.end(await readFile(filename));}catch{if(!res.headersSent)res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try {
 browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);await page.getByRole('heading',{name:'From binary to brilliance.'}).waitFor();await mkdir('screenshots',{recursive:true});
 await page.screenshot({path:'screenshots/overview.png',fullPage:true});
 for(const route of ['hardware','fsm','timing','memory','signal','logic','verify','hdl','guide']){await page.locator('#nav a[href="#'+route+'"]').click();await page.locator('main h1').waitFor();assert.equal(await page.locator('main h1').count(),1);}
 await page.locator('#nav a[href="#hardware"]').click();await page.getByRole('button',{name:'Next clock'}).click();await page.getByRole('button',{name:'Run to end'}).click();assert.match(await page.locator('main').innerText(),/S7 · Done/);
 await page.screenshot({path:'screenshots/hardware.png',fullPage:true});
 await page.locator('#nav a[href="#memory"]').click();await page.locator('#romdata').fill('8,16,24,32,40,48,56,64,72');await page.getByRole('button',{name:'Load ROM & reset'}).click();await page.getByRole('button',{name:'Run to end'}).click();assert.match(await page.locator('tbody tr').last().innerText(),/44/);
 await page.locator('#nav a[href="#signal"]').click();await page.getByRole('button',{name:'Generate & run hardware'}).click();assert.match(await page.locator('main').innerText(),/Output RMSE/);
 await page.locator('#nav a[href="#verify"]').click();await page.getByRole('heading',{name:'Verification suite',exact:true}).waitFor();await page.locator('td .pass').last().waitFor();assert.equal(await page.locator('td .pass').count(),13);
 await page.getByRole('button',{name:'Theme'}).click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Toggle navigation'}).click();await page.locator('#nav a[href="#overview"]').click();await page.getByRole('heading',{name:'From binary to brilliance.'}).waitFor();await page.screenshot({path:'screenshots/mobile.png',fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);console.log('Browser smoke checks passed: navigation, simulation, ROM, generated signals, verification, themes and mobile layout.');
}finally{if(browser)await browser.close();server.close();}
