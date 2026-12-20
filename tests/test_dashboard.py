"""Tests du tableau de bord dans Chromium (Playwright) : 7 pages, deux largeurs, recherche, filtres, export.
Usage : python tests/test_dashboard.py [dossier_site] [dossier_captures]"""
import sys, os, json, pathlib
from playwright.sync_api import sync_playwright
SITE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'site').resolve()
CAP = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else 'tests/captures'); CAP.mkdir(parents=True, exist_ok=True)
URL = SITE.joinpath('index.html').as_uri()
PAGES = ['synthese', 'fonds', 'usage', 'temps', 'rayons', 'catalogue', 'qualite']
resultats = []
def ok(nom, cond, detail=''):
    resultats.append((nom, bool(cond), detail)); print(('OK    ' if cond else 'ÉCHEC ') + nom + (f'  [{detail}]' if detail else ''))

with sync_playwright() as p:
    nav = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for (nomL, w, h) in [('bureau', 1366, 900), ('tel360', 360, 780)]:
        ctx = nav.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1 if w > 400 else 2, accept_downloads=True)
        pg = ctx.new_page(); erreurs = []
        pg.on('console', lambda m: erreurs.append(m.text) if m.type == 'error' and 'logo.png' not in m.text and 'ERR_' not in m.text else None)
        pg.on('pageerror', lambda e: erreurs.append(str(e)))
        pg.goto(URL); pg.wait_for_timeout(600)
        for nom in PAGES:
            pg.evaluate(f"location.hash = '#{nom}'"); pg.wait_for_timeout(350)
            titre = pg.locator('main h1, main .message h2').first.inner_text()
            n_svg = pg.locator('main svg').count(); n_err = pg.locator('main .erreur').count()
            debord = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            actif = pg.locator('#menu a[aria-current="page"]').get_attribute('data-page')
            ok(f'{nomL} · page {nom} s\'affiche', n_err == 0 and titre and actif == nom, f'titre="{titre[:60]}" svg={n_svg}')
            ok(f'{nomL} · page {nom} sans débordement horizontal', debord <= 1, f'débordement={debord}px')
            pg.screenshot(path=str(CAP / f'{nomL}_{nom}.png'), full_page=True)
        ok(f'{nomL} · aucune erreur JavaScript', not erreurs, '; '.join(erreurs[:3]))
        ctx.close()

    # ---- tests fonctionnels (bureau)
    ctx = nav.new_context(viewport={'width': 1366, 'height': 900}, accept_downloads=True); pg = ctx.new_page(); pg.goto(URL + '#catalogue'); pg.wait_for_timeout(500)
    def chercher(titre='', auteur=''):
        pg.fill('#q-titre', titre); pg.fill('#q-auteur', auteur); pg.wait_for_timeout(450)
        return pg.locator('.resume-resultats b').first.inner_text(), pg.locator('table.tab tbody tr').all_inner_texts()
    n, l = chercher('', 'اجاثا كريستى'); ok('recherche auteur « اجاثا كريستى » trouve أجاثا كريستي', any('أجاثا كريستي' in x for x in l), f'{n} résultats')
    n, l = chercher('', 'أَجَاثَا كْرِيسْتِي'); ok('recherche avec voyelles (tashkil) tolérée', any('أجاثا كريستي' in x for x in l), f'{n} résultats')
    n, l = chercher('الايام', 'طه حسين'); ok('tâche 2 : « الايام » + « طه حسين » (sans hamza)', any('طه حسين' in x and '810.367' in x for x in l), f'{n} résultats : ' + ' / '.join(x.split('\t')[0] for x in l))
    n, l = chercher('810.367'); ok('recherche par cote 810.367', len(l) == 1 and '810.367' in l[0], n)
    n, l = chercher('840.10'); ok('cote 840.10 distincte de 840.1', len(l) == 1 and '840.10' in l[0] and 'معجم حكمة العرب' not in l[0], l[0][:40] if l else '')
    n, l = chercher('مكتبه'); ok('ة/ه : « مكتبه » trouve « مكتبة »', any('مكتبة' in x for x in l), n)
    chercher('', ''); pg.select_option('#q-famille', 'كتب بلغات أجنبية'); pg.wait_for_timeout(400)
    n = pg.locator('.resume-resultats b').first.inner_text(); ok('filtre famille « كتب بلغات أجنبية »', n.replace('\xa0', '').replace('\u2066', '').replace('\u2069', '') == '356', n)
    pg.select_option('#q-cat', 'كتب بالفرنسية') if pg.locator('#q-cat option', has_text='كتب بالفرنسية').count() else None
    pg.wait_for_timeout(400); n2 = pg.locator('.resume-resultats b').first.inner_text()
    ok('filtre catégorie dans la famille', n2.replace('\xa0', '').replace('\u2066', '').replace('\u2069', '') in ('241',), n2)
    pg.click('#q-vider'); pg.wait_for_timeout(300); pg.select_option('#q-langue', 'en'); pg.wait_for_timeout(400)
    n = pg.locator('.resume-resultats b').first.inner_text(); ok('filtre langue anglaise', n.replace('\xa0', '').replace('\u2066', '').replace('\u2069', '') == '115', n)
    pg.click('#q-vider'); pg.wait_for_timeout(300)
    # filtre partagé : clic sur une catégorie page الرصيد -> visible dans الفهرس et الجودة
    pg.evaluate("location.hash='#fonds'"); pg.wait_for_timeout(300)
    pg.locator('.barre.cliquable', has_text='التاريخ').first.click(); pg.wait_for_timeout(300)
    pill = pg.locator('#filtres-actifs').inner_text()
    pg.evaluate("location.hash='#catalogue'"); pg.wait_for_timeout(400)
    sel = pg.eval_on_selector('#q-cat', 'e => e.value'); n = pg.locator('.resume-resultats b').first.inner_text()
    ok('clic sur une catégorie (الرصيد) la sélectionne dans الفهرس', 'التاريخ' in pill and sel == 'التاريخ' and n.replace('\xa0', '').replace('\u2066', '').replace('\u2069', '') == '154', f'{sel} {n}')
    pg.evaluate("location.hash='#qualite'"); pg.wait_for_timeout(400)
    n = pg.locator('.resume-resultats b').first.inner_text(); ok('le même filtre s\'applique à la liste qualité', n.replace('\xa0', '').replace('\u2066', '').replace('\u2069', '') == '31', n)
    with pg.expect_download() as dl: pg.click('#f-export')
    chemin = dl.value.path(); txt = open(chemin, encoding='utf-8-sig').read().splitlines()
    ok('export CSV des fiches (filtré)', len(txt) == 32 and txt[0].startswith('رقم التصنيف'), f'{len(txt) - 1} lignes')
    pg.locator('#filtres-actifs button').first.click(); pg.wait_for_timeout(300)
    n = pg.locator('.resume-resultats b').first.inner_text(); ok('retrait du filtre -> 143 fiches', n.replace('\xa0', '').replace('\u2066', '').replace('\u2069', '') == '143', n)
    pg.evaluate("location.hash='#qualite'"); pg.locator('.barre.cliquable').first.click(); pg.wait_for_timeout(300)
    n = pg.locator('.resume-resultats b').first.inner_text(); ok('clic sur un motif filtre la liste (94 décalés)', n.replace('\xa0', '').replace('\u2066', '').replace('\u2069', '') == '94', n)
    # tâche 1 : recommandations visibles
    pg.evaluate("location.hash='#usage'"); pg.wait_for_timeout(300)
    reco = pg.locator('.reco').inner_text(); ok('tâche 1 : encadré de recommandations (الفلسفة وعلم النفس en tête)', reco.find('الفلسفة وعلم النفس') >= 0, reco[:80].replace('\n', ' '))
    # infos-bulles
    pg.evaluate("location.hash='#temps'"); pg.wait_for_timeout(300)
    pg.locator('main svg rect').nth(20).hover(); pg.wait_for_timeout(200)
    ok('info-bulle au survol (série mensuelle)', 'visible' in pg.get_attribute('#bulle', 'class'), pg.inner_text('#bulle')[:40].replace('\n', ' '))
    txt4 = pg.locator('main').inner_text()
    ok('octobre 2026 marqué incomplet', 'غير مكتمل' in txt4)
    ctx.close(); nav.close()

ko = [r for r in resultats if not r[1]]
print(f'\n{len(resultats) - len(ko)}/{len(resultats)} tests réussis')
json.dump([{'test': a, 'ok': b, 'detail': c} for a, b, c in resultats], open(CAP / 'resultats.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
sys.exit(1 if ko else 0)
