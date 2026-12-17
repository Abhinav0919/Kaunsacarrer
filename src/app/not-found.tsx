import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] grid place-items-center px-4 text-center">
      <div className="grid gap-4 justify-items-center">
        <p className="font-display font-extrabold text-7xl text-coral">404</p>
        <h1 className="text-3xl font-extrabold">This page took a different branch</h1>
        <p className="text-muted">The page you wanted isn&apos;t here. Try the predictor or go home.</p>
        <div className="flex gap-2.5"><Link href="/" className="btn-dark">Go home</Link><Link href="/predictor" className="btn-sun">Predict my college</Link></div>
      </div>
    </div>
  );
}
