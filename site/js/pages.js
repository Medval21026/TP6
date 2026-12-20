/* pages.js : les 7 pages du tableau de bord. Chaque page lit ETAT et D ; aucune page n'en appelle une autre.
   Tous les chiffres et toutes les phrases sont calculés à partir des tables de dashboard_data/ :
   si books.csv change et que prep.py est relancé, les titres-phrases suivent. */
'use strict';

/* ================================================================== 1 · الملخص */
PAGES.synthese = main => {
  const k = D.k, cu = D.categories_usage, pm = D.prets_mois;
  const dateTxt = fDate(D.dateDonnees);
  const evol = k.prets_mois_2026 / k.prets_mois_2025 - 1;
  const hausse = evol > 0;

  const msg = el(main, 'div', 'message');
  el(msg, 'h2', null, hausse ? 'الإعارات ترتفع من جديد في 2026 بعد سنة 2025 أهدأ' : 'الإعارات في 2026 أقل من مستوى 2025');
  el(msg, 'p', null, `${fDec(k.prets_mois_2026)} إعارة في الشهر في المتوسط سنة 2026 (حتى ${dateTxt}) مقابل ${fDec(k.prets_mois_2025)} في 2025، أي ${fSigne(evol * 100, 0, ' %')}` +
    (k.prets_mois_2026 < k.prets_mois_2024 ? `، دون مستوى 2024 (${fDec(k.prets_mois_2024)} في الشهر).` : '.'));

  const t = el(main, 'div', 'tuiles');
  const tuile = (v, l, ctx, cls = '') => el(t, 'div', 'tuile ' + cls, `<div class="v">${v}</div><div class="l">${l}</div><div class="ctx">${ctx}</div>`);
  tuile(fEnt(k.exemplaires), 'نسخة في الفهرس', `موزعة على ${fEnt(k.categories)} قسما و${FAMILLES.length} فئات`);
  tuile(fEnt(k.titres), 'عنوانا مختلفا', `أي ${fDec(k.exemplaires / k.titres, 2)} نسخة لكل عنوان في المتوسط`);
  tuile(fEnt(k.auteurs), 'مؤلفا', 'بعد توحيد طرق كتابة أسماء المؤلفين الأكثر حضورا');
  tuile(fEnt(k.prets_total_mois), 'إعارة منذ يناير 2024', `حتى ${dateTxt}، منها ${fEnt(k.prets_total_categories)} منسوبة إلى قسم`);
  tuile(`${fDec(k.prets_mois_2026)} <span class="fleche-haut" aria-hidden="true">${hausse ? '▲' : '▼'}</span>`, 'إعارة في الشهر سنة 2026',
    `مقابل ${fDec(k.prets_mois_2025)} في 2025 (${fSigne(evol * 100, 0, ' %')})؛ 2026 حتى ${dateTxt}`, 'reponse');
  tuile(fEnt(k.fiches_a_verifier), 'بطاقة تحتاج مراجعة', `${fPct(k.fiches_a_verifier / k.exemplaires)} من الفهرس، تنتظر تصحيح المتطوعين`, 'alerte');

  const g = el(main, 'div', 'grille');
  // --- trois conclusions (calculées)
  const c1 = carte(g, 'c7', 'ثلاث خلاصات');
  const rom = cu.slice().sort((a, b) => b.prets - a.prets)[0];
  const moy = k.prets_total_categories / d3.sum(cu, c => c.livres);
  const meilleur = cu.slice().sort((a, b) => b.prets / b.livres - a.prets / a.livres)[0];
  const faibles = cu.filter(c => c.prets / c.livres < 0.1), zero = cu.filter(c => c.prets === 0);
  const famFaibles = [...new Set(faibles.map(c => c.famille_ar))];
  const ul = el(c1, 'ol', 'conclusions');
  el(ul, 'li', null, `<b>${esc(rom.categorie_ar)}</b> تشغل ${fPct(rom.livres / d3.sum(cu, c => c.livres))} من الرصيد لكنها تمثل <b>${fPct(rom.prets / k.prets_total_categories)}</b> من الإعارات: هي التي تحمل الإقبال على المكتبة.`);
  el(ul, 'li', null, `<b>${esc(meilleur.categorie_ar)}</b> أكثر الأقسام إعارة قياسا بحجمها: <b>${fDec(meilleur.prets / meilleur.livres, 2)}</b> إعارة لكل كتاب مقابل ${fDec(moy, 2)} في المتوسط، مع ${fEnt(meilleur.livres)} كتابا فقط. هو أول قسم يستحق التعزيز.`);
  el(ul, 'li', null, `${zero.length ? `<b>${zero.length}</b> قسم بلا أي إعارة (${zero.map(c => esc(c.categorie_ar)).join('، ')}) و` : ''}<b>${faibles.length}</b> أقسام دون 0,1 إعارة لكل كتاب` +
    (famFaibles.length === 1 ? `، كلها من فئة ${esc(famFaibles[0])}` : '') + ': تستحق المراجعة قبل أي شراء جديد في هذه الأقسام.');
  // --- mini-série
  const sp = el(c1, 'div'); sp.style.marginTop = '14px';
  el(sp, 'div', 'sous', 'الإعارات الشهرية منذ يناير 2024 (الأحدث على اليسار؛ الأحمر: شهر غير مكتمل)');
  sparkline(sp, pm);

  // --- informations sur les données
  const c2 = carte(g, 'c5 infos', 'عن البيانات');
  el(c2, 'dl', null, `<dt>المصدر</dt><dd>${esc(CONFIG.source)}</dd><dt>تاريخ البيانات</dt><dd>${dateTxt}</dd>
    <dt>الترخيص</dt><dd><span class="num">${esc(CONFIG.licence)}</span></dd><dt>الفترة</dt><dd>الإعارات من يناير 2024 إلى ${dateTxt}</dd>
    <dt>آخر تحديث</dt><dd><span class="num">${esc((window.DONNEES_META || {}).genere_le || '—')}</span></dd>`);
  el(c2, 'h2', null, 'ما لا تقوله البيانات').style.marginTop = '14px';
  el(c2, 'ul', 'limites', `<li>لا توجد أي معلومة عن المستعيرين.</li>
    <li>الإعارات معروفة <b>حسب القسم فقط</b>، لا حسب العنوان: لا نعرف أي كتاب أعير.</li>
    <li>سنة 2026 غير مكتملة (حتى ${dateTxt}) وشهر أكتوبر 2026 غير مكتمل: تقارن السنوات بالمتوسط الشهري، لا بالمجموع.</li>
    <li>النسب (حصة، إعارة لكل كتاب) لا تُجمع.</li>`);
  note(c2, `<b>ثلاثة مجاميع للإعارات:</b> ${fEnt(k.prets_total_mois)} حسب الأشهر وحسب الأيام (وهو الأشمل)، ${fEnt(k.prets_total_categories)} حسب الأقسام، و${fEnt(d3.sum(D.durees, d => d.prets))} حسب المدة.
    الفرق مع الأقسام (${fEnt(k.prets_total_mois - k.prets_total_categories)}) موجود في كل سنة: على الأرجح إعارات لم يُسجَّل قسمها. والمدة لا تُعرف إلا للكتب التي أُعيدت: الفرق (${fEnt(k.prets_total_mois - d3.sum(D.durees, d => d.prets))}) هو على الأرجح كتب لم تُرجع بعد أو لم يُسجَّل رجوعها. هذه فرضيات لا تسمح الملفات بالتحقق منها.`);
};

function sparkline(parent, pm) {
  const W = 640, H = 96, m = 6;
  const svg = svgDans(parent, W, H);
  const x = d3.scaleLinear().domain([0, pm.length - 1]).range([W - m, m]);       // le temps va de droite à gauche
  const y = d3.scaleLinear().domain([0, d3.max(pm, d => d.prets)]).range([H - m, m + 10]);
  const complets = pm.filter(d => !d.mois_incomplet);
  svg.append('path').datum(complets).attr('fill', 'none').attr('stroke', COUL.petrole).attr('stroke-width', 2)
    .attr('d', d3.line().x(d => x(pm.indexOf(d))).y(d => y(d.prets)));
  pm.forEach((d, i) => { if (d.mois_incomplet) {
    svg.append('line').attr('x1', x(i - 1)).attr('x2', x(i)).attr('y1', y(pm[i - 1].prets)).attr('y2', y(d.prets)).attr('stroke', COUL.alerte).attr('stroke-dasharray', '3 3').attr('stroke-width', 2);
    svg.append('circle').attr('cx', x(i)).attr('cy', y(d.prets)).attr('r', 4).attr('fill', COUL.alerte);
  } });
  const imax = d3.maxIndex(pm, d => d.prets);
  svg.append('circle').attr('cx', x(imax)).attr('cy', y(pm[imax].prets)).attr('r', 3.5).attr('fill', COUL.petrole);
  svg.append('text').attr('x', x(imax)).attr('y', y(pm[imax].prets) - 6).attr('text-anchor', 'middle').attr('class', 'annot-sec').text(`${fMois(pm[imax].mois)}: ${fEnt(pm[imax].prets)}`);
  const pts = svg.selectAll('rect.cible').data(pm).join('rect').attr('x', (d, i) => x(i) - 8).attr('width', 16).attr('y', 0).attr('height', H).attr('fill', 'transparent');
  lierBulle(pts, d => `<b>${fMois(d.mois)}</b><br>${fEnt(d.prets)} إعارة${d.mois_incomplet ? `<br><span style="color:${COUL.alerte}">شهر غير مكتمل (حتى ${fDate(D.dateDonnees)})</span>` : ''}`);
}

