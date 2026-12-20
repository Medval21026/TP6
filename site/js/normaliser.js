/* normaliser() : réécriture en JavaScript de la fonction du même nom dans prep.py.
   Elle doit donner exactement le même résultat, car la colonne `recherche` du catalogue
   a été produite par la version Python. Testée sur tout le catalogue (tests/test_normaliser.mjs). */
(function (racine) {
  const TASHKIL = /[\u0610-\u061A\u064B-\u065F\u0670\u0640]/g;   // voyelles brèves, shadda, sukun, tatweel
  function normaliser(texte) {
    let s = String(texte == null ? '' : texte).normalize('NFKC');
    s = s.replace(TASHKIL, '');
    s = s.replace(/[أإآٱ]/g, 'ا');
    s = s.replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    s = s.replace(/[^\p{L}\p{N}_\s]/gu, ' ');                    // équivalent de [^\w\s] en Python 3 (Unicode)
    return s.replace(/\s+/g, ' ').trim().toLowerCase();
  }
  racine.normaliser = normaliser;
  if (typeof module !== 'undefined') module.exports = { normaliser };
})(typeof window !== 'undefined' ? window : globalThis);
