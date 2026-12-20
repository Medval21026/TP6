"""Test de mise à jour de bout en bout, sur une COPIE du projet (les fichiers d'origine ne sont jamais touchés).
1. copie le projet dans un dossier temporaire ; 2. supprime 200 lignes au hasard de la copie de books.csv et ajoute un livre fictif
   de test (clairement marqué, uniquement dans la copie) ; 3. lance mettre_a_jour.py ; 4. ouvre le tableau de bord de la copie
   dans Chromium et vérifie que les chiffres affichés suivent, sans aucune retouche de code."""
import csv, hashlib, os, random, shutil, subprocess, sys, tempfile, pathlib
from playwright.sync_api import sync_playwright
ICI = pathlib.Path(__file__).resolve().parent.parent
md5 = lambda d: {f: hashlib.md5((d / f).read_bytes()).hexdigest() for f in sorted(os.listdir(d))}
avant = md5(ICI / 'data')
tmp = pathlib.Path(tempfile.mkdtemp()) / 'projet'
shutil.copytree(ICI, tmp, ignore=shutil.ignore_patterns('captures', '__pycache__', '*.zip'))
b = tmp / 'data' / 'books.csv'
with open(b, encoding='utf-8', newline='') as f: rows = list(csv.reader(f))
entete, lignes = rows[0], rows[1:]
random.seed(2026); garde = sorted(random.sample(range(len(lignes)), len(lignes) - 200))
lignes = [lignes[i] for i in garde]
lignes.append(['810.9999', 'روايات', 'مؤلف اختبار التحديث', 'كتاب اختبار التحديث'])   # ligne de test, copie seulement
with open(b, 'w', encoding='utf-8', newline='') as f: csv.writer(f).writerows([entete] + lignes)
r = subprocess.run([sys.executable, str(tmp / 'mettre_a_jour.py'), '--sans-excel'], capture_output=True, text=True)
print(r.stdout.strip()); assert r.returncode == 0, r.stderr
k = {row['indicateur']: row['valeur'] for row in csv.DictReader(open(tmp / 'dashboard_data' / 'chiffres_cles.csv', encoding='utf-8'))}
res = []
def ok(nom, c, d=''): res.append(c); print(('OK    ' if c else 'ÉCHEC ') + nom + (f'  [{d}]' if d else ''))
clean = lambda s: s.replace('\xa0', '').replace('\u2066', '').replace('\u2069', '').strip()
with sync_playwright() as p:
    nav = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = nav.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((tmp / 'site' / 'index.html').as_uri()); pg.wait_for_timeout(600)
    tuiles = [clean(x) for x in pg.locator('.tuile .v').all_inner_texts()]
    ok('tuile exemplaires = nouvelle valeur', tuiles[0] == k['exemplaires'] == str(len(lignes)), f"{tuiles[0]} / attendu {len(lignes)}")
    ok('tuile titres suit', tuiles[1] == k['titres'], tuiles[1]); ok('tuile auteurs suit', tuiles[2] == k['auteurs'], tuiles[2])
    ok('tuile fiches à vérifier suit', tuiles[5] == k['fiches_a_verifier'], tuiles[5])
    pg.evaluate("location.hash='#catalogue'"); pg.wait_for_timeout(400)
    ok('catalogue complet = nouvelle taille', clean(pg.locator('.resume-resultats b').first.inner_text()) == str(len(lignes)))
    pg.fill('#q-titre', 'كتاب اختبار التحديث'); pg.wait_for_timeout(500)
    ok('le livre ajouté dans la copie est trouvé', '810.9999' in pg.locator('table.tab').inner_text())
    pg.fill('#q-titre', '810.9999'); pg.wait_for_timeout(500)
    ok('et retrouvé par sa cote', clean(pg.locator('.resume-resultats b').first.inner_text()) == '1')
    for page in ['fonds', 'usage', 'temps', 'rayons', 'qualite']:
        pg.evaluate(f"location.hash='#{page}'"); pg.wait_for_timeout(300)
        ok(f'page {page} sans erreur après mise à jour', pg.locator('main .erreur').count() == 0)
    pg.evaluate("location.hash='#qualite'"); pg.wait_for_timeout(300)
    ok('liste qualité = nouvelles fiches', clean(pg.locator('.resume-resultats b').first.inner_text()) == k['fiches_a_verifier'])
    ok('aucune erreur JavaScript', not errs, '; '.join(errs))
    nav.close()
ok('fichiers bruts du projet original inchangés', md5(ICI / 'data') == avant)
shutil.rmtree(tmp.parent)
print(f'{sum(res)}/{len(res)} tests réussis'); sys.exit(0 if all(res) else 1)
