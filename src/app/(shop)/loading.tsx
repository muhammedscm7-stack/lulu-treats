export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="h-8 w-40 animate-pulse rounded-full bg-blush" />
      <div className="mt-6 h-16 max-w-xl animate-pulse rounded-3xl bg-white" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse rounded-[1.7rem] bg-blush/70" />
        ))}
      </div>
    </div>
  );
}
