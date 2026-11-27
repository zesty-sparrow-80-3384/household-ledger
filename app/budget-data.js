// Household Ledger — the site's data, kept apart from how it is shown.
// Every figure on the site comes from here, so a number is written once
// and the pages, the planner and the examples all agree on it.
//
// Sources (checked 28 Nov 2026; full list with links in the footer):
// - U.S. Bureau of Labor Statistics, Consumer Expenditure Survey 2023
//   (news release USDL-24-1862, Sep 2024): average household spending.
// - Elizabeth Warren & Amelia Warren Tyagi, All Your Worth (2005):
//   the 50/30/20 "Balanced Money Formula"; also used by the CFPB.
// - Federal Reserve G.19 (Aug 2026): credit-card APR on accounts
//   assessed interest, 22.36%.
// - Harvard Business Review (2016): in ~6,000 debt accounts, people
//   who cleared small balances first were more likely to clear all debt.

export const SITE_NAME = 'Household Ledger';

// The example household the planner opens with. A made-up household with
// realistic figures, labelled as an example wherever it appears: two
// adults, one child, take-home pay $6,800 a month. Its planned spending
// is $5,400, so $1,400 a month starts unassigned — the planner's job is
// to give every dollar a job.
export const EXAMPLE_HOUSEHOLD = {
  name: 'The Rivera household',
  members: 'Two adults, one child',
  takeHome: 6800,
  note: 'Example figures, not a real family. Change any number and the plan updates live.',
};

// The planner's categories. Group is one of needs / wants / savings —
// the three buckets of the 50/30/20 rule — and amount is the example
// household's monthly plan in dollars.
export const CATEGORIES = [
  { id: 'housing', group: 'needs', label: 'Housing (rent)', amount: 1650 },
  { id: 'utilities', group: 'needs', label: 'Utilities', amount: 240 },
  { id: 'groceries', group: 'needs', label: 'Groceries', amount: 620 },
  { id: 'transport', group: 'needs', label: 'Transport', amount: 480 },
  { id: 'insurance', group: 'needs', label: 'Insurance', amount: 380 },
  { id: 'healthcare', group: 'needs', label: 'Health care', amount: 150 },
  { id: 'childcare', group: 'needs', label: 'Childcare', amount: 520 },
  { id: 'dining', group: 'wants', label: 'Dining out', amount: 180 },
  { id: 'entertainment', group: 'wants', label: 'Entertainment & streaming', amount: 140 },
  { id: 'clothing', group: 'wants', label: 'Clothing & personal', amount: 160 },
  { id: 'household', group: 'wants', label: 'Household goods', amount: 90 },
  { id: 'giving', group: 'wants', label: 'Giving', amount: 100 },
  { id: 'emergency', group: 'savings', label: 'Emergency fund', amount: 300 },
  { id: 'retirement', group: 'savings', label: 'Retirement', amount: 240 },
  { id: 'extra-debt', group: 'savings', label: 'Extra debt payment', amount: 150 },
];

export const GROUP_LABELS = {
  needs: 'Needs — the bills that keep coming',
  wants: 'Wants — the life around the bills',
  savings: 'Savings & extra debt payoff',
};

// The 50/30/20 targets, as shares of take-home pay.
export const TARGETS = { needs: 0.5, wants: 0.3, savings: 0.2 };

