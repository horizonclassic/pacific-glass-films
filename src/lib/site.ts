// Single source of truth for the whole site.
// Keep NAP (name / address / phone) IDENTICAL to the Google Business Profile —
// it feeds the JSON-LD schema and the sitemap, and a mismatch costs local rank.

import { waLink } from "./whatsapp";

export type Rating = { value: string; count: number };
export type Review = { name: string; area: string; tag?: string; text: string };

/**
 * The name in its parts. Every tier below is assembled from these, so the
 * spelling cannot drift between the header, the share card and the schema.
 * Full name: "Pacific Glass Films & Interior Solution".
 */
const brand = {
  lead: "Pacific",
  trail: "Glass Films",
  /** Set in the logo strapline and on a subline of the share card. */
  suffix: "& Interior Solution",
} as const;

/** Verbatim as supplied ("SN" kept as written). The Business Profile must
 *  carry exactly this address. */
const address = {
  street: "Room No. 11, Bhagwan Gautam Buddha Society, SN, Sant Dnyaneshwar Nagar",
  locality: "Kondhwa",
  region: "Maharashtra",
  city: "Pune",
  postalCode: "411048",
  country: "IN",
  full: "Room No. 11, Bhagwan Gautam Buddha Society, SN, Sant Dnyaneshwar Nagar, Kondhwa, Pune, Maharashtra 411048",
  /** The part of `street` Google Maps resolves on its own — see `mapsQuery`. */
  neighbourhood: "Sant Dnyaneshwar Nagar",
};

export const site = {
  /** Wherever the business is identified: JSON-LD, ©, og:site_name, map
   *  queries. Must equal the Google Business Profile name exactly. */
  name: `${brand.lead} ${brand.trail} ${brand.suffix}`,
  /** Wherever length is constrained: the <title> template, the header
   *  wordmark, the share-card wordmark, the WhatsApp greeting. */
  shortName: `${brand.lead} ${brand.trail}`,
  /** Same as `name` until checked against the registration. */
  legalName: `${brand.lead} ${brand.trail} ${brand.suffix}`,
  /** Wordmark split — the logo sets the two halves in different weights. */
  brand,
  tagline: `Window film, glass stickers and blinds for ${address.city} homes and offices.`,
  /** The logo's three-word strapline, set in tracked gold capitals. */
  motto: ["Style", "Safety", "Privacy"] as const,
  category: "Window film, glass & blinds specialists",
  // The live domain, without www or a trailing slash. Canonical URLs, the share
  // image, the sitemap and the schema all read it.
  url: "https://pacificglassfilms.in",

  /**
   * Verified Google rating, or null.
   *
   * Every star and review-count claim on the site renders from this field, and
   * `localBusinessSchema` only emits `aggregateRating` when it is set. Leave it
   * null until the Business Profile has reviews of its own: publishing a
   * rating the profile cannot back up is a Google structured-data violation
   * and risks a manual action.
   */
  rating: null as Rating | null,

  phone: {
    display: "93214 82954",
    tel: "+919321482954",
    whatsapp: "919321482954",
  },
  /** Rendered on the contact page and in schema only when set. */
  email: "pacificglassfilms@gmail.com",

  address,
  /** Google Maps' pin for Sant Dnyaneshwar Nagar, the shop's neighbourhood —
   *  approximate, not the shop's door. Set these from the Business Profile
   *  map pin before launch. */
  geo: { lat: 18.4659, lng: 73.88 },

  // Carried over from the previous shop and NOT yet confirmed for this one.
  // Replace with the real opening hours before launch: they are published in
  // the LocalBusiness schema as well as on the page.
  hours: [
    { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], open: "09:30", close: "20:00" },
    { days: ["Sunday"], open: null, close: null },
  ],
  hoursLabel: "Mon–Sat · 9:30 AM – 8:00 PM",

  /** Public profiles. Null entries are skipped in the footer and in `sameAs` —
   *  never point these at a network's homepage, it pollutes the schema. */
  social: {
    google: null as string | null,
    instagram: null as string | null,
    facebook: null as string | null,
  },

  /** Primary navigation. The header, the mobile menu and the footer all read
   *  this one list, so a route is added or renamed in exactly one place. */
  nav: [
    { href: "/services", label: "Services" },
    { href: "/gallery", label: "Our Work" },
    { href: "/areas", label: "Areas" },
    { href: "/reviews", label: "Reviews" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
};

/**
 * What Google Maps is asked to find, for the contact-page embed and every
 * "Get directions" link. Searching by name only works once the Business
 * Profile carries the new name and address: set `site.social.google` then, and
 * the name search takes over. Until that, a name search returns a list of
 * other glass-film shops, and the full address lands on a society listing that
 * Google marks "Permanently closed", so search the neighbourhood instead.
 */
const mapsQuery = site.social.google
  ? `${site.name}, ${site.address.full}`
  : `${site.address.neighbourhood}, ${site.address.locality}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}`;

/** Google Maps deep link to the shop — used by the footer, about and contact. */
export const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

/** The same search as an embeddable map, for the contact page. */
export const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapsQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

/**
 * Open Graph fields every page shares. Next replaces the layout's whole
 * `openGraph` object when a page sets its own, so a page that sets one must
 * spread this first — otherwise it ships without og:site_name and without the
 * generated share card (src/app/opengraph-image.tsx).
 */
export const openGraphBase = {
  type: "website" as const,
  locale: "en_IN",
  siteName: site.name,
  images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.name }],
};

/** Pre-filled WhatsApp link. Keeps the number and encoding in one place. */
export function whatsappUrl(message?: string) {
  return waLink(site.phone.whatsapp, message);
}

/** The greeting behind every generic "free quote" WhatsApp button. */
export const quoteMessage = "Hi! I'd like a free quote for window film.";

/** What every enquiry is promised, shown as the hero's check row. */
export const trustPoints = [
  "Free site visit",
  "Written quote",
  "Homes & commercial",
  "Measured on site",
];

/** How a job runs — the home page's process band and the /reviews page. */
export const workProcess = [
  {
    title: "Free site visit",
    body: "We measure every pane, check which way it faces and look at what the room actually suffers from — heat, glare, overlooking or safety.",
  },
  {
    title: "Film matched to the glass",
    body: "Grade chosen for your glazing and orientation, not guesswork. You see the sample against your own glass before anything is ordered.",
  },
  {
    title: "Clean installation",
    body: "Surfaces prepped, wet application for accurate positioning, squeegeed off to an optically flat, bubble-free finish. We clear up after.",
  },
  {
    title: "Handover and care",
    body: "Cure and care guidance in writing, the film grade named on the invoice, and a number that still answers if anything needs looking at.",
  },
];

/** What every job includes — each line restates a promise made in `workProcess`
 *  or `quoteSteps`, so nothing here is a new claim. Shown beside the reviews. */
export const jobIncludes = [
  "A free site visit, with every pane measured",
  "A written quote naming the film grade, area and price per sq ft",
  "The sample seen against your own glass before anything is ordered",
  "Wet application, squeegeed to a bubble-free finish, and the mess cleared",
  "Cure and care guidance in writing, and the grade named on the invoice",
];

/** What happens after someone gets in touch — the contact page and quote band. */
export const quoteSteps = [
  "Tell us the rooms or glass areas and what the problem is.",
  "We fix a site visit — usually within a day or two, free either way.",
  "You get a written quote with the film grade, area and price per sq ft.",
];

export type Service = {
  slug: string;
  name: string;
  /** Used in <title> where the full name would push it past ~60 chars. */
  shortName?: string;
  short: string;
  headline: string;
  intro: string;
  detail?: string;
  // Technical readouts — exactly 3 items to match SpecReadout grid-cols-3.
  specs: { label: string; value: string }[];
  benefits: string[];
  bestFor: string[];
  process?: string[];
  lifespan?: string;
  maintenance?: string;
  keyword: string; // primary SEO target
  faqs: { q: string; a: string }[];
};

