# Day 3: TanStack Query (React Query)

## 1. Introduction

TanStack Query is a React library used to manage server state. It simplifies fetching, caching, synchronizing, updating, and managing data from APIs.

It reduces the amount of manual state management required when working with server data.

## 2. Client State vs Server State

### Client State

Client state is information managed inside the React application.

Examples:
- Selected category.
- Current page number.
- Form input values.
- Selected product ID.

Client state is commonly managed using React `useState`.

### Server State

Server state is information stored and managed by an external server or API.

Examples:
- Products.
- Product details.
- Categories.
- Reviews.

TanStack Query manages server state by providing caching, background refetching, request deduplication, and error handling.

## 3. Installing and Configuring TanStack Query

The following packages were installed:

```bash
npm install @tanstack/react-query
npm install -D @tanstack/react-query-devtools
```

The application was configured using:

- `QueryClient`
- `QueryClientProvider`
- `ReactQueryDevtools`

The QueryClient provides default query settings, including:

- `staleTime: 30000`
- `retry: 2`

The QueryClientProvider makes the query client available throughout the React application.

React Query Devtools helps inspect queries, cached data, and query states during development.

## 4. Fetching Data with useQuery

The `useQuery` hook is used to fetch and manage server data.

It requires:
- A query key.
- A query function.

Example:

```jsx
const productsQuery = useQuery({
  queryKey: ["products"],
  queryFn: fetchProducts,
})
```

The query key identifies the cached data, while the query function retrieves data from the API.

In this project, reusable query functions were organized in:

- `src/api/products.js`
- `src/queries/productQueries.js`
- `src/queries/queryKeys.js`

## 5. Query Keys and Query Functions

Query keys uniquely identify queries in the TanStack Query cache.

This project uses a query-key factory to organize product queries.

Examples:

```jsx
export const productKeys = {
  all: ["products"],

  lists: () => [...productKeys.all, "list"],

  list: (filters) => [
    ...productKeys.lists(),
    filters,
  ],

  details: () => [...productKeys.all, "detail"],

  detail: (id) => [
    ...productKeys.details(),
    id,
  ],
}
```

Query keys can contain variables such as:
- Category.
- Page number.
- Product ID.
- Page size.

When these values change, TanStack Query identifies a different query and manages its cache separately.

## 6. Query States

TanStack Query provides different states for managing requests.

| State | Meaning |
|---|---|
| `isPending` | The query has no data yet. |
| `isFetching` | A request is currently running. |
| `isError` | The request failed. |
| `isSuccess` | The query completed successfully. |
| `data` | The returned data. |
| `error` | The error information. |
| `isLoading` | The first fetch is in progress. |

### Status vs Fetch Status

**Status** describes the state of the query result.

Examples:
- Pending.
- Success.
- Error.

**Fetch status** describes whether the query function is currently running.

Examples:
- Fetching.
- Paused.
- Idle.

This distinction helps display initial loading states separately from background refreshing states.

## 7. Query Variables and Request Cancellation

Query variables should be included in query keys whenever they affect the returned data.

For example, changing a category or page creates a different query key.

TanStack Query also provides an `AbortSignal` to query functions.

Example:

```jsx
queryFn: ({ signal }) => fetchProducts({
  limit: 8,
  skip: 0,
  signal,
})
```

The signal is passed to Axios so unnecessary requests can be cancelled when appropriate.

## 8. Dependent Queries

Dependent queries are queries that wait for another query to provide the information they need.

In this project, related products depend on the category returned by the product details query.

Example:

```jsx
const relatedQuery = useQuery(
  productQueries.related(product?.category)
)
```

The query uses `enabled` to wait until the category is available.

This prevents the related-products request from running before the required information exists.

## 9. Parallel Queries

Parallel queries allow independent requests to run at the same time.

In this project, products and categories are fetched independently:

```jsx
const productsQuery = useQuery(productListOptions)

const categoriesQuery = useQuery(
  productQueries.categories()
)
```

This allows both requests to execute without waiting for each other.

## 10. Request Deduplication

TanStack Query can share the same cached request between components when they use the same query key.

In this project, the same product is displayed in two ProductDetails components.

Both components use the same product ID and query key.

This demonstrates request deduplication and shared cached data.

## 11. Caching and Background Fetching

