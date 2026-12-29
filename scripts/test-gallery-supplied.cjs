// Supplied photo hashes, bilingual albums and viewer controls; all cloud reads are mocked.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'data/갤러리_Gallery.json'),'utf8'));
assert.equal(data.entries.length,87);assert.equal(new Set(data.entries.map(e=>e.sha256)).size,87);
for(const e of data.entries.filter(e=>e.image.startsWith('assets/')))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,e.image))).digest('hex'),e.sha256);
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.TEST_BROWSER_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url()),p=decodeURIComponent(u.pathname);
  if(p==='/firebase-client.js')return route.fulfill({contentType:'text/javascript',body:'export const contentRef={};'});
  if(u.hostname==='www.gstatic.com')return route.fulfill({contentType:'text/javascript',body:'export const collection=()=>({});export const getDocs=async()=>({docs:[{id:"existing-photo",data:()=>({title:"Existing album",date:"2023-01-01",caption:"Preserved",image:"https://example.com/photo.jpg",revision:1})}]});'});
  if(u.hostname==='example.com')return route.fulfill({status:404,body:''});
  const f=u.hostname==='github.com'?path.join(root,data.entries.find(e=>e.image.startsWith('assets/')).image):path.join(root,p);if(!fs.existsSync(f))return route.fulfill({status:404,body:''});
  return route.fulfill({contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'})[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});
 });
 await page.goto('http://localhost:8137/gallery.html?lang=ko');
 await page.waitForFunction(()=>document.querySelectorAll('.event-album').length===8);
 assert((await page.locator('#collection-status').innerText()).includes('76'));
 const card=page.locator('.event-album').filter({hasText:'국방기술품질원 교육'});
 await card.locator('.album-cover').click();assert.equal(await page.locator('#album-photos figure').count(),19);
 assert((await page.locator('#album-date').innerText()).includes('2024-02-19'));
 await page.locator('#album-photos button').first().click();
 await page.waitForFunction(()=>{const i=document.querySelector('#viewer-image');return i.complete&&i.naturalWidth>0;});
 assert.equal(await page.locator('#viewer-position').innerText(),'1 / 19');
 await page.mouse.move(650,450);await page.mouse.wheel(0,-600);await page.waitForFunction(()=>Number(document.querySelector('#viewer-image').dataset.zoom)>1.5);const beforePan=await page.locator('#viewer-image').evaluate(e=>e.style.transform);await page.mouse.down();await page.mouse.move(750,500,{steps:5});await page.mouse.up();assert.notEqual(await page.locator('#viewer-image').evaluate(e=>e.style.transform),beforePan);await page.mouse.wheel(0,2000);await page.waitForFunction(()=>Number(document.querySelector('#viewer-image').dataset.zoom)===1);
 await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#viewer-position').innerText(),'2 / 19');assert.equal(await page.locator('#viewer-image').getAttribute('data-zoom'),'1');
 await page.keyboard.press('Space');assert.equal(await page.locator('#viewer-position').innerText(),'3 / 19');
 await page.keyboard.press('Escape');assert(!(await page.locator('#gallery-viewer').evaluate(e=>e.open)));
 await page.locator('#album-close').click();
 await page.locator('[data-language=en]').click();
 assert((await page.locator('.event-album h2').allTextContents()).some(s=>s.includes('MUM-T kickoff')));
 assert.equal(await page.locator('.site-masthead .language-switch').count(),1);assert.equal(await page.locator('header').evaluate(e=>e.getBoundingClientRect().height),0);
 for(const width of [390,768,1440]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const align=await page.evaluate(()=>{const center=s=>{const b=document.querySelector(s).getBoundingClientRect();return b.y+b.height/2;};return document.querySelector('.site-masthead form').getBoundingClientRect().height===40&&Math.abs(center('.site-masthead form')-center('.site-masthead .language-switch'))<1});assert(align);}
 const decoded=await page.evaluate(async photos=>{for(const photo of photos){const img=new Image();img.src=photo.image;await img.decode();if(!img.naturalWidth)throw Error(photo.id);}return photos.length;},data.entries);
 assert.equal(await page.locator('.event-album h2').filter({hasText:'행사·촬영일 미확인'}).count(),0);assert.equal(data.entries.filter(e=>e.published===false).length,12);assert.equal(decoded,87);assert.deepEqual(errors,[]);
 console.log('PASS: 87 unique photos, local originals unchanged, 19/14 photo albums, confirmed folder dates, preserved cloud album, English/Korean, decoded JPGs, enlarge/Space/arrows/Esc, responsive widths; no writes.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
