// Scène 3D : bureau, feuille, équerre de type Aristo, crayons. WebGL2 sans bibliothèque.
// Unités : millimètres. (u, v) = repère de la feuille, A en (0, 0), [AB vers la droite.
const D = Math.PI / 180;
export const PEN_LEN = 122;
export const rEdge = a => 80 / (Math.abs(Math.cos(a * D)) + Math.sin(a * D)); // distance du 0 au bord de l'équerre dans la direction a°
export const pol = (r, a) => [r * Math.cos(a * D), r * Math.sin(a * D)];
const BAND = 45.7, ROW = 5.5, UP = a => (a < 15 || a > 165 ? 1.45 : 0);

/* ---------- petites matrices ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nor = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
const frame = (x, y, z, p) => new Float32Array([...x, 0, ...y, 0, ...z, 0, ...p, 1]);
const rigidInv = m => { const p = [m[12], m[13], m[14]], x = [m[0], m[1], m[2]], y = [m[4], m[5], m[6]], z = [m[8], m[9], m[10]]; return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, p), -dot(y, p), -dot(z, p), 1]); };

/* ---------- caméra ---------- */
const FOV = 26 * D;
// matrice vue-projection ; (sx, sy) décale le centre de l'image vers la zone libre de l'écran
export function camera(p, W, H) {
  const el = p.el * D, az = p.az * D, t = [p.u, p.h || 0, -p.v], f = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)], eye = t.map((x, i) => x + f[i] * p.d);
  const up = [-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)], r = nor(cross(up, f)), V = new Float32Array([r[0], up[0], f[0], 0, r[1], up[1], f[1], 0, r[2], up[2], f[2], 0, -dot(r, eye), -dot(up, eye), -dot(f, eye), 1]);
  const n = Math.max(8, p.d * .12), z = p.d + 2600, g = 1 / Math.tan(FOV / 2), P = new Float32Array([g * H / W, 0, 0, 0, 0, g, 0, 0, -p.sx, -p.sy, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]);
  return { vp: mul(P, V), eye, r, up, f, p, W, H };
}
export function project(c, u, v, h = 0) { const m = c.vp, x = u, y = h, z = -v, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2 * c.W, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2 * c.H]; }
// point de la feuille sous le doigt
export function pick(c, X, Y) { const g = Math.tan(FOV / 2), nx = (X / c.W * 2 - 1 - c.p.sx) * g * c.W / c.H, ny = (1 - Y / c.H * 2 - c.p.sy) * g, d = [0, 1, 2].map(i => c.r[i] * nx + c.up[i] * ny - c.f[i]), k = -c.eye[1] / d[1]; return [c.eye[0] + d[0] * k, -(c.eye[2] + d[2] * k)]; }
// cadre une zone [u0, u1, v0, v1] de la feuille dans la partie libre de l'écran
export function fit(k, view) {
  const [u0, u1, v0, v1] = k.box, { W, H, l, r, t, b } = view, sw = (W - l - r) / W * 2, sh = (H - t - b) / H * 2, cx = (l + W - r) / W - 1, cy = 1 - (t + H - b) / H;
  const p = { u: (u0 + u1) / 2, v: (v0 + v1) / 2, h: k.h || 0, az: k.az || 0, el: k.el, d: 300, sx: 0, sy: 0 };
  for (let i = 0; i < 9; i++) { const c = camera(p, 2, 2 * H / W); let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9; for (const [u, v] of [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]) { const q = project(c, u, v, k.h || 0), X = q[0] - 1, Y = 1 - q[1] / (H / W); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } p.d *= Math.max((x1 - x0) / sw, (y1 - y0) / sh); if (i === 8) { p.sx = cx - (x0 + x1) / 2; p.sy = cy - (y0 + y1) / 2; } }
  return p;
}
export function mixPose(a, b, k) { const o = {}; for (const x in a) o[x] = x === 'd' ? Math.exp(Math.log(a.d) * (1 - k) + Math.log(b.d) * k) : a[x] * (1 - k) + b[x] * k; return o; }

