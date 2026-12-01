// Mock cloud reads only: verify the moved deck, text principles and complete compact citations.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.TEST_BROWSER_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(),errors=[];let oldSpacing=false;
  page.on('pageerror',e=>errors.push(e.message));
  const home=fs.readFileSync(path.join(root,'data/홈소개_Home.html'),'utf8');
  const groups=JSON.parse(fs.readFileSync(path.join(root,'data/논문_Publications.json'),'utf8'));
  await page.addInitScript(({home,groups})=>{window.fixture={version:1,home:home+'<h3 data-i18n="seminar">Meetings</h3><p data-i18n="seminarBody">Old meetings</p><div class="openlab-highlights"><h2>OLD DUPLICATE AREAS</h2></div>',members:'',groups,revision:1};},{home,groups});
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url()),pathname=decodeURIComponent(url.pathname);
   if(pathname==='/firebase-client.js')return route.fulfill({contentType:'text/javascript',body:'export const contentRef={};export const getDoc=async()=>({exists:()=>true,data:()=>window.fixture});'});
   if(url.hostname==='www.gstatic.com')return route.fulfill({contentType:'text/javascript',body:'export const collection=()=>({});export const getDocs=async()=>({docs:[]});'});
   const file=path.join(root,pathname);if(!fs.existsSync(file))return route.fulfill({status:404,body:''});
   const body=oldSpacing&&pathname==='/compact-spacing.css'?execFileSync('git',['show','82bd251:compact-spacing.css'],{cwd:root}):fs.readFileSync(file);
   return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'})[path.extname(file)]||'application/octet-stream',body});
  });
  for(const width of [390,768,1440])for(const lang of ['ko','en']){
   await page.setViewportSize({width,height:1000});
   await page.goto('http://localhost:8137/index.html?lang='+lang);
   await page.waitForFunction(()=>document.querySelector('.principle-grid'));
   assert.equal(await page.locator('.research-area-card,.openlab-highlights').count(),0);
   assert(!(await page.locator('main').innerText()).includes('OLD DUPLICATE AREAS'));
   assert.equal(await page.locator('#cloud-home [data-i18n=seminar],#cloud-home [data-i18n=seminarBody]').count(),0);
   assert.equal(await page.locator('#openlab-material').count(),1);
   assert.equal(await page.locator('#openlab-material a').count(),2);
   const rows=await page.locator('.principle-grid>div').evaluateAll(nodes=>nodes.map(e=>({y:e.getBoundingClientRect().top,border:getComputedStyle(e).borderTopWidth,bg:getComputedStyle(e).backgroundColor})));
   assert.equal(rows.length,3);assert(rows.every((r,i)=>r.border==='0px'&&r.bg==='rgba(0, 0, 0, 0)'&&(!i||r.y>rows[i-1].y)));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(process.env.LAYOUT_SCREENSHOTS&&lang==='ko'){
    fs.mkdirSync(process.env.LAYOUT_SCREENSHOTS,{recursive:true});
    await page.screenshot({path:path.join(process.env.LAYOUT_SCREENSHOTS,'home-'+width+'.png'),fullPage:true});
   }
   await page.goto('http://localhost:8137/research.html?lang='+lang);
   assert.equal(await page.locator('.research-area-card').count(),3);
   assert.equal(await page.locator('#openlab-material').count(),0);
  }
  for(const file of ['index.html','research.html','members.html','publications.html','news.html','gallery.html','search.html','site-search.html']){
   await page.goto('http://localhost:8137/'+file);
   await page.locator('.language-switch').waitFor();
   assert.equal(await page.locator('.manage-link,a[href="admin/"]').count(),0);
   assert.equal(await page.locator('header .brand-logo').count(),file==='index.html'?1:0);
   assert.equal(await page.locator('#header-search').count(),1);
  }
  await page.goto('http://localhost:8137/admin/index.html');
  assert.equal(await page.locator('script,input,button').count(),0);
  assert((await page.locator('main').innerText()).includes('종료'));
  await page.setViewportSize({width:1440,height:1000});
  async function papers(){
   await page.goto('http://localhost:8137/publications.html?lang=en');
   await page.waitForFunction(()=>document.querySelectorAll('.publications .paper-tags').length===139);
   assert.equal(await page.locator('.publications li').count(),139);
   return page.locator('.publications').first().evaluate(e=>({height:e.getBoundingClientRect().height,font:getComputedStyle(e).fontSize,text:e.textContent,links:[...e.querySelectorAll('a')].map(a=>a.href)}));
  }
  const compact=await papers();oldSpacing=true;const previous=await papers();
  assert(compact.height<previous.height*.85);assert.equal(compact.font,previous.font);
  assert.equal(compact.text,previous.text);assert.deepEqual(compact.links,previous.links);
  assert.deepEqual(errors,[]);
  console.log('PASS: cloud Home retains one deck and no research duplicates; 3 plain vertical principles; bilingual 390/768/1440 layouts; all 139 citations and links preserved; list height '+Math.round(previous.height)+' → '+Math.round(compact.height)+'px.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
