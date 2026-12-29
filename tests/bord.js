// La barre des gestes appartient au système. Chromium simule ici l'espace réservé.
const { launch, seed, open, nav, mkSeed } = require('./lib');
const assert = require('node:assert/strict'), fs = require('node:fs');
async function check(width) {
  const mobile = width < 1000, height = mobile ? 780 : 800;
  const { browser, page, log } = await launch({ width, height, mobile, touch:mobile });
  try {
    const { db, users } = mkSeed();
    db['profiles/a01'].plate = 'aurore';
    db['purchases/a01'] = {plates:['aurore']};
    await seed(page, db, users);
    await open(page, '', 300);
    await page.evaluate(()=>window.__mock.signIn('a01@test.ci'));
    await page.waitForFunction(()=>document.body.classList.contains('has-profile') && !document.documentElement.classList.contains('splash-on'));
    await page.evaluate(()=>dlg.close());
    await nav(page,'messages');
    const session = await page.context().newCDPSession(page);
    for (const inset of mobile ? [0,24] : [0]) {
      if(mobile) await session.send('Emulation.setSafeAreaInsetsOverride',{insets:{bottom:inset}});
      for(const skin of ['defaut','sombre']) {
        await page.evaluate(s=>applySkin(s,false),skin);
        await page.waitForTimeout(400);
        const state=await page.evaluate(()=>({
          edge:document.querySelector('.frame').getBoundingClientRect().bottom,
          profile:document.querySelector('#cq-moi').getBoundingClientRect().bottom,
          bg:getComputedStyle(document.documentElement).backgroundColor,
          theme:document.querySelector('meta[name=theme-color]').content,
          inset:getComputedStyle(document.documentElement).getPropertyValue('--n-bas').trim()
        }));
        assert.equal(state.edge,height-(mobile?0:8));
        if(mobile) {
          assert.equal(parseFloat(state.inset),inset);
          assert.equal(state.profile,height-10-inset);
        }
        if(skin==='defaut') assert.equal(state.theme.replaceAll(' ',''),'rgb(234,234,239)');   // v90 : la barre du téléphone a le gris de la colonne, plus foncé qu'avant
        if(skin==='sombre') {
          assert.equal(state.bg,'rgb(0, 0, 0)');
          assert.equal(state.theme.replaceAll(' ',''),'rgb(0,0,0)');
        }
        if(process.env.OUT) {
          fs.mkdirSync(process.env.OUT,{recursive:true});
          await page.screenshot({path:process.env.OUT+'/'+width+'-'+skin+'-'+inset+'.png'});
        }
      }
    }
    const manifest = await page.evaluate(async()=> (await fetch(document.querySelector('link[rel=manifest]').href)).json());
    assert.equal(manifest.display,'standalone');
    assert.equal(manifest.theme_color,'#000000');
    assert.equal(manifest.background_color,manifest.theme_color);
    assert.deepEqual(log.errors,[]);
    console.log(width,'OK');
  } finally { await browser.close(); }
}
Promise.all([360,1280].map(check)).catch(e=>{console.error(e);process.exitCode=1;});
