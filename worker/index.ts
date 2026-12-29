/**
 * Serves the static site and handles the enquiry form.
 * Success is reported only after the email service has accepted the message.
 */
interface Env {
  ASSETS: { fetch(r: Request): Promise<Response> };
  RATE?: { limit(o: { key: string }): Promise<{ success: boolean }> };
  RESEND_API_KEY?: string; // secret
  ENQUIRY_TO?: string; // where enquiries go
  ENQUIRY_FROM?: string; // an address on a domain verified in Resend
  RESEND_URL?: string; // tests only
}
type Errors = Record<string, string>;
type Out = { status: number; ok?: true; errors?: Errors; message?: string };

const MAX = 20 * 1024 * 1024;
const WORK: Record<string, string> = {
  extensions: 'Extension', 'loft-conversions': 'Loft conversion', 'knock-throughs': 'Knock-through or structural steel', refurbishment: 'Refurbishment', other: 'Something else, or not sure',
};
const NOT_SENT = 'Your enquiry was not sent.';
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Trust the first bytes of a file, not its name. */
function kind(b: Uint8Array): string | null {
  const t = String.fromCharCode(...b.slice(0, 12));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (t.startsWith('\x89PNG')) return 'png';
  if (t.startsWith('%PDF-')) return 'pdf';
  if (t.startsWith('RIFF') && t.slice(8) === 'WEBP') return 'webp';
  if (t.slice(4, 8) === 'ftyp' && /^(heic|heix|hevc|heim|heis|mif1|msf1)$/.test(t.slice(8))) return 'heic';
  return null;
}
function base64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

export async function enquiry(req: Request, env: Env): Promise<Out> {
  const origin = req.headers.get('origin');
  if (origin && origin !== 'null' && new URL(origin).host !== new URL(req.url).host) return { status: 403, message: `${NOT_SENT} Please use the form on this website.` };
  if (Number(req.headers.get('content-length') ?? 0) > MAX + 200_000) return { status: 413, errors: { files: 'Those files come to more than 20 MB. Send fewer, or smaller ones.' } };
  if (env.RATE && !(await env.RATE.limit({ key: req.headers.get('cf-connecting-ip') ?? 'unknown' })).success)
    return { status: 429, message: `${NOT_SENT} There have been several from your connection in the last minute. Wait a minute and try again.` };

  let form: FormData;
  try { form = await req.formData(); } catch { return { status: 400, message: `${NOT_SENT} The form did not arrive in one piece. Please try again.` }; }
  const v = (n: string, max: number) => { const x = form.get(n); return typeof x === 'string' ? x.trim().slice(0, max) : ''; };
  if (v('fax_number', 10)) return { status: 400, message: `${NOT_SENT} A hidden field was filled in, which usually means a program did it. If you are a person, clear the form and try again.` };

  const name = v('name', 100).replace(/[\r\n]+/g, ' '), reply = v('reply', 200), postcode = v('postcode', 10).toUpperCase(), work = v('work', 40), message = v('message', 4000);
  const errors: Errors = {};
  const isEmail = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(reply);
  if (!name) errors.name = 'Enter your name.';
  if (!reply) errors.reply = 'Enter a phone number or an email address.';
  else if (!isEmail && !/^\+?\d{10,14}$/.test(reply.replace(/[\s().-]/g, ''))) errors.reply = 'Check the phone number or email address. It looks incomplete.';
  if (!postcode) errors.postcode = 'Enter the postcode of the job.';
  else if (!/^[A-Z]{1,2}\d[A-Z\d]?(\d[A-Z]{2})?$/.test(postcode.replace(/\s/g, ''))) errors.postcode = 'Enter a UK postcode, such as E8 1AA. The first half is enough.';
  if (!Object.hasOwn(WORK, work)) errors.work = 'Choose a type of work.';
  if (!message) errors.message = 'Say what you want changed. A sentence will do.';

  const files = (form.getAll('files') as unknown[]).filter((f): f is File => typeof f === 'object' && f !== null && (f as File).size > 0);
  const attachments: { filename: string; content: string }[] = [];
  if (files.length > 5) errors.files = 'Choose 5 files or fewer.';
  else if (files.reduce((n, f) => n + f.size, 0) > MAX) errors.files = 'Those files come to more than 20 MB. Send fewer, or smaller ones.';
  else for (const [i, f] of files.entries()) {
    const b = new Uint8Array(await f.arrayBuffer()), ext = kind(b);
    if (!ext) { errors.files = `${f.name.slice(0, 60)} is not a JPG, PNG, WebP, HEIC or PDF.`; break; }
    attachments.push({ filename: `${i + 1}-${f.name.replace(/\.[^.]*$/, '').replace(/[^\w -]/g, '').slice(0, 50) || 'file'}.${ext}`, content: base64(b) });
  }
  if (Object.keys(errors).length) return { status: 400, errors };

  if (!env.RESEND_API_KEY || !env.ENQUIRY_TO || !env.ENQUIRY_FROM) {
    console.error('Enquiry form is not configured: set RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM.');
    return { status: 503, message: `${NOT_SENT} The form is not connected to our email yet. Please ring instead.` };
  }
  try {
    const res = await fetch(env.RESEND_URL ?? 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.ENQUIRY_FROM, to: [env.ENQUIRY_TO], ...(isEmail && { reply_to: reply }),
        subject: `Enquiry: ${WORK[work]}, ${postcode}`,
        text: `Name: ${name}\nPhone or email: ${reply}\nPostcode: ${postcode}\nWork: ${WORK[work]}\nFiles: ${attachments.length}\n\n${message}\n`,
        attachments,
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) { console.error('Email service refused the enquiry', res.status); throw new Error(); }
  } catch {
    return { status: 502, message: `${NOT_SENT} Our email service did not accept it. Please try again in a few minutes, or ring.` };
  }
  return { status: 200, ok: true };
}

/** Plain page for visitors without JavaScript. */
const page = (o: Out) => `<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Enquiry not sent</title><style>body{font:18px/1.5 Arial,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1.25rem;background:#e8eae6;color:#23292c}a{color:#1d3fbf}</style><h1>Not sent yet</h1>${o.message ? `<p>${esc(o.message)}</p>` : ''}${o.errors ? `<ul>${Object.values(o.errors).map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}<p>Use your browser’s back button to return to the form. What you typed should still be there.</p><p><a href="/contact/">Contact page</a></p></html>`;

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname !== '/api/enquiry') return env.ASSETS.fetch(req);
    if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
    const out = await enquiry(req, env);
    const { status, ...body } = out;
    const headers = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
    if (req.headers.get('accept')?.includes('application/json')) return Response.json(body, { status, headers });
    if (out.ok) return new Response(null, { status: 303, headers: { ...headers, location: '/contact/sent/' } });
    return new Response(page(out), { status, headers: { ...headers, 'content-type': 'text/html; charset=utf-8' } });
  },
};
