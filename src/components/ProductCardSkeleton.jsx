
function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="motion-safe:animate-pulse rounded-lg bg-white p-4 shadow"
    >
      <div className="mb-3 h-40 w-full rounded bg-gray-200" />

      <div className="mb-3 h-4 w-3/4 rounded bg-gray-200" />

      <div className="mt-2 h-5 w-1/3 rounded bg-gray-200" />

      <div className="mt-3 h-10 w-24 rounded bg-gray-200" />
    </div>
  )
}

export default ProductCardSkeleton
