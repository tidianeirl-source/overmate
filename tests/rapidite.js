// Les messages d'une session existante (la page où l'on arrive, version 97) attendent le compte, mais pas la police ni les tournois.
const {launch,seed,open,mkSeed,ORIGIN}=require('./lib');
const assert=require('node:assert/strict');
(async()=>{
  const scope='https://coopo.test/overmate/', handlers={};
  const self={location:new URL(scope+'sw.js'),registration:{scope},addEventListener:(name,fn)=>{handlers[name]=fn;}};
  const caches={open:async()=>({match:async key=>key==='./'?'locale':null})};
  const source=require('fs').readFileSync(require('path').join(process.env.REPO||require('path').resolve(__dirname,'..'),'sw.js'),'utf8');
  require('vm').runInNewContext(source,{self,caches,URL,fetch:()=>{throw Error('La page installée attend le réseau');}});
  let response;
  handlers.fetch({request:{url:scope+'#/accueil',method:'GET',mode:'navigate',cache:'default'},respondWith:p=>{response=p;}});
  assert.equal(await response,'locale');
  const {browser,page,context,log}=await launch({width:360,height:780,touch:true,mobile:true,motion:true});
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  try {
    const {db,users}=mkSeed(10,2);
    db['requests/a02_a01']={from:'a02',to:'a01',participants:['a02','a01'],status:'accepted',at:Date.now()-9e6};
    await seed(page,db,users); await open(page);
    await page.evaluate(()=>window.__mock.signIn('a01@test.ci'));
    await page.waitForFunction(()=>DB._loaded && !SPLASH.on);
    await page.evaluate(()=>{sessionStorage.clear();applySkin('sombre');});
    await context.route('https://fonts.googleapis.com/**',async r=>{await gate;await r.fallback();});
    await context.route('**/js/demarrage.js*',r=>r.fulfill({contentType:'application/javascript',body:
      'const boards=DB.loadBoards.bind(DB); DB.loadBoards=async()=>{await new Promise(f=>window.suite=f);return boards();};\n'+
      require('fs').readFileSync(require('path').join(process.env.REPO||require('path').resolve(__dirname,'..'),'js','demarrage.js'),'utf8')}));
    await page.goto(ORIGIN+'/?essai=1#/accueil',{waitUntil:'commit'});
    await page.waitForFunction(()=>window.suite && !document.documentElement.classList.contains('splash-on'),null,{timeout:6000});
    assert.ok(await page.evaluate(()=>!DB._loaded && AUTH_SETTLED && DB.uid()==='a01' && !!document.querySelector('#app .home #sn-list a[href="#/messages/a02"]')));
    release(); await page.evaluate(()=>window.suite());
    await page.waitForFunction(()=>DB._loaded && document.querySelector('#splash.gone'));
    assert.deepEqual(log.errors,[]);
    console.log('OK messages disponibles avant la police et les tournois, après validation du profil');
  } finally {release(); await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
