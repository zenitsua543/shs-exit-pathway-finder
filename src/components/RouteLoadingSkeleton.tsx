export function RouteLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading view"
      className="mx-auto min-h-[70svh] max-w-5xl px-4 pt-10 pb-12 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-xl space-y-3 text-center">
        <div className="mx-auto h-3.5 w-32 rounded-full bg-[#5C3A21]/10" />
        <div className="mx-auto h-8 w-3/4 rounded-2xl bg-[#5C3A21]/12" />
        <div className="mx-auto h-4 w-2/3 rounded-full bg-[#5C3A21]/8" />
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="h-44 rounded-3xl border border-[#5C3A21]/10 bg-[#FFFDF9]/80" />
        <div className="h-44 rounded-3xl border border-[#5C3A21]/10 bg-[#FFFDF9]/80" />
      </div>
    </div>
  );
}
