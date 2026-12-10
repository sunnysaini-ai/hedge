import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Hedge — small, free tools built in the open" },
  description: "Hedge is a home for small, free tools: auditable US polling averages and a private best-card picker.",
};

const PROJECTS = [
  {
    href: "/polls",
    name: "Hedge Polls",
    status: "Live",
    blurb:
      "US polling averages you can audit. Senate and governor races, approval and the generic ballot, with every number traced back to the polls behind it. No forecasts.",
    art: "polls",
  },
  {
    href: "/cards",
    name: "Hedge Cards",
    status: "New",
    blurb:
      "Which card should I use here? Pick the cards you carry, search a store, and get the answer in a tap. It also tracks the credits you're paying annual fees for. Your wallet never leaves your phone.",
    art: "cards",
  },
] as const;

export default function Home() {
  return (
    <div className="pf">
      <header className="pf-top">
        <a href="/" className="pf-mark">Hedge</a>
        <nav>
          <a href="/polls">Polls</a>
          <a href="/cards">Cards</a>
        </nav>
      </header>

      <main>
        <section className="pf-hero">
          <h1>
            Small, free tools,
            <br />
            built in the open.
          </h1>
          <p>
            Hedge is a home for side projects that each do one thing well, cost nothing to use, and don&apos;t ask for
            more of your data than they need.
          </p>
        </section>

        <section className="pf-grid" aria-label="Projects">
          {PROJECTS.map((p) => (
            <a key={p.href} href={p.href} className="pf-card">
              <div className={`pf-art pf-art-${p.art}`} aria-hidden>
                {p.art === "polls" ? (
                  <>
                    <span style={{ height: "46%" }} className="d" />
                    <span style={{ height: "62%" }} className="r" />
                    <span style={{ height: "51%" }} className="d" />
                    <span style={{ height: "57%" }} className="r" />
                    <span style={{ height: "55%" }} className="d" />
                    <span style={{ height: "49%" }} className="r" />
                    <span style={{ height: "58%" }} className="d" />
                  </>
                ) : (
                  <>
                    <span className="c c1" />
                    <span className="c c2" />
                    <span className="c c3" />
                  </>
                )}
              </div>
              <div className="pf-card-body">
                <div className="pf-card-head">
                  <h2>{p.name}</h2>
                  <span className={`pf-badge ${p.status === "New" ? "new" : ""}`}>{p.status}</span>
                </div>
                <p>{p.blurb}</p>
                <span className="pf-go">Open {p.name.replace("Hedge ", "")} →</span>
              </div>
            </a>
          ))}
          <div className="pf-card pf-soon">
            <div className="pf-card-body">
              <h2>More soon</h2>
              <p>New tools land here as they&apos;re ready.</p>
            </div>
          </div>
        </section>

        <section className="pf-principles">
          <div>
            <h3>Free</h3>
            <p>No paywalls, no premium tier, no ads.</p>
          </div>
          <div>
            <h3>Open</h3>
            <p>
              The code is public on{" "}
              <a href="https://github.com/sunnysaini-ai/hedge" target="_blank" rel="noreferrer">
                GitHub
              </a>
              , and the data sources are cited.
            </p>
          </div>
          <div>
            <h3>Light on data</h3>
            <p>No accounts. What you enter in Hedge Cards stays in your own browser.</p>
          </div>
        </section>
      </main>

      <footer className="pf-foot">© {new Date().getFullYear()} Hedge</footer>

      <style>{`
        .pf { --ink:#0b0b0b; --ink2:#52514e; --line:#e3e1db; --paper:#fcfcfb; --bg:#f6f5f2;
          --dem:#2a78d6; --rep:#e34948; --win:#0f6e4f;
          max-width:1040px; margin:0 auto; padding:0 24px; }
        .pf-top { display:flex; justify-content:space-between; align-items:center; padding:22px 0; }
        .pf-mark { font-weight:800; font-size:1.15rem; letter-spacing:-.01em; color:var(--ink); text-decoration:none; }
        .pf-top nav { display:flex; gap:20px; }
        .pf-top nav a { color:var(--ink2); text-decoration:none; font-size:.92rem; }
        .pf-top nav a:hover { color:var(--ink); }
        .pf-hero { padding:56px 0 40px; max-width:760px; }
        .pf-hero h1 { font-size:clamp(2.4rem, 7vw, 4.4rem); line-height:1.02; letter-spacing:-.035em;
          margin:0 0 22px; font-weight:800; }
        .pf-hero p { font-size:clamp(1.05rem, 2.2vw, 1.25rem); line-height:1.55; color:var(--ink2); margin:0; max-width:600px; }
        .pf-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:18px; padding:16px 0 8px; }
        .pf-card { display:flex; flex-direction:column; background:var(--paper); border:1px solid var(--line);
          border-radius:20px; overflow:hidden; color:var(--ink); text-decoration:none;
          transition:transform .15s ease, box-shadow .15s ease, border-color .15s ease; }
        a.pf-card:hover { transform:translateY(-2px); border-color:#cfccc4; box-shadow:0 10px 30px -18px rgba(0,0,0,.35); }
        .pf-card-body { padding:20px 22px 22px; display:flex; flex-direction:column; gap:10px; flex:1; }
        .pf-card-head { display:flex; align-items:center; justify-content:space-between; gap:10px; }
        .pf-card h2 { margin:0; font-size:1.3rem; letter-spacing:-.01em; }
        .pf-card p { margin:0; color:var(--ink2); line-height:1.55; font-size:.95rem; }
        .pf-go { margin-top:auto; padding-top:8px; font-weight:600; font-size:.92rem; }
        .pf-badge { font-size:.7rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase;
          padding:4px 8px; border-radius:999px; border:1px solid var(--line); color:var(--ink2); }
        .pf-badge.new { background:var(--win); border-color:var(--win); color:#fff; }
        .pf-art { height:150px; background:var(--bg); border-bottom:1px solid var(--line); position:relative; }
        .pf-art-polls { display:flex; align-items:flex-end; justify-content:center; gap:10px; padding:0 40px; }
        .pf-art-polls span { width:22px; border-radius:6px 6px 0 0; }
        .pf-art-polls .d { background:var(--dem); }
        .pf-art-polls .r { background:var(--rep); }
        .pf-art-cards .c { position:absolute; width:150px; height:94px; border-radius:12px; left:50%; top:50%;
          box-shadow:0 8px 20px -10px rgba(0,0,0,.5); }
        .pf-art-cards .c1 { background:#1d2b4f; transform:translate(-78%, -58%) rotate(-10deg); }
        .pf-art-cards .c2 { background:#b8913a; transform:translate(-50%, -50%) rotate(0deg); }
        .pf-art-cards .c3 { background:var(--win); transform:translate(-22%, -42%) rotate(9deg); }
        .pf-art-cards .c3::after { content:"BEST"; position:absolute; right:12px; bottom:10px; color:#fff;
          font-size:.7rem; font-weight:800; letter-spacing:.12em; }
        .pf-soon { border-style:dashed; background:transparent; }
        .pf-principles { display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:24px;
          padding:48px 0 24px; border-top:1px solid var(--line); margin-top:40px; }
        .pf-principles h3 { margin:0 0 6px; font-size:1rem; }
        .pf-principles p { margin:0; color:var(--ink2); line-height:1.5; font-size:.92rem; }
        .pf-principles a { color:var(--ink); }
        .pf-foot { padding:24px 0 48px; color:var(--ink2); font-size:.82rem; }
      `}</style>
    </div>
  );
}
