// Deploy step: copies the app to _site and gives it a version, so phones know there is something new.
import fs from 'node:fs'; import path from 'node:path';
const ver = process.argv[2] || 'local-' + Date.now(), out = '_site';
fs.rmSync(out, { recursive: true, force: true });
const keep = ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'data', 'fonts', 'icons'];
for (const k of keep) fs.cpSync(k, path.join(out, k), { recursive: true });
fs.writeFileSync(`${out}/js/version.js`, `export const VERSION = ${JSON.stringify(ver)};\n`);
const files = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && f.name !== 'sw.js').map(f => './' + path.relative(out, path.join(f.parentPath, f.name)).split(path.sep).join('/'));
const sw = fs.readFileSync('sw.js', 'utf8').replace("const VERSION = 'dev', FILES = [];", `const VERSION = ${JSON.stringify(ver)}, FILES = ${JSON.stringify(['./', ...files])};`);
if (!sw.includes(ver)) throw new Error('sw.js was changed and could not be stamped');
fs.writeFileSync(`${out}/sw.js`, sw);
console.log(`Built ${files.length} files as ${ver}`);
