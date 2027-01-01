// Interface : choix de l'amplitude, lecture étape par étape, son, synthèse.
import { Scene, camera, project, pick } from './scene.js';
import { creer, text } from './film.js';
const $ = id => document.getElementById(id), show = (id, on) => { $(id).hidden = !on; }, cv = $('cv'), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const PLAY = 'M7 4.500l12 7.500-12 7.500z', PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z', HAT = '<span class="hat">BAC<svg viewBox="0 0 40 8" preserveAspectRatio="none" aria-hidden="true"><path d="M1 7L20 1.500 39 7" vector-effect="non-scaling-stroke"/></svg></span>';
const chapeau = s => s.replace('BAC', HAT).replace(/demi-droites?|celle-ci/g, '<span class="nb">$&</span>'), // l'angle BAC avec son chapeau ; pas de coupure au trait d'union
  phrase = k => chapeau(film.steps[k][1]), dernier = () => film.steps.length - 1, rentrant = n => n > 180 && n < 360;
let N = 70, clips, scene, film, mode = 'choix', t = 0, playing = false, last = 0, dirty = 2, q = 1, slow = 0, frames = 0, played = new Set(), view = null, camNow = null, vit = 1, meth = 1, impose = 0, vue = null, large = 0; // meth : méthode au-delà de 180° ; vue : figure de l'écran de choix
const VIT = [[.75, 'Lente'], [1, 'Normale'], [1.25, 'Rapide'], [1.5, 'Très rapide']], fois = v => String(v).replace('.', ',') + '×';

