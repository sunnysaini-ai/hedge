"use client";

import { usePathname } from "next/navigation";

// The polls section keeps its original header. The portfolio homepage and
// Hedge Cards render their own headers, so this one hides there.
export default function SiteHeader() {
  const path = usePathname() ?? "/";
  if (path === "/" || path.startsWith("/cards")) return null;
  return (
    <header className="sitehead">
      <div className="sitehead-inner">
        <span className="sitehead-brandwrap">
          <a href="/" className="sitehead-brand">Hedge</a>
          <span className="sitehead-sep">/</span>
          <a href="/polls" className="sitehead-sub">Polls</a>
        </span>
        <nav className="sitehead-nav">
          <a href="/election-day" className="sitehead-live">Election night</a>
          <a href="/pollsters">Pollsters</a>
          <a href="/methodology">Methodology</a>
          <a href="/about">About</a>
        </nav>
      </div>
    </header>
  );
}
