// Le film : pour une amplitude N, calcule la voix, les gestes et la caméra à chaque instant.
// Méthode du cours (chapitre 2, 4.1) : 1. [AB + équerre  2. point de repère  3. autre demi-droite  4. angle BAC.
import { Ink, word, point, arc, pol, rEdge, fit, mixPose } from './scene.js';
const D = Math.PI / 180, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sg = (t, a, b) => cl((t - a) / (b - a)), ss = x => x * x * (3 - 2 * x), io = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, mix = (a, b, k) => a + (b - a) * k, win = (t, a, b, f = .3) => ss(sg(t, a, a + f)) * (1 - ss(sg(t, b - f, b)));
const RED = [.784, .125, .184], BLUE = [.082, .329, .722], GREY = [.42, .337, .349], pl = k => k > 1 ? 's' : '', UN = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
export const TXT = { a1: 'Première étape : trace une demi-droite d’origine A.', ar: 'Ton équerre te sert de latte.', ab: 'Place un point B sur cette demi-droite.', a2: 'Ensuite, place correctement ton équerre sur la demi-droite.', a3: 'L’origine A est au milieu du grand côté, sur le zéro.', a4: 'Et la demi-droite est bien alignée avec le grand côté.', b1: 'Deuxième étape : cherche la graduation qui t’intéresse.', b2: 'Attention, il y a deux séries de nombres.', b3: 'Pars du 0° qui se trouve du côté de B, et avance.', b4: 'Marque cette graduation d’un point.', b5: 'C’est ton point de repère.', c1: 'Troisième étape : trace une demi-droite de même origine, qui passe par le point de repère.', c2: 'Le grand côté de ton équerre te sert de latte.', d1: 'Dernière étape : place le point C.', d2: 'Les demi-droites [AB et [AC forment un angle BAC.', d3: 'Voici son amplitude.', e1: 'C’est moins que 90° : ton angle est bien aigu.', e2: 'C’est plus que 90° : ton angle est bien obtus.', e3: 'C’est un angle droit.', f1: 'À toi de jouer !',
  // formulations rigoureuses, utilisées dès qu'elles sont enregistrées (à la place de e1, e2 et r5)
  e4: 'Son amplitude est comprise entre 0° et 90° : ton angle est bien aigu.', e5: 'Son amplitude est comprise entre 90° et 180° : ton angle est bien obtus.', r6: 'Son amplitude est comprise entre 180° et 360° : ton angle est bien rentrant.',
  // angles rentrants (plus de 180°)
  r1: 'Ton angle dépasse 180°.', r2: 'Calcule 360° moins son amplitude.', q2: 'Calcule son amplitude moins 180°.', p1: 'Prolonge la demi-droite de l’autre côté de A.', p2: 'Place ton équerre de l’autre côté de la demi-droite.', q3: 'Pars du 0° qui se trouve sur le prolongement, et avance.', d5: 'Attention, marque le bon angle.', r5: 'C’est plus que 180° : ton angle est bien rentrant.',
  // angles particuliers : 0°, 180°, 360°
  v2: 'Trace une demi-droite de même origine, confondue avec la première.', v3: 'C’est un angle plat.', v4: 'C’est un angle plein.', v5: 'C’est un angle nul.' };
// phrase pas encore enregistrée : elle s'affiche en sous-titre pendant cette durée
const DUREE = { r1: 2.7, r2: 3.2, q2: 3.2, p1: 3.1, p2: 3.4, q3: 4.2, d5: 2.4, r5: 4, e4: 4.8, e5: 5.4, r6: 5.6, v2: 4.6, v3: 1.7, v4: 1.7, v5: 1.7 };
for (let k = 1; k < 10; k++) TXT['u' + k] = `Puis ${UN[k]} petit${pl(k)} trait${pl(k)}.`;
export const text = id => id[0] === 'n' ? id.slice(1) + '°' : id[0] === 'z' ? `Les demi-droites [AB et [AC forment un angle BAC d’amplitude ${id.slice(1)}°.` : id[0] === 't' ? id.slice(1) : TXT[id];
// phrases du cours, montrées seulement quand l'image est arrêtée
const etapes = f => [
  ['Demi-droite et équerre', f.plat ? 'Tracer une demi-droite, la prolonger, puis placer correctement l’équerre de l’autre côté.' : 'Tracer une demi-droite et placer correctement l’équerre sur celle-ci.'],
  ['Point de repère', `Marquer d’un point la graduation qui nous intéresse (ici ${f.g}°${f.rent ? `, car ${f.calcul}\u00a0=\u00a0${f.g}` : ''}).`],
  ['Autre demi-droite', 'Tracer une autre demi-droite de même origine que la première et passant par le point de repère.'],
  ['Angle BAC', `Les demi-droites [AB et [AC forment un angle BAC d’amplitude ${f.N}°${f.rent ? ' (attention à marquer le bon angle)' : ''}.`]];
