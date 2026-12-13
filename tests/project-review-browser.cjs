/* Isolated regression browser. All remote requests are stubbed/blocked; no live writes. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('../.local-test/node_modules/playwright');
const root=path.resolve(__dirname,'..');
const fixture=JSON.parse(fs.readFileSync(path.join(root,'data/review-after.local.json'),'utf8'));
const stub=fs.readFileSync(path.join(__dirname,'firebase-stub.mjs'),'utf8');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const pathname=new URL(req.url,'http://local').pathname;const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!file.startsWith(root+path.sep)||pathname.includes('..')){res.writeHead(403);return res.end();}fs.readFile(file,(err,b)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'text/plain'});res.end(err?'Not found':b);});});
const luminance=c=>{const values=c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return values[0]*.2126+values[1]*.7152+values[2]*.0722;};
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,channel:'msedge'});const results=[],errors=[];
 try{
 for(const width of [360,390,430])for(const colorScheme of ['light','dark']){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme,serviceWorkers:'block'});
  await context.addInitScript({content:'localStorage.setItem("wf_user","Darstellungstest"); window.__fixture='+JSON.stringify(fixture)+';'});
  await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith(base))return route.continue();if(u.includes('firebase-app.js'))return route.fulfill({contentType:'application/javascript',body:'export const initializeApp=()=>({});'});if(u.includes('firebase-database.js'))return route.fulfill({contentType:'application/javascript',body:stub});return route.abort();});
  for(const embedded of [false,true]){
   const page=await context.newPage();page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
   await page.goto(base+'/'+(embedded?'index.html?view=assets':'ausstattung.html')+'#test_event_123456789012345');
   if(embedded)await page.locator('#equipmentFrame').waitFor({state:'visible'});
   const surface=embedded?page.frameLocator('#equipmentFrame'):page;
   await surface.locator('#stats .stat strong').first().waitFor();
   const metrics=await surface.locator('body').evaluate(body=>{
    const bg=el=>{for(let node=el;node;node=node.parentElement){const c=getComputedStyle(node).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')return c;}return 'rgb(242, 235, 220)';};
    const text=Array.from(body.querySelectorAll('#stats strong,#stats span,.toolbar input,.toolbar select,.asset .label,.asset .title,.asset .badge,.asset .btn,.asset .note,.asset .next,.footnote')).filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden').map(el=>({selector:el.tagName+'.'+el.className,text:el.textContent.slice(0,80),fg:getComputedStyle(el).color,bg:bg(el),opacity:getComputedStyle(el).opacity}));
    return {width:innerWidth,scroll:document.documentElement.scrollWidth,text};
   });
   assert.ok(metrics.scroll<=metrics.width+1,`overflow ${width}/${colorScheme}/${embedded}: ${metrics.scroll}`);
   const checks=metrics.text.map(r=>({...r,ratio:ratio(r.fg,r.bg)}));const failures=checks.filter(r=>r.ratio<4.5||Number(r.opacity)!==1);
   assert.deepEqual(failures,[],`contrast ${width}/${colorScheme}/${embedded}`);
   const pageWidth=await page.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(pageWidth.scroll<=pageWidth.inner+1,'host overflow');
   await surface.locator('#search').fill('Schabracken');assert.ok(await surface.locator('.asset').count()>0);await surface.locator('#reset').click();
   await surface.locator('[data-quick-filter="unpriced"]').click();assert.equal(await surface.locator('.asset').count(),22);await surface.locator('[data-quick-filter="unpriced"]').click();
   const filename=`review-${embedded?'integrated':'standalone'}-${width}-${colorScheme}.png`;
   await page.screenshot({path:path.join(__dirname,filename),fullPage:false});
   if(embedded){await page.evaluate(()=>APP.switchView('budget'));await page.locator('#winterAudit').waitFor({state:'visible'});assert.match(await page.locator('#winterAudit').innerText(),/4\.333,84/);await page.evaluate(()=>APP.switchView('tasks'));assert.match(await page.locator('[data-key="winter_runensteine"]').getAttribute('data-phase-id'),/phase2/);assert.match(await page.locator('[data-key="winter_fotopranger"]').getAttribute('data-phase-id'),/phase3/);}
   results.push({width,colorScheme,embedded,minContrast:Math.min(...checks.map(c=>c.ratio)),horizontalOverflow:false,filters:true});
   assert.equal(await page.evaluate(()=>window.top.__writes?.length||0),0,'read-only load must not rewrite completed migrations');
   if(embedded&&width===360&&colorScheme==='light'){
    assert.equal(await page.locator('.task-phase-nav .pni').count(),8);
    assert.equal(await page.locator('#phase1 [data-key="grounds_transport"]').count(),1);
    assert.match(await page.locator('#phase1 .linked-tasks').textContent(),/Vorarbeit/);
    assert.equal(await page.locator('#foodView [data-food-decision]').count(),10);
    const view=name=>page.evaluate(v=>APP.switchView(v),name);
    const linked=(section,key)=>page.locator(section+' .linked-row').filter({has:page.locator('[data-record="'+key+'"]')});
    await view('assets');
    await page.locator('#equipmentView .linked-tasks summary').click();
    await linked('#equipmentView','coord_grill').locator('input').click();
    assert.equal(await page.locator('.task.done[data-key="coord_grill"]').count(),1);
    await view('food');
    await page.locator('#foodView .linked-tasks summary').click();
    assert.equal(await linked('#foodView','coord_grill').locator('input').isChecked(),true);
    await linked('#foodView','coord_grill').locator('input').click();
    assert.equal(await page.locator('.task.done[data-key="coord_grill"]').count(),0);
    assert.equal(await linked('#equipmentView','coord_grill').locator('input').isChecked(),false);
    assert.equal(await page.locator('.task.done[data-key="grounds_ppe"]').count(),1);
    assert.equal(await page.locator('.task[data-key="winter_offen_13"]').count(),0);
    assert.equal(await page.locator('#shoppingList').getByText(/Kein Einkaufsauftrag/).count(),7);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await view('tasks');
    assert.equal(await page.locator('[data-check-id^="ready_"]').count(),17);
    assert.ok(await page.isVisible('#festivalProgress'));
    await page.evaluate(()=>APP.toggleTask('hyp_buy'));
    assert.equal(await page.evaluate(()=>_shopping.drinks_hypocras.bought),true);
    await page.evaluate(()=>APP.toggleShoppingBought('drinks_hypocras',false));
    assert.equal(await page.evaluate(()=>_taskData.hyp_buy.done),false);
    await view('work');
    await page.waitForSelector('#workSelect');
    assert.equal(await page.inputValue('#workSelect'),'winter_wimpel');
    await page.fill('#flagExtra','30');
    assert.match(await page.innerText('#quote1'),/52,20/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.fill('#workForm [name=plan]','21');
    await page.click('.work-save');
    await page.waitForFunction(()=>document.querySelector('#workMessage').textContent==='Gespeichert.',null,{timeout:4000});
    assert.equal(await page.evaluate(()=>window._taskData.winter_wimpel.work.plan),21);
   }
   await page.close();
  }
  await context.close();
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(root,'data/mobile-review.local.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
