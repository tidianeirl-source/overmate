// Fabrique la page de téléchargement : page.html + le clin d'œil + le fichier à télécharger (pc/version.json) → pc/index.html. node faire.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../..'), lis = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const JEUX = [['fortnite', 'Fortnite'], ['valorant', 'Valorant'], ['minecraft', 'Minecraft'], ['rocket', 'Rocket League'], ['lol', 'League of Legends'], ['gta', 'GTA V'], ['roblox', 'Roblox']];
const BAS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10.500M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/></svg>';
function page() {
  const v = JSON.parse(fs.readFileSync(path.join(R, 'pc/version.json'), 'utf8')), mo = (v.taille / 1048576).toFixed(1).replace('.', ',') + ' Mo';
  const boutons = `<div class="b"><a class="bt n b-pc" href="${v.fichier}" data-tele>${BAS}Télécharger pour Windows</a><a class="bt n b-tel" href="../#/app">Installer sur mon téléphone</a><a class="bt n b-aut" href="../">Ouvrir dans le navigateur</a><a class="bt o b-nav" href="../">Ouvrir dans le navigateur</a></div>`;
  const jeux = JEUX.map(([k, n], i) => `<figure><img src="im/${k}.svg" width="262" height="328"${i > 1 ? ' loading="lazy"' : ''} alt=""><figcaption>${n}</figcaption></figure>`).join('');
  const dv = fs.readFileSync(path.join(R, 'pc/appli.js'), 'utf8').match(/const PC_DV=(\d+)/)[1];   // sw.js garde les décors des jeux : la page demande le même que l'appli
  return lis('page.html').replace(/(src="jeux\/[a-z0-9]+\.svg)"/g, `$1?v=${dv}"`).replace('<html lang="fr">', '<html lang="fr">\n<!-- Cette page est fabriquée par atelier/appli-pc/page/faire.js : change page.html là-bas, pas ce fichier. -->')
    .replace(/<!--BOUTONS-->/g, () => boutons).replace(/<!--JEUX-->/, () => jeux).replace(/<!--CLIN-->/, () => lis('clin.html').trim().replace(' infinite ', ' ').replace(/ infinite both/g, ' both').replace(/\n/g, '')).replace(/<!--POIDS-->/g, mo).replace(/<!--FICHIER-->/g, v.fichier);
}
module.exports = page;
if (require.main === module) { fs.writeFileSync(path.join(R, 'pc/index.html'), page()); console.log('pc/index.html', Math.round(fs.statSync(path.join(R, 'pc/index.html')).size / 1024) + ' Ko'); }
