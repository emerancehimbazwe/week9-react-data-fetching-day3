function AllOrdersDelivered() {
  return (
    <div className="rounded-lg bg-white p-8 text-center shadow">
      <h2 className="mb-3 text-2xl font-semibold text-green-700">
        All orders delivered!
      </h2>

      <p className="text-gray-600">
        Great news! You have no pending orders.
      </p>
    </div>
  )
}

export default AllOrdersDelivered