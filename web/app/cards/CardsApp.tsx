"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CARDS,
  CATEGORY_LABELS,
  DATA_CHECKED,
  MERCHANTS,
  PROGRAMS,
  type Card,
  type Category,
  type Merchant,
  type ProgramId,
} from "./data";
import {
  PERIOD_LABEL,
  activationKey,
  annualized,
  daysLeft,
  formatPct,
  formatRate,
  isoToday,
  periodEnd,
  periodKey,
  rank,
  type Settings,
} from "./engine";

type Tab = "pay" | "wallet" | "perks" | "settings";

type Store = {
  wallet: string[];
  cents: Partial<Record<ProgramId, number>>;
  used: Record<string, boolean>; // `${benefitId}@${periodKey}`
  activated: Record<string, boolean>; // `${cardId}@${from}`
};

const KEY = "hedgecards:v1";
const EMPTY: Store = { wallet: [], cents: {}, used: {}, activated: {} };

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    return { ...EMPTY, ...parsed, wallet: (parsed.wallet ?? []).filter((id: string) => CARDS.some((c) => c.id === id)) };
  } catch {
    return EMPTY;
  }
}

function save(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode or storage full — app still works for this visit */
  }
}

const QUICK_CATS: Category[] = [
  "dining",
  "groceries",
  "gas",
  "flights",
  "hotels",
  "transit",
  "online_retail",
  "streaming",
  "drugstores",
  "entertainment",
  "superstores",
  "other",
];

