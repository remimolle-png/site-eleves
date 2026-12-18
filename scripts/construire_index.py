#!/usr/bin/env python3
"""
Parcourt le dossier « cours/ » et fabrique « index-ressources.json »,
la liste de tout ce que le site doit afficher.

Ce script est lancé automatiquement par GitHub à chaque modification.
Tu n'as rien à faire : ajoute simplement tes fichiers dans les dossiers.

Pour tester sur ton ordinateur :  python3 scripts/construire_index.py
"""
import json
import os
import re
import subprocess
import sys
import unicodedata
from datetime import datetime, timezone

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER_COURS = os.path.join(RACINE, "cours")
SORTIE = os.path.join(RACINE, "index-ressources.json")

# Fichiers « techniques » qui ne sont jamais affichés comme ressources.
FICHIERS_IGNORES = {"cours.json", "chapitre.json", "liens.txt", ".ds_store", "thumbs.db", "desktop.ini", ".gitkeep"}

TYPES = {
    "pdf": "pdf",
    "doc": "word", "docx": "word", "odt": "word",
    "ppt": "presentation", "pptx": "presentation", "odp": "presentation", "key": "presentation",
    "xls": "tableur", "xlsx": "tableur", "ods": "tableur", "csv": "tableur",
    "html": "animation", "htm": "animation",
    "png": "image", "jpg": "image", "jpeg": "image", "gif": "image", "svg": "image", "webp": "image",
    "mp4": "video", "webm": "video", "mov": "video",
    "mp3": "audio", "wav": "audio", "m4a": "audio",
    "ggb": "geogebra",
    "hex": "microbit",
    "stl": "3d", "3mf": "3d",
    "zip": "archive",
    "txt": "texte", "md": "texte",
}


def lire_json(chemin):
    try:
        with open(chemin, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}
    except json.JSONDecodeError as e:
        print(f"⚠️  {os.path.relpath(chemin, RACINE)} contient une erreur : {e}", file=sys.stderr)
        return {}


def numero_et_nom(nom):
    """'02-angles-et-segments' -> (2, 'Angles et segments')."""
    m = re.match(r"^(\d+)[\s._-]*(.*)$", nom)
    numero, reste = (int(m.group(1)), m.group(2)) if m else (None, nom)
    return numero, joli_nom(reste or nom)


def joli_nom(texte):
    texte = unicodedata.normalize("NFC", texte)
    texte = re.sub(r"[_-]+", " ", texte).strip()
    texte = re.sub(r"\s+", " ", texte)
    return texte[:1].upper() + texte[1:] if texte else texte


def cache(nom):
    """Les noms qui commencent par « _ » ou « . » sont des brouillons invisibles."""
    return nom.startswith("_") or nom.startswith(".")


def date_git(chemin):
    """Date du dernier ajout/modification du fichier (via l'historique Git)."""
    try:
        sortie = subprocess.run(
            ["git", "log", "-1", "--format=%cI", "--", chemin],
            cwd=RACINE, capture_output=True, text=True, timeout=20,
        ).stdout.strip()
        if sortie:
            return sortie
    except Exception:
        pass
    return datetime.fromtimestamp(os.path.getmtime(chemin), timezone.utc).isoformat()


def url_relative(chemin):
    return os.path.relpath(chemin, RACINE).replace(os.sep, "/")


def lire_liens(chemin):
    """liens.txt : une ligne par lien, au format  Titre | https://adresse"""
    liens = []
    with open(chemin, encoding="utf-8") as f:
        for ligne in f:
            ligne = ligne.strip()
            if not ligne or ligne.startswith("#"):
                continue
            if "|" in ligne:
                titre, url = [x.strip() for x in ligne.split("|", 1)]
            else:
                titre, url = ligne, ligne
            if not re.match(r"^https?://", url):
                print(f"⚠️  Lien ignoré (adresse invalide) dans {url_relative(chemin)} : {ligne}", file=sys.stderr)
                continue
            genre = "video" if re.search(r"youtube\.com|youtu\.be|vimeo\.com", url) else "lien"
            liens.append({"nom": titre, "url": url, "type": genre, "externe": True})
    return liens


