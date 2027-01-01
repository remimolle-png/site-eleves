# Les ressources de Monsieur Molle — mode d'emploi

Le site se met à jour **tout seul** : tu ajoutes un fichier dans le dossier d'un chapitre,
GitHub reconstruit le site, et le fichier apparaît chez les élèves 1 à 2 minutes plus tard.

---

## Le site et l'application

Le site a la même disposition que **Maths en chemin** : le chemin et ses exercices, et les ressources.
Sur un écran large, la partie ou la synthèse choisie s'affiche à droite, et chaque synthèse peut être imprimée. Les élèves sans téléphone ni tablette travaillent donc comme les autres, sur un ordinateur.

- Tes fichiers de maths apparaissent dans **Ressources**, sous les synthèses du chapitre qui porte **le même titre**
  que dans l'application (`titre` dans `chapitre.json`). Un chapitre au titre différent est ajouté à la fin de la liste.
- Un cours de maths sans chapitre dans l'application (S2 pour l'instant) a quand même son année et ses fichiers.
- Un cours qui n'est pas de maths (un dossier de plus dans `cours/`) reçoit son propre onglet en bas du site.
- Outils de l'enseignant : ajoute `?enseignant` à l'adresse du site ; `?enseignant=non` les cache.
- Quand les exercices de l'application changent, remplace ici `exercices.js`, `animations.js` et `angle/` par les nouveaux.
  Ne remplace pas `index.html` par celui de l'application : celui du site contient en plus tes fichiers.

---

## 1. Mettre le site en ligne (une seule fois, ~10 minutes)

