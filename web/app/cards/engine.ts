import {
  CARDS,
  PROGRAMS,
  type Card,
  type Category,
  type Merchant,
  type Period,
  type ProgramId,
  type Rule,
} from "./data";

export type Settings = {
  cents: Partial<Record<ProgramId, number>>;
  activated?: Record<string, boolean>; // `${cardId}@${rule.from}` for rotating categories
};

export function activationKey(cardId: string, rule: Rule): string {
  return `${cardId}@${rule.from ?? ""}`;
}

export type Pick = {
  card: Card;
  rate: number; // points / % per $1
  cents: number; // value of one point in cents
  value: number; // effective return, % of spend
  rule?: Rule; // the rule that produced the rate (undefined = base rate)
  blocked?: string; // reason the card can't be used here
  unlockedFallback?: boolean; // points valued at cash because no premium card unlocks transfers
  // A rotating-category rate the user could get by activating it (not counted in `value`).
  potential?: { rate: number; value: number; rule: Rule };
};

export function isoToday(d = new Date()): string {
  // Local date, not UTC, so the quarter flips at the user's midnight.
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function ruleActive(rule: Rule, today: string): boolean {
  if (rule.from && today < rule.from) return false;
  if (rule.to && today > rule.to) return false;
  return true;
}

export function pointCents(program: ProgramId, wallet: string[], settings: Settings): {
  cents: number;
  fallback: boolean;
} {
  const p = PROGRAMS[program];
  const chosen = settings.cents[program] ?? p.defaultCents;
  if (p.unlockedBy && !p.unlockedBy.some((id) => wallet.includes(id))) {
    // Without a premium card these points can only be cashed out.
    return { cents: Math.min(chosen, 1), fallback: chosen > 1 };
  }
  return { cents: chosen, fallback: false };
}

export function rateFor(
  card: Card,
  target: { merchant?: Merchant; cat: Category },
  today: string,
  activated: Record<string, boolean> = {},
): { rate: number; rule?: Rule; potential?: Rule } {
  let best: { rate: number; rule?: Rule } = { rate: card.base };
  let potential: Rule | undefined;
  // Rent is special: without a dedicated rule, cards usually charge a fee and earn base at best.
  if (target.cat === "rent") best = { rate: 0 };
  for (const rule of card.rules) {
    if (!ruleActive(rule, today)) continue;
    const merchantHit = target.merchant && rule.merchants?.includes(target.merchant.id);
    const catHit = rule.cats?.includes(target.cat);
    if (!(merchantHit || catHit)) continue;
    if (rule.activation && !activated[activationKey(card.id, rule)]) {
      // Not activated yet: don't count it, but remember it as an upside.
      if (!potential || rule.rate > potential.rate) potential = rule;
      continue;
    }
    if (rule.rate > best.rate) best = { rate: rule.rate, rule };
  }
  if (potential && potential.rate <= best.rate) potential = undefined;
  return { ...best, potential };
}

export function rank(
  walletIds: string[],
  target: { merchant?: Merchant; cat: Category },
  settings: Settings,
  today = isoToday(),
): Pick[] {
  const cards = CARDS.filter((c) => walletIds.includes(c.id));
  const picks: Pick[] = cards.map((card) => {
    const { rate, rule, potential } = rateFor(card, target, today, settings.activated);
    const { cents, fallback } = pointCents(card.program, walletIds, settings);
    const pick: Pick = {
      card,
      rate,
      cents,
      value: rate * cents, // rate × ¢/pt = % back
      rule,
      unlockedFallback: fallback,
      potential: potential ? { rate: potential.rate, value: potential.rate * cents, rule: potential } : undefined,
    };
    const nets = target.merchant?.networks;
    if (nets && !nets.includes(card.network)) {
      pick.blocked = `${target.merchant!.name} doesn't take ${networkName(card.network)}`;
    }
    if (target.merchant && card.id === "target_circle" && target.merchant.id !== "target") {
      pick.blocked = "Only works at Target";
    }
    if (target.cat === "rent" && !rule) {
      pick.blocked = "Landlords usually charge ~3% for cards";
    }
    return pick;
  });
  return picks.sort((a, b) => {
    if (!!a.blocked !== !!b.blocked) return a.blocked ? 1 : -1;
    if (b.value !== a.value) return b.value - a.value;
    // Tie-break: lower annual fee first.
    return a.card.fee - b.card.fee;
  });
}

export function networkName(n: Card["network"]): string {
  return { visa: "Visa", mastercard: "Mastercard", amex: "Amex", discover: "Discover" }[n];
}

export function formatRate(card: Card, rate: number): string {
  const r = Number.isInteger(rate) ? String(rate) : rate.toFixed(1);
  return card.program === "cash" ? `${r}%` : `${r}x`;
}

export function formatPct(v: number): string {
  return `${v.toFixed(v >= 10 ? 0 : 1).replace(/\.0$/, "")}%`;
}

// ───────────── Benefit periods ─────────────

export function periodKey(period: Period, d = new Date()): string {
  const y = d.getFullYear();
  const m = d.getMonth(); // 0-11
  switch (period) {
    case "monthly":
      return `${y}-${String(m + 1).padStart(2, "0")}`;
    case "quarterly":
      return `${y}-Q${Math.floor(m / 3) + 1}`;
    case "semiannual":
      return `${y}-H${m < 6 ? 1 : 2}`;
    case "annual":
      return `${y}`;
    case "every4y":
      return `${y - (y % 4)}-4y`;
    case "perStay":
      return `${y}`;
  }
}

export function periodEnd(period: Period, d = new Date()): Date | null {
  const y = d.getFullYear();
  const m = d.getMonth();
  switch (period) {
    case "monthly":
      return new Date(y, m + 1, 0);
    case "quarterly":
      return new Date(y, Math.floor(m / 3) * 3 + 3, 0);
    case "semiannual":
      return new Date(y, m < 6 ? 6 : 12, 0);
    case "annual":
      return new Date(y, 12, 0);
    default:
      return null;
  }
}

export function daysLeft(end: Date, now = new Date()): number {
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((end.getTime() - a.getTime()) / 86_400_000);
}

export const PERIOD_LABEL: Record<Period, string> = {
  monthly: "per month",
  quarterly: "per quarter",
  semiannual: "per half-year",
  annual: "per year",
  every4y: "every 4 years",
  perStay: "per stay",
};

export function annualized(amount: number, period: Period): number {
  return amount * ({ monthly: 12, quarterly: 4, semiannual: 2, annual: 1, every4y: 0.25, perStay: 1 }[period]);
}