export const services: Service[] = [
  {
    slug: "sun-control-film",
    name: "Sun Control Film",
    short: "Cut heat and glare without losing your view.",
    headline: "Block the afternoon heat. Keep the daylight.",
    intro:
      `West-facing rooms take the full afternoon sun, and through a ${site.address.city} summer that means hours of heat coming in through the glass. Sun control window film — also sold as heat control window film or sun control window tinting — selectively blocks infrared heat and UV rays while passing visible light, so rooms stay cooler, glare vanishes from screens, and furniture stops fading. Air conditioners run fewer cycles, which shows up in the cooling bill.`,
    detail:
      "Premium sun control films use nano-ceramic or sputtered metal technology to achieve high Total Solar Energy Rejection (TSER) without the dark appearance of older reflective films. Modern variants are optically neutral from inside, preserve natural colours, and are nearly invisible once applied. Grades run from light-neutral films for clear-view applications to high-performance options for large commercial glass facades.",
    specs: [
      { label: "UV rejection", value: "99%" },
      { label: "Heat rejection", value: "up to 78%" },
      { label: "Glare reduction", value: "up to 90%" },
    ],
    benefits: [
      "Rooms feel noticeably cooler within days of installation",
      "Furniture, wood floors, and artwork protected from UV fading",
      "Eliminates screen and eye glare in offices and living rooms",
      "Unobstructed outside view preserved",
      "Reduces AC load — typical savings of 15–25% on cooling bills",
      "Works on existing glass with no glass replacement needed",
      "Available in neutral, bronze, grey, and mirror finishes",
    ],
    bestFor: [
      "West-facing apartments",
      "Home offices",
      "IT parks & tech campuses",
      "Commercial glass facades",
      "Conference rooms",
      "Retail storefronts",
    ],
    process: [
      "Free site visit and glass measurement",
      "Film grade selected based on orientation, glass type, and privacy needs",
      "Glass surface professionally cleaned and prepped",
      "Film applied and squeegeed; edges trimmed and sealed",
      "Final inspection before handover",
    ],
    lifespan: "10–15 years for residential; 7–12 years for commercial facades with heavy direct sun.",
    maintenance:
      "Wipe with a soft cloth and mild soap. Avoid abrasive cleaners. Film fully cures within 30 days of installation.",
    keyword: `sun control window film ${site.address.city}`,
    faqs: [
      {
        q: `Which heat control window film is best for a ${site.address.city} summer?`,
        a: "For west-facing glass that takes the full afternoon sun, we recommend high-TSER nano-ceramic films that reject up to 78% of heat without making rooms dark. They work especially well on large sliding doors and glass facades. We'll advise the right grade for your specific orientation during the free site visit.",
      },
      {
        q: "Can sun control film reduce my AC bill?",
        a: "Yes — significantly. By reducing heat entering through glass, your air conditioner runs shorter cycles, and cooling costs typically fall by 15–25%. The savings are most pronounced in west and south-facing rooms and offices with large glass areas.",
      },
      {
        q: "Will sun control film make my room darker?",
        a: "Modern nano-ceramic films are optically neutral — they don't tint your view grey or bronze. Visible light transmission of 50–70% means rooms stay bright while blocking infrared heat and UV. If you also want privacy, we have options that combine both.",
      },
      {
        q: "Does sun control film work on tinted or double-glazed glass?",
        a: "Yes, with care. For tinted or double-glazed units we use films specifically rated for those glass types to avoid thermal stress cracking. We'll assess your glass during the site visit and recommend a compatible film grade.",
      },
      {
        q: "How long does sun control film installation take?",
        a: "A standard 2–3 bedroom apartment is usually complete in one day. Large offices and glass facades are phased to minimise disruption — typically 2–3 days depending on total area.",
      },
      {
        q: `Do you offer sun control window tinting across ${site.address.city}?`,
        a: `Yes — we're based in ${site.address.locality} and cover ${site.address.city} from Kharadi and Viman Nagar in the east to Baner, Aundh and Wakad in the west. The site visit and written quote are free anywhere we cover.`,
      },
    ],
  },
  {
    slug: "one-way-privacy-film",
    name: "One-Way Privacy Film",
    short: "See out clearly by day — outsiders see only a mirror.",
    headline: "Daytime privacy with a clean mirror finish.",
    intro:
      "One-way reflective film works on the principle that light travels from brighter to dimmer. During the day, the metallic coating reflects ambient light outward — passers-by and neighbours see only their own reflection while you keep a clear, unobstructed view from inside. No curtains. No blinds. No privacy compromise.",
    detail:
      "Important: the one-way effect reverses after dark, which is the main thing to understand before choosing privacy window film. When interiors are lit and the outside is darker, people outside can see in. For around-the-clock privacy we typically recommend pairing one-way film with frosted or privacy film on lower glass sections. Available in silver mirror, charcoal, and bronze reflective finishes.",
    specs: [
      { label: "Daytime privacy", value: "High" },
      { label: "Heat rejection", value: "up to 80%" },
      { label: "UV rejection", value: "99%" },
    ],
    benefits: [
      "Full privacy from passers-by and neighbours during daylight hours",
      "Unobstructed view out from inside",
      "Eliminates the need for curtains or venetian blinds",
      "High heat rejection — rooms stay significantly cooler",
      "Modern mirrored exterior enhances building aesthetics",
      "Significant reduction in glare on screens and eyes",
    ],
    bestFor: [
      "Street-facing apartments",
      "Ground-floor offices",
      "Reception lobbies",
      "Retail shopfronts",
      "Conference rooms",
      "Studio flats",
    ],
    process: [
      "Site visit to assess orientation and light conditions",
      "Film type and finish selected based on privacy level required",
      "Glass cleaned with professional-grade solution",
      "Film applied and squeegeed; edges trimmed precisely",
      "Post-installation check in both day and evening light",
    ],
    lifespan: "8–12 years with proper care.",
    maintenance:
      "Clean with water and a soft cloth or mild window cleaner. Avoid ammonia-based products and abrasive pads. Do not scrub edges.",
    keyword: `privacy window film ${site.address.city}`,
    faqs: [
      {
        q: "Does one-way film work at night?",
        a: "No — the one-way effect depends on the brightness difference between inside and outside. During the day the exterior is brighter, so the reflective coating blocks the view in. At night, when your interior lights are on and outside is dark, the effect reverses. For 24-hour privacy, pair one-way film on upper glass with frosted film on lower sections.",
      },
      {
        q: "Can I still see clearly from inside with one-way film?",
        a: "Yes — during daylight hours the view from inside remains clear and unobstructed. The reflective layer faces outward, not inward. At night, without strong exterior lighting, visibility from inside may reduce slightly compared to unfilmed glass.",
      },
      {
        q: "Does one-way film help reduce heat?",
        a: "Yes — reflective films are among the highest-performing for heat rejection, blocking up to 80% of solar heat. They're dual-purpose: privacy during the day and significant cooling benefits year-round.",
      },
      {
        q: "What finishes are available for one-way privacy film?",
        a: "We carry silver mirror, charcoal, and bronze reflective finishes. Silver gives the strongest reflective look; charcoal and bronze are more subtle and blend better with darker interiors or premium facades.",
      },
      {
        q: `Is one-way privacy window film suitable for a ${site.address.city} flat?`,
        a: "Yes — it suits street-facing apartments and flats where the next building looks straight in. Residents get full daytime privacy without curtains while also reducing afternoon heat significantly.",
      },
      {
        q: "How long does one-way film installation take?",
        a: "For a standard flat, installation is typically completed within a day. We measure and cut film precisely, so there's minimal disruption during fitting.",
      },
    ],
  },
  {
    slug: "frosted-glass-film",
    name: "Frosted Glass Film",
    short: "Instant privacy with a clean, etched-glass aesthetic.",
    headline: "Etched-glass elegance. Applied in hours, not days.",
    intro:
      "Frosted glass film (often just called frosted glass) transforms clear glass into a private, diffused surface that looks like acid-etched glass — at a fraction of the cost and without replacing the pane. Light passes through softly; direct vision stops. Ideal for cabin partitions, bathroom glass, clinic doors, and any surface where privacy matters but daylight is still welcome.",
    detail:
      "Unlike actual sandblasting or acid etching, film is reversible and updatable — perfect when interiors are redesigned. We offer full-opaque frosted, gradient (clear-to-frosted), and translucent variants across a range of densities. Custom-cut strips for branding bands, directional strips, and geometric patterns are available for office environments. Applied in a single layer with no visible seams for standard pane widths.",
    specs: [
      { label: "Privacy", value: "Full" },
      { label: "Light", value: "Diffused" },
      { label: "Custom shapes", value: "Yes" },
    ],
    benefits: [
      "Complete visual privacy without blocking natural light",
      "Looks like expensive etched or sandblasted glass",
      "Far cheaper and faster than replacing glass",
      "Reversible — can be removed cleanly if interiors change",
      "Custom-cut to any shape, pattern, or gradient",
      "Works on cabinets, partitions, bathroom glass, and doors",
    ],
    bestFor: [
      "Office cabins and partitions",
      "Bathroom and shower glass",
      "Clinic and hospital doors",
      "Retail display cabinets",
      "Home glass doors",
      "School and college corridors",
    ],
    process: [
      "Measurement of all glass panels to be filmed",
      "Opacity level and finish chosen based on privacy requirement",
      "Glass cleaned and prepped with professional solution",
      "Film applied in precise sections with no visible seams",
      "Edges trimmed cleanly; bubbles worked out before handover",
    ],
    lifespan: "7–12 years for interior glass; longer on protected surfaces.",
    maintenance:
      "Wipe with a damp cloth. Avoid sharp objects near edges. No special cleaning products required.",
    keyword: `frosted glass film ${site.address.city}`,
    faqs: [
      {
        q: "How long does frosted film last?",
        a: "On interior surfaces like partitions and bathroom glass, quality frosted film lasts 7–12 years or more with normal care. The lifespan is longer than exterior films since it's not exposed to direct sun and rain.",
      },
      {
        q: "Does frosted film look like real etched glass?",
        a: "Very closely. Quality frosted film has a smooth, consistent texture that closely resembles acid-etched or sandblasted glass. The main visual difference at close range is the edge where film meets the frame — which we cut cleanly to minimise.",
      },
      {
        q: "Can I get a gradient clear-to-frosted effect?",
        a: "Yes — gradient frosted film is one of our most popular options for conference rooms and office partitions. It fades from fully frosted at eye level to clear at the top, giving privacy where it matters while keeping openness above.",
      },
      {
        q: "Is frosted film removable?",
        a: "Yes — it can be removed cleanly from most glass surfaces without leaving adhesive residue, especially within the first few years. After a decade or more, some residue may remain, which can be cleaned off with a solvent.",
      },
      {
        q: `How much does frosted glass film installation cost in ${site.address.city}?`,
        a: "Pricing is per square foot and depends on the film grade and any custom-cutting requirements. Frosted film is significantly less expensive than replacing glass with etched alternatives. Call us for a free site visit and written quote.",
      },
      {
        q: `Do you install frosted glass film in offices across ${site.address.city}?`,
        a: "Yes — office cabins, conference rooms and clinic partitions anywhere we cover, from Kharadi and Viman Nagar to Baner and Wakad. Most office partition jobs are completed in a single day.",
      },
    ],
  },
  {
    slug: "decorative-glass-film",
    name: "Decorative Glass Film",
    short: "Custom patterns, logos, and metallic finishes on any glass surface.",
    headline: "Turn plain glass into a branded, designed statement.",
    intro:
      "Decorative glass film lets you apply custom patterns, company logos, geometric motifs, or artistic designs to any glass surface — without cutting, engraving, or replacing it. From subtle textured patterns on hotel lobby glass to full-colour brand graphics on office facades, decorative film delivers visual impact that paint and stickers cannot match.",
    detail:
      "We work with digital printing technology to produce custom designs from brand guidelines, artwork files, or patterns we design together. Matte, glossy, metallic gold, silver, and mirror finishes are available. Film can be layered with sun control or safety backing for combined performance. Common applications include hotel lift lobbies, corporate reception walls, retail shopfronts, and high-end residential interiors.",
    specs: [
      { label: "Finish options", value: "Matte / metallic" },
      { label: "Custom print", value: "Yes" },
      { label: "Safety backing", value: "Optional" },
    ],
    benefits: [
      "Custom logos, patterns, and branding printed and applied",
      "Transforms ordinary glass into a premium design element",
      "Available in metallic gold, silver, matte, and full-colour print",
      "Much cheaper than custom etched or coloured glass",
      "Fully removable and replaceable as branding evolves",
      "Combine with sun control or safety film for dual function",
      "Works on partitions, facades, shopfronts, and lift lobbies",
    ],
    bestFor: [
      "Corporate reception areas",
      "Hotel lobbies",
      "Retail shopfronts",
      "Restaurant and café glass",
      "Office partitions",
      "High-end residential interiors",
    ],
    process: [
      "Design briefing — you share artwork, logo files, or a design brief",
      "We produce a digital proof for your approval",
      "Glass area measured and film printed to exact size",
      "Glass prepped and film applied with professional alignment tools",
      "Final inspection; corrections made before handover",
    ],
    lifespan: "5–10 years depending on sun exposure and placement.",
    maintenance:
      "Wipe gently with a damp cloth. Avoid abrasive cleaners on the printed surface. Keep sharp objects away from edges.",
    keyword: `decorative glass film ${site.address.city}`,
    faqs: [
      {
        q: "Can you print our company logo on office glass?",
        a: "Yes — we print full-colour logos, wordmarks, and graphic patterns on film and apply it to your glass. Supply your brand artwork in vector or high-resolution format and we handle sizing, printing, and application.",
      },
      {
        q: "What decorative finishes are available?",
        a: "We offer matte frosted, high-gloss clear, metallic gold, metallic silver, mirror, and full-colour digitally printed film. Each can be cut to custom shapes and patterns, and effects can be layered — for example a frosted base with a metallic logo overlay.",
      },
      {
        q: "How durable is decorative glass film in Indian weather?",
        a: "Interior decorative film typically lasts 7–10 years. Exterior-facing decorative film in direct sun lasts 5–7 years. We use UV-stable printing inks and protective laminates on all exterior applications to maximise longevity.",
      },
      {
        q: "Can decorative film be removed or replaced?",
        a: "Yes — this is a key advantage over engraving or acid etching. Decorative film can be cleanly removed from most glass. When your branding or interior design changes, we remove the old film and apply updated artwork without any damage to the glass.",
      },
      {
        q: "Is decorative glass film suitable for retail shopfronts?",
        a: "Yes — shopfronts are a natural fit for decorative window tinting and patterned film. A well-designed shopfront graphic draws attention, communicates your brand, and doubles as a window display — without the cost of signage or backlit fascias.",
      },
    ],
  },
  {
    slug: "printed-glass-film",
    name: "Printed Glass Film",
    short: "Full-colour printed vinyl for shopfronts, doors and office glass.",
    headline: "Your artwork, printed and fitted to the glass.",
    intro:
      "Printed glass film is vinyl printed with your design and applied to glass — shopfront graphics, logos and opening hours on doors, promotional panels, or a decorative print for an interior. It turns plain glass into signage without drilling, framing or a separate board, and comes off cleanly when the design changes.",
    detail:
      "Printing vinyl glass film can go straight onto clear glass or over a frosted base, so a clinic or office door carries both privacy and its information in one layer. You share artwork or logo files, we send a digital proof for approval, and each print is made to the measured size of its pane.",
    // Process facts only — no performance figures until they are supplied.
    specs: [
      { label: "Site visit", value: "Free" },
      { label: "Artwork proof", value: "Yes" },
      { label: "Quote", value: "Written" },
    ],
    benefits: [
      "Logos, opening hours and contact details on doors and shopfronts",
      "Full-colour graphics without a separate signboard",
      "Can sit on a frosted base for privacy and print in one layer",
      "Printed to the measured size of each pane",
      "Removable when your branding or offer changes",
    ],
    bestFor: [
      "Shopfronts",
      "Clinic and office doors",
      "Showroom windows",
      "Cafés and restaurants",
      "Reception glass",
      "Promotional window displays",
    ],
    process: [
      "Free site visit and measurement of each pane",
      "You share artwork or logo files",
      "Digital proof sent for your approval",
      "Film printed to the measured size",
      "Glass cleaned and print applied, aligned and squeegeed",
    ],
    maintenance:
      "Wipe gently with a damp cloth. Avoid abrasive cleaners on the printed surface.",
    keyword: `printed glass film ${site.address.city}`,
    faqs: [
      {
        q: "What is printing vinyl glass film?",
        a: "It is vinyl film printed with your design — a logo, text, a pattern or a full-colour image — and applied to glass. On shopfronts and doors it works as signage; inside offices and homes it can be purely decorative.",
      },
      {
        q: "Can printed film be combined with frosted glass film?",
        a: "Yes. A common layout is a frosted base for privacy with the logo, services or opening hours printed on top, so one film does both jobs.",
      },
      {
        q: "What artwork do you need for printed glass film?",
        a: "A vector logo file (SVG, AI, EPS or PDF) prints sharpest. High-resolution images work for photographic prints. If you only have a rough idea, bring it to the site visit and we'll tell you what the print needs.",
      },
      {
        q: "Can printed glass film be removed later?",
        a: "Yes — it comes off the glass cleanly, so you can update branding, offers or opening hours without replacing the glass.",
      },
    ],
  },
  {
    slug: "safety-security-film",
    name: "Safety & Security Film",
    short: "Holds shattered glass together on impact — protecting people and property.",
    headline: "When glass breaks, it stays in place.",
    intro:
      "Safety and security film bonds to the inside surface of glass with a thick, high-strength adhesive. On impact — from an accident, storm, or forced entry — the film holds broken pieces together so glass doesn't scatter into dangerous shards. It significantly slows smash-and-grab theft and adds a layer of protection that your insurer may recognise.",
    detail:
      "Film thickness is measured in microns. Our safety range starts at 100 micron (4 mil) for basic protection and goes up to 400 micron (16 mil) for high-security applications in jewellery stores, banks, and ground-floor commercial glazing. Thicker films also carry bomb-blast protection ratings. All grades are optically clear and nearly invisible once applied.",
    specs: [
      { label: "Film thickness", value: "100–400 micron" },
      { label: "Shatter hold", value: "Yes" },
      { label: "UV rejection", value: "99%" },
    ],
    benefits: [
      "Prevents dangerous glass scatter on impact or breakage",
      "Significantly slows forced entry and smash-and-grab theft",
      "Protects children and elderly from accidental glass injuries",
      "Retains window integrity during storms and high winds",
      "99% UV rejection included as standard on all grades",
      "Optically clear — no change to room appearance",
      "Available in clear and lightly tinted versions",
    ],
    bestFor: [
      "Homes with children or elderly residents",
      "Shopfronts and jewellery stores",
      "Banks and ATM enclosures",
      "Schools and hospitals",
      "Ground-floor commercial glazing",
      "Coastal buildings exposed to storms",
    ],
    process: [
      "Glass assessment — type, thickness, and frame condition evaluated",
      "Film grade selected based on threat level and glass area",
      "Glass surface professionally cleaned and degreased",
      "Film applied top-down and squeegeed flat for maximum adhesion",
      "Edges sealed; film allowed to cure before handover",
    ],
    lifespan: "10–15 years. Thicker films may last longer due to the heavier adhesive layer.",
    maintenance:
      "No special maintenance required. Clean normally with water and a soft cloth. Avoid sharp objects near film edges.",
    keyword: `safety security window film ${site.address.city}`,
    faqs: [
      {
        q: "Does safety film prevent glass from breaking?",
        a: "No — safety film doesn't prevent glass from cracking on impact. What it does is hold broken pieces together so they don't scatter into dangerous shards. The pane may crack, but it stays in the frame — dramatically reducing injury risk and slowing forced entry.",
      },
      {
        q: "How thick should safety film be for a home?",
        a: "For residential applications, 100–200 micron (4–8 mil) film provides strong protection against accidental breakage and slows smash-and-grab entry. For shopfronts and high-security areas, we recommend 300–400 micron film with an edge-attachment system for maximum hold.",
      },
      {
        q: "Can safety film stop a break-in?",
        a: "It significantly delays forced entry. Safety film can hold a window intact through multiple impacts, adding 1–3 minutes to the time it takes to breach the glass. Most opportunistic thieves move on when entry takes longer than expected.",
      },
      {
        q: "Is safety film the same as anti-scratch film?",
        a: "No — safety film is a thick structural layer designed to hold glass together under impact. Anti-scratch film is a thin surface coating to protect glass from abrasion. They serve completely different purposes.",
      },
      {
        q: "Is safety window film useful during the monsoon?",
        a: "Yes — monsoon storms bring strong winds and flying debris that can crack windows. Safety film holds cracked glass in place, preventing water ingress and keeping window seals intact until repairs can be made.",
      },
      {
        q: `Do you install safety film in schools and hospitals in ${site.address.city}?`,
        a: "Yes. Schools, clinics and hospitals have a lot of glass at child and patient height, which is exactly where safety film earns its place. Work can be phased around timetables and patient hours.",
      },
    ],
  },
  {
    slug: "uv-protection-film",
    name: "UV Protection Film",
    short: "Block 99% of UV radiation — protect skin, furniture, and flooring.",
    headline: "Stop UV before it fades your home and health.",
    intro:
      "UV protection film is an optically clear or lightly tinted film that filters out up to 99% of ultraviolet radiation passing through glass. Standard float glass blocks most UVB but lets significant UVA through — the type responsible for furniture fading, hardwood floor bleaching, and long-term skin damage. UV film fills this gap without changing the appearance of your glass or view.",
    detail:
      `UV rays are present even on overcast days and penetrate most residential glass year-round. Outside the monsoon, ${site.address.city} sees long spells of strong, clear sunshine, which means constant UV exposure for any room with significant glazing. Art collectors, premium furniture owners, and health-conscious families all benefit from UV film as a preventive investment. Optically clear variants with near-zero visible effect sit alongside combined sun control + UV rejection films for maximum protection.`,
    specs: [
      { label: "UV rejection", value: "up to 99%" },
      { label: "Visible light", value: "Unchanged" },
      { label: "Appearance", value: "Optically clear" },
    ],
    benefits: [
      "Blocks up to 99% of both UVA and UVB radiation through glass",
      "Protects furniture, fabrics, artwork, and flooring from fading",
      "Reduces UV skin exposure in sun-drenched rooms",
      "Virtually invisible — almost no change to room appearance",
      "Works on existing glass with no glass replacement needed",
      "Can be combined with heat control for dual protection",
      "UV penetrates glass even on cloudy days — year-round benefit",
    ],
    bestFor: [
      "Homes with art or premium furniture",
      "Conservatories and sun rooms",
      "Museum and gallery spaces",
      "Showrooms and retail displays",
      "East or west-facing office glass",
      "Residential libraries and study rooms",
    ],
    process: [
      "Consultation on UV exposure level and protection goals",
      "Film type selected — clear UV-only or combined UV + heat",
      "Glass cleaned and measured",
      "Film applied with careful bubble elimination",
      "Post-installation check for full coverage and adhesion",
    ],
    lifespan: "10–15 years. Clear UV films often outlast tinted films as they have no pigment layer to degrade.",
    maintenance:
      "No special maintenance. Clean with a soft cloth and mild soap. Avoid abrasive pads on the film surface.",
    keyword: `UV protection window film ${site.address.city}`,
    faqs: [
      {
        q: "Does regular window glass block UV rays?",
        a: "Standard float glass blocks most UVB rays (which cause sunburn) but transmits a significant portion of UVA rays — the longer-wavelength UV that causes skin ageing and fades furniture over time. UV protection film blocks up to 99% of both UVA and UVB.",
      },
      {
        q: "Will UV film make my room darker?",
        a: "Optically clear UV film has very low visible light absorption — the difference is barely perceptible. You get UV protection without making your space feel darker. If you also want heat control, we have combined films that add a slight neutral tint while keeping rooms bright.",
      },
      {
        q: "Can UV film protect my furniture and flooring from fading?",
        a: "Significantly. UV radiation is the primary cause of fading in wood floors, upholstery, curtains, paintings, and photographs. By blocking 99% of UV, the rate of fading slows dramatically — many customers report furniture looking as good as new 5+ years after installation.",
      },
      {
        q: "Is UV film useful even on north-facing windows?",
        a: "Yes — UV radiation reaches all windows, including north-facing ones, given the sun's arc across the sky. The intensity is lower, but UV exposure accumulates over time. For expensive furniture or artwork near any window, UV film is worthwhile.",
      },
      {
        q: "What's the difference between UV protection film and sun control film?",
        a: "UV protection film targets UV radiation and is optically clear — it doesn't significantly reduce heat. Sun control film rejects heat (infrared) and UV together, but usually has a tint that reduces visible light. For maximum protection of both home contents and comfort, we often recommend a combined film.",
      },
    ],
  },
  {
    slug: "office-glass-branding",
    name: "Office Glass Branding Film",
    short: "Professional branding, frosting, and privacy for office partitions and facades.",
    headline: "Make your office glass work for your brand.",
    intro:
      "Office glass film for branding and privacy covers everything from frosted privacy bands on cabin glass and full-wall logo graphics to floor-to-ceiling patterned partitions. It transforms plain glass into a communication surface — projecting professionalism to visitors while solving practical privacy needs for meeting rooms and executive cabins.",
    detail:
      "We work with your brand team or interior designer to produce design files suited to glass application. Common configurations include frosted bands at eye level with company branding, geometric patterns on corridor glass, and full-colour reception wall graphics. Most office fit-outs are completed in a single day. Available with safety or sun control backing for dual-function glass treatment.",
    specs: [
      { label: "Design", value: "Custom / printed" },
      { label: "Privacy", value: "Partial to full" },
      { label: "Install time", value: "1 day" },
    ],
    benefits: [
      "Projects a professional, branded look to clients and visitors",
      "Custom-printed logos, patterns, and geometric designs",
      "Solves privacy for meeting rooms and executive cabins",
      "Incorporates frosted, metallic, or full-colour elements",
      "Installed without disrupting ongoing office operations",
      "Easily updated when branding or layouts change",
      "Can combine with safety or sun control film",
    ],
    bestFor: [
      "Corporate offices and IT parks",
      "Co-working spaces",
      "Legal and financial firms",
      "Medical and healthcare offices",
      "Executive reception areas",
      "Conference and boardrooms",
    ],
    process: [
      "Briefing — floor plan, glass schedule, and brand assets collected",
      "Design produced and submitted for client approval",
      "Film printed and quality-checked off-site",
      "Office glass prepped and filmed in sections by the team",
      "Walk-through with client before handover",
    ],
    lifespan: "7–10 years for interior applications under office lighting.",
    maintenance:
      "Clean with a damp cloth. Avoid harsh chemicals or scratching the printed surface.",
    keyword: `office glass film ${site.address.city}`,
    faqs: [
      {
        q: "Can you film office partitions with our company logo?",
        a: "Yes — this is one of our most common office projects. We produce your logo at the exact scale needed for your glass panels, print it on UV-stable film, and apply it precisely. Supply brand files in SVG or high-resolution PDF/PNG and we handle the rest.",
      },
      {
        q: "How long does an office glass branding project take?",
        a: "Design approval typically takes 3–5 business days. Installation for a standard office of 10–20 partitions is completed in one day. Larger fit-outs are phased to avoid disrupting your operations.",
      },
      {
        q: "Can office glass branding film be removed when we relocate?",
        a: "Yes — film is cleanly removable from most glass without leaving adhesive marks, especially within the first 5–7 years. If you're in a leased space this is an important advantage over etching or sandblasting.",
      },
      {
        q: "What types of offices do you fit office glass film for?",
        a: "Any office with glass to brand or screen — IT and tech floors, legal and consulting firms, healthcare clinics and co-working spaces. The approach is the same for one cabin or a full floor: measure, proof the design, then fit.",
      },
      {
        q: "Can glass branding film also add privacy?",
        a: "Absolutely — most office glass projects combine branding with privacy. Frosted film at eye level with a logo printed in the centre is our most popular configuration. It provides privacy for meetings while displaying the brand professionally to lobby guests.",
      },
    ],
  },
  {
    slug: "residential-window-film",
    name: "Residential Window Film",
    short: "Cooler rooms, better privacy, and lower bills — without replacing your windows.",
    headline: "One investment. Cooler home, lower bills, more privacy.",
    intro:
      "Residential window film addresses the full range of home glass needs in a single installation. Whether the priority is cutting afternoon heat in a west-facing bedroom, giving a street-facing flat daytime privacy, protecting children's rooms from glass breakage, or reducing fading on expensive furniture — there is a film for it. We assess every room and recommend the right solution for each area.",
    detail:
      `${site.address.city} homes deal with a particular mix: hot, dry summers with strong afternoon sun from the west, heavy monsoon rain, and — in the newer high-rise societies — neighbours who look straight across into your rooms. A typical apartment job involves 3–4 film types across different rooms — and is usually done in one day.`,
    specs: [
      { label: "Heat rejection", value: "up to 78%" },
      { label: "UV rejection", value: "99%" },
      { label: "Privacy options", value: "Multiple" },
    ],
    benefits: [
      "Cooler rooms without major air conditioning upgrades",
      "Lower electricity bills — cooling costs reduced by 15–25%",
      "Daytime privacy without curtains or blinds",
      "Child-safe glass in bedrooms, bathrooms, and play areas",
      "Protects furniture, wood floors, and artwork from UV fading",
      "Multiple film types combined in a single site visit",
      "Reversible — no permanent change to property",
    ],
    bestFor: [
      "West-facing apartments",
      "High-rise society flats",
      "Independent houses and row houses",
      "Ground-floor homes needing privacy",
      "Families with children",
    ],
    process: [
      "Free home visit — every room and orientation assessed",
      "Film recommendations made room by room",
      "Written quote provided before any commitment",
      "Installation scheduled at your convenience",
      "All glass cleaned, filmed, and inspected in one visit",
    ],
    lifespan: "8–15 years depending on film type and sun exposure.",
    maintenance:
      "Standard glass cleaning applies. Use soft cloths and mild soap. Avoid ammonia-based cleaners. Full cure takes 30 days.",
    keyword: `residential window film ${site.address.city}`,
    faqs: [
      {
        q: `Which window film is best for a ${site.address.city} apartment?`,
        a: `For most ${site.address.city} apartments a combination works best: sun control film on west and south-facing glass to cut afternoon heat; one-way or frosted film on street-facing glass for privacy; and safety film on children's rooms or ground-floor windows. We'll assess your flat and recommend the right film for each area during the free site visit.`,
      },
      {
        q: "Can window film be installed in a rented flat?",
        a: "Yes — window film is completely removable, making it ideal for rented properties. Unlike air conditioners or structural changes, film leaves no permanent marks and can be removed when you move out. It's also significantly cheaper than a window AC unit and works all day.",
      },
      {
        q: `How much does residential window film cost in ${site.address.city}?`,
        a: "Cost depends on film type and total glass area, with premium nano-ceramic films at the higher end. We provide a written, itemised quote after the free site visit so there are no surprises.",
      },
      {
        q: "Will window film damage my windows?",
        a: "No — quality window film uses pressure-sensitive adhesive that bonds cleanly to glass without damaging the surface. Professional removal leaves glass in its original condition.",
      },
      {
        q: `Do you work with housing societies in ${site.address.city}?`,
        a: "Yes — for common areas, lobbies and stairwell glass we work with the society management, and for individual flats we coordinate with the society office to arrange access. That applies anywhere on our areas list, from Kondhwa and NIBM to Wakad and Nanded City.",
      },
    ],
  },
  {
    slug: "commercial-glass-film",
    name: "Commercial Glass Film Solutions",
    shortName: "Commercial Glass Film",
    short: "Large-scale glass film for offices, retail, hotels, and commercial buildings.",
    headline: "Professional glass film at commercial scale.",
    intro:
      "Commercial glass film projects require precise project management, minimal business disruption, and a result that reflects a professional standard. We handle large office fit-outs, retail chain rollouts, hotel glass, hospital environments, and multi-storey building facades — maintaining quality and consistency from the first pane to the last.",
    detail:
      "Commercial work is planned around the building rather than the film. A dedicated project lead manages scheduling, coordinates with building management, and phases installation to keep operations running. Film grades are chosen elevation by elevation and named, with their performance data, in the written quote.",
    specs: [
      { label: "Project scale", value: "Any size" },
      { label: "Quote", value: "Written" },
      { label: "Project lead", value: "Dedicated" },
    ],
    benefits: [
      "Handles large-area projects across multiple floors and buildings",
      "Dedicated project manager for scheduling and coordination",
      "Commercial-grade film matched to each elevation and use",
      "Phased installation keeps your business operations running",
      "Consistent finish across all glass surfaces in a project",
      "Post-installation audit and documentation for compliance",
      "Covers sun control, privacy, safety, branding, and decorative film",
    ],
    bestFor: [
      "Corporate offices and tech parks",
      "Hotels and hospitality properties",
      "Hospitals and healthcare facilities",
      "Retail chains and showrooms",
      "Housing societies",
      "Multi-storey commercial buildings",
    ],
    process: [
      "Initial consultation and full site survey",
      "Scope of work documented — glass schedule, film types, area map",
      "Phased installation plan provided and agreed",
      "Installation carried out floor-by-floor or zone-by-zone",
      "Quality inspection at each phase; final sign-off by project lead",
    ],
    lifespan: "7–15 years depending on film type and exposure.",
    maintenance:
      "Commercial properties benefit from annual film inspection. We offer maintenance contracts for large installations.",
    keyword: `commercial window film installation ${site.address.city}`,
    faqs: [
      {
        q: `Can you handle large office glass film projects in ${site.address.city}?`,
        a: "Yes — full-floor office fit-outs, multi-storey building facades and multi-site retail work are planned in phases, with a dedicated project lead who coordinates access, scheduling, and quality checks throughout.",
      },
      {
        q: "What film brands do you use for commercial projects?",
        a: "We specify film by performance — heat rejection, visible light, safety rating — and name the exact brand and grade in the written quote, together with its published performance data and the manufacturer's own warranty terms, so you can check it against your compliance requirements.",
      },
      {
        q: "Can installation happen without shutting down the office?",
        a: "Yes — we plan all commercial installations in phases that avoid disrupting business operations. We can work floor by floor, zone by zone, or schedule installation outside business hours. Most offices remain fully operational throughout their glass film project.",
      },
      {
        q: "Do you provide documentation for commercial glass film projects?",
        a: "Yes — commercial clients receive a full project report including glass schedule, film specifications, area measurements, the manufacturer's documentation, and post-installation photographs. This documentation supports internal records and any green building certification requirements.",
      },
      {
        q: `Which parts of ${site.address.city} do you cover for commercial projects?`,
        a: "Every area on our areas page — the office belt around Kharadi, Viman Nagar and Hadapsar, the west side from Baner and Balewadi to Wakad, and central Pune including Shivaji Nagar and Koregaon Park.",
      },
    ],
  },
  {
    slug: "glass-and-mirror",
    name: "Glass & Mirror Work",
    short: "Supply, cut, and fit toughened glass, custom mirrors, and glass partitions.",
    headline: "Glass and mirror, measured and fitted right.",
    intro:
      "Beyond film, we supply and install toughened glass panels, custom mirrors, shower enclosures, wardrobe sliding glass, and frameless partitions. Every job is measured on-site, cut precisely, and installed by the same team — so you get a single point of contact from measurement to handover and finishes that match across your glass and film work.",
    detail:
      "Our glass and mirror work complements our film services — many clients who come in for sun control or safety film also commission a new bathroom mirror, sliding wardrobe glass, or office partition. We source toughened and laminated glass from certified manufacturers, cut to size, and deliver fitted in a single visit. We also supply glass shelving, display cabinet glass, and table tops.",
    specs: [
      { label: "Toughened glass", value: "Yes" },
      { label: "Custom mirrors", value: "Yes" },
      { label: "Site measure", value: "Free" },
    ],
    benefits: [
      "Custom glass and mirrors cut to exact dimensions",
      "Toughened and laminated glass for safety applications",
      "Frameless partitions for offices and homes",
      "Shower enclosures and bathroom glass fitted professionally",
      "Wardrobe sliding glass and kitchen cabinet glass",
      "Single-team handover — no coordination between contractors",
      "Free on-site measurement before any commitment",
    ],
    bestFor: [
      "Homes and apartments",
      "Salons and spas",
      "Offices and conference rooms",
      "Hotels and hospitality",
      "Retail stores and showrooms",
      "Restaurants and cafes",
    ],
    process: [
      "Free on-site measurement of all glass and mirror areas",
      "Glass type and thickness recommended",
      "Glass cut to the measured size",
      "Fitted with appropriate hardware and edge finishing",
      "Debris cleared; handover inspection completed",
    ],
    lifespan: "Toughened glass is permanent; mirrors last 10–20+ years with proper edge sealing.",
    maintenance:
      "Clean glass and mirrors with standard glass cleaner and a soft cloth. Avoid water pooling at mirror edges — this causes black edge spots over time.",
    keyword: `glass and mirror work ${site.address.city}`,
    faqs: [
      {
        q: `Do you supply and fit custom-sized mirrors in ${site.address.city}?`,
        a: "Yes — we cut mirrors to any dimension and fit them with appropriate backing and edge finishing. Common applications include full-length wardrobe mirrors, bathroom vanity mirrors, gym mirrors, and decorative wall mirrors. Call us for a free measurement visit.",
      },
      {
        q: "What types of glass do you supply and install?",
        a: "We supply toughened glass, laminated glass, clear and tinted float glass, and mirror glass. Toughened glass is used for shower enclosures and furniture tops; laminated glass for overhead glazing and security applications.",
      },
      {
        q: "Can you replace a broken glass panel or mirror?",
        a: "Yes. We measure the opening, cut the replacement to size, and fit it with appropriate hardware. For toughened glass panels such as shower doors and table tops, we match the original thickness and edge finish.",
      },
      {
        q: `Do you install glass partitions for offices in ${site.address.city}?`,
        a: "Yes — frameless and semi-frameless glass partitions for offices, meeting rooms, and executive cabins. We can combine partition glass with privacy film, branding film, or safety film in a single project.",
      },
      {
        q: "How long does glass and mirror installation take?",
        a: "Most residential mirror and glass jobs are completed in a half-day to one day. Larger office partition projects are scheduled over 1–3 days. We'll give you an accurate timeline after the free measurement visit.",
      },
    ],
  },
  {
    slug: "mirror-glass-stickers",
    name: "Mirror & Glass Stickers",
    short: "Self-adhesive mirror sheets and decorative stickers for walls, doors and glass.",
    headline: "A mirror finish and a decorative touch, without heavy glass.",
    intro:
      "Mirror stickers — also called sticker mirrors — are self-adhesive mirror sheets that give a reflective finish on walls, wardrobe doors and furniture without hanging heavy glass. Glass stickers do the decorative job on windows and doors: patterns, borders, motifs, and markings that make clear glass visible.",
    detail:
      "Sticker mirrors are light and flexible, so they suit surfaces that cannot carry the weight of a glass mirror, or rooms where a breakable mirror is not wanted. Where a true, distortion-free reflection matters — a bathroom vanity or a dressing area — a glass mirror is the better choice, and we fit those too under Glass & Mirror Work.",
    // Process facts only — no performance figures until they are supplied.
    specs: [
      { label: "Site visit", value: "Free" },
      { label: "Measured", value: "On site" },
      { label: "Quote", value: "Written" },
    ],
    benefits: [
      "A mirror finish without the weight of glass",
      "Decorative stickers for plain glass doors and windows",
      "Markings that make clear glass doors easy to see",
      "Cut to the measured size of each surface",
      "Glass stickers come off cleanly when you redecorate",
    ],
    bestFor: [
      "Wardrobe and cupboard doors",
      "Feature walls",
      "Glass doors and partitions",
      "Shop and salon interiors",
      "Children's rooms",
    ],
    process: [
      "Free site visit to measure each surface",
      "Finish and design agreed",
      "Written quote before any work",
      "Surface cleaned and stickers applied",
      "Edges checked before handover",
    ],
    keyword: `mirror sticker ${site.address.city}`,
    faqs: [
      {
        q: "What is a sticker mirror?",
        a: "A sticker mirror is a flexible, self-adhesive mirror sheet. It gives a reflective surface without the weight of glass, which makes it useful on wardrobe doors, furniture and walls that cannot carry a glass mirror.",
      },
      {
        q: "Is a mirror sticker the same as a glass mirror?",
        a: "No. A glass mirror gives a truer, distortion-free reflection and suits bathrooms and dressing areas. Mirror stickers are lighter and do not shatter like glass, but the reflection is not as flat. We fit both, so we can suggest the right one for each spot.",
      },
      {
        q: "What can glass stickers be used for?",
        a: "Decorative patterns and borders on windows and doors, motifs for children's rooms and shops, and markings at eye level that make clear glass doors visible so nobody walks into them.",
      },
    ],
  },
  {
    slug: "window-blinds",
    name: "Window Blinds",
    short: "Blinds measured and fitted to your windows — light and privacy on demand.",
    headline: "Daylight when you want it. Privacy when you don't.",
    intro:
      "Window blinds give you control that fixed film cannot: open for daylight, closed for privacy or a darker room. We measure each window on site, help you choose the blind and fabric, and fit it. Blinds also pair well with film — sun control film cuts the heat all day, and blinds give full privacy at night.",
    detail:
      "Roller, vertical, venetian and roman blinds each handle light differently, and the right one depends on the room, the window and how often it will be opened. We talk it through at the site visit and put the options and price in a written quote before anything is ordered.",
    // Process facts only — no performance figures until they are supplied.
    specs: [
      { label: "Site visit", value: "Free" },
      { label: "Measured", value: "On site" },
      { label: "Quote", value: "Written" },
    ],
    benefits: [
      "Adjustable light and privacy through the day",
      "Measured on site for each window",
      "Works alongside window film on the same glass",
      "Options for living rooms, bedrooms and offices",
      "Written quote before anything is ordered",
    ],
    bestFor: [
      "Bedrooms",
      "Living rooms",
      "Home offices",
      "Office cabins and meeting rooms",
      "Clinics",
      "West-facing rooms",
    ],
    process: [
      "Free site visit and window measurement",
      "Blind type and fabric chosen together",
      "Written quote before any commitment",
      "Blinds fitted and checked",
      "Operation shown before handover",
    ],
    keyword: `window blinds ${site.address.city}`,
    faqs: [
      {
        q: `Do you supply and fit window blinds across ${site.address.city}?`,
        a: `Yes — we're based in ${site.address.locality} and offer a free site visit anywhere we cover. We measure each window, talk through the options and send a written quote.`,
      },
      {
        q: "Should I choose window film or blinds?",
        a: "They solve different problems. Film works all the time — it cuts heat, UV and glare, or adds privacy, without you touching anything. Blinds can be opened and closed, so they give full privacy at night and full daylight by day. Many rooms benefit from both.",
      },
      {
        q: "Why measure on site rather than order a standard size?",
        a: "Window openings vary, even within one building. Measuring each window means the blind fits its recess or frame properly, without light gaps or a blind that catches on the handle.",
      },
    ],
  },
  {
    slug: "car-window-tinting",
    name: "Car Window Tinting",
    short: "Legal, heat-rejecting automotive film for cooler cabins and sharper looks.",
    headline: "Cooler cabin. Less glare. Sharper finish.",
    intro:
      "A car left in the summer sun heats up fast, and the drive home starts in an oven. Automotive window film cuts heat and UV while reducing glare that causes eye strain on long commutes. We precision-cut film for all car models — sedans, SUVs, hatchbacks, and commercial vehicles — using automotive-grade film certified under Indian road standards. Installation is clean, bubble-free, and typically completed in 3–4 hours.",
    detail:
      "We carry a range of automotive films from light-neutral options that comply with road transport regulations to performance-grade ceramic films for maximum heat rejection. Each film is cut using digital templates for the exact car model, ensuring clean, seamless edges on curved rear windows. All installations come with a care instruction card. We also offer re-tinting for cars where old film has bubbled, peeled, or discoloured.",
    specs: [
      { label: "Heat rejection", value: "up to 70%" },
      { label: "UV rejection", value: "99%" },
      { label: "Install time", value: "3–4 hours" },
    ],
    benefits: [
      "Significantly cooler cabin in summer traffic",
      "Reduces eye strain and glare on the driver",
      "Protects dashboard, upholstery, and seats from UV fading",
      "99% UV protection for all passengers",
      "Clean, bubble-free application with no water marks",
      "Legal shades available for all glass positions",
      "Old/bubbled film removal and re-tinting also available",
    ],
    bestFor: [
      "Cars and SUVs",
      "Commercial vehicles and vans",
      "Luxury and premium cars",
      "Long daily commuters",
      "Vehicles with black interiors that overheat",
      "Re-tinting old or bubbled film",
    ],
    process: [
      "Appointment booked at a time that suits you",
      "Glass cleaned and degreased",
      "Film cut digitally for your exact car model",
      "Film applied and squeegeed from inside the glass",
      "Cure period: 3–5 days (avoid rolling windows down during cure)",
    ],
    lifespan: "5–10 years depending on film grade and care.",
    maintenance:
      "Wait 3–5 days before rolling windows down. Clean with a soft cloth and mild cleaner — avoid ammonia-based products on the inside of tinted glass.",
    keyword: `car window tinting ${site.address.city}`,
    faqs: [
      {
        q: "What is the legal tint limit for car windows in India?",
        a: "The Motor Vehicles Act requires a minimum Visible Light Transmission (VLT) of 70% for front windshields and 50% for front side windows. Rear windows and the rear windshield can be tinted darker in most states. We advise clients on legal shades and only apply road-legal film.",
      },
      {
        q: "How long does car window tinting take?",
        a: "Most cars are completed in 3–4 hours. SUVs and larger vehicles with more glass area may take up to 5–6 hours. We typically schedule appointments in the morning so your car is ready the same afternoon.",
      },
      {
        q: "Can you remove old bubbled or peeled car window film?",
        a: "Yes — old film removal and re-tinting is a common request. We remove the old film cleanly, clean off adhesive residue, and apply fresh film. The result looks as good as new. Removal is done the same day as re-tinting in most cases.",
      },
      {
        q: "Does car window tint affect visibility at night?",
        a: "Darker shades can reduce night visibility, especially from rear windows. We recommend lighter shades (50–70% VLT) for daily commuters who drive at night on poorly lit roads. Ceramic films maintain better night visibility at equivalent heat rejection compared to dyed films.",
      },
      {
        q: "Which is better — ceramic or dyed car window film?",
        a: "Ceramic film is higher performance — it rejects more heat without dark dye, maintains better colour stability over time, and doesn't interfere with GPS or mobile signals. Dyed films are more affordable but fade faster. For daily driving through a hot summer, we generally recommend ceramic.",
      },
      {
        q: "How long should I wait to roll down windows after tinting?",
        a: "At least 3–5 days, and longer in humid monsoon weather. Rolling windows down too soon can peel the edges before the adhesive has fully cured. We provide written care instructions with every automotive tinting job.",
      },
    ],
  },
];