/* ================================================================== 2 · الرصيد */
PAGES.fonds = main => {
  const cu = D.categories_usage, total = d3.sum(cu, c => c.livres);
  const tri = cu.slice().sort((a, b) => b.livres - a.livres);
  const g = entetePage(main, 'الرصيد: من أي كتب تتكون المكتبة؟', 'عدد الكتب على الرفوف حسب القسم والفئة واللغة، والمؤلفون الأكثر حضورا. اضغط على قسم لتحديده في كل الصفحات.');

  const c1 = carte(g, 'c7', `${esc(tri[0].categorie_ar)} وحدها ${fEnt(tri[0].livres)} كتابا، أي ${fPct(tri[0].livres / total)} من الرصيد`,
    `الأقسام الـ${cu.length} مرتبة حسب عدد الكتب، ملونة حسب الفئة`);
  legendeFamilles(c1);
  barresHTML(c1, tri.map(c => ({
    cle: c.categorie_ar, etiq: `<span class="puce" style="background:${coulFamille(c.famille_ar)}"></span>${esc(c.categorie_ar)}`, titreBrut: c.categorie_ar,
    valeur: c.livres, texteValeur: fEnt(c.livres), couleur: coulFamille(c.famille_ar), attenue: !filtreCat(c) && (ETAT.famille || ETAT.categorie), choisie: ETAT.categorie === c.categorie_ar,
    bulle: `<b>${esc(c.categorie_ar)}</b> (${esc(c.categorie_fr)})<br>${fEnt(c.livres)} كتابا · ${fPct(c.livres / total)} من الرصيد<br>${fEnt(c.titres)} عنوانا · الفئة: ${esc(c.famille_ar)}`
  })), { surClic: l => basculerCategorie(l.cle) });
  if (total !== D.k.exemplaires) note(c1, `المجموع هنا ${fEnt(total)} كتابا (جدول الأقسام، وهو نفس مصدر الإعارات)، مقابل ${fEnt(D.k.exemplaires)} بطاقة في الفهرس. الفرق (${fEnt(D.k.exemplaires - total)}) يقابل أرقام تصنيف مسجلة مرتين في الفهرس (انظر صفحة الجودة).`);

  const col = el(g, 'div', 'c5'); col.style.display = 'grid'; col.style.gap = '16px'; col.style.alignContent = 'start';
  const fam = D.familles.slice().sort((a, b) => b.livres - a.livres);
  const c2 = carte(col, '', `${esc(fam[0].famille_ar)} ${fPct(fam[0].livres / d3.sum(fam, f => f.livres))} من الرصيد، تليها ${esc(fam[1].famille_ar)} بـ${fPct(fam[1].livres / d3.sum(fam, f => f.livres))}`, 'الرصيد حسب الفئات الست');
  barresHTML(c2, fam.map(f => ({ cle: f.famille_ar, etiq: esc(f.famille_ar), valeur: f.livres, couleur: coulFamille(f.famille_ar),
    texteValeur: `${fEnt(f.livres)} · ${fPct(f.livres / d3.sum(fam, x => x.livres))}`, attenue: ETAT.famille && ETAT.famille !== f.famille_ar, choisie: ETAT.famille === f.famille_ar,
    bulle: `<b>${esc(f.famille_ar)}</b><br>${fEnt(f.livres)} كتابا · ${fEnt(f.prets)} إعارة` })), { surClic: l => changer({ famille: ETAT.famille === l.cle ? '' : l.cle }), largeurEtiq: '45%' });

  const lg = D.langues.slice().sort((a, b) => b.livres - a.livres);
  const c3 = carte(col, '', `${fPct(lg[0].livres / d3.sum(lg, l => l.livres))} من الكتب ${lg[0].langue === 'ar' ? 'بالعربية' : esc(lg[0].langue_ar)}`, 'لغات الرصيد (حسب الفهرس، كل النسخ)');
  barresHTML(c3, lg.map((l, i) => ({ cle: l.langue, etiq: esc(l.langue_ar), valeur: l.livres, couleur: i === 0 ? COUL.petrole : COUL.clair,
    texteValeur: `${fEnt(l.livres)} · ${fPct(l.livres / d3.sum(lg, x => x.livres))}`, choisie: ETAT.langue === l.langue, attenue: ETAT.langue && ETAT.langue !== l.langue })),
    { surClic: l => changer({ langue: ETAT.langue === l.cle ? '' : l.cle }), largeurEtiq: '45%' });
  note(c3, 'اللغة مستنتجة من حروف العنوان، ومن رقم التصنيف للكتب الفرنسية (410) والإنجليزية (420).');

  let au = D.auteurs_top.slice();
  if (ETAT.categorie) au = au.filter(a => a.categorie_principale === ETAT.categorie);
  else if (ETAT.famille) au = au.filter(a => (D.catParAr.get(a.categorie_principale) || {}).famille_ar === ETAT.famille);
  au = au.sort((a, b) => b.titres - a.titres || b.exemplaires - a.exemplaires).slice(0, 15);
  const c4 = carte(g, 'c12', au.length ? `${esc(au[0].auteur_reference)} أكثر المؤلفين حضورا: ${fEnt(au[0].titres)} عنوانا (${fEnt(au[0].exemplaires)} نسخة)` : 'لا يوجد مؤلف من القائمة في هذا التحديد',
    `أكثر ${au.length} مؤلفين حضورا حسب عدد العناوين${ETAT.categorie || ETAT.famille ? ' (ضمن التحديد الحالي، حسب القسم الغالب لكل مؤلف)' : ''}`);
  barresHTML(c4, au.map((a, i) => ({ etiq: `${esc(a.auteur_reference)} <small>· ${esc(a.categorie_principale)}</small>`, titreBrut: a.auteur_reference, valeur: a.titres,
    couleur: i === 0 ? COUL.petrole : COUL.clair, texteValeur: `${fEnt(a.titres)} عنوانا · ${fEnt(a.exemplaires)} نسخة`,
    bulle: `<b>${esc(a.auteur_reference)}</b><br>${fEnt(a.titres)} عنوانا · ${fEnt(a.exemplaires)} نسخة<br>طرق الكتابة في الفهرس: ${esc(a.ecritures)}` })), { largeurEtiq: '38%' });
  note(c4, '<b>طرق الكتابة المختلفة مجمَّعة:</b> «أجاثا كريستي» و«أغاثا كريسي» مثلا مؤلف واحد (قائمة تحقق منها يدويا في prep.py). مرّر الفأرة على اسم لرؤية الكتابات الموجودة. البطاقات التي تحتاج مراجعة والمؤلفون الجماعيون («مجموعة مؤلفين») مستبعدون.');
};

/* ================================================================== 3 · الاستخدام */
PAGES.usage = main => {
  const cu = D.categories_usage, k = D.k;
  const totL = d3.sum(cu, c => c.livres), totP = d3.sum(cu, c => c.prets), moy = totP / totL;
  const ppl = c => c.prets / c.livres;
  const g = entetePage(main, 'الاستخدام: أين نشتري، وأي تبرعات نطلب؟', `مقارنة مكانة كل قسم على الرفوف بنصيبه من الإعارات (${fEnt(totP)} إعارة منسوبة إلى قسم منذ يناير 2024).`);

  // --- haltères : part du fonds / part des prêts
  const tri = cu.slice().sort((a, b) => b.ecart_points - a.ecart_points);
  const max = tri[0], min = tri[tri.length - 1];
  const c1 = carte(g, 'c7', `${esc(max.categorie_ar)} تأخذ من الإعارات ${fDec(max.ecart_points)} نقطة أكثر من حصتها في الرصيد؛ أكبر عجز: ${esc(min.categorie_ar)} (${fSigne(min.ecart_points)} نقطة)`,
    'حصة كل قسم من الرصيد ومن الإعارات، مرتبة حسب الفرق');
  el(c1, 'div', 'legende', `<span><i style="background:#fff;border:2px solid ${COUL.seq[2]};border-radius:50%"></i>حصة الرصيد</span><span><i style="background:${COUL.petrole};border-radius:50%"></i>حصة الإعارات</span>`);
  halteres(c1, tri);
  note(c1, 'الفرق بالنقاط = حصة الإعارات − حصة الرصيد. الحصص محسوبة على الأقسام فقط ولا تُجمع.');

  // --- prêts par livre
  const tp = cu.slice().sort((a, b) => ppl(b) - ppl(a));
  const c2 = carte(g, 'c5', `${esc(tp[0].categorie_ar)}: ${fDec(ppl(tp[0]), 2)} إعارة لكل كتاب، مقابل متوسط ${fDec(moy, 2)}`, 'الإعارات لكل كتاب على الرف، والخط = متوسط المكتبة');
  barresRef(c2, tp, ppl, moy);

  // --- matrice de décision
  const c3 = carte(g, 'c12', 'مصفوفة القرار: قسمان صغيران يُعاران كثيرا يستحقان التعزيز، وأقسام كبيرة قليلة الإعارة تحتاج مراجعة',
    `المحور الأفقي: عدد الكتب (مقياس لوغاريتمي، الأكبر على اليسار) · العمودي: الإعارات لكل كتاب · الخطان: 100 كتاب و${fDec(moy, 2)} إعارة لكل كتاب`);
  const nr = cu.filter(c => c.quadrant === 'à renforcer');
  c3.querySelector('h2').textContent = `مصفوفة القرار: ${nr.length === 1 ? 'قسم صغير يُعار' : nr.length === 2 ? 'قسمان صغيران يُعاران' : nr.length + ' أقسام صغيرة تُعار'} كثيرا (${nr.map(c => c.categorie_ar).join('، ')}) و${cu.filter(c => c.quadrant === 'à réévaluer').length} أقسام كبيرة قليلة الإعارة`;
  legendeFamilles(c3);
  const z = el(c3, 'div', 'defile'); matrice(z, cu, moy);

  // --- évolution des 8 premières catégories
  const top8 = cu.slice().sort((a, b) => b.prets - a.prets).slice(0, 8);
  const croiss = top8.map(c => ({ c, r: c.prets_mois_2026 / c.prets_mois_2025 - 1 })).sort((a, b) => b.r - a.r)[0];
  const c4 = carte(g, 'c12', `${esc(croiss.c.categorie_ar)}: متوسط الإعارات الشهري ${fSigne(croiss.r * 100, 0, ' %')} بين 2025 و2026، أقوى ارتفاع بين الأقسام الثمانية الأكثر إعارة`,
    `متوسط الإعارات الشهري لكل سنة (2026 محسوبة على ${fDec(moisCouverts(D.dateDonnees), 2)} شهرا حتى ${fDate(D.dateDonnees)}) · لكل قسم مقياسه الخاص`);
  const mz = el(c4, 'div', 'multiples');
  top8.forEach(c => multiple(mz, c));

  // --- recommandations (règles explicites, calculées)
  const c5 = carte(g, 'c12', 'توصيات مبنية على الأرقام');
  const renf = cu.filter(c => c.quadrant === 'à renforcer').sort((a, b) => ppl(b) - ppl(a));
  const piliers = cu.filter(c => c.quadrant === 'pilier' && c.prets_mois_2025 > 0).sort((a, b) => b.prets_mois_2026 / b.prets_mois_2025 - a.prets_mois_2026 / a.prets_mois_2025);
  const aRenf = renf.concat(piliers).slice(0, 3);
  const aReev = cu.filter(c => c.quadrant === 'à réévaluer').sort((a, b) => ppl(a) - ppl(b)).slice(0, 3);
  const rz = el(c5, 'div', 'reco');
  const b1 = el(rz, 'div'); el(b1, 'h3', null, 'ثلاثة أقسام للتعزيز (شراء أو طلب تبرعات)');
  el(b1, 'ol', null, aRenf.map(c => c.quadrant === 'à renforcer'
    ? `<li><b>${esc(c.categorie_ar)}</b>: ${fDec(ppl(c), 2)} إعارة لكل كتاب (المتوسط ${fDec(moy, 2)}) مع ${fEnt(c.livres)} كتابا فقط.<small>قسم صغير يُعار أكثر من المتوسط.</small></li>`
    : `<li><b>${esc(c.categorie_ar)}</b>: ${fDec(ppl(c), 2)} إعارة لكل كتاب، والمتوسط الشهري من ${fDec(c.prets_mois_2025, 1)} في 2025 إلى ${fDec(c.prets_mois_2026, 1)} في 2026.<small>ركيزة يرتفع الطلب عليها.</small></li>`).join(''));
  const b2 = el(rz, 'div'); el(b2, 'h3', null, 'ثلاثة أقسام للمراجعة قبل أي شراء');
  el(b2, 'ol', null, aReev.map(c => `<li><b>${esc(c.categorie_ar)}</b>: ${fEnt(c.livres)} كتابا و${fEnt(c.prets)} إعارة فقط منذ يناير 2024، أي ${fDec(ppl(c), 2)} إعارة لكل كتاب.<small>قسم كبير قليل الإعارة: هل الكتب مناسبة للقراء؟ هل هي ظاهرة على الرفوف؟</small></li>`).join(''));
  const zero = cu.filter(c => c.prets === 0);
  note(c5, `<b>قاعدة الاختيار:</b> للتعزيز، أقسام خانة «يستحق التعزيز» مرتبة حسب الإعارة لكل كتاب، ثم تُكمل القائمة بالركائز الأسرع نموا بين 2025 و2026 (بالمتوسط الشهري). للمراجعة، أقسام خانة «يحتاج مراجعة» الأقل إعارة لكل كتاب.` +
    (zero.length ? ` ويلاحظ أن ${zero.map(c => `${esc(c.categorie_ar)} (${fEnt(c.livres)} كتابا)`).join('، ')} لم ${zero.length > 1 ? 'تُعر' : 'يُعر'} أي كتاب منذ 2024.` : '') +
    ` هذه التوصيات مبنية على الإعارات حسب القسم فقط، إذ لا نعرف أي العناوين تُعار.`);
};

