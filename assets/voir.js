/* Montre une animation, une vidéo ou une image du dossier « cours/ ». */
(() => {
  const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search);
  const f = q.get("f") || "", titre = q.get("t") || "Ressource", c = q.get("c") || "";
  document.title = $("#titre").textContent = titre;
  $("#retour").href = "index.html#" + (q.get("r") || (c && !/^maths-/.test(c) ? c : "ressources")).split("/").map(encodeURIComponent).join("/");
  const scene = $("#scene");
  // Sécurité : seulement des fichiers du dossier « cours/ » de ce site.
  if (!/^cours\/[^:\\]+$/.test(f) || f.split("/").includes("..")) {
    const p = document.createElement("p"); p.className = "erreur"; p.textContent = "Ce fichier ne peut pas être affiché."; scene.append(p);
    $("#nouvel").hidden = $("#plein").hidden = true; return;
  }
  const src = f.split("/").map(encodeURIComponent).join("/"), ext = f.split(".").pop().toLowerCase();
  $("#nouvel").href = src;
  let e;
  if (["mp4", "webm", "mov"].includes(ext)) { e = document.createElement("video"); e.controls = e.autoplay = e.playsInline = true; }
  else if (["png", "jpg", "jpeg", "gif", "svg", "webp"].includes(ext)) { e = document.createElement("img"); e.alt = titre; }
  else { e = document.createElement("iframe"); e.title = titre; e.allow = "fullscreen; autoplay"; }
  if (e.tagName !== "IFRAME") scene.classList.add("media");
  e.src = src; scene.append(e);
  $("#plein").onclick = () => (e.requestFullscreen || e.webkitRequestFullscreen || (() => {})).call(e);
})();
