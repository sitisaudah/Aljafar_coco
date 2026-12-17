"use client";

import { useQuery } from "@tanstack/react-query";

import {
  fetchAdminCategories,
  fetchAdminInventory,
  fetchAdminInventoryLogs,
  fetchAdminProducts,
} from "@/features/admin/services/admin-catalog-service";
import {
  fetchAdminArticles,
  fetchAdminReviews,
} from "@/features/admin/services/admin-content-service";
import {
  fetchAdminDashboard,
  fetchSalesReport,
} from "@/features/admin/services/admin-dashboard-service";
import {
  fetchAdminCustomerOrders,
  fetchAdminCustomers,
  fetchAdminOrders,
  fetchAdminPayments,
} from "@/features/admin/services/admin-sales-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export function useAdminDashboardQuery() {
  return useQuery({
    queryKey: queryKeys.admin.dashboard(),
    queryFn: fetchAdminDashboard,
  });
}

export function useAdminCategoriesQuery() {
  return useQuery({
    queryKey: queryKeys.admin.categories(),
    queryFn: fetchAdminCategories,
  });
}

export function useAdminProductsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.products(),
    queryFn: fetchAdminProducts,
  });
}

export function useAdminInventoryQuery() {
  return useQuery({
    queryKey: queryKeys.admin.inventory(),
    queryFn: fetchAdminInventory,
  });
}

export function useAdminInventoryLogsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.inventoryLogs(),
    queryFn: fetchAdminInventoryLogs,
  });
}

export function useAdminOrdersQuery() {
  return useQuery({
    queryKey: queryKeys.admin.orders(),
    queryFn: fetchAdminOrders,
  });
}

export function useAdminPaymentsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.payments(),
    queryFn: fetchAdminPayments,
  });
}

export function useAdminCustomersQuery() {
  return useQuery({
    queryKey: queryKeys.admin.customers(),
    queryFn: fetchAdminCustomers,
  });
}

export function useAdminCustomerOrdersQuery(userId: string | null) {
  return useQuery({
    queryKey: queryKeys.admin.customerOrders(userId ?? ""),
    queryFn: () => fetchAdminCustomerOrders(userId!),
    enabled: Boolean(userId),
  });
}

export function useAdminReviewsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.reviews(),
    queryFn: fetchAdminReviews,
  });
}

export function useAdminArticlesQuery() {
  return useQuery({
    queryKey: queryKeys.admin.articles(),
    queryFn: fetchAdminArticles,
  });
}

export function useAdminSalesReportQuery(from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.admin.reports(from, to),
    queryFn: () => fetchSalesReport({ from, to }),
    enabled: Boolean(from && to),
  });
}