/* ---------- son ---------- */
// iPhone et iPad : en mode silencieux, iOS coupe Web Audio mais pas une balise <audio>. La voix y passe donc par une balise.
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const wav = (x, sr) => { const v = new DataView(new ArrayBuffer(44 + x.length * 2)), w = (o, t) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, t.charCodeAt(i)); }; w(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, x.length * 2, true); for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return URL.createObjectURL(new Blob([v], { type: 'audio/wav' })); };
// Lire un fichier audio. Dans l'application iPhone, un .mp3 arrive sans code HTTP (statut 0, donc « ok » faux) : la réponse est bonne si elle contient des données.
const octets = u => fetch(u).then(r => { if (!r.ok && r.status) throw 0; return r.arrayBuffer(); }).then(b => { if (!b.byteLength) throw 0; return b; }).catch(() => new Promise((o, k) => { const x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.onload = () => x.response?.byteLength && x.status < 400 ? o(x.response) : k(0); x.onerror = k; x.send(); }));
const snd = { on: true, web: false, // web : la voix passe par Web Audio, parce que les balises <audio> ne marchent pas ici
  buf: {}, live: [], urls: {}, mix: {}, tags: [], cur: 0, // deux balises qui alternent : la phrase suivante est déjà prête, la précédente finit sans être coupée
  // à appeler dans un geste de l'élève (clic ou appui)
  unlock() {
    if (!this.tags.length) { const vide = wav(new Float32Array(2400), 8000); this.tags = [0, 1].map(() => { const e = new Audio(); e.setAttribute('playsinline', ''); e.preload = 'auto'; e.src = vide; return e; }); this.tagOk = this.tags[0].play().then(() => true, () => false); this.tags[1].play().catch(x => { if (x.name !== 'AbortError') this.tags.length = 1; }); }
    if (!this.ac) {
      const a = this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.out = a.createGain(); this.out.gain.value = this.on ? 1 : 0; this.out.connect(a.destination);
      const nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), f = a.createBiquadFilter(); s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2900; f.Q.value = .55; this.pen = a.createGain(); this.pen.gain.value = 0; s.connect(f).connect(this.pen).connect(this.out); s.start();
      const tb = this.tb = a.createBuffer(1, Math.round(a.sampleRate * .16), a.sampleRate), e = tb.getChannelData(0); for (let i = 0; i < e.length; i++) { const x = i / a.sampleRate; e[i] = (.9 * Math.sin(1081 * x) * Math.exp(-x / .03) + .42 * Math.sin(7100 * x + .4) * Math.exp(-x / .014) + .3 * Math.sin(14954 * x + 1.1) * Math.exp(-x / .01) + .35 * (Math.random() * 2 - 1) * Math.exp(-x / .004)) * Math.min(1, x / .0008) * .10; }
    }
    try { navigator.audioSession.type = 'playback'; } catch { } // iPhone : le bruit du crayon et la voie de secours s'entendent aussi en mode silencieux
    if (this.ac.state !== 'running') this.ac.resume().catch(() => { });
  },
  // le son peut-il vraiment sortir ? sinon les sous-titres prennent le relais
  async ready() { const late = new Promise(o => setTimeout(() => o(false), 1500)); if (IOS) return Promise.race([this.tagOk, late]); if (this.ac.state === 'running') return true; return Promise.race([this.ac.resume().then(() => true, () => false), late]); },
  load(f) { return this.buf[f] ??= octets('audio/' + f).then(b => new Promise((o, k) => this.ac.decodeAudioData(b, o, k))).then(b => { b.dec = this.recale(b); return this.buf[f].ok = b; }).catch(() => { delete this.buf[f]; return null; }); },
  // chaque navigateur décale un peu le MP3 : une impulsion placée à 0,06 s au début du fichier permet de le corriger
  recale(b) { const x = b.getChannelData(0), n = Math.round(.2 * b.sampleRate); let k = 0, m = 0; for (let i = 0; i < n; i++) { const a = Math.abs(x[i]); if (a > m) { m = a; k = i; } } return m > .08 ? k / b.sampleRate - .06 : 0; },
  // colle les morceaux d'une amplitude, avec un très court fondu
  colle(id) { const p = this.mix[id], f = '=' + id; if (!p || this.buf[f]) return; const m = p.map(k => [clips[k], this.buf[clips[k][0]]?.ok]); if (m.some(x => !x[1])) return; const q = m[0][1].sampleRate, b = this.ac.createBuffer(1, Math.ceil((clips[id][2] + .2) * q), q), o = b.getChannelData(0), j = Math.round(JOINT * q); let at = 0; m.forEach(([[, s, d], c], i) => { const x = c.getChannelData(0), a = Math.round((s + (c.dec || 0)) * q), n = Math.round((d + (i === m.length - 1 ? .17 : 0)) * q); for (let k = 0; k < n && at + k < o.length; k++) o[at + k] += (x[a + k] || 0) * (i && k < j ? k / j : 1) * (i < m.length - 1 && k > n - j ? (n - k) / j : 1); at += Math.round(d * q) - j; }); this.buf[f] = { ok: b }; },
  url(id) { this.colle(id); const [f, s, d] = clips[id], b = this.buf[f]?.ok; if (!b) return null; const q = b.sampleRate, z = s + (b.dec || 0); return this.urls[id] ??= wav(b.getChannelData(0).subarray(Math.round(z * q), Math.round((z + d + .17) * q)), q); },
  rate() { for (const e of this.tags) { e.defaultPlaybackRate = e.playbackRate = vit; for (const k of ['preservesPitch', 'webkitPreservesPitch', 'mozPreservesPitch']) if (k in e) e[k] = true; } },
  put(e, id) { const u = clips[id] && this.url(id); if (!u) return false; if (e.clip !== id) { e.src = u; e.clip = id; this.rate(); } return true; },
  // prépare la phrase suivante dans la balise libre
  prime(id) { const e = this.tags[this.cur ^ 1]; if (e && e.clip !== id && (e.paused || e.ended)) this.put(e, id); },
  play(id, from) {
    if (!clips[id]) return;
    if (this.web || !IOS && vit === 1) return this.directe(id, from);
    if (this.tags.length > 1) this.cur ^= 1; else this.cur = 0;
    const e = this.tags[this.cur], x0 = from > .08 ? from : 0, secours = () => { this.web = true; if (playing) this.directe(id, from); };
    if (!e) return secours(); if (!this.put(e, id)) return;
    if (Math.abs(e.currentTime - x0) > .02) e.currentTime = x0; e.muted = !this.on; e.play().catch(x => { if (x.name !== 'AbortError') secours(); });
  },
  directe(id, from) { this.colle(id); const [f, s, d] = clips[id], b = this.buf[f]?.ok; if (!b || !this.ac) return; const x = this.ac.createBufferSource(); x.buffer = b; x.playbackRate.value = vit; x.connect(this.out); x.start(0, s + (b.dec || 0) + from, d - from + .17); this.live.push(x); },
  tock() { if (!this.tb) return; const x = this.ac.createBufferSource(); x.buffer = this.tb; x.connect(this.out); x.start(); },
  mute(on) { this.on = !on; if (this.out) this.out.gain.value = on ? 0 : 1; for (const e of this.tags) e.muted = on; },
  hush() { for (const x of this.live) try { x.stop(); } catch { } this.live = []; for (const e of this.tags) if (!e.paused) e.pause(); if (this.pen) this.pen.gain.value = 0; } };