/**
 * The logo's five pillars, in the order its icon row sets them, plus one
 * grouping by property type. Every service belongs to exactly one group: the
 * services page lists them by group, the header menu and the home page's
 * "what do you want from your glass?" grid read the same list.
 *
 * The logo's fourth pillar reads "Blinds & Wallpapers"; wallpaper is not a
 * service on this site, so the pillar is "Blinds" until one is added.
 */
export type PillarId = "sun-control" | "safety" | "privacy" | "blinds" | "interiors" | "property";

export type ServicePillar = {
  id: PillarId;
  /** As the logo's icon row sets it. */
  name: string;
  /** Chip, menu and quote-form label. */
  short: string;
  /** The problem it answers — the home page leads with this. */
  problem: string;
  description: string;
  /** Completes "I'd like …" in the WhatsApp enquiry. */
  enquiry: string;
  /** Service slugs, most asked-for first. */
  services: string[];
  image: { src: string; alt: string };
  /** A grouping by property type rather than one of the logo's five. */
  secondary?: boolean;
};

export const servicePillars: ServicePillar[] = [
  {
    id: "sun-control",
    name: "Sun Control Films",
    short: "Sun control",
    problem: "Too much heat and glare",
    description:
      "Cut heat, glare and UV at the glass — in homes, offices and cars — without losing the daylight or the view.",
    enquiry: "a quote for sun control film",
    services: ["sun-control-film", "uv-protection-film", "car-window-tinting"],
    image: {
      src: "/gallery/sun-control/sun-4.jpg",
      alt: "Sun setting over the city, seen through a wall of floor-to-ceiling glass",
    },
  },
  {
    id: "safety",
    name: "Safety Films",
    short: "Safety",
    problem: "Glass that could shatter",
    description:
      "Film that holds shattered glass together on impact, protecting the people and property behind it.",
    enquiry: "a quote for safety film",
    services: ["safety-security-film"],
    image: {
      src: "/gallery/safety/safety-4.jpg",
      alt: "Cracked glass panels standing beside a street",
    },
  },
  {
    id: "privacy",
    name: "Privacy Films",
    short: "Privacy",
    problem: "Rooms that feel overlooked",
    description:
      "One-way and frosted film that screens a room or a cabin from view while the daylight still comes through.",
    enquiry: "a quote for privacy film",
    services: ["one-way-privacy-film", "frosted-glass-film"],
    image: {
      src: "/gallery/privacy/privacy-1.jpg",
      alt: "A figure blurred to a silhouette behind frosted glass panels",
    },
  },
  {
    id: "blinds",
    name: "Blinds",
    short: "Blinds",
    problem: "Light you want to control",
    description: "Blinds measured and fitted to your windows — daylight when you want it, privacy when you don't.",
    enquiry: "a quote for window blinds",
    services: ["window-blinds"],
    image: {
      src: "/gallery/privacy/privacy-3.jpg",
      alt: "A window with closed horizontal blinds in a dark room",
    },
  },
  {
    id: "interiors",
    name: "Interior Solutions",
    short: "Interiors",
    problem: "Plain glass that needs a look",
    description:
      "Decorative, printed and branded film, mirror stickers, and toughened glass and mirror work for homes, offices and shops.",
    enquiry: "a quote for decorative film or glass work",
    services: [
      "decorative-glass-film",
      "office-glass-branding",
      "printed-glass-film",
      "glass-and-mirror",
      "mirror-glass-stickers",
    ],
    image: {
      src: "/gallery/media/reeded-dente-partition-01.jpeg",
      alt: "Black-framed clinic partition with reeded translucent panes screening the treatment area from the waiting room",
    },
  },
  {
    id: "property",
    name: "By Property",
    short: "Whole property",
    problem: "A whole home or building",
    description: "Film planned room by room across a whole home, or floor by floor across a commercial building.",
    enquiry: "a quote for window film across my property",
    services: ["residential-window-film", "commercial-glass-film"],
    image: {
      src: "/gallery/sun-control/sun-13.jpg",
      alt: "A modern white house with wide balcony glazing",
    },
    secondary: true,
  },
];