function norm(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export default function CardsApp() {
  const [store, setStore] = useState<Store>(EMPTY);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("pay");
  const [importIds, setImportIds] = useState<string[] | null>(null);

  useEffect(() => {
    const s = load();
    setStore(s);
    setReady(true);
    // Wallet share link: /cards?w=csr,amex_gold
    try {
      const w = new URLSearchParams(window.location.search).get("w");
      if (w) {
        const ids = w.split(",").filter((id) => CARDS.some((c) => c.id === id));
        if (ids.length) {
          if (s.wallet.length === 0) {
            const next = { ...s, wallet: ids };
            setStore(next);
            save(next);
          } else {
            setImportIds(ids);
          }
        }
        window.history.replaceState(null, "", window.location.pathname);
      }
    } catch {
      /* ignore */
    }
    if (s.wallet.length === 0) setTab("wallet");
  }, []);

  const update = (fn: (s: Store) => Store) =>
    setStore((prev) => {
      const next = fn(prev);
      save(next);
      return next;
    });

  const settings: Settings = { cents: store.cents, activated: store.activated };

  return (
    <div className="hc">
      <header className="hc-top">
        <div className="hc-top-inner">
          <a href="/" className="hc-home" aria-label="Hedge home">
            Hedge
          </a>
          <span className="hc-title">Cards</span>
        </div>
        <nav className="hc-tabs" role="tablist">
          {(
            [
              ["pay", "Pay"],
              ["wallet", `Wallet${store.wallet.length ? ` · ${store.wallet.length}` : ""}`],
              ["perks", "Perks"],
              ["settings", "Settings"],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? "on" : ""}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {importIds && (
        <div className="hc-banner">
          <span>
            Add {importIds.length} card{importIds.length === 1 ? "" : "s"} from a shared link to your wallet?
          </span>
          <span className="hc-banner-actions">
            <button
              className="hc-btn"
              onClick={() => {
                update((s) => ({ ...s, wallet: Array.from(new Set([...s.wallet, ...importIds])) }));
                setImportIds(null);
              }}
            >
              Add
            </button>
            <button className="hc-btn ghost" onClick={() => setImportIds(null)}>
              No thanks
            </button>
          </span>
        </div>
      )}

      <main className="hc-main">
        {!ready ? null : tab === "pay" ? (
          <PayTab
            wallet={store.wallet}
            settings={settings}
            goWallet={() => setTab("wallet")}
            goPerks={() => setTab("perks")}
          />
        ) : tab === "wallet" ? (
          <WalletTab
            wallet={store.wallet}
            toggle={(id) =>
              update((s) => ({
                ...s,
                wallet: s.wallet.includes(id) ? s.wallet.filter((x) => x !== id) : [...s.wallet, id],
              }))
            }
            done={() => setTab("pay")}
          />
        ) : tab === "perks" ? (
          <PerksTab
            store={store}
            toggleUsed={(k) => update((s) => ({ ...s, used: { ...s.used, [k]: !s.used[k] } }))}
            toggleActivated={(k) => update((s) => ({ ...s, activated: { ...s.activated, [k]: !s.activated[k] } }))}
          />
        ) : (
          <SettingsTab
            store={store}
            setCents={(p, v) =>
              update((s) => {
                const cents = { ...s.cents };
                if (v === null) delete cents[p];
                else cents[p] = v;
                return { ...s, cents };
              })
            }
            reset={() => update(() => EMPTY)}
          />
        )}
      </main>

      <footer className="hc-foot">
        Rewards data checked {DATA_CHECKED}. Card terms change often — confirm big purchases in your issuer&apos;s app.
        Your wallet stays on this device; no card numbers, ever. Not financial advice.
      </footer>

      <style>{CSS}</style>
    </div>
  );
}

// ───────────────────────────── Pay ─────────────────────────────

function PayTab({
  wallet,
  settings,
  goWallet,
  goPerks,
}: {
  wallet: string[];
  settings: Settings;
  goWallet: () => void;
  goPerks: () => void;
}) {
  const [q, setQ] = useState("");
  const [target, setTarget] = useState<{ merchant?: Merchant; cat: Category } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const n = norm(q);
    if (!n) return [];
    const scored = MERCHANTS.map((m) => {
      const names = [m.name, ...(m.aliases ?? [])].map(norm);
      const score = names.some((x) => x.startsWith(n)) ? 2 : names.some((x) => x.includes(n)) ? 1 : 0;
      return { m, score };
    })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.m.name.localeCompare(b.m.name))
      .slice(0, 7)
      .map((x) => x.m);
    return scored;
  }, [q]);

  const catMatches = useMemo(() => {
    const n = norm(q);
    if (!n) return [];
    return (Object.keys(CATEGORY_LABELS) as Category[])
      .filter((c) => norm(CATEGORY_LABELS[c]).includes(n))
      .slice(0, 3);
  }, [q]);

  const picks = useMemo(() => (target ? rank(wallet, target, settings) : []), [target, wallet, settings]);

  if (wallet.length === 0) {
    return (
      <div className="hc-empty">
        <h2>Add your cards first</h2>
        <p>Pick the cards you carry — just the names, never the numbers. Then search any store to see which card wins.</p>
        <button className="hc-btn" onClick={goWallet}>
          Choose my cards
        </button>
      </div>
    );
  }

  const choose = (t: { merchant?: Merchant; cat: Category }) => {
    setTarget(t);
    setQ("");
    inputRef.current?.blur();
  };

  const best = picks.find((p) => !p.blocked);
  const rest = picks.filter((p) => p !== best);

  return (
    <div>
      <label className="hc-search">
        <span className="sr">Where are you paying?</span>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Where are you paying? e.g. Whole Foods"
          autoComplete="off"
          inputMode="search"
        />
      </label>

      {q && (
        <ul className="hc-suggest">
          {matches.map((m) => (
            <li key={m.id}>
              <button onClick={() => choose({ merchant: m, cat: m.cat })}>
                <span>{m.name}</span>
                <span className="muted">{CATEGORY_LABELS[m.cat]}</span>
              </button>
            </li>
          ))}
          {catMatches.map((c) => (
            <li key={c}>
              <button onClick={() => choose({ cat: c })}>
                <span>{CATEGORY_LABELS[c]}</span>
                <span className="muted">Category</span>
              </button>
            </li>
          ))}
          {matches.length === 0 && catMatches.length === 0 && (
            <li className="hc-nomatch">
              Not in the list yet — pick the closest category below.
            </li>
          )}
        </ul>
      )}

      {!q && (
        <div className="hc-chips">
          {QUICK_CATS.map((c) => (
            <button
              key={c}
              className={target && !target.merchant && target.cat === c ? "on" : ""}
              onClick={() => choose({ cat: c })}
            >
              {CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      )}

      {target && !q && (
        <section className="hc-result" aria-live="polite">
          <div className="hc-result-head">
            <h2>{target.merchant ? target.merchant.name : CATEGORY_LABELS[target.cat]}</h2>
            {target.merchant && <span className="muted">codes as {CATEGORY_LABELS[target.cat].toLowerCase()}</span>}
          </div>
          {target.merchant?.note && <p className="hc-note">{target.merchant.note}</p>}

          {best ? (
            <div className="hc-best">
              <div className="hc-best-label">Use this</div>
              <div className="hc-best-row">
                <Swatch card={best.card} />
                <div className="hc-best-name">{best.card.name}</div>
              </div>
              <div className="hc-best-nums">
                <span className="big">≈{formatPct(best.value)}</span>
                <span className="muted">
                  {best.card.program === "cash"
                    ? "cash back"
                    : `back · ${formatRate(best.card, best.rate)} at ${best.cents}¢/pt`}
                </span>
              </div>
              {best.rule?.note && <p className="hc-rule">{best.rule.note}</p>}
              {best.unlockedFallback && (
                <p className="hc-rule">Valued at 1¢ — these points only transfer if you also hold a premium card.</p>
              )}
            </div>
          ) : (
            <div className="hc-best none">None of your cards work here.</div>
          )}

          {(() => {
            const up = picks
              .filter((p) => !p.blocked && p.potential && p.potential.value > (best?.value ?? 0))
              .sort((a, b) => b.potential!.value - a.potential!.value)[0];
            if (!up) return null;
            return (
              <button className="hc-upside" onClick={goPerks}>
                <b>
                  Activate {up.card.short}&apos;s rotating 5% and it earns ≈{formatPct(up.potential!.value)} here.
                </b>{" "}
                {up.potential!.rule.note} Already did it? Tick it off in Perks →
              </button>
            );
          })()}

          {target.merchant?.online && (
            <p className="hc-tip">
              Shopping online? Open <a href="https://www.rakuten.com" target="_blank" rel="noreferrer">Rakuten</a> first —
              its cashback stacks on top of your card&apos;s rewards.
            </p>
          )}

          {rest.length > 0 && (
            <ul className="hc-rest">
              {rest.map((p) => (
                <li key={p.card.id} className={p.blocked ? "blocked" : ""}>
                  <Swatch card={p.card} small />
                  <span className="name">{p.card.short}</span>
                  <span className="val">
                    {p.blocked ? <span className="muted">{p.blocked}</span> : <>≈{formatPct(p.value)}</>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function Swatch({ card, small }: { card: Card; small?: boolean }) {
  return <span className={`hc-swatch${small ? " sm" : ""}`} style={{ background: card.color }} aria-hidden />;
}

// ───────────────────────────── Wallet ─────────────────────────────

function WalletTab({ wallet, toggle, done }: { wallet: string[]; toggle: (id: string) => void; done: () => void }) {
  const [filter, setFilter] = useState("");
  const [copied, setCopied] = useState(false);
  const issuers = Array.from(new Set(CARDS.map((c) => c.issuer)));
  const n = norm(filter);
  const shown = CARDS.filter((c) => !n || norm(`${c.name} ${c.issuer}`).includes(n));

  const shareLink = () => {
    const url = `${window.location.origin}/cards?w=${wallet.join(",")}`;
    try {
      navigator.clipboard.writeText(url).then(
        () => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        },
        () => window.prompt("Copy this link:", url),
      );
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <div>
      <p className="hc-intro">
        Tap the cards you carry. Hedge Cards only needs the card names — it never asks for numbers.
      </p>
      <input
        className="hc-filter"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter cards"
        autoComplete="off"
      />
      {issuers.map((iss) => {
        const list = shown.filter((c) => c.issuer === iss);
        if (!list.length) return null;
        return (
          <section key={iss} className="hc-issuer">
            <h3>{iss}</h3>
            <ul>
              {list.map((c) => {
                const on = wallet.includes(c.id);
                return (
                  <li key={c.id}>
                    <button className={`hc-cardrow${on ? " on" : ""}`} onClick={() => toggle(c.id)} aria-pressed={on}>
                      <Swatch card={c} />
                      <span className="hc-cardrow-text">
                        <span className="name">{c.name}</span>
                        <span className="muted">
                          {c.fee ? `$${c.fee}/yr` : "No annual fee"} · {PROGRAMS[c.program].name}
                          {c.closed ? " · closed to new apps" : ""}
                        </span>
                      </span>
                      <span className="hc-check">{on ? "✓" : "+"}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <p className="muted small">Card not listed? Ask whoever shared Hedge Cards with you to add it.</p>
      {wallet.length > 0 && (
        <div className="hc-wallet-actions">
          <button className="hc-btn" onClick={done}>
            Done — find my best card
          </button>
          <button className="hc-btn ghost" onClick={shareLink}>
            {copied ? "Link copied" : "Copy link to open on another device"}
          </button>
        </div>
      )}
    </div>
  );
}

// ───────────────────────────── Perks ─────────────────────────────

function PerksTab({
  store,
  toggleUsed,
  toggleActivated,
}: {
  store: Store;
  toggleUsed: (k: string) => void;
  toggleActivated: (k: string) => void;
}) {
  const now = new Date();
  const today = isoToday(now);
  const cards = CARDS.filter((c) => store.wallet.includes(c.id));

  const activations = cards.flatMap((c) =>
    c.rules
      .filter((r) => r.activation && r.from && r.to && today <= r.to)
      .map((r) => ({ card: c, rule: r, key: activationKey(c.id, r) })),
  );

  const items = cards.flatMap((c) =>
    (c.benefits ?? []).map((b) => {
      const key = `${b.id}@${periodKey(b.period, now)}`;
      const end = periodEnd(b.period, now);
      return { card: c, b, key, used: !!store.used[key], days: end ? daysLeft(end, now) : null };
    }),
  );
  items.sort((a, b) => Number(a.used) - Number(b.used) || (a.days ?? 9999) - (b.days ?? 9999));

  const leftNow = items
    .filter((i) => !i.used && ["monthly", "quarterly", "semiannual", "annual"].includes(i.b.period))
    .reduce((s, i) => s + i.b.amount, 0);
  const fees = cards.reduce((s, c) => s + c.fee, 0);
  const credits = cards.reduce(
    (s, c) => s + (c.benefits ?? []).reduce((t, b) => t + annualized(b.amount, b.period), 0),
    0,
  );

  if (!cards.length) return <div className="hc-empty"><p>Add cards to your wallet to track their credits.</p></div>;

  return (
    <div>
      <div className="hc-stats">
        <div>
          <span className="big">${Math.round(leftNow).toLocaleString()}</span>
          <span className="muted">credits left this period</span>
        </div>
        <div>
          <span className="big">${fees.toLocaleString()}</span>
          <span className="muted">annual fees</span>
        </div>
        <div>
          <span className="big">${Math.round(credits).toLocaleString()}</span>
          <span className="muted">credits / yr if all used</span>
        </div>
      </div>

      {activations.length > 0 && (
        <section className="hc-section">
          <h3>Activate rotating 5%</h3>
          <ul className="hc-perks">
            {activations.map(({ card, rule, key }) => {
              const live = today >= (rule.from ?? "");
              return (
                <li key={key} className={store.activated[key] ? "done" : ""}>
                  <button onClick={() => toggleActivated(key)} aria-pressed={!!store.activated[key]}>
                    <span className="box">{store.activated[key] ? "✓" : ""}</span>
                    <span className="text">
                      <span className="name">
                        {card.short}: {rule.cats?.map((c) => CATEGORY_LABELS[c]).join(", ")}
                      </span>
                      <span className="muted">
                        {live ? "Now" : `From ${rule.from}`} through {rule.to}. {rule.note}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {items.length > 0 && (
        <section className="hc-section">
          <h3>Credits</h3>
          <ul className="hc-perks">
            {items.map(({ card, b, key, used, days }) => (
              <li key={key} className={used ? "done" : days !== null && days <= 7 ? "soon" : ""}>
                <button onClick={() => toggleUsed(key)} aria-pressed={used}>
                  <span className="box">{used ? "✓" : ""}</span>
                  <span className="text">
                    <span className="name">
                      {b.amount ? `$${b.amount % 1 ? b.amount.toFixed(2) : b.amount} ` : ""}
                      {b.name}
                    </span>
                    <span className="muted">
                      {card.short} · {PERIOD_LABEL[b.period]}
                      {!used && days !== null && ` · resets in ${days} day${days === 1 ? "" : "s"}`}
                      {b.note ? ` · ${b.note}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="muted small">
            Periods follow the calendar. Anniversary-based credits (like Sapphire Reserve&apos;s travel credit) may reset
            on a different date.
          </p>
        </section>
      )}

      {cards.some((c) => c.notes?.length) && (
        <section className="hc-section">
          <h3>Good to know</h3>
          <ul className="hc-notes">
            {cards.flatMap((c) => (c.notes ?? []).map((n, i) => <li key={`${c.id}${i}`}><b>{c.short}:</b> {n}</li>))}
          </ul>
        </section>
      )}
    </div>
  );
}

// ───────────────────────────── Settings ─────────────────────────────

function SettingsTab({
  store,
  setCents,
  reset,
}: {
  store: Store;
  setCents: (p: ProgramId, v: number | null) => void;
  reset: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const progs = (Object.keys(PROGRAMS) as ProgramId[]).filter((p) => p !== "cash");
  const inWallet = new Set(CARDS.filter((c) => store.wallet.includes(c.id)).map((c) => c.program));

  return (
    <div>
      <section className="hc-section">
        <h3>What your points are worth</h3>
        <p className="muted small">
          Cents per point used to compare cards. Defaults are deliberately moderate. Raise them if you transfer to
          airlines and hotels; use 1¢ if you only cash out.
        </p>
        <ul className="hc-vals">
          {progs.map((p) => {
            const v = store.cents[p] ?? PROGRAMS[p].defaultCents;
            return (
              <li key={p} className={inWallet.has(p) ? "" : "dim"}>
                <span className="name">{PROGRAMS[p].name}</span>
                <span className="ctrl">
                  <button aria-label="Lower" onClick={() => setCents(p, Math.max(0.5, +(v - 0.1).toFixed(1)))}>
                    −
                  </button>
                  <span className="num">{v.toFixed(1)}¢</span>
                  <button aria-label="Raise" onClick={() => setCents(p, Math.min(3, +(v + 0.1).toFixed(1)))}>
                    +
                  </button>
                  {store.cents[p] !== undefined && (
                    <button className="link" onClick={() => setCents(p, null)}>
                      reset
                    </button>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="hc-section">
        <h3>Your data</h3>
        <p className="muted small">
          Everything is saved in this browser only. Nothing is sent to a server, and Hedge Cards never asks for card
          numbers.
        </p>
        {confirm ? (
          <span className="hc-wallet-actions">
            <button
              className="hc-btn danger"
              onClick={() => {
                reset();
                setConfirm(false);
              }}
            >
              Yes, clear everything
            </button>
            <button className="hc-btn ghost" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button className="hc-btn ghost" onClick={() => setConfirm(true)}>
            Clear wallet & settings
          </button>
        )}
      </section>
    </div>
  );
}

const CSS = `
.hc { --ink:#0b0b0b; --ink2:#52514e; --line:#e3e1db; --bg:#f6f5f2; --paper:#fcfcfb;
  --win:#0f6e4f; --winbg:#e8f3ee; --warn:#8a5a00; --warnbg:#fdf3df; min-height:100vh; }
.hc .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
.hc .muted { color:var(--ink2); }
.hc .small { font-size:.8rem; line-height:1.45; }
.hc-top { position:sticky; top:0; z-index:5; background:var(--paper); border-bottom:1px solid var(--line); }
.hc-top-inner { max-width:560px; margin:0 auto; padding:12px 16px 4px; display:flex; align-items:baseline; gap:8px; }
.hc-home { font-weight:700; color:var(--ink); text-decoration:none; }
.hc-title { font-weight:700; color:var(--win); }
.hc-tabs { max-width:560px; margin:0 auto; display:flex; gap:4px; padding:6px 12px 10px; overflow-x:auto; }
.hc-tabs button { flex:1; border:1px solid var(--line); background:transparent; border-radius:999px;
  padding:8px 10px; font:inherit; font-size:.85rem; color:var(--ink2); cursor:pointer; white-space:nowrap; }
.hc-tabs button.on { background:var(--ink); color:#fff; border-color:var(--ink); }
.hc-main { max-width:560px; margin:0 auto; padding:16px; }
.hc-foot { max-width:560px; margin:0 auto; padding:8px 16px 40px; font-size:.75rem; color:var(--ink2); line-height:1.5; }
.hc-btn { font:inherit; font-size:.9rem; padding:10px 16px; border-radius:10px; border:1px solid var(--ink);
  background:var(--ink); color:#fff; cursor:pointer; }
.hc-btn.ghost { background:transparent; color:var(--ink); border-color:var(--line); }
.hc-btn.danger { background:#a32020; border-color:#a32020; }
.hc-banner { max-width:560px; margin:12px auto 0; padding:12px 16px; background:var(--winbg); border-radius:12px;
  display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; font-size:.9rem; }
.hc-banner-actions { display:flex; gap:8px; }
.hc-empty { text-align:center; padding:40px 8px; }
.hc-empty h2 { margin:0 0 8px; font-size:1.3rem; }
.hc-empty p { color:var(--ink2); line-height:1.5; margin:0 0 18px; }
.hc-search input, .hc-filter { width:100%; box-sizing:border-box; font:inherit; font-size:16px; padding:14px 16px;
  border:1px solid var(--line); border-radius:12px; background:var(--paper); color:var(--ink); }
.hc-search input:focus, .hc-filter:focus { outline:2px solid var(--ink); outline-offset:1px; }
.hc-suggest { list-style:none; margin:6px 0 0; padding:0; background:var(--paper); border:1px solid var(--line);
  border-radius:12px; overflow:hidden; }
.hc-suggest li + li { border-top:1px solid var(--line); }
.hc-suggest button { width:100%; display:flex; justify-content:space-between; gap:12px; padding:12px 16px;
  font:inherit; background:none; border:0; text-align:left; cursor:pointer; color:var(--ink); }
.hc-suggest button:hover { background:var(--bg); }
.hc-suggest .muted { font-size:.8rem; text-align:right; }
.hc-nomatch { padding:12px 16px; color:var(--ink2); font-size:.9rem; }
.hc-chips { display:flex; gap:6px; margin:12px -16px 4px; padding:0 16px 4px; overflow-x:auto;
  scrollbar-width:none; -webkit-overflow-scrolling:touch; }
.hc-chips::-webkit-scrollbar { display:none; }
.hc-chips button { flex:none; white-space:nowrap; font:inherit; font-size:.82rem; padding:7px 12px; border-radius:999px; border:1px solid var(--line);
  background:var(--paper); color:var(--ink); cursor:pointer; }
.hc-chips button.on { border-color:var(--ink); background:var(--ink); color:#fff; }
.hc-result { margin-top:18px; }
.hc-result-head h2 { margin:0; font-size:1.35rem; }
.hc-result-head .muted { font-size:.85rem; }
.hc-note { margin:6px 0 0; font-size:.85rem; color:var(--warn); }
.hc-best { margin-top:14px; padding:16px; border-radius:16px; background:var(--winbg); border:1px solid #cfe5da; }
.hc-best.none { background:var(--paper); border-color:var(--line); color:var(--ink2); }
.hc-best-label { font-size:.72rem; letter-spacing:.08em; text-transform:uppercase; color:var(--win); font-weight:700; }
.hc-best-row { display:flex; align-items:center; gap:10px; margin-top:8px; }
.hc-best-name { font-weight:700; font-size:1.1rem; }
.hc-best-nums { margin-top:8px; display:flex; align-items:baseline; gap:8px; flex-wrap:wrap; }
.hc-best-nums .big { font-size:2rem; font-weight:800; color:var(--win); font-variant-numeric:tabular-nums; }
.hc-rule { margin:8px 0 0; font-size:.85rem; color:var(--ink2); line-height:1.45; }
.hc-warn { margin-top:8px; display:inline-block; font-size:.8rem; padding:4px 8px; border-radius:6px;
  background:var(--warnbg); color:var(--warn); }
.hc-upside { display:block; width:100%; text-align:left; margin:12px 0 0; padding:12px 14px; border-radius:12px;
  border:1px solid #e8c37a; background:var(--warnbg); color:var(--warn); font:inherit; font-size:.85rem;
  line-height:1.45; cursor:pointer; }
.hc-upside b { color:#5c3d00; }
.hc-tip { margin:12px 0 0; font-size:.85rem; line-height:1.45; padding:10px 12px; border-radius:10px;
  background:var(--paper); border:1px dashed var(--line); }
.hc-tip a { color:var(--ink); }
.hc-rest { list-style:none; margin:14px 0 0; padding:0; }
.hc-rest li { display:flex; align-items:center; gap:10px; padding:10px 2px; border-bottom:1px solid var(--line); }
.hc-rest .name { flex:1; }
.hc-rest .val { font-variant-numeric:tabular-nums; font-weight:600; text-align:right; }
.hc-rest .val .muted { font-weight:400; font-size:.8rem; }
.hc-rest li.blocked .name { color:var(--ink2); }
.hc-swatch { width:34px; height:22px; border-radius:4px; flex:none; box-shadow:inset 0 0 0 1px rgba(0,0,0,.12); }
.hc-swatch.sm { width:24px; height:16px; border-radius:3px; }
.hc-intro { margin:0 0 12px; color:var(--ink2); line-height:1.5; font-size:.92rem; }
.hc-issuer h3, .hc-section h3 { font-size:.75rem; letter-spacing:.08em; text-transform:uppercase; color:var(--ink2);
  margin:20px 0 8px; }
.hc-issuer ul, .hc-perks, .hc-vals, .hc-notes { list-style:none; margin:0; padding:0; }
.hc-cardrow { width:100%; display:flex; align-items:center; gap:12px; padding:10px 12px; margin-bottom:6px;
  border:1px solid var(--line); border-radius:12px; background:var(--paper); font:inherit; text-align:left;
  cursor:pointer; color:var(--ink); }
.hc-cardrow.on { border-color:var(--win); background:var(--winbg); }
.hc-cardrow-text { flex:1; display:flex; flex-direction:column; gap:2px; }
.hc-cardrow-text .muted { font-size:.78rem; }
.hc-check { width:28px; height:28px; border-radius:50%; display:grid; place-items:center; font-weight:700;
  border:1px solid var(--line); color:var(--ink2); }
.hc-cardrow.on .hc-check { background:var(--win); border-color:var(--win); color:#fff; }
.hc-wallet-actions { display:flex; flex-wrap:wrap; gap:8px; margin:16px 0; }
.hc-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
.hc-stats > div { background:var(--paper); border:1px solid var(--line); border-radius:12px; padding:12px;
  display:flex; flex-direction:column; gap:2px; }
.hc-stats .big { font-size:1.25rem; font-weight:800; font-variant-numeric:tabular-nums; }
.hc-stats .muted { font-size:.72rem; line-height:1.3; }
.hc-perks li button { width:100%; display:flex; gap:12px; align-items:flex-start; padding:10px 12px; margin-bottom:6px;
  border:1px solid var(--line); border-radius:12px; background:var(--paper); font:inherit; text-align:left;
  cursor:pointer; color:var(--ink); }
.hc-perks .box { width:22px; height:22px; flex:none; border-radius:6px; border:1.5px solid var(--ink2);
  display:grid; place-items:center; font-size:.8rem; font-weight:700; margin-top:1px; }
.hc-perks li.done button { opacity:.55; }
.hc-perks li.done .box { background:var(--win); border-color:var(--win); color:#fff; }
.hc-perks li.soon button { border-color:#e8c37a; background:var(--warnbg); }
.hc-perks .text { display:flex; flex-direction:column; gap:2px; }
.hc-perks .text .muted { font-size:.78rem; line-height:1.4; }
.hc-notes li { font-size:.85rem; line-height:1.5; padding:6px 0; border-bottom:1px solid var(--line); }
.hc-vals li { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 0;
  border-bottom:1px solid var(--line); }
.hc-vals li.dim .name { color:var(--ink2); }
.hc-vals .ctrl { display:flex; align-items:center; gap:6px; }
.hc-vals .ctrl button { width:32px; height:32px; border-radius:8px; border:1px solid var(--line); background:var(--paper);
  font:inherit; cursor:pointer; color:var(--ink); }
.hc-vals .ctrl button.link { width:auto; border:0; background:none; color:var(--ink2); text-decoration:underline;
  font-size:.8rem; }
.hc-vals .num { min-width:42px; text-align:center; font-variant-numeric:tabular-nums; font-weight:600; }
`;