// Amplitude dite avec les nombres enregistrés : k70 = « septante degrés » ; h200 + k10 = « deux cent » + « dix degrés » ; d6 = « … forment un angle BAC d'amplitude »
const morceaux = n => n > 100 && n % 100 ? ['h' + (n - n % 100), 'k' + n % 100] : ['k' + n], JOINT = .02;
const compose = (id, p) => { if (!clips[id] && p.every(k => clips[k])) { clips[id] = ['=' + id, 0, p.reduce((s, k) => s + clips[k][2], 0) - JOINT * (p.length - 1)]; snd.mix[id] = p; } };
const dire = n => { for (const x of [n, 360 - n, n - 180]) if (x >= 0) compose('n' + x, morceaux(x)); compose('z' + n, ['d6', ...morceaux(n)]); };
const need = n => [...new Set(['voix-11.mp3', ...morceaux(n).filter(k => clips[k]).map(k => clips[k][0])])];

/* ---------- affichage ---------- */
function size() { const d = Math.min(devicePixelRatio || 1, 2) * (playing ? q : 1), w = Math.max(2, Math.round(innerWidth * d)), h = Math.max(2, Math.round(innerHeight * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } dirty = 2; }
// zone laissée libre par les cartes
function pads() { const W = innerWidth, H = innerHeight, r = id => $(id).hidden ? null : $(id).getBoundingClientRect(), h = r('tete'), c = r('choix') || r('methode') || r('barre'); return { W, H, l: 14, r: 14, t: (h ? h.bottom : 0) + 12, b: c ? H - c.top + 12 : 14 }; }
const els = new Map();
function labels(L, cam) { const seen = new Set(); for (const o of L) { seen.add(o.k); let e = els.get(o.k); if (!e) { e = document.createElement('div'); e.append(document.createElement('span')); if (o.line) e.prepend(document.createElement('i')); e.className = o.ring ? 'ring' : o.big ? 'big' : o.calc ? 'calc' : o.blue ? 'blue' : o.poi ? 'poi ring' : ''; $('lab').append(e); els.set(o.k, e); } const s = e.lastChild; if (s.textContent !== o.txt) s.textContent = o.txt; const [x, y] = project(cam, o.u, o.v), w = s.offsetWidth / 2 + 10; if (o.to) { const z = project(cam, ...o.to), m = o.mix; o.dx = o.dx * (1 - m) + (z[0] - x - (o.u >= 0 ? 1 : -1) * s.offsetWidth / 2) * m; o.dy = o.dy * (1 - m) + (z[1] - y) * m; } const X = clamp(x + o.dx + (o.line ? (o.sd ??= o.to ? (o.u >= 0 ? 1 : -1) : Math.sign(o.dx)) * s.offsetWidth / 2 : 0), w, innerWidth - w) - x; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; e.style.opacity = o.a; if (!o.poi && !o.ring) { s.style.left = X + 'px'; s.style.top = o.dy + 'px'; } if (o.line) { const i = e.firstChild, ex = X - (o.to ? clamp(X, -1, 1) * Math.min(Math.abs(X), s.offsetWidth / 2 - 14) : Math.sign(o.dx) * (s.offsetWidth / 2 - 8)), l = Math.hypot(ex, o.dy); i.style.width = l + 'px'; i.style.top = '-1.5px'; i.style.transform = `rotate(${Math.atan2(o.dy, ex)}rad)`; } } for (const [k, e] of els) if (!seen.has(k)) { e.remove(); els.delete(k); } }
const STILL = k => ({ box: [-92, 106, -15 - 88 * k, 100 - 62 * k], az: -7, el: 60 }), avant = () => mode === 'choix' || mode === 'methode'; // k : 0 jusqu'à 180°, 1 au-delà
function draw(st, pose, vw, W, H, thick) { const c = camera(pose, W, H); scene.render({ ...st, thick }, c, vw); return c; }
let fitPose;
function paint(dt) {
  const p = pads(); if (!view) view = p; let moving = false; for (const k of ['l', 'r', 't', 'b']) { const d = p[k] - view[k]; if (Math.abs(d) > .4) { view[k] += d * (1 - Math.exp(-dt * 8)); moving = true; } else view[k] = p[k]; } view.W = p.W; view.H = p.H;
  const but = rentrant(N) ? 1 : 0; if (Math.abs(but - large) > .004) { large += (but - large) * (1 - Math.exp(-dt * 9)); moving = true; } else large = but;
  const st = avant() ? vue.still() : film.at(t), pose = avant() ? fitPose(STILL(large), view) : film.pose(t, view); camNow = draw(st, pose, [0, 0, cv.width, cv.height], view.W, view.H, 1);
  labels(mode === 'choix' ? [{ k: 'poi', poi: 1, a: 1, txt: '', u: vue.H[0], v: vue.H[1], dx: 0, dy: 0 }] : mode === 'methode' ? [] : mode === 'fin' ? [] : st.labels, camNow);
  if (moving) dirty = 2;
}
// la phrase dite, qui reste affichée jusqu'à la suivante ; pendant le comptage, la scène montre le nombre et la phrase d'avant reste
const MUETTE = id => /^[tn]\d/.test(id), dite = k => { const l = film.say.filter(o => o.t >= film.cuts[k] - .01 && o.t < film.cuts[k + 1] && !MUETTE(o.id)); return (l.filter(o => o.t <= t + .05).at(-1) || l[0])?.id; };
const ecrit = (id, h) => { const e = $(id); if (e.dataset.v !== h) { e.dataset.v = h; e.innerHTML = h; } };
function legende() { if (mode !== 'film' && mode !== 'arret') return; const k = film.step(t), a = mode === 'arret'; ecrit('titre', a ? 'À toi, sur ta feuille' : chapeau(film.steps[k][0])); ecrit('txt', `<span>${a ? phrase(k) : chapeau(text(dite(k)) || '')}</span>`); ecrit('mot', a ? 'Étape ' + (k + 2) : playing ? 'Pause' : 'Lire'); $('ic').setAttribute('d', playing ? PAUSE : PLAY); }
function ui() {
  const f = mode === 'film' || mode === 'arret'; show('choix', mode === 'choix'); show('methode', mode === 'methode'); show('autrem', rentrant(N)); show('tete', f); show('barre', f); show('synth', mode === 'fin');
  $('ang').textContent = N + '°'; if (f) { const k = film.step(t); [...$('nav').querySelectorAll('button')].forEach((b, i) => { b.className = i <= k ? 'vu' : ''; i === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); }); $('nav').dataset.k = k; } legende(); size();
}
function bar() { const k = film.step(t), p = 100 * (t - film.cuts[k]) / (film.cuts[k + 1] - film.cuts[k]); [...$('nav').querySelectorAll('i')].forEach((x, i) => x.style.setProperty('--k', (i < k ? 100 : i > k ? 0 : p) + '%')); if ($('nav').dataset.k !== String(k)) ui(); }

