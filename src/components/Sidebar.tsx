"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "./nav";
import { Logo } from "./Logo";
import { cx } from "@/lib/format";

type Props = { user: { name: string; detail: string; staff: boolean } | null };

function NavList({ path, onPick }: { path: string; onPick?: () => void }) {
  return (
    <>
      {NAV.map((g) => (
        <div key={g.t} className="grid gap-0.5">
          <p className="px-2.5 pb-1 text-[13px] font-bold text-muted">{g.t}</p>
          {g.items.map((it) => {
            const on = it.href === "/" ? path === "/" : path.startsWith(it.href);
            return (
              <Link key={it.href} href={it.href} onClick={onPick}
                className={cx("flex items-center gap-3 min-h-[46px] px-2.5 py-1 rounded-xl hover:bg-soft", on && "bg-sky")}
                aria-current={on ? "page" : undefined}>
                <span className="grid place-items-center w-8 h-8 flex-none rounded-[10px] text-white font-display font-extrabold text-[13px]" style={{ background: it.c }}>{it.k}</span>
                <span><b className="block text-[15px]">{it.n}</b><span className="text-[13px] text-muted">{it.d}</span></span>
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

function Account({ user }: Props) {
  if (!user)
    return (
      <div className="grid gap-2 mt-auto">
        <Link href="/login" className="btn-sun">Sign up free</Link>
        <Link href="/login" className="btn-ghost">Log in</Link>
      </div>
    );
  return (
    <div className="mt-auto grid gap-2">
    {user.staff && <Link href="/admin" className="btn-dark min-h-[44px]">Admin panel</Link>}
    <Link href="/dashboard" className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-soft">
      <span className="grid place-items-center w-10 h-10 rounded-full bg-cobalt text-white font-extrabold">{user.name.slice(0, 2).toUpperCase()}</span>
      <span className="flex-1"><b className="block text-[15px]">{user.name}</b><span className="text-[13px] text-muted">{user.detail}</span></span>
    </Link>
    </div>
  );
}

export function Sidebar({ user }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [shownPath, setShownPath] = useState(path);
  if (path !== shownPath) { setShownPath(path); setOpen(false); }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <aside className="hidden lg:flex sticky top-0 h-screen overflow-y-auto flex-none w-[280px] flex-col gap-5 border-r border-line bg-white px-4 pt-5 pb-7" aria-label="All pages">
        <Logo />
        <NavList path={path} />
        <Account user={user} />
      </aside>

      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 bg-white/95 backdrop-blur px-4 py-2.5 border-b border-line">
        <Logo small />
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-label="Open menu"
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl bg-soft font-bold">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          Menu
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-ink/45" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-[min(340px,88vw)] bg-white overflow-y-auto p-4 pb-7 flex flex-col gap-5 shadow-card a-up" aria-label="All pages">
            <div className="flex items-center justify-between">
              <Logo small />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="w-11 h-11 rounded-xl bg-soft text-2xl">×</button>
            </div>
            <NavList path={path} onPick={() => setOpen(false)} />
            <Account user={user} />
          </aside>
        </div>
      )}
    </>
  );
}