1. Crée un compte gratuit sur **github.com** (si tu n'en as pas encore).
   Ton nom d'utilisateur apparaîtra dans l'adresse du site : choisis-le bien
   (ex. `monsieur-molle` → `https://monsieur-molle.github.io/ressources`).
2. Installe **GitHub Desktop** (desktop.github.com) et connecte-toi avec ce compte.
3. Place le dossier `site-eleves` où tu veux le garder sur ton Mac
   (renomme-le `ressources` si tu veux : ce nom fera partie de l'adresse du site).
4. Dans GitHub Desktop : **File → Add Local Repository…** → choisis le dossier.
   Il te dit que ce n'est pas encore un dépôt : clique **create a repository** → **Create Repository**.
5. Clique **Publish repository**. ⚠️ **Décoche « Keep this code private »**
   (GitHub Pages gratuit demande un dépôt public) → **Publish Repository**.
6. Sur github.com, ouvre ton dépôt → **Settings** → **Pages** (menu de gauche).
   Dans *Build and deployment* → *Source*, choisis **GitHub Actions**.
7. Onglet **Actions** → « Publier le site » → **Run workflow**.
   Quand la pastille devient verte ✅ (environ 1 minute), le site est en ligne.
   L'adresse est affichée dans **Settings → Pages** (« Your site is live at… »).

Donne cette adresse aux élèves (ou fais-en un QR code pour la classe).

> Si « Publier le site » n'apparaît pas dans l'onglet Actions, c'est que le dossier
> caché `.github` n'a pas été envoyé. Sur github.com : **Add file → Create new file**,
> tape comme nom `.github/workflows/publier.yml`, colle le contenu du fichier
> `scripts/publier.yml`, puis **Commit changes**.

---

## 2. Ajouter une ressource

### Le plus simple : depuis le site github.com
1. Ouvre ton dépôt → dossier `cours` → le cours → le chapitre.
2. **Add file** → **Upload files** → glisse ton fichier → **Commit changes**.

C'est tout. 1 à 2 minutes plus tard, il est sur le site, avec l'étiquette **Nouveau**
pendant 10 jours.

### Depuis ton Mac, avec GitHub Desktop
Ton dossier `site-eleves` est maintenant relié au site : glisse tes fichiers dans le bon
dossier de chapitre avec le Finder, puis dans GitHub Desktop écris un petit résumé
(ex. « Ajout fiche angles »), clique **Commit to main** puis **Push origin**.
Pratique pour ajouter beaucoup de fichiers d'un coup.

---

## 3. Comment le site lit tes dossiers

```
cours/
  1-maths-s1/                     ← un cours (le chiffre fixe l'ordre)
    cours.json                    ← titre, niveau, description, couleur
    02-angles-et-segments/        ← un chapitre (le chiffre = n° du chapitre)
      chapitre.json               ← (facultatif) titre exact et description
      01 Syllabus.pdf             ← une ressource
      02 Exercices.docx
      Nature d'un angle.html      ← une animation
      Rapporteur/index.html       ← une animation en plusieurs fichiers
      liens.txt                   ← des liens (YouTube, MakeCode, GeoGebra…)
```

**Noms de fichiers**
- Le nom du fichier devient le nom affiché : `Exercices de construction.pdf` → « Exercices de construction ».
  Accents et espaces sont permis.
- Un chiffre au début fixe l'ordre et n'est pas affiché : `01 Syllabus.pdf` → « Syllabus », en premier.
- Un nom qui commence par `_` est **caché** (brouillon) : `_correctif.pdf` n'apparaît pas.
  Ça marche aussi pour un chapitre entier : `_04-chapitre-pas-pret`.
  ⚠️ Caché du site ne veut pas dire secret : le dépôt est public, donc ne mets jamais
  de corrigés d'évaluation ou de données d'élèves dans le dépôt.

**Ce qui se passe quand l'élève clique**

| Type de fichier | Sur le site |
|---|---|
| `.html` (animation) | s'ouvre dans la visionneuse, avec bouton plein écran |
| dossier contenant `index.html` | idem (animation avec images, scripts…) |
| `.mp4`, `.png`, `.jpg`… | visionneuse |
| `.pdf` | s'ouvre dans un nouvel onglet |
| `.docx`, `.pptx`, `.xlsx`, `.ggb`, `.hex`, `.stl`… | téléchargement |
| lignes de `liens.txt` | lien vers le site extérieur (icône vidéo pour YouTube) |

**Format de `liens.txt`** — une ligne par lien :
```
Construire une bissectrice | https://www.youtube.com/watch?v=...
MakeCode micro:bit | https://makecode.microbit.org/
```

**Taille** : GitHub refuse les fichiers de plus de 100 Mo (et déconseille plus de 50 Mo).
Pour tes vidéos, mets-les plutôt sur YouTube (en « non répertoriée ») et ajoute le lien dans `liens.txt`.

---

## 4. Ajouter un chapitre ou un cours

- **Nouveau chapitre** : dans le cours, *Add file → Create new file*, et tape comme nom
  `04-proportionnalite/chapitre.json` (le `/` crée le dossier). Contenu :
  ```json
  { "titre": "Proportionnalité", "description": "Tableaux, règle de trois…" }
  ```
- **Nouveau cours** : même principe avec `cours/4-nom-du-cours/cours.json` :
  ```json
  { "titre": "Mathématiques", "niveau": "S3", "description": "…", "couleur": "#c62828", "icone": "maths" }
  ```
  `icone` : `maths` ou `numerique`.

## 5. Modifier les textes du site

- Sous-titre (affiché dans les réglages) : fichier **`site.json`**
  (`jours_nouveau` = nombre de jours pendant lesquels l'étiquette « Nouveau » reste affichée).
- Les couleurs sont celles de l'application : une par année.

## 6. La page « Confidentialité » de Maths en chemin

Le fichier `confidentialite.html`, à côté de ce mode d'emploi, est la page « Confidentialité »
de l'application. L'App Store y renvoie : ne le supprime pas et ne change pas son nom.

## Si quelque chose ne marche pas

Onglet **Actions** du dépôt : une croix rouge ❌ indique une erreur, le plus souvent une
virgule ou un guillemet oublié dans un fichier `.json`. Clique dessus pour voir le message.
