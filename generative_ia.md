# Utilisation de l'intelligence artificielle générative dans le TP 6

*Projet individuel · tableau de bord de la bibliothèque Iqraa Ma3i · DEML 2026–2027*

Ce document décrit précisément ce que l'IA a fait dans ce projet, ce qui a été conservé, ce qui a été corrigé, et ce qui reste sous la responsabilité de l'étudiant. Il est rédigé pour que l'enseignant puisse évaluer le travail en connaissant la part de chacun.

## 1. Outil et cadre

| | |
|---|---|
| Outil | Claude (Anthropic), modèle Claude Opus 5.5, utilisé dans l'application Claude avec un environnement de travail en ligne (Linux, Python, Node, navigateur Chrome piloté par Playwright) |
| Date | 20 décembre 2026, une session de travail |
| Entrées fournies par l'étudiant | le pack `TP6_dashboard_bibliotheque.zip`, le guide `TP6_guide_etudiant.pdf`, et une consigne écrite en français |
| Mode de travail | l'IA a lu les fichiers, écrit le code, l'a exécuté, a testé le résultat dans un navigateur, et a corrigé ce que ses propres tests révélaient |

**Résumé de la consigne de l'étudiant (seule demande faite à l'IA pendant la production).** Réaliser et finaliser entièrement le TP 6 en individuel : analyser le pack ; exécuter `prep.py` ; compléter et exécuter le notebook (dix constats, dix `OK`, explication des totaux de prêts) ; construire les sept pages en arabe, RTL, responsive, conformes à la charte d'Iqraa Ma3i ; ne jamais modifier `data/` ni inventer de données ; rédiger `LISEZMOI.md`, `generative_ia.md` et `journal_ia.md` ; tester réellement (pages, graphiques, filtres, recherche arabe, cote, téléphone, mise à jour) ; ne pas prétendre avoir fait de test avec une vraie personne ; livrer `TP6_FINAL_INDIVIDUEL.zip`. La consigne interdisait aussi tout indicateur prétendant mesurer l'activité de l'IA dans le tableau de bord.