/** The group a service belongs to. */
export function pillarOf(slug: string): ServicePillar | undefined {
  return servicePillars.find((p) => p.services.includes(slug));
}

/** A group's services, in its order. */
export function pillarServices(pillar: ServicePillar): Service[] {
  return pillar.services
    .map((slug) => services.find((s) => s.slug === slug))
    .filter((s): s is Service => Boolean(s));
}

/**
 * Imagery per service, keyed by slug.
 *
 * `cover` heads the service page and its card. Real project photos are used
 * where one shows the service; the rest are licensed stock (public/gallery/<category>/),
 * described as what is in the frame rather than as our work.
 *
 * `work` lists projectMedia `src`s shown under "See it in our work" — only
 * shots that really show this service. Leave it out rather than borrow a shot of
 * a different product.
 */
export const serviceMedia: Record<string, { cover: { src: string; alt: string }; work?: string[] }> = {
  "sun-control-film": {
    cover: {
      src: "/gallery/sun-control/sun-1.jpg",
      alt: "Sunlight striking the glazed facade of a modern building — the heat load sun control film is fitted to stop",
    },
    work: [
      "/gallery/media/sun-living-sliding-01.jpeg",
      "/gallery/media/solar-bedroom-window-night-01.jpeg",
      "/gallery/media/solar-balcony-door-night-01.mp4",
      "/gallery/media/solar-storefront-reflective-01.jpeg",
    ],
  },
  "one-way-privacy-film": {
    cover: {
      src: "/gallery/one-way/one-way-5.jpg",
      alt: "Building facade of reflective blue glass mirroring the sky and clouds",
    },
  },
  "frosted-glass-film": {
    cover: {
      src: "/gallery/frosted/frosted-1.jpg",
      alt: "Close detail of textured frosted film across a pane, lit from behind",
    },
    work: [
      "/gallery/media/frosted-stair-balustrade-01.jpeg",
      "/gallery/media/frosted-frameless-door-01.jpeg",
      "/gallery/media/frosted-grid-partition-01.jpeg",
      "/gallery/media/frosted-cabin-partition-02.mp4",
    ],
  },
  "decorative-glass-film": {
    cover: {
      src: "/gallery/media/damask-decorative-film-01.jpeg",
      alt: "Close view of decorative window film with an etched baroque leaf and scroll pattern catching daylight",
    },
    work: [
      "/gallery/media/reeded-dente-partition-01.jpeg",
      "/gallery/media/lattice-meeting-partition-01.jpeg",
      "/gallery/media/damask-decorative-film-01.jpeg",
      "/gallery/media/crystal-pattern-bedroom-01.mp4",
    ],
  },
  "printed-glass-film": {
    cover: {
      src: "/gallery/media/branded-dental-door-01.jpeg",
      alt: "Frosted glass clinic door printed with a dental practice logo, service list, QR code, opening hours and phone number",
    },
    work: [
      "/gallery/media/branded-dental-door-01.jpeg",
      "/gallery/media/wall-graphic-install-01.jpeg",
      "/gallery/media/branded-coutloot-door-01.jpeg",
    ],
  },
  "safety-security-film": {
    cover: {
      src: "/gallery/safety/safety-1.jpg",
      alt: "Shattered toughened glass crazed into small fragments",
    },
  },
  "uv-protection-film": {
    cover: {
      src: "/gallery/sun-control/sun-5.jpg",
      alt: "Sunlight casting window-frame shadows across the floor of a glazed stairwell",
    },
  },
  "office-glass-branding": {
    cover: {
      src: "/gallery/media/branded-dente-doors-01.jpeg",
      alt: "Frameless glass double doors of a dental clinic with a frosted upper band, clear vision strip and black vinyl logo",
    },
    work: [
      "/gallery/media/branded-dente-doors-01.jpeg",
      "/gallery/media/branded-dente-reception-01.jpeg",
      "/gallery/media/branded-coutloot-door-02.jpeg",
      "/gallery/media/frosted-cabin-door-01.jpeg",
    ],
  },
  "residential-window-film": {
    cover: {
      src: "/gallery/media/sun-living-sliding-01.jpeg",
      alt: "Three-track aluminium sliding windows in a flat during window film application, with squeegee, blade and spray bottle on the sill",
    },
    work: [
      "/gallery/media/sun-living-sliding-01.jpeg",
      "/gallery/media/solar-bedroom-window-night-01.jpeg",
      "/gallery/media/frosted-stair-balustrade-01.jpeg",
      "/gallery/media/crystal-pattern-bedroom-02.mp4",
    ],
  },
  "commercial-glass-film": {
    cover: {
      src: "/gallery/media/lattice-meeting-partition-01.jpeg",
      alt: "Frosted film with a diamond lattice pattern on a meeting room glass partition, chairs and whiteboard visible",
    },
    work: [
      "/gallery/media/reeded-office-partition-01.jpeg",
      "/gallery/media/frosted-commercial-corridor-01.mp4",
      "/gallery/media/lattice-partition-install-01.jpeg",
      "/gallery/media/office-shopfront-night-01.jpeg",
    ],
  },
  "glass-and-mirror": {
    cover: {
      src: "/gallery/sun-control/sun-14.jpg",
      alt: "A corridor lined with floor-to-ceiling glazing on both sides",
    },
  },
  "mirror-glass-stickers": {
    cover: {
      src: "/gallery/decorative/deco-2.jpg",
      alt: "Close-up of glass with an embossed floral pattern",
    },
  },
  "window-blinds": {
    cover: {
      src: "/gallery/privacy/privacy-2.jpg",
      alt: "White venetian blinds half-drawn across a window in a bright room",
    },
  },
  "car-window-tinting": {
    cover: {
      src: "/gallery/car/car-2.jpg",
      alt: "Dark tinted side windows on a black car",
    },
  },
};

