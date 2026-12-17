const NAV_LINKS = ["Use Cases", "AI Tools", "Insight & Stories", "Report"];
const LIVE_LINKS = new Set(["Use Cases", "AI Tools"]);

export default function NavBar({ activeLink = null, onNavigate, onHome }) {
  return (
    <header className="sticky top-0 z-[70] flex items-center justify-between border-b border-white/60 bg-white/78 px-6 py-4 shadow-[0_8px_28px_rgba(30,40,70,.045)] backdrop-blur-2xl md:px-16 md:py-5">
      <button
        type="button"
        onClick={onHome}
        className="group flex items-center gap-4 text-left"
      >
        <img
          src="/logo.png"
          alt="AAL Innovation"
          className="h-14 w-14 shrink-0 rounded-lg object-cover"
        />
        <span className="font-body text-[17px] font-normal tracking-wide text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-brand)]">
          AAL INNOVATION
        </span>
      </button>

      <a href="?reports" className="md:hidden text-sm font-semibold text-blue-900">Report</a>
      <nav className="hidden items-center gap-4 md:flex lg:gap-10">
        {NAV_LINKS.map((link) => {
          const active = link === activeLink;
          return (
            <a
              key={link}
              href={link === "Report" ? "?reports" : link === "Insight & Stories" ? "?stories" : "#"}
              aria-current={active ? "page" : undefined}
              onClick={(e) => {
                if (link === "Report" || link === "Insight & Stories") return;
                e.preventDefault();
                if (LIVE_LINKS.has(link)) onNavigate?.(link);
              }}
              className={`font-body text-[17px] transition-colors hover:text-[var(--color-brand)] ${
                active ? "font-semibold text-[var(--color-brand)] underline decoration-2 underline-offset-8" : "text-[var(--color-ink)]"
              }`}
            >
              {link}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