/* ---------- écriture à la main ---------- */
const ell = (cx, cy, rx, ry, a0 = 100, sw = 372, n = 34) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + sw * i / n) * D; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const cr = (P, n = 9) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(P.at(-1)); return o; };
const GL = {
  A: [[[0, 0], [.40, 1]], [[.40, 1], [.82, 0]], [[.15, .34], [.67, .34]]],
  B: [[[.05, 1], [.05, 0]], cr([[.05, 1], [.38, .99], [.60, .80], [.40, .56], [.06, .53]]).concat(cr([[.06, .53], [.50, .50], [.70, .26], [.46, .02], [.05, 0]]))],
  C: [ell(.48, .5, .44, .51, 46, 268, 30)],
  0: [ell(.34, .5, .31, .5)], 1: [[[.10, .76], [.38, 1]], [[.38, 1], [.38, 0]]],
  2: [cr([[.06, .76], [.22, .98], [.50, .95], [.58, .70], [.40, .38], [.05, 0]]).concat([[.65, 0]])],
  3: [cr([[.08, .88], [.30, 1], [.54, .88], [.50, .64], [.26, .54]]).concat(cr([[.26, .54], [.56, .48], [.62, .20], [.36, -.01], [.05, .11]]))],
  4: [[[.42, 1], [.04, .32]], [[.04, .32], [.68, .32]], [[.50, .60], [.50, 0]]],
  5: [[[.62, 1], [.14, 1]], [[.14, 1], [.09, .56]].concat(cr([[.09, .56], [.36, .64], [.64, .48], [.62, .15], [.32, -.01], [.03, .10]]))],
  6: [cr([[.56, .94], [.32, .92], [.12, .62], [.07, .28], [.24, .01], [.50, .05], [.61, .28], [.46, .50], [.22, .48], [.08, .28]])],
  7: [[[.05, 1], [.64, 1]], [[.64, 1], [.26, 0]], [[.22, .50], [.56, .50]]],
  8: [cr([[.52, .86], [.34, 1], [.12, .86], [.20, .62], [.50, .42], [.62, .19], [.36, -.01], [.08, .17], [.20, .42], [.50, .62], [.52, .86]])],
  9: [cr([[.58, .72], [.40, .48], [.14, .54], [.07, .78], [.26, 1], [.50, .94], [.58, .72], [.57, .34], [.44, 0]])],
  '°': [ell(.2, .86, .16, .16, 90, 370, 18)] };
export const word = (s, x, y, h, adv = .80) => { const o = []; let k = 0; for (const c of s) { for (const st of GL[c]) o.push(st.map(p => [x + (k + p[0]) * h, y + p[1] * h])); k += c === '1' ? adv * .8 : adv; } return o; };
export const point = p => [ell(p[0], p[1], .36, .36, 0, 420, 12)];
export const arc = (r, a, n = 40) => [Array.from({ length: n + 1 }, (_, i) => pol(r, a * i / n))];

