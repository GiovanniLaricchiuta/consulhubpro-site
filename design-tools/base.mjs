import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
export const ROOT=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const BASE='c696014ce6acf7dc6b9352de35cdd4202c35e0e4';
const bytes=fs.readFileSync(new URL('./base-c696014.json.gz',import.meta.url));
assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'be053664036a6f1e4a7d20920f5e5ea24b2fd49b53d69e4b58a5bd085486373e','Privacy-redacted production baseline modified');
const data=JSON.parse(zlib.gunzipSync(bytes));assert.equal(data.commit,BASE);
export const manifest=data.manifest;
export function source(file){if(file==='release-checks/manifest.json')return JSON.stringify(manifest);assert(Object.hasOwn(data.html,file),'Missing production source: '+file);return data.html[file]}
export const baselineSources=new Map(Object.entries(data.html));

// Unica aggiunta alla homepage autorizzata per rendere reperibile il simulatore.
export const homeCheckupBlock="<section class=\"section-pad\" aria-labelledby=\"checkup-home-title\">\n  <div class=\"section-label\"><span>CHECKUP IMPRESA</span><span>STRUMENTO GRATUITO</span></div>\n  <h2 id=\"checkup-home-title\">Quanto ti costa una nuova assunzione?</h2>\n  <p>Confronta il budget del primo anno con e senza un’agevolazione ipotizzata. Non serve registrarsi.</p>\n  <a class=\"button primary\" href=\"costo-assunzione-dipendente.html#simulatore-assunzioni\">Prova il simulatore assunzioni <span aria-hidden=\"true\">↗</span></a>\n</section>\n";
export const homeCheckupBefore="<section class=\"model section-pad\" id=\"chp\"";