function halteres(parent, tri) {
  const W = 640, rh = 22, mT = 22, H = mT + tri.length * rh + 6, eL = 150, mG = 60;
  const svg = svgDans(parent, W, H);
  const x = d3.scaleLinear().domain([0, d3.max(tri, c => Math.max(c.part_fonds, c.part_prets))]).nice().range([W - eL, mG]);   // 0 à droite
  svg.append('g').attr('class', 'axe grille-l').attr('transform', `translate(0,${mT - 4})`)
    .call(d3.axisTop(x).ticks(6).tickFormat(v => fDec(v * 100, 0) + '%').tickSize(-(H - mT)));
  const r = svg.selectAll('g.l').data(tri).join('g').attr('transform', (c, i) => `translate(0,${mT + i * rh + rh / 2})`)
    .style('opacity', c => (ETAT.famille || ETAT.categorie) && !filtreCat(c) ? .3 : 1).style('cursor', 'pointer')
    .on('click', (e, c) => basculerCategorie(c.categorie_ar));
  r.append('rect').attr('x', 0).attr('width', W).attr('y', -rh / 2).attr('height', rh).attr('fill', c => ETAT.categorie === c.categorie_ar ? '#eaf2f6' : 'transparent');
  r.append('rect').attr('x', W - 10).attr('y', -4.5).attr('width', 9).attr('height', 9).attr('rx', 2).attr('fill', c => coulFamille(c.famille_ar));
  r.append('text').attr('x', W - 16).attr('dy', '0.35em').attr('text-anchor', 'start').text(c => c.categorie_ar).style('font-size', '12px');
  r.append('line').attr('x1', c => x(c.part_fonds)).attr('x2', c => x(c.part_prets)).attr('stroke', c => c.part_prets >= c.part_fonds ? COUL.petrole : '#94a3b8').attr('stroke-width', 2.5);
  r.append('circle').attr('cx', c => x(c.part_fonds)).attr('r', 5).attr('fill', '#fff').attr('stroke', COUL.seq[2]).attr('stroke-width', 2);
  r.append('circle').attr('cx', c => x(c.part_prets)).attr('r', 5).attr('fill', COUL.petrole).attr('stroke', '#fff').attr('stroke-width', 1.5);
  r.append('text').attr('class', 'ltr-t').attr('x', c => Math.min(x(c.part_fonds), x(c.part_prets)) - 9).attr('dy', '0.35em').attr('text-anchor', 'end')
    .style('font-size', '11px').style('fill', COUL.second).text(c => (c.ecart_points > 0 ? '+' : c.ecart_points < 0 ? '−' : '') + fDec(Math.abs(c.ecart_points)));
  lierBulle(r, c => `<b>${esc(c.categorie_ar)}</b><br>حصة الرصيد: ${fPct(c.part_fonds)} (${fEnt(c.livres)} كتابا)<br>حصة الإعارات: ${fPct(c.part_prets)} (${fEnt(c.prets)} إعارة)<br>الفرق: ${fSigne(c.ecart_points)} نقطة`);
}

function barresRef(parent, tp, f, moy) {
  const W = 460, rh = 20, mT = 26, H = mT + tp.length * rh + 22, eL = 140, mG = 44;
  const svg = svgDans(parent, W, H);
  const x = d3.scaleLinear().domain([0, d3.max(tp, f)]).nice().range([W - eL, mG]);
  svg.append('g').attr('class', 'axe grille-l').attr('transform', `translate(0,${mT - 4})`).call(d3.axisTop(x).ticks(5).tickFormat(v => fDec(v, 1)).tickSize(-(H - mT)));
  const r = svg.selectAll('g.l').data(tp).join('g').attr('transform', (c, i) => `translate(0,${mT + i * rh})`).style('cursor', 'pointer')
    .style('opacity', c => (ETAT.famille || ETAT.categorie) && !filtreCat(c) ? .3 : 1).on('click', (e, c) => basculerCategorie(c.categorie_ar));
  r.append('text').attr('x', W - 4).attr('y', rh / 2).attr('dy', '0.35em').attr('text-anchor', 'start').text(c => c.categorie_ar).style('font-size', '12px');
  r.append('rect').attr('x', c => x(f(c))).attr('width', c => Math.max(1, x(0) - x(f(c)))).attr('y', 3).attr('height', rh - 6).attr('rx', 3)
    .attr('fill', (c, i) => i === 0 ? COUL.petrole : COUL.clair).attr('stroke', c => ETAT.categorie === c.categorie_ar ? COUL.petrole : 'none');
  r.append('text').attr('class', 'ltr-t').attr('x', c => x(f(c)) - 4).attr('y', rh / 2).attr('dy', '0.35em').attr('text-anchor', 'end').style('font-size', '11px').text(c => fDec(f(c), 2));
  svg.append('line').attr('x1', x(moy)).attr('x2', x(moy)).attr('y1', mT - 4).attr('y2', H).attr('stroke', COUL.texte).attr('stroke-dasharray', '4 3');
  svg.append('text').attr('x', x(moy) - 4).attr('y', H - 8).attr('text-anchor', 'start').attr('class', 'annot').text(`المتوسط ${fDec(moy, 2)}`);
  lierBulle(r, c => `<b>${esc(c.categorie_ar)}</b><br>${fEnt(c.prets)} إعارة ÷ ${fEnt(c.livres)} كتابا = ${fDec(f(c), 2)}`);
}

function matrice(parent, cu, moy) {
  const W = 1000, H = 540, m = { t: 20, r: 20, b: 46, l: 50 };
  const svg = svgDans(parent, W, H, 'svg-min');
  const x = d3.scaleLog().domain([15, 1500]).range([W - m.r, m.l]);           // petits fonds à droite
  const ymax = Math.max(1.6, d3.max(cu, c => c.prets / c.livres) * 1.08);
  const y = d3.scaleLinear().domain([0, ymax]).range([H - m.b, m.t]);
  const QA = { 'à renforcer': [x(15), y(ymax), x(100), y(moy)], 'pilier': [x(100), y(ymax), x(1500), y(moy)], 'à réévaluer': [x(100), y(moy), x(1500), y(0)], 'niche': [x(15), y(moy), x(100), y(0)] };
  const nomQ = q => (cu.find(c => c.quadrant === q) || {}).quadrant_ar || { 'à renforcer': 'يستحق التعزيز', pilier: 'ركيزة', 'à réévaluer': 'يحتاج مراجعة', niche: 'قسم صغير قليل الإعارة' }[q];
  Object.entries(QA).forEach(([q, [x1, y1, x2, y2]], i) => {
    svg.append('rect').attr('x', Math.min(x1, x2)).attr('y', y1).attr('width', Math.abs(x2 - x1)).attr('height', y2 - y1).attr('fill', i % 2 ? '#f8fafc' : '#f1f5f9');
  });
  const lab = (q, xx, yy, anc) => svg.append('text').attr('x', xx).attr('y', yy).attr('text-anchor', anc).style('font-size', '14px').style('font-weight', 600).style('fill', COUL.petrole).text(nomQ(q));
  lab('à renforcer', W - m.r - 8, m.t + 18, 'start'); lab('pilier', m.l + 8, m.t + 18, 'end');
  lab('à réévaluer', m.l + 8, H - m.b - 10, 'end'); lab('niche', W - m.r - 8, H - m.b - 10, 'start');
  svg.append('g').attr('class', 'axe').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).tickValues([20, 50, 100, 200, 500, 1000]).tickFormat(fEnt));
  svg.append('g').attr('class', 'axe').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(v => fDec(v, 1)));
  svg.append('text').attr('x', (W) / 2).attr('y', H - 8).attr('text-anchor', 'middle').attr('class', 'annot-sec').text('عدد الكتب على الرف (مقياس لوغاريتمي)');
  svg.append('text').attr('transform', `translate(14,${(H - m.b) / 2}) rotate(-90)`).attr('text-anchor', 'middle').attr('class', 'annot-sec').text('إعارة لكل كتاب');
  svg.append('line').attr('x1', x(100)).attr('x2', x(100)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', COUL.second).attr('stroke-dasharray', '4 3');
  svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(moy)).attr('y2', y(moy)).attr('stroke', COUL.second).attr('stroke-dasharray', '4 3');
  svg.append('text').attr('x', m.l + 4).attr('y', y(moy) - 5).attr('text-anchor', 'end').attr('class', 'annot-sec').text(`المتوسط ${fDec(moy, 2)}`);
  svg.append('text').attr('x', x(100) - 4).attr('y', H - m.b - 26).attr('text-anchor', 'start').attr('class', 'annot-sec').text('100 كتاب');
  // étiquettes : relaxation simple pour éviter les chevauchements
  const pts = cu.map(c => ({ c, px: x(Math.max(15, c.livres)), py: y(c.prets / c.livres) }));
  pts.forEach(p => { p.w = p.c.categorie_ar.length * 6.3 + 4; p.ly = p.py; p.lx = p.px - 9; });
  for (let it = 0; it < 500; it++) {
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j];
      const chevX = !(a.lx - a.w > b.lx || b.lx - b.w > a.lx);
      const dy = b.ly - a.ly;
      if (chevX && Math.abs(dy) < 15) { const s = (15 - Math.abs(dy)) / 2 * (dy >= 0 ? 1 : -1) || 1; a.ly -= s; b.ly += s; }
    }
    pts.forEach(p => { p.ly += (p.py - p.ly) * 0.02; p.ly = Math.max(m.t + 30, Math.min(H - m.b - 4, p.ly)); });
  }
  const gp = svg.selectAll('g.p').data(pts).join('g').style('cursor', 'pointer').on('click', (e, p) => basculerCategorie(p.c.categorie_ar))
    .style('opacity', p => (ETAT.famille || ETAT.categorie) && !filtreCat(p.c) ? .25 : 1);
  gp.filter(p => Math.abs(p.ly - p.py) > 6).append('line').attr('x1', p => p.px - 6).attr('x2', p => p.lx).attr('y1', p => p.py).attr('y2', p => p.ly).attr('stroke', '#cbd5e1');
  gp.append('circle').attr('cx', p => p.px).attr('cy', p => p.py).attr('r', p => ETAT.categorie === p.c.categorie_ar ? 9 : 7).attr('fill', p => coulFamille(p.c.famille_ar)).attr('stroke', '#fff').attr('stroke-width', 2);
  gp.append('text').attr('x', p => p.lx).attr('y', p => p.ly).attr('dy', '0.35em').attr('text-anchor', 'start').style('font-size', '12px')
    .style('font-weight', p => ETAT.categorie === p.c.categorie_ar ? 700 : 400).text(p => p.c.categorie_ar);
  gp.append('circle').attr('cx', p => p.px).attr('cy', p => p.py).attr('r', 14).attr('fill', 'transparent');
  lierBulle(gp, p => `<b>${esc(p.c.categorie_ar)}</b> · ${esc(p.c.quadrant_ar)}<br>${fEnt(p.c.livres)} كتابا · ${fEnt(p.c.prets)} إعارة<br>${fDec(p.c.prets / p.c.livres, 2)} إعارة لكل كتاب`);
}

