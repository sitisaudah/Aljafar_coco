import {
  QueryClient,
  defaultShouldDehydrateQuery,
  isServer,
} from "@tanstack/react-query";

const DEFAULT_STALE_TIME = 60 * 1000; // 1 menit

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // staleTime > 0 mencegah refetch langsung setelah hidrasi dari SSR.
        staleTime: DEFAULT_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: 1,
      },
      dehydrate: {
        // Ikut sertakan query yang masih pending (streaming SSR).
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Server: selalu buat QueryClient baru per request.
 * Browser: gunakan singleton agar cache tidak hilang saat re-render/suspend.
 */
export function getQueryClient() {
  if (isServer) {
    return makeQueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }

  return browserQueryClient;
}
