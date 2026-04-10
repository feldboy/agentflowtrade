import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";
import { MaterialIcon } from "./material-icon";

const NAV_ITEMS = [
  { href: "/dashboard", icon: "dashboard", label: "Dashboard" },
  { href: "/research", icon: "science", label: "Research" },
  { href: "/risk", icon: "security", label: "Risk" },
  { href: "/trades", icon: "history", label: "Logs" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen">
      {/* Decorative ambient glows (dark mode only — visible because of color-mix) */}
      <div className="pointer-events-none fixed top-0 right-0 w-[500px] h-[500px] rounded-full ambient-glow-primary -z-10" />
      <div className="pointer-events-none fixed bottom-0 left-64 w-[300px] h-[300px] rounded-full ambient-glow-secondary -z-10" />

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 h-screen w-64 flex flex-col border-r border-outline-variant/20 bg-surface shadow-[40px_0_60px_-20px_rgba(173,198,255,0.05)]">
        <div className="p-6 bg-surface-container-low">
          <div className="font-headline text-xl font-bold tracking-tighter text-primary mb-1">
            AgentFlowTrade
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            <p className="text-[10px] font-headline uppercase tracking-widest text-on-surface-variant/70">
              Obsidian Lens v1.0
            </p>
          </div>
        </div>

        <nav className="flex-1 mt-4 px-0 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} {...item} />
          ))}
        </nav>

        <div className="p-4 mt-auto space-y-3">
          <button className="w-full py-3 bg-error-container text-on-error font-headline font-bold text-[11px] uppercase tracking-widest hover:opacity-90 transition-opacity rounded-md">
            Emergency Stop
          </button>
          <div className="space-y-1">
            <a
              className="flex items-center gap-3 px-4 py-2 text-on-surface-variant/60 hover:text-on-surface font-headline uppercase tracking-wider text-[10px]"
              href="#"
            >
              <MaterialIcon icon="analytics" size={18} />
              <span>System Status</span>
            </a>
            <a
              className="flex items-center gap-3 px-4 py-2 text-on-surface-variant/60 hover:text-on-surface font-headline uppercase tracking-wider text-[10px]"
              href="#"
            >
              <MaterialIcon icon="settings" size={18} />
              <span>Settings</span>
            </a>
          </div>
        </div>
      </aside>

      {/* Main pane */}
      <div className="ml-64 flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 flex justify-between items-center px-6 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/20">
          <div className="flex items-center gap-8">
            <span className="font-headline font-black text-xl bg-gradient-to-br from-primary to-primary-container bg-clip-text text-transparent tracking-tighter">
              OBSIDIAN LENS
            </span>
            <nav className="hidden lg:flex items-center gap-6 tabular-nums font-medium text-sm">
              <a className="text-on-surface-variant/60 hover:text-on-surface transition-colors" href="#">BTC/USD</a>
              <a className="text-primary font-bold border-b-2 border-primary pb-1" href="#">ETH/USD</a>
              <a className="text-on-surface-variant/60 hover:text-on-surface transition-colors" href="#">SPX</a>
            </nav>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-primary font-bold tabular-nums text-sm">$42.8k P&L</span>
              <span className="text-[10px] text-secondary font-mono tracking-widest uppercase">
                Risk: nominal
              </span>
            </div>
            <div className="h-8 w-px bg-outline-variant/30 hidden md:block" />
            <ThemeToggle />
            <button
              aria-label="Notifications"
              className="w-9 h-9 rounded-full grid place-items-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
            >
              <MaterialIcon icon="notifications_active" size={20} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 min-h-0">{children}</main>
      </div>
    </div>
  );
}