/** Falls back to the sun control cover for a service added without imagery. */
export function serviceCover(slug: string) {
  return (serviceMedia[slug] ?? serviceMedia["sun-control-film"]).cover;
}

// Location pages capture "near me" and area-specific searches. The data lives
// in ./areas.ts (it is long enough to warrant its own file) and is re-exported
// here so site.ts stays the single import point for site content.
export {
  areas,
  areasByRegion,
  getArea,
  localities,
  AREA_REGIONS,
  type Area,
  type AreaRegion,
} from "./areas";

/** Areas surfaced in the footer and on the home page — the full list is too
 *  long to render everywhere, so these are the highest-intent ones. The rest
 *  are reachable from /areas. */
export const featuredAreaSlugs = [
  "kondhwa",
  "nibm",
  "hadapsar",
  "kharadi",
  "viman-nagar",
  "koregaon-park",
  "baner",
  "wakad",
];

/**
 * Customer testimonials, shown on the home page and /reviews.
 *
 * Empty on purpose. The four quotes carried over from the previous brand named
 * localities in its old city and could not be attributed to this business, so
 * they were removed (git history keeps them). Add only real quotes from this business's
 * own customers, ideally copied from its Business Profile reviews. While the
 * list is empty, both pages show a link to the Business Profile instead.
 * Star ratings and review JSON-LD are driven by `site.rating`, not by this list.
 */
export const reviews: Review[] = [];
