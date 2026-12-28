export type Book = {
  number: number;
  slug: string;
  title: string;
  subtitle: string;
  hook: string;
  villain: string;
  lesson: string;
  image: string;
  status: 'live' | 'soon';
  priceUsd: number | null;
  lulu: string | null;
  gumroad: string | null;
  gumroadProductId: string | null;
};

const b = (
  number: number, slug: string, title: string, lesson: string, villain: string, hook: string,
  extra: Partial<Book> = {}
): Book => ({
  number, slug, title,
  subtitle: `LEDGER Book ${number} - A Budgeting Comic About ${lesson}`,
  hook, villain, lesson,
  image: `/images/ledger_book${String(number).padStart(2, '0')}.png`,
  status: 'soon', priceUsd: null, lulu: null, gumroad: null, gumroadProductId: null,
  ...extra,
});

export const books: Book[] = [
  b(1, 'the-number-lies', 'The Number Lies', 'Seeing Where Your Money Really Goes', 'Leaklings',
    '$847 in the bank. $16 you can actually spend. Which number is lying?',
    { status: 'live', priceUsd: 14.99,
      lulu: 'https://www.lulu.com/shop/grant-ledger/ledger-book-1/paperback/product-e7v22wm.html',
      gumroad: 'https://hunterjames88.gumroad.com/l/ledger-B1-TheNumberLies' }),
  b(2, 'whatevers-left', "Whatever's Left", 'Giving Every Dollar a Place', 'The Whatever',
    'Save whatever\'s left? Nothing is ever left. Build a Money Map instead.'),
  b(3, 'maybe-money', 'Maybe Money', 'Planning on Money That Is Real', 'The Overdraft',
    "Don't spend the maybe. Plan on the money that's real."),
  b(4, 'midnight-bells', 'Midnight Bells', 'Sealing Every Bill', 'Due Wraiths',
    "Bills don't forget you. Seal every bill before the bells ring."),
  b(5, 'the-junk-drawer-king', 'The Junk Drawer King', 'Taming the Small Stuff', 'Lord Miscellaneous',
    'The little stuff has a king. Dethrone him with one small envelope.'),
  b(6, 'off-with-their-heads', 'Off With Their Heads', 'Paying Down Debt', 'Interest Hydra',
    'Pay one debt and two more grow back? Meet the Interest Hydra.'),
  b(7, 'storm-warning', 'Storm Warning', 'Building a Safety Net', 'The Undertow',
    'Build the safety net before the storm.'),
  b(8, 'your-permanent-record', 'Your Permanent Record', 'Understanding Your Credit File', 'Shadow File',
    'Your credit file speaks before you do. Learn to read it.'),
  b(9, 'plant-it-now', 'Plant It Now', 'Planting Money for the Future', 'Inflation Moths',
    'Idle cash is shrinking cash. Beat the Inflation Moths.'),
  b(10, 'snooze-button', 'Snooze Button', 'Why Later Costs More', 'The Snooze',
    "Someday isn't a plan. Smash the Snooze Button."),
  b(11, 'upgrade-fever', 'Upgrade Fever', 'Beating Lifestyle Creep', 'The Upgrader',
    "Got a raise? Don't let it vanish into upgrades."),
  b(12, 'eyes-open', 'Eyes Open', 'Keeping Your Budget Honest', 'The Drift',
    'Keep your eyes open. Keep your budget honest.'),
];

export const isLive = (x: Book) => x.status === 'live' && !!x.lulu && !!x.gumroad;
export const liveBooks = () => books.filter(isLive);
export const bySlug = (slug: string) => books.find((x) => x.slug === slug);

export type Character = { slug: string; name: string; role: string; image: string; bio: string };

export const characters: Character[] = [
  { slug: 'jamie', name: 'Jamie Books', role: 'The Bookkeeper', image: '/images/char_jamie.png',
    bio: "The everyday hero of LEDGER. Jamie learns the bookkeeper's method one book at a time: Sort, Track, Reconcile, Adjust, Repeat." },
  { slug: 'auria', name: 'Auria Price', role: 'The Value Guardian', image: '/images/char_auria.png',
    bio: "Jamie's partner in the field. Her coat shifts into armor when danger strikes, and she teaches that every dollar needs a job." },
  { slug: 'grant', name: 'Grant Ledger', role: 'The Architect', image: '/images/char_grant.png',
    bio: 'The strategist and holographic mentor who guides Jamie through all 12 books.' },
];
export const characterBySlug = (slug: string) => characters.find((c) => c.slug === slug);