// Trait de crayon : plan de mouvement de la pointe (tracés + petits levers)
export class Ink {
  constructor(strokes, w = .62, color = [.122, .075, .082], grain = 0, dash = 0) {
    Object.assign(this, { strokes, w, color, grain, dash, len: 0, max: 0, op: 1, glow: 0 }); const V = [], I = []; let s0 = 0, k = 0; const meta = [];
    for (const st of strokes) { const a0 = s0; for (let i = 0; i < st.length - 1; i++) { const a = st[i], b = st[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push(e, f, ...a, ...b, s0, l); I.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4; s0 += l; } meta.push([a0, s0]); }
    this.max = s0; this.data = new Float32Array(V); this.idx = new Uint16Array(I); this.moves = []; let T = 0;
    strokes.forEach((st, i) => { const [a, b] = meta[i]; if (i) { const p = strokes[i - 1].at(-1), q = st[0], d = 1.2 + .45 * Math.hypot(p[0] - q[0], p[1] - q[1]); this.moves.push({ t: T, d, up: 1, p, q, a }); T += d; } const d = Math.max(1.2, b - a); this.moves.push({ t: T, d, st, a, b }); T += d; }); this.T = T;
  }
  at(p) { const t = Math.min(Math.max(p, 0), 1) * this.T; let m = this.moves[0]; for (const x of this.moves) if (t >= x.t) m = x; const k = Math.min(1, (t - m.t) / m.d);
    if (m.up) { const e = k * k * (3 - 2 * k); return { u: m.p[0] + (m.q[0] - m.p[0]) * e, v: m.p[1] + (m.q[1] - m.p[1]) * e, h: Math.sin(k * Math.PI) * 1.6, len: m.a }; }
    let s = k * (m.b - m.a), rest = s; const st = m.st; for (let i = 0; i < st.length - 1; i++) { const l = Math.hypot(st[i + 1][0] - st[i][0], st[i + 1][1] - st[i][1]); if (rest <= l || i === st.length - 2) { const f = l ? Math.min(1, rest / l) : 0; return { u: st[i][0] + (st[i + 1][0] - st[i][0]) * f, v: st[i][1] + (st[i + 1][1] - st[i][1]) * f, h: 0, len: m.a + s }; } rest -= l; } }
}

/* ---------- graduations exactes, dessinées une fois dans une texture ---------- */
const lab = (a, row) => { if (row) return pol(BAND, a); const n = Math.cos((a < 90 ? a - 45 : a - 135) * D), r = a === 90 ? 72 : rEdge(a) - ROW / n, p = pol(r, a); p[1] += UP(a); return p; };
export function drawMarks(PX) {
  const c = document.createElement('canvas'); c.width = 160 * PX; c.height = 80 * PX; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(PX, 0, 0, -PX, 80 * PX, 80 * PX); g.strokeStyle = g.fillStyle = '#fff';
  const line = (a, b, x, y, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); };
  const text = (s, x, y, z, rot, wt) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(1 / PX, -1 / PX); g.font = `${wt} ${z * PX}px Arial, Helvetica, Roboto, sans-serif`; g.textAlign = 'center'; g.fillText(s, 0, z * PX * .335); g.restore(); };
  for (let i = -70; i <= 70; i++) { const L = i === 0 ? 6 : i % 10 === 0 ? 4.2 : i % 5 === 0 ? 3.4 : 2.4; line(i, 0, i, L, i === 0 ? .30 : i % 10 === 0 ? .20 : i % 5 === 0 ? .16 : .12); }
  for (let k = -7; k <= 7; k++) text(String(Math.abs(k)), k * 10, k === 0 ? 8.2 : 6.1, k === 0 ? 4.6 : 3.5, 0, k === 0 ? 800 : 500);
  for (let a = 3; a < 178; a++) { const R = rEdge(a), n = Math.cos((a < 90 ? a - 45 : a - 135) * D), L = (a % 10 === 0 ? 3.6 : a % 5 === 0 ? 2.9 : 2) / n; line(...pol(R, a), ...pol(R - L, a), a % 10 === 0 ? .22 : a % 5 === 0 ? .17 : .11); if (a > 6 && a < 174) line(...pol(42.6, a), ...pol(a % 10 === 0 ? 38.6 : a % 5 === 0 ? 39.8 : 40.8, a), a % 10 === 0 ? .18 : .10); }
  for (let a = 10; a < 180; a += 10) { text(String(a), ...lab(a, 0), a === 90 ? 4.6 : 4.3, (a - 90) * D, 700); text(String(180 - a), ...lab(a, 1), 3.5, (a - 90) * D, 500); }
  line(0, 12.2, 0, 34.5, .18); line(0, 51, 0, 68.6, .18); line(0, 75.4, 0, 80, .18);
  for (let y = 15; y <= 30; y += 5) { const x = Math.sqrt(33 * 33 - y * y); line(-x, y, -2.5, y, .12); line(2.5, y, x, y, .12); line(-1.1, y, 1.1, y, .12); }
  return c;
}

