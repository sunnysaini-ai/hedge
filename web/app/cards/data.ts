// Hedge Cards — starter rewards dataset.
//
// Hand-curated from issuer pages and card reviews, checked Dec 10, 2026.
// Rewards change often: treat this as a best guess and confirm large purchases
// in the issuer's app. Nothing here is financial advice.
//
// Rates are "points/miles/% per $1". Effective return = rate × program value (¢).

export const DATA_CHECKED = "Dec 10, 2026";

export type Category =
  | "dining"
  | "groceries" // US supermarkets (excludes superstores & warehouse clubs at most issuers)
  | "online_groceries"
  | "superstores" // Walmart, Target — usually NOT coded as groceries
  | "wholesale" // Costco, Sam's Club, BJ's
  | "gas"
  | "ev"
  | "flights" // booked directly with the airline
  | "hotels" // booked directly with the hotel
  | "car_rental"
  | "vacation_rentals" // Airbnb, Vrbo
  | "travel_other" // cruises, trains, tolls, parking, travel agencies
  | "transit" // rideshare, subway, bus, commuter rail
  | "streaming"
  | "entertainment" // concerts, movies, sports, theme parks
  | "drugstores"
  | "online_retail"
  | "home_improvement"
  | "department_stores"
  | "utilities"
  | "phone" // wireless/cell phone plans
  | "fitness"
  | "rent"
  | "other";

export const CATEGORY_LABELS: Record<Category, string> = {
  dining: "Dining & delivery",
  groceries: "Groceries (supermarkets)",
  online_groceries: "Online groceries",
  superstores: "Superstores (Walmart, Target)",
  wholesale: "Warehouse clubs",
  gas: "Gas stations",
  ev: "EV charging",
  flights: "Flights (direct)",
  hotels: "Hotels (direct)",
  car_rental: "Car rental",
  vacation_rentals: "Vacation rentals",
  travel_other: "Other travel",
  transit: "Transit & rideshare",
  streaming: "Streaming",
  entertainment: "Entertainment",
  drugstores: "Drugstores",
  online_retail: "Online shopping",
  home_improvement: "Home improvement",
  department_stores: "Department stores",
  utilities: "Utilities",
  phone: "Phone plan",
  fitness: "Gyms & fitness",
  rent: "Rent / mortgage",
  other: "Everything else",
};

// Categories that most issuers lump together as "travel".
export const TRAVEL: Category[] = [
  "flights",
  "hotels",
  "car_rental",
  "vacation_rentals",
  "travel_other",
  "transit",
];

export type ProgramId =
  | "cash"
  | "chase_ur"
  | "amex_mr"
  | "c1_miles"
  | "citi_ty"
  | "bilt"
  | "wf"
  | "hyatt";

export type Program = {
  id: ProgramId;
  name: string;
  defaultCents: number; // what one point is worth by default (editable in Settings)
  // Some programs only transfer to partners if you also hold a premium card.
  // Without one, points fall back to cash value (1¢).
  unlockedBy?: string[];
};

export const PROGRAMS: Record<ProgramId, Program> = {
  cash: { id: "cash", name: "Cash back", defaultCents: 1 },
  chase_ur: {
    id: "chase_ur",
    name: "Chase Ultimate Rewards",
    defaultCents: 1.5,
    unlockedBy: ["csr", "csp"],
  },
  amex_mr: { id: "amex_mr", name: "Amex Membership Rewards", defaultCents: 1.5 },
  c1_miles: { id: "c1_miles", name: "Capital One miles", defaultCents: 1.5 },
  citi_ty: {
    id: "citi_ty",
    name: "Citi ThankYou",
    defaultCents: 1.5,
    unlockedBy: ["citi_elite", "citi_premier"],
  },
  bilt: { id: "bilt", name: "Bilt Points", defaultCents: 1.5 },
  wf: { id: "wf", name: "Wells Fargo Rewards", defaultCents: 1 },
  hyatt: { id: "hyatt", name: "World of Hyatt", defaultCents: 1.7 },
};

export type Rule = {
  rate: number;
  cats?: Category[];
  merchants?: string[]; // merchant ids
  note?: string;
  activation?: boolean; // must be activated (rotating categories)
  from?: string; // ISO date, inclusive
  to?: string; // ISO date, inclusive
};

export type Period = "monthly" | "quarterly" | "semiannual" | "annual" | "every4y" | "perStay";

