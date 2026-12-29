// Draws the social sharing images. Needs Playwright with Chromium. node scripts/og.ts
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { byId, layersAt } from '../src/lib/house.ts';
import { houseCss, houseDefs } from '../src/lib/house.css.ts';
const { chromium } = createRequire('/opt/')('playwright');
const old = layersAt(-1).map((l) => l.id).filter((i) => i !== 'car');
const loft = [...old.filter((i) => !['loft-old', 'roof'].includes(i)), 'loft-new'];
const cards: Record<string, [string, string[], number[]]> = {
  home: ['Extensions, lofts and structural work on London houses', old, [150, -1050, 1330, 1200]],
  services: ['Which part of the house needs work', old, [150, -1050, 1330, 1200]],
  extensions: ['Rear and side return extensions', layersAt(6).map((l) => l.id), [960, -400, 620, 560]],
  'loft-conversions': ['Loft conversions', loft, [290, -1040, 900, 800]],
  'knock-throughs': ['Knock-throughs and steel', layersAt(3).map((l) => l.id), [1010, -380, 420, 420]],
  refurbishment: ['Whole-house refurbishment', [...old, 'refurb-services'], [200, -930, 1240, 1020]],
  how: ['How a job runs, from first call to handover', layersAt(4).map((l) => l.id), [1010, -370, 480, 430]],
  about: ['Check us before you let us near your house', old, [150, -1050, 1330, 1200]],
  contact: ['Arrange a site visit', old, [150, -1050, 1330, 1200]],
};
mkdirSync('public/og', { recursive: true });
const font = readFileSync('public/fonts/archivo.woff2').toString('base64');
const b = await chromium.launch();
await Promise.all(Object.entries(cards).map(async ([name, [title, ids, v]]) => {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<style>@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${font});font-stretch:75% 125%;font-weight:400 700}*{margin:0}body{width:1200px;height:630px;background:#e8eae6;color:#23292c;font-family:Archivo;display:grid;grid-template-columns:560px 640px;overflow:hidden}div{padding:52px 20px 48px 56px;display:flex;flex-direction:column;justify-content:space-between}h1{font-size:61px;line-height:1;letter-spacing:-.035em;font-weight:620;font-stretch:110%;text-wrap:balance}b{font-size:30px;font-stretch:118%;letter-spacing:-.035em}svg{border-left:2px solid #23292c}${houseCss}</style><div><h1>${title}</h1><b>OB Solutions</b></div><svg class="house" width="640" height="630" viewBox="${v.join(' ')}" preserveAspectRatio="xMidYMid slice">${houseDefs}${ids.map((i) => byId.get(i)!.svg).join('')}</svg>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `public/og/${name}.png` });
}));
await b.close();
