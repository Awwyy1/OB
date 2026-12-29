# OB Solutions website

Static site built with Astro. A small Cloudflare Worker (`worker/index.ts`) serves it and handles the enquiry form.

| To do this | Edit this |
| --- | --- |
| Phone, email, company number, insurance, terms | `src/data/company.ts` |
| Service text | `src/content/services/*.yaml` |
| Add a finished job | a folder in `src/content/projects/` (see the README there) |
| Add a review | a file in `src/content/reviews/` (see the README there) |
| Stages and week numbers | `src/data/stages.ts` |
| The house drawing | `src/lib/house.ts` (1 unit = 1 cm) |
| Sources for legal statements | `SOURCES.md` |

Unknown facts are `null` in `company.ts` and show as `[TO CONFIRM: ...]` on the site.

## Commands

```
npm install
npm run dev            # edit with live reload
npm run preview        # build and run with the form handler
npm run check          # types
npm test               # enquiry form
npm run launch-check   # what is still missing
npm run deploy         # refuses while essential facts are missing
```

`node scripts/og.ts` redraws the sharing images and needs Playwright.

## Going live

1. Fill in `src/data/company.ts` until `npm run launch-check` passes.
2. Create a Resend account and verify the domain you will send from.
3. `npx wrangler login`, then set three secrets with `npx wrangler secret put NAME`:
   `RESEND_API_KEY`, `ENQUIRY_TO` (your inbox), `ENQUIRY_FROM` (an address on the verified domain).
4. `SITE_URL=https://www.your-domain.co.uk npm run deploy`, then attach the domain in Cloudflare.
5. Send a real enquiry with a photo and check that it arrives.

Until step 4 every page carries `noindex`, so a draft stays out of Google.
