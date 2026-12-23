import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {manifest as approvedBase} from '../design-tools/base.mjs';
const manifest=JSON.parse(fs.readFileSync(new URL('./manifest.json',import.meta.url)));
const root=new URL('../',import.meta.url),hash=(b,file)=>crypto.createHash('sha256').update(manifest.hashNormalization==='lf-text-v1'&&(file==='CNAME'||/\.(?:html|css|js|xml|txt|md|json|svg)$/i.test(file))?b.toString('utf8').replace(/\r\n/g,'\n'):b).digest('hex');
for(const [file,expected] of Object.entries(manifest.files))assert.equal(hash(fs.readFileSync(new URL(file,root)),file),expected,'Approved production file changed: '+file);
// Legacy inbound aliases retain their exact path and file integrity without exposing old names in public metadata. The publication scan below still examines every file, including the aliases and manifest.
const fileNames=fs.readdirSync(root,{withFileTypes:true}).filter(x=>x.isFile()).map(x=>x.name);
assert.equal(manifest.legacyRoutes.length,2);
for(const route of manifest.legacyRoutes){const matches=fileNames.filter(f=>crypto.createHash('sha256').update(f).digest('hex')===route.pathSha256);assert.equal(matches.length,1,'Missing or ambiguous historical route');const file=matches[0],bytes=fs.readFileSync(new URL(file,root));assert.equal(hash(bytes,file),route.contentSha256,'Historical redirect changed');const html=bytes.toString('utf8');assert(html.includes('noindex,follow')&&html.includes('rel="canonical" href="'+route.canonical+'"'),'Historical route must explicitly redirect to canonical');}
const sitemap=fs.readFileSync(new URL('sitemap.xml',root),'utf8'),robots=fs.readFileSync(new URL('robots.txt',root),'utf8');
assert.match(robots,/Allow: \//);assert(!/Disallow:\s*\/\s*(?:\n|$)/.test(robots));assert.equal([...sitemap.matchAll(/<loc>/g)].length,manifest.pages.length);
for(const file of manifest.pages){const html=fs.readFileSync(new URL(file,root),'utf8');assert(!/noindex|nofollow/.test(html),'Indexing blocked: '+file);assert(html.includes('href="https://www.consulhubpro.it/'+(file==='index.html'?'':file)+'"'),'Canonical: '+file);assert.match(html,/<meta name="robots" content="index,follow">/);}
assert.deepEqual(manifest.pages,[...approvedBase.pages,'costo-assunzione-dipendente.html','piano-assunzioni-aziende-multisede.html']);console.log('PASS: all approved production pages, canonicals, sitemap, robots and approved file hashes.');
// Scan every publishable text file, including legacy directories and generated scripts.
const forbidden=/form(?:a)?[\s._-]*azienda|e[\s._-]*b[\s._-]*i[\s._-]*l[\s._-]*p|f[\s._-]*i[\s._-]*s[\s._-]*a[\s._-]*p[\s._-]*i/gi;
function checkPublicDirectory(directory){for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
 if(entry.name==='.git')continue;const file=new URL(entry.name+(entry.isDirectory()?'/':''),directory);
 if(entry.isDirectory())checkPublicDirectory(file);
 else if(/\.(html|js|mjs|css|xml|json|txt|md|svg|yml)$/.test(entry.name)){
  const text=fs.readFileSync(file,'utf8');assert(!/[a-z0-9._%+-]+(?:@|%40|&#64;|&#x40;)consulhubpro\.it\b/ig.test(text.replace(/\binfo(?:@|%40|&#64;|&#x40;)consulhubpro\.it\b/ig,'')),'Private CHP mailbox in publication: '+file.pathname);assert.equal([...text.matchAll(forbidden)].length,0,'Unauthorized public pillar reference: '+file.pathname);
 }
}}
checkPublicDirectory(root);console.log('PASS: zero unauthorized pillar references in all publication text files.');
await import('./seo.mjs');
await import('./form-taxi.mjs');
await import('../design-tools/check.mjs');
