"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createOwnAddress,
  deleteOwnAddress,
  updateOwnAddress,
} from "@/features/customers/services/address-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";
import type { AddressInsert, AddressUpdate } from "@/types/database.types";

export function useCreateAddressMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Omit<AddressInsert, "user_id">) =>
      createOwnAddress(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.addresses.all,
      });
    },
  });
}

export function useUpdateAddressMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Omit<AddressUpdate, "user_id" | "id">;
    }) => updateOwnAddress(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.addresses.all,
      });
    },
  });
}

export function useDeleteAddressMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteOwnAddress(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.addresses.all,
      });
    },
  });
}
