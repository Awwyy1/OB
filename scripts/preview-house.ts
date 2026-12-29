// Draws every stage to PNG for a quick look. node scripts/preview-house.ts <out dir>
import { createRequire } from 'node:module';
import { layersAt, views, byId, labels } from '../src/lib/house.ts';
import { houseCss, houseDefs } from '../src/lib/house.css.ts';
const { chromium } = createRequire('/opt/')('playwright');
const out = process.argv[2];
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1100, height: 760 } });
const shots: [string, string[], number[], number][] = views.map((v, i) => [`s${i - 1}`, layersAt(i === 0 ? -1 : i - 1).map((l) => l.id), v.wide, i - 1]);
const old = ['beyond','garden','ground','stacks','rooms','sewer','rear-hold','lean-inside','lean-roof','lean-wall-3','lean-wall-2','lean-wall-1','lean-floor','rear-door','rear-wall-0','rear-wall-1','rear-wall-2','rear-wall-3','shell'];
shots.push(['loft', [...old, 'loft-new'], [280, -1060, 940, 780], 99]);
shots.push(['refurb', [...old, 'loft-old', 'roof', 'refurb-services'], [200, -940, 1250, 1060], 99]);
for (const [name, ids, v, st] of shots) {
  const k = Math.min(1100 / v[2], 760 / v[3]);
  const lab = labels.filter((l) => l.t[0] <= st && l.t[1] >= st).map((l) => `<g transform="translate(${l.x} ${l.y}) scale(${1 / k})"><path class="lead" d="M0 0L${l.dx} ${l.dy}"/><circle class="leaddot" r="2.6"/><text x="${l.dx + (l.dx < 0 ? -4 : 4)}" y="${l.dy}" text-anchor="${l.dx < 0 ? 'end' : l.dx === 0 ? 'middle' : 'start'}">${l.text}</text></g>`).join('');
  await pg.setContent(`<style>@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${(await import('node:fs')).readFileSync('public/fonts/archivo.woff2').toString('base64')});font-stretch:75% 125%;font-weight:400 700}body{margin:0;background:#e8eae6}${houseCss}</style><svg class="house" width="1100" height="760" viewBox="${v.join(' ')}">${houseDefs}${ids.map((i) => byId.get(i)!.svg).join('')}${lab}</svg>`);
  await pg.screenshot({ path: `${out}/${name}.png` });
}
await b.close();