const ORDER = ['ext', 'g90', 'lAB', 'lAC', 'arc', 'gN', 'gA', 'gB', 'gC', 'rep', 'dA', 'dB', 'dC'];
const REST = { u: 130, v: 64, h: 0, y: -14, ti: 0 }, RULER = { u: 42, v: -.33, h: 0, y: -180, ti: 0 }, RULER2 = { ...RULER, u: -34 }, WAIT = { u: 26, v: 62, h: 30, y: 0, ti: 5 };
const LIE1 = { u: 66, v: -72, h: 3.5, az: 9, el: 0 }, LIE2 = { u: 73, v: -86, h: 3.5, az: 6, el: 0 }, HOV = { u: 118, v: -46, h: 26, az: -30, el: 44 };

class Base {
  sweep() { return 0; }
  step(t) { for (let i = this.cuts.length - 2; i > 0; i--) if (t >= this.cuts[i]) return i; return 0; }
  eqAt(t) { let q = this.eq[0]; for (const x of this.eq) if (t >= x[0]) q = x; const [a, b, f, g, bump] = q, k = io(sg(t, a, b)), o = {}, up = Math.sin(Math.PI * k); for (const n in f) o[n] = mix(f[n], g[n], k); o.h += bump * up * (.75 + .25 * up); o.ti += bump ? 9 * up * (bump > 12 ? 1 : .35) : 0; return o; }
  pen(ac, t) { let i = 0; for (let k = 0; k < ac.length; k++) if (t >= ac[k].a) i = k; const c = ac[i], n = ac[i + 1], ps = (x, p) => x.p ? x.p : { ...this.it[x.k].at(x.z(p)), az: x.az, el: x.el }; if (t <= c.b || !n) return ps(c, sg(t, c.a, c.b)); const a = ps(c, 1), b = ps(n, 0), k = io(sg(t, c.b, n.a)), o = {}; for (const x of ['u', 'v', 'h', 'az', 'el']) o[x] = mix(a[x], b[x], k); o.h += Math.sin(Math.PI * k) * Math.min(26, 2.2 + .26 * Math.hypot(a.u - b.u, a.v - b.v)); return o; }
  // vitesse de la pointe qui trace (pour le bruit du crayon)
  speed(t) { let v = 0; for (const a of [...this.p1, ...this.p2]) if (a.k && t >= a.a && t < a.b) { const f = x => this.it[a.k].at(a.z(sg(x, a.a, a.b))), m = f(t), n = f(t + .02); if (m.h < .02 && n.h < .02) v = Math.hypot(m.u - n.u, m.v - n.v) / .02; } return v; }
  pose(t, view) { this.wide = (view.W - view.l - view.r) > (view.H - view.t - view.b) * 1.15; let i = 0; for (let k = 0; k < this.cam.length; k++) if (t >= this.cam[k][0]) i = k; const f = c => fit({ box: typeof c[1] === 'function' ? c[1](t) : c[1], az: c[2], el: c[3] }, view), c = this.cam[i], n = this.cam[i + 1]; if (!n) return f(c); const k0 = sg(t, c[0], n[0]); return k0 <= 0 ? f(c) : mixPose(f(c), f(n), n[0] - c[0] > 2.6 ? k0 : io(k0)); }
  // image complète de la figure, sans film (écran de choix)
  still() { for (const k in this.it) Object.assign(this.it[k], { len: k === 'g90' || k === 'ext' ? 0 : 1e4, op: 1, glow: 0 }); return { eq: REST, p1: LIE1, p2: LIE2, order: ORDER.filter(k => k !== 'rep'), sec: { a0: 0, a: this.N, r: this.ra, op: this.N === 90 ? 0 : .17 }, hi: this.hi({}), labels: [] }; }
  hi(o) { return { uHiO: new Float32Array(18), uHiI: new Float32Array(18), uPop: new Float32Array(18), uSweep: 0, uSweepA: 0, uTick: 0, uN: this.g, uUnit: -1, uEdge: [0, 0, 0], ...o }; }
}

