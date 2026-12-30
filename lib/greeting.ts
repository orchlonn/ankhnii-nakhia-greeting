/** The words on a card. Empty strings are left off the card. */
export type Greeting = {
  /** The company or person the card is for. */
  to: string;
  /** Your company. */
  from: string;
  /** The person signing, with a title if you like. */
  sign: string;
  wish: string;
};

export const WISHES = {
  Warm: "A new year arrives like a sealed letter, full of good news still to come. Thank you for your trust, and for everything we built together in 2026. May\u00a02027 bring health to your homes, strength to your business and many good reasons to celebrate.",
  Formal:
    "As the year turns, we thank you for your confidence and your partnership. May\u00a02027 bring lasting success to your company, and health, peace and happiness to you and your families. It will be our privilege to keep working beside you.",
  Short:
    "Thank you for your trust in 2026. We wish you health, happiness and every success in 2027.",
} as const;

/** What the card says when its link carries no words of its own. */
export const DEFAULT_GREETING: Greeting = {
  to: "",
  from: "Ankhnii Nakhia LLC",
  sign: "",
  wish: WISHES.Warm,
};

/** Keeps a card readable, and its link short enough for chat apps. */
export const MAX_LENGTH: Record<keyof Greeting, number> = {
  to: 80,
  from: 80,
  sign: 120,
  wish: 700,
};

const FIELDS = Object.keys(MAX_LENGTH) as (keyof Greeting)[];

type Query = Record<string, string | string[] | undefined>;

export function readGreeting(query: Query): Greeting {
  const greeting = { ...DEFAULT_GREETING };
  for (const field of FIELDS) {
    const value = query[field];
    const text = (Array.isArray(value) ? value[0] : value)?.trim();
    if (text) greeting[field] = text.slice(0, MAX_LENGTH[field]);
  }
  return greeting;
}

/** Pages and files that already live at the top of the site. */
const TAKEN = new Set(["make", "send", "icon.svg", "favicon.ico", "robots.txt", "sitemap.xml"]);

/**
 * A company name as the last part of an address: "Coca-Cola Mongolia" becomes
 * "Coca-Cola_Mongolia". `readCompany` turns it back, so nothing is stored.
 */
export function companySlug(name: string): string {
  // A slash would split the address, so a look-alike stands in for it.
  let slug = name.trim().replace(/[\s_]+/g, "_").replaceAll("/", "\u2215");
  if (TAKEN.has(slug.toLowerCase())) slug = `_${slug}`;
  // Chat apps leave a closing "." or ")" out of a link. A final "_" keeps it in.
  if (!/[\p{L}\p{N}]$/u.test(slug)) slug += "_";
  return encodeURIComponent(slug);
}

export function readCompany(slug: string): string {
  let name = slug;
  try {
    name = decodeURIComponent(slug);
  } catch {
    // Not a link we made. Show it as it is.
  }
  return name.replaceAll("_", " ").replaceAll("\u2215", "/").trim().slice(0, MAX_LENGTH.to);
}

/** The address of a card, holding only the words that differ from the default. */
export function greetingPath({ to, ...words }: Greeting): string {
  const company = to.trim() && companySlug(to);
  return `/${company}${greetingQuery({ ...words, to: "" })}`;
}

/** The query string for a card, holding only what differs from the default. */
export function greetingQuery(greeting: Greeting): string {
  const query = new URLSearchParams();
  for (const field of FIELDS) {
    const text = greeting[field].trim();
    if (text && text !== DEFAULT_GREETING[field]) query.set(field, text);
  }
  const string = query.toString();
  return string && `?${string}`;
}
