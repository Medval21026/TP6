// Vérifie que normaliser() en JavaScript donne le même résultat que prep.py sur tous les cas.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { normaliser } = require('../site/js/normaliser.js');
const cas = JSON.parse(readFileSync(new URL('./cas_normaliser.json', import.meta.url), 'utf8'));
let ko = 0;
for (const [e, attendu] of cas) { const r = normaliser(e); if (r !== attendu) { ko++; if (ko <= 10) console.log('DIFF', JSON.stringify(e), JSON.stringify(r), JSON.stringify(attendu)); } }
console.log(`${cas.length - ko}/${cas.length} identiques`);
console.log('أجاثا كريستى ->', normaliser('أجاثا كريستى'), '| اجاثا كريستي ->', normaliser('اجاثا كريستي'));
process.exit(ko ? 1 : 0);
