import { LoaderCircleIcon } from 'lucide-react';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';

function Loading() {
  return (
    <div className="h-screen w-screen flex items-center justify-center">
      <LoaderCircleIcon className="animate-spin size-8" />
    </div>
  );
}

function ErrorFallback({ error }: FallbackProps) {
  return (
    <div className="h-screen w-screen flex items-center justify-center">
      <div>
        <p className="text-lg font-bold text-red-500">Something went wrong</p>
        {error instanceof Error ? (
          <p>{error.message}</p>
        ) : (
          <p>{String(error)}</p>
        )}
      </div>
    </div>
  );
}

const App = lazy(() => import('./app'));

function main() {
  const root = document.getElementById('root');

  if (!root) {
    throw new Error('no root element');
  }

  createRoot(root).render(
    <StrictMode>
      <ErrorBoundary FallbackComponent={ErrorFallback}>
        <Suspense fallback={<Loading />}>
          <App />
        </Suspense>
      </ErrorBoundary>
    </StrictMode>,
  );
}

main();
