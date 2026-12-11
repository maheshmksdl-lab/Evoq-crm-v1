"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import InputBase from "@mui/material/InputBase";
import Tooltip from "@mui/material/Tooltip";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import { ListIcon, MagnifyingGlass, Bell, Command, UserCircleIcon, SignOutIcon, Sun, Moon } from "@phosphor-icons/react";
import { OWNER_AVATARS } from "@/lib/avatars";
import Logo from "@/components/layout/Logo";
import { searchCrm, type SearchHit } from "@/lib/crmSearch";
import { useTheme } from "@/components/ThemeContext";
import { logout } from "@/lib/auth";

const EXPANDED_W = "260px";
const COLLAPSED_W = "68px";
const MOBILE_BP = 1024;

const PATH_TITLES: Record<string, string> = {
  "/":         "Dashboard",
  "/leads":    "Leads",
  "/deals":    "Deals",
  "/contacts": "Contacts",
  "/accounts": "Accounts",
  "/tasks":    "Tasks",
  "/reports":  "Reports",
  "/settings": "Settings",
};

function UserMenu({
  anchor, onClose, router, isDark,
}: {
  anchor: HTMLElement | null;
  onClose: () => void;
  router: ReturnType<typeof useRouter>;
  isDark: boolean;
}) {
  return (
    <Menu
      anchorEl={anchor}
      open={Boolean(anchor)}
      onClose={onClose}
      onClick={onClose}
      transformOrigin={{ horizontal: "right", vertical: "top" }}
      anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      slotProps={{
        paper: {
          elevation: 0,
          sx: {
            mt: 1.5, minWidth: 220,
            borderRadius: "16px",
            border: `1px solid ${isDark ? "#27272A" : "var(--color-border-light)"}`,
            bgcolor: isDark ? "#18181B" : "#ffffff",
            boxShadow: isDark ? "0 12px 40px rgba(0,0,0,0.5)" : "0 12px 40px rgba(0,0,0,0.12)",
            overflow: "hidden",
          },
        },
      }}
    >
      {/* User info */}
      <div className="px-5 pt-4 pb-3">
        <p className={`text-[15px] font-bold leading-tight ${isDark ? "text-[#F4F4F5]" : "text-(--bg-sidebar)"}`}>PM SDL</p>
        <p className={`text-[12px] mt-0.5 ${isDark ? "text-[#A1A1AA]" : "text-slate-500"}`}>Super Admin</p>
      </div>

      <Divider sx={{ borderColor: isDark ? "#27272A" : "#F1F5F9", mx: 0 }} />

      <div className="py-1.5 px-1.5">
        <MenuItem
          onClick={() => router.push("/settings")}
          sx={{
            gap: 2, px: "14px", py: "10px", fontSize: "0.875rem", fontWeight: 500,
            color: isDark ? "#D4D4D8" : "#334155", borderRadius: "10px",
            "&:hover": { bgcolor: isDark ? "#27272A" : "var(--color-surface-light)", color: isDark ? "#60A5FA" : "var(--color-brand-700)" },
          }}
        >
          <UserCircleIcon size={18} weight="duotone" />
          My Account
        </MenuItem>

        <MenuItem
          onClick={logout}
          sx={{
            gap: 2, px: "14px", py: "10px", fontSize: "0.875rem", fontWeight: 500,
            color: isDark ? "#F87171" : "#EF4444", borderRadius: "10px",
            "&:hover": { bgcolor: isDark ? "#27272A" : "#FEF2F2", color: isDark ? "#FCA5A5" : "#DC2626" },
          }}
        >
          <SignOutIcon size={18} weight="duotone" />
          Log out
        </MenuItem>
      </div>
    </Menu>
  );
}

