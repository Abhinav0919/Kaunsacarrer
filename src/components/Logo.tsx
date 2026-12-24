import Link from "next/link";

/** `onBlue` is the version for the blue top bar. */
export function Logo({ onBlue, onClick }: { onBlue?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className={`logo flex items-center gap-2.5 font-display text-[19px] font-extrabold sm:text-[21px] ${onBlue ? "on-blue" : ""}`}>
      <span className={`grid h-[34px] w-[34px] flex-none place-items-center rounded-[10px] ${onBlue ? "bg-white" : "bg-ink"}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={onBlue ? "#0a0a0a" : "#60a5fa"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v18" /><path className="logo-sign" d="M5 7h11l3 3-3 3H5z" />
        </svg>
      </span>
      <span>Kaunsa<span className={onBlue ? "" : "text-brand"}>Career</span></span>
    </Link>
  );
}
