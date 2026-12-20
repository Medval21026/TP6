# لوحة متابعة مكتبة اقرأ معي — Tableau de bord de la bibliothèque Iqraa Ma3i

TP 6 · Data storytelling · DEML 2026–2027 · projet individuel · chemin B (site statique, D3 en local)

---

## العربية

### ما هذا؟
لوحة متابعة من 7 صفحات بالعربية (الملخص، الرصيد، الاستخدام، الإعارات عبر الزمن، الرفوف، الفهرس، الجودة). تعمل في أي متصفح، دون إنترنت، ودون تثبيت أي برنامج سوى Python لتحديث البيانات.

### فتح اللوحة
- افتح الملف `site/index.html` بنقرة مزدوجة، أو انشر مجلد `site/` على GitHub Pages.
- كل المكتبات والخطوط موجودة داخل المجلد `site/` (لا شيء يُحمَّل من الإنترنت، باستثناء الشعار إذا لم يوضع في `site/assets/logo.png`).

### تحديث البيانات (خطوات مرقمة)
1. **استبدل `data/books.csv`** بالنسخة الجديدة من الفهرس. احتفظ بنفس الأعمدة: `book_id,category,author,title`.
   - ⚠️ لا تفتح الملف في برنامج جداول يحوّل الأرقام ثم تحفظه: رقم التصنيف `840.10` يصبح `840.1` وتضيع مئات الأرقام. عدّل الملف في محرر نصوص أو احفظه بصيغة «نص».
   - إذا تغيرت الإعارات أيضا، استبدل بنفس الطريقة `data/categories.csv` و`data/prets-mois.csv` و`data/prets-jour.csv` و`data/durees.csv`.
2. **شغّل الأمر** (في مجلد المشروع):
   ```
   python mettre_a_jour.py
   ```
   هذا الأمر يشغّل `prep.py`، ثم يتحقق من الجداول الـ17، ثم ينسخها إلى `site/data/` ويكتب الملف `site/data/donnees.js`، ثم يعيد إنشاء `tables_dashboard.xlsx`.
   (يمكن أيضا تشغيل الخطوة الأولى وحدها: `python prep.py data dashboard_data`، لكن عندها يجب تشغيل `mettre_a_jour.py` لكي تقرأ اللوحة الجداول الجديدة.)
3. **حدّث اللوحة:** أعد تحميل الصفحة `site/index.html` في المتصفح (F5). على GitHub Pages، ارفع مجلد `site/` الجديد.
4. **تحقق من النتيجة:**
   - في صفحة «الملخص»، عدد النسخ يساوي عدد أسطر `books.csv` (دون سطر العناوين)، وتاريخ آخر تحديث في أسفل الصفحة هو تاريخ اليوم.
   - في صفحة «الفهرس»، ابحث عن كتاب أضفته للتو.
   - إذا ظهرت رسالة خطأ حمراء، فالجداول القديمة لم تُمس: صحّح الملف وأعد الخطوة 2.
   - (اختياري) `python tests/test_mise_a_jour.py` يجرب التحديث على نسخة من المشروع.

### ما يتغير وما لا يتغير عند تغيير `books.csv` وحده
- **يتغير:** عدد النسخ والعناوين والمؤلفين، اللغات، المؤلفون الأكثر حضورا، الفهرس والبحث، العناوين المكررة، السلاسل الناقصة، البطاقات التي تحتاج مراجعة.
- **لا يتغير:** عدد الكتب والإعارات **حسب القسم** (من `categories.csv`)، والإعارات حسب الشهر واليوم والمدة: هذه المعلومات غير موجودة في `books.csv`. لتحديثها، استبدل الملفات المعنية في `data/`.

### تغيير اسم صاحب اللوحة
في الملف `site/config.js`، اكتب الاسم بين علامتي الاقتباس في السطر `auteur: ''`.

---

## Français

### Contenu
Tableau de bord de 7 pages en arabe, de droite à gauche. Il fonctionne dans un navigateur, hors ligne, sans serveur. Seul Python (avec pandas, comme pour `prep.py`) est nécessaire pour mettre à jour les données.

### Ouvrir le tableau de bord
- Double-cliquer sur `site/index.html`, ou publier le dossier `site/` sur GitHub Pages (le dossier se suffit à lui-même).
- D3 (v7.9) et la police IBM Plex Sans Arabic sont dans `site/lib/` et `site/fonts/` : aucune bibliothèque n'est chargée depuis Internet.
- **Logo :** le fichier du logo n'était pas dans le pack et le site iqraama3i.org n'était pas joignable depuis l'environnement de travail. La page essaie d'abord `site/assets/logo.png`, puis l'adresse officielle `https://iqraama3i.org/logo.png`, et affiche sinon le nom « اقرأ معي » encadré à la couleur sarcelle. **Pour une version entièrement hors ligne, déposer le logo officiel sous `site/assets/logo.png`.**