function multiple(parent, c) {
  const d = el(parent, 'div', 'multiple' + (ETAT.categorie === c.categorie_ar ? ' choisie' : ''));
  d.onclick = () => basculerCategorie(c.categorie_ar);
  if ((ETAT.famille || ETAT.categorie) && !filtreCat(c)) d.style.opacity = .35;
  el(d, 'h3', null, `<span class="puce" style="background:${coulFamille(c.famille_ar)}"></span>${esc(c.categorie_ar)}`);
  const v = [['2024', c.prets_mois_2024], ['2025', c.prets_mois_2025], ['2026', c.prets_mois_2026]];
  const W = 220, H = 96, mx = 26, mt = 18, mb = 20;
  const svg = svgDans(d, W, H);
  const x = d3.scalePoint().domain(['2024', '2025', '2026']).range([W - mx, mx]);
  const y = d3.scaleLinear().domain([0, d3.max(v, e => e[1]) * 1.1]).range([H - mb, mt]);
  svg.append('line').attr('x1', mx - 10).attr('x2', W - mx + 10).attr('y1', H - mb).attr('y2', H - mb).attr('stroke', '#e2e8f0');
  svg.append('path').datum(v).attr('d', d3.line().x(e => x(e[0])).y(e => y(e[1]))).attr('fill', 'none').attr('stroke', COUL.petrole).attr('stroke-width', 2);
  v.forEach(([a, val]) => {
    svg.append('circle').attr('cx', x(a)).attr('cy', y(val)).attr('r', 4).attr('fill', a === '2026' ? '#fff' : COUL.petrole).attr('stroke', COUL.petrole).attr('stroke-width', 2);
    svg.append('text').attr('class', 'ltr-t').attr('x', x(a)).attr('y', y(val) - 8).attr('text-anchor', 'middle').style('font-size', '11.5px').style('font-weight', 600).text(fDec(val, 1));
    svg.append('text').attr('class', 'ltr-t').attr('x', x(a)).attr('y', H - 5).attr('text-anchor', 'middle').style('font-size', '11px').style('fill', COUL.second).text(a === '2026' ? '2026*' : a);
  });
  el(d, 'div', null, `<span style="font-size:12px;color:var(--second)">إعارة في الشهر · *2026 حتى ${fDate(D.dateDonnees)}</span>`);
}

/* ================================================================== 4 · الإعارات عبر الزمن */
PAGES.temps = main => {
  const pm = D.prets_mois, k = D.k;
  const rec = pm[d3.maxIndex(pm, d => d.prets)];
  const complets = pm.filter(d => !d.mois_incomplet);
  const creux = complets[d3.minIndex(complets, d => d.prets)];
  const g = entetePage(main, 'الإعارات عبر الزمن: هل يرتفع الإقبال؟ متى نعير؟ وكم تبقى الكتب خارج المكتبة؟', `الإعارات اليومية والشهرية من يناير 2024 إلى ${fDate(D.dateDonnees)}. الزمن يُقرأ من اليمين إلى اليسار.`);

  const c1 = carte(g, 'c12', `بعد ذروة ${fMois(rec.mois)} (${fEnt(rec.prets)} إعارة) هدأت الإعارات في 2025، ثم ${k.prets_mois_2026 > k.prets_mois_2025 ? 'عادت ترتفع' : 'استمرت في الانخفاض'} في 2026 (${fDec(k.prets_mois_2026)} في الشهر مقابل ${fDec(k.prets_mois_2025)})`,
    'الإعارات كل شهر، والخط = المتوسط المتحرك على 3 أشهر');
  el(c1, 'div', 'legende', `<span><i style="background:${COUL.clair}"></i>إعارات الشهر</span><span><i style="background:${COUL.petrole};height:3px"></i>المتوسط على 3 أشهر</span><span><i style="background:${COUL.alerte}"></i>شهر غير مكتمل</span>`);
  const z = el(c1, 'div', 'defile'); serieMensuelle(z, pm, rec, creux);
  note(c1, `<b>تنبيه:</b> أكتوبر 2026 يتوقف عند ${fDate(D.dateDonnees)}، فانخفاضه ليس «تراجعا». المتوسط المتحرك لشهري سبتمبر وأكتوبر 2026 يتأثر بهذا الشهر الناقص، لذلك رُسم متقطعا. مجموع الإعارات حسب الأشهر: ${fEnt(k.prets_total_mois)} (وهو نفسه حسب الأيام).`);

  // une ligne par année
  const an = d3.group(pm, d => d.annee);
  const cmp = complets.filter(d => d.annee === 2026).map(d => (an.get(2025).find(e => e.mois_num === d.mois_num) || {}).prets < d.prets).filter(Boolean).length;
  const nb26 = complets.filter(d => d.annee === 2026).length;
  const c2 = carte(g, 'c7', `2026 أعلى من 2025 في ${cmp} أشهر من ${nb26} أشهر مكتملة`, 'الإعارات الشهرية، سطر لكل سنة، لمقارنة المواسم');
  lignesAnnees(c2, an);

  // semaine
  const sem = D.prets_jour_semaine.slice().sort((a, b) => a.ordre - b.ordre);
  const best = sem[d3.maxIndex(sem, s => s.moyenne_par_jour_avec_pret)], worst = sem[d3.minIndex(sem, s => s.moyenne_par_jour_avec_pret)];
  const c3 = carte(g, 'c5', `${esc(best.jour_ar)} أنشط أيام الأسبوع: ${fDec(best.moyenne_par_jour_avec_pret, 2)} إعارة في المتوسط، مقابل ${fDec(worst.moyenne_par_jour_avec_pret, 2)} يوم ${esc(worst.jour_ar)}`, 'متوسط الإعارات في الأيام التي سُجلت فيها إعارة واحدة على الأقل، من السبت إلى الجمعة');
  rythmeSemaine(c3, sem, best);
  note(c3, `لا نحسب الأيام بلا إعارة لأن البيانات لا تقول إن كانت المكتبة مفتوحة فيها.`);

  // calendrier
  const pj = D.prets_jour;
  const c4 = carte(g, 'c12', `${fEnt(pj.filter(d => d.prets === 0).length)} يوما بلا أي إعارة من أصل ${fEnt(pj.length)} يوما`, 'كل مربع يوم؛ كلما كان أغمق كثرت الإعارات. المربعات البيضاء: أيام بلا إعارة');
  const zc = el(c4, 'div', 'defile'); calendrier(zc, pj);

  // durées
  const du = D.durees, tot = d3.sum(du, d => d.prets);
  let cum = 0; const med = du.slice().sort((a, b) => a.jours - b.jours).find(d => (cum += d.prets) >= tot / 2).jours;
  const p30 = d3.sum(du.filter(d => d.jours > 30), d => d.prets) / tot;
  const c5 = carte(g, 'c12', `نصف الإعارات تعود خلال ${fEnt(med)} يوما أو أقل، لكن ${fPct(p30)} تتجاوز 30 يوما`, 'عدد الإعارات حسب مدتها بالأيام (من اليمين: 0 يوم)');
  durees(c5, du, med, p30);
  const tr = D.durees_tranches;
  const ztr = el(c5, 'div'); ztr.style.maxWidth = '560px'; ztr.style.marginTop = '10px';
  el(ztr, 'div', 'sous', 'حصة كل مدة');
  barresHTML(ztr, tr.map(t => ({ etiq: /ou plus/.test(t.tranche) ? `${LRI}${parseInt(t.tranche)}${PDI} يوما أو أكثر` : `${LRI}${t.tranche.replace(' j', '')}${PDI} يوما`, valeur: t.part,
    texteValeur: `${fPct(t.part)} · ${fEnt(t.prets)}`, couleur: COUL.clair })), { largeurEtiq: '30%' });
  note(c5, `هذه المدد محسوبة على ${fEnt(tot)} إعارة فقط، أي ${fEnt(k.prets_total_mois - tot)} إعارة أقل من المجموع الشهري: المدة لا تُعرف إلا بعد رجوع الكتاب، فالكتب التي لم تُرجع بعد غير محسوبة، وقد تكون المدد الطويلة أكثر مما يظهر. العمود الأخير يجمع كل الإعارات من 91 يوما فأكثر.`);
};

