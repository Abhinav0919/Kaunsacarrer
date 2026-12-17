import Link from "next/link";

export function Logo({ small }: { small?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 font-display font-extrabold ${small ? "text-xl" : "text-[21px]"}`}>
      <span className="grid place-items-center w-[34px] h-[34px] rounded-[10px] bg-ink">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M12 3v18M5 7h11l3 3-3 3H5z" />
        </svg>
      </span>
      <span>Kaunsa<span className="text-brand">Career</span></span>
    </Link>
  );
}