/* ---------- lecture ---------- */
// l'équerre se lit mal à moins de 5° d'une demi-droite : entre les angles mesurables, on s'arrête seulement sur 0°, 180° et 360°
const LIBRE = n => n % 180 === 0 || (n % 180 >= 5 && n % 180 <= 175), saute = n => { n = clamp(Math.round(n), 0, 360); const s = n >= N ? 1 : -1; while (!LIBRE(n)) n += s; return n; };
function monte(m) { meth = m; film = creer(N, clips, m); scene.setInk(film.it); $('nav').innerHTML = film.steps.map((s, i) => `${i ? '<i></i>' : ''}<button aria-label="Étape ${i + 1} : ${s[0]}">${i + 1}</button>`).join(''); [...$('nav').querySelectorAll('button')].forEach((b, i) => { b.onclick = () => { snd.unlock(); seek(film.cuts[i]); }; }); dirty = 2; }
function setN(n) { n = saute(n); $('val').textContent = n + '°'; $('amp').value = n; $('amp').style.setProperty('--k', n / 3.6 + '%'); $('amp').setAttribute('aria-valuetext', n + ' degrés'); if (film && n === N) return; N = n; dire(N); film = creer(N, clips, meth); vue = rentrant(N) ? creer(N, clips, 2) : film; scene.setInk(vue.it); dirty = 2; }
const cale = x => { snd.hush(); played.clear(); film.say.forEach((o, i) => { if (o.e <= x) played.add(i); }); };
function seek(x, go = true) { cale(x); t = x; playing = go; mode = 'film'; last = 0; ui(); bar(); kick(); }
function halt() { playing = false; cale(t); ui(); }
function setV(v) { const tag = IOS || vit !== 1; vit = v; for (const e of document.querySelectorAll('.vit')) { e.lastChild.value = v; e.firstChild.textContent = e.dataset.long ? VIT.find(x => x[0] === v)[1] : fois(v); } if (playing) { if (tag && (IOS || v !== 1)) snd.rate(); else cale(t); } }
function tick(now) {
  raf = 0; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
  if (playing) {
    const a = t, k = film.step(t), cut = film.cuts[k + 1]; t += dt * vit;
    if (t >= cut - .002) { if (k === dernier()) { t = film.end - .002; playing = false; mode = 'fin'; snd.hush(); size(); synth(); ui(); } else if ($('arret').checked) { t = cut - .002; playing = false; mode = 'arret'; snd.hush(); ui(); bar(); } }
    if (playing) { film.say.forEach((o, i) => { if (!played.has(i) && t >= o.t) { played.add(i); if (t < o.e - .05) snd.play(o.id, Math.max(0, t - o.t)); } }); if (!snd.web && (IOS || vit !== 1)) { const o = film.say.find((o, i) => !played.has(i) && !o.muet); if (o) snd.prime(o.id); } for (const x of film.tock) if (a < x && t >= x) snd.tock(); if (snd.pen) snd.pen.gain.setTargetAtTime((Math.min(film.speed(t) * vit, 70) / 70) ** .7 * .045, snd.ac.currentTime, .02); }
    dirty = Math.max(dirty, 1); bar(); if (dt > 0) { frames++; slow += dt; if (frames === 40) { if (slow / 40 > .030 && q > .5) { q = Math.max(.5, q * .8); size(); } frames = slow = 0; } }
  }
  legende(); if (dirty > 0) { dirty--; paint(dt || .016); } if (playing || dirty > 0) kick(); else last = 0;
}
let raf = 0; const kick = () => { if (!raf && film) raf = requestAnimationFrame(tick); };
async function start() { const g = $('go'); g.disabled = true; g.textContent = 'Chargement du son…'; try { snd.unlock(); const files = Promise.all(need(N).map(f => snd.load(f))); await snd.ready(); await Promise.race([files, new Promise(o => setTimeout(o, 5000))]); } catch { } if (IOS || vit !== 1) for (const o of film.say) if (!o.muet) snd.url(o.id); g.disabled = false; g.textContent = 'Commencer'; if (rentrant(N) && !impose) { pictos(); mode = 'methode'; ui(); kick(); } else lance(impose || 1); }
function lance(m) { impose = 0; snd.unlock(); monte(m); seek(0); }
// petits dessins des deux méthodes : l'arc rouge est l'angle voulu, le secteur bleu ce qu'on mesure à l'équerre
function pictos() { const R = 24, P = (a, r = R) => `${(r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(-r * Math.sin(a * Math.PI / 180)).toFixed(1)}`, part = (a, b, c) => `<path d="M0 0L${P(a)}A${R} ${R} 0 ${b - a > 180 ? 1 : 0} 0 ${P(b)}z" fill="${c}"/>`, trait = a => `<path d="M0 0L${P(a, 31)}" class="n" stroke-width="2.6" stroke-linecap="round"/>`, dessin = x => `<svg viewBox="-34 -30 68 60" aria-hidden="true">${x}<path d="M${P(0, 14)}A14 14 0 1 0 ${P(N, 14)}" stroke="#c8202f" stroke-width="3.200"/>${trait(0)}${trait(N)}</svg>`, BL = '#8fb8ff';
  $('m1').innerHTML = dessin(part(N, 360, BL)) + `<span><b>Avec l’angle plein</b>360 − ${N}</span>`; $('m2').innerHTML = dessin(part(180, N, BL) + '<path d="M0 0H-31" class="n" stroke-width="2" stroke-dasharray="4 3"/>') + `<span><b>Avec l’angle plat</b>${N} − 180</span>`; $('mt').textContent = `Pour ${N}°, quelle méthode ?`; }

