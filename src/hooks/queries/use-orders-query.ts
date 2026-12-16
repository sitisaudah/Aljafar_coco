"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import {
  fetchOwnOrderDetail,
  fetchOwnOrders,
} from "@/features/orders/services/order-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export const ordersQueryOptions = queryOptions({
  queryKey: queryKeys.orders.list(),
  queryFn: () => fetchOwnOrders(),
});

export function orderDetailQueryOptions(orderId: string) {
  return queryOptions({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => fetchOwnOrderDetail(orderId),
    enabled: Boolean(orderId),
  });
}

export function useOrdersQuery(enabled = true) {
  return useQuery({ ...ordersQueryOptions, enabled });
}

export function useOrderDetailQuery(orderId: string, enabled = true) {
  return useQuery({ ...orderDetailQueryOptions(orderId), enabled });
}
