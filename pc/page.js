/* Coopô pour PC : la page de téléchargement. Sans ce fichier, tout marche encore : les boutons sont de vrais liens. */
(() => {
  const D = document.documentElement, ua = navigator.userAgent, calme = matchMedia('(prefers-reduced-motion:reduce)').matches, eco = (navigator.connection || {}).saveData === true;
  // Windows : le bouton télécharge. Téléphone et tablette : il explique comment l'installer. Ailleurs (Mac, Linux) : Coopô s'ouvre dans le navigateur.
  D.dataset.os = /Windows NT/.test(ua) ? 'windows' : /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'mobile' : 'autre';

  // Un appui sur « Télécharger » : le navigateur prend le fichier, et la fenêtre dit quoi en faire
  const F = document.getElementById('installer');
  const ouvre = tele => { F.classList.toggle('tele', tele); if (!F.open) { if (F.showModal) F.showModal(); else F.setAttribute('open', ''); } };
  document.addEventListener('click', e => { const a = e.target.closest('a,button');
    if (e.target === F || (a && a.hasAttribute('data-ferme'))) { F.close ? F.close() : F.removeAttribute('open'); return; }
    if (!a) return; if (a.hasAttribute('data-tele')) setTimeout(() => ouvre(true), 80); else if (a.getAttribute('href') === '#installer') { e.preventDefault(); ouvre(false); } });
  if (location.hash === '#installer') { history.replaceState(null, '', location.pathname); ouvre(false); }

  if (calme || !('IntersectionObserver' in window)) return;
  // Les plaques bougent, et le logo fait son clin d'œil : seulement quand on les voit
  const vu = (el, f, seuil) => el && new IntersectionObserver(L => f(L[L.length - 1].isIntersecting), { threshold: seuil }).observe(el);
  const P = document.querySelector('.pl'); if (!eco) vu(P, v => v && P.classList.add('vu'), .2);
  const C = document.querySelector('.clin'); let t = 0; const joue = () => { C.classList.add('va'); t = setTimeout(() => { C.classList.remove('va'); t = setTimeout(joue, 4600); }, 1870); };
  vu(C, v => { clearTimeout(t); C.classList.remove('va'); if (v) t = setTimeout(joue, 350); }, .45);
})();
