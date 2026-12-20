import { QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api'

export const queryClient = new QueryClient({
  // If any request says 401 (e.g. the 8-hour login expired), forget the current user.
  // RequireAuth then sends the user to the login page.
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        queryClient.setQueryData(['me'], null)
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000, // data counts as fresh for 30s before refetching
      retry: (failureCount, error) =>
        // Don't retry answers that won't change (not logged in, not allowed, not found, invalid).
        !(error instanceof ApiError && error.status < 500) && failureCount < 1,
      refetchOnWindowFocus: false,
    },
  },
})