// Presets for the planner. Each one fills the category amounts from the
// household's take-home pay, so a tap rebuilds the whole plan.
export const PRESETS = [
  {
    id: 'fifty-thirty-twenty',
    name: '50 / 30 / 20',
    blurb: 'The classic split: half for needs, 30% for wants, 20% for savings.',
    build: (income) => ({
      housing: Math.round(income * 0.28),
      utilities: Math.round(income * 0.05),
      groceries: Math.round(income * 0.09),
      transport: Math.round(income * 0.06),
      insurance: Math.round(income * 0.05),
      healthcare: Math.round(income * 0.02),
      childcare: 0,
      dining: Math.round(income * 0.08),
      entertainment: Math.round(income * 0.05),
      clothing: Math.round(income * 0.04),
      household: Math.round(income * 0.03),
      giving: Math.round(income * 0.03),
      emergency: Math.round(income * 0.07),
      retirement: Math.round(income * 0.08),
      'extra-debt': Math.round(income * 0.05),
    }),
  },
  {
    id: 'zero-based',
    name: 'Zero-based',
    blurb: 'Every dollar gets a job before the month starts; nothing is left unassigned.',
    build: (income) => ({
      housing: Math.round(income * 0.3),
      utilities: Math.round(income * 0.05),
      groceries: Math.round(income * 0.1),
      transport: Math.round(income * 0.07),
      insurance: Math.round(income * 0.05),
      healthcare: Math.round(income * 0.02),
      childcare: Math.round(income * 0.08),
      dining: Math.round(income * 0.04),
      entertainment: Math.round(income * 0.03),
      clothing: Math.round(income * 0.03),
      household: Math.round(income * 0.02),
      giving: Math.round(income * 0.02),
      emergency: Math.round(income * 0.08),
      retirement: Math.round(income * 0.06),
      'extra-debt': Math.round(income * 0.05),
    }),
  },
  {
    id: 'pay-yourself-first',
    name: 'Pay yourself first',
    blurb: 'Savings leave on payday, before anything else. Then live on what is left.',
    build: (income) => ({
      housing: Math.round(income * 0.27),
      utilities: Math.round(income * 0.05),
      groceries: Math.round(income * 0.09),
      transport: Math.round(income * 0.06),
      insurance: Math.round(income * 0.05),
      healthcare: Math.round(income * 0.02),
      childcare: Math.round(income * 0.06),
      dining: Math.round(income * 0.05),
      entertainment: Math.round(income * 0.04),
      clothing: Math.round(income * 0.03),
      household: Math.round(income * 0.02),
      giving: Math.round(income * 0.02),
      emergency: Math.round(income * 0.1),
      retirement: Math.round(income * 0.1),
      'extra-debt': Math.round(income * 0.04),
    }),
  },
];

// Five budgeting methods, compared on one page. Each worked example uses
// the same $5,000 take-home pay so the methods can be compared like for like.
export const METHODS = [
  {
    id: 'fifty-thirty-twenty',
    name: '50 / 30 / 20',
    origin: 'Elizabeth Warren & Amelia Warren Tyagi, All Your Worth (2005)',
    suits: 'Anyone starting out — three buckets are easy to remember.',
    steps: [
      'Start from take-home pay, the money that reaches your bank account.',
      'Put 50% to needs: housing, utilities, groceries, transport, insurance, minimum debt payments.',
      'Put 30% to wants: eating out, streaming, hobbies, trips, gifts.',
      'Put 20% to savings and extra debt payments — automatically, on payday.',
    ],
    example: { needs: 2500, wants: 1500, savings: 1000 },
    watchOut: 'In expensive cities, needs alone can pass 50%. Warren and Tyagi said so themselves: above 50% for a while is survivable, above it for years is fragile.',
  },
  {
    id: 'zero-based',
    name: 'Zero-based budgeting',
    origin: 'Popularised by Dave Ramsey; the name is the method.',
    suits: 'Households whose money runs out before the month does.',
    steps: [
      'Write down take-home pay for the month.',
      'Assign every dollar to a category — bills, food, fun, savings — until income minus assignments is $0.',
      'Track spending against the assignments as the month goes on.',
      'Move money between categories when life changes; the total never changes.',
    ],
    example: { needs: 3100, wants: 700, savings: 1200 },
    watchOut: 'It takes 20 minutes a month to keep honest. Skip the monthly sit-down and it quietly becomes no budget at all.',
  },
  {
    id: 'envelope',
    name: 'Envelope (cash) budgeting',
    origin: 'The oldest method here — physical envelopes, now often an app.',
    suits: 'Anyone who overspends on one category again and again.',
    steps: [
      'Pick the categories you overspend on: groceries, dining out, fun.',
      'Put a fixed amount in each envelope at the start of the month.',
      'When an envelope is empty, that category is done until next month.',
      'Bills and savings stay as automatic transfers; only the leaky categories get envelopes.',
    ],
    example: { needs: 2900, wants: 900, savings: 1200 },
    watchOut: 'Cash is awkward for online spending. Most people now use one bank account per envelope, or an app that mimics the envelopes.',
  },
  {
    id: 'pay-yourself-first',
    name: 'Pay yourself first',
    origin: 'The Richest Man in Babylon (George S. Clason, 1926) — "a part of all you earn is yours to keep".',
    suits: 'Anyone who saves "whatever is left" and finds nothing is left.',
    steps: [
      'On payday, move a fixed slice to savings before anything else — 20% if you can, 10% to start.',
      'Treat the transfer like a bill: same day, every payday, automatic.',
      'Live on what remains. If it does not stretch, cut wants, not the transfer.',
      'Raise the slice by 1% whenever pay rises.',
    ],
    example: { needs: 3000, wants: 1000, savings: 1000 },
    watchOut: 'It only works if the transfer is automatic. A manual transfer you "will do later" is a transfer that never happens.',
  },
  {
    id: 'eighty-twenty',
    name: '80 / 20',
    origin: 'A simplification of 50/30/20 for people who hate tracking.',
    suits: 'Anyone who will not track categories but will automate one transfer.',
    steps: [
      'Save 20% of take-home pay the moment it lands.',
      'Spend the other 80% however you like — no categories, no tracking.',
      'Check once a month that the 20% actually moved.',
      'If 20% is too much, start at 10% and add 1% a month.',
    ],
    example: { needs: 3000, wants: 1000, savings: 1000 },
    watchOut: 'With no categories, a slow leak is invisible. If the 80% keeps running out early, switch to 50/30/20 for a month and look at where it goes.',
  },
];

