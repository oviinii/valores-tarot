export default function Loading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-16 border-b border-line" />
      <div className="mx-auto max-w-[1280px] animate-pulse space-y-4 px-4 py-6 lg:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
          <div className="col-span-2 h-28 rounded-2xl bg-white/5" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white/5" />
          ))}
        </div>
        <div className="h-24 rounded-2xl bg-white/5" />
        <div className="h-44 rounded-2xl bg-white/5" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-36 rounded-2xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}
