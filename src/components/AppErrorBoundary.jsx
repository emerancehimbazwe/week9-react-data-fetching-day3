import { ErrorBoundary } from "react-error-boundary"

function AppErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 p-8">
      <h1 className="mb-3 text-2xl font-bold text-red-700">
        Application Error
      </h1>

      <p className="mb-4 text-red-600">
        {error.message}
      </p>

      <button
        onClick={resetErrorBoundary}
        className="rounded bg-red-600 px-5 py-2 text-white hover:bg-red-700"
      >
        Try Again
      </button>
    </div>
  )
}

function AppErrorBoundary({ children }) {
  return (
    <ErrorBoundary FallbackComponent={AppErrorFallback}>
      {children}
    </ErrorBoundary>
  )
}

export default AppErrorBoundary