// The average American household, from the BLS Consumer Expenditure
// Survey 2023 (release USDL-24-1862, Sep 2024). Annual figures as
// published; monthly is the annual figure divided by 12.
export const BLS_2023 = {
  year: 2023,
  households: 'All consumer units, average 2.5 people',
  incomeBeforeTax: 101805,
  totalSpent: 77280,
  rows: [
    { label: 'Housing', annual: 25436, share: 32.9 },
    { label: 'Transportation', annual: 13174, share: 17.0 },
    { label: 'Food', annual: 9985, share: 12.9, detail: 'at home $6,053 · away from home $3,933' },
    { label: 'Personal insurance & pensions', annual: 9583, share: 12.4 },
    { label: 'Health care', annual: 6182, share: 8.0 },
    { label: 'Entertainment', annual: 3632, share: 4.7 },
    { label: 'Apparel & services', annual: 2009, share: 2.6 },
  ],
  takeaway: 'Housing, transport and food are 63% of all spending. A budget that does not face those three first is decorating around the edges.',
};

// Three example households, built from the BLS averages above and the
// 50/30/20 rule. Labelled as examples; every figure is a round number
// a real household could check against its own bank statement.
export const EXAMPLE_HOUSEHOLDS = [
  {
    id: 'single-renter',
    name: 'Maya, single, rents a one-bedroom',
    takeHome: 3800,
    rows: [
      ['Rent', 1250], ['Utilities', 160], ['Groceries', 380], ['Transport', 220],
      ['Insurance', 190], ['Health care', 90], ['Dining out', 160],
      ['Entertainment & streaming', 110], ['Clothing & personal', 120],
      ['Household goods', 60], ['Emergency fund', 300], ['Retirement', 260],
      ['Extra debt payment', 200], ['Giving', 100],
    ],
  },
  {
    id: 'couple-one-child',
    name: 'The Riveras, two adults, one child',
    takeHome: 6800,
    rows: [
      ['Housing (rent)', 1650], ['Utilities', 240], ['Groceries', 620],
      ['Transport', 480], ['Insurance', 380], ['Health care', 150],
      ['Childcare', 520], ['Dining out', 180], ['Entertainment & streaming', 140],
      ['Clothing & personal', 160], ['Household goods', 90], ['Giving', 100],
      ['Emergency fund', 300], ['Retirement', 240], ['Extra debt payment', 150],
    ],
  },
  {
    id: 'family-four',
    name: 'The Okafors, two adults, two children',
    takeHome: 9200,
    rows: [
      ['Mortgage', 2400], ['Utilities', 340], ['Groceries', 980],
      ['Transport', 720], ['Insurance', 520], ['Health care', 260],
      ['Childcare', 1100], ['Dining out', 240], ['Entertainment & streaming', 180],
      ['Clothing & personal', 260], ['Household goods', 140], ['Giving', 200],
      ['Emergency fund', 600], ['Retirement', 700], ['Extra debt payment', 300],
      ['College fund', 260],
    ],
  },
];

