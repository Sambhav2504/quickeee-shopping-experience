export function ProductSkeleton() {
  return (
    <div className="animate-pulse space-y-3" aria-hidden="true">
      <div className="aspect-[4/5] w-full bg-[#E8E6E0]" />
      <div className="space-y-2">
        <div className="h-3 w-1/3 bg-[#E8E6E0]" />
        <div className="h-4 w-4/5 bg-[#E8E6E0]" />
        <div className="h-4 w-1/2 bg-[#E8E6E0]" />
      </div>
      <div className="h-11 w-full bg-[#E8E6E0]" />
    </div>
  );
}
