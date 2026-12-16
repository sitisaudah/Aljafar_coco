"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchOwnAddresses } from "@/features/customers/services/address-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export const addressesQueryOptions = queryOptions({
  queryKey: queryKeys.addresses.list(),
  queryFn: fetchOwnAddresses,
});

export function useAddressesQuery(enabled = true) {
  return useQuery({ ...addressesQueryOptions, enabled });
}
