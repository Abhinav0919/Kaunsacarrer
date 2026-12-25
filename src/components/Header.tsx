"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "./nav";
import { Logo } from "./Logo";
import { cx } from "@/lib/format";

type User = { name: string; detail: string; staff: boolean } | null;

const TOP_LINKS = [
  { n: "Predictor", href: "/predictor", match: "/predictor" },
  { n: "Colleges", href: "/colleges", match: "/colleges" },
  { n: "Counselling", href: "/counselling/josaa", match: "/counselling" },
  { n: "Exams", href: "/exams", match: "/exams" },
];

const CLOSE_MS = 220;

/** `prefetch` loads the main pages in full once their links are on screen, so a tap opens them at once. */
/** Blue bar on top of every page: three-line button (opens the side menu), logo, main links and login. */
export function Header({ user }: { user: User }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function openMenu() {
    menu.current?.showModal();
    setOpen(true);
  }

  /** Let the panel slide out before the dialog really closes. */
  function closeMenu() {
    setOpen(false);
    setTimeout(() => menu.current?.close(), CLOSE_MS);
  }

  return (
    <>
      <header className={cx("sticky top-0 z-30 bg-brand px-4 text-white transition-shadow duration-300 sm:px-10", scrolled && "shadow-lift")}>
        <div className={"mx-auto flex h-[68px] max-w-[1240px] items-center gap-1 sm:gap-3"}>
          <button type="button" onClick={openMenu} aria-haspopup="dialog" aria-expanded={open} aria-label="Open menu" className="menu-btn on-blue -ml-2.5">
            <span /><span /><span />
          </button>
          <Logo onBlue />
          <nav aria-label="Main" className="ml-auto hidden items-center gap-4 md:flex lg:gap-7">
            {TOP_LINKS.map((l) => (
              <Link key={l.href} href={l.href} prefetch aria-current={path.startsWith(l.match) ? "page" : undefined} className="top-link on-blue">{l.n}</Link>
            ))}
          </nav>
          {user ? (
            <Link href="/dashboard" aria-label={`My dashboard, ${user.name}`} className="on-blue ml-auto flex min-h-[44px] items-center gap-2.5 font-bold md:ml-4">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-sm font-extrabold text-brand">{user.name.slice(0, 2).toUpperCase()}</span>
              <span className="hidden max-w-[140px] truncate lg:inline">{user.name.split(" ")[0]}</span>
            </Link>
          ) : (
            <Link href="/login" className="login-btn on-blue ml-auto md:ml-4">Log in</Link>
          )}
        </div>
      </header>

      <dialog ref={menu} data-closing={!open || undefined} aria-label="All pages" className="side-menu"
        onCancel={(e) => { e.preventDefault(); closeMenu(); }}
        onClick={(e) => { if (e.target === e.currentTarget) closeMenu(); }}>
        <div className="flex min-h-full flex-col gap-5 p-4 pb-7">
          <div className="flex items-center justify-between">
            <Logo onClick={closeMenu} />
            <button type="button" onClick={closeMenu} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-xl bg-soft transition-transform hover:rotate-90">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
          </div>
          {NAV.map((group, gi) => (
            <div key={group.t} className="side-group grid gap-0.5" style={{ "--i": gi } as React.CSSProperties}>
              <p className="px-2.5 pb-1 text-[13px] font-bold text-muted">{group.t}</p>
              {group.items.map((it) => {
                const on = it.href === "/" ? path === "/" : path.startsWith(it.href);
                return (
                  <Link key={it.href} href={it.href} prefetch onClick={closeMenu} aria-current={on ? "page" : undefined}
                    className={cx("group flex min-h-[46px] items-center gap-3 rounded-xl px-2.5 py-1 hover:bg-soft", on && "bg-sky")}>
                    <span className="grid h-8 w-8 flex-none place-items-center rounded-[10px] font-display text-[13px] font-extrabold text-white" style={{ background: it.c }}>{it.k}</span>
                    <span><b className="block text-[15px]">{it.n}</b><span className="text-[13px] text-muted">{it.d}</span></span>
                  </Link>
                );
              })}
            </div>
          ))}
          <div className="mt-auto grid gap-2">
            {user?.staff && <Link href="/admin" onClick={closeMenu} className="btn-dark min-h-[44px]">Admin panel</Link>}
            {user ? (
              <Link href="/dashboard" onClick={closeMenu} className="grid rounded-2xl bg-soft p-3"><b className="text-[15px]">{user.name}</b><span className="text-[13px] text-muted">{user.detail}</span></Link>
            ) : (
              <Link href="/login" onClick={closeMenu} className="btn-sun">Sign up free</Link>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
