import { useState } from "react"
import EmptyCart from "./EmptyCart"
import NoSearchResults from "./NoSearchResults"
import AllOrdersDelivered from "./AllOrdersDelivered"

function EmptyStatesGallery() {
  const [searchTerm, setSearchTerm] = useState("")

  return (
    <section className="mt-8 space-y-6">
      <h2 className="text-2xl font-bold">Empty States Gallery</h2>

      <div>
        <h3 className="mb-3 text-lg font-semibold">
          1. First-use Empty Cart
        </h3>
        <EmptyCart />
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold">
          2. No-Results Search
        </h3>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Enter a search term"
          className="mb-3 w-full rounded border p-2"
        />

        {searchTerm.trim() && (
          <NoSearchResults searchTerm={searchTerm} />
        )}
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold">
          3. All Orders Delivered
        </h3>
        <AllOrdersDelivered />
      </div>
    </section>
  )
}

export default EmptyStatesGallery