function serieMensuelle(parent, pm, rec, creux) {
  const W = 1000, H = 330, m = { t: 34, r: 44, b: 40, l: 12 };
  const svg = svgDans(parent, W, H, 'svg-min');
  const x = d3.scaleBand().domain(pm.map(d => d.mois)).range([W - m.r, m.l]).padding(0.18);   // janvier 2024 à droite
  const y = d3.scaleLinear().domain([0, d3.max(pm, d => d.prets) * 1.12]).nice().range([H - m.b, m.t]);
  svg.append('g').attr('class', 'axe grille-l').attr('transform', `translate(${W - m.r + 6},0)`).call(d3.axisRight(y).ticks(5).tickSize(-(W - m.l - m.r + 6)).tickFormat(fEnt));
  const b = svg.selectAll('rect.b').data(pm).join('rect').attr('x', d => x(d.mois)).attr('width', x.bandwidth()).attr('y', d => y(d.prets)).attr('height', d => y(0) - y(d.prets)).attr('rx', 3)
    .attr('fill', d => d.mois_incomplet ? COUL.alerte : COUL.clair);
  // moyenne mobile : pleine jusqu'aux mois non touchés par le mois incomplet, pointillée ensuite
  const iInc = pm.findIndex(d => d.mois_incomplet);
  const sur = pm.filter((d, i) => iInc < 0 || i < iInc - 1), touche = iInc < 0 ? [] : pm.slice(Math.max(0, iInc - 2));
  const ligne = d3.line().defined(d => d.moyenne_3_mois !== '' && d.moyenne_3_mois != null).x(d => x(d.mois) + x.bandwidth() / 2).y(d => y(d.moyenne_3_mois));
  svg.append('path').datum(sur).attr('d', ligne).attr('fill', 'none').attr('stroke', COUL.petrole).attr('stroke-width', 2.5);
  if (touche.length) svg.append('path').datum(touche).attr('d', ligne).attr('fill', 'none').attr('stroke', COUL.petrole).attr('stroke-width', 2).attr('stroke-dasharray', '4 4');
  // axe des mois : janvier de chaque année + juillet
  const g = svg.append('g').attr('transform', `translate(0,${H - m.b})`);
  pm.forEach(d => { if (d.mois_num === 1 || d.mois_num === 7) {
    g.append('text').attr('x', x(d.mois) + x.bandwidth() / 2).attr('y', 16).attr('text-anchor', 'middle').attr('class', 'annot-sec').text(d.mois_num === 1 ? `يناير ${d.annee}` : 'يوليو');
    g.append('line').attr('x1', x(d.mois) + x.bandwidth() / 2).attr('x2', x(d.mois) + x.bandwidth() / 2).attr('y1', 0).attr('y2', 4).attr('stroke', '#cbd5e1');
  } });
  const annot = (d, txt, dy) => {
    const cx = x(d.mois) + x.bandwidth() / 2, cy = y(d.prets);
    svg.append('line').attr('x1', cx).attr('x2', cx).attr('y1', cy - 4).attr('y2', cy - dy + 4).attr('stroke', COUL.texte);
    svg.append('text').attr('x', cx).attr('y', cy - dy).attr('text-anchor', cx > W * 0.82 ? 'start' : cx < W * 0.18 ? 'end' : 'middle').attr('class', 'annot').text(txt);
  };
  annot(rec, `الذروة: ${fEnt(rec.prets)} إعارة (${fMois(rec.mois)})`, 16);
  annot(creux, `أدنى شهر مكتمل: ${fEnt(creux.prets)} (${fMois(creux.mois)})`, 46);
  const inc = pm[iInc];
  if (inc) svg.append('line').attr('x1', x(inc.mois) + x.bandwidth() / 2).attr('x2', x(inc.mois) + x.bandwidth() / 2).attr('y1', m.t + 6).attr('y2', y(inc.prets) - 3).attr('stroke', COUL.alerte).attr('stroke-dasharray', '2 2');
  if (inc) svg.append('text').attr('x', x(inc.mois)).attr('y', m.t).attr('text-anchor', 'end').attr('class', 'alerte-t').style('font-size', '12px').text(`غير مكتمل (حتى ${+D.dateDonnees.slice(8)} ${MOIS_AR[inc.mois_num - 1]})`);
  lierBulle(b, d => `<b>${fMois(d.mois)}</b><br>${fEnt(d.prets)} إعارة${d.moyenne_3_mois !== '' ? `<br>المتوسط على 3 أشهر: ${fDec(d.moyenne_3_mois)}` : ''}${d.mois_incomplet ? `<br><span style="color:${COUL.alerte}">شهر غير مكتمل</span>` : ''}`);
}

function lignesAnnees(parent, an) {
  const W = 640, H = 290, m = { t: 16, r: 40, b: 30, l: 46 };
  const svg = svgDans(parent, W, H);
  const x = d3.scalePoint().domain(d3.range(1, 13)).range([W - m.r, m.l]);
  const tous = [...an.values()].flat();
  const y = d3.scaleLinear().domain([0, d3.max(tous, d => d.prets) * 1.08]).nice().range([H - m.b, m.t]);
  svg.append('g').attr('class', 'axe grille-l').attr('transform', `translate(${W - m.r + 8},0)`).call(d3.axisRight(y).ticks(5).tickSize(-(W - m.l - m.r + 8)).tickFormat(fEnt));
  const ga = svg.append('g').attr('transform', `translate(0,${H - m.b})`);
  d3.range(1, 13).forEach(i => ga.append('text').attr('x', x(i)).attr('y', 18).attr('text-anchor', 'middle').attr('class', 'annot-sec').style('font-size', '10.5px').text(MOIS_AR[i - 1]));
  const annees = [...an.keys()].sort();
  const derniere = annees[annees.length - 1];
  const coul = a => a === derniere ? COUL.petrole : (a === annees[0] ? '#94a3b8' : '#c3ccd8');
  const posEtiq = [];
  annees.forEach(a => {
    const v = an.get(a), pleins = v.filter(d => !d.mois_incomplet), inc = v.find(d => d.mois_incomplet);
    const l = d3.line().x(d => x(d.mois_num)).y(d => y(d.prets));
    svg.append('path').datum(pleins).attr('d', l).attr('fill', 'none').attr('stroke', coul(a)).attr('stroke-width', a === derniere ? 2.5 : 2);
    if (inc) {
      const prev = pleins[pleins.length - 1];
      svg.append('path').datum([prev, inc]).attr('d', l).attr('fill', 'none').attr('stroke', COUL.alerte).attr('stroke-width', 2).attr('stroke-dasharray', '3 3');
      svg.append('circle').attr('cx', x(inc.mois_num)).attr('cy', y(inc.prets)).attr('r', 4).attr('fill', COUL.alerte);
    }
    const fin = pleins[pleins.length - 1];
    let ye = y(fin.prets); posEtiq.forEach(([xx, yy]) => { if (Math.abs(xx - x(fin.mois_num)) < 30 && Math.abs(yy - ye) < 14) ye = yy + (ye >= yy ? 14 : -14); }); posEtiq.push([x(fin.mois_num), ye]);
    svg.append('text').attr('class', 'ltr-t').attr('x', x(fin.mois_num) - 6).attr('y', ye).attr('dy', '0.35em').attr('text-anchor', 'end')
      .style('font-weight', 600).style('fill', a === derniere ? COUL.petrole : COUL.second).style('font-size', '12px').text(a);
    const pts = svg.selectAll(null).data(v).join('circle').attr('cx', d => x(d.mois_num)).attr('cy', d => y(d.prets)).attr('r', 8).attr('fill', 'transparent');
    lierBulle(pts, d => `<b>${fMois(d.mois)}</b><br>${fEnt(d.prets)} إعارة${d.mois_incomplet ? `<br><span style="color:${COUL.alerte}">شهر غير مكتمل</span>` : ''}`);
  });
}

function rythmeSemaine(parent, sem, best) {
  const W = 460, H = 240, m = { t: 24, r: 8, b: 30, l: 8 };
  const svg = svgDans(parent, W, H);
  const x = d3.scaleBand().domain(sem.map(s => s.jour_ar)).range([W - m.r, m.l]).padding(0.25);   // samedi à droite
  const y = d3.scaleLinear().domain([0, d3.max(sem, s => s.moyenne_par_jour_avec_pret) * 1.1]).range([H - m.b, m.t]);
  const b = svg.selectAll('rect').data(sem).join('rect').attr('x', s => x(s.jour_ar)).attr('width', x.bandwidth()).attr('y', s => y(s.moyenne_par_jour_avec_pret))
    .attr('height', s => y(0) - y(s.moyenne_par_jour_avec_pret)).attr('rx', 4).attr('fill', s => s === best ? COUL.petrole : COUL.clair);
  svg.selectAll('text.v').data(sem).join('text').attr('class', 'ltr-t').attr('x', s => x(s.jour_ar) + x.bandwidth() / 2).attr('y', s => y(s.moyenne_par_jour_avec_pret) - 6)
    .attr('text-anchor', 'middle').style('font-weight', 600).text(s => fDec(s.moyenne_par_jour_avec_pret, 2));
  svg.selectAll('text.j').data(sem).join('text').attr('x', s => x(s.jour_ar) + x.bandwidth() / 2).attr('y', H - 10).attr('text-anchor', 'middle').attr('class', 'annot-sec').text(s => s.jour_ar);
  lierBulle(b, s => `<b>${esc(s.jour_ar)}</b><br>${fEnt(s.prets)} إعارة في ${fEnt(s.jours_avec_pret)} يوما بإعارة (من ${fEnt(s.jours)} يوم ${esc(s.jour_ar)})<br>المتوسط: ${fDec(s.moyenne_par_jour_avec_pret, 2)}`);
}

function calendrier(parent, pj) {
  const c = 12, gap = 2, s = c + gap, mL = 52, mT = 18;
  const parAn = d3.group(pj, d => d.annee); const annees = [...parAn.keys()].sort();
  const hAn = 7 * s + mT + 18; const W = mL + 54 * s + 10, H = annees.length * hAn + 40;
  const svg = svgDans(parent, W, H, 'svg-min');
  const max = d3.max(pj, d => d.prets); const col = echelleSeq(max);
  const JOURS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const xDroite = W - mL;
  annees.forEach((a, ia) => {
    const g = svg.append('g').attr('transform', `translate(0,${ia * hAn})`);
    g.append('text').attr('x', W - 4).attr('y', mT - 4).attr('text-anchor', 'start').style('font-weight', 600).style('fill', COUL.petrole).text(a);
    JOURS.forEach((j, i) => { if (i % 2 === 0) g.append('text').attr('x', W - 4).attr('y', mT + i * s + c - 2).attr('text-anchor', 'start').attr('class', 'annot-sec').style('font-size', '10px').text(j); });
    const d0 = new Date(Date.UTC(a, 0, 1)); const decal = (d0.getUTCDay() + 1) % 7;   // samedi = 0
    const pos = d => { const dt = new Date(d.date + 'T00:00:00Z'); const doy = Math.round((dt - d0) / 864e5); const r = (dt.getUTCDay() + 1) % 7; return { r, w: Math.floor((doy + decal) / 7), m: dt.getUTCMonth(), j: dt.getUTCDate() }; };
    const jours = parAn.get(a).map(d => Object.assign({ d }, pos(d)));
    const cel = g.selectAll('rect').data(jours).join('rect').attr('x', p => xDroite - (p.w + 1) * s).attr('y', p => mT + p.r * s).attr('width', c).attr('height', c).attr('rx', 2)
      .attr('fill', p => p.d.prets === 0 ? '#ffffff' : col(p.d.prets)).attr('stroke', p => p.d.prets === 0 ? '#cbd5e1' : 'none');
    jours.filter(p => p.j <= 7 && p.r === 0).forEach(p => {
      g.append('text').attr('x', xDroite - p.w * s).attr('y', mT + 7 * s + 12).attr('text-anchor', 'start').attr('class', 'annot-sec').style('font-size', '10px').text(MOIS_AR[p.m]);
    });
    lierBulle(cel, p => `<b>${esc(p.d.jour_ar)} ${fDate(p.d.date)}</b><br>${p.d.prets === 0 ? 'لا إعارة' : fEnt(p.d.prets) + ' إعارة'}`);
  });
  // légende
  const lg = svg.append('g').attr('transform', `translate(${W - 4},${H - 22})`);
  lg.append('rect').attr('x', -12).attr('width', c).attr('height', c).attr('fill', '#fff').attr('stroke', '#cbd5e1').attr('rx', 2);
  lg.append('text').attr('x', -18).attr('y', 10).attr('text-anchor', 'start').attr('class', 'annot-sec').text('لا إعارة');
  const vals = [1, Math.round(max * .25), Math.round(max * .5), Math.round(max * .75), max];
  vals.forEach((v, i) => {
    lg.append('rect').attr('x', -90 - i * (c + 22)).attr('width', c).attr('height', c).attr('fill', col(v)).attr('rx', 2);
    lg.append('text').attr('class', 'ltr-t').attr('x', -94 - i * (c + 22)).attr('y', 10).attr('text-anchor', 'end').attr('class', 'annot-sec ltr-t').text(v);
  });
  lg.append('text').attr('x', -94 - vals.length * (c + 22)).attr('y', 10).attr('text-anchor', 'start').attr('class', 'annot-sec').text('إعارات في اليوم:');
}

