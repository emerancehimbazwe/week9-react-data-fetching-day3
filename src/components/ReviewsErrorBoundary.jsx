import { ErrorBoundary } from "react-error-boundary"

function ReviewsErrorFallback({ resetErrorBoundary }) {
  return (
    <div className="mt-8 rounded-lg bg-red-50 p-5 shadow">
      <h2 className="mb-2 text-xl font-semibold text-red-700">
        Reviews could not be displayed
      </h2>

      <p className="mb-3 text-red-600">
        The Reviews widget encountered an error.
      </p>

      <button
        onClick={resetErrorBoundary}
        className="rounded bg-red-600 px-4 py-2 text-white"
      >
        Try Again
      </button>
    </div>
  )
}

function ReviewsErrorBoundary({ children }) {
  return (
    <ErrorBoundary FallbackComponent={ReviewsErrorFallback}>
      {children}
    </ErrorBoundary>
  )
}

export default ReviewsErrorBoundary