/* ---------- dessin à plat, avec des contours : les couleurs de l'application ---------- */
const HEAD = `#version 300 es
precision highp float; out vec4 oC;
uniform vec3 uL,uEye,uP1,uA1,uP2,uA2; uniform mat4 uEqInv; uniform float uEqOn,uPL,uPX,uTr; uniform vec2 uPOn; uniform sampler2D tMarks;
const vec3 INK=vec3(.122,.075,.082),RED=vec3(.784,.125,.184),BLU=vec3(.082,.329,.722),JAU=vec3(1.,.831,.231),EQ=vec3(.702,.871,.929),EQT=vec3(.239,.541,.659);
float sdTri(vec2 p){p.x=abs(p.x);vec2 q=p-vec2(0.,80.),e=vec2(80.,-80.),a=q-e*clamp(dot(q,e)/12800.,0.,1.),b=q-vec2(80.*clamp(q.x/80.,0.,1.),-80.);vec2 d=min(vec2(dot(a,a),q.x*e.y-q.y*e.x),vec2(dot(b,b),q.y+80.));return -sqrt(d.x)*sign(d.y);}
// ombres nettes de l'équerre et des crayons
float shEq(vec3 P){if(uEqOn<.01)return 0.;vec3 o=(uEqInv*vec4(P,1.)).xyz,d=mat3(uEqInv)*uL;if(abs(d.z)<.02)return 0.;float t=(.9-o.z)/d.z;if(t<0.)return 0.;return (1.-smoothstep(-.3,.3,sdTri(o.xy+d.xy*t)))*uEqOn*smoothstep(1.5,9.,t)*(1.-.55*smoothstep(12.,70.,t));}
float shPen(vec3 P,vec3 tip,vec3 ax){vec3 L=uL,w0=P-tip;float b=dot(L,ax),d=dot(L,w0),e=dot(ax,w0),den=max(1.-b*b,1e-4),s=clamp((e-b*d)/den,0.,uPL),t=dot(tip+ax*s-P,L);if(t<0.)return 0.;s=clamp(dot(P+L*t-tip,ax),0.,uPL);return (1.-smoothstep(-.3,.3,length(P+L*t-(tip+ax*s))-min(.3+s*.19,3.65)))*(1.-smoothstep(4.,46.,t));}
float ombre(vec3 P){return max(shEq(P)*.62,max(uPOn.x*shPen(P,uP1,uA1),uPOn.y*shPen(P,uP2,uA2)));}
`;
const VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform mat4 uVP,uM; out vec3 vW,vN,vP,vL; void main(){vP=aP;vL=aN;vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;gl_Position=uVP*w;}`;
const IN = `in vec3 vW,vN,vP,vL;`;
// la table, avec le soleil de l'application, et le bloc de feuilles
const FS_GROUND = HEAD + IN + `uniform float uPad;
float sdBox(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){vec2 q=vec2(vW.x,-vW.z)-vec2(20.,5.),h=vec2(148.5,105.);
 if(uPad>.5){vec3 n=normalize(vN);
  if(n.y<.5){float w=fwidth(vW.y);oC=vec4(mix(INK,vec3(.925,.855,.863),smoothstep(uTr-w,uTr+w,vW.y+4.)),1.);return;}
  float d=-sdBox(q,h),w=fwidth(d);oC=vec4(mix(INK,mix(vec3(1.),vec3(.918,.863,.871),ombre(vW)),smoothstep(uTr-w,uTr+w,d)),1.);return;}
 vec2 c=vec2(vW.x-20.,-vW.z-20.);float r=length(c),w=fwidth(r);vec3 f=mix(vec3(.992,.882,.584),vec3(.984,.933,.933),smoothstep(-w,w,r-196.));
 vec2 of=-vec2(uL.x,-uL.z)/uL.y*4.;float s=max(ombre(vW),1.-smoothstep(-.3,.3,sdBox(q-of,h)));oC=vec4(f*mix(vec3(1.),vec3(.90,.84,.85),s),1.);}`;
const FS_PEN = HEAD + `in vec3 vW,vN,vP,vL; uniform vec3 uLacq,uLead; uniform mat4 uM;
void main(){float f=atan(vP.y,vP.x),s=vP.z,k=1.04719755,fi=floor(f/k+.5)*k,d=f-fi,rh=min(3.5/cos(d),3.86),rc=.28+s*.19;vec3 al;
 float lu=dot(normalize(mat3(uM)*vec3(cos(fi),sin(fi),0.)),uL),to=lu>.45?1.:lu>-.05?.90:.78;
 if(s>uPL-.75)al=uLacq*.72;
 else if(rc<rh)al=s<5.2+.25*sin(f*9.)?uLead:vec3(.976,.875,.722)*mix(1.,to,.5);
 else{float b=s-(uPL-13.);al=(b>0.&&b<4.?JAU:uLacq)*to;}
 oC=vec4(al,1.);}`;
// contour des crayons : le même volume, un peu plus gros, tout noir, dessiné derrière
const VS_TRAIT = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uVP,uM; uniform float uTr,uPL; void main(){vec3 p=aP;float r=length(p.xy);if(r>1e-3)p.xy*=1.+uTr/r;p.z+=p.z>uPL-1.?uTr:p.z<.3?-uTr:0.;gl_Position=uVP*uM*vec4(p,1.);}`;
const FS_TRAIT = HEAD + `void main(){oC=vec4(INK,1.);}`;
const FS_BODY = HEAD + IN + `void main(){float face=smoothstep(.93,.995,abs(vL.z)),a=mix(.92,.34,face);vec3 c=mix(EQT,EQ,face);if(!gl_FrontFacing)discard;oC=vec4(c*a*uEqOn,a*uEqOn);}`;
const FS_MARKS = HEAD + IN + `uniform float uHiO[18],uHiI[18],uPop[18]; uniform float uSweep,uSweepA,uTick,uN,uUnit; uniform vec3 uEdge;
vec2 labc(float a,float row){float A=radians(a);if(row>.5)return ${BAND.toFixed(1)}*vec2(cos(A),sin(A));float n=cos(radians(a<90.?a-45.:a-135.)),R=80./(abs(cos(A))+sin(A)),r=abs(a-90.)<.5?72.:R-${ROW.toFixed(1)}/n;return r*vec2(cos(A),sin(A))+vec2(0.,(a<15.||a>165.)?1.45:0.);}
vec4 over(vec4 d,vec3 c,float a){return vec4(mix(d.rgb,c,a/max(a+d.a*(1.-a),1e-4)),a+d.a*(1.-a));}
void main(){vec2 p=vP.xy;float sd=sdTri(p),r=length(p);vec3 INK=vec3(.075,.105,.16);float an=degrees(atan(p.y,p.x)),pd=(80.-abs(p.x)-p.y)*.70710678,a10=clamp(floor(an/10.+.5),1.,17.)*10.;int i=int(a10/10.+.5);
 float row=step(r,49.2);vec2 c=labc(a10,row);float hi=row>.5?uHiI[i]:uHiO[i],lr=length(p-c);vec4 o=vec4(0.);vec2 ps=p;
 float bw=fwidth(r),bd=smoothstep(42.6-bw,42.6+bw,r)*(1.-smoothstep(48.9-bw,48.9+bw,r))*smoothstep(4.6,5.0,p.y);o=over(o,vec3(.878,.910,.200),bd*.78);
 if(lr<4.2&&hi>.003){ps=c+(p-c)/(1.+.26*uPop[i]*(1.-row));o=over(o,vec3(1.),hi*.92*(1.-smoothstep(2.9,3.4,lr)));}
 float m=texture(tMarks,vec2(ps.x/160.+.5,ps.y/80.)).r;vec3 ink=mix(INK,row>.5?BLU:RED,hi*step(lr,3.6));
 if(uUnit>=0.)ink=mix(ink,RED,step(pd,2.3)*step(uUnit+.5,an)*step(an,uSweep+.4));
 o=over(o,ink,m*mix(.92,1.,hi));
 if(uTick>.001){vec2 d=vec2(cos(radians(uN)),sin(radians(uN)));float t=dot(p,d),x=abs(dot(p,vec2(-d.y,d.x))),aa=fwidth(x),R=80./(abs(d.x)+d.y);o=over(o,RED,(1.-smoothstep(.22-aa,.22+aa,x))*step(R-3.2,t)*step(t,R)*uTick);}
 if(uSweepA>.001){float aa=fwidth(r),en=radians(uSweep);float sw=step(0.,an)*(1.-smoothstep(-.15,.15,an-max(uSweep-2.9,0.)));o=over(o,RED,(1.-smoothstep(.55-aa,.55+aa,abs(r-35.5)))*sw*uSweepA);
  if(uSweep>4.){vec2 e=vec2(cos(en),sin(en)),z=p-35.5*e;float al=-dot(z,vec2(-e.y,e.x)),ac=abs(dot(z,e));o=over(o,RED,(1.-smoothstep(-aa,aa,ac-al*.5))*step(0.,al)*(1.-smoothstep(4.4-aa,4.4+aa,al))*uSweepA);}}
 if(uEdge.z>.001){float aa=fwidth(p.y);o=over(o,RED,(1.-smoothstep(1.15-aa,1.15+aa,p.y))*step(uEdge.x,p.x)*step(p.x,uEdge.y)*uEdge.z);}
 {float aa=fwidth(sd);o=over(o,EQT,smoothstep(-uTr-aa,-uTr+aa,sd));}
 oC=vec4(o.rgb,o.a*(1.-smoothstep(-.25,-.05,sd))*uEqOn);}`;