def construire_chapitre(dossier, nom_dossier):
    infos = lire_json(os.path.join(dossier, "chapitre.json"))
    numero, titre = numero_et_nom(nom_dossier)
    ressources = []

    for nom in sorted(os.listdir(dossier), key=str.lower):
        chemin = os.path.join(dossier, nom)
        if cache(nom) or nom.lower() in FICHIERS_IGNORES:
            continue

        if os.path.isdir(chemin):
            # Un sous-dossier contenant index.html = une animation en plusieurs fichiers.
            if os.path.isfile(os.path.join(chemin, "index.html")):
                _, joli = numero_et_nom(nom)
                ressources.append({
                    "nom": joli,
                    "url": url_relative(os.path.join(chemin, "index.html")),
                    "type": "animation",
                    "date": date_git(chemin),
                })
            else:
                print(f"ℹ️  Sous-dossier ignoré (pas d'index.html) : {url_relative(chemin)}", file=sys.stderr)
            continue

        base, ext = os.path.splitext(nom)
        ext = ext.lower().lstrip(".")
        _, joli = numero_et_nom(base)
        ressources.append({
            "nom": joli,
            "url": url_relative(chemin),
            "type": TYPES.get(ext, "fichier"),
            "ext": ext,
            "taille": os.path.getsize(chemin),
            "date": date_git(chemin),
        })

    fichier_liens = os.path.join(dossier, "liens.txt")
    if os.path.isfile(fichier_liens):
        for lien in lire_liens(fichier_liens):
            lien["date"] = date_git(fichier_liens)
            ressources.append(lien)

    return {
        "id": nom_dossier,
        "numero": infos.get("numero", numero),
        "titre": infos.get("titre", titre),
        "description": infos.get("description", ""),
        "ressources": ressources,
    }


def construire():
    site = lire_json(os.path.join(RACINE, "site.json"))
    cours_liste = []

    if not os.path.isdir(DOSSIER_COURS):
        sys.exit("Le dossier « cours » est introuvable.")

    for nom_cours in sorted(os.listdir(DOSSIER_COURS), key=str.lower):
        dossier_cours = os.path.join(DOSSIER_COURS, nom_cours)
        if cache(nom_cours) or not os.path.isdir(dossier_cours):
            continue
        infos = lire_json(os.path.join(dossier_cours, "cours.json"))
        _, titre = numero_et_nom(nom_cours)
        chapitres = []
        for nom_chap in sorted(os.listdir(dossier_cours), key=str.lower):
            dossier_chap = os.path.join(dossier_cours, nom_chap)
            if cache(nom_chap) or not os.path.isdir(dossier_chap):
                continue
            chapitres.append(construire_chapitre(dossier_chap, nom_chap))

        cours_liste.append({
            "id": re.sub(r"^\d+[\s._-]*", "", nom_cours) or nom_cours,
            "titre": infos.get("titre", titre),
            "niveau": infos.get("niveau", ""),
            "description": infos.get("description", ""),
            "couleur": infos.get("couleur", ""),
            "icone": infos.get("icone", ""),
            "chapitres": chapitres,
        })

    resultat = {
        "site": site,
        "genere_le": datetime.now(timezone.utc).isoformat(),
        "cours": cours_liste,
    }
    with open(SORTIE, "w", encoding="utf-8") as f:
        json.dump(resultat, f, ensure_ascii=False, indent=1)

    total = sum(len(ch["ressources"]) for c in cours_liste for ch in c["chapitres"])
    print(f"✅ index-ressources.json : {len(cours_liste)} cours, {total} ressources.")


if __name__ == "__main__":
    construire()
