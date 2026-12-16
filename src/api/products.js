
import { api } from "./client"

// 1. Fetch all products
export async function fetchProducts({ limit = 12, skip = 0, signal } = {}) {
  const { data } = await api.get("/products", {
    params: { limit, skip },
    signal,
  })
  return data
}

// 2. Fetch one product by ID
export async function fetchProduct(id, { signal } = {}) {
  const { data } = await api.get(`/products/${id}`, { signal })
  return data
}

// 3. Fetch all categories
export async function fetchCategories({ signal } = {}) {
  const { data } = await api.get("/products/category-list", { signal })
  return data
}

// 4. Fetch products by category
export async function fetchProductsByCategory(
  category,
  { limit = 12, skip = 0, signal } = {}
) {
  const { data } = await api.get(
    `/products/category/${encodeURIComponent(category)}`,
    { params: { limit, skip }, signal }
  )
  return data
}

// 5. Search products
export async function searchProducts(
  query,
  { limit = 12, skip = 0, signal } = {}
) {
  const { data } = await api.get("/products/search", {
    params: { q: query, limit, skip },
    signal,
  })
  return data
}

// 6. Create a product
export async function createProduct(product) {
  const { data } = await api.post("/products/add", product)
  return data
}

// 7. Delete a product
export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`)
  return data
}

// 8. Update a product
export async function updateProduct(id, updates) {
  const { data } = await api.put(`/products/${id}`, updates)
  return data
}
