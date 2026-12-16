
function ProductDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading product details">
      <span className="sr-only">Loading product details...</span>

      <div
        aria-hidden="true"
        className="motion-safe:animate-pulse rounded-lg bg-white p-6 shadow"
      >
        <div className="mb-6 h-64 w-full rounded bg-gray-200" />

        <div className="mb-4 h-7 w-2/3 rounded bg-gray-200" />

        <div className="mb-3 h-4 w-full rounded bg-gray-200" />

        <div className="mb-3 h-4 w-5/6 rounded bg-gray-200" />

        <div className="mb-6 h-6 w-1/4 rounded bg-gray-200" />

        <div className="h-10 w-32 rounded bg-gray-200" />
      </div>
    </div>
  )
}

export default ProductDetailsSkeleton
