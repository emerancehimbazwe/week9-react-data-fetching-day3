
import ProductCardSkeleton from "./ProductCardSkeleton"

function ProductGridSkeleton({ count = 8 }) {
  return (
    <div role="status" aria-label="Loading products">
      <span className="sr-only">Loading products...</span>

      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        {Array.from({ length: count }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  )
}

export default ProductGridSkeleton
