// Les appels entre deux mates. v83 — il n'y a plus d'appel vidéo : un seul bouton, la voix. Un mate qui a encore l'ancienne version ouverte peut appeler en vidéo : on lui répond en vocal, sans caméra.
const { launch, seed, open, nav, overflow, mkSeed } = require('./lib');
(async () => {
  const W = +(process.env.W || 360);
  const { browser, page, log } = await launch({ width: W, height: 740, mobile: W < 800, touch: W < 800 });
  await page.addInitScript(() => { window.__demandes = [];
    // faux micro et fausse caméra (la caméra ne sert plus qu'au mate simulé, resté sur l'ancienne version)
    navigator.mediaDevices.getUserMedia = async c => { window.__demandes.push(JSON.stringify(c)); const ac = new AudioContext(), o = ac.createOscillator(), d = ac.createMediaStreamDestination(); o.connect(d); o.start(); const s = d.stream;
      if (c && c.video) { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const x = cv.getContext('2d'); setInterval(() => { x.fillStyle = `hsl(${Date.now() / 20 % 360},70%,50%)`; x.fillRect(0, 0, 160, 120); }, 100); cv.captureStream(10).getVideoTracks().forEach(t => s.addTrack(t)); }
      window.__gum = (window.__gum || 0) + 1; return s; };
    // le « mate » simulé : un deuxième téléphone joué dans la même page
    window.__peer = {
      async answer(pair) { const d = window.__mock.db['calls/' + pair]; const pc = this.pc = new RTCPeerConnection(); const s = await navigator.mediaDevices.getUserMedia({ audio: true, video: d.kind === 'video' }); s.getTracks().forEach(t => pc.addTrack(t, s));
        await pc.setRemoteDescription(d.offer); await pc.setLocalDescription(await pc.createAnswer()); await new Promise(r => setTimeout(r, 800));
        window.__mock.set('calls/' + pair, { ...d, status: 'active', answer: { type: 'answer', sdp: pc.localDescription.sdp } }); },
      async call(pair, from, to, kind) { const pc = this.pc = new RTCPeerConnection(); const s = await navigator.mediaDevices.getUserMedia({ audio: true, video: kind === 'video' }); s.getTracks().forEach(t => pc.addTrack(t, s));
        await pc.setLocalDescription(await pc.createOffer()); await new Promise(r => setTimeout(r, 800)); this.at = Date.now();
        window.__mock.set('calls/' + pair, { parts: [from, to].sort(), from, to, kind, status: 'ringing', offer: { type: 'offer', sdp: pc.localDescription.sdp }, at: this.at }); },
      async onAnswer(pair) { await this.pc.setRemoteDescription(window.__mock.db['calls/' + pair].answer); },
      hang(pair, who) { const d = window.__mock.db['calls/' + pair]; window.__mock.set('calls/' + pair, { ...d, status: 'ended', why: 'hangup', endedBy: who }); try { this.pc.close(); } catch (e) { } } };
  });
  const sd = mkSeed(), db = sd.db, now = Date.now();
  db['requests/a02_a01'] = { from: 'a02', to: 'a01', participants: ['a02', 'a01'], status: 'accepted', at: now - 9e6 };
  // deux anciens appels vidéo, déjà dans la base : ils y restent, et s'affichent « Appel »
  db['chats/a01_a02/messages/v1'] = { from: 'a01', text: '📹 Appel vidéo', call: { k: 'video', s: 'ok', d: 75 }, at: now - 8e6 }; db['chats/a01_a02/messages/v2'] = { from: 'a02', text: '📹 Appel vidéo manqué', call: { k: 'video', s: 'missed', d: 0 }, at: now - 7e6 };
  db['notifications/a01/items/v2'] = { type: 'message', from: 'a02', text: 'A : 📹 Appel vidéo manqué', at: now - 7e6 + 5, read: true };
  await seed(page, db, sd.users);
  const ev = (f, a) => page.evaluate(f, a); const out = []; const P = 'a01_a02';
  await open(page, '', 600); await ev(() => window.__mock.signIn('a01@test.ci')); await page.waitForTimeout(2800);
  const bon = (c, m, x) => out.push((c ? '✓ ' : '✗ ') + m + (c ? '' : ' → ' + JSON.stringify(x)));
  await nav(page, 'messages', 700); { const t = await ev(() => document.querySelector('#sn-list small, .dm-side small').textContent); bon(/📞 Appel manqué/.test(t) && !/vidéo/.test(t), 'liste des messages : un ancien appel vidéo se lit « Appel manqué »', t); }
  await nav(page, 'notifications', 600); { const t = await ev(() => app.textContent); bon(/Appel manqué/.test(t) && !/vidéo/i.test(t), 'notifications : pareil', t.slice(0, 200)); }
  await nav(page, 'messages/a02', 700); { const t = await ev(() => [...document.querySelectorAll('.call-line')].map(e => e.textContent).join(' | ')); bon(t === 'Appel1 min 15 s | AppelManqué', 'conversation : les anciennes lignes sont toujours là, sans le mot « vidéo »', t); }
  out.push(['boutons', await ev(() => document.querySelectorAll('[data-call]').length), await overflow(page)]);
  await page.screenshot({ path: `shots_app/0-entete-${W}.png` });
  // 1) j'appelle en vocal, le mate répond, puis il raccroche
  await page.click('[data-call="audio"]'); await page.waitForTimeout(3800);
  out.push(['sortant', await ev(p => { const d = window.__mock.db['calls/' + p]; return d && { status: d.status, kind: d.kind, from: d.from, sdp: d.offer.sdp.length, etat: document.getElementById('co-state').textContent }; }, P), await overflow(page)]);
  await page.screenshot({ path: `shots_app/1-sonne-${W}.png` });
  await ev(p => window.__peer.answer(p), P); await page.waitForTimeout(3500);
  out.push(['décroché', await ev(() => ({ status: CALL && CALL.status, pc: CALL && CALL.pc.connectionState, etat: document.getElementById('co-state').textContent, son: !!(document.getElementById('call-audio') || {}).srcObject }))]);
  await page.screenshot({ path: `shots_app/2-en-appel-${W}.png` });
  await page.click('[data-co="mute"]'); out.push(['micro coupé', await ev(() => CALL.stream.getAudioTracks()[0].enabled)]);
  await ev(p => window.__peer.hang(p, 'a02'), P); await page.waitForTimeout(600);
  out.push(['raccroché par le mate', await ev(() => ({ call: !!CALL, ov: !!document.getElementById('call-ov'), toast: document.getElementById('toast').textContent }))]);
  // 2) le mate m'appelle en vidéo depuis l'ancienne version, je réponds, puis je raccroche
  await ev(p => window.__peer.call(p, 'a02', 'a01', 'video'), P); await page.waitForTimeout(1500);
  out.push(['entrant', await ev(() => ({ role: CALL && CALL.role, etat: (document.getElementById('co-state') || {}).textContent, btns: [...document.querySelectorAll('[data-co]')].map(b => b.textContent) })), await overflow(page)]);
  await page.screenshot({ path: `shots_app/3-entrant-${W}.png` });
  await ev(() => { window.__demandes.length = 0; }); await page.click('[data-co="yes"]'); await page.waitForTimeout(3600); await ev(p => window.__peer.onAnswer(p), P); await page.waitForTimeout(3000);
  { const r = await ev(async () => { const sdp = window.__mock.db['calls/a01_a02'].answer.sdp, v = sdp.split(/(?=^m=)/m).find(x => /^m=video/.test(x)) || ''; let img = 0; (await window.__peer.pc.getStats()).forEach(s => { if (s.type === 'outbound-rtp' && s.kind === 'video') img += s.bytesSent || 0; });
      return { status: CALL && CALL.status, pc: CALL && CALL.pc.connectionState, etat: document.getElementById('co-state').textContent, video: document.querySelectorAll('video').length, btns: [...document.querySelectorAll('[data-co]')].map(b => b.textContent).join(), demandes: window.__demandes.join(), mienne: CALL.stream.getVideoTracks().length, inactive: !v || /a=inactive/.test(v) || /^m=video 0 /.test(v), img, son: !!(document.getElementById('call-audio') || {}).srcObject, db: window.__mock.db['calls/a01_a02'].status }; });
    bon(r.status === 'active' && r.pc === 'connected' && r.db === 'active' && r.son && /^\d+:\d\d$/.test(r.etat), 'appelé en vidéo par une ancienne version : on se parle, en vocal', r); bon(!r.video && !/Caméra/.test(r.btns) && !r.mienne && r.demandes === '{"audio":true}', 'ma caméra ne s\'ouvre pas, rien ne parle de caméra', r); bon(r.inactive && !r.img, 'et le mate ne m\'envoie aucune image (pas un octet)', r); out.push(['ancienne version', await overflow(page)]); }
  await page.screenshot({ path: `shots_app/4-ancienne-version-${W}.png` });
  await page.click('[data-co="end"]'); await page.waitForTimeout(600);
  out.push(['je raccroche', await ev(() => ({ call: !!CALL, db: window.__mock.db['calls/a01_a02'].status, why: window.__mock.db['calls/a01_a02'].why, by: window.__mock.db['calls/a01_a02'].endedBy }))]);
  // 3) le mate appelle, je refuse
  await ev(p => window.__peer.call(p, 'a02', 'a01', 'audio'), P); await page.waitForTimeout(1500); await page.click('[data-co="no"]'); await page.waitForTimeout(500);
  out.push(['refus', await ev(() => ({ call: !!CALL, db: window.__mock.db['calls/a01_a02'].status, why: window.__mock.db['calls/a01_a02'].why }))]);
  { const e = await ev(() => Object.keys(window.__mock.db).filter(k => /^chats\/a01_a02\/messages\//.test(k)).map(k => window.__mock.db[k]).filter(m => m.call)); bon(e.filter(m => m.call.k === 'video').map(m => m.text).join('|') === '📹 Appel vidéo|📹 Appel vidéo manqué' && e.some(m => m.call.k === 'audio'), 'dans la base, les anciennes lignes n\'ont pas bougé ; les nouvelles sont des appels vocaux', e.map(m => [m.text, m.call])); }
  out.forEach(o => console.log(typeof o === 'string' ? o : JSON.stringify(o))); console.log('erreurs', JSON.stringify(log.errors).slice(0, 600), JSON.stringify(log.console.filter(x => !/preload|Service Worker/.test(x))).slice(0, 600));
  await browser.close();
})();
