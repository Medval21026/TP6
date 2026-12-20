"""Mise à jour complète du tableau de bord Iqraa Ma3i (TP 6, chemin B).

Usage (dans le dossier du projet) :
    python mettre_a_jour.py

Étapes :
  1. exécute prep.py  : data/  ->  dashboard_data/  (les 17 tables)
  2. vérifie que les 17 tables sont là et non vides
  3. copie les tables dans site/data/ et écrit site/data/donnees.js (lu par site/index.html)
  4. régénère tables_dashboard.xlsx (pour le chemin A), sauf avec --sans-excel

Ce script ne modifie jamais les fichiers de data/.
Options : --data DOSSIER  --tables DOSSIER  --site DOSSIER  --sans-excel
"""
import argparse, csv, json, os, shutil, subprocess, sys
from datetime import datetime

ICI = os.path.dirname(os.path.abspath(__file__))
TABLES = ['chiffres_cles', 'categories_usage', 'familles', 'langues', 'auteurs_top', 'prets_mois', 'prets_jour',
          'prets_jour_semaine', 'durees', 'durees_tranches', 'exemplaires', 'exemplaires_distribution', 'series',
          'catalogue', 'anomalies', 'anomalies_par_categorie', 'journal_nettoyage']


def lire_csv(chemin):
    """Lit un CSV en texte, sans aucune conversion (la cote 840.10 reste 840.10)."""
    with open(chemin, encoding='utf-8', newline='') as f:
        lignes = list(csv.reader(f))
    return {'colonnes': lignes[0], 'lignes': lignes[1:]} if lignes else {'colonnes': [], 'lignes': []}


def main():
    # Console Windows (cp1252) : sans cela, l'affichage de l'arabe par prep.py fait échouer la mise à jour.
    for flux in (sys.stdout, sys.stderr):
        if hasattr(flux, 'reconfigure'):
            flux.reconfigure(encoding='utf-8', errors='replace')
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--data', default=os.path.join(ICI, 'data'))
    ap.add_argument('--tables', default=os.path.join(ICI, 'dashboard_data'))
    ap.add_argument('--site', default=os.path.join(ICI, 'site', 'data'))
    ap.add_argument('--sans-excel', action='store_true')
    a = ap.parse_args()

    if not os.path.exists(os.path.join(a.data, 'books.csv')):
        sys.exit(f"ERREUR : {a.data}/books.csv introuvable.")

    print('1/4  prep.py ...')
    r = subprocess.run([sys.executable, os.path.join(ICI, 'prep.py'), a.data, a.tables], capture_output=True, text=True,
                       encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONUTF8': '1', 'PYTHONIOENCODING': 'utf-8'})
    if r.returncode != 0:
        print(r.stdout); print(r.stderr)
        sys.exit("ERREUR : prep.py a échoué (voir le message ci-dessus). Le tableau de bord n'a pas été modifié.")

    print('2/4  vérification des 17 tables ...')
    donnees = {}
    for t in TABLES:
        chemin = os.path.join(a.tables, t + '.csv')
        if not os.path.exists(chemin):
            sys.exit(f"ERREUR : table manquante {chemin}")
        donnees[t] = lire_csv(chemin)
        if t not in ('journal_nettoyage', 'anomalies', 'series', 'exemplaires') and not donnees[t]['lignes']:
            sys.exit(f"ERREUR : table vide {t}")
    n_cat = len(donnees['catalogue']['lignes'])
    print(f"     catalogue : {n_cat} exemplaires ; catégories : {len(donnees['categories_usage']['lignes'])}")

    print('3/4  copie vers le site ...')
    os.makedirs(a.site, exist_ok=True)
    for t in TABLES:
        shutil.copyfile(os.path.join(a.tables, t + '.csv'), os.path.join(a.site, t + '.csv'))
    meta = {'genere_le': datetime.now().strftime('%Y-%m-%d %H:%M'), 'source_books': os.path.abspath(os.path.join(a.data, 'books.csv'))}
    with open(os.path.join(a.site, 'donnees.js'), 'w', encoding='utf-8') as f:
        f.write('// Fichier produit par mettre_a_jour.py : ne pas modifier à la main.\n')
        f.write('window.DONNEES = ' + json.dumps(donnees, ensure_ascii=False, separators=(',', ':')) + ';\n')
        f.write('window.DONNEES_META = ' + json.dumps({'genere_le': meta['genere_le']}, ensure_ascii=False) + ';\n')

    if not a.sans_excel:
        print('4/4  tables_dashboard.xlsx ...')
        try:
            import pandas as pd
            # Les cotes restent du texte (840.10 ne doit pas devenir 840.1) ; les mesures restent des nombres.
            TEXTE = {'id_unique': str, 'book_id': str, 'classe': str, 'numero': str, 'cotes': str, 'volume': str,
                     'volumes_presents': str, 'volumes_manquants': str, 'exemplaires': str}
            with pd.ExcelWriter(os.path.join(ICI, 'tables_dashboard.xlsx')) as w:
                for t in sorted(TABLES):
                    types = dict(TEXTE)
                    if t not in ('exemplaires_distribution',):
                        types.pop('exemplaires')            # nombre d'exemplaires = mesure, sauf l'étiquette « 5 et plus »
                    df = pd.read_csv(os.path.join(a.tables, t + '.csv'), dtype=types, keep_default_na=False, na_values=[''])
                    df.to_excel(w, sheet_name=t[:31], index=False)
        except Exception as e:  # le classeur ne sert qu'au chemin A : on ne bloque pas la mise à jour du site
            print('     (classeur non régénéré :', e, ')')
    else:
        print('4/4  classeur Excel ignoré (--sans-excel)')
    print('Terminé. Ouvrez site/index.html (ou rechargez la page) pour voir les nouvelles données.')


if __name__ == '__main__':
    main()