// The debts the payoff planner opens with. APRs are realistic for 2026:
// the card rate is the Federal Reserve's G.19 average for accounts
// assessed interest (22.36%, Aug 2026); the store card is higher than a
// personal loan but lower than the card, so the two payoff orders differ:
// snowball starts with the store card (smallest balance), avalanche with
// the credit card (highest APR).
export const DEBT_EXAMPLE = [
  { id: 'store-card', name: 'Store card', balance: 900, apr: 19.99, min: 35 },
  { id: 'credit-card', name: 'Credit card', balance: 4200, apr: 22.36, min: 105 },
  { id: 'personal-loan', name: 'Personal loan', balance: 6500, apr: 11.5, min: 180 },
];
export const DEBT_EXTRA_DEFAULT = 200;

// The monthly money checklist: twelve things, one a month, each taking
// minutes. Checking a box updates the count at the top of the page.
export const CHECKLIST = [
  { id: 'statements', task: 'Read last month’s bank and card statements', why: 'Surprises hide in statements, never in memory.' },
  { id: 'reconcile', task: 'Compare what you spent with what you planned', why: 'A plan you never check is a wish.' },
  { id: 'payday', task: 'Move savings on payday, before spending starts', why: 'Pay yourself first only works if it is first.' },
  { id: 'subscriptions', task: 'List every subscription and cancel one you did not use', why: 'The average household pays for subscriptions it forgot.' },
  { id: 'meals', task: 'Plan next week’s meals from what is already in the cupboard', why: 'Food away from home is $3,933 a year for the average household (BLS 2023).' },
  { id: 'emergency', task: 'Check the emergency fund against its target', why: 'Three months of essentials is the floor; six is the goal.' },
  { id: 'debt', task: 'Check debt balances and the payoff date', why: 'Watching the date move closer is the reward that keeps you going.' },
  { id: 'sinking', task: 'Top up sinking funds: car, home, holidays, gifts', why: 'A "surprise" bill you knew was coming is a planning failure, not bad luck.' },
  { id: 'credit', task: 'Check your credit report (free at annualcreditreport.com)', why: 'Errors on a report cost real money on the next loan.' },
  { id: 'goals', task: 'Set one money goal for next month', why: 'One goal beats a list of twelve.' },
  { id: 'receipts', task: 'File or photograph this month’s big receipts', why: 'Warranties and returns need paper.' },
  { id: 'money-date', task: 'Have a 15-minute money date with your household', why: 'Budgets fail in silence. Talk about the money.' },
];

// Sources, shown in the footer with links. Only URLs verified in the
// research for this build are linked; the rest are named in full.
export const SOURCES = [
  { name: 'U.S. Bureau of Labor Statistics — Consumer Expenditure Survey 2023 (USDL-24-1862)', url: 'https://fraser.stlouisfed.org/files/docs/releases/cesan/cesan_20240925.pdf', note: 'Average household spending: $77,280 a year; housing 32.9%, transport 17.0%, food 12.9%.' },
  { name: 'Wallethacks — average household spending, from the BLS 2023 survey', url: 'https://wallethacks.com/average-household-spending-budget/', note: 'The same BLS figures broken down by share of income.' },
  { name: 'Kiplinger — the 50/30/20 budget rule', url: 'https://www.kiplinger.com/personal-finance/how-to-save-money/50-30-20-budget-rule-save-money', note: 'Warren & Tyagi, All Your Worth (2005); the CFPB uses the same split.' },
  { name: 'Moneywise — does Warren’s 50/30/20 rule hold up in 2026?', url: 'https://moneywise.com/managing-money/budgeting/elizabeth-warren-50-30-20-budget-rule', note: 'The rule today, and why needs pass 50% for many households.' },
  { name: 'Federal Reserve G.19, via Finpresso — average credit-card APR', url: 'https://finpresso.com/blog/credit-card-interest-rate-statistics-2026', note: 'Accounts assessed interest: 22.36% (Q3 2026); all accounts: 21.19%.' },
  { name: 'SuperMoney — debt snowball calculator & the HBR research', url: 'https://home.supermoney.com/debt-snowball-calculator', note: 'Harvard Business Review (2016): ~6,000 accounts; clearing small balances first made people more likely to clear all debt.' },
];
