function EmptyCart() {
  return (
    <div className="rounded-lg bg-white p-8 text-center shadow">
      <h2 className="mb-3 text-2xl font-semibold">
        Your cart is empty
      </h2>

      <p className="text-gray-600">
        You haven't added any products to your cart yet.
        Browse our products and add your favorites.
      </p>
    </div>
  )
}

export default EmptyCart