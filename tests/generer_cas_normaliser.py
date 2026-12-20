"""Produit tests/cas_normaliser.json : entrées du catalogue brut + cas du guide, normalisées par la fonction de prep.py."""
import json, os, re, unicodedata, sys, csv
ICI = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(ICI, '..', 'prep.py'), encoding='utf-8').read()
# on reprend la fonction normaliser() de prep.py telle quelle (sans exécuter le reste du script)
bloc = src[src.index('TASHKIL ='):src.index("books = pd.read_csv")]
ns = {'re': re, 'unicodedata': unicodedata}; exec(bloc, ns)
normaliser = ns['normaliser']
entrees = set()
with open(os.path.join(ICI, '..', 'data', 'books.csv'), encoding='utf-8', newline='') as f:
    for r in csv.DictReader(f):
        entrees.update([r['title'], r['author'], r['category']])
entrees.update(['أجاثا كريستى', 'اجاثا كريستي', 'أَجَاثَا كْرِيسْتِي', 'الأيام', 'الايام', 'طه حسين', 'مؤسسة', 'رئيس', 'ٱلقرآن', 'Le Petit Prince', "L'Étranger", '١٢٣', 'ﻻ', 'مكتبة  اقرأ   معي'])
cas = [[e, normaliser(e)] for e in sorted(entrees)]
json.dump(cas, open(os.path.join(ICI, 'cas_normaliser.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(cas), 'cas')
