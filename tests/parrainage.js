const {launch,mkSeed,seed,open,nav}=require('./lib');
const assert=require('node:assert/strict');
const fs=require('node:fs');
async function check(width){
  const mobile=width===360, calls=[];
  const {browser,page,log}=await launch({width,height:mobile?780:820,mobile,touch:mobile,
    pay:(url,req)=>{
      if(url.pathname!=='/api/referral') return {json:{}};
      calls.push(JSON.parse(req.postData()));
      return {json:{theme:'ocean'}};
    }});
  try{
    const {db,users}=mkSeed();
    db['purchases/a01']={themes:['samurai']};
    await seed(page,db,users); await open(page,'',400);
    await page.evaluate(()=>window.__mock.signIn('a01@test.ci'));
    await page.waitForFunction(()=>DB._loaded && S.owned);
    await page.waitForSelector('#splash.gone',{state:'attached'});
    await page.evaluate(()=>dlg.close());
    await nav(page,'parametres/parrainage');
    const choices=page.locator('[data-ref-theme]');
    assert.equal(await choices.count(),0);
    await page.evaluate(()=>DB.db.collection('purchases').doc('a01').set({referral:{pending:true}},{merge:true}));
    await choices.first().waitFor({timeout:6000});
    assert.equal(await choices.count(),4);
    assert.equal(await page.locator('[data-ref-theme=samurai]').count(),0);
    for(const skin of ['defaut','sombre']){
      await page.evaluate(id=>applySkin(id,false),skin);
      await page.waitForTimeout(450);
      assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.ref-panel button')].every(b=>b.getBoundingClientRect().right<=innerWidth+1)));
      if(process.env.OUT){
        fs.mkdirSync(process.env.OUT,{recursive:true});
        await page.screenshot({path:process.env.OUT+'/invitation-'+width+'-'+skin+'.png'});
      }
    }
    await page.click('[data-ref-theme=soft]');
    await page.click('#dlg [data-close]');
    assert.equal(calls.length,0);
    await page.click('[data-ref-theme=ocean]');
    await page.evaluate(()=>{const b=document.getElementById('ref-confirm'); b.click();b.click();});
    await page.waitForFunction(()=>refGift().theme==='ocean');
    assert.deepEqual(calls,[{action:'claim',theme:'ocean'}]);
    assert.equal(await choices.count(),0);
    assert.deepEqual(await page.evaluate(()=>PAID_SKINS.filter(canUseSkin)),['samurai','ocean']);
    for(const n of [1,2,3,4]){
      const result=await page.evaluate(n=>{S.owned={themes:[]}; S.rewards={referrals:n}; return [refAvailable(),PAID_SKINS.filter(canUseSkin).length];},n);
      assert.deepEqual(result,[false,n>=3?5:1]);
    }
    assert.deepEqual(log.errors,[]);
    console.log(width,'OK');
  }finally{await browser.close();}
}
Promise.all([360,1280].map(check)).catch(e=>{console.error(e);process.exitCode=1;});