Aucun autre échange (prompt intermédiaire, relance, correction demandée par l'étudiant) n'a eu lieu pendant la production. Il n'existe donc pas d'historique de conversation plus détaillé à joindre pour cette phase.

**Demandes faites après la production (Claude Code, modèle Claude Opus 5.5, 20 décembre 2026).** L'étudiant a demandé de mettre le projet sur GitHub et de publier la page, d'ajouter son nom dans `site/config.js`, puis de mettre à jour `TESTS.md` et ce document. L'IA a exécuté ces opérations avec le compte GitHub de l'étudiant et a ajouté `README.md`, `.gitignore`, `.gitattributes` et `site/.nojekyll`.

## 2. Ce qui n'a pas été produit par l'IA

| Élément | Origine |
|---|---|
| `prep.py` | fourni par l'enseignant ; **non modifié** (exécuté tel quel ; ses 17 tables sont identiques octet par octet à celles du pack) |
| `data/` (6 fichiers bruts) | fournis par la bibliothèque ; **non modifiés** (empreintes MD5 vérifiées avant et après) |
| Structure du notebook, consignes, cellule de vérification | fournies par l'enseignant ; l'IA a seulement complété les cellules à remplir et ajouté une partie 7 |
| D3.js v7.9 et police IBM Plex Sans Arabic | bibliothèques libres installées depuis npm (licences jointes dans `site/lib/` et `site/fonts/`) |
| Charte graphique, contenu des 7 pages, barème | imposés par le guide |

## 3. Tâches confiées à Claude

### 3.1 Analyse préalable (faite par l'IA)
- Lecture de tous les fichiers du ZIP, de `prep.py`, du notebook et du guide PDF.
- Exécution de `prep.py` et comparaison avec les tables fournies (reproductibles).
- Problèmes identifiés et traités, tous documentés : trois totaux de prêts différents (2 942 / 2 796 / 2 769) ; 4 044 livres dans `categories.csv` contre 4 047 fiches (3 cotes en double) ; dans le `tables_dashboard.xlsx` fourni, la colonne `book_id` est stockée en nombres (`840.10` → `840.1`, le piège du guide) ; logo officiel absent du pack et site injoignable depuis l'environnement ; kit React du TD 3 absent ; moyenne mobile centrée de septembre et octobre 2026 contaminée par le mois incomplet ; 63 titres en 3 exemplaires ou plus dans `exemplaires.csv` contre 64 dans `chiffres_cles.csv` (regroupement par titre normalisé, ex. البؤساء / البوساء) ; seulement 2 catégories dans le quadrant « à renforcer » alors que le cahier des charges en demande 3.

### 3.2 Code généré par l'IA

**Tout le code ci-dessous a été écrit par l'IA.** L'étudiant ne l'a pas écrit lui-même.

| Fichier | Rôle | Lignes (env.) |
|---|---|---|
| `site/index.html` | structure de la page, en-tête, logo, menu des 7 pages | 40 |
| `site/css/style.css` | charte Iqraa Ma3i, grille, passage en une colonne sous 600 px, tableaux transformés en fiches sur téléphone | 225 |
| `site/js/commun.js` | lecture des données, état unique, formats (4 047 ; 0,69 ; 25,4 %), info-bulles, composants de barres | 180 |
| `site/js/pages.js` | les 7 pages et leurs 17 vues, titres-phrases calculés, recherche, export CSV | 670 |
| `site/js/normaliser.js` | réécriture JavaScript de `normaliser()` de `prep.py` | 16 |
| `site/config.js` | réglages (nom de l'auteur, licence, source) | 10 |
| `mettre_a_jour.py` | chaîne de mise à jour : `prep.py` → contrôle des 17 tables → `site/data/donnees.js` → xlsx | 90 |
| `tests/*.py`, `tests/*.mjs` | tests automatiques (navigateur, mise à jour, équivalence de `normaliser()`) | 160 |
| Cellules du notebook | calcul des dix constats, partie 7 (test de mise à jour) | 60 |

### 3.3 Création et organisation des composants du tableau de bord (IA)
- Architecture : un objet d'état unique (`ETAT`) lu par toutes les vues ; chaque page est une fonction qui ne dépend que de l'état et des tables ; un clic sur une catégorie (barres, haltères, matrice, petits multiples, carte de chaleur) la sélectionne partout, avec un bandeau des filtres actifs.
- Choix de lire les données depuis un fichier `donnees.js` généré (et non par `fetch`) pour que la page s'ouvre aussi par double-clic.
- Titres-phrases et recommandations **calculés à partir des tables** (aucun chiffre écrit en dur dans les phrases), pour que la mise à jour ne nécessite aucune retouche.
- Règle explicite pour les recommandations, affichée sur la page : quadrant « يستحق التعزيز » trié par prêts par livre, complété par les « ركيزة » dont la moyenne mensuelle a le plus augmenté entre 2025 et 2026 ; pour la réévaluation, quadrant « يحتاج مراجعة » trié par prêts par livre croissant.

### 3.4 Aide à la conception de l'interface et des graphiques (IA)
- Formes choisies : barres horizontales triées (fonds, familles, langues, auteurs, prêts par livre), haltères (part du fonds / part des prêts), nuage de points à échelle logarithmique (matrice), petits multiples (8 catégories), barres + moyenne mobile (série mensuelle), une ligne par année, calendrier, barres de la semaine, histogramme des durées avec médiane, cases pleines / vides (séries), carte de chaleur.
- Application de la charte : bleu pétrole pour l'élément qui porte le message, bleu clair pour le contexte, rouge réservé aux alertes (octobre 2026, fiches à vérifier, volumes manquants), couleurs des six familles toujours accompagnées d'une étiquette, palette séquentielle imposée pour le calendrier et la carte de chaleur.
- Sens de lecture : le temps va de droite à gauche, les axes des ordonnées sont à droite, les chiffres sont isolés pour ne pas être inversés dans les phrases arabes.
- Vérification de la palette des familles avec un script de contrôle des couleurs : la paire gris (مراجع ومتنوعات) / violet (كتب بلغات أجنبية) est peu distincte. La palette étant imposée par la charte, elle a été conservée, et la couleur n'est jamais le seul porteur d'information (étiquettes directes partout).

### 3.5 Aide à la rédaction et à la structuration de la documentation (IA)
- Rédaction des réponses du notebook : tableau des lecteurs, explication du piège de la cote, dix phrases de constats, explication prudente des trois totaux de prêts (présentée comme hypothèses non vérifiables).
- Rédaction de `LISEZMOI.md` (arabe et français), `TESTS.md`, de ce document et de `journal_ia.md`.
- Tous les textes arabes de l'interface ont été rédigés par l'IA. **Ils n'ont pas été relus par un locuteur arabe** au moment de la livraison (voir §6).

### 3.6 Tests et corrections faits par l'IA
L'IA a exécuté les tests décrits dans `TESTS.md` (section A) et corrigé elle-même ce qu'ils révélaient. Voir §5.

## 4. Éléments générés par l'IA et conservés

- L'ensemble du site (`site/`), `mettre_a_jour.py` et les tests, dans leur version finale.
- Les dix constats calculés : les valeurs passent les 15 vérifications automatiques de l'enseignant (aucune valeur tapée à la main).
- Les textes du notebook, du `LISEZMOI` et de `TESTS.md`.
- Le `tables_dashboard.xlsx` régénéré par `mettre_a_jour.py` (cotes stockées en texte au lieu de nombres).

## 5. Éléments modifiés ou corrigés après vérification

Les corrections ci-dessous ont été faites **par l'IA**, à la suite de ses propres tests automatiques et de l'examen des captures d'écran. Elles ne sont pas des vérifications humaines.

| Problème constaté | Comment il a été détecté | Correction |
|---|---|---|
| Erreur de police en ouverture locale (`file://`) | test « aucune erreur JavaScript » | suppression de la balise de préchargement de police |
| Débordement horizontal de 11 px sur la page الرصيد à 360 px | test « sans débordement » + recherche de l'élément fautif | place réservée à la valeur calculée selon la longueur du texte |
| `4 047` affiché `047 4` dans une phrase arabe | examen d'une capture à 360 px, puis mesure de la position des caractères | tous les nombres isolés en gauche-à-droite (caractères LRI/PDI) |
| Étiquettes coupées aux bords (série mensuelle) ; années superposées à l'axe ; « 91 jours ou plus » sur l'axe | examen des captures | axes des ordonnées déplacés à droite, ancrage des étiquettes adapté aux bords |
| Tranches de durée affichées « 7–0 » au lieu de « 0–7 » | examen des captures | isolation des intervalles |
| Double étiquette « ينايريناير » dans le calendrier | examen des captures | condition d'affichage corrigée |
| Volumes manquants affichés dans le désordre (« 2 3 4 … :8 ») | examen des captures | nombre et liste séparés sur deux lignes |
| Étiquette « 100 كتاب » sur celle d'une catégorie (matrice) ; étiquette de la moyenne sur l'axe | examen des captures | étiquettes déplacées |
| « 2 أقسام » (accord incorrect) | relecture du titre de la matrice | forme du duel « قسمان » |
| Moyenne mobile de septembre–octobre 2026 tirée vers le bas par le mois incomplet | analyse de `prep.py` (moyenne centrée) | portion tracée en pointillé, avec une note |
| `python mettre_a_jour.py` échouait sous Windows (`UnicodeEncodeError`) | essai sur l'ordinateur de l'étudiant pendant la préparation du zip | encodage UTF-8 imposé dans `mettre_a_jour.py` ; `prep.py` non modifié |

Un point a été vérifié sans correction nécessaire : la position du signe `%` et du signe `+` dans les phrases arabes (mesurée dans le navigateur : `+23 %` et `25,4 %` sont dans le bon ordre).

## 6. Vérifications et validation par l'étudiant

À la date de la dernière mise à jour de ce document (20 décembre 2026), **aucune vérification humaine n'est encore consignée** : les deux lignes renseignées décrivent des opérations faites par l'IA à la demande de l'étudiant. Les autres lignes sont à remplir par l'étudiant, honnêtement, au fur et à mesure.

| Vérification | Faite ? | Date | Constat / correction |
|---|---|---|---|
| Relecture de toutes les pages du tableau de bord sur ordinateur | | | |
| Relecture des textes arabes (titres-phrases, notes, recommandations) | | | |
| Contrôle de quelques chiffres affichés contre les tables `dashboard_data/` | | | |
| Lecture et compréhension de `mettre_a_jour.py` et de `site/js/` | | | |
| Exécution personnelle de `python mettre_a_jour.py` et du notebook | | | |
| Essai sur un vrai téléphone | | | |
| Test croisé avec un autre étudiant (`TESTS.md`, B.1) | | | |
| Test avec une personne extérieure qui lit l'arabe (`TESTS.md`, B.2) | | | |
| Photo de la maquette papier validée par l'enseignant | | | |
| Nom de l'auteur ajouté dans `site/config.js` | Oui, par l'IA | 20/12/2026 | Nom fourni par l'étudiant : « Medvall khaled » ; présent sur le site en ligne |
| Publication sur GitHub Pages, lien vérifié en fenêtre privée | Publication : oui, par l'IA. Vérification par l'étudiant : à faire | 20/12/2026 | https://medval21026.github.io/TP6/ ; les 7 pages s'ouvrent sans erreur dans un Chrome automatisé en navigation privée |

## 7. Distinction des responsabilités

- **Produit par l'IA :** tout le code du tableau de bord, du script de mise à jour et des tests ; les calculs du notebook ; les textes arabes et français ; les tests automatiques et les corrections qui en découlent.
- **Fourni par l'enseignant ou la bibliothèque, non modifié :** `prep.py`, les données brutes, la structure du notebook et ses vérifications.
- **Sous la responsabilité de l'étudiant :** la relecture, la compréhension du code rendu, les tests avec de vraies personnes, la maquette papier, la vérification du site publié, et toute correction qui en découlera (à consigner dans `journal_ia.md`).
- **Ce que le tableau de bord ne contient pas :** aucun indicateur, badge ou score lié à l'IA. Le pied de page indique seulement le nom de l'auteur, la source, la licence et les dates.