/* ---------- synthèse illustrée pour l'angle choisi ---------- */
function synth() {
  $('syt').textContent = `Pour tracer un angle de ${N}°${film.rent ? film.plat ? ' avec l’angle plat' : ' avec l’angle plein' : ''}, il\u00a0faut\u00a0:`; $('liste').innerHTML = film.steps.map((s, k) => `<li><canvas width="720" height="480" data-k="${k}"></canvas><p><b>${k + 1}</b><span>${phrase(k)}</span></p></li>`).join('');
  const w = Math.min(720, cv.width), h = Math.min(Math.round(w * 2 / 3), cv.height), W = 420, H = 280, v = { W, H, l: 14, r: 14, t: 12, b: 12 };
  [...$('liste').querySelectorAll('canvas')].forEach((c, k) => { const x = k === dernier() ? film.end - .01 : film.cuts[k + 1] - .05, st = film.at(x); draw(st, film.pose(x, v), [0, 0, w, h], W, H, 1.3); c.getContext('2d').drawImage(cv, 0, cv.height - h, w, h, 0, 0, 720, 480); });
  $('synth').scrollTop = 0; setTimeout(() => $('syt').focus({ preventScroll: true }), 50);
}

/* ---------- commandes ---------- */
$('go').onclick = start; $('amp').addEventListener('keydown', e => { if (e.key === 'Enter') start(); });
$('amp').addEventListener('input', e => { setN(+e.target.value); kick(); });
$('moins').onclick = () => { setN(N - 1); kick(); }; $('plus').onclick = () => { setN(N + 1); kick(); };
$('hasard').onclick = () => { let n; do n = (Math.random() < .3 ? 190 : 10) + Math.floor(Math.random() * 161); while (Math.abs(n - N) < 12); setN(n); kick(); };
$('m1').onclick = () => lance(1); $('m2').onclick = () => lance(2); $('mr').onclick = () => { mode = 'choix'; ui(); kick(); }; $('autrem').onclick = () => lance(3 - meth);
let drag = false; const turn = e => { const [u, v] = pick(camNow, e.clientX, e.clientY); const a = Math.atan2(v, u) * 180 / Math.PI; setN(Math.abs(a) < 3 ? (N > 180 ? 360 : 0) : a < 0 ? a + 360 : a); kick(); };
cv.addEventListener('pointerdown', e => { if (mode !== 'choix' || !camNow) return; drag = true; cv.setPointerCapture(e.pointerId); turn(e); }); cv.addEventListener('pointermove', e => { if (drag) turn(e); }); for (const x of ['pointerup', 'pointercancel']) cv.addEventListener(x, () => { drag = false; });
const debut = () => film.cuts[film.step(t)];
$('jouer').onclick = () => { snd.unlock(); if (mode === 'arret') return seek(film.cuts[film.step(t) + 1]); if (playing) halt(); else { playing = true; last = 0; ui(); } kick(); };
// au début d'une étape, on revient à la précédente ; sinon, on revoit celle-ci
$('prec').onclick = () => { snd.unlock(); const k = film.step(t); seek(film.cuts[mode === 'film' && k && t - debut() < 1.5 ? k - 1 : k]); };
const fin = () => { playing = false; snd.hush(); t = film.end - .002; mode = 'fin'; size(); synth(); ui(); kick(); };
$('suiv').onclick = () => { snd.unlock(); const k = film.step(t); k === dernier() ? fin() : seek(film.cuts[k + 1]); };
const choose = () => { halt(); mode = 'choix'; scene.setInk(vue.it); ui(); kick(); }; $('ang').onclick = $('autre').onclick = choose; $('tout').onclick = () => { snd.unlock(); seek(0); };
$('liste').onclick = e => { const k = e.target.dataset?.k; if (k) { snd.unlock(); seek(film.cuts[+k]); } };
// le bouton du son est dans le titre de la fenêtre, tenue par l'application
addEventListener('message', e => { if (e.source === parent && typeof e.data?.son === 'boolean') { snd.mute(!e.data.son); kick(); } });
for (const e of document.querySelectorAll('.vit')) { e.innerHTML = '<span aria-hidden="true"></span><select aria-label="Vitesse de lecture">' + VIT.map(([v, n]) => `<option value="${v}">${n} (${fois(v)})</option>`).join('') + '</select>'; e.lastChild.onchange = x => { setV(+x.target.value); kick(); }; }
addEventListener('keydown', e => { if (mode !== 'film' && mode !== 'arret' || e.target.closest?.('input,select')) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('jouer').click(); } else if (e.key === 'ArrowRight') $('suiv').click(); else if (e.key === 'ArrowLeft') $('prec').click(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) halt(); });
addEventListener('resize', () => { size(); kick(); });

