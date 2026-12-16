import { useState } from "react"

function ReviewsWidget() {
  const [crash, setCrash] = useState(false)

  if (crash) {
    throw new Error("boom")
  }

  return (
    <div className="mt-8 rounded-lg bg-white p-5 shadow">
      <h2 className="mb-4 text-xl font-semibold">Reviews</h2>

      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={crash}
          onChange={(e) => setCrash(e.target.checked)}
        />
        Test Reviews Error Boundary
      </label>

      <p className="mt-3 text-gray-600">
        Product reviews will appear here.
      </p>
    </div>
  )
}

export default ReviewsWidget