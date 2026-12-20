/* commun.js : données, état unique, formats, info-bulle et petits composants partagés par les 7 pages. */
'use strict';

/* ------------------------------------------------------------------ données */
const NUMERIQUES = new Set(['livres', 'prets', 'prets_2024', 'prets_2025', 'prets_2026', 'titres', 'auteurs', 'a_verifier', 'part_arabe',
  'prets_par_livre', 'part_fonds', 'part_prets', 'ecart_points', 'prets_mois_2024', 'prets_mois_2025', 'prets_mois_2026', 'pct_a_verifier',
  'part', 'exemplaires', 'mois_num', 'moyenne_3_mois', 'annee', 'jours', 'jours_avec_pret', 'moyenne_par_jour_avec_pret', 'ordre',
  'exemplaires_du_titre', 'nb_presents', 'dernier', 'nb_manquants', 'aucune', 'auteur manquant', 'auteur/titre décalés', 'cote en double',
  'titre manquant', 'volume dans le champ auteur']);
const TEXTE_TOUJOURS = { exemplaires_distribution: ['exemplaires'] };   // « 5 et plus » est une étiquette
const BOOLEENS = new Set(['mois_incomplet', 'jour_sans_pret', 'a_verifier', 'complete']);

function table(nom) {
  const t = window.DONNEES && window.DONNEES[nom];
  if (!t) throw new Error('الجدول غير موجود: ' + nom);
  const texte = new Set(TEXTE_TOUJOURS[nom] || []);
  return t.lignes.map(l => {
    const o = {};
    t.colonnes.forEach((c, i) => {
      const v = l[i];
      if (nom === 'catalogue' && c === 'a_verifier') o[c] = v === 'True';
      else if (BOOLEENS.has(c) && nom !== 'categories_usage') o[c] = v === 'True';
      else if (NUMERIQUES.has(c) && !texte.has(c) && v !== '') o[c] = +v;
      else o[c] = v;
    });
    return o;
  });
}

const D = {};   // toutes les tables, chargées une fois
function chargerDonnees() {
  ['chiffres_cles', 'categories_usage', 'familles', 'langues', 'auteurs_top', 'prets_mois', 'prets_jour', 'prets_jour_semaine', 'durees',
   'durees_tranches', 'exemplaires', 'exemplaires_distribution', 'series', 'catalogue', 'anomalies', 'anomalies_par_categorie',
   'journal_nettoyage'].forEach(n => { D[n] = table(n); });
  D.k = {};
  D.chiffres_cles.forEach(r => { D.k[r.indicateur] = r.indicateur === 'date_donnees' ? r.valeur : +r.valeur; });
  D.dateDonnees = D.k.date_donnees || CONFIG.dateParDefaut;
  // correspondances utiles
  D.catParAr = new Map(D.categories_usage.map(c => [c.categorie_ar, c]));
  D.catalogue.forEach(r => {
    r._titre = normaliser(r.title);
    r._auteur = normaliser(r.author + ' ' + r.auteur_reference);
  });
  D.idParTitre = new Map();
}

/* ------------------------------------------------------------------ charte */
const COUL = { petrole: '#284a5d', sarcelle: '#084858', clair: '#bfd7e3', fond: '#f8fafc', bord: '#e2e8f0', texte: '#020817', second: '#64748b',
  alerte: '#b91c1c', seq: ['#eef4f7', '#bfd7e3', '#6f9bb3', '#284a5d', '#0f2a38'] };
const FAMILLES = [   // ordre et couleurs imposés par la charte
  { ar: 'أدب', fr: 'Littérature', c: '#285e8c' },
  { ar: 'علوم شرعية', fr: 'Sciences islamiques', c: '#3a9a7e' },
  { ar: 'علوم إنسانية واجتماعية', fr: 'Sciences humaines et sociales', c: '#c27c2c' },
  { ar: 'تنمية بشرية', fr: 'Développement personnel', c: '#a63d50' },
  { ar: 'كتب بلغات أجنبية', fr: 'Livres en langues étrangères', c: '#8e78bf' },
  { ar: 'مراجع ومتنوعات', fr: 'Références et divers', c: '#8a96a3' }];
const coulFamille = ar => (FAMILLES.find(f => f.ar === ar) || { c: '#94a3b8' }).c;
const echelleSeq = max => d3.scaleLinear().domain([0, max * 0.25, max * 0.5, max * 0.75, max]).range(COUL.seq).clamp(true);

/* ------------------------------------------------------------------ formats : 4 047 ; 0,69 ; 25,4 % */
const ESP = '\u00a0', LRI = '\u2066', PDI = '\u2069';
function grouper(s) { const [e, d] = s.split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, ESP) + (d ? ',' + d : ''); }
function fEnt(n) { return n == null || isNaN(n) ? '—' : LRI + (n < 0 ? '−' : '') + grouper(String(Math.round(Math.abs(n)))) + PDI; }   // isolé : 4 047 ne devient pas 047 4 en RTL
function fDec(n, d = 1) { return n == null || isNaN(n) ? '—' : LRI + (n < 0 ? '−' : '') + grouper(Math.abs(n).toFixed(d)) + PDI; }
function fDecBrut(n, d = 1) { return (n < 0 ? '−' : '') + grouper(Math.abs(n).toFixed(d)); }
function fPct(x, d = 1) { return x == null || isNaN(x) ? '—' : LRI + fDecBrut(x * 100, d) + ESP + '%' + PDI; }
function fSigne(n, d = 1, suffixe = '') { return LRI + (n > 0 ? '+' : n < 0 ? '−' : '') + fDecBrut(Math.abs(n), d) + suffixe.replace(/^ /, ESP) + PDI; }
function fCote(c) { return LRI + c + PDI; }
const MOIS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function fDate(iso) { const [a, m, j] = iso.split('-').map(Number); return `${j} ${MOIS_AR[m - 1]} ${a}`; }
function fMois(iso) { const [a, m] = iso.split('-').map(Number); return `${MOIS_AR[m - 1]} ${a}`; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ------------------------------------------------------------------ état unique (un seul « parent ») */
const ETAT = { page: 'synthese', famille: '', categorie: '', langue: '', titre: '', auteur: '', motif: '', nbResultats: 50, voirCompletes: false };
const PAGES = {};   // remplies par pages.js : nom -> fonction de rendu
let rendreEnCours = null;
function changer(patch, { garderDefilement = true } = {}) {
  Object.assign(ETAT, patch);
  if ('categorie' in patch && patch.categorie) {          // une catégorie implique sa famille
    const c = D.catParAr.get(patch.categorie); if (c && ETAT.famille && ETAT.famille !== c.famille_ar) ETAT.famille = c.famille_ar;
  }
  if ('famille' in patch && ETAT.categorie) {
    const c = D.catParAr.get(ETAT.categorie); if (c && patch.famille && c.famille_ar !== patch.famille) ETAT.categorie = '';
  }
  const y = window.scrollY;
  rendre();
  if (garderDefilement) window.scrollTo(0, y);
}
function basculerCategorie(cat) { changer({ categorie: ETAT.categorie === cat ? '' : cat, nbResultats: 50 }); }

function rendreFiltresActifs() {
  const z = document.getElementById('filtres-actifs'); const p = [];
  if (ETAT.famille) p.push(['famille', 'الفئة: ' + ETAT.famille]);
  if (ETAT.categorie) p.push(['categorie', 'القسم: ' + ETAT.categorie]);
  if (ETAT.langue) p.push(['langue', 'اللغة: ' + (D.langues.find(l => l.langue === ETAT.langue) || {}).langue_ar]);
  z.innerHTML = p.length ? '<span style="color:var(--second)">التصفية المطبقة على كل الصفحات:</span>' +
    p.map(([k, t]) => `<span class="pastille">${esc(t)}<button type="button" data-retirer="${k}" aria-label="إزالة ${esc(t)}">×</button></span>`).join('') +
    (p.length > 1 ? '<button type="button" class="pastille" data-retirer="tout" style="border:0;cursor:pointer;padding:2px 12px">مسح الكل</button>' : '') : '';
  z.querySelectorAll('[data-retirer]').forEach(b => b.onclick = () => {
    const k = b.dataset.retirer; changer(k === 'tout' ? { famille: '', categorie: '', langue: '' } : { [k]: '' });
  });
}

function rendre() {
  document.querySelectorAll('#menu a').forEach(a => { if (a.dataset.page === ETAT.page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  rendreFiltresActifs();
  const main = document.getElementById('contenu');
  cacherBulle();
  try { main.innerHTML = ''; PAGES[ETAT.page](main); }
  catch (e) { console.error(e); main.innerHTML = `<div class="erreur">تعذر عرض هذه الصفحة: ${esc(e.message)}</div>`; }
}

/* ------------------------------------------------------------------ info-bulle (souris et toucher) */
const bulle = () => document.getElementById('bulle');
function montrerBulle(ev, html) {
  const b = bulle(); b.innerHTML = html; b.classList.add('visible');
  const x = ev.touches ? ev.touches[0].clientX : ev.clientX, y = ev.touches ? ev.touches[0].clientY : ev.clientY;
  const w = b.offsetWidth, h = b.offsetHeight;
  let gx = x - w - 14; if (gx < 8) gx = Math.min(x + 14, window.innerWidth - w - 8);
  let gy = y - h - 12; if (gy < 8) gy = y + 16;
  b.style.left = Math.max(8, gx) + 'px'; b.style.top = gy + 'px';
}
function cacherBulle() { const b = bulle(); if (b) b.classList.remove('visible'); }
function lierBulle(sel, html) {   // sel : sélection d3 ; html : d => contenu
  sel.on('mousemove', (ev, d) => montrerBulle(ev, html(d))).on('mouseleave', cacherBulle)
     .on('touchstart', (ev, d) => montrerBulle(ev, html(d)), { passive: true });
}
document.addEventListener('scroll', cacherBulle, { passive: true });

/* ------------------------------------------------------------------ composants */
function el(parent, tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; parent.appendChild(e); return e; }
function carte(parent, cls, titre, sous) {
  const c = el(parent, 'section', 'carte ' + (cls || ''));
  if (titre) el(c, 'h2', null, titre);
  if (sous) el(c, 'p', 'sous', sous);
  return c;
}
function entetePage(main, titre, question) {
  el(main, 'h1', 'page-titre', titre);
  el(main, 'p', 'page-question', question);
  return el(main, 'div', 'grille');
}
function note(parent, html) { return el(parent, 'div', 'note', html); }

/* Barres horizontales en HTML : bonne lecture de droite à gauche et sur téléphone.
   lignes : [{cle, etiq, valeur, texteValeur, couleur, bulle, attenue, choisie}] */
function barresHTML(parent, lignes, { max, surClic, largeurEtiq } = {}) {
  const m = max || d3.max(lignes, l => l.valeur) || 1;
  const z = el(parent, 'div', 'barres');
  lignes.forEach(l => {
    const r = el(z, 'div', 'barre' + (surClic ? ' cliquable' : '') + (l.attenue ? ' attenue' : '') + (l.choisie ? ' choisie' : ''));
    if (largeurEtiq) r.style.gridTemplateColumns = `minmax(84px, ${largeurEtiq}) 1fr`;
    r.innerHTML = `<div class="etiq" title="${esc(l.titreBrut || '')}">${l.etiq}</div><div class="piste"><div class="rempli" style="width:calc(${Math.max(0, l.valeur / m) * 100}% - ${String(l.texteValeur).replace(/<[^>]+>/g, '').length * 7 + 12}px * ${Math.max(0, l.valeur / m)});background:${l.couleur || COUL.clair}"></div><span class="val">${l.texteValeur}</span></div>`;
    if (surClic) { r.tabIndex = 0; r.setAttribute('role', 'button'); r.onclick = () => surClic(l); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); surClic(l); } }; }
    if (l.bulle) { r.onmousemove = e => montrerBulle(e, l.bulle); r.onmouseleave = cacherBulle; }
  });
  return z;
}
function legendeFamilles(parent, { interactive = true, presentes } = {}) {
  const lg = el(parent, 'div', 'legende');
  FAMILLES.filter(f => !presentes || presentes.has(f.ar)).forEach(f => {
    if (interactive) {
      const b = el(lg, 'button', null, `<i style="background:${f.c}"></i>${f.ar}`);
      b.type = 'button'; b.setAttribute('aria-pressed', ETAT.famille === f.ar);
      b.onclick = () => changer({ famille: ETAT.famille === f.ar ? '' : f.ar });
    } else el(lg, 'span', null, `<i style="background:${f.c}"></i>${f.ar}`);
  });
  return lg;
}
function svgDans(parent, w, h, cls) {
  return d3.select(parent).append('svg').attr('viewBox', `0 0 ${w} ${h}`).attr('class', cls || null).attr('role', 'img');
}
function telechargerCSV(nom, colonnes, lignes) {
  const q = v => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const txt = '\ufeff' + [colonnes.map(c => q(c[1])).join(','), ...lignes.map(l => colonnes.map(c => q(l[c[0]])).join(','))].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' })); a.download = nom;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const filtreCat = c => (!ETAT.famille || c.famille_ar === ETAT.famille) && (!ETAT.categorie || c.categorie_ar === ETAT.categorie);
