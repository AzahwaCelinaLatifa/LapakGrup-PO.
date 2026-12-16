export default function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-xl border-2 border-ink bg-white p-3.5 shadow-[4px_4px_0px_#18181B]">
      <div className="aspect-square w-full animate-pulse rounded-lg bg-ink/10" />
      <div className="mt-4 h-4 w-1/2 animate-pulse bg-ink/10" />
      <div className="mt-3 h-5 w-5/6 animate-pulse bg-ink/10" />
      <div className="mt-4 h-20 animate-pulse rounded-lg bg-ink/10" />
      <div className="mt-4 h-10 w-full animate-pulse bg-ink/10" />
    </div>
  );
}
