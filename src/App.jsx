
import { useEffect, useState } from "react"
import {
  useQuery,
  useQueryClient,
  useMutation,
} from "@tanstack/react-query"

import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "./api/products"

import { productQueries } from "./queries/productQueries"
import { productKeys } from "./queries/queryKeys"

import ProductGridSkeleton from "./components/ProductGridSkeleton"
import ErrorState from "./components/ErrorState"
import ProductDetails from "./components/ProductDetails"
import ReviewsWidget from "./components/ReviewsWidget"
import ReviewsErrorBoundary from "./components/ReviewsErrorBoundary"
import EmptyStatesGallery from "./components/empty-states/EmptyStatesGallery"
import useDelayedFlag from "./hooks/useDelayedFlag"
import useOnlineStatus from "./hooks/useOnlineStatus"

function App() {
  const getUrlValue = (name, fallback) =>
    new URLSearchParams(window.location.search).get(name) ?? fallback

  const [category, setCategory] = useState(() => getUrlValue("category", ""))
  const [page, setPage] = useState(() => Number(getUrlValue("page", "1")))
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [deletingId, setDeletingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [emptyTest, setEmptyTest] = useState(false)
  const [selectedProductId, setSelectedProductId] = useState(null)

  const queryClient = useQueryClient()
  const isOnline = useOnlineStatus()

  const limit = 8

  // REUSABLE PRODUCT QUERY OPTIONS
  const productListOptions = productQueries.list({
    category,
    page,
    limit,
    emptyTest,
  })

  const productQueryKey = productListOptions.queryKey

  // INVALIDATE PRODUCT QUERIES WITHOUT IMMEDIATE REFETCH
  async function invalidateProductQueries() {
    await queryClient.invalidateQueries({
      queryKey: productKeys.all,
      refetchType: "none",
    })
  }

  // UPDATE URL
  useEffect(() => {
    const url = new URL(window.location.href)

    if (category) {
      url.searchParams.set("category", category)
    } else {
      url.searchParams.delete("category")
    }

    url.searchParams.set("page", String(page))

    window.history.replaceState(null, "", url.toString())
  }, [category, page])

  // FETCH PRODUCTS
  const productsQuery = useQuery({
    ...productListOptions,
    placeholderData: (previousData) => previousData,
  })

  // FETCH CATEGORIES
  const categoriesQuery = useQuery(
    productQueries.categories()
  )

  const products = productsQuery.data?.products ?? []
  const categories = categoriesQuery.data ?? []

  const showDelayedLoading = useDelayedFlag(
    productsQuery.isPending,
    300
  )

  // ADD PRODUCT MUTATION
  const addProductMutation = useMutation({
    mutationFn: createProduct,

    onMutate: () => {
      setActionError(null)
    },

    onSuccess: async (newProduct) => {
      const localProduct = {
        ...newProduct,
        _localOnly: true,
      }

      queryClient.setQueryData(productQueryKey, (oldData) => {
        if (!oldData) return oldData

        return {
          ...oldData,
          products: [
            localProduct,
            ...oldData.products,
          ].slice(0, limit),
          total: oldData.total + 1,
        }
      })

      setTitle("")
      setPrice("")
      setActionError(null)

      await invalidateProductQueries()
    },

    onError: (error) => {
      setActionError(error.message)
    },
  })

  // DELETE PRODUCT MUTATION
  const deleteProductMutation = useMutation({
    mutationFn: (product) => {
      if (product._localOnly) {
        return Promise.resolve({ isDeleted: true })
      }

      return deleteProduct(product.id)
    },

    onMutate: async (product) => {
      await queryClient.cancelQueries({
        queryKey: productQueryKey,
      })

      const previousProducts =
        queryClient.getQueryData(productQueryKey)

      queryClient.setQueryData(productQueryKey, (oldData) => {
        if (!oldData) return oldData

        return {
          ...oldData,
          products: oldData.products.filter(
            (item) => item.id !== product.id
          ),
          total: Math.max(0, oldData.total - 1),
        }
      })

      setDeletingId(product.id)
      setActionError(null)

      return { previousProducts }
    },

    onError: (error, product, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(
          productQueryKey,
          context.previousProducts
        )
      }

      setActionError(error.message)
    },

    onSuccess: async () => {
      await invalidateProductQueries()
    },

    onSettled: () => {
      setDeletingId(null)
    },
  })

  // UPDATE PRODUCT MUTATION
  const updateProductMutation = useMutation({
    mutationFn: ({ id, updates }) => updateProduct(id, updates),

    onMutate: () => {
      setActionError(null)
    },

    onSuccess: async (updatedProduct, variables) => {
      // UPDATE THE CURRENT PRODUCT LIST CACHE
      queryClient.setQueryData(productQueryKey, (oldData) => {
        if (!oldData) return oldData

        return {
          ...oldData,
          products: oldData.products.map((product) =>
            product.id === variables.id
              ? { ...product, ...variables.updates }
              : product
          ),
        }
      })

      // UPDATE THE PRODUCT DETAILS CACHE
      queryClient.setQueryData(
        productKeys.detail(variables.id),
        (oldProduct) => ({
          ...(oldProduct ?? updatedProduct),
          ...variables.updates,
        })
      )

      setActionError(null)

      await invalidateProductQueries()
    },

    onError: (error) => {
      setActionError(error.message)
    },
  })

  // ADD PRODUCT HANDLER
  function handleAddProduct(event) {
    event.preventDefault()

    if (
      !title.trim() ||
      price === "" ||
      Number(price) < 0
    ) {
      return
    }

    addProductMutation.mutate({
      title: title.trim(),
      price: Number(price),
    })
  }

  // DELETE PRODUCT HANDLER
  function handleDelete(product) {
    deleteProductMutation.mutate(product)
  }

  // UPDATE PRODUCT HANDLER
  function handleUpdate(product) {
    if (product._localOnly) return

    const newTitle = window.prompt(
      "Enter new product name:",
      product.title
    )

    if (newTitle === null || !newTitle.trim()) return

    const newPrice = window.prompt(
      "Enter new product price:",
      String(product.price)
    )

    if (
      newPrice === null ||
      newPrice.trim() === "" ||
      !Number.isFinite(Number(newPrice)) ||
      Number(newPrice) < 0
    ) {
      return
    }

    updateProductMutation.mutate({
      id: product.id,
      updates: {
        title: newTitle.trim(),
        price: Number(newPrice),
      },
    })
  }

  // VIEW PRODUCT DETAILS
  function handleViewDetails(product) {
    if (product._localOnly) return

    setSelectedProductId(product.id)
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      {/* OFFLINE MESSAGE */}
      {!isOnline && (
        <div
          className="mb-6 rounded-lg bg-yellow-100 p-4 text-center text-yellow-800"
          role="status"
          aria-live="polite"
        >
          You're offline. Some information may be out of date.
        </div>
      )}

      <h1 className="mb-6 text-center text-3xl font-bold">
        Week 9 Mini Shop
      </h1>

      {/* ADD PRODUCT FORM */}
      <form
        onSubmit={handleAddProduct}
        className="mb-8 rounded-lg bg-white p-5 shadow"
      >
        <h2 className="mb-4 text-xl font-semibold">
          Add Product
        </h2>

        <div className="flex flex-wrap gap-3">
          <input
            className="rounded border p-2"
            placeholder="Product name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <input
            className="rounded border p-2"
            type="number"
            min="0"
            step="0.01"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={addProductMutation.isPending || !isOnline}
            className="rounded bg-green-600 px-4 py-2 text-white disabled:opacity-50"
          >
            {addProductMutation.isPending
              ? "Adding..."
              : "Add Product"}
          </button>
        </div>
      </form>

      {/* MUTATION ERROR */}
      {actionError && (
        <p
          className="mb-4 rounded bg-red-50 p-3 text-red-700"
          role="alert"
        >
          {actionError}
        </p>
      )}

      {/* ADD SUCCESS */}
      {addProductMutation.isSuccess && (
        <p
          className="mb-4 rounded bg-green-50 p-3 text-green-700"
          role="status"
        >
          Successfully added: {addProductMutation.data.title}
        </p>
      )}

      {/* UPDATE SUCCESS */}
      {updateProductMutation.isSuccess && (
        <p
          className="mb-4 rounded bg-teal-50 p-3 text-teal-800"
          role="status"
        >
          Product successfully updated.
        </p>
      )}

      {/* CATEGORY ERROR */}
      {categoriesQuery.isError && (
        <p
          className="mb-4 rounded bg-yellow-50 p-3 text-yellow-800"
          role="alert"
        >
          Products are available, but categories could not be loaded.
        </p>
      )}

      {/* CATEGORY FILTER */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="font-semibold">
          Category:
        </label>

        <select
          className="rounded border bg-white p-2"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(1)
            setSelectedProductId(null)
          }}
        >
          <option value="">All products</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setEmptyTest((previous) => !previous)
            setSelectedProductId(null)
          }}
          className="rounded bg-gray-700 px-4 py-2 text-white"
        >
          {emptyTest
            ? "Show Real Products"
            : "Test Empty Product State"}
        </button>
      </div>

      {/* LOADING STATE */}
      {productsQuery.isPending && (
        <>
          <ProductGridSkeleton />

          {showDelayedLoading && (
            <p
              className="mt-4 text-center text-gray-600"
              role="status"
              aria-live="polite"
            >
              Loading products...
            </p>
          )}
        </>
      )}

      {/* ERROR STATE */}
      {productsQuery.isError && !productsQuery.data && (
        <ErrorState
          message={productsQuery.error.message}
          onRetry={productsQuery.refetch}
        />
      )}

      {productsQuery.isError && productsQuery.data && (
        <div
          className="mb-4 rounded-lg bg-yellow-50 p-4"
          role="alert"
        >
          <p className="mb-3 text-yellow-800">
            Could not refresh products. Showing previously loaded products.
          </p>

          <button
            type="button"
            onClick={() => productsQuery.refetch()}
            disabled={!isOnline}
            className="rounded bg-yellow-700 px-4 py-2 text-white disabled:opacity-50"
          >
            Retry
          </button>
        </div>
      )}

      {/* REFRESHING STATE */}
      {productsQuery.isFetching && productsQuery.data && (
        <p
          className="mb-3 text-center text-gray-600"
          role="status"
          aria-live="polite"
        >
          Updating products...
        </p>
      )}

      {/* EMPTY STATE */}
      {productsQuery.isSuccess && products.length === 0 && (
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <h2 className="mb-2 text-xl font-semibold">
            No products found
          </h2>

          <p className="text-gray-600">
            There are no products available in this category.
          </p>
        </div>
      )}

      {/* PRODUCT GRID */}
      {products.length > 0 && (
        <>
          <div
            className={`grid grid-cols-1 gap-6 transition-opacity duration-300 sm:grid-cols-2 lg:grid-cols-4 ${
              productsQuery.isFetching
                ? "opacity-50"
                : "opacity-100"
            }`}
            aria-busy={productsQuery.isFetching}
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-lg bg-white p-4 shadow"
              >
                <img
                  src={
                    product.thumbnail ||
                    "https://placehold.co/300x200"
                  }
                  alt={product.title}
                  className="mb-3 h-40 w-full object-contain"
                />

                <h2 className="font-semibold">
                  {product.title}
                </h2>

                <p className="mt-2 font-bold text-green-700">
                  ${product.price}
                </p>

                {/* DELETE BUTTON */}
                <button
                  type="button"
                  onClick={() => handleDelete(product)}
                  disabled={
                    deletingId === product.id || !isOnline
                  }
                  className="mt-3 rounded-lg bg-gray-700 px-3 py-2 text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingId === product.id
                    ? "Deleting..."
                    : "Delete"}
                </button>

                {/* UPDATE BUTTON */}
                <button
                  type="button"
                  onClick={() => handleUpdate(product)}
                  disabled={
                    updateProductMutation.isPending ||
                    !isOnline ||
                    Boolean(product._localOnly)
                  }
                  className="mt-3 ml-2 rounded-lg bg-indigo-700 px-3 py-2 text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updateProductMutation.isPending
                    ? "Updating..."
                    : "Update"}
                </button>

                {/* VIEW DETAILS BUTTON */}
                <button
                  type="button"
                  onClick={() => handleViewDetails(product)}
                  disabled={Boolean(product._localOnly)}
                  title={
                    product._localOnly
                      ? "Details are unavailable for locally created products"
                      : "View product details"
                  }
                  className="mt-3 ml-2 cursor-pointer rounded-lg bg-teal-700 px-3 py-2 text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>

          {/* PRODUCT DETAILS AND QUERY DEDUPLICATION */}
          {selectedProductId !== null && (
            <div className="mt-8 rounded-lg bg-gray-200 p-5">
              <h2 className="mb-4 text-2xl font-bold">
                Product Details
              </h2>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <ProductDetails
                  id={selectedProductId}
                  title="Product Details - First View"
                />

                <ProductDetails
                  id={selectedProductId}
                  title="Product Details - Second View"
                />
              </div>

              <button
                type="button"
                onClick={() => setSelectedProductId(null)}
                className="mt-4 rounded bg-gray-700 px-4 py-2 text-white"
              >
                Close Details
              </button>
            </div>
          )}

          {/* PAGINATION */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>

            <span>Page {page}</span>

            <button
              type="button"
              className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
              disabled={products.length < limit}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* EMPTY STATES GALLERY */}
      <EmptyStatesGallery />

      {/* REVIEWS */}
      <ReviewsErrorBoundary>
        <ReviewsWidget />
      </ReviewsErrorBoundary>
    </div>
  )
}

export default App
