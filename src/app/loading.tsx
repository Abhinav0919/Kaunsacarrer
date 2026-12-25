/** Shown the moment a link is tapped, while the page loads. */
export default function Loading() {
  return (
    <div data-loading role="status">
      <span className="sr-only">Loading</span>
      <div className="load-bar" aria-hidden="true" />
      <div className="bg-sky-tint px-4 sm:px-8 lg:px-12 py-12 sm:py-16" aria-hidden="true">
        <div className="max-w-[1100px] mx-auto grid gap-4">
          <div className="h-4 w-32 rounded bg-white" /><div className="h-12 w-full max-w-[460px] rounded-xl bg-white" /><div className="h-5 w-full max-w-[600px] rounded bg-white" />
        </div>
      </div>
      <div className="px-4 sm:px-8 lg:px-12 py-8" aria-hidden="true">
        <div className="max-w-[1100px] mx-auto grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-40 rounded-3xl bg-soft" />)}</div>
      </div>
    </div>
  );
}