export type Benefit = {
  id: string;
  name: string;
  amount: number; // dollars per period
  period: Period;
  note?: string;
};

export type Network = "visa" | "mastercard" | "amex" | "discover";

export type Card = {
  id: string;
  name: string;
  short: string;
  issuer: string;
  network: Network;
  fee: number;
  program: ProgramId;
  base: number;
  rules: Rule[];
  benefits?: Benefit[];
  notes?: string[];
  closed?: boolean; // closed to new applicants
  color: string; // swatch for the UI
};

const ALL_TRAVEL = TRAVEL;

export const CARDS: Card[] = [
  // ───────────────────────── Chase ─────────────────────────
  {
    id: "csr",
    name: "Chase Sapphire Reserve",
    short: "Sapphire Reserve",
    issuer: "Chase",
    network: "visa",
    fee: 795,
    program: "chase_ur",
    base: 1,
    color: "#1d2b4f",
    rules: [
      { rate: 8, merchants: ["chase_travel"], note: "Booked through Chase Travel" },
      { rate: 4, cats: ["flights", "hotels"], note: "Booked directly with the airline or hotel" },
      { rate: 3, cats: ["dining"] },
    ],
    benefits: [
      { id: "csr_travel", name: "Travel credit", amount: 300, period: "annual", note: "Resets on your card anniversary" },
      { id: "csr_edit", name: "The Edit hotel credit", amount: 500, period: "annual", note: "Prepaid The Edit stays, 2-night min, max $250 per booking" },
      { id: "csr_dining", name: "Exclusive Tables dining", amount: 150, period: "semiannual" },
      { id: "csr_stubhub", name: "StubHub / viagogo", amount: 150, period: "semiannual", note: "Activation required" },
      { id: "csr_doordash", name: "DoorDash promos", amount: 25, period: "monthly", note: "$5 restaurant + two $10 non-restaurant promos" },
      { id: "csr_lyft", name: "Lyft in-app credit", amount: 10, period: "monthly" },
      { id: "csr_peloton", name: "Peloton membership credit", amount: 10, period: "monthly" },
      { id: "csr_ge", name: "Global Entry / TSA PreCheck", amount: 120, period: "every4y" },
    ],
    notes: ["Apple TV and Apple Music subscriptions included (activate in Chase app)."],
  },
  {
    id: "csp",
    name: "Chase Sapphire Preferred",
    short: "Sapphire Preferred",
    issuer: "Chase",
    network: "visa",
    fee: 95,
    program: "chase_ur",
    base: 1,
    color: "#2a4d8f",
    rules: [
      { rate: 5, merchants: ["chase_travel"], note: "Booked through Chase Travel" },
      { rate: 3, cats: ["dining", "gas", "ev", "vacation_rentals", "streaming", "online_groceries"] },
      { rate: 2, cats: ALL_TRAVEL },
    ],
    benefits: [
      { id: "csp_hotel", name: "Chase Travel hotel credit", amount: 100, period: "annual" },
      { id: "csp_ge", name: "Global Entry / TSA PreCheck", amount: 120, period: "every4y" },
    ],
    notes: ["Online groceries exclude Target, Walmart and warehouse clubs."],
  },
  {
    id: "cfu",
    name: "Chase Freedom Unlimited",
    short: "Freedom Unlimited",
    issuer: "Chase",
    network: "visa",
    fee: 0,
    program: "chase_ur",
    base: 1.5,
    color: "#3b7dd8",
    rules: [
      { rate: 5, merchants: ["chase_travel"] },
      { rate: 3, cats: ["dining", "drugstores"] },
    ],
    notes: ["Points are worth more if you also hold a Sapphire card (combine them)."],
  },
  {
    id: "cff",
    name: "Chase Freedom Flex",
    short: "Freedom Flex",
    issuer: "Chase",
    network: "mastercard",
    fee: 0,
    program: "chase_ur",
    base: 1,
    color: "#4f8fe0",
    rules: [
      { rate: 5, merchants: ["chase_travel"] },
      {
        rate: 5,
        cats: ["groceries", "dining"],
        activation: true,
        from: "2026-10-01",
        to: "2026-12-31",
        note: "Q4 rotating 5% (activate by Dec 14; $1,500 cap).",
      },
      {
        rate: 5,
        cats: ["groceries", "streaming"],
        activation: true,
        from: "2027-01-01",
        to: "2027-03-31",
        note: "Q1 2027 rotating 5% (activate in Chase app; $1,500 cap)",
      },
      { rate: 3, cats: ["dining", "drugstores"] },
    ],
  },
  {
    id: "prime_visa",
    name: "Prime Visa",
    short: "Prime Visa",
    issuer: "Chase",
    network: "visa",
    fee: 0,
    program: "cash",
    base: 1,
    color: "#232f3e",
    rules: [
      { rate: 5, merchants: ["amazon", "whole_foods", "chase_travel"], note: "Requires an active Prime membership (3% without)" },
      { rate: 2, cats: ["dining", "gas", "transit"] },
    ],
  },
  {
    id: "hyatt",
    name: "World of Hyatt Credit Card",
    short: "World of Hyatt",
    issuer: "Chase",
    network: "visa",
    fee: 95,
    program: "hyatt",
    base: 1,
    color: "#5b3a29",
    rules: [
      { rate: 4, merchants: ["hyatt"], note: "Plus 5 base points as a Hyatt member (9 total)" },
      { rate: 2, cats: ["dining", "flights", "transit", "fitness"] },
    ],
    benefits: [{ id: "hyatt_night", name: "Cat 1–4 free night", amount: 0, period: "annual", note: "Anniversary free night certificate" }],
  },

  // ───────────────────────── Amex ─────────────────────────
  {
    id: "amex_plat",
    name: "American Express Platinum",
    short: "Amex Platinum",
    issuer: "American Express",
    network: "amex",
    fee: 895,
    program: "amex_mr",
    base: 1,
    color: "#8a8d91",
    rules: [
      { rate: 5, merchants: ["amex_travel_hotels", "amex_travel_flights"], note: "Prepaid hotels & flights via Amex Travel" },
      { rate: 5, cats: ["flights"], note: "Booked directly with the airline (up to $500k/yr)" },
    ],
    benefits: [
      { id: "plat_hotel", name: "FHR / Hotel Collection credit", amount: 300, period: "semiannual", note: "Prepaid via Amex Travel" },
      { id: "plat_resy", name: "Resy dining", amount: 100, period: "quarterly" },
      { id: "plat_digital", name: "Digital entertainment", amount: 25, period: "monthly" },
      { id: "plat_uber", name: "Uber Cash", amount: 15, period: "monthly", note: "+$20 extra in December" },
      { id: "plat_uberone", name: "Uber One membership", amount: 120, period: "annual" },
      { id: "plat_lulu", name: "lululemon", amount: 75, period: "quarterly" },
      { id: "plat_airline", name: "Airline incidental fees", amount: 200, period: "annual", note: "Pick one airline" },
      { id: "plat_clear", name: "CLEAR+", amount: 219, period: "annual" },
      { id: "plat_walmart", name: "Walmart+", amount: 12.95, period: "monthly" },
      { id: "plat_equinox", name: "Equinox", amount: 300, period: "annual" },
      { id: "plat_oura", name: "Oura Ring", amount: 200, period: "annual" },
      { id: "plat_ge", name: "Global Entry / TSA PreCheck", amount: 120, period: "every4y" },
    ],
    notes: [
      "Enrollment required for most credits.",
      "From Jan 1, 2027, FHR stays need 2+ nights for the hotel credit.",
    ],
  },
  {
    id: "amex_gold",
    name: "American Express Gold",
    short: "Amex Gold",
    issuer: "American Express",
    network: "amex",
    fee: 325,
    program: "amex_mr",
    base: 1,
    color: "#b8913a",
    rules: [
      { rate: 5, merchants: ["amex_travel_hotels"], note: "Prepaid hotels via Amex Travel" },
      { rate: 4, cats: ["dining"], note: "Up to $50k/yr, then 1x" },
      { rate: 4, cats: ["groceries"], note: "US supermarkets, up to $25k/yr, then 1x" },
      { rate: 3, cats: ["flights"], merchants: ["amex_travel_flights"] },
    ],
    benefits: [
      { id: "gold_dining", name: "Dining credit", amount: 10, period: "monthly", note: "Select partners; enroll" },
      { id: "gold_uber", name: "Uber Cash", amount: 10, period: "monthly" },
      { id: "gold_resy", name: "Resy dining", amount: 50, period: "semiannual" },
      { id: "gold_dunkin", name: "Dunkin'", amount: 7, period: "monthly" },
      { id: "gold_thc", name: "Hotel Collection credit", amount: 100, period: "perStay", note: "2+ night stay via Amex Travel" },
    ],
  },
  {
    id: "bcp",
    name: "Amex Blue Cash Preferred",
    short: "Blue Cash Preferred",
    issuer: "American Express",
    network: "amex",
    fee: 95,
    program: "cash",
    base: 1,
    color: "#2b6cb0",
    rules: [
      { rate: 6, cats: ["groceries"], note: "US supermarkets, up to $6k/yr, then 1%" },
      { rate: 6, cats: ["streaming"] },
      { rate: 3, cats: ["transit", "gas"] },
    ],
    benefits: [{ id: "bcp_disney", name: "Disney+/Hulu/ESPN credit", amount: 10, period: "monthly" }],
  },
  {
    id: "bce",
    name: "Amex Blue Cash Everyday",
    short: "Blue Cash Everyday",
    issuer: "American Express",
    network: "amex",
    fee: 0,
    program: "cash",
    base: 1,
    color: "#4a90d9",
    rules: [
      { rate: 3, cats: ["groceries", "online_retail", "gas"], note: "Each up to $6k/yr, then 1%" },
    ],
    benefits: [{ id: "bce_disney", name: "Disney+/Hulu/ESPN credit", amount: 7, period: "monthly" }],
  },

  // ───────────────────────── Capital One ─────────────────────────
  {
    id: "venture_x",
    name: "Capital One Venture X",
    short: "Venture X",
    issuer: "Capital One",
    network: "visa",
    fee: 395,
    program: "c1_miles",
    base: 2,
    color: "#20303f",
    rules: [
      { rate: 10, merchants: ["c1_travel_hotels"], note: "Hotels & rental cars via Capital One Travel" },
      { rate: 5, merchants: ["c1_travel_flights"], note: "Flights & vacation rentals via Capital One Travel" },
    ],
    benefits: [
      { id: "vx_travel", name: "Capital One Travel credit", amount: 300, period: "annual" },
      { id: "vx_ge", name: "Global Entry / TSA PreCheck", amount: 120, period: "every4y" },
    ],
    notes: ["10,000 bonus miles every anniversary."],
  },
  {
    id: "venture",
    name: "Capital One Venture",
    short: "Venture",
    issuer: "Capital One",
    network: "visa",
    fee: 95,
    program: "c1_miles",
    base: 2,
    color: "#34495e",
    rules: [{ rate: 5, merchants: ["c1_travel_hotels"], note: "Hotels, cars & vacation rentals via Capital One Travel" }],
  },
  {
    id: "savor",
    name: "Capital One Savor",
    short: "Savor",
    issuer: "Capital One",
    network: "mastercard",
    fee: 0,
    program: "cash",
    base: 1,
    color: "#c0392b",
    rules: [
      { rate: 8, merchants: ["c1_entertainment"] },
      { rate: 5, merchants: ["c1_travel_hotels"] },
      { rate: 3, cats: ["dining", "entertainment", "groceries", "streaming"], note: "Groceries exclude superstores like Walmart & Target" },
    ],
  },
  {
    id: "quicksilver",
    name: "Capital One Quicksilver",
    short: "Quicksilver",
    issuer: "Capital One",
    network: "mastercard",
    fee: 0,
    program: "cash",
    base: 1.5,
    color: "#7f8c8d",
    rules: [{ rate: 5, merchants: ["c1_travel_hotels"] }],
  },

  // ───────────────────────── Citi ─────────────────────────
  {
    id: "citi_elite",
    name: "Citi Strata Elite",
    short: "Strata Elite",
    issuer: "Citi",
    network: "mastercard",
    fee: 595,
    program: "citi_ty",
    base: 1.5,
    color: "#0b3d63",
    rules: [
      { rate: 12, merchants: ["citi_travel_hotels"], note: "Hotels, cars & attractions via Citi Travel" },
      { rate: 6, merchants: ["citi_travel_flights"], note: "Flights via Citi Travel" },
      { rate: 3, cats: ["dining"], note: "6x Fri & Sat 6pm–6am ET (Citi Nights)" },
    ],
    benefits: [
      { id: "elite_hotel", name: "Citi Travel hotel credit", amount: 300, period: "annual", note: "2+ night stay" },
      { id: "elite_splurge", name: "Splurge credit", amount: 200, period: "annual", note: "Select merchants" },
      { id: "elite_blacklane", name: "Blacklane", amount: 100, period: "semiannual" },
      { id: "elite_ge", name: "Global Entry / TSA PreCheck", amount: 120, period: "every4y" },
    ],
  },
  {
    id: "citi_premier",
    name: "Citi Strata Premier",
    short: "Strata Premier",
    issuer: "Citi",
    network: "mastercard",
    fee: 95,
    program: "citi_ty",
    base: 1,
    color: "#155e8e",
    rules: [
      { rate: 10, merchants: ["citi_travel_hotels"], note: "Hotels, cars & attractions via Citi Travel" },
      { rate: 3, cats: ["dining", "groceries", "gas", "ev", "flights", "hotels"] },
    ],
    benefits: [{ id: "premier_hotel", name: "$100 off a $500+ hotel", amount: 100, period: "annual", note: "Via Citi Travel" }],
  },
  {
    id: "citi_double",
    name: "Citi Double Cash",
    short: "Double Cash",
    issuer: "Citi",
    network: "mastercard",
    fee: 0,
    program: "citi_ty",
    base: 2,
    color: "#2c7fb8",
    rules: [],
    notes: ["2% = 1% when you buy + 1% when you pay."],
  },
  {
    id: "costco_visa",
    name: "Costco Anywhere Visa",
    short: "Costco Visa",
    issuer: "Citi",
    network: "visa",
    fee: 0,
    program: "cash",
    base: 1,
    color: "#e31837",
    rules: [
      { rate: 5, merchants: ["costco_gas"], note: "Costco gas" },
      { rate: 4, cats: ["gas", "ev"], note: "Up to $7k/yr combined gas, then 1%" },
      { rate: 3, cats: ["dining", ...ALL_TRAVEL] },
      { rate: 2, merchants: ["costco"] },
    ],
    notes: ["Requires a Costco membership. Rewards paid once a year."],
  },

  // ───────────────────────── Bilt ─────────────────────────
  {
    id: "bilt_blue",
    name: "Bilt Blue",
    short: "Bilt Blue",
    issuer: "Bilt",
    network: "mastercard",
    fee: 0,
    program: "bilt",
    base: 1,
    color: "#3a6ea5",
    rules: [
      { rate: 3, merchants: ["bilt_travel"], note: "Hotels via Bilt Travel" },
      { rate: 1, cats: ["rent"], note: "Rent/mortgage points depend on your Bilt Cash option — see Bilt app" },
    ],
  },
  {
    id: "bilt_obsidian_dining",
    name: "Bilt Obsidian (dining pick)",
    short: "Obsidian · Dining",
    issuer: "Bilt",
    network: "mastercard",
    fee: 95,
    program: "bilt",
    base: 1,
    color: "#1c1c1c",
    rules: [
      { rate: 4, merchants: ["bilt_travel"], note: "Hotels via Bilt Travel" },
      { rate: 3, cats: ["dining"], note: "Up to 6x at Bilt partner restaurants" },
      { rate: 2, cats: ALL_TRAVEL },
      { rate: 1, cats: ["rent"], note: "Rent/mortgage points depend on your Bilt Cash option — see Bilt app" },
    ],
    benefits: [{ id: "obs_d_hotel", name: "Bilt Travel hotel credit", amount: 50, period: "semiannual" }],
  },
  {
    id: "bilt_obsidian_grocery",
    name: "Bilt Obsidian (grocery pick)",
    short: "Obsidian · Grocery",
    issuer: "Bilt",
    network: "mastercard",
    fee: 95,
    program: "bilt",
    base: 1,
    color: "#2b2b2b",
    rules: [
      { rate: 4, merchants: ["bilt_travel"], note: "Hotels via Bilt Travel" },
      { rate: 3, cats: ["groceries"], note: "Up to $25k/yr, then 1x" },
      { rate: 2, cats: ALL_TRAVEL },
      { rate: 1, cats: ["rent"], note: "Rent/mortgage points depend on your Bilt Cash option — see Bilt app" },
    ],
    benefits: [{ id: "obs_g_hotel", name: "Bilt Travel hotel credit", amount: 50, period: "semiannual" }],
  },
  {
    id: "bilt_palladium",
    name: "Bilt Palladium",
    short: "Bilt Palladium",
    issuer: "Bilt",
    network: "mastercard",
    fee: 495,
    program: "bilt",
    base: 2,
    color: "#9aa3ad",
    rules: [
      { rate: 4, merchants: ["bilt_travel"], note: "Hotels via Bilt Travel" },
      { rate: 1, cats: ["rent"], note: "Rent/mortgage points depend on your Bilt Cash option — see Bilt app" },
    ],
  },

  // ───────────────────────── Others ─────────────────────────
  {
    id: "wf_autograph",
    name: "Wells Fargo Autograph",
    short: "Autograph",
    issuer: "Wells Fargo",
    network: "visa",
    fee: 0,
    program: "wf",
    base: 1,
    color: "#b31b1b",
    rules: [{ rate: 3, cats: ["dining", "gas", "ev", "streaming", "phone", ...ALL_TRAVEL] }],
  },
  {
    id: "wf_active_cash",
    name: "Wells Fargo Active Cash",
    short: "Active Cash",
    issuer: "Wells Fargo",
    network: "visa",
    fee: 0,
    program: "cash",
    base: 2,
    color: "#d4a017",
    rules: [],
  },
  {
    id: "discover_it",
    name: "Discover it Cash Back",
    short: "Discover it",
    issuer: "Discover",
    network: "discover",
    fee: 0,
    program: "cash",
    base: 1,
    color: "#f47216",
    rules: [
      {
        rate: 5,
        cats: ["entertainment", "dining", "utilities"],
        activation: true,
        from: "2026-10-01",
        to: "2026-12-31",
        note: "Q4 rotating 5% ($1,500 cap). Activation is NOT retroactive.",
      },
      {
        rate: 5,
        cats: ["groceries", "home_improvement", "department_stores"],
        activation: true,
        from: "2027-01-01",
        to: "2027-03-31",
        note: "Q1 2027 rotating 5% ($1,500 cap). Activate before you spend.",
      },
    ],
  },
  {
    id: "apple_card",
    name: "Apple Card",
    short: "Apple Card",
    issuer: "Goldman Sachs → Chase",
    network: "mastercard",
    fee: 0,
    program: "cash",
    base: 2,
    color: "#d9d9d9",
    rules: [
      {
        rate: 3,
        merchants: ["apple", "uber", "uber_eats", "nike", "walgreens", "exxon", "hertz", "booking", "chargepoint", "ace"],
        note: "With Apple Pay",
      },
    ],
    notes: ["2% only with Apple Pay; the physical card earns 1%."],
  },
  {
    id: "robinhood_gold",
    name: "Robinhood Gold Card",
    short: "Robinhood Gold",
    issuer: "Robinhood",
    network: "visa",
    fee: 0,
    program: "cash",
    base: 3,
    color: "#c9a227",
    rules: [],
    notes: [
      "Requires Robinhood Gold ($50/yr).",
      "Cards opened on/after Jul 1, 2026 charge a 3% foreign transaction fee — don't use abroad.",
    ],
  },
  {
    id: "target_circle",
    name: "Target Circle Card",
    short: "Target Circle",
    issuer: "Target",
    network: "mastercard",
    fee: 0,
    program: "cash",
    base: 0,
    color: "#cc0000",
    rules: [{ rate: 5, merchants: ["target"], note: "5% off at checkout" }],
    notes: ["Only works at Target and target.com."],
  },
];