class Film extends Base {
  // N : amplitude choisie. Au-delà de 180°, deux méthodes : 1 = avec l'angle plein (360 − N), 2 = avec l'angle plat (N − 180)
  constructor(N, clips, meth = 1) {
    super();
    const rent = N > 180, plat = rent && meth === 2, plein = rent && !plat, g = plat ? N - 180 : plein ? 360 - N : N; // g : graduation à lire sur l'équerre
    const O = plat ? 180 : 0, dir = O + g, calcul = plat ? `${N}\u00a0−\u00a0180` : `360\u00a0−\u00a0${N}`; // l'équerre fait un demi-tour dans la 2e méthode ; dir : direction de [AC
    const cs = Math.cos(dir * D), sn = Math.sin(dir * D), rC = rEdge(g) + .95, rE = rC + 20, C = pol(rC, dir), R = C, B = [84, 0]; Object.assign(this, { N, meth, rent, plat, plein, g, O, dir, calcul, R, C, B, H: pol(rE + 5, dir) }); this.steps = etapes(this); // C prend la place du point de repère R ; rE : bout du trait, bien après C
    // ---- figure
    const ray = (r, a) => [[[0, 0], pol(r, a)]], cw = [sn, -cs], small = N < 25, ra = small ? 30 : 17; this.ra = ra;
    const s = String(N) + '°', h = small ? Math.max(3.6, Math.min(5.6, 95 * Math.sin(N * D / 2) * .62)) : 6.6, w = (s.length - 1) * h * .76 + h * .4, bis = cl(N / 2, 95, 125) * (plein ? -1 : 1);
    const m = rent ? pol(ra + 2.8 + Math.abs(Math.cos(bis * D)) * w / 2 + Math.abs(Math.sin(bis * D)) * h / 2, bis) : pol(small ? ra + 7 + w / 2 : ra + (N > 99 ? 9 : 6.5) + w * .34, small ? N / 2 : Math.min(N / 2, 50));
    const cote = plat && N > 270 ? 7.6 : -7.6, cl2 = [C[0] + cw[0] * cote, C[1] + cw[1] * cote], yL = plat ? 3.8 : -10.2; // C à l'extérieur ; A et B passent au-dessus quand l'équerre est en dessous
    this.it = { ext: new Ink([[[0, 0], [-94, 0]]], .72, GREY, 0, 4.4), lAB: new Ink(ray(104, 0)), lAC: new Ink(ray(rE, dir)), dA: new Ink(point([0, 0]), 1.25), dB: new Ink(point(B), 1.25), dC: new Ink(point(C), 1.25), rep: new Ink(point(R), 1.5, RED, 0), gA: new Ink(word('A', plat ? -8.9 : -8.6, yL, 6.6), .66), gB: new Ink(word('B', B[0] - 2.4, yL, 6.6), .66), gC: new Ink(word('C', cl2[0] - 3, cl2[1] - 3.3, 6.6), .66),
      arc: new Ink(N === 90 ? [[[9, 0], [9, 9], [0, 9]]] : arc(ra, plein ? -N : N, rent ? 110 : 40), .72, RED, 0), gN: new Ink(word(s, m[0] - w / 2, m[1] - h / 2, h, .76), .80 * Math.min(1, h / 5.6), RED, 0), g90: new Ink([[[0, 0], rent ? [-88, 0] : [0, 74]]], .6, BLUE, 0, 4.2) };
    // ---- voix : une phrase, puis son geste ; le suivant attend que le précédent soit fini
    const say = this.say = []; let t = 0; const S = (id, gap) => { t += gap; const o = { id, t, e: t + (clips[id] ? clips[id][2] : DUREE[id]), muet: !clips[id] }; say.push(o); t = o.e; return o; }, G = (id, at) => S(id, at - t);
    const a1 = S('a1', .9), ar = S('ar', 2), ab = G('ab', ar.t + 7.5); let r1 = null, p1 = null; if (plat) { r1 = G('r1', ab.t + 4.7); p1 = S('p1', .7); }
    const a2 = plat ? G('p2', p1.t + 8.4) : G('a2', ab.t + 4.7), a3 = S('a3', 1), a4 = S('a4', 1.1); t += 3.7; const B1 = t;
    const dit = !!clips['n' + N], lu = clips['n' + g] ? 'n' + g : null, b1 = S('b1', .9); if (dit) S('n' + N, .25); if (plein) r1 = S('r1', 1.4); const cal = rent ? S(plein ? 'r2' : 'q2', plein ? .7 : 1.6) : null; // dit : la voix a-t-elle enregistré cette amplitude ?
    const b2 = S('b2', rent ? 4.6 : dit ? 1.2 : 2.1), b3 = S(plat ? 'q3' : 'b3', 1.9); t += .6;
    const tens = Math.floor(g / 10), unit = g % 10, ct = this.ct = [], gapT = this.gapT = tens > 9 ? .68 : .84; let c0 = t;
    for (let z = 1; z <= tens; z++) { const last = z === tens && !unit, id = last && lu ? lu : 't' + z * 10, o = { id, t: c0, e: c0 + clips[id][2] }; say.push(o); ct.push([z * 10, c0 + .06]); c0 += Math.max(gapT, clips[id][2] + .22); t = o.e; }
    if (unit) { const u = S('u' + unit, tens ? .35 : 0), z = u.t + .3 + Math.max(clips[u.id][2] - .35, .34 * unit); this.un = [u.t + .3, z]; ct.push([g, z]); if (lu) G(lu, Math.max(u.e, z) + .3); else t = Math.max(u.e, z) + .7; }
    const cE = t, b4 = S('b4', 1.2), b5 = G('b5', b4.t + 3.6); t += 4; const B2 = t;
    const c1 = S('c1', .9), c2 = S('c2', .9); t = c2.t + 8.1; const B3 = t;
    const d1 = S('d1', .9), dm = Math.max(d1.e + .3, d1.t + 3.2), fin = clips['z' + N] ? 'z' + N : null, d2 = G(fin || 'd2', dm + 3.05), r4 = rent ? S('d5', 1.7) : null, tA = rent ? [r4.t + 1.3, r4.t + 2.9 + N / 100] : [d2.t + 3.2, d2.t + 5.1], d3 = fin ? { t: rent ? tA[1] + .2 : Math.max(tA[1] - .2, d2.e - 1.8) } : G('d3', rent ? tA[1] + 1.3 : d2.t + 6), mieux = (neuf, ancien) => clips[neuf] ? neuf : ancien; if (!fin && dit) S('n' + N, .25);
    const wN = .8 * s.length, e = G(rent ? mieux('r6', 'r5') : N < 90 ? mieux('e4', 'e1') : N > 90 ? mieux('e5', 'e2') : 'e3', Math.max(t + 1.3, d3.t + 1.5 + wN)), f1 = S('f1', 1.4); t += 1.6; this.cuts = [0, B1, B2, B3, t]; this.end = t;
    const T = this.T = { a1, ar, ab, a2, a3, a4, b1, cal, b2, b3, b4, b5, c1, c2, d1, dm, d2, r4, tA, d3, e, f1, cE, c0: ct[0][1] };
    // ---- équerre
    const MES = { u: 0, v: 0, h: 0, y: plat ? -180 : 0, ti: 0 }, ROB = { u: -.33 * sn, v: .33 * cs, h: 0, y: MES.y + g, ti: 0 };
    this.eq = [[0, .01, REST, REST, 0], [ar.t - .2, ar.t + 2.2, REST, RULER, 34], [ar.t + 6.9, ar.t + 8.8, RULER, WAIT, 12], ...(plat ? [[p1.t + .6, p1.t + 3.2, WAIT, RULER2, 10], [a2.t + 1, a2.t + 3.4, RULER2, MES, 0]] : [[a2.t + 1, a2.t + 3.9, WAIT, MES, 8]]), [c1.t + 2, c1.t + 5.3, MES, ROB, 9], [d1.t + .2, d1.t + 2.5, ROB, REST, 30]];
    this.tock = [ar.t + 2.15, plat ? p1.t + 3.15 : a2.t + 3.85, c1.t + 5.25, d1.t + 2.45];
    // ---- crayons : w = attente, d = tracé
    const wt = (a, b, p) => ({ a, b, p }), dr = (a, b, k, az = -36, el = 50, z = x => x) => ({ a, b, k, az, el, z }), azR = (g <= 90 ? g - 45 : Math.max(g - 45, 65)) + O, azC = plat || g < 100 ? -36 : 35;
    this.p1 = [wt(0, a1.t + 1, LIE1), dr(a1.e - .4, a1.e, 'dA'), dr(a1.e + .4, a1.e + 1.5, 'gA'), wt(ar.t + 1, ar.t + 1.6, HOV), dr(ar.t + 3.1, ar.t + 6.2, 'lAB', -30, 50, ss), wt(ar.t + 7.6, ab.t + .2, HOV), dr(ab.t + 1.6, ab.t + 2, 'dB'), dr(ab.t + 2.4, ab.t + 3.6, 'gB'), ...(plat ? [wt(p1.t + .4, p1.t + 1.4, HOV), dr(p1.t + 3.9, p1.t + 6.8, 'ext', -30, 50, ss), wt(a2.t + .4, c2.t + .6, LIE1)] : [wt(a2.t + .7, c2.t + .6, LIE1)]), dr(c2.t + 2.6, c2.t + 5.8, 'lAC', plat ? -36 : cl(g - 84, -40, 70), 50, ss), wt(c2.t + 7.2, dm - 1.6, HOV), dr(dm, dm + .65, 'dC', azC), dr(dm + 1.1, dm + 2.1, 'gC', azC), wt(dm + 3.65, 1e4, LIE1)];
    this.p2 = [wt(0, b4.t + .2, LIE2), dr(b4.t + 1.9, b4.t + 2.4, 'rep', azR, 47), wt(b4.t + 4.2, tA[0] - 1.6, LIE2), dr(tA[0], tA[1], 'arc', -30, 50, ss), dr(d3.t + .7, d3.t + .7 + wN, 'gN', -28), wt(d3.t + 2.2 + wN, 1e4, LIE2)];
    // ---- caméra : zones de la feuille à cadrer (2e méthode : tout se passe sous la ligne)
    const all = plat ? [-97, 107, -84, 26] : [-84, 107, -16, 84], des = [-18, 108, -42, 40], zA = plat ? [-43, 27, -33, 15] : [-27, 43, -15, 33], zB = plat ? [28, 108, -37, 17] : [28, 108, -17, 37], rx = [R[0] - 30, R[0] + 34, R[1] - 24, R[1] + 24], cx = plat ? [C[0] - 36, C[0] + 36, C[1] - 26, C[1] + 36] : [C[0] - 36, C[0] + 36, C[1] - 36, C[1] + 26];
    const b3x = plat ? [Math.min(-30, rE * cs - 8), 107, Math.min(-44, rE * sn - 8), 34] : [Math.min(-22, 98 * cs - 8, -58 * sn), 107, -20, Math.max(48, Math.max(rE, 84) * sn + 6, 60 * cs)], b4x = plat ? [Math.min(-47, rE * cs - 8, cl2[0] - 6), 107, Math.min(-20, rE * sn - 8, cl2[1] - 6), 34] : plein ? [Math.min(-47, rE * cs - 5, C[0] - 7.6 * sn - 6), 107, -34, Math.max(26, rE * sn + 9)] : [Math.min(-20, rE * cs - 5, C[0] - 7.6 * sn - 6), 107, -16, Math.max(46, rE * sn + 9)];
    const follow = tt => { const a = this.sweep(tt), W = this.wide ? 134 : 112, c = mix(38, 4 + rEdge(a) * Math.cos(a * D) / 2, ss(sg(a, 50, 95))); return plat ? [-c - W / 2, -c + W / 2, -85, 30] : [c - W / 2, c + W / 2, -14, 85]; }, top = () => this.wide ? all : plat ? [-96, 36, -85, 30] : [-36, 96, -14, 85], cR = R[0] >= 0 ? 1 : -1;
    this.cam = [[0, des, -8, 57], [ar.t + 6.3, des, -6, 58], ...(plat ? [[p1.t - .3, des, -5, 58], [p1.t + 2.2, [-94, 100, -64, 34], -4, 60], [a2.t + .8, [-94, 100, -64, 34], -4, 60], [a2.t + 3.2, all, -3, 62]] : [[a2.t - .4, des, -5, 58], [a2.t + 1.8, all, -4, 60]]), [a3.t - .4, all, -3, 60], [a3.t + 1.9, zA, -11, 50], [a4.t, zA, -10, 50], [a4.t + 2.5, zB, 5, 50], [a4.e + .9, zB, 6, 51], [a4.e + 3.1, all, 0, 72], [B1 + .4, all, 0, 72], [b1.t + 2.4, top, 0, 90], [b3.t - .2, top, 0, 90], [b3.t + 1.8, follow, 0, 90], [cE + .4, follow, 0, 90], [b4.t + 1.6, rx, 9 * cR, 47], [b5.e + 1, rx, 7 * cR, 49], [b5.e + 3.2, all, 0, 74], [B2 + .8, all, 0, 74], [c1.t + 3.4, b3x, -5, 64], [B3 - 1, b3x, -4, 68], [B3 + .6, b3x, -3, 70], [d1.t + 2.8, cx, -5, 58], [dm + 2.15, cx, -4, 60], [dm + 4.05, b4x, -3, 72], [d2.t + 2.4, b4x, -2, 74], [d3.t + 1.2, b4x, 0, 90], [f1.t - .1, b4x, 0, 90], [t, b4x, -6, 66]]; // gros plan au moment où le repère devient C
  }
  sweep(t) { let a = 0, p = 0; for (const [z, x] of this.ct) { if (this.un && z === this.g) { if (t > this.un[0]) a = Math.max(a, p + Math.round(sg(t, this.un[0], this.un[1]) * (z - p))); } else { const k = sg(t, x - .62 * this.gapT, x + .06); if (k > 0) a = Math.max(a, mix(p, z, ss(k))); } p = z; } return a; }
  at(t) {
    const { T, it, N, g, O, rent, plat, plein } = this, h = this.hi({}), pu = (a, b) => win(t, a, b, .35), L = [];
    for (const k in it) Object.assign(it[k], { len: 0, op: 1, glow: 0 });
    for (const x of [...this.p1, ...this.p2]) if (x.k) { const p = sg(t, x.a, x.b); it[x.k].len = p <= 0 ? 0 : p >= 1 ? 1e4 : it[x.k].at(x.z(p)).len; }
    const w = (o, f) => mix(o.t, o.e, f); // moment d'un mot dans une phrase
    it.dA.glow = Math.max(pu(T.a3.t, T.a4.t), pu(w(T.c1, .5), w(T.c1, .74))); it[plat ? 'ext' : 'lAB'].glow = pu(T.b3.t + .6, T.cE); const nom = T.d2.id[0] === 'z' ? [.95, 1.95, 1.75, 3] : [.16, .45, .36, .7].map(k => k * (T.d2.e - T.d2.t)); it.lAB.glow = Math.max(it.lAB.glow, pu(T.d2.t + nom[0], T.d2.t + nom[1])); it.lAC.glow = pu(T.d2.t + nom[2], T.d2.t + nom[3]);
    // les deux séries de nombres, l'une puis l'autre, puis le comptage à partir de 0°
    for (let i = 1; i < 18; i++) { const d = i * .06, x = T.b2.t + .7 + d, y = x + 1.1, z = T.b2.e + 1.5, a = win(t, x, z, .22), b = win(t, y, z, .22); h.uHiO[i] = a; h.uPop[i] = a * (1 - .6 * sg(t, x + .3, x + .8)); h.uHiI[18 - i] = b; }
    const off = 1 - ss(sg(t, T.c1.t + .9, T.c1.t + 1.7)), sw = this.sweep(t); this.ct.forEach(([z, x], j) => { if (z % 10) return; const on = ss(sg(t, x - .04, x + .12)), last = z === g, keep = last ? off : 1 - ss(sg(t, T.b4.t - .3, T.b4.t + .3)), i = z / 10; h.uHiO[i] = Math.max(h.uHiO[i], on * keep); h.uPop[i] = Math.max(h.uPop[i], on * keep * (last ? 1 : 1 - .6 * sg(t, x + .2, x + .6))); });
    h.uSweep = sw; h.uSweepA = t > T.c0 - .6 ? off : 0; if (this.un && t > this.un[0]) h.uUnit = off > .5 ? g - g % 10 : -1; h.uTick = ss(sg(t, (this.un ? this.un[1] : T.cE) - .1, (this.un ? this.un[1] : T.cE) + .2)) * off;
    // bord du grand côté : [AB est à droite du 0 ; dans la 2e méthode, l'équerre est retournée et [AB se trouve de l'autre côté
    const bord = (x, k) => plat ? [-x * k, 0] : [0, x * k]; let e = pu(T.a4.t + .6, T.a4.e + 1.4); if (e > 0) h.uEdge = [...bord(84, ss(sg(t, T.a4.t + .6, T.a4.t + 3))), e]; e = pu(T.c2.t + .1, T.c2.t + 2.7); if (e > 0) h.uEdge = [0, 80 * ss(sg(t, T.c2.t + .1, T.c2.t + 1.9)), e];
    it.rep.op = 1 - ss(sg(t, T.dm + .15, T.dm + .6)); // le crayon repasse dessus : le repère rouge devient le point C, noir
    // secteurs colorés : l'ouverture qu'on mesure, puis l'angle final (rouge) ; l'angle plat ou l'autre angle (bleu)
    let sec = { a0: 0, a: 0, r: 35.5, op: 0 }, sec2 = null; const tS = rent ? T.tA[1] - .3 : T.e.t;
    if (t > T.c0 - .6 && t < T.c1.t + 1.9) sec = { a0: O, a: sw, r: 35.5, op: .16 * off };
    if (t > tS && N !== 90) { const a = N * ss(sg(t, tS, tS + (rent ? 1.8 : 1.2))); sec = { a0: plein ? -a : 0, a, r: this.ra, op: .17 }; }
    const BL = [.082, .329, .722], z0 = rent ? T.d2.e + .1 : 0; if (plat && t < T.c1.t + 1.9) sec2 = { a0: 0, a: 180 * ss(sg(t, T.cal.t + .3, T.cal.t + 1.7)), r: 22, op: .17 * off, c: BL }; if (rent && t > z0) sec2 = { a0: plein ? 0 : N, a: 360 - N, r: 20, op: .2 * win(t, z0, T.r4.t + 1.4, .5), c: BL };
    it.g90.len = N === 90 ? 0 : it.g90.max * ss(sg(t, T.e.t + .5, T.e.t + 1.7)); it.g90.op = 1 - ss(sg(t, T.e.e + .8, T.e.e + 1.4));
    // étiquettes accrochées à la feuille : juste des repères, pas de phrases
    const lb = (k, a, b, txt, p, dx, dy, o = {}) => { const x = win(t, a, b, .25); if (x > .01) L.push({ k, a: x, txt, u: p[0], v: p[1], dx, dy, ...o }); }, ici = [0, plat ? -24 : 24];
    lb('but', T.b1.e - .6, rent ? T.cal.t + .5 : T.b2.t - .1, N + '°', ici, 0, 0, { big: 1 }); if (rent) lb('calc', T.cal.t + .8, T.b2.t - .1, `${this.calcul}\u00a0=\u00a0${t > T.cal.e + 1.8 ? g : '?'}`, ici, 0, 0, { calc: 1 });
    lb('zero', w(T.a3, .4), T.a4.t + .1, '0', [0, 0], 0, 0, { ring: 1 }); lb('dep', T.b3.t + .5, T.cE + .3, '0°', [plat ? -91 : 91, 0], 0, plat ? 30 : -30, this.wide ? {} : { a: win(t, T.b3.t + .5, T.cE + .3, .25) * (1 - ss(sg(sw, 55, 75))) }); lb('rr', w(T.c1, .8), T.c2.t + .3, '', this.R, 0, 0, { ring: 1 }); lb('rc', T.d1.t + 1.9, T.dm + .2, '', this.R, 0, 0, { ring: 1 });
    if (t > T.c0 - .1 && t < T.b4.t + .35) { const z = this.un && t >= this.un[0] ? Math.round(sw) : [...this.ct].reverse().find(c => t >= c[1] - .1)?.[0]; if (z) lb('cnt', T.c0 - .1, T.b4.t + .3, z + '°', pol(21, O + Math.max(16, Math.min(sw / 2, 88))), 0, 0, { big: 1 }); }
    if (plat) lb('demi', T.cal.t + 1, T.b4.t + .4, '180°', [0, 22], 0, -20, { blue: 1 }); if (rent) lb('autre', z0 + .3, T.r4.t + 1.3, 360 - N + '°', pol(this.wide ? 30 : 34, plein ? g / 2 : N + (360 - N) / 2), 0, 0, { blue: 1 });
    const dr = this.R[0] >= 0 ? 1 : -1; lb('rep', T.b5.t + .05, T.c1.t + 1.2, 'Point de repère', this.R, dr * (this.wide ? 46 : 14), (this.wide ? -44 : -62) * (plat ? -1 : 1), { line: 1, to: this.wide ? null : [dr > 0 ? 70 : -50, plat ? -74 : 70], mix: ss(sg(t, T.b5.e + 1, T.b5.e + 3.2)) });
    if (N !== 90) lb('g90', T.e.t + 1.2, T.e.e + 1.3, rent ? '180°' : '90°', rent ? [this.wide ? -44 : -32, 0] : [0, 68], rent ? 0 : N < 90 ? -38 : 38, rent ? (N > 222 ? -26 : 26) * (plat ? -1 : 1) : 0, { blue: 1 });
    return { eq: this.eqAt(t), p1: this.pen(this.p1, t), p2: this.pen(this.p2, t), order: ORDER, sec, sec2, hi: h, labels: L };
  }
}

