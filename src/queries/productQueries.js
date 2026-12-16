
import {
  queryOptions,
} from "@tanstack/react-query"

import {
  fetchProducts,
  fetchProduct,
  fetchProductsByCategory,
  fetchCategories,
} from "../api/products"

import {
  productKeys,
  categoryKeys,
} from "./queryKeys"

export const productQueries = {
  list: ({ category = "", page = 1, limit = 8, emptyTest = false }) =>
    queryOptions({
      queryKey: productKeys.list({
        category,
        page,
        limit,
        emptyTest,
      }),

      queryFn: ({ signal }) => {
        if (emptyTest) {
          return Promise.resolve({
            products: [],
            total: 0,
          })
        }

        const skip = (page - 1) * limit

        return category
          ? fetchProductsByCategory(category, {
              limit,
              skip,
              signal,
            })
          : fetchProducts({
              limit,
              skip,
              signal,
            })
      },
    }),

  detail: (id) =>
    queryOptions({
      queryKey: productKeys.detail(id),
      queryFn: ({ signal }) => fetchProduct(id, { signal }),
      enabled: id != null,
    }),

  related: (category) =>
    queryOptions({
      queryKey: productKeys.related(category),
      queryFn: ({ signal }) =>
        fetchProductsByCategory(category, {
          limit: 5,
          skip: 0,
          signal,
        }),
      enabled: Boolean(category),
    }),

  categories: () =>
    queryOptions({
      queryKey: categoryKeys.all,
      queryFn: ({ signal }) => fetchCategories({ signal }),
    }),
}