### Mettre à jour les données (étapes numérotées)
1. **Remplacer `data/books.csv`** par la nouvelle version du catalogue, avec les mêmes colonnes `book_id,category,author,title`.
   - ⚠️ Ne jamais l'ouvrir puis l'enregistrer dans un tableur qui convertit les nombres : la cote `840.10` deviendrait `840.1` (376 cotes confondues). Utiliser un éditeur de texte, ou un import « texte ».
   - Si les prêts ont changé, remplacer de la même façon `categories.csv`, `prets-mois.csv`, `prets-jour.csv`, `durees.csv`.
2. **Lancer**, dans le dossier du projet :
   ```
   python mettre_a_jour.py
   ```
   Ce script exécute `prep.py` (non modifié), vérifie la présence des 17 tables, les copie dans `site/data/`, écrit `site/data/donnees.js` (lu par la page) et régénère `tables_dashboard.xlsx` (chemin A).
3. **Actualiser le tableau de bord :** recharger `site/index.html` (F5) ; sur GitHub Pages, publier le nouveau dossier `site/`.
4. **Vérifier :**
   - page الملخص : le nombre d'exemplaires est égal au nombre de lignes de `books.csv` (sans l'en-tête) ; la date de mise à jour en bas de page est celle du jour ;
   - page الفهرس : un livre ajouté est trouvé par son titre et par sa cote ;
   - si `prep.py` échoue, le script s'arrête avec un message et **ne modifie pas** le tableau de bord ;
   - test automatique facultatif : `python tests/test_mise_a_jour.py` (sur une copie du projet).

### Ce qui suit `books.csv` et ce qui ne le suit pas
Le catalogue, les titres, les auteurs, les langues, les exemplaires multiples, les séries et les fiches à vérifier suivent `books.csv`. Les **livres et prêts par catégorie** viennent de `categories.csv`, les prêts dans le temps et les durées de leurs propres fichiers : `books.csv` ne les contient pas, ils ne changent qu'en remplaçant ces fichiers. C'est le comportement de `prep.py` fourni, conservé tel quel.

### Organisation du dossier
```
TP6_FINAL_INDIVIDUEL/
├── LISEZMOI.md                       ce guide (arabe et français)
├── TESTS.md                          tests réalisés, résultats, et tests restant à faire avec de vraies personnes
├── generative_ia.md                  rôle précis de l'IA dans le projet
├── journal_ia.md                     journal d'usage de l'IA demandé par le guide
├── TP6_dashboard_bibliotheque.ipynb  notebook complété et exécuté (10 constats : 15/15 vérifications OK)
├── prep.py                           script fourni par l'enseignant, NON modifié
├── mettre_a_jour.py                  chaîne de mise à jour : prep.py → site/data/donnees.js (+ xlsx)
├── tables_dashboard.xlsx             les 17 tables (chemin A), régénérées avec les cotes en texte
├── data/                             fichiers bruts, NON modifiés (empreintes MD5 vérifiées)
├── dashboard_data/                   les 17 tables produites par prep.py
├── site/                             le tableau de bord (à ouvrir ou à publier)
│   ├── index.html · config.js
│   ├── css/style.css · js/commun.js · js/pages.js · js/normaliser.js
│   ├── lib/d3.min.js · fonts/ (IBM Plex Sans Arabic, licence OFL)
│   ├── assets/ (déposer logo.png ici)
│   └── data/ (17 CSV + donnees.js, produits par mettre_a_jour.py)
└── tests/                            tests automatiques et captures d'écran (bureau et 360 px)
```

### Choix techniques à connaître
- **Chemin B sans React :** le kit React + D3 du TD 3 n'était pas dans le pack fourni. Le site est en JavaScript sans framework, avec D3 en local, mais respecte le principe demandé : **un seul état** (`ETAT` dans `js/commun.js`) lu par toutes les vues ; un clic sur une catégorie la sélectionne dans toutes les pages (bandeau « التصفية المطبقة على كل الصفحات »).
- **`normaliser()` réécrite en JavaScript** (`site/js/normaliser.js`) : identique à celle de `prep.py` sur les 6 279 chaînes testées (titres, auteurs, catégories et cas du guide).
- **Données embarquées dans `donnees.js`** plutôt que lues par `fetch` : la page fonctionne aussi par double-clic (`file://`), où les navigateurs bloquent `fetch`.
- **Tous les titres-phrases sont calculés** à partir des tables : après une mise à jour, ils suivent les nouveaux chiffres.