function durees(parent, du, med, p30) {
  const W = 1000, H = 300, m = { t: 40, r: 44, b: 36, l: 12 };
  const z = el(parent, 'div', 'defile');
  const svg = svgDans(z, W, H, 'svg-min');
  const jmax = d3.max(du, d => d.jours);
  const x = d3.scaleBand().domain(du.map(d => d.jours)).range([W - m.r, m.l]).padding(0.12);    // 0 jour à droite
  const y = d3.scaleLinear().domain([0, d3.max(du, d => d.prets) * 1.12]).nice().range([H - m.b, m.t]);
  const defs = svg.append('defs');
  defs.append('pattern').attr('id', 'hachures').attr('patternUnits', 'userSpaceOnUse').attr('width', 6).attr('height', 6).attr('patternTransform', 'rotate(45)')
    .append('rect').attr('width', 2.5).attr('height', 6).attr('fill', '#64748b');
  svg.append('g').attr('class', 'axe grille-l').attr('transform', `translate(${W - m.r + 6},0)`).call(d3.axisRight(y).ticks(5).tickSize(-(W - m.l - m.r + 6)).tickFormat(fEnt));
  const b = svg.selectAll('rect.b').data(du).join('rect').attr('x', d => x(d.jours)).attr('width', x.bandwidth()).attr('y', d => y(d.prets)).attr('height', d => y(0) - y(d.prets))
    .attr('fill', d => d.jours === jmax ? 'url(#hachures)' : COUL.clair).attr('stroke', d => d.jours === jmax ? '#64748b' : 'none');
  const g = svg.append('g').attr('transform', `translate(0,${H - m.b})`);
  du.forEach(d => { if (d.jours % 7 === 0 || d.jours === jmax) g.append('text').attr('class', 'ltr-t').attr('x', x(d.jours) + x.bandwidth() / 2).attr('y', 15).attr('text-anchor', 'middle').attr('class', 'annot-sec ltr-t').text(d.jours === jmax ? jmax + '+' : d.jours); });
  svg.append('text').attr('x', (W) / 2).attr('y', H - 2).attr('text-anchor', 'middle').attr('class', 'annot-sec').text('مدة الإعارة بالأيام');
  // pics à 7 et 14 jours
  [7, 14].forEach(j => { const d = du.find(e => e.jours === j); if (!d) return;
    svg.append('text').attr('x', x(j) + x.bandwidth() / 2).attr('y', y(d.prets) - 6).attr('text-anchor', 'middle').attr('class', 'annot').text(`${j} يوما: ${fEnt(d.prets)}`); });
  const dm = du.find(e => e.jours === jmax);
  svg.append('text').attr('x', x(jmax)).attr('y', y(dm.prets) - 6).attr('text-anchor', 'end').attr('class', 'annot-sec').text(`${jmax} يوما أو أكثر: ${fEnt(dm.prets)}`);
  // médiane
  const xm = x(med) + x.bandwidth() / 2;
  svg.append('line').attr('x1', xm).attr('x2', xm).attr('y1', m.t - 20).attr('y2', H - m.b).attr('stroke', COUL.petrole).attr('stroke-width', 2);
  svg.append('text').attr('x', xm - 6).attr('y', m.t - 10).attr('text-anchor', 'start').style('font-weight', 600).style('fill', COUL.petrole).text(`الوسيط: ${med} يوما`);
  // au-delà de 30 jours
  const x30 = x(30) - 2;
  svg.append('line').attr('x1', x30).attr('x2', x30).attr('y1', m.t + 30).attr('y2', H - m.b).attr('stroke', COUL.second).attr('stroke-dasharray', '4 3');
  svg.append('text').attr('x', x30 - 6).attr('y', m.t + 44).attr('text-anchor', 'start').attr('class', 'annot').text(`أكثر من 30 يوما: ${fPct(p30)} من الإعارات ←`);
  lierBulle(b, d => `<b>${d.jours === jmax ? jmax + ' يوما أو أكثر' : d.jours + ' يوما'}</b><br>${fEnt(d.prets)} إعارة`);
}

/* ================================================================== 5 · الرفوف */
PAGES.rayons = main => {
  const okCat = ar => { const c = D.catParAr.get(ar); return !c || filtreCat(c); };
  const ex = D.exemplaires.filter(e => okCat(e.categorie_ar)).sort((a, b) => b.exemplaires - a.exemplaires);
  const ex3 = ex.filter(e => e.exemplaires >= 3);
  const g = entetePage(main, 'الرفوف: ماذا نسحب، وماذا نكمل؟', 'العناوين المكررة في نسخ كثيرة، والسلاسل التي تنقصها أجزاء.' + (ETAT.famille || ETAT.categorie ? ' (حسب التحديد الحالي)' : ''));

  const c1 = carte(g, 'c7', ex3.length ? `«${esc(ex3[0].titre_oeuvre)}» في ${fEnt(ex3[0].exemplaires)} نسخة، و${fEnt(ex3.length)} عنوانا في ثلاث نسخ أو أكثر` : 'لا يوجد عنوان في ثلاث نسخ أو أكثر في هذا التحديد',
    'العناوين في ثلاث نسخ أو أكثر، مع أرقام تصنيفها');
  const lst = el(c1, 'div', 'zone-tableau'); lst.style.maxHeight = '720px';
  const m = d3.max(ex3, e => e.exemplaires) || 1;
  const bz = el(lst, 'div', 'barres');
  ex3.forEach((e, i) => {
    const cotes = e.cotes.split(' ');
    const r = el(bz, 'div', 'barre'); r.style.gridTemplateColumns = 'minmax(110px, 44%) 1fr'; r.style.alignItems = 'start';
    r.innerHTML = `<div><div class="etiq" style="font-weight:600">${esc(e.titre_oeuvre)}${e.volume ? ` <small>(ج ${esc(e.volume)})</small>` : ''}</div>
      <div style="font-size:12.5px;color:var(--second)">${esc(e.auteur || '—')} · ${esc(e.categorie_ar)}</div></div>
      <div><div class="piste"><div class="rempli" style="width:calc(${e.exemplaires / m * 100}% - ${e.exemplaires / m * 60}px);background:${i === 0 ? COUL.petrole : COUL.clair}"></div><span class="val">${fEnt(e.exemplaires)} نسخ</span></div>
      <details style="font-size:12.5px"><summary style="cursor:pointer;color:var(--second)">أرقام التصنيف (${cotes.length})</summary><div class="ltr" style="font-family:ui-monospace,monospace;line-height:1.7">${cotes.map(esc).join(' · ')}</div></details></div>`;
  });
  note(c1, 'الإعارات غير معروفة حسب العنوان: لا يمكن القول إن عنوانا مكررا «لا يُعار». قبل سحب نسخ، تحقق على الرف. الرمز ‎-b بعد رقم التصنيف يعني رقما مسجلا مرتين. قد يظهر العنوان نفسه بكتابتين (مثل «البؤساء» و«البوساء») فيُعد مرتين هنا.');

  const col = el(g, 'div', 'c5'); col.style.display = 'grid'; col.style.gap = '16px'; col.style.alignContent = 'start';
  const dist = D.exemplaires_distribution; const totT = d3.sum(dist, d => d.titres);
  const c2 = carte(col, '', `${fPct(dist[0].titres / totT)} من العناوين في نسخة واحدة؛ ${fEnt(dist[dist.length - 1].titres)} عنوانا في خمس نسخ أو أكثر`, 'عدد العناوين حسب عدد نسخها (الفهرس كله)');
  barresHTML(c2, dist.map((d, i) => ({ etiq: d.exemplaires === '5 et plus' ? '5 نسخ أو أكثر' : d.exemplaires === '1' ? 'نسخة واحدة' : d.exemplaires === '2' ? 'نسختان' : `${d.exemplaires} نسخ`,
    valeur: d.titres, texteValeur: `${fEnt(d.titres)} · ${fPct(d.titres / totT)}`, couleur: i === 0 ? COUL.petrole : COUL.clair })), { largeurEtiq: '34%' });
  note(c2, 'هنا يُعد كل جزء من سلسلة عنوانا مستقلا، لذلك المجموع أكبر من عدد العناوين في الملخص.');

  const se = D.series.filter(s => okCat(s.categorie_ar));
  const inc = se.filter(s => !s.complete);
  const c3 = carte(col, '', `${fEnt(inc.length)} سلسلة ناقصة: ${fEnt(d3.sum(inc, s => s.nb_manquants))} جزءا مفقودا يمكن طلبها تبرعا`, `من ${fEnt(se.length)} سلسلة متعددة الأجزاء في الفهرس`);
  el(c3, 'div', 'legende', `<span><i style="background:${COUL.petrole}"></i>جزء موجود</span><span><i style="background:#fff;border:1.5px dashed ${COUL.alerte}"></i>جزء مفقود</span>`);

  const c4 = carte(g, 'c12', 'السلاسل الناقصة: الأجزاء الموجودة والمفقودة', 'مرتبة حسب عدد الأجزاء المفقودة');
  const lab = el(c4, 'label', null, `<input type="checkbox" ${ETAT.voirCompletes ? 'checked' : ''}> إظهار السلاسل المكتملة أيضا`);
  lab.style.cssText = 'display:inline-flex;gap:6px;align-items:center;font-size:14px;margin-bottom:8px;cursor:pointer';
  lab.querySelector('input').onchange = e => changer({ voirCompletes: e.target.checked });
  const vis = (ETAT.voirCompletes ? se : inc).slice().sort((a, b) => b.nb_manquants - a.nb_manquants || b.dernier - a.dernier);
  const zt = el(c4, 'div', 'zone-tableau');
  const t = el(zt, 'table', 'tab empile');
  t.innerHTML = `<thead><tr><th>السلسلة</th><th>القسم</th><th>المؤلف</th><th>الأجزاء (1 إلى ${'آخر جزء موجود'})</th><th>المفقود</th></tr></thead><tbody>` +
    vis.map(s => {
      const pres = new Set(String(s.volumes_presents).split(' ').map(Number));
      const cases = d3.range(1, s.dernier + 1).map(i => `<span class="case ${pres.has(i) ? 'oui' : 'non'}" title="${pres.has(i) ? 'موجود' : 'مفقود'}: ج ${i}">${i}</span>`).join('');
      return `<tr><td class="t">${esc(s.titre_oeuvre)}</td><td data-l="القسم"><span class="etiquette-cat">${esc(s.categorie_ar)}</span></td><td data-l="المؤلف">${esc(s.auteur || '—')}</td>
        <td><div class="cases">${cases}</div></td><td data-l="المفقود">${s.nb_manquants ? `<span class="drapeau">${fEnt(s.nb_manquants)} ${s.nb_manquants === 1 ? 'جزء' : s.nb_manquants === 2 ? 'جزآن' : s.nb_manquants <= 10 ? 'أجزاء' : 'جزءا'}</span><br><small style="color:var(--second)">الأجزاء: <span class="ltr">${esc(s.volumes_manquants).split(' ').join('، ')}</span></small>` : 'مكتملة'}</td></tr>`;
    }).join('') + '</tbody>';
  note(c4, '<b>حدود الحساب:</b> الأجزاء المفقودة محسوبة من 1 إلى أعلى جزء موجود في الفهرس؛ قد تكون السلسلة أطول من ذلك، وقد يكون الجزء موجودا تحت عنوان مكتوب بشكل مختلف. تحقق قبل طلب التبرع.');
};

