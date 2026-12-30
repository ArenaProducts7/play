// Writes the hash of the saved files into sw.js. Run after any change in compass/.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const at = f => new URL('../' + f, import.meta.url), h = createHash('sha256');
for (const f of ['index.html', 'heading.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']) h.update(readFileSync(at(f)));
const v = 'compass-' + h.digest('hex').slice(0, 10);
writeFileSync(at('sw.js'), readFileSync(at('sw.js'), 'utf8').replace(/'compass-[0-9a-f]{10}'/, `'${v}'`)); console.log(v);