function ThemeToggleButton({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) {
  return (
    <Tooltip title={isDark ? "Switch to Light mode" : "Switch to Dark mode"}>
      <IconButton
        onClick={onToggle}
        size="small"
        aria-label="Toggle dark mode"
        sx={{
          borderRadius: "9px",
          border: `1.5px solid ${isDark ? "#27272A" : "var(--color-border-light)"}`,
          bgcolor: isDark ? "#0A0A0A" : "var(--color-surface)",
          "&:hover": { bgcolor: isDark ? "#18181B" : "var(--color-surface-light)" },
          transition: "all 0.2s ease",
        }}
      >
        {isDark
          ? <Sun size={17} color="#FBBF24" weight="duotone" />
          : <Moon size={17} color="#64748B" weight="duotone" />
        }
      </IconButton>
    </Tooltip>
  );
}

export default function AppHeader() {
  const pathname  = usePathname();
  const router    = useRouter();
  const { theme, toggle: toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const [collapsed, setCollapsed]         = useState(false);
  const [isMobile, setIsMobile]           = useState(false);
  const [search, setSearch]               = useState("");
  const searchRef                         = useRef<HTMLInputElement>(null);
  const [isMac, setIsMac]                 = useState(false);
  const [searchOpen, setSearchOpen]       = useState(false);
  const [activeIdx, setActiveIdx]         = useState(0);
  const results = useMemo(() => searchCrm(search), [search]);
  const hits: SearchHit[] = [...results.leads, ...results.deals];
  const hasQuery = search.trim().length > 0;
  const openHit = (h: SearchHit) => { setSearchOpen(false); setSearch(""); searchRef.current?.blur(); router.push(h.href); };
  const [avatarAnchor, setAvatarAnchor]   = useState<HTMLElement | null>(null);

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  // Global shortcut: Ctrl+K (Windows/Linux) or Cmd+K (Mac) focuses the search box from anywhere.
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent));
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault(); // stop the browser's own Ctrl+K (address-bar search)
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    // Desktop: restore persisted collapsed state
    const stored    = localStorage.getItem("sidebar-collapsed");
    const isCollapsed = stored === "true";
    setCollapsed(isCollapsed);

    const applyDesktopWidth = (c: boolean) =>
      document.documentElement.style.setProperty("--sidebar-w", c ? COLLAPSED_W : EXPANDED_W);

    const mq = window.matchMedia(`(max-width: ${MOBILE_BP - 1}px)`);

    const onMqChange = () => {
      setIsMobile(mq.matches);
      if (mq.matches) {
        // Mobile: sidebar doesn't push content
        document.documentElement.style.setProperty("--sidebar-w", "0px");
      } else {
        // Desktop: restore sidebar push width
        const c = localStorage.getItem("sidebar-collapsed") === "true";
        applyDesktopWidth(c);
      }
    };

    onMqChange();
    mq.addEventListener("change", onMqChange);
    return () => mq.removeEventListener("change", onMqChange);
  }, []);

  const toggle = () => {
    if (isMobile) {
      // Mobile: signal the drawer to open/close
      window.dispatchEvent(new CustomEvent("sidebar-toggle", { detail: { action: "drawer" } }));
    } else {
      // Desktop: collapse / expand persistent sidebar
      const next = !collapsed;
      setCollapsed(next);
      localStorage.setItem("sidebar-collapsed", String(next));
      document.documentElement.style.setProperty("--sidebar-w", next ? COLLAPSED_W : EXPANDED_W);
      window.dispatchEvent(new CustomEvent("sidebar-toggle", { detail: { collapsed: next } }));
    }
  };

  const title = PATH_TITLES[pathname] ?? "";

  /* ─── Mobile header ─── */
  if (isMobile) {
    return (
      <header
        style={{
          position: "fixed", top: 0, left: 0, right: 0,
          height: "64px", zIndex: 60,
          backgroundColor: isDark ? "#0A0A0A" : "#ffffff",
          borderBottom: `1px solid ${isDark ? "#27272A" : "#f1f5f9"}`,
          display: "flex", alignItems: "center",
          padding: "0 16px", gap: "12px",
          transition: "background-color 0.2s ease, border-color 0.2s ease",
        }}
      >
        <button
          onClick={toggle}
          className={`shrink-0 w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-150 ${
            isDark ? "text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#262626]" : "text-slate-500 hover:text-brand-700 hover:bg-surface-light"
          }`}
          aria-label="Open menu"
        >
          <ListIcon size={20} weight="bold" />
        </button>

        <Logo height={26} />

        <span className="flex-1" />

        {/* Dark / Light toggle */}
        <ThemeToggleButton isDark={isDark} onToggle={toggleTheme} />

        {/* Notifications */}
        <Tooltip title="3 unread notifications">
          <IconButton size="small" sx={{ borderRadius: "10px", "&:hover": { bgcolor: isDark ? "#262626" : "#F1F5F9" } }}>
            <Badge
              badgeContent={3}
              color="error"
              sx={{ "& .MuiBadge-badge": { fontSize: "0.6875rem", height: 18, minWidth: 18, padding: "0 5px" } }}
            >
              <Bell size={20} color={isDark ? "#9CA3AF" : "#64748B"} weight="duotone" />
            </Badge>
          </IconButton>
        </Tooltip>

        <Avatar
          src={OWNER_AVATARS["PM SDL"]}
          onClick={e => setAvatarAnchor(e.currentTarget)}
          sx={{
            width: 34, height: 34,
            bgcolor: "var(--color-brand-700)", fontSize: "0.6875rem", fontWeight: 800,
            cursor: "pointer", border: `2px solid ${isDark ? "#27272A" : "var(--color-border-light)"}`,
          }}
        >PM</Avatar>

        <UserMenu anchor={avatarAnchor} onClose={() => setAvatarAnchor(null)} router={router} isDark={isDark} />
      </header>
    );
  }

  /* ─── Desktop header ─── */
  return (
    <header
      style={{
        position: "fixed", top: 0, left: 0, right: 0,
        height: "var(--header-h)", zIndex: 60,
        backgroundColor: isDark ? "#0A0A0A" : "var(--bg-header)",
        borderBottom: `1px solid ${isDark ? "#27272A" : "var(--border-chrome)"}`,
        display: "flex", alignItems: "center",
        transition: "background-color 0.2s ease, border-color 0.2s ease",
      }}
    >
      {/* Left: logo on the left, collapse toggle at the right edge of the sidebar column.
          Collapsed, the logo clips to its icon and centres over the 68px rail; the toggle follows it. */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", paddingRight: "12px" }}>
        <div
          style={{
            width: collapsed ? "68px" : "216px",
            display: "flex", alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            paddingLeft: collapsed ? 0 : "20px",
            transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <div style={{ width: collapsed ? "30px" : "72px", overflow: "hidden", transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }}>
            <div style={{ width: "72px" }}><Logo height={28} /></div>
          </div>
        </div>
        <button
          onClick={toggle}
          className={`shrink-0 w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-150 ${
            isDark ? "text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#262626]" : "text-slate-500 hover:text-brand-700 hover:bg-surface-light"
          }`}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
        >
          <ListIcon size={20} weight="bold" />
        </button>
      </div>

      {/* Right: title + controls */}
      <div className="flex flex-1 items-center gap-8 px-8 min-w-0">
        <div className="flex-1 min-w-0">
          {/*{title ? (
            <div className="flex items-baseline gap-2 whitespace-nowrap">
              <h1 className="text-[18px] font-extrabold text-(--bg-sidebar) leading-none tracking-tight m-0">{title}</h1>
              <span className="text-[11.5px] text-slate-500 font-medium">· {today}</span>
            </div>
          ) : (
            <p className="text-[12px] text-slate-500 font-medium whitespace-nowrap m-0">{today}</p>
          )} */}
        </div>

        {/* Search */}
        <div className={`app-search relative flex items-center gap-2 border rounded-xl px-3 py-1.5 w-[min(420px,34vw)] min-w-[240px] transition-all ${
          isDark
            ? "bg-[#0A0A0A] border-[#27272A] focus-within:border-[#60A5FA] focus-within:border-2 focus-within:shadow-[0_0_0_2px_rgba(96,165,250,0.3)]"
            : "bg-surface border-border-light focus-within:border-brand-700 focus-within:border-2 focus-within:shadow-[0_0_0_2px_var(--color-brand-500)]"
        }`}>
          <MagnifyingGlass size={15} color={isDark ? "#8A8A94" : "#64748B"} weight="duotone" />
          <InputBase
            placeholder="Search leads, deals..."
            value={search}
            onChange={e => { setSearch(e.target.value); setActiveIdx(0); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setSearchOpen(false)}
            inputRef={searchRef}
            inputProps={{ "aria-label": "Search leads and deals", "aria-keyshortcuts": isMac ? "Meta+K" : "Control+K" }}
            onKeyDown={e => {
              // Esc: clear the box first; if already empty, leave it.
              if (e.key === "Escape") { if (search) { setSearch(""); setSearchOpen(true); } else searchRef.current?.blur(); }
              else if (e.key === "ArrowDown" && hits.length) { e.preventDefault(); setActiveIdx(i => (i + 1) % hits.length); }
              else if (e.key === "ArrowUp" && hits.length) { e.preventDefault(); setActiveIdx(i => (i - 1 + hits.length) % hits.length); }
              else if (e.key === "Enter" && hits[activeIdx]) { e.preventDefault(); openHit(hits[activeIdx]); }
            }}
            sx={{
              flex: 1, fontSize: "0.78rem", color: isDark ? "#D4D4D8" : "#334155",
              "& input::placeholder": { color: isDark ? "#8A8A94" : "#64748B", opacity: 1 },
            }}
          />
          <Tooltip title={`Search (${isMac ? "⌘K" : "Ctrl+K"}) · Esc to clear`}>
            <kbd className={`inline-flex items-center gap-0.5 rounded border px-1 py-px font-sans text-[10.5px] font-medium leading-4 ${isDark ? "border-[#3F3F46] text-[#A1A1AA]" : "border-border-light text-slate-500"}`}>
              {isMac ? <Command size={10} weight="bold" aria-hidden /> : "Ctrl"}
              <span>K</span>
            </kbd>
          </Tooltip>

          {searchOpen && hasQuery && (
            <div
              role="listbox"
              aria-label="Search results"
              onMouseDown={e => e.preventDefault()} /* keep focus in the input so clicks register before blur */
              className={`absolute right-0 top-full z-50 mt-2 w-[380px] max-w-[90vw] overflow-hidden rounded-xl border shadow-lg ${isDark ? "bg-[#18181B] border-[#27272A]" : "bg-white border-border-light"}`}
            >
              {hits.length === 0 ? (
                <p className={`m-0 px-4 py-6 text-center text-[13px] ${isDark ? "text-[#A1A1AA]" : "text-slate-500"}`}>No leads or deals match &ldquo;{search.trim()}&rdquo;</p>
              ) : (
                (["Lead", "Deal"] as const).map(kind => {
                  const group = hits.filter(h => h.kind === kind);
                  if (!group.length) return null;
                  return (
                    <div key={kind} className="py-1">
                      <p className={`m-0 px-4 pb-1 pt-2 text-[10.5px] font-bold uppercase tracking-wider ${isDark ? "text-[#71717A]" : "text-slate-500"}`}>{kind === "Lead" ? "Leads" : "Deals"}</p>
                      {group.map(h => {
                        const idx = hits.indexOf(h);
                        const on = idx === activeIdx;
                        return (
                          <button
                            key={`${h.kind}-${h.id}`} type="button" role="option" aria-selected={on}
                            onMouseEnter={() => setActiveIdx(idx)} onClick={() => openHit(h)}
                            className={`flex w-full items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${on ? (isDark ? "bg-[#27272A]" : "bg-brand-50") : ""}`}
                          >
                            <span className="min-w-0">
                              <span className={`block truncate text-[13px] font-semibold ${isDark ? "text-[#FAFAFA]" : "text-(--bg-sidebar)"}`}>{h.title}</span>
                              <span className={`block truncate text-[12px] ${isDark ? "text-[#A1A1AA]" : "text-slate-500"}`}>{h.subtitle}</span>
                            </span>
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${isDark ? "bg-[#27272A] text-[#D4D4D8]" : "bg-brand-100 text-brand-900"}`}>{h.badge}</span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
              <div className={`flex items-center justify-between border-t px-4 py-2 text-[11px] ${isDark ? "border-[#27272A] text-[#71717A]" : "border-border-light text-slate-500"}`}>
                <span>↑↓ to move · Enter to open</span><span>Esc to clear</span>
              </div>
            </div>
          )}
        </div>

        {/* Dark / Light toggle */}
        <ThemeToggleButton isDark={isDark} onToggle={toggleTheme} />

        {/* Notifications */}
        <Tooltip title="3 unread notifications">
          <IconButton size="small" sx={{ borderRadius: "8px", "&:hover": { bgcolor: isDark ? "#262626" : "var(--color-surface-light)" } }}>
            <Badge
              badgeContent={3}
              color="error"
              sx={{ "& .MuiBadge-badge": { fontSize: "0.6875rem", height: 18, minWidth: 18, padding: "0 5px" } }}
            >
              <Bell size={20} color={isDark ? "#9CA3AF" : "#64748B"} weight="duotone" />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* Avatar */}
        <Avatar
          src={OWNER_AVATARS["PM SDL"]}
          onClick={e => setAvatarAnchor(e.currentTarget)}
          sx={{ width: 32, height: 32, bgcolor: "var(--color-brand-700)", fontSize: "0.6875rem", fontWeight: 800, cursor: "pointer" }}
          className={`ring-2 ring-transparent transition-all ${isDark ? "hover:ring-[#3F3F46]" : "hover:ring-brand-500"}`}
        >PM</Avatar>

        <UserMenu anchor={avatarAnchor} onClose={() => setAvatarAnchor(null)} router={router} isDark={isDark} />
      </div>
    </header>
  );
}