/* ================================================================== 6 · الفهرس */
PAGES.catalogue = main => {
  const g = entetePage(main, 'الفهرس: أين هذا الكتاب؟', 'ابحث بالعنوان أو المؤلف أو رقم التصنيف. البحث لا يتأثر بالهمزات والتشكيل والتاء المربوطة والألف المقصورة.');
  const c = carte(g, 'c12');
  const f = el(c, 'form', 'recherche'); f.setAttribute('role', 'search'); f.onsubmit = e => { e.preventDefault(); ETAT.nbResultats = 50; majResultats(); };
  const fams = FAMILLES.map(x => x.ar);
  const cats = D.categories_usage.filter(x => !ETAT.famille || x.famille_ar === ETAT.famille).map(x => x.categorie_ar).sort((a, b) => a.localeCompare(b, 'ar'));
  f.innerHTML = `
    <div class="champ"><label for="q-titre">العنوان أو كلمة أو رقم التصنيف</label><input id="q-titre" type="search" autocomplete="off" placeholder="مثال: الايام أو 810.367" value="${esc(ETAT.titre)}"></div>
    <div class="champ"><label for="q-auteur">المؤلف</label><input id="q-auteur" type="search" autocomplete="off" placeholder="مثال: اجاثا كريستى" value="${esc(ETAT.auteur)}"></div>
    <div class="champ"><label for="q-famille">الفئة</label><select id="q-famille" class="${ETAT.famille ? 'actif' : ''}"><option value="">كل الفئات</option>${fams.map(x => `<option ${x === ETAT.famille ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
    <div class="champ"><label for="q-cat">القسم</label><select id="q-cat" class="${ETAT.categorie ? 'actif' : ''}"><option value="">كل الأقسام</option>${cats.map(x => `<option ${x === ETAT.categorie ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
    <div class="champ"><label for="q-langue">اللغة</label><select id="q-langue" class="${ETAT.langue ? 'actif' : ''}"><option value="">كل اللغات</option>${D.langues.map(l => `<option value="${esc(l.langue)}" ${l.langue === ETAT.langue ? 'selected' : ''}>${esc(l.langue_ar)}</option>`).join('')}</select></div>
    <div class="boutons"><button class="bouton" type="submit">بحث</button><button class="bouton sec" type="button" id="q-vider">مسح</button></div>`;
  el(c, 'p', 'aide', 'أمثلة: <a href="#" data-ex="الايام|">الايام</a> · <a href="#" data-ex="|اجاثا كريستى">اجاثا كريستى</a> · <a href="#" data-ex="810.367|">810.367</a> · <a href="#" data-ex="810.|">كل التصنيف 810</a>');
  const res = el(c, 'div');
  let minuterie;
  const saisie = () => { clearTimeout(minuterie); minuterie = setTimeout(() => { ETAT.titre = f.querySelector('#q-titre').value; ETAT.auteur = f.querySelector('#q-auteur').value; ETAT.nbResultats = 50; majResultats(); }, 180); };
  f.querySelector('#q-titre').oninput = saisie; f.querySelector('#q-auteur').oninput = saisie;
  f.querySelector('#q-famille').onchange = e => changer({ famille: e.target.value, nbResultats: 50 });
  f.querySelector('#q-cat').onchange = e => changer({ categorie: e.target.value, nbResultats: 50 });
  f.querySelector('#q-langue').onchange = e => changer({ langue: e.target.value, nbResultats: 50 });
  f.querySelector('#q-vider').onclick = () => changer({ titre: '', auteur: '', famille: '', categorie: '', langue: '', nbResultats: 50 });
  c.querySelectorAll('[data-ex]').forEach(a => a.onclick = e => { e.preventDefault(); const [t, au] = a.dataset.ex.split('|'); changer({ titre: t, auteur: au, famille: '', categorie: '', langue: '', nbResultats: 50 }); });

  function majResultats() {
    const r = rechercher(ETAT);
    const titres = new Set(r.lignes.map(x => x.titre_oeuvre + '|' + x.volume + '|' + x.categorie_ar)).size;
    res.innerHTML = '';
    const rs = el(res, 'div', 'resume-resultats');
    rs.innerHTML = `<div><b>${fEnt(r.lignes.length)}</b> ${r.lignes.length === 1 ? 'نسخة' : 'نسخة'} (${fEnt(titres)} عنوانا)${r.mode === 'cote' ? ' · بحث برقم التصنيف' : ''}</div>
      <div style="font-size:13px;color:var(--second)">${r.vide ? `الفهرس كاملا (${fEnt(D.catalogue.length)} نسخة) — اكتب للبحث` : ''}</div>`;
    if (!r.lignes.length) { el(res, 'p', 'aide', 'لا توجد نتيجة. جرّب كلمة واحدة من العنوان، أو امسح التصفية.'); return; }
    const zt = el(res, 'div', 'zone-tableau');
    const t = el(zt, 'table', 'tab empile');
    t.innerHTML = `<thead><tr><th>رقم التصنيف</th><th>العنوان</th><th>المؤلف</th><th>القسم</th><th>نسخ العنوان</th></tr></thead><tbody>` +
      r.lignes.slice(0, ETAT.nbResultats).map(x => `<tr>
        <td data-l="رقم التصنيف"><span class="cote">${esc(x.id_unique)}</span></td>
        <td class="t">${esc(x.title) || '<span class="drapeau">بلا عنوان</span>'}${x.a_verifier ? ` <span class="drapeau" title="${esc(x.motif_ar)}">● تحتاج مراجعة</span>` : ''}</td>
        <td data-l="المؤلف">${esc(x.auteur_reference) || '—'}${x.author && x.author !== x.auteur_reference ? `<br><small style="color:var(--second)">في البطاقة: ${esc(x.author)}</small>` : ''}</td>
        <td data-l="القسم"><span class="puce" style="background:${coulFamille(x.famille_ar)}"></span>${esc(x.categorie_ar)}</td>
        <td data-l="نسخ العنوان">${fEnt(x.exemplaires_du_titre)}</td></tr>`).join('') + '</tbody>';
    if (r.lignes.length > ETAT.nbResultats) {
      const b = el(res, 'button', 'bouton sec plus', `عرض المزيد (${fEnt(Math.min(50, r.lignes.length - ETAT.nbResultats))} من ${fEnt(r.lignes.length - ETAT.nbResultats)} متبقية)`);
      b.type = 'button'; b.onclick = () => { ETAT.nbResultats += 50; majResultats(); };
    }
  }
  majResultats();
  note(c, 'كل سطر نسخة واحدة على الرف. «نسخ العنوان» = عدد النسخ من نفس العنوان والجزء في نفس القسم. الشكل المرجعي للمؤلف يجمع طرق الكتابة المختلفة.');
};

function moisCouverts(iso) { const [a, m, j] = iso.split('-').map(Number); return (m - 1) + j / new Date(Date.UTC(a, m, 0)).getUTCDate(); }
function cleCote(id) { const [a, b] = String(id).replace('-b', '').split('.'); return [+a || 0, +b || 0]; }
function rechercher(etat) {
  const qT = (etat.titre || '').trim(), qA = (etat.auteur || '').trim();
  let base = D.catalogue.filter(x => (!etat.famille || x.famille_ar === etat.famille) && (!etat.categorie || x.categorie_ar === etat.categorie) && (!etat.langue || x.langue === etat.langue));
  let mode = 'texte';
  const coteExacte = /^\d+\.\d+(-b)?$/.test(qT), classe = /^\d+\.$/.test(qT);
  if (coteExacte) { mode = 'cote'; base = base.filter(x => x.book_id === qT.replace('-b', '') || x.id_unique === qT); }
  else if (classe) { mode = 'cote'; base = base.filter(x => x.book_id.startsWith(qT)); }
  else if (qT) { const m = normaliser(qT).split(' ').filter(Boolean); base = base.filter(x => m.every(t => x.recherche.includes(t))); }
  if (qA) { const m = normaliser(qA).split(' ').filter(Boolean); base = base.filter(x => m.every(t => x._auteur.includes(t))); }
  const nt = normaliser(qT);
  const rang = x => mode !== 'texte' || !qT ? 0 : x._titre === nt || normaliser(x.titre_oeuvre) === nt ? 0 : x._titre.startsWith(nt) ? 1 : 2;
  base = base.slice().sort((a, b) => rang(a) - rang(b) || cleCote(a.id_unique)[0] - cleCote(b.id_unique)[0] || cleCote(a.id_unique)[1] - cleCote(b.id_unique)[1]);
  return { lignes: base, mode, vide: !qT && !qA };
}

/* ================================================================== 7 · الجودة */
const REGLES_AR = { 'R1 artefact ضمان مال': 'حذف عبارة «ضمان مال» الدخيلة', 'R2 espaces': 'حذف المسافات الزائدة', 'R3 auteur fictif vidé': 'حذف مؤلف وهمي (نقاط أو شرطات فقط)' };
const CHAMP_AR = { title: 'العنوان', author: 'المؤلف' };
PAGES.qualite = main => {
  const an = D.anomalies, k = D.k;
  const g = entetePage(main, 'الجودة: ماذا يجب أن يصحح المتطوعون؟', 'البطاقات التي رصدها prep.py ولم يصححها لأنها تحتاج تحققا على الرف، والتصحيحات التلقائية التي أجراها.');
  const motifs = d3.rollups(an, v => v.length, d => d.motif_ar).sort((a, b) => b[1] - a[1]);
  const t = el(g, 'div', 'c12 tuiles'); t.style.gridTemplateColumns = 'repeat(auto-fit, minmax(180px, 1fr))'; t.style.marginBottom = '0';
  el(t, 'div', 'tuile alerte', `<div class="v">${fEnt(an.length)}</div><div class="l">بطاقة تحتاج مراجعة</div><div class="ctx">أي ${fPct(an.length / k.exemplaires)} من ${fEnt(k.exemplaires)} بطاقة</div>`);
  el(t, 'div', 'tuile', `<div class="v">${fEnt(motifs.length ? motifs[0][1] : 0)}</div><div class="l">${esc(motifs.length ? motifs[0][0] : '—')}</div><div class="ctx">السبب الأكثر تكرارا</div>`);
  el(t, 'div', 'tuile', `<div class="v">${fEnt(D.journal_nettoyage.length)}</div><div class="l">تصحيحا تلقائيا</div><div class="ctx">قواعد آمنة، مسجلة في السجل أسفل الصفحة</div>`);

  const c1 = carte(g, 'c5', motifs.length ? `${esc(motifs[0][0])}: ${fEnt(motifs[0][1])} بطاقة من ${fEnt(an.length)}` : 'لا توجد بطاقة للمراجعة', 'البطاقات حسب سبب المراجعة');
  barresHTML(c1, motifs.map(([mt, n], i) => ({ cle: mt, etiq: esc(mt), valeur: n, texteValeur: fEnt(n), couleur: i === 0 ? COUL.petrole : COUL.clair, choisie: ETAT.motif === mt, attenue: ETAT.motif && ETAT.motif !== mt })),
    { surClic: l => changer({ motif: ETAT.motif === l.cle ? '' : l.cle }), largeurEtiq: '55%' });
  note(c1, 'اضغط على سبب لتصفية القائمة أسفله. لكل بطاقة سبب واحد (الأخطر).');

  // carte de chaleur
  const apc = D.anomalies_par_categorie;
  const cols = ['auteur/titre décalés', 'auteur manquant', 'volume dans le champ auteur', 'cote en double', 'titre manquant'].filter(cn => apc.length && cn in apc[0]);
  const MOTIF_AR = Object.fromEntries(an.map(a => [a.motif_verification, a.motif_ar]));
  const lignes = apc.map(r => ({ r, tot: d3.sum(cols, cn => r[cn] || 0) })).filter(x => x.tot > 0).sort((a, b) => b.tot - a.tot);
  const maxv = d3.max(lignes, x => d3.max(cols, cn => x.r[cn] || 0)) || 1; const sc = echelleSeq(maxv);
  const c2 = carte(g, 'c7', lignes.length ? `${esc(lignes[0].r.categorie_ar)} تضم أكبر عدد من البطاقات المعنية: ${fEnt(lignes[0].tot)}` : 'لا توجد بطاقات', 'عدد البطاقات حسب القسم والسبب (الأقسام التي فيها بطاقة واحدة على الأقل)');
  const zc = el(c2, 'div', 'defile');
  const th = el(zc, 'table', 'tab chaleur');
  th.innerHTML = `<thead><tr><th>القسم</th>${cols.map(cn => `<th>${esc(MOTIF_AR[cn] || cn)}</th>`).join('')}<th>المجموع</th></tr></thead><tbody>` +
    lignes.map(x => `<tr data-cat="${esc(x.r.categorie_ar)}" style="cursor:pointer${ETAT.categorie === x.r.categorie_ar ? ';outline:2px solid var(--clair)' : ''}"><td>${esc(x.r.categorie_ar)}</td>${cols.map(cn => { const v = x.r[cn] || 0;
      return `<td class="c" style="background:${v ? sc(v) : '#fff'};color:${v && v > maxv * .55 ? '#fff' : 'inherit'}">${v ? fEnt(v) : ''}</td>`; }).join('')}<td class="c"><b>${fEnt(x.tot)}</b></td></tr>`).join('') + '</tbody>';
  th.querySelectorAll('tr[data-cat]').forEach(tr => tr.onclick = () => basculerCategorie(tr.dataset.cat));
  note(c2, 'كلما كان المربع أغمق كثرت البطاقات. اضغط على قسم لتحديده.');

  // liste exportable
  const c3 = carte(g, 'c12', 'قائمة البطاقات التي يجب تصحيحها', 'يمكن تصفيتها وتنزيلها لتوزيعها على المتطوعين');
  const o = el(c3, 'div', 'outils');
  o.innerHTML = `<div class="champ"><label for="f-motif">السبب</label><select id="f-motif"><option value="">كل الأسباب</option>${motifs.map(([mt]) => `<option ${mt === ETAT.motif ? 'selected' : ''}>${esc(mt)}</option>`).join('')}</select></div>
    <div class="champ"><label for="f-cat">القسم</label><select id="f-cat"><option value="">كل الأقسام</option>${[...new Set(an.map(a => a.categorie_ar))].sort((a, b) => a.localeCompare(b, 'ar')).map(x => `<option ${x === ETAT.categorie ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
    <div class="champ"><label for="f-txt">بحث في القائمة</label><input id="f-txt" type="search" placeholder="عنوان، مؤلف أو رقم تصنيف"></div>
    <button class="bouton" type="button" id="f-export">تنزيل القائمة (CSV)</button>`;
  const zl = el(c3, 'div');
  const filtrer = () => {
    const txt = normaliser(o.querySelector('#f-txt').value);
    return an.filter(a => (!ETAT.motif || a.motif_ar === ETAT.motif) && (!ETAT.categorie || a.categorie_ar === ETAT.categorie) &&
      (!ETAT.famille || (D.catParAr.get(a.categorie_ar) || {}).famille_ar === ETAT.famille) &&
      (!txt || normaliser(a.title + ' ' + a.author).includes(txt) || a.id_unique.includes(txt.replace(' ', '.'))));
  };
  const maj = () => {
    const l = filtrer().sort((a, b) => cleCote(a.id_unique)[0] - cleCote(b.id_unique)[0] || cleCote(a.id_unique)[1] - cleCote(b.id_unique)[1]);
    zl.innerHTML = `<div class="resume-resultats"><div><b>${fEnt(l.length)}</b> بطاقة</div></div>`;
    const zt = el(zl, 'div', 'zone-tableau'); const tb = el(zt, 'table', 'tab empile');
    tb.innerHTML = `<thead><tr><th>رقم التصنيف</th><th>العنوان</th><th>المؤلف في البطاقة</th><th>القسم</th><th>السبب</th></tr></thead><tbody>` +
      l.map(a => `<tr><td data-l="رقم التصنيف"><span class="cote">${esc(a.id_unique)}</span></td><td class="t">${esc(a.title) || '<span class="drapeau">بلا عنوان</span>'}</td>
        <td data-l="المؤلف">${esc(a.author) || '<span class="drapeau">—</span>'}</td><td data-l="القسم">${esc(a.categorie_ar)}</td><td data-l="السبب"><span class="drapeau">${esc(a.motif_ar)}</span></td></tr>`).join('') + '</tbody>';
  };
  o.querySelector('#f-motif').onchange = e => changer({ motif: e.target.value });
  o.querySelector('#f-cat').onchange = e => changer({ categorie: e.target.value });
  o.querySelector('#f-txt').oninput = maj;
  o.querySelector('#f-export').onclick = () => telechargerCSV(`fiches_a_corriger_${D.dateDonnees}.csv`,
    [['id_unique', 'رقم التصنيف'], ['categorie_ar', 'القسم'], ['motif_ar', 'السبب'], ['author', 'المؤلف'], ['title', 'العنوان'], ['correction', 'التصحيح المقترح (يملؤه المتطوع)']], filtrer());
  maj();

  // journal
  const jn = D.journal_nettoyage;
  const c4 = carte(g, 'c12', `سجل التصحيحات التلقائية: ${fEnt(jn.length)} تعديلا آمنا أجراه prep.py`, 'ما تغير، ولماذا (لم يُمس الملف الأصلي books.csv)');
  const zj = el(c4, 'div', 'zone-tableau'); const tj = el(zj, 'table', 'tab empile');
  tj.innerHTML = `<thead><tr><th>رقم التصنيف</th><th>الخانة</th><th>قبل</th><th>بعد</th><th>القاعدة</th></tr></thead><tbody>` +
    jn.map(j => `<tr><td data-l="رقم التصنيف"><span class="cote">${esc(j.book_id)}</span></td><td data-l="الخانة">${esc(CHAMP_AR[j.champ] || j.champ)}</td>
      <td data-l="قبل"><del style="color:var(--second)">${esc(j.avant)}</del></td><td data-l="بعد">${esc(j.apres) || '<i style="color:var(--second)">(فارغ)</i>'}</td><td data-l="القاعدة">${esc(REGLES_AR[j.regle] || j.regle)}</td></tr>`).join('') + '</tbody>';
  note(c4, '<b>ما يُصحح تلقائيا وما لا يُصحح:</b> يصحح prep.py فقط ما لا يحتمل الخطأ (عبارة دخيلة، مسافات، مؤلف وهمي). أما المؤلف الذي لا يطابق العنوان، أو رقم التصنيف المكرر، أو الخانة الفارغة، فلا يمكن تصحيحها دون الرجوع إلى الكتاب نفسه: لذلك تُرصد فقط وتظهر في القائمة أعلاه.');
};

/* ================================================================== démarrage */
(function demarrer() {
  try {
    if (!window.DONNEES) throw new Error('لم يُعثر على ملف البيانات data/donnees.js. شغّل mettre_a_jour.py');
    chargerDonnees();
  } catch (e) {
    document.getElementById('contenu').innerHTML = `<div class="erreur">تعذر تحميل البيانات: ${esc(e.message)}</div>`; console.error(e); return;
  }
  document.getElementById('date-donnees').innerHTML = `البيانات حتى ${fDate(D.dateDonnees)}`;
  document.getElementById('pied').innerHTML = `<p>المصدر: ${esc(CONFIG.source)} · الترخيص <span class="num">${esc(CONFIG.licence)}</span> · البيانات حتى ${fDate(D.dateDonnees)} · آخر تحديث للوحة: <span class="num">${esc((window.DONNEES_META || {}).genere_le || '—')}</span></p>
    <p>إعداد اللوحة: ${CONFIG.auteur ? esc(CONFIG.auteur) : '[اسم الطالب(ة)]'} · مشروع فردي ضمن مقرر Data storytelling (DEML 2026–2027)</p>`;
  const depuisHash = () => { const p = (location.hash || '#synthese').slice(1); changer({ page: PAGES[p] ? p : 'synthese' }, { garderDefilement: false }); window.scrollTo(0, 0); };
  window.addEventListener('hashchange', depuisHash);
  depuisHash();
})();
