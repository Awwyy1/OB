/**
 * Everything the site says about OB Solutions comes from this file.
 *
 * Leave a value as null until you know it. Where the fact is essential, the page
 * shows a visible [TO CONFIRM: ...] marker. Where it is optional, the page leaves it out.
 * `npm run launch-check` lists what is still missing.
 */

export const company = {
  tradingName: 'OB Solutions',

  // Contact
  phone: null as string | null, // e.g. '020 7946 0000'
  whatsapp: null as string | null, // e.g. '07700 900000'. Optional, left out while null.
  email: null as string | null,
  phoneHours: null as string | null, // e.g. 'Monday to Friday, 8am to 6pm'. Optional.

  // Legal details the footer must show
  registeredName: null as string | null, // e.g. 'OB Solutions Ltd'
  companyNumber: null as string | null,
  placeOfRegistration: null as string | null, // e.g. 'England and Wales'
  registeredOffice: null as string | null,
  vatNumber: null as string | null, // Use 'none' if the company is not VAT registered.

  // Coverage
  area: null as string | null, // e.g. 'Hackney, Islington and Haringey'
  minimumJob: null as string | null, // Optional.
  servicesConfirmed: false, // Set to true once the four services are right.

  // Terms
  pricesIncludeVat: null as string | null, // e.g. 'Our quotes show the price before VAT, the VAT, and the total.'
  siteLead: null as string | null,
  deposit: null as string | null,
  stagePayments: null as string | null,
  variations: null as string | null,
  finalPayment: null as string | null,
  workingHours: null as string | null,
  guarantee: null as string | null,

  // Proof
  publicLiability: null as string | null, // insurer, cover and expiry
  employersLiability: null as string | null,
  tradeBodies: [] as { name: string; number: string; url: string }[],
  people: [] as { name: string; role: string; bio: string; photo?: string }[],

  // Drawing
  stageWeeksConfirmed: false, // Set to true once you agree the week numbers in stages.ts.

  // Privacy
  enquiryRetention: null as string | null, // e.g. '12 months'
};

export type Company = typeof company;

/** Facts the site should not launch without. */
export const essentials: [keyof Company, string][] = [
  ['phone', 'phone number'],
  ['email', 'email address'],
  ['registeredName', 'registered company name'],
  ['companyNumber', 'company number'],
  ['placeOfRegistration', 'place of registration'],
  ['registeredOffice', 'registered office'],
  ['vatNumber', 'VAT number, or that there is none'],
  ['area', 'boroughs or postcodes covered'],
  ['servicesConfirmed', 'that these four services are the right ones'],
  ['pricesIncludeVat', 'whether quotes include VAT'],
  ['siteLead', 'who runs the job on site'],
  ['deposit', 'deposit'],
  ['stagePayments', 'stage payments'],
  ['variations', 'how changes are priced and agreed'],
  ['finalPayment', 'what is held back until snagging is done'],
  ['workingHours', 'site working hours'],
  ['guarantee', 'workmanship guarantee'],
  ['publicLiability', 'public liability insurer, cover and expiry date'],
  ['employersLiability', "employers' liability insurer and cover"],
  ['stageWeeksConfirmed', 'the week numbers on the house drawing'],
  ['enquiryRetention', 'how long enquiries are kept'],
];

export const missing = essentials.filter(([k]) => !company[k]);

export const tel = (n: string) => 'tel:' + n.replace(/^0/, '+44').replace(/[^\d+]/g, '');
