// Animations de l'application, rangées par partie. Fichier fabriqué par animations/integrer.py à partir des animations d'origine.
// id ; p : partie ; t : titre ; monter(boîte, {titre, fermer, son, surSon}) la dessine et rend {fermer, voir, etat}
const CROIX=o=>`<button class="x" data-ret ${o.fermer} aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/></svg></button>`;
const ANIMATIONS=[
{id:'poupees',p:'c1-1',t:'Les poupées des nombres',monter(b,o){
b.innerHTML=`<div class="scn"><header><div class="ti"><h2 id="ft">${o.titre}</h2><button id="po-son" aria-pressed="true" aria-label="Son"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4.500v-15L7 9z" fill="currentColor"/><path class="on" d="M15 8.200a5 5 0 0 1 0 7.600M17.600 5.400a9 9 0 0 1 0 13.200"/><path class="off" d="M15.500 9.200l5.600 5.600M21.100 9.200l-5.600 5.600"/></svg></button><button class="x" data-ret ${o.fermer} aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/></svg></button></div><nav id="po-nav" aria-label="Étapes"></nav></header>
<svg id="po-sc" viewBox="0 0 400 600" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Quatre poupées russes, ℕ, ℤ, ℚ et ℝ, emboîtées les unes dans les autres"></svg>
<div id="po-leg" aria-live="polite"><p id="po-for"></p><p id="po-txt"></p></div>
<div id="po-cmd">
<button id="po-prec" aria-label="Étape précédente"><svg viewBox="0 0 24 24"><path d="M19 5L9 12l10 7zM4.500 5h3v14h-3z"/></svg></button>
<button id="po-jouer"><svg viewBox="0 0 24 24" aria-hidden="true"><path id="po-ic"/></svg><span id="po-mot"></span></button>
<button id="po-suiv" aria-label="Étape suivante"><svg viewBox="0 0 24 24"><path d="M5 5l10 7-10 7zM16.500 5h3v14h-3z"/></svg></button>
</div></div>`;
const $=i=>b.querySelector('#po-'+i),INK='#1f1315',BASE=562;
// ---------- Les poupées, de la plus petite à la plus grande ----------
// h : hauteur ; c : couleur du bois ; f : foulard ; d : intérieur ; n : nombres montrés à l'intérieur [texte, x, y, taille]
const P=[
 {l:'ℕ',h:150,c:'#fff',f:'#c8202f',d:'#fff',ly:-104,ls:33,n:[['0',-25,-46,21],['1',0,-46,21],['7',25,-46,21]]},
 {l:'ℤ',h:266,c:'#ffd43b',f:'#fff',d:'#ffe98f',ly:-217,ls:32,n:[['−6',0,-176,23]]},
 {l:'ℚ',h:384,c:'#1554b8',f:'#ffd43b',d:'#c9dafa',ly:-332,ls:36,n:[['0,7',0,-289,25]]},
 {l:'ℝ',h:504,c:'#c8202f',f:'#fff',d:'#f6cdd1',ly:-450,ls:40,n:[['π',0,-405,31]]}];
const ZOOM=[2.7,1.72,1.27,1.06,1.06];
// Silhouette d'une poupée de hauteur 1, posée en (0,0)
const forme=h=>{const s=v=>v.split(' ').map(a=>/[A-Z]/.test(a)?a:(a*h).toFixed(1)).join(' ');return s('M -.22 0 C -.35 -.1 -.37 -.38 -.255 -.55 C -.215 -.61 -.215 -.65 -.225 -.71 C -.25 -.9 -.13 -1 0 -1 C .13 -1 .25 -.9 .225 -.71 C .215 -.65 .215 -.61 .255 -.55 C .37 -.38 .35 -.1 .22 0 Q 0 .035 -.22 0 Z')};
const COUPE=-.45;
const deco=(p,i)=>{const h=p.h,k=v=>(v*h).toFixed(1),e=(x,y,a,b,s)=>`<ellipse cx="${k(x)}" cy="${k(y)}" rx="${k(a)}" ry="${k(b)}" ${s}/>`,tr=`stroke="${INK}" stroke-width="${k(.009)}"`,
 pois=[[-.17,-.86],[-.12,-.935],[0,-.968],[.12,-.935],[.17,-.86],[-.2,-.77],[.2,-.77]].map(([x,y])=>e(x,y,.013,.013,`fill="${p.c}"`)).join(''),
 fl=[[-.27,-.4],[.27,-.4],[-.285,-.27],[.285,-.27],[-.26,-.13],[.26,-.13]].map(([x,y])=>e(x,y,.017,.017,`fill="${p.f}"`)).join('');
 return `<path d="${forme(h)}" fill="${p.c}"/>
 <clipPath id="po-fo${i}"><rect x="${-h}" y="${-1.1*h}" width="${2*h}" height="${.5*h}"/></clipPath><g clip-path="url(#po-fo${i})"><path d="${forme(h)}" fill="${p.f}"/></g>
 <path d="M${k(-.236)} ${k(-.6)}Q0 ${k(-.53)} ${k(.236)} ${k(-.6)}" fill="${p.f}" ${tr}/>
 ${pois}${fl}
 ${e(0,-.765,.158,.15,`fill="#ffe9da" ${tr}`)}
 <path d="M${k(-.152)} ${k(-.79)}Q${k(-.13)} ${k(-.915)} 0 ${k(-.915)}Q${k(.13)} ${k(-.915)} ${k(.152)} ${k(-.79)}Q${k(.07)} ${k(-.815)} 0 ${k(-.885)}Q${k(-.07)} ${k(-.815)} ${k(-.152)} ${k(-.79)}Z" fill="#5a2c22"/>
 ${e(-.09,-.715,.026,.018,'fill="#f2a3a0"')}${e(.09,-.715,.026,.018,'fill="#f2a3a0"')}
 <g class="yeux">${e(-.058,-.765,.0145,.02,`fill="${INK}"`)}${e(.058,-.765,.0145,.02,`fill="${INK}"`)}</g>
 <path d="M${k(-.036)} ${k(-.703)}Q0 ${k(-.668)} ${k(.036)} ${k(-.703)}" fill="none" stroke="#c8202f" stroke-width="${k(.013)}" stroke-linecap="round"/>
 <path d="M0 ${k(-.59)}L${k(-.075)} ${k(-.545)}L${k(-.05)} ${k(-.62)}ZM0 ${k(-.59)}L${k(.075)} ${k(-.545)}L${k(.05)} ${k(-.62)}Z" fill="${p.f}" ${tr} stroke-linejoin="round"/>${e(0,-.592,.022,.022,`fill="${p.f}" ${tr}`)}
 ${e(0,-.235,.17,.172,`fill="#fff" ${tr}`)}<text x="0" y="${k(-.155)}" font-size="${k(.225)}">${p.l}</text>
 <path d="${forme(h)}" fill="none" stroke="${INK}" stroke-width="${k(.013)}"/>`};
const demi=(p,i,q)=>`<clipPath id="po-${q}${i}"><rect x="${-p.h}" y="${q==='h'?-1.2*p.h:COUPE*p.h}" width="${2*p.h}" height="${q==='h'?(1.2+COUPE)*p.h:p.h}"/></clipPath>`;
$('sc').innerHTML=`<circle cx="200" cy="270" r="205" fill="#ffd43b" opacity=".5"/>
<path d="M-900 640V560Q-300 505 200 500T1300 560V640Z" fill="#9c1522"/><path d="M60 640Q150 560 193 501H207Q250 560 340 640Z" fill="#fff" opacity=".92"/>
<g id="po-cam">${P.map((p,i)=>`<g id="po-A${i}"><path d="${forme(p.h)}" fill="${p.d}" stroke="${INK}" stroke-width="${2.4+i*.3}"/><path class="lu" d="${forme(p.h)}" fill="none" stroke="#1554b8" stroke-width="8" opacity="0"/><text x="0" y="${p.ly}" font-size="${p.ls}">${p.l}</text></g><g id="po-O${i}"><ellipse cx="0" cy="${COUPE*p.h}" rx="${.317*p.h}" ry="${.05*p.h}" fill="#7a4a34" stroke="${INK}" stroke-width="2.500"/></g>`).reverse().join('')}
${P.map((p,i)=>p.n.map((n,j)=>`<g id="po-N${i}${j}"><circle r="${n[3]*(n[0].length>2?1.02:.86)}" cy="${-n[3]*.36}" fill="#fff" stroke="${INK}" stroke-width="2" class="ro"/><text font-size="${n[3]}">${n[0]}</text></g>`).join('')+`<g id="po-F${i}">${demi(p,i,'b')}${demi(p,i,'h')}<g id="po-B${i}"><g clip-path="url(#po-b${i})">${deco(p,i)}</g><path class="cp" d="M${-.32*p.h} ${COUPE*p.h}Q0 ${(COUPE+.05)*p.h} ${.32*p.h} ${COUPE*p.h}" fill="none" stroke="${INK}" stroke-width="${.01*p.h}"/></g><g id="po-H${i}"><g clip-path="url(#po-h${i})">${deco(p,i+'x')}</g></g></g>`).join('')}</g>`;
// ---------- Le scénario : chaque étape a sa durée et ses légendes [début, notation, phrase] ----------
const ET=[
 {n:'ℕ',d:11,c:[[0,'ℕ','Voici la plus petite poupée : l’ensemble des naturels.'],[2.6,'ℕ = {0 ; 1 ; 2 ; 3 ; …}','Elle contient les nombres positifs sans virgule.']]},
 {n:'ℤ',d:15,c:[[0,'−6 ∉ ℕ','Le nombre −6 est négatif : il n’entre pas dans la poupée ℕ.'],[4.8,'−6 ∈ ℤ','Il faut une poupée plus grande : ℤ, l’ensemble des entiers.'],[10,'ℕ ⊂ ℤ','La poupée ℕ est à l’intérieur : tous les naturels sont des entiers.']]},
 {n:'ℚ',d:15.5,c:[[0,'0,7 ∉ ℤ','Le nombre 0,7 s’écrit avec une virgule : il n’entre pas dans la poupée ℤ.'],[4.8,'0,7 ∈ ℚ','Il peut s’écrire sous la forme d’une fraction : ℚ est l’ensemble des rationnels.'],[10,'ℤ ⊂ ℚ','Tous les entiers sont des rationnels.']]},
 {n:'ℝ',d:15.5,c:[[0,'π ∉ ℚ','Le nombre π ne peut pas s’écrire sous la forme d’une fraction.'],[4.8,'π ∈ ℝ','La plus grande poupée contient tous les nombres : ℝ, l’ensemble des réels.'],[10,'ℚ ⊂ ℝ','Tous les rationnels sont des réels.']]},
 {n:'⊂',d:19,c:[[0,'7 ∈ ℕ, 7 ∈ ℤ, 7 ∈ ℚ, 7 ∈ ℝ','Le nombre 7 est dans la poupée ℕ, donc aussi dans toutes les autres.'],[6,'π ∈ ℝ, mais π ∉ ℚ','Le nombre π est seulement dans la plus grande poupée.'],[11,'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ','Chaque ensemble est inclus dans le suivant, comme des poupées russes.']]}];
let s=0;ET.forEach(e=>{e.t=s;s+=e.d});const FIN=s;
// ---------- Le dessin à l'instant t ----------
const C=(x,a,l)=>Math.min(1,Math.max(0,(x-a)/l)),D=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k,saut=x=>4*x*(1-x),dehors=x=>1+2.2*(x-1)**3+1.2*(x-1)**2;
const pose=(id,x,y,k=1,r=0,o=1,ky=k)=>{const e=$(id);e.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${k.toFixed(4)} ${ky.toFixed(4)})`);e.style.opacity=o;e.style.display=o>.001?'':'none'};
const RANG=[[-160,.55],[-86,.42],[12,.39],[128,.37]];             // rangée finale : [x, échelle]
const large=()=>{const s=$('sc');return s.clientWidth/Math.min(s.clientWidth/400,s.clientHeight/600)};   // largeur visible de la scène
function dessine(t){
 const e=ET.findLastIndex(x=>t>=x.t),u=t-ET[e].t,z=mix(ZOOM[Math.max(0,e-1)],ZOOM[e],D(C(u,0,1)))*mix(1,Math.max(1,Math.min(1.45,large()/425)),e===4?D(C(u,11.4,1.5)):0);
 $('cam').setAttribute('transform',`translate(200 ${BASE}) scale(${z.toFixed(4)})`);
 const rang=e===4?C(u,11.4,1.5):0,cache=e===4?D(C(u,10.4,.9)):0;
 P.forEach((p,i)=>{const h=p.h,v=e>i?99:e===i?u:-1;                // v : temps écoulé depuis le début de l'étape de cette poupée
  // position : petit saut quand la poupée suivante arrive, secousse quand un nombre la heurte, puis rangée finale
  let x=0,y=0,k=1,ky=1,r=0;
  if(e<4&&e>0&&i<e){y=-saut(C(u,4.9,1.1))*.5*P[e].h;if(i===e-1||1){const q=C(u,2,.7);r=-Math.sin(q*9.4)*(1-q)*3*(q>0)}}
  if(rang){const q=D(C(u,11.4+.12*(3-i),1.2));x=mix(0,RANG[i][0],q);k=ky=mix(1,RANG[i][1]*[1.18,1.12,1.02,1][i],q);y=-saut(q)*60;const b=C(u,14+.25*i,.6);y-=saut(b)*16}
  if(i===0&&v<99){const q=C(v,0,.9);y=v<0?0:-(1-D(q))*90;ky=1-.12*Math.sin(Math.PI*C(v,.8,.35));k=1+.06*Math.sin(Math.PI*C(v,.8,.35))}
  const ici=v>=0,T0=i?6.7:6.3,arr=i?D(C(v,4.9,.9)):1;               // T0 : la moitié du haut redescend
  const ferme=i?C(v,T0,.8):v<3?1-D(C(v,2.6,.6)):C(v,T0,.7);         // 1 : fermée
  const clac=Math.sin(Math.PI*C(v,T0+.72,.35))*(v<99);
  ky*=1-.05*clac;k*=1+.03*clac;
  const nu=v>=99?1:C(v,i?9.2:7.9,.9),face=ici?Math.max(1-D(nu),cache):0;   // face : opacité de la coque peinte
  pose('A'+i,x,y,k,r,ici&&ferme===1&&v>3?1:0,ky);
  pose('O'+i,x+(1-arr)*-420,y,k,r,ici&&ferme<1&&face>.99?1:0,ky);
  pose('F'+i,x,y,k,r,face,ky);
  pose('B'+i,(1-arr)*-420,0);$('B'+i).querySelector('.cp').style.opacity=ferme<1?1:.55;
  const m=1-(ferme<1?i?D(ferme):ferme:1);pose('H'+i,i?0:m*46,i?-m*(h*1.25):-m*78,1,i?m*8:m*16,i?ferme>0?1:0:1);
  // clin d'œil
  const cl=v>0&&(t%3.1<.13)?.12:1;b.querySelectorAll(`#po-F${i} .yeux`).forEach(g=>g.setAttribute('transform',`translate(0 ${-.765*h*(1-cl)}) scale(1 ${cl})`));
  // les nombres
  p.n.forEach((n,j)=>{const id=`N${i}${j}`,cy=n[2];let nx=n[1],ny=cy,nk=1,no=ici?1:0,nr=0,rond=0;
   if(i===0&&v<99){const q=C(v,3.4+.8*j,.9);nx=mix(190/ZOOM[0]+20,n[1],D(q));ny=mix(-40,cy,q)-saut(q)*95;no=v>3.4+.8*j?1:0;rond=v<6.9?1:1-C(v,7.9,.9)}
   else if(i&&v<99){const w=P[i-1].h*.33+n[3]*.95,bord=230/ZOOM[i],loin=Math.min(bord-n[3]*.9,w+30),sol=-n[3]*.5;   // il arrive, se cogne, recule et attend
    if(v<2){const q=C(v,1,1);nx=mix(bord+40,w,q*q);ny=sol-Math.abs(Math.sin(q*9.42))*24;no=v>1?1:0}
    else if(v<5.9){const q=C(v,2,.6);nx=mix(w,loin,D(q));ny=sol-saut(q)*26;nr=Math.sin(q*6.28)*18}
    else{const q=C(v,5.9,.9);nx=mix(loin,n[1],q*q);ny=mix(sol,cy,1-(1-q)**4)-saut(q)*45}
    rond=v<9?1:1-C(v,9.2,.9)}
   if(e===4){const q=(i===0&&j===2)?Math.sin(Math.PI*C(u,.5,.7)):i===3?Math.sin(Math.PI*C(u,6.2,.7)):0;nk=1+.45*q;no=cache>.98?0:1}
   pose(id,x*0+nx,ny+(e<4&&e>0&&i<e?y:0),nk,nr,no);$(id).querySelector('.ro').style.opacity=rond});
  // étape finale : les poupées qui contiennent le nombre s'éclairent
  const lu=e===4?Math.max(C(u,1+.9*i,.4)*(1-C(u,5.4,.5)),i===3?C(u,6.7,.4)*(1-C(u,10.2,.5)):0):0;
  $('A'+i).querySelector('.lu').style.opacity=lu;
 });
 const l=ET[e].c.findLast(c=>u>=c[0]);if($('txt').textContent!==l[2]){$('for').textContent=l[1];$('txt').textContent=l[2];$('for').className=l[1].length>22?'lg':''}
 $('nav').querySelectorAll('button').forEach((b,i)=>{b.className=i<=e?'vu':'';i===e?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
 $('nav').querySelectorAll('i').forEach((b,i)=>b.style.setProperty('--k',100*C(t,ET[i].t,ET[i].d)+'%'));
}
// ---------- Les bruitages, fabriqués par le navigateur ; une note par poupée : plus elle est grande, plus la note est grave ----------
const NOTE=[783.99,659.26,523.25,392];
const onde=(c,o,a,f,g,d,v,type='sine')=>{const s=c.createOscillator(),k=c.createGain();s.type=type;s.frequency.setValueAtTime(f,a);s.frequency.exponentialRampToValueAtTime(g,a+d);k.gain.setValueAtTime(.0001,a);k.gain.exponentialRampToValueAtTime(v,a+.006);k.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(k).connect(o);s.start(a);s.stop(a+d+.02)};
const souffle=(c,o,a,d,v,f,g)=>{const n=Math.ceil(d*c.sampleRate),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=c.createBufferSource(),q=c.createBiquadFilter(),k=c.createGain();s.buffer=b;q.type='bandpass';q.Q.value=1.2;q.frequency.setValueAtTime(f,a);q.frequency.exponentialRampToValueAtTime(g,a+d);k.gain.setValueAtTime(.0001,a);k.gain.linearRampToValueAtTime(v,a+d*.45);k.gain.linearRampToValueAtTime(.0001,a+d);s.connect(q).connect(k).connect(o);s.start(a)};
const B={
 tic:(c,o,a)=>onde(c,o,a,520,300,.07,.22,'triangle'),
 toc:(c,o,a)=>{onde(c,o,a,330,150,.16,.6,'triangle');onde(c,o,a,900,420,.05,.25,'square')},
 pop:(c,o,a,n=0)=>onde(c,o,a,380*2**(n/6),820*2**(n/6),.11,.4),
 pose:(c,o,a)=>{onde(c,o,a,170,70,.22,.7);onde(c,o,a,420,190,.06,.2,'triangle')},
 clac:(c,o,a)=>{onde(c,o,a,1150,520,.045,.35,'triangle');onde(c,o,a+.055,760,260,.09,.6,'triangle');onde(c,o,a+.055,190,80,.2,.6)},
 glisse:(c,o,a,d=.8)=>souffle(c,o,a,d,.3,350,1100),
 note:(c,o,a,i)=>{onde(c,o,a,NOTE[i],NOTE[i],1.3,.3);onde(c,o,a,NOTE[i]*2,NOTE[i]*2,.6,.09);onde(c,o,a,NOTE[i]*4,NOTE[i]*4,.18,.04)}};
const EV=[];                                          // [instant, bruit, réglage]
const ev=(e,u,...b)=>EV.push([ET[e].t+u,...b]);
ev(0,.85,'pose');ev(0,2.6,'pop');[0,1,2].forEach(j=>ev(0,4.2+.8*j,'pop',2*j));ev(0,6.95,'clac');ev(0,7.9,'note',0);
[1,2,3].forEach(e=>{ev(e,1.33,'tic');ev(e,1.67,'tic');ev(e,1.98,'toc');ev(e,4.9,'glisse');ev(e,5.95,'pose');ev(e,6.75,'pop',2);ev(e,7.42,'clac');for(let i=0;i<=e;i++)ev(e,9.2+.16*i,'note',i)});
[0,1,2,3].forEach(i=>{ev(4,1+.9*i,'note',i);ev(4,12.55+.12*(3-i),'pose');ev(4,14+.25*i,'note',3-i)});ev(4,6.7,'note',3);ev(4,11.4,'glisse',1);
let ctx=null,sortie,son=o.son!==false;$('son').setAttribute('aria-pressed',son);
const reveil=()=>{if(!ctx)try{if(navigator.audioSession)navigator.audioSession.type='playback';ctx=new(window.AudioContext||webkitAudioContext)();sortie=ctx.createDynamicsCompressor();sortie.connect(ctx.destination)}catch(e){return}if(ctx.state!=='running')ctx.resume().catch(()=>{})};
const bruits=(a,b)=>{if(son&&ctx?.state==='running')EV.forEach(([x,n,r])=>{if(x>a&&x<=b)B[n](ctx,sortie,ctx.currentTime+.01,r)})};
$('son').onclick=()=>{son=!son;$('son').setAttribute('aria-pressed',son);o.surSon?.(son);if(son)reveil()};
// ---------- Lecture ----------
$('nav').innerHTML=ET.map((e,i)=>`${i?'<i></i>':''}<button data-i="${i}" aria-label="${i<4?`Étape ${i+1} : l’ensemble ${e.n}`:'Étape 5 : les inclusions'}">${e.n}</button>`).join('');
let t=0,joue=false,der=0;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bouton=()=>{const f=t>=FIN;$('ic').setAttribute('d',f?'M12 5V1L6 6.500 12 12V8a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z':joue?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4.500l12 7.500-12 7.500z');$('mot').textContent=f?'Revoir':joue?'Pause':'Lire'};
const pas=n=>{if(!joue)return;const av=t;t=Math.min(FIN,t+Math.max(0,Math.min(.1,(n-der)/1000)));der=n;bruits(av,t);dessine(Math.min(t,FIN-.001));if(t>=FIN){joue=false;bouton()}else requestAnimationFrame(pas)};
let debut=true;
const lire=()=>{reveil();if(t>=FIN||debut)t=0;debut=false;joue=true;der=performance.now();bouton();requestAnimationFrame(pas)};
const bascule=()=>{if(joue){joue=false;bouton()}else lire()};
const aller=i=>{debut=false;i=Math.max(0,Math.min(4,i));t=calme?ET[i].t+ET[i].d-.01:ET[i].t;dessine(t);if(!joue&&!calme)lire();else bouton()};
const etape=()=>ET.findLastIndex(x=>t>=x.t);
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)aller(+b.dataset.i)};
$('jouer').onclick=$('sc').onclick=bascule;
$('suiv').onclick=()=>aller(etape()+1);$('prec').onclick=()=>{const e=etape();aller(!calme&&t-ET[e].t>2?e:e-1)};
b.onkeydown=(e=>{if(e.key==='ArrowRight')$('suiv').click();if(e.key==='ArrowLeft')$('prec').click();if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();bascule()}});
const vis=()=>{der=performance.now()};document.addEventListener('visibilitychange',vis);
t=1.5;dessine(t);bouton();                             // au départ, la première poupée attend : le son ne peut démarrer qu'après un appui
return{fermer(){joue=false;document.removeEventListener('visibilitychange',vis);b.onkeydown=null;if(ctx){ctx.close().catch(()=>{});try{navigator.audioSession.type='auto'}catch(e){}}},voir(x){joue=false;debut=false;t=x;dessine(x);bouton()},etat:()=>({t,joue,FIN,son,ctx:ctx?.state||null})};
}},
{id:'angle',p:'c2-4',t:'Tracer un angle',monter(b,o){
// une page à part, dans le dossier angle/ : le film, sa voix et ses commandes ; ici, le titre, le son et la fermeture
b.innerHTML=`<div class="scn cad"><header><div class="ti"><h2 id="ft">${o.titre}</h2><button class="son" aria-pressed="${o.son!==false}" aria-label="Son"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4.500v-15L7 9z" fill="currentColor"/><path class="on" d="M15 8.200a5 5 0 0 1 0 7.600M17.600 5.400a9 9 0 0 1 0 13.200"/><path class="off" d="M15.500 9.200l5.600 5.600M21.100 9.200l-5.600 5.600"/></svg></button>${CROIX(o)}</div></header></div>`;
const c=b.firstElementChild,f=document.createElement('iframe'),m=document.createElement('i'),s=b.querySelector('.son'),R=document.documentElement;let son=o.son!==false;
m.style.cssText='position:absolute;height:var(--b)';c.append(m);const bas=m.offsetHeight;m.remove();
f.title=o.titre;f.allow='autoplay';f.name=JSON.stringify({son,bas,an:R.dataset.an||'',theme:R.dataset.mode||R.dataset.theme||''});f.src='angle/index.html';c.append(f);
s.onclick=()=>{son=!son;s.setAttribute('aria-pressed',son);o.surSon?.(son);f.contentWindow?.postMessage({son},'*')};
const recu=e=>{if(e.source===f.contentWindow&&e.data?.anim==='fermer')b.querySelector('.x')?.click()};addEventListener('message',recu);
return{fermer(){removeEventListener('message',recu);f.remove();try{navigator.audioSession.type='auto'}catch(e){}},voir(){},etat:()=>({bas,son,cadre:f})}}}];