const VS_INK = `#version 300 es
layout(location=0) in vec2 aC; layout(location=1) in vec2 aA; layout(location=2) in vec2 aB; layout(location=3) in vec2 aS; uniform mat4 uVP; uniform float uW; out vec2 vA,vB,vS,vQ; void main(){vA=aA;vB=aB;vS=aS;vec2 d=aS.y>1e-5?(aB-aA)/aS.y:vec2(1,0);float h=uW+.6;vec2 p=(aC.x<0.?aA:aB)+d*aC.x*h+vec2(-d.y,d.x)*aC.y*h;vQ=p;gl_Position=uVP*vec4(p.x,.03,-p.y,1.);}`;
const FS_INK = HEAD + `in vec2 vA,vB,vS,vQ; uniform float uLen,uW,uOp,uGl,uDash; uniform vec3 uC;
void main(){if(uLen<=vS.x+1e-4)discard;float L=min(uLen-vS.x,vS.y);vec2 d=vS.y>1e-5?(vB-vA)/vS.y:vec2(1,0),pa=vQ-vA;float h=clamp(dot(pa,d),0.,L);if(uDash>0.){float q=mod(h,uDash);h=q>uDash*.55?(h-q+(q>uDash*.775?uDash:uDash*.55)):h;h=clamp(h,0.,L);}
 float ds=length(pa-d*h)-uW*(1.+uGl*.5),aa=max(fwidth(ds),.001),a=1.-smoothstep(-aa*.7,aa*.7,ds);if(a<.004)discard;oC=vec4(mix(uC,RED,uGl),a*uOp);}`;