async function boot() {
  snd.on = REG.son !== false; setV(1);
  try {
    const [c] = await Promise.all([fetch('audio/clips-11.json').then(r => r.json()), ...[400, 600, 700].map(w => document.fonts.load(w + ' 20px Lexend', '0°A').catch(() => 0))]); clips = c;
    fitPose = (await import('./scene.js')).fit; scene = new Scene(cv); await scene.init();
  } catch (e) { console.error(e); show('choix', false); show('panne', true); return; }
  size(); setN(70); $('go').disabled = false; $('go').textContent = 'Commencer'; ui(); kick();
}
boot();
// pour les essais : place le film à un instant, choisit l'amplitude et la méthode
self.__film = { voir(x, n = N, m = 1) { const neuf = n !== N || m !== meth || mode === 'choix' || mode === 'methode'; if (n !== N) setN(n); if (neuf) monte(m); t = Math.min(x, film.end - .002); cale(t); playing = false; mode = 'film'; ui(); bar(); kick(); }, etat: () => ({ N, t, mode, playing, vit, son: snd.on, meth, cuts: film?.cuts, end: film?.end, ac: snd.ac?.state || null, voix: !!snd.buf['voix-11.mp3']?.ok, web: snd.web, vives: snd.live.length, balises: snd.tags.map(e => [e.clip || '', e.paused, e.error?.code || 0, Math.round(e.currentTime * 10) / 10]) }), arret() { mode = 'arret'; ui(); }, ouvre(m) { mode = m; if (m === 'methode') pictos(); if (m === 'fin') synth(); ui(); kick(); }, n: x => { setN(x); kick(); } };