// Angles particuliers : 0° (nul), 180° (plat), 360° (plein). Rien à mesurer : trois étapes, l'équerre sert seulement de latte.
class Particulier extends Base {
  constructor(N, clips) {
    super(); const plat = N === 180, nom = plat ? 'plat' : N ? 'plein' : 'nul', C = plat ? [-62, 0] : [50, 0], B = [84, 0], ra = 17, s = N + '°', w = (s.length - 1) * 5.02 + 2.64, yC = plat ? -10.2 : 3.8;
    Object.assign(this, { N, g: N, meth: 1, C, R: C, B, ra, H: [plat ? -84 : 101, 0], ct: [], un: null }); const vide = () => new Ink(point([0, -400]), .1), m = plat ? pol(ra + 6.4, 90) : N ? pol(ra + 8.6, 125) : [23, 7.6];
    this.steps = [['Demi-droite', 'Tracer une demi-droite d’origine A, passant par B.'], plat ? ['Prolongement', 'Prolonger cette demi-droite de l’autre côté de A.'] : ['Autre demi-droite', 'Tracer une autre demi-droite de même origine, confondue avec la première.'], ['Angle BAC', `Les demi-droites [AB et [AC forment un angle ${nom} BAC d’amplitude ${N}°.`]];
    this.it = { ext: vide(), rep: vide(), g90: vide(), lAB: new Ink([[[0, 0], [104, 0]]]), lAC: new Ink([[[0, 0], [plat ? -82 : 104, 0]]], plat ? .62 : .8), dA: new Ink(point([0, 0]), 1.25), dB: new Ink(point(B), 1.25), dC: new Ink(point(C), 1.25), gA: new Ink(word('A', -8.6, -10.2, 6.6), .66), gB: new Ink(word('B', B[0] - 2.4, -10.2, 6.6), .66), gC: new Ink(word('C', C[0] - 3, yC, 6.6), .66), arc: N ? new Ink(arc(ra, N, plat ? 60 : 120), .72, RED, 0) : vide(), gN: new Ink(word(s, m[0] - w / 2, m[1] - 3.3, 6.6, .76), .8, RED, 0) };
    const say = this.say = []; let t = 0; const S = (id, gap) => { t += gap; const o = { id, t, e: t + (clips[id] ? clips[id][2] : DUREE[id]), muet: !clips[id] }; say.push(o); t = o.e; return o; }, G = (id, at) => S(id, at - t);
    const a1 = S('a1', .9), ar = S('ar', 2), ab = G('ab', ar.t + 7.5); t = ab.t + 5.4; const B1 = t, x = S(plat ? 'p1' : 'v2', .9); t = x.t + 11; const B2 = t;
    const d1 = S('d1', .9), dm = d1.e + .3, dit = clips['z' + N] ? 'z' + N : null, d2 = G(dit || 'd2', dm + 3.05), tA = [d2.t + 3.2, d2.t + (N ? 4.6 + N / 160 : 3.3)], d3 = dit ? { t: Math.max(tA[1] - .2, d2.e - 1.8) } : G('d3', Math.max(d2.e + .9, tA[1] + 1.2)), wN = .8 * s.length, e = G(plat ? 'v3' : N ? 'v4' : 'v5', Math.max(t + 1.3, d3.t + 1.5 + wN)), f1 = S('f1', 1.6); t += 1.6; this.cuts = [0, B1, B2, t]; this.end = t; this.T = { d2, tA, e, f1 };
    const RU = plat ? RULER2 : RULER; this.eq = [[0, .01, REST, REST, 0], [ar.t - .2, ar.t + 2.2, REST, RULER, 34], [ar.t + 6.9, ar.t + 8.8, RULER, WAIT, 12], [x.t + .6, x.t + 3.2, WAIT, RU, 10], [x.t + 7.7, x.t + 10, RU, REST, 30]]; this.tock = [ar.t + 2.15, x.t + 3.15, x.t + 9.95];
    const wt = (a, b, p) => ({ a, b, p }), dr = (a, b, k, az = -36, el = 50, z = x => x) => ({ a, b, k, az, el, z });
    this.p1 = [wt(0, a1.t + 1, LIE1), dr(a1.e - .4, a1.e, 'dA'), dr(a1.e + .4, a1.e + 1.5, 'gA'), wt(ar.t + 1, ar.t + 1.6, HOV), dr(ar.t + 3.1, ar.t + 6.2, 'lAB', -30, 50, ss), wt(ar.t + 7.6, ab.t + .2, HOV), dr(ab.t + 1.6, ab.t + 2, 'dB'), dr(ab.t + 2.4, ab.t + 3.6, 'gB'), wt(ab.t + 5, x.t + 1.4, HOV), dr(x.t + 3.9, x.t + 6.9, 'lAC', -30, 50, ss), wt(x.t + 8.4, dm - 1.4, HOV), dr(dm, dm + .5, 'dC'), dr(dm + .95, dm + 1.95, 'gC'), wt(dm + 3.5, 1e4, LIE1)];
    this.p2 = [wt(0, tA[0] - 1.6, LIE2), ...(N ? [dr(tA[0], tA[1], 'arc', -30, 50, ss)] : []), dr(d3.t + .7, d3.t + .7 + wN, 'gN', -28), wt(d3.t + 2.2 + wN, 1e4, LIE2)];
    const des = [-18, 108, -42, 40], large = plat ? [-90, 107, -42, 36] : des, fin = plat ? [-88, 107, -20, 40] : [-34, 107, -26, 40];
    this.cam = [[0, des, -8, 57], [ar.t + 6.3, des, -6, 58], [B1 + .4, des, -5, 60], [x.t + 2.6, large, -4, 60], [B2 + .4, large, -3, 62], [dm + .2, fin, -3, 68], [d2.t + 2, fin, -2, 74], [d3.t + 1.2, fin, 0, 90], [f1.t - .1, fin, 0, 90], [t, fin, -6, 66]];
  }
  at(t) {
    const { T, it, N } = this, pu = (a, b) => win(t, a, b, .35), w = (o, f) => mix(o.t, o.e, f); for (const k in it) Object.assign(it[k], { len: 0, op: 1, glow: 0 });
    for (const x of [...this.p1, ...this.p2]) if (x.k) { const p = sg(t, x.a, x.b); it[x.k].len = p <= 0 ? 0 : p >= 1 ? 1e4 : it[x.k].at(x.z(p)).len; }
    const nom = T.d2.id[0] === 'z' ? [.95, 1.95, 1.75, 3] : [.16, .45, .36, .7].map(k => k * (T.d2.e - T.d2.t)); it.lAB.glow = pu(T.d2.t + nom[0], T.d2.t + nom[1]); it.lAC.glow = Math.max(pu(T.d2.t + nom[2], T.d2.t + nom[3]), N ? 0 : pu(T.e.t, T.e.e + 1));
    return { eq: this.eqAt(t), p1: this.pen(this.p1, t), p2: this.pen(this.p2, t), order: ORDER, sec: { a0: 0, a: N * ss(sg(t, T.tA[1] - .3, T.tA[1] + 1.4)), r: this.ra, op: .17 }, hi: this.hi({}), labels: [] };
  }
}
export const creer = (N, clips, meth = 1) => N % 180 ? new Film(N, clips, meth) : new Particulier(N, clips);
