/* eslint-disable react/prop-types */
export const Skeleton = ({ className = "" }) => <div className={`skeleton ${className}`} aria-hidden="true" />;

export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[5/4] w-full rounded-2xl" />
      <Skeleton className="mt-4 h-3 w-1/3 rounded-full" />
      <Skeleton className="mt-2 h-5 w-4/5 rounded-full" />
      <Skeleton className="mt-2 h-4 w-1/4 rounded-full" />
    </div>
  );
}

export const ProductGridSkeleton = ({ count = 8, className = "grid grid-cols-2 gap-4 lg:grid-cols-4" }) => (
  <div className={className}>
    {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
  </div>
);
