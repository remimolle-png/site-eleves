/* Les ressources de Monsieur Molle — affichage du site.
   Tu n'as normalement pas besoin de modifier ce fichier :
   le contenu vient des dossiers « cours/ » (voir LISEZMOI.md). */
(function () {
  "use strict";

  const ICONES = {
    pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    word: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m8.5 12 1.2 5 1.3-3.5 1.3 3.5 1.2-5"/>',
    presentation: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/><path d="M8 12V9M12 12V7M16 12v-2"/>',
    tableur: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    animation: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 5 3-5 3z"/>',
    video: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
    lien: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
    geogebra: '<ellipse cx="12" cy="12" rx="8" ry="6.5"/><circle cx="12" cy="5.5" r="1.6" fill="currentColor"/><circle cx="4.6" cy="10" r="1.6" fill="currentColor"/><circle cx="19.4" cy="10" r="1.6" fill="currentColor"/><circle cx="7.5" cy="17.5" r="1.6" fill="currentColor"/><circle cx="16.5" cy="17.5" r="1.6" fill="currentColor"/>',
    microbit: '<rect x="2" y="6" width="20" height="12" rx="3"/><circle cx="8" cy="12" r="1.5" fill="currentColor"/><circle cx="16" cy="12" r="1.5" fill="currentColor"/>',
    "3d": '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5"/>',
    audio: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
    texte: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 12h6M9 16h6"/>',
    fichier: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    maths: '<path d="M4 7h6M7 4v6M14 7h6M5 15l4 4M9 15l-4 4M14 16h6M14 19h6"/>',
    numerique: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M9 9l-2 1.5L9 12M15 9l2 1.5-2 1.5"/>',
    loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    retour: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    plein: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    nouvel: '<path d="M14 3h7v7M10 14 21 3M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>'
  };
  const svg = (nom, cls) => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom] || ICONES.fichier}</svg>`;

  const LIBELLES = {
    pdf: "PDF", word: "Document Word", presentation: "Présentation", tableur: "Tableur",
    animation: "Animation", video: "Vidéo", image: "Image", lien: "Lien", geogebra: "Fichier GeoGebra",
    microbit: "Programme micro:bit", "3d": "Modèle 3D", audio: "Audio", archive: "Archive ZIP",
    texte: "Texte", fichier: "Fichier"
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const normal = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const $ = (sel) => document.querySelector(sel);
  const encoder = (chemin) => chemin.split("/").map(encodeURIComponent).join("/");
  const params = new URLSearchParams(location.search);

  function taille(o) {
    if (!o && o !== 0) return "";
    if (o < 1024) return o + " o";
    if (o < 1048576) return Math.round(o / 1024) + " Ko";
    return (o / 1048576).toFixed(1).replace(".", ",") + " Mo";
  }
  function dateCourte(iso) {
    try { return new Date(iso).toLocaleDateString("fr-BE", { day: "numeric", month: "long" }); } catch (e) { return ""; }
  }

  async function chargerIndex() {
    const rep = await fetch("index-ressources.json", { cache: "no-cache" });
    if (!rep.ok) throw new Error("index introuvable");
    return rep.json();
  }

  function entete(site) {
    const t = site.titre || "Ressources";
    const lettre = (t.match(/[A-ZÀ-Ý]/g) || ["R"]).pop();
    return `<div class="entete-int"><a class="marque" href="index.html"><span class="logo">${esc(lettre)}</span><span class="marque-texte"><strong>${esc(t)}</strong><span>${esc(site.sous_titre || "")}</span></span></a></div>`;
  }

  /* Comment s'ouvre chaque ressource */
  function lienRessource(r, cours) {
    if (r.externe) return { href: r.url, attrs: 'target="_blank" rel="noopener"', action: "Ouvrir" };
    if (["animation", "video", "image"].includes(r.type)) {
      const q = new URLSearchParams({ f: r.url, t: r.nom });
      if (cours) q.set("c", cours.id);
      return { href: "voir.html?" + q.toString(), attrs: "", action: r.type === "animation" ? "Lancer" : "Voir" };
    }
    if (r.type === "pdf" || r.type === "audio" || r.type === "texte") return { href: encoder(r.url), attrs: 'target="_blank" rel="noopener"', action: "Ouvrir" };
    return { href: encoder(r.url), attrs: "download", action: "Télécharger" };
  }

  function estNouveau(r, site) {
    const jours = site.jours_nouveau ?? 10;
    if (!r.date || !jours) return false;
    return (Date.now() - new Date(r.date).getTime()) / 86400000 <= jours;
  }

  function htmlRessource(r, cours, site, lieu) {
    const l = lienRessource(r, cours);
    const infos = [LIBELLES[r.type] || "Fichier"];
    if (r.taille) infos.push(taille(r.taille));
    if (r.date && !r.externe) infos.push("ajouté le " + dateCourte(r.date));
    const recherche = normal(r.nom + " " + (LIBELLES[r.type] || ""));
    return `<li class="ressource t-${esc(r.type)}" data-recherche="${esc(recherche)}">
      <a href="${esc(l.href)}" ${l.attrs}>
        <span class="ico">${svg(r.type)}</span>
        <span class="r-texte">
          <span class="r-nom">${esc(r.nom)}${estNouveau(r, site) ? '<span class="nouveau">Nouveau</span>' : ""}</span>
          ${lieu ? `<span class="r-lieu">${esc(lieu)}</span><br>` : ""}
          <span class="r-info">${esc(infos.join(" · "))}</span>
        </span>
        <span class="r-action">${l.action}${r.externe ? " ↗" : ""}</span>
      </a></li>`;
  }

  const nbRessources = (c) => c.chapitres.reduce((n, ch) => n + ch.ressources.length, 0);
  const nomCours = (c) => c.titre + (c.niveau ? " " + c.niveau : "");

  /* ================= ACCUEIL ================= */
  function pageAccueil(data) {
    const site = data.site || {};
    document.title = site.titre || "Ressources";
    $("#entete").innerHTML = entete(site) + `<div class="hero"><h1>Bonjour&nbsp;!</h1><p>${esc(site.message || "")}</p></div>`;

    const cartes = data.cours.map((c) => `
      <a class="carte-cours" href="cours.html?c=${encodeURIComponent(c.id)}" style="--c:${esc(c.couleur || "var(--accent)")}">
        <div class="bandeau">${svg(c.icone || "fichier", "deco")}<h2>${esc(c.titre)}</h2>${c.niveau ? `<span class="badge-niveau">${esc(c.niveau)}</span>` : ""}</div>
        <div class="corps"><p>${esc(c.description)}</p>
          <div class="stats"><span><i></i>${c.chapitres.length} chapitre${c.chapitres.length > 1 ? "s" : ""}</span><span><i></i>${nbRessources(c)} ressource${nbRessources(c) > 1 ? "s" : ""}</span></div>
        </div>
      </a>`).join("");
    $("#contenu").innerHTML = barreRecherche("Chercher une fiche, une animation, un chapitre…") +
      `<div class="grille-cours" id="grille">${cartes}</div><section class="resultats" id="resultats" hidden></section>`;

    const tout = [];
    data.cours.forEach((c) => c.chapitres.forEach((ch) => ch.ressources.forEach((r) => tout.push({ r, c, ch }))));
    $("#cherche").addEventListener("input", (e) => {
      const q = normal(e.target.value.trim());
      const res = $("#resultats");
      if (!q) { res.hidden = true; $("#grille").hidden = false; return; }
      const mots = q.split(/\s+/);
      const trouves = tout.filter(({ r, c, ch }) => {
        const texte = normal([r.nom, LIBELLES[r.type], ch.titre, nomCours(c)].join(" "));
        return mots.every((m) => texte.includes(m));
      });
      $("#grille").hidden = true;
      res.hidden = false;
      res.innerHTML = trouves.length
        ? `<h2>${trouves.length} résultat${trouves.length > 1 ? "s" : ""}</h2><ul class="ressources">${trouves.slice(0, 80).map(({ r, c, ch }) => htmlRessource(r, c, site, nomCours(c) + " — " + ch.titre)).join("")}</ul>`
        : `<h2>Aucun résultat</h2><p>Essaie avec un autre mot.</p>`;
    });
  }

  function barreRecherche(placeholder) {
    return `<div class="recherche">${svg("loupe")}<input id="cherche" type="search" placeholder="${esc(placeholder)}" aria-label="Rechercher" autocomplete="off"></div>`;
  }

  /* ================= PAGE D'UN COURS ================= */
  function pageCours(data) {
    const site = data.site || {};
    const cours = data.cours.find((c) => c.id === params.get("c"));
    if (!cours) { location.replace("index.html"); return; }
    document.title = nomCours(cours) + " — " + (site.titre || "Ressources");
    if (cours.couleur) document.documentElement.style.setProperty("--accent", cours.couleur);

    $("#entete").innerHTML = entete(site) + `<div class="hero"><a class="fil" href="index.html">${svg("retour")} Tous les cours</a><h1>${esc(cours.titre)}${cours.niveau ? " " + esc(cours.niveau) : ""}</h1><p>${esc(cours.description)}</p></div>`;

    // Chapitre ouvert par défaut : celui qui contient la ressource la plus récente.
    let recent = null, dateMax = 0;
    cours.chapitres.forEach((ch) => ch.ressources.forEach((r) => { const d = new Date(r.date || 0).getTime(); if (d > dateMax) { dateMax = d; recent = ch.id; } }));
    const cible = decodeURIComponent(location.hash.slice(1));

    const chapitres = cours.chapitres.map((ch) => {
      const num = ch.numero != null ? ch.numero : "•";
      const n = ch.ressources.length;
      const ouvert = cible ? cible === ch.id : ch.id === recent;
      return `<details class="chapitre" id="${esc(ch.id)}" ${ouvert ? "open" : ""} data-titre="${esc(normal(ch.titre))}">
        <summary><span class="num-chap">${esc(num)}</span>
          <span class="titre-chap"><h2>${esc(ch.titre)}</h2>${ch.description ? `<p>${esc(ch.description)}</p>` : ""}</span>
          <span class="compte">${n} ressource${n > 1 ? "s" : ""}</span>${svg("chevron", "chevron")}</summary>
        ${n ? `<ul class="ressources">${ch.ressources.map((r) => htmlRessource(r, cours, site)).join("")}</ul>` : `<p class="vide">Bientôt des ressources ici.</p>`}
      </details>`;
    }).join("");

    const sommaire = cours.chapitres.length > 2
      ? `<nav class="sommaire" aria-label="Chapitres">${cours.chapitres.map((ch) => `<a href="#${encodeURIComponent(ch.id)}">${ch.numero != null ? esc(ch.numero) + ". " : ""}${esc(ch.titre)}</a>`).join("")}</nav>` : "";

    $("#contenu").innerHTML = barreRecherche("Chercher dans " + nomCours(cours) + "…") + sommaire +
      (chapitres || `<p class="vide">Aucun chapitre pour l'instant.</p>`) + `<p id="aucun" class="vide" hidden>Aucun résultat.</p>`;

    document.querySelectorAll(".sommaire a").forEach((a) => a.addEventListener("click", () => {
      const d = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
      if (d) d.open = true;
    }));

    const etatsInitiaux = new Map();
    document.querySelectorAll(".chapitre").forEach((d) => etatsInitiaux.set(d, d.open));
    $("#cherche").addEventListener("input", (e) => {
      const mots = normal(e.target.value.trim()).split(/\s+/).filter(Boolean);
      let total = 0;
      document.querySelectorAll(".chapitre").forEach((d) => {
        if (!mots.length) {
          d.hidden = false; d.open = etatsInitiaux.get(d);
          d.querySelectorAll(".ressource").forEach((li) => (li.hidden = false));
          return;
        }
        const titreOk = mots.every((m) => d.dataset.titre.includes(m));
        let visibles = 0;
        d.querySelectorAll(".ressource").forEach((li) => {
          const ok = titreOk || mots.every((m) => (li.dataset.recherche + " " + d.dataset.titre).includes(m));
          li.hidden = !ok; if (ok) visibles++;
        });
        d.hidden = !(visibles || titreOk);
        d.open = visibles > 0;
        total += visibles + (titreOk && !visibles ? 1 : 0);
      });
      $("#aucun").hidden = !mots.length || total > 0;
    });
  }

  /* ================= VISIONNEUSE ================= */
  function pageVoir() {
    const f = params.get("f") || "";
    const titre = params.get("t") || "Ressource";
    const c = params.get("c");
    document.title = titre;
    $("#titre").textContent = titre;
    $("#retour").href = c ? "cours.html?c=" + encodeURIComponent(c) : "index.html";

    // Sécurité : on n'affiche que des fichiers du dossier « cours/ » de ce site.
    const valide = /^cours\/[^:\\]+$/.test(f) && !f.split("/").includes("..");
    const scene = $("#scene");
    if (!valide) { scene.innerHTML = '<p class="erreur">Ce fichier ne peut pas être affiché.</p>'; return; }

    $("#nouvel").href = encoder(f);
    const src = encoder(f);
    const ext = f.split(".").pop().toLowerCase();
    if (["mp4", "webm", "mov"].includes(ext)) {
      scene.classList.add("media");
      scene.innerHTML = `<video src="${esc(src)}" controls playsinline autoplay></video>`;
    } else if (["png", "jpg", "jpeg", "gif", "svg", "webp"].includes(ext)) {
      scene.classList.add("media");
      scene.innerHTML = `<img src="${esc(src)}" alt="${esc(titre)}">`;
    } else {
      scene.innerHTML = `<iframe src="${esc(src)}" title="${esc(titre)}" allow="fullscreen; autoplay" allowfullscreen></iframe>`;
    }
    $("#plein").addEventListener("click", () => {
      const el = scene.firstElementChild || scene;
      (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el);
    });
  }

  /* ================= DÉMARRAGE ================= */
  const page = document.body.dataset.page;
  if (page === "voir") { pageVoir(); return; }
  chargerIndex()
    .then((data) => (page === "cours" ? pageCours(data) : pageAccueil(data)))
    .catch(() => {
      $("#contenu").innerHTML = '<p class="vide" style="margin-top:30px">Le site est en cours de mise à jour. Réessaie dans une minute.</p>';
    });
  const an = $("#annee"); if (an) an.textContent = new Date().getFullYear();
})();
