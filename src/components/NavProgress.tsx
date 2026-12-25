"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** A thin line at the top from the tap on a link until the next page is ready. */
export function NavProgress() {
  const here = `${usePathname()}?${useSearchParams()}`;
  const [leaving, setLeaving] = useState(false);

  // Runs when the address changes, so the line goes away with the old page.
  useEffect(() => () => setLeaving(false), [here]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
      if (a.pathname + a.search !== location.pathname + location.search) setLeaving(true);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setLeaving(false), 10_000);
    return () => clearTimeout(t);
  }, [leaving]);

  return leaving ? <div data-loading role="status" className="load-bar"><span className="sr-only">Loading</span></div> : null;
}
