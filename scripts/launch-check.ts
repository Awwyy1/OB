// Lists what is still missing. Fails while anything essential is unknown.
import { missing } from '../src/data/company.ts';
if (!process.env.SITE_URL) console.log('SITE_URL is not set. Set it to the real domain, e.g. SITE_URL=https://www.example.co.uk');
if (missing.length) {
  console.log(`\n${missing.length} facts still to confirm in src/data/company.ts:\n` + missing.map(([k, w]) => `  ${k.padEnd(22)}${w}`).join('\n'));
  process.exit(1);
}
console.log('Every essential fact is filled in.');
