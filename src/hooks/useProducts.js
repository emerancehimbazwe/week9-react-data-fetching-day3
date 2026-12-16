
import { useQuery } from "@tanstack/react-query"
import { productQueries } from "../queries/productQueries"

export function useProduct(id) {
  return useQuery(productQueries.detail(id))
}
