# journal_ia.md · TP 6 · Iqraa Ma3i (projet individuel)

Fichier demandé par le guide : « pour chaque usage d'une IA : la demande, ce que vous avez gardé, ce que vous avez corrigé ». Le détail complet (fichiers produits, liste des corrections, répartition des responsabilités) est dans **`generative_ia.md`** ; ce journal en donne la vue par usage.

Outil : Claude (Anthropic), modèle Claude Opus 5.5, une session le 20 décembre 2026, avec un environnement d'exécution (Python, Node, Chrome).

## Usage 1 · Réalisation complète du TP

**La demande (résumée fidèlement, une seule consigne écrite par l'étudiant).** « Réalise, corrige et finalise entièrement le TP 6 » à partir du pack et du guide : travail individuel ; analyse des fichiers ; exécution de `prep.py` ; notebook complété et exécuté avec dix `OK` ; explication des incohérences de totaux ; tableau de bord de 7 pages en arabe, RTL, responsive (360 px), conforme à la charte ; respect strict des limites des données (2026 et octobre 2026 incomplets, pas de prêts par titre, pas de somme de rapports, rien d'inventé) ; aucun indicateur sur l'activité de l'IA dans l'interface ; `LISEZMOI.md`, `generative_ia.md`, `journal_ia.md` ; tests réels, sans prétendre à des tests humains non faits ; archive `TP6_FINAL_INDIVIDUEL.zip`.

**Ce que l'IA a produit.** Tout le code du tableau de bord (`site/`), `mettre_a_jour.py`, les tests automatiques, les cellules complétées du notebook, les textes arabes et français, la documentation. `prep.py` et `data/` n'ont pas été modifiés.

**Ce qui a été gardé.** L'ensemble, dans sa version finale après les corrections ci-dessous.

**Ce qui a été corrigé (par l'IA, après ses propres tests).** Erreur de police en `file://` ; débordement de 11 px à 360 px ; nombres groupés inversés en RTL (`047 4`) ; étiquettes coupées ou superposées (série mensuelle, lignes par année, durées, matrice) ; tranches de durée inversées ; double étiquette de mois du calendrier ; affichage des volumes manquants ; accord « قسمان » ; moyenne mobile de fin 2026 tracée en pointillé. Détail et méthode de détection : `generative_ia.md`, §5.

**Ce que l'IA n'a pas fait et ne pouvait pas faire.** Test croisé, test avec un ou une bénévole, essai sur un vrai téléphone, photo de la maquette papier, publication sur GitHub Pages, relecture des textes arabes par un locuteur. Ces points sont listés dans `TESTS.md` (section B) et `generative_ia.md` (§6).

## Usages suivants (à compléter par l'étudiant)

Ajouter une entrée par nouvel usage d'une IA (par exemple pour appliquer les corrections issues des tests avec de vraies personnes). Ne rien remplir à l'avance.

| Date | La demande | Ce que j'ai gardé | Ce que j'ai corrigé moi-même |
|---|---|---|---|
| | | | |
| | | | |

## Vérifications faites par l'étudiant

Voir le tableau à remplir dans `generative_ia.md`, §6. À la livraison par l'IA, aucune vérification humaine n'y est encore consignée.
