/* Le lien entre « Maths en chemin » et tes dossiers « cours/ » (voir LISEZMOI.md).
   Il lit index-ressources.json, fabriqué par GitHub à chaque modification. */
const SITE = (() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cle = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/<[^>]*>/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const LIBELLES = {
    pdf: "PDF", word: "Document Word", presentation: "Présentation", tableur: "Tableur", animation: "Animation", video: "Vidéo",
    image: "Image", lien: "Lien", geogebra: "Fichier GeoGebra", microbit: "Programme micro:bit", "3d": "Modèle 3D", audio: "Audio",
    archive: "Archive ZIP", texte: "Texte", fichier: "Fichier"
  };
  const DESSINS = {
    feuille: '<path d="M14 3H6.200v18h11.600V6.800zM14 3v3.800h3.800M9.300 11.500h5.400M9.300 14.500h5.400M9.300 17.500h3"/>',
    lecture: '<path d="M8.500 6l9.500 6-9.500 6z"/>',
    lien: '<path d="M10 14a4 4 0 0 0 5.660 0l3-3a4 4 0 0 0-5.660-5.660l-1 1"/><path d="M14 10a4 4 0 0 0-5.660 0l-3 3a4 4 0 0 0 5.660 5.660l1-1"/>',
    image: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M20 16l-4.500-4.500L7 19"/><circle cx="8.500" cy="9.700" r="1.300"/>',
    telecharger: '<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>'
  };
  const dessin = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${DESSINS[n]}</svg>`;
  const taille = (o) => !o ? "" : o < 1048576 ? Math.max(1, Math.round(o / 1024)) + "\u00a0Ko" : (o / 1048576).toFixed(1).replace(".", ",") + "\u00a0Mo";
  const adresse = (u) => u.split("/").map(encodeURIComponent).join("/");
  const S = { d: { site: {}, cours: [] }, esc, cle };

  const estMaths = (c) => c.icone === "maths" || /^math/.test(cle(c.titre));
  S.maths = (a) => S.d.cours.find((c) => estMaths(c) && cle(c.niveau) === "s" + a);
  S.autres = () => S.d.cours.filter((c) => !estMaths(c));
  S.ICONE = '<rect x="3" y="4.500" width="18" height="12" rx="2"/><path d="M8.500 20h7M12 16.500V20"/>';
  S.CHERCHE = '<input class="cher" id="cherche" type="search" placeholder="Chercher une ressource" aria-label="Chercher une ressource" autocomplete="off">';

  const nouveau = (r) => { const j = S.d.site?.jours_nouveau ?? 10; return r.date && j && (Date.now() - new Date(r.date)) / 864e5 <= j; };

  /* retour : l'endroit où revenir après avoir vu le fichier */
  S.liste = (l, retour) => !l.length ? "" : `<div class="gr"><b aria-hidden="true">${dessin("feuille")}</b><div>${l.map((r) => {
    let href = adresse(r.url), attrs = 'target="_blank" rel="noopener"', d = "feuille", fait = "";
    if (r.externe) { href = r.url; d = r.type === "video" ? "lecture" : "lien"; fait = "nouvel onglet"; }
    else if (["animation", "video", "image"].includes(r.type)) {
      href = "voir.html?" + new URLSearchParams({ f: r.url, t: r.nom, r: retour }); attrs = ""; d = r.type === "image" ? "image" : "lecture";
    } else if (!["pdf", "audio", "texte"].includes(r.type)) { attrs = "download"; d = "telecharger"; fait = "téléchargement"; }
    const infos = [LIBELLES[r.type] || "Fichier", taille(r.taille), fait].filter(Boolean).join(" · ");
    return `<a href="${esc(href)}" ${attrs}><span class="tu ${d === "lecture" ? "vid" : ""}">${dessin(d)}</span><span>${esc(r.nom)}${nouveau(r) ? '<span class="neuf">Nouveau</span>' : ""}<small>${esc(infos)}</small></span></a>`;
  }).join("")}</div></div>`;

  /* Si la liste ne répond pas, les exercices et les synthèses marchent quand même. */
  S.pret = Promise.race([
    fetch("index-ressources.json", { cache: "no-cache" }).then((r) => r.ok ? r.json() : Promise.reject()).then((d) => { S.d = d; }),
    new Promise((ok) => setTimeout(ok, 4000))
  ]).catch(() => {});
  return S;
})();