TanStack Query stores previously fetched data in its cache.

The project uses:

```jsx
staleTime: 30000
```

This means data is considered fresh for 30 seconds.

Cached data can be reused when the same query is requested again.

Background fetching allows the application to refresh data while previously loaded information remains available.

The project also uses `placeholderData` to keep previously loaded product data visible while a new query is loading.

## 12. Mutations: Create, Update and Delete

Mutations are used to perform operations that change server data.

This project implements three mutations using `useMutation`.

### Create Product

The create mutation sends a POST request to DummyJSON.

```jsx
const addProductMutation = useMutation({
  mutationFn: createProduct,
})
```

After successful creation, `setQueryData` updates the product list cache.

### Update Product

The update mutation sends a PUT request to DummyJSON.

```jsx
const updateProductMutation = useMutation({
  mutationFn: ({ id, updates }) =>
    updateProduct(id, updates),
})
```

After a successful update:
- The product list cache is updated.
- The individual product details cache is updated.
- The interface displays the updated information.

### Delete Product

The delete mutation sends a DELETE request to DummyJSON.

The project uses an optimistic cache update to remove the product immediately.

If the request fails, the previous cached data is restored.

### DummyJSON Note

DummyJSON simulates create, update, and delete operations. These changes are not permanently saved on its server.

The project uses `setQueryData` to display the simulated changes immediately in the application.

## 13. Cache Management

TanStack Query provides different methods for managing cached data.

### setQueryData

`setQueryData` directly updates cached data.

It is used in this project after create, update, and delete operations.

### invalidateQueries

`invalidateQueries` marks matching queries as stale and allows them to refetch when appropriate.

Example:

```jsx
queryClient.invalidateQueries({
  queryKey: ["products"],
})
```

For a persistent API, invalidating the products query after a successful mutation is a useful way to retrieve the latest server data.

In this project, `setQueryData` is used to display DummyJSON's simulated changes without immediately refetching the original server data.

## 14. Custom Hooks and Reusable Query Options

Custom hooks help organize reusable application logic.

This project includes:

- `useProduct`
- `useDelayedFlag`
- `useOnlineStatus`

Reusable query options are organized in `productQueries.js`.

The query-key factory is organized in `queryKeys.js`.

This improves code organization and reduces duplication.

## 15. Additional TanStack Query Features

TanStack Query also provides other useful features:

### select

The `select` option transforms or selects data returned by a query without changing the original cached response.

### useQueries

The `useQueries` hook manages multiple queries dynamically.

These features are useful when an application needs transformed data or multiple queries based on a changing list of items.

## 16. TanStack Query vs SWR

Both TanStack Query and SWR are React libraries for managing server state.

| Feature | TanStack Query | SWR |
|---|---|---|
| Data fetching | Supported | Supported |
| Caching | Supported | Supported |
| Background revalidation | Supported | Supported |
| Mutations | useMutation | useSWRMutation |
| Query invalidation | invalidateQueries | mutate |
| Devtools | Available | No official equivalent built into the core library |
| Query management | Advanced query management | Simpler data-fetching approach |

TanStack Query provides more extensive tools for managing queries, mutations, caching, and server state.

SWR provides a simpler approach to data fetching and revalidation.

## 17. Fetching Code Line Count

The following comparison measures all JavaScript and JSX source lines in the Day 2 and Day 3 projects.

| Version | Source lines |
|---|---:|
| Before TanStack Query (Day 2) | 682 |
| After TanStack Query (Day 3) | 982 |

**Difference:** 300 additional source lines.

These figures represent total JavaScript and JSX source lines, not only data-fetching code.

Day 3 includes additional TanStack Query implementation, reusable query functions, query keys, mutations, caching, and supporting features.

TanStack Query provides built-in caching, request deduplication, retries, background fetching, and query management, reducing the need to manually manage server state.

## 18. Conclusion

Day 3 demonstrates how TanStack Query can simplify server-state management in a React application.

The project implements data fetching, caching, query keys, loading and error states, dependent queries, parallel queries, request deduplication, and create, update, and delete mutations.

It also demonstrates cache updates, custom hooks, reusable query options, and the differences between TanStack Query and SWR.

The implementation uses DummyJSON as the product API and React Query Devtools for inspecting query behavior.