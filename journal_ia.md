# journal_ia.md · TP 6 · Iqraa Ma3i (projet individuel)

Fichier demandé par le guide : « pour chaque usage d'une IA : la demande, ce que vous avez gardé, ce que vous avez corrigé ». Le détail complet (fichiers produits, liste des corrections, répartition des responsabilités) est dans **`generative_ia.md`** ; ce journal en donne la vue par usage.

Outil : Claude (Anthropic), modèle Claude Opus 5.5, le 20 décembre 2026 : une session de réalisation avec un environnement d'exécution (Python, Node, Chrome), puis une session dans Claude Code pour la publication.

## Usage 1 · Réalisation complète du TP

**La demande (résumée fidèlement, une seule consigne écrite par l'étudiant).** « Réalise, corrige et finalise entièrement le TP 6 » à partir du pack et du guide : travail individuel ; analyse des fichiers ; exécution de `prep.py` ; notebook complété et exécuté avec dix `OK` ; explication des incohérences de totaux ; tableau de bord de 7 pages en arabe, RTL, responsive (360 px), conforme à la charte ; respect strict des limites des données (2026 et octobre 2026 incomplets, pas de prêts par titre, pas de somme de rapports, rien d'inventé) ; aucun indicateur sur l'activité de l'IA dans l'interface ; `LISEZMOI.md`, `generative_ia.md`, `journal_ia.md` ; tests réels, sans prétendre à des tests humains non faits ; archive `TP6_FINAL_INDIVIDUEL.zip`.

**Ce que l'IA a produit.** Tout le code du tableau de bord (`site/`), `mettre_a_jour.py`, les tests automatiques, les cellules complétées du notebook, les textes arabes et français, la documentation. `prep.py` et `data/` n'ont pas été modifiés.

**Ce qui a été gardé.** L'ensemble, dans sa version finale après les corrections ci-dessous.

**Ce qui a été corrigé (par l'IA, après ses propres tests).** Erreur de police en `file://` ; débordement de 11 px à 360 px ; nombres groupés inversés en RTL (`047 4`) ; étiquettes coupées ou superposées (série mensuelle, lignes par année, durées, matrice) ; tranches de durée inversées ; double étiquette de mois du calendrier ; affichage des volumes manquants ; accord « قسمان » ; moyenne mobile de fin 2026 tracée en pointillé. Détail et méthode de détection : `generative_ia.md`, §5.

**Ce que l'IA n'a pas fait et ne pouvait pas faire.** Test croisé, test avec un ou une bénévole, essai sur un vrai téléphone, photo de la maquette papier, relecture des textes arabes par un locuteur. Ces points sont listés dans `TESTS.md` (section B) et `generative_ia.md` (§6).

## Usage 2 · Publication sur GitHub et mise à jour des documents

**Les demandes de l'étudiant.** Mettre le projet sur GitHub, publier la page et donner les deux liens ; ajouter le nom « Medvall khaled » dans `site/config.js` et republier ; mettre à jour `TESTS.md` et `generative_ia.md` ; corriger ce journal et lister ce qu'il faut rendre à l'enseignant.

**Ce que l'IA a produit.** Le dépôt https://github.com/Medval21026/TP6 (branche `main` : tout le projet ; branche `gh-pages` : le site) et le site https://medval21026.github.io/TP6/ ; les fichiers `README.md`, `.gitignore`, `.gitattributes` et `site/.nojekyll` ; le nom dans `site/config.js` ; les modifications de `TESTS.md`, de `generative_ia.md` et de ce journal. Elle a ouvert les 7 pages en ligne dans un Chrome automatisé, en navigation privée : aucune erreur.

**Ce qui a été gardé.** L'ensemble.

**Ce qui a été corrigé (par l'IA).** Les passages des documents qui présentaient la publication comme non faite et la première consigne comme le seul échange avec l'IA. Aucune correction faite par l'étudiant lui-même n'est consignée pour cet usage.

## Usage 3 · Préparation du zip final

**La demande de l'étudiant.** Préparer `tp6-KHALED.zip`.

**Ce que l'IA a produit.** L'archive, et un essai de la mise à jour sous Windows sur une copie du projet.

**Ce qui a été gardé.** L'ensemble.

**Ce qui a été corrigé (par l'IA).** `mettre_a_jour.py` échouait sous Windows à cause de l'encodage de la console ; l'UTF-8 est maintenant imposé. `prep.py` et `data/` n'ont pas été modifiés.

## Usages suivants (à compléter par l'étudiant)

Ajouter une entrée par nouvel usage d'une IA (par exemple pour appliquer les corrections issues des tests avec de vraies personnes). Ne rien remplir à l'avance.

| Date | La demande | Ce que j'ai gardé | Ce que j'ai corrigé moi-même |
|---|---|---|---|
| | | | |
| | | | |

## Vérifications faites par l'étudiant

Voir le tableau à remplir dans `generative_ia.md`, §6. Au 20 décembre 2026, aucune vérification humaine n'y est encore consignée.
