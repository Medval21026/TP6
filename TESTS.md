# Tests du tableau de bord · TP 6 · Iqraa Ma3i

Ce document sépare clairement **ce qui a été réellement testé** (automatiquement, dans l'environnement de travail, le 20 décembre 2026) et **ce qui reste à faire par l'étudiant avec de vraies personnes**. Aucune ligne des tests utilisateurs n'a été remplie à l'avance.

## A. Tests réalisés et résultats

Tous les tests ci-dessous se relancent avec les commandes indiquées. Navigateur : Google Chrome (Chromium) piloté par Playwright, en mode sans interface.

| Série | Commande | Résultat |
|---|---|---|
| Notebook : 10 constats (15 vérifications) | exécution complète du notebook | **15/15 OK** |
| `normaliser()` JS = `normaliser()` de `prep.py` | `python tests/generer_cas_normaliser.py && node tests/test_normaliser.mjs` | **6 279/6 279** chaînes identiques |
| 7 pages × 2 largeurs, recherche, filtres, export | `python tests/test_dashboard.py site tests/captures` | **47/47** |
| Mise à jour de bout en bout sur une copie de `books.csv` (−200 lignes, +1 livre de test) | `python tests/test_mise_a_jour.py` | **15/15** |
| Mise à jour sous Windows 10 (Python 3.11), sur une copie (−200 lignes, +1 livre de test) | `python mettre_a_jour.py`, puis ouverture des 7 pages dans Chrome | **échec au premier essai** (encodage de la console Windows), **réussi après correction** de `mettre_a_jour.py` : 3 848 exemplaires affichés, 7 pages sans erreur |
| Reproductibilité de `prep.py` | `python prep.py data /tmp/x` puis comparaison avec `dashboard_data/` | les 17 tables sont **identiques octet par octet** à celles fournies |
| Fichiers bruts de `data/` | empreintes MD5 avant/après | **inchangés** |
| Site publié sur GitHub Pages (https://medval21026.github.io/TP6/) | ouverture des 7 pages dans Chrome sans interface, en navigation privée ; comparaison des fichiers en ligne avec `site/` | 7 pages affichées, aucune erreur dans la console, nom de l'auteur présent ; 36 fichiers en ligne identiques à ceux de `site/` (contrôle fait à la première publication, avant l'ajout du nom) |
| Chargement en `file://` et en `http://` | ouverture de `site/index.html` des deux façons | page chargée, police IBM Plex Sans Arabic chargée (8 fichiers), aucune erreur |

### A.1 Détail des 47 tests du navigateur (`tests/captures/resultats.json`)

« bureau » = 1366 × 900 px ; « tel360 » = 360 × 780 px (largeur d'un petit téléphone). Le test « sans débordement horizontal » vérifie que la page entière ne déborde pas ; les graphiques larges (matrice, série mensuelle, calendrier, durées) défilent à l'intérieur de leur carte sur téléphone, ce qui est voulu.

| Test | Résultat | Détail |
|---|---|---|
| bureau · page synthese s'affiche | réussi | titre="الإعارات ترتفع من جديد في 2026 بعد سنة 2025 أهدأ" svg=1 |
| bureau · page synthese sans débordement horizontal | réussi | débordement=0px |
| bureau · page fonds s'affiche | réussi | titre="الرصيد: من أي كتب تتكون المكتبة؟" svg=0 |
| bureau · page fonds sans débordement horizontal | réussi | débordement=0px |
| bureau · page usage s'affiche | réussi | titre="الاستخدام: أين نشتري، وأي تبرعات نطلب؟" svg=11 |
| bureau · page usage sans débordement horizontal | réussi | débordement=0px |
| bureau · page temps s'affiche | réussi | titre="الإعارات عبر الزمن: هل يرتفع الإقبال؟ متى نعير؟ وكم تبقى الك" svg=5 |
| bureau · page temps sans débordement horizontal | réussi | débordement=0px |
| bureau · page rayons s'affiche | réussi | titre="الرفوف: ماذا نسحب، وماذا نكمل؟" svg=0 |
| bureau · page rayons sans débordement horizontal | réussi | débordement=0px |
| bureau · page catalogue s'affiche | réussi | titre="الفهرس: أين هذا الكتاب؟" svg=0 |
| bureau · page catalogue sans débordement horizontal | réussi | débordement=0px |
| bureau · page qualite s'affiche | réussi | titre="الجودة: ماذا يجب أن يصحح المتطوعون؟" svg=0 |
| bureau · page qualite sans débordement horizontal | réussi | débordement=0px |
| bureau · aucune erreur JavaScript | réussi |  |
| tel360 · page synthese s'affiche | réussi | titre="الإعارات ترتفع من جديد في 2026 بعد سنة 2025 أهدأ" svg=1 |
| tel360 · page synthese sans débordement horizontal | réussi | débordement=0px |
| tel360 · page fonds s'affiche | réussi | titre="الرصيد: من أي كتب تتكون المكتبة؟" svg=0 |
| tel360 · page fonds sans débordement horizontal | réussi | débordement=0px |
| tel360 · page usage s'affiche | réussi | titre="الاستخدام: أين نشتري، وأي تبرعات نطلب؟" svg=11 |
| tel360 · page usage sans débordement horizontal | réussi | débordement=0px |
| tel360 · page temps s'affiche | réussi | titre="الإعارات عبر الزمن: هل يرتفع الإقبال؟ متى نعير؟ وكم تبقى الك" svg=5 |
| tel360 · page temps sans débordement horizontal | réussi | débordement=0px |
| tel360 · page rayons s'affiche | réussi | titre="الرفوف: ماذا نسحب، وماذا نكمل؟" svg=0 |
| tel360 · page rayons sans débordement horizontal | réussi | débordement=0px |
| tel360 · page catalogue s'affiche | réussi | titre="الفهرس: أين هذا الكتاب؟" svg=0 |
| tel360 · page catalogue sans débordement horizontal | réussi | débordement=0px |
| tel360 · page qualite s'affiche | réussi | titre="الجودة: ماذا يجب أن يصحح المتطوعون؟" svg=0 |
| tel360 · page qualite sans débordement horizontal | réussi | débordement=0px |
| tel360 · aucune erreur JavaScript | réussi |  |
| recherche auteur « اجاثا كريستى » trouve أجاثا كريستي | réussi | ⁦37⁩ résultats |
| recherche avec voyelles (tashkil) tolérée | réussi | ⁦37⁩ résultats |
| tâche 2 : « الايام » + « طه حسين » (sans hamza) | réussi | ⁦4⁩ résultats : 810.269 / 810.367 / 810.975 / 810.990 |
| recherche par cote 810.367 | réussi | ⁦1⁩ |
| cote 840.10 distincte de 840.1 | réussi | 840.10	البلاغة الواضحة البيان والمعاني و |
| ة/ه : « مكتبه » trouve « مكتبة » | réussi | ⁦6⁩ |
| filtre famille « كتب بلغات أجنبية » | réussi | ⁦356⁩ |
| filtre catégorie dans la famille | réussi | ⁦241⁩ |
| filtre langue anglaise | réussi | ⁦115⁩ |
| clic sur une catégorie (الرصيد) la sélectionne dans الفهرس | réussi | التاريخ ⁦154⁩ |
| le même filtre s'applique à la liste qualité | réussi | ⁦31⁩ |
| export CSV des fiches (filtré) | réussi | 31 lignes |
| retrait du filtre -> 143 fiches | réussi | ⁦143⁩ |
| clic sur un motif filtre la liste (94 décalés) | réussi | ⁦94⁩ |
| tâche 1 : encadré de recommandations (الفلسفة وعلم النفس en tête) | réussi | ثلاثة أقسام للتعزيز (شراء أو طلب تبرعات) الفلسفة وعلم النفس: ⁦1,46⁩ إعارة لكل كت |
| info-bulle au survol (série mensuelle) | réussi | سبتمبر 2025 ⁦57⁩ إعارة المتوسط على 3 أشه |
| octobre 2026 marqué incomplet | réussi |  |

### A.2 Test de mise à jour (`tests/test_mise_a_jour.py`)

Sur une copie du projet : 200 lignes supprimées au hasard (graine 2026) et une ligne de test `810.9999 · كتاب اختبار التحديث` ajoutée **dans la copie seulement**. Après `python mettre_a_jour.py`, sans aucune retouche de code : tuiles exemplaires (3 848), titres, auteurs et fiches à vérifier égales aux nouvelles valeurs de `chiffres_cles.csv` ; le livre ajouté est trouvé par son titre et par sa cote ; les 7 pages s'affichent sans erreur ; les fichiers bruts du projet original sont inchangés. Résultat : 15/15.

Le notebook (partie 7) refait le même test côté données : avec 200 lignes en moins, `exemplaires` passe de 4 047 à 3 847, `titres` de 3 419 à 3 265, `fiches_a_verifier` de 143 à 138, etc. ; les prêts par catégorie, par mois et par durée ne changent pas (ils ne viennent pas de `books.csv`).

### A.3 Contrôles visuels

Les captures de `tests/captures/` (14 pages : 7 au format bureau, 7 à 360 px) ont été examinées pour repérer les chevauchements d'étiquettes, les textes coupés et les erreurs de sens de lecture. Corrections faites à la suite de ces contrôles : étiquettes coupées aux bords de la série mensuelle, étiquettes d'années superposées à l'axe, axes des ordonnées placés à droite (lecture RTL), chiffres groupés inversés en RTL (`4 047` affiché `047 4` dans une phrase), libellés des tranches de durée inversés, débordement de 11 px sur la page الرصيد à 360 px, double étiquette « يناير » dans le calendrier.
Ces contrôles ont été faits par l'assistant IA sur des captures d'écran ; ils ne remplacent pas un examen par l'étudiant ni un test utilisateur.

## B. Tests qui restent à faire par l'étudiant (avec de vraies personnes)

> À remplir **pendant** les tests. Ne pas compléter de mémoire ni à l'avance.

### B.1 Test croisé (un autre étudiant, sans explication, chronométré)

| Tâche | Réussie ? | Temps | Hésitations observées | Correction prévue |
|---|---|---|---|---|
| 1. « Quelle catégorie faut-il enrichir en priorité, et pourquoi ? » | | | | |
| 2. « La bibliothèque a-t-elle الأيام de Taha Hussein ? Combien d'exemplaires, quelle cote ? » (tapé sans hamza ni voyelles) | | | | |
| 3. « Donnez trois fiches que les bénévoles doivent corriger. » | | | | |

Test des 5 secondes sur الملخص — ce que la personne a retenu : …
Message principal visé : « الإعارات ترتفع من جديد في 2026 بعد سنة 2025 أهدأ ».

Réponses attendues (pour l'observateur uniquement) : tâche 1 → الفلسفة وعلم النفس, 1,46 prêt par livre contre 0,69, 67 livres (page الاستخدام) ; tâche 2 → oui, 3 exemplaires de الأيام (810.367, 810.975, 810.990) et le volume 3 en 1 exemplaire (810.269) ; tâche 3 → n'importe quelles trois fiches de la liste de la page الجودة.

### B.2 Test avec une personne extérieure au cours qui lit l'arabe (idéalement un ou une bénévole)

| Tâche | Réussie ? | Temps | Hésitations observées | Correction prévue |
|---|---|---|---|---|
| 1 | | | | |
| 2 (sur téléphone) | | | | |
| 3 | | | | |

### B.3 Autres éléments à fournir par l'étudiant
- Photo de la maquette papier validée par l'enseignant (7 pages + Synthèse et Catalogue au format téléphone) : non produite, elle ne peut pas l'être par l'IA.
- Essai sur un vrai téléphone (les tests à 360 px sont faits dans un navigateur simulé).
- Ouverture du lien par l'étudiant lui-même en fenêtre privée. La publication est faite (20 décembre 2026) : https://medval21026.github.io/TP6/, dépôt https://github.com/Medval21026/TP6. L'IA a vérifié le lien automatiquement (section A).
- Corrections éventuelles après les tests B.1 et B.2, à consigner dans `journal_ia.md` si l'IA est utilisée pour les faire.