const VS_SEC = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uVP; out vec2 q; void main(){q=vec2(aP.x,-aP.z);gl_Position=uVP*vec4(aP,1.);}`;
const FS_SEC = `#version 300 es
precision highp float; in vec2 q; out vec4 oC; uniform float uA0,uAng,uR,uOp; uniform vec3 uC;
float sect(float b,float a,float w){vec2 p=vec2(q.x*cos(b)+q.y*sin(b),q.y*cos(b)-q.x*sin(b));return smoothstep(0.,w,p.y)*smoothstep(0.,w,p.x*sin(a)-p.y*cos(a));}
void main(){float r=length(q),A=radians(uAng),B=radians(uA0),w=max(fwidth(r),.02),s=uAng<=180.?sect(B,A,w):1.-sect(B+A,6.28318531-A,w);oC=vec4(uC,(1.-smoothstep(uR-w,uR+w,r))*s*uOp);}`;

/* ---------- géométrie ---------- */
const box = (x0, x1, y0, y1, z0, z1) => { const V = [], I = []; const q = (a, b, c, d, n) => { const k = V.length / 6; for (const p of [a, b, c, d]) V.push(...p, ...n); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }; q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]); q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]); return [V, I]; };
function plate() { // triangle 160 x 80 à bords biseautés ; le contour extérieur est exactement le triangle
  const ring = i => { const P = [[-80 + i * 2.4142, i], [80 - i * 2.4142, i], [0, 80 - i * 1.4142]], o = []; P.forEach((p, k) => { const a = P[(k + 2) % 3], n = P[(k + 1) % 3], A = nor([a[0] - p[0], a[1] - p[1], 0]), N = nor([n[0] - p[0], n[1] - p[1], 0]), s = [p[0] + A[0] * 1.2, p[1] + A[1] * 1.2], e = [p[0] + N[0] * 1.2, p[1] + N[1] * 1.2]; for (let t = 0; t <= 1.001; t += .2) o.push([0, 1].map(j => (1 - t) ** 2 * s[j] + 2 * t * (1 - t) * p[j] + t * t * e[j])); }); return o; };
  const L = [[.45, 0, -62], [.13, .13, -38], [0, .45, 0], [0, 1.45, 0], [.13, 1.77, 38], [.45, 1.9, 62]], V = [], I = [], n = ring(0).length;
  for (const [i, z, b] of L) { const R = ring(i); R.forEach((p, k) => { const a = R[(k + n - 1) % n], c = R[(k + 1) % n], t = nor([c[0] - a[0], c[1] - a[1], 0]); V.push(p[0], p[1], z, t[1] * Math.cos(b * D), -t[0] * Math.cos(b * D), Math.sin(b * D)); }); }
  for (let j = 0; j < L.length - 1; j++) for (let k = 0; k < n; k++) { const a = j * n + k, b = j * n + (k + 1) % n; I.push(a, b, b + n, a, b + n, a + n); }
  for (const [z, s] of [[0, -1], [1.9, 1]]) { const R = ring(.45), k0 = V.length / 6; R.forEach(p => V.push(p[0], p[1], z, 0, 0, s)); for (let k = 1; k < n - 1; k++) s > 0 ? I.push(k0, k0 + k, k0 + k + 1) : I.push(k0, k0 + k + 1, k0 + k); }
  return [V, I];
}
function pencil() {
  const L = PEN_LEN, seg = 72, S = [0, .25, .8, 2, 4, 6, 9, 12, 15, 17]; for (let s = 17.4; s < 22.6; s += .4) S.push(s); S.push(24, 60, L - 13, L - 9, L - .7, L - .2, L); const V = [], I = [], k = Math.PI / 3, hex = f => { let d = ((f % k) + k) % k; if (d > k / 2) d -= k; return Math.min(3.5 / Math.cos(d), 3.86); };
  S.forEach((s, i) => { for (let j = 0; j <= seg; j++) { const f = j / seg * Math.PI * 2; let r = Math.min(hex(f), .28 + s * .19); if (i === S.length - 1) r *= .8; else if (i === S.length - 2) r *= .94; if (!i) r = .12; V.push(r * Math.cos(f), r * Math.sin(f), s, 0, 0, 1); } });
  for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const c = V.length / 6, e = (S.length - 1) * (seg + 1); V.push(0, 0, L, 0, 0, 1); for (let j = 0; j < seg; j++) I.push(e + j, e + j + 1, c); return [V, I];
}

/* ---------- moteur ---------- */
export class Scene {
  constructor(canvas) { this.cv = canvas; const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2'); this.S = { L: nor([-.52, .78, -.42]) }; this.ink = {}; }
  async init() {
    const gl = this.gl, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = { l: gl.getUniformLocation(p, a.name), t: a.type, n: a.size }; } gl.useProgram(p); if (u.tMarks) gl.uniform1i(u.tMarks.l, 0); return { p, u }; };
    this.pr = { ground: prog(VS, FS_GROUND), pen: prog(VS, FS_PEN), trait: prog(VS_TRAIT, FS_TRAIT), body: prog(VS, FS_BODY), marks: prog(VS, FS_MARKS), ink: prog(VS_INK, FS_INK), sec: prog(VS_SEC, FS_SEC) };
    const mesh = ([V, I]) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); return { a, n: I.length }; };
    const flat = (x0, x1, z0, z1, y) => [[x0, y, z1, 0, 1, 0, x1, y, z1, 0, 1, 0, x1, y, z0, 0, 1, 0, x0, y, z0, 0, 1, 0], [0, 1, 2, 0, 2, 3]];
    this.m = { table: mesh(flat(-1800, 1900, -1900, 1300, -4)), pad: mesh(box(-128.5, 168.5, -4, 0, -110, 100)), plate: mesh(plate()), pen: mesh(pencil()), marks: mesh([[-80, 0, .1, 0, 0, 1, 80, 0, .1, 0, 0, 1, 80, 80, .1, 0, 0, 1, -80, 80, .1, 0, 0, 1], [0, 1, 2, 0, 2, 3]]), sec: mesh(flat(-40, 40, -40, 40, .015)) };
    const an = gl.getExtension('EXT_texture_filter_anisotropic'), tex = (unit, img, r8) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); r8 ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); if (!r8) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); } };
    this.px = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 5120 ? 32 : 25; const c = drawMarks(this.px); tex(0, c, true); c.width = c.height = 1;
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  // charge (ou remplace) les traits de crayon
  setInk(items) { const gl = this.gl; for (const k in items) { const it = items[k], o = this.ink[k]; if (o) { gl.deleteVertexArray(o.a); gl.deleteBuffer(o.b); gl.deleteBuffer(o.e); } const a = gl.createVertexArray(), b = gl.createBuffer(), e = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, it.data, gl.DYNAMIC_DRAW); [[0, 0], [1, 8], [2, 16], [3, 24]].forEach(([l, of]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 32, of); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, it.idx, gl.DYNAMIC_DRAW); this.ink[k] = { a, b, e, it, n: it.idx.length }; } gl.bindVertexArray(null); }
  use(p, u) { const gl = this.gl; gl.useProgram(p.p); for (const k in u) { const x = p.u[k]; if (!x) continue; const v = u[k]; if (x.t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(x.l, false, v); else if (x.t === gl.FLOAT_VEC3) gl.uniform3fv(x.l, v); else if (x.t === gl.FLOAT_VEC2) gl.uniform2fv(x.l, v); else if (x.n > 1) gl.uniform1fv(x.l, v); else gl.uniform1f(x.l, v); } }
  draw(m) { const gl = this.gl; gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
  // s : état complet de la scène ; vw : zone du canevas en pixels réels [x, y, l, h]
  render(s, cam, vw) {
    const gl = this.gl, E = s.eq, ps = E.y * D, th = E.ti * D, ex = [Math.cos(ps), 0, -Math.sin(ps)], ey = [-Math.cos(th) * Math.sin(ps), Math.sin(th), -Math.cos(th) * Math.cos(ps)], ez = [Math.sin(th) * Math.sin(ps), Math.cos(th), Math.sin(th) * Math.cos(ps)], M = frame(ex, ey, ez, [E.u, E.h + .02, -E.v]); this.eqM = M;
    const pm = o => { const e = o.el * D, a = o.az * D, z = [Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a)], x = nor(cross(Math.abs(z[1]) > .95 ? [1, 0, 0] : [0, 1, 0], z)); return { m: frame(x, cross(z, x), z, [o.u, o.h + .05, -o.v]), t: [o.u, o.h + .05, -o.v], z }; }, P1 = pm(s.p1), P2 = pm(s.p2);
    const U = { uVP: cam.vp, uEye: cam.eye, uL: this.S.L, uEqInv: rigidInv(M), uEqOn: s.eqOn ?? 1, uP1: P1.t, uA1: P1.z, uP2: P2.t, uA2: P2.z, uPL: PEN_LEN, uPX: this.px, uPOn: [1, 1], uTr: 1.9 * 2 * Math.tan(FOV / 2) * cam.p.d / cam.H * (s.thick || 1) }, I4 = frame([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]), pr = this.pr, m = this.m;
    gl.viewport(...vw); gl.enable(gl.SCISSOR_TEST); gl.scissor(...vw); gl.clearColor(.984, .933, .933, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    this.use(pr.ground, { ...U, uM: I4, uPad: 1 }); this.draw(m.pad); this.use(pr.ground, { uPad: 0 }); this.draw(m.table);
    const crayons = () => { for (const [P, c, l] of [[P1, [.082, .329, .722], [.122, .075, .082]], [P2, [.784, .125, .184], [.784, .125, .184]]]) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); this.use(pr.trait, { ...U, uM: P.m }); this.draw(m.pen); gl.disable(gl.CULL_FACE); this.use(pr.pen, { ...U, uM: P.m, uLacq: c, uLead: l }); this.draw(m.pen); } };
    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    for (const x of [s.sec2, s.sec]) if (x && x.op > .003 && x.a > .1) { this.use(pr.sec, { uVP: cam.vp, uA0: x.a0 || 0, uAng: x.a, uR: x.r, uOp: x.op, uC: x.c || [.86, .08, .16] }); this.draw(m.sec); }
    const mm = 2 * Math.tan(FOV / 2) * cam.p.d / cam.H, minW = .74 * mm * (s.thick || 1); this.use(pr.ink, U); // largeur minimale à l'écran
    for (const k of s.order) { const o = this.ink[k], it = o && o.it; if (!it || it.len <= 0 || it.op <= .003) continue; this.use(pr.ink, { uLen: it.len, uW: Math.max(it.w / 2, minW * (it.w / .62)), uOp: it.op, uGl: it.glow, uDash: it.dash, uC: it.color }); this.draw(o); }
    gl.disable(gl.BLEND); gl.depthMask(true); crayons(); gl.enable(gl.BLEND); gl.depthMask(false);
    if ((s.eqOn ?? 1) > .01) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); this.use(pr.body, { ...U, uM: M }); this.draw(m.plate); gl.disable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); this.use(pr.marks, { ...U, uM: M, ...s.hi }); this.draw(m.marks); }
    gl.bindVertexArray(null);
  }
  onPlate(cam, u, v) { const m = this.eqM, p = [0, 1, 2].map(i => m[i] * u + m[4 + i] * v + m[8 + i] * .1 + m[12 + i]); return project(cam, p[0], -p[2], p[1]); }
}
