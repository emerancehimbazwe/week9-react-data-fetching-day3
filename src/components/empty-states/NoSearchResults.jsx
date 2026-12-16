function NoSearchResults({ searchTerm }) {
  return (
    <div className="rounded-lg bg-white p-8 text-center shadow">
      <h2 className="mb-3 text-2xl font-semibold">
        No results found
      </h2>

      <p className="text-gray-600">
        No products match "{searchTerm}". Try another search term.
      </p>
    </div>
  )
}

export default NoSearchResults