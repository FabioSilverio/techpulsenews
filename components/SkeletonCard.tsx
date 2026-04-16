export function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-2xl overflow-hidden border border-[#1E1E35] bg-[#10101C]">
      <div className="skeleton h-48 w-full" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-3 rounded-full w-1/4" />
        <div className="skeleton h-4 rounded w-full" />
        <div className="skeleton h-4 rounded w-5/6" />
        <div className="skeleton h-3 rounded w-2/3" />
        <div className="flex gap-2 pt-1">
          <div className="skeleton h-9 rounded-xl flex-1" />
          <div className="skeleton h-9 w-9 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
