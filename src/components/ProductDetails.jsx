
import { useQuery } from "@tanstack/react-query"
import { useProduct } from "../hooks/useProducts"
import { productQueries } from "../queries/productQueries"

function ProductDetails({ id, title }) {
  const {
    data: product,
    isPending,
    isError,
    error,
    isFetching,
  } = useProduct(id)

  // Dependent query: waits until the product category is available.
  const relatedQuery = useQuery(
    productQueries.related(product?.category)
  )

  if (isPending) {
    return (
      <div className="rounded-lg bg-white p-4 shadow">
        Loading product details...
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-700">
        {error.message}
      </div>
    )
  }

  const relatedProducts = (relatedQuery.data?.products ?? []).filter(
    (item) => item.id !== product.id
  )

  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <h3 className="mb-3 text-lg font-semibold">{title}</h3>

      {isFetching && (
        <p className="text-sm text-gray-500">Refreshing...</p>
      )}

      <img
        src={product.thumbnail}
        alt={product.title}
        className="mb-3 h-40 w-full object-contain"
      />

      <h4 className="font-semibold">{product.title}</h4>

      <p className="mt-2 font-bold text-green-700">
        ${product.price}
      </p>

      <p className="mt-2 text-gray-600">
        {product.description}
      </p>

      <p className="mt-2 text-sm text-gray-500">
        Category: {product.category}
      </p>

      <div className="mt-5 border-t pt-4">
        <h4 className="mb-3 font-semibold">Related Products</h4>

        {relatedQuery.isPending && (
          <p className="text-gray-500">
            Loading related products...
          </p>
        )}

        {relatedQuery.isError && (
          <p className="text-red-600">
            Could not load related products.
          </p>
        )}

        {relatedQuery.isSuccess && relatedProducts.length === 0 && (
          <p className="text-gray-500">
            No related products found.
          </p>
        )}

        {relatedProducts.map((item) => (
          <div
            key={item.id}
            className="mb-2 rounded bg-gray-50 p-3"
          >
            <p className="font-medium">{item.title}</p>
            <p className="text-sm text-green-700">${item.price}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ProductDetails