// ───────────────────────── Merchants ─────────────────────────

export type Merchant = {
  id: string;
  name: string;
  cat: Category;
  aliases?: string[];
  online?: boolean; // good candidate to stack with a cashback portal like Rakuten
  networks?: Network[]; // only these networks accepted (e.g. Costco warehouses)
  note?: string;
};

export const MERCHANTS: Merchant[] = [
  // Travel portals
  { id: "chase_travel", name: "Chase Travel", cat: "travel_other", aliases: ["chase portal", "the edit"] },
  { id: "amex_travel_hotels", name: "Amex Travel — hotels", cat: "hotels", aliases: ["amex travel", "fhr", "fine hotels"] },
  { id: "amex_travel_flights", name: "Amex Travel — flights", cat: "flights", aliases: ["amex travel"] },
  { id: "c1_travel_hotels", name: "Capital One Travel — hotels & cars", cat: "hotels", aliases: ["capital one travel", "c1 travel"] },
  { id: "c1_travel_flights", name: "Capital One Travel — flights", cat: "flights", aliases: ["capital one travel", "c1 travel"] },
  { id: "c1_entertainment", name: "Capital One Entertainment", cat: "entertainment", aliases: ["c1 entertainment", "tickets"] },
  { id: "citi_travel_hotels", name: "Citi Travel — hotels & cars", cat: "hotels", aliases: ["citi travel", "cititravel"] },
  { id: "citi_travel_flights", name: "Citi Travel — flights", cat: "flights", aliases: ["citi travel", "cititravel"] },
  { id: "bilt_travel", name: "Bilt Travel — hotels", cat: "hotels", aliases: ["bilt portal"] },

  // Airlines & hotels
  { id: "united", name: "United Airlines", cat: "flights", online: true },
  { id: "delta", name: "Delta Air Lines", cat: "flights", online: true },
  { id: "american", name: "American Airlines", cat: "flights", aliases: ["aa"], online: true },
  { id: "southwest", name: "Southwest Airlines", cat: "flights", online: true },
  { id: "alaska", name: "Alaska Airlines", cat: "flights", aliases: ["atmos", "hawaiian"], online: true },
  { id: "jetblue", name: "JetBlue", cat: "flights", online: true },
  { id: "hyatt", name: "Hyatt", cat: "hotels", aliases: ["world of hyatt", "park hyatt", "andaz"], online: true },
  { id: "marriott", name: "Marriott", cat: "hotels", aliases: ["bonvoy", "w hotels", "westin"], online: true },
  { id: "hilton", name: "Hilton", cat: "hotels", online: true },
  { id: "ihg", name: "IHG", cat: "hotels", aliases: ["holiday inn", "kimpton"], online: true },
  { id: "booking", name: "Booking.com", cat: "travel_other", aliases: ["booking"], online: true, note: "OTAs often code as travel, not hotels" },
  { id: "expedia", name: "Expedia", cat: "travel_other", aliases: ["hotels.com"], online: true, note: "OTAs often code as travel, not hotels" },
  { id: "airbnb", name: "Airbnb", cat: "vacation_rentals", online: true },
  { id: "vrbo", name: "Vrbo", cat: "vacation_rentals", online: true },
  { id: "hertz", name: "Hertz", cat: "car_rental", online: true },
  { id: "enterprise", name: "Enterprise", cat: "car_rental", aliases: ["national"], online: true },
  { id: "amtrak", name: "Amtrak", cat: "travel_other", online: true },
  { id: "uber", name: "Uber", cat: "transit", aliases: ["uber rides"] },
  { id: "lyft", name: "Lyft", cat: "transit" },
  { id: "bart", name: "BART / Clipper", cat: "transit", aliases: ["muni", "caltrain", "clipper"] },
  { id: "parking", name: "Parking & tolls", cat: "travel_other", aliases: ["fastrak", "spothero", "toll"] },

  // Dining
  { id: "uber_eats", name: "Uber Eats", cat: "dining", aliases: ["ubereats"], note: "Delivery usually codes as dining" },
  { id: "doordash", name: "DoorDash", cat: "dining", note: "Delivery usually codes as dining" },
  { id: "grubhub", name: "Grubhub", cat: "dining" },
  { id: "starbucks", name: "Starbucks", cat: "dining", note: "Reloading the Starbucks app may not code as dining" },
  { id: "chipotle", name: "Chipotle", cat: "dining" },
  { id: "sweetgreen", name: "Sweetgreen", cat: "dining" },
  { id: "dunkin", name: "Dunkin'", cat: "dining" },
  { id: "mcdonalds", name: "McDonald's", cat: "dining" },
  { id: "restaurant", name: "Any restaurant / bar", cat: "dining", aliases: ["bar", "cafe", "coffee"] },

  // Groceries & big box
  { id: "whole_foods", name: "Whole Foods", cat: "groceries" },
  { id: "trader_joes", name: "Trader Joe's", cat: "groceries" },
  { id: "safeway", name: "Safeway", cat: "groceries" },
  { id: "kroger", name: "Kroger", cat: "groceries", aliases: ["ralphs", "fred meyer"] },
  { id: "sprouts", name: "Sprouts", cat: "groceries" },
  { id: "publix", name: "Publix", cat: "groceries" },
  { id: "heb", name: "H-E-B", cat: "groceries", aliases: ["heb"] },
  { id: "instacart", name: "Instacart", cat: "online_groceries", online: true, note: "Coding varies — sometimes groceries, sometimes online" },
  { id: "amazon_fresh", name: "Amazon Fresh", cat: "online_groceries", online: true },
  { id: "costco", name: "Costco", cat: "wholesale", networks: ["visa"], note: "Warehouses take Visa only (plus debit)" },
  { id: "costco_gas", name: "Costco Gas", cat: "gas", networks: ["visa"] },
  { id: "sams_club", name: "Sam's Club", cat: "wholesale" },
  { id: "walmart", name: "Walmart", cat: "superstores", aliases: ["walmart.com"], online: true, note: "Not coded as groceries at most issuers" },
  { id: "target", name: "Target", cat: "superstores", aliases: ["target.com"], online: true, note: "Not coded as groceries at most issuers" },

  // Gas & EV
  { id: "chevron", name: "Chevron", cat: "gas" },
  { id: "shell", name: "Shell", cat: "gas" },
  { id: "exxon", name: "Exxon / Mobil", cat: "gas", aliases: ["mobil"] },
  { id: "arco", name: "ARCO", cat: "gas" },
  { id: "tesla_supercharger", name: "Tesla Supercharger", cat: "ev", aliases: ["supercharger", "tesla charging"] },
  { id: "chargepoint", name: "ChargePoint", cat: "ev" },

  // Online & retail
  { id: "amazon", name: "Amazon", cat: "online_retail", aliases: ["amazon.com"], online: true },
  { id: "apple", name: "Apple", cat: "online_retail", aliases: ["apple store", "app store", "icloud"], online: true },
  { id: "best_buy", name: "Best Buy", cat: "online_retail", online: true, note: "In-store codes as electronics/other" },
  { id: "nike", name: "Nike", cat: "online_retail", online: true },
  { id: "lululemon", name: "lululemon", cat: "other", online: true },
  { id: "sephora", name: "Sephora", cat: "department_stores", online: true },
  { id: "nordstrom", name: "Nordstrom", cat: "department_stores", online: true },
  { id: "macys", name: "Macy's", cat: "department_stores", online: true },
  { id: "home_depot", name: "Home Depot", cat: "home_improvement", online: true },
  { id: "lowes", name: "Lowe's", cat: "home_improvement", online: true },
  { id: "ace", name: "Ace Hardware", cat: "home_improvement" },
  { id: "ikea", name: "IKEA", cat: "other", online: true },
  { id: "etsy", name: "Etsy", cat: "online_retail", online: true },
  { id: "ebay", name: "eBay", cat: "online_retail", online: true },

  // Drugstores
  { id: "walgreens", name: "Walgreens", cat: "drugstores" },
  { id: "cvs", name: "CVS", cat: "drugstores" },

  // Streaming & entertainment
  { id: "netflix", name: "Netflix", cat: "streaming" },
  { id: "spotify", name: "Spotify", cat: "streaming" },
  { id: "disney", name: "Disney+ / Hulu / ESPN", cat: "streaming", aliases: ["hulu", "espn"] },
  { id: "youtube_tv", name: "YouTube Premium / TV", cat: "streaming" },
  { id: "hbo", name: "HBO Max", cat: "streaming", aliases: ["max"] },
  { id: "ticketmaster", name: "Ticketmaster", cat: "entertainment", online: true },
  { id: "stubhub", name: "StubHub", cat: "entertainment", online: true },
  { id: "amc", name: "AMC / movie theaters", cat: "entertainment", aliases: ["movies", "cinema"] },

  // Bills
  { id: "pge", name: "PG&E / electric", cat: "utilities", aliases: ["electric", "water", "utility"] },
  { id: "comcast", name: "Comcast / internet", cat: "utilities", aliases: ["xfinity", "internet"] },
  { id: "tmobile", name: "T-Mobile", cat: "phone" },
  { id: "verizon", name: "Verizon", cat: "phone" },
  { id: "att", name: "AT&T", cat: "phone" },
  { id: "equinox", name: "Equinox", cat: "fitness" },
  { id: "rent", name: "Rent / mortgage", cat: "rent", note: "Most cards charge a ~3% fee for rent; Bilt doesn't" },
];
