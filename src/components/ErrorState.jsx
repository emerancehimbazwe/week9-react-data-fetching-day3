
function ErrorState({ message, onRetry }) {
  const friendlyMessage = message?.includes("Network Error")
    ? "We couldn't connect to the server. Please check your internet connection and try again."
    : message?.includes("500")
      ? "Our server encountered a problem. Please try again."
      : "We couldn't load the products. Please try again."

  return (
    <div
      role="alert"
      className="mx-auto max-w-md rounded-lg bg-red-50 p-6 text-center shadow"
    >
      <h2 className="mb-2 text-xl font-semibold text-red-700">
        Something went wrong
      </h2>

      <p className="mb-4 text-red-600">{friendlyMessage}</p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded bg-red-600 px-5 py-2 text-white hover:bg-red-700"
        >
          Try Again
        </button>
      )}
    </div>
  )
}

export default ErrorState
