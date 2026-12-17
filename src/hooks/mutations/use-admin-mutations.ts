"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  adjustAdminStock,
  createAdminCategory,
  deleteAdminProduct,
  deleteAdminProductImage,
  deleteAdminVariant,
  saveAdminProduct,
  saveAdminVariant,
  uploadAdminProductImage,
} from "@/features/admin/services/admin-catalog-service";
import {
  deleteAdminArticle,
  deleteAdminReview,
  saveAdminArticle,
  setAdminReviewPublished,
} from "@/features/admin/services/admin-content-service";
import {
  updateAdminOrderAndShipment,
  verifyAdminPayment,
} from "@/features/admin/services/admin-sales-service";
import { queryKeys } from "@/lib/tanstack-query/query-keys";

export function useCreateAdminCategoryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAdminCategory,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.categories() }),
        qc.invalidateQueries({ queryKey: queryKeys.categories.all }),
      ]);
    },
  });
}

export function useSaveAdminProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: saveAdminProduct,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.products() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.inventory() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.dashboard() }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useDeleteAdminProductMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminProduct,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.products() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.inventory() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.dashboard() }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useUploadProductImageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: uploadAdminProductImage,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.products() }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useDeleteProductImageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminProductImage,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.products() }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useSaveAdminVariantMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: saveAdminVariant,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.products() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.inventory() }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useDeleteAdminVariantMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminVariant,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.products() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.inventory() }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useAdjustStockMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adjustAdminStock,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.inventory() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.inventoryLogs() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.products() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.dashboard() }),
        qc.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}

export function useUpdateAdminOrderMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateAdminOrderAndShipment,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.orders() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.dashboard() }),
        qc.invalidateQueries({ queryKey: queryKeys.orders.all }),
      ]);
    },
  });
}

export function useVerifyAdminPaymentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: verifyAdminPayment,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.payments() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.orders() }),
        qc.invalidateQueries({ queryKey: queryKeys.admin.dashboard() }),
        qc.invalidateQueries({ queryKey: queryKeys.orders.all }),
      ]);
    },
  });
}

export function useSetReviewPublishedMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: setAdminReviewPublished,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.reviews() }),
        qc.invalidateQueries({ queryKey: queryKeys.reviews.all }),
      ]);
    },
  });
}

export function useDeleteAdminReviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminReview,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.reviews() }),
        qc.invalidateQueries({ queryKey: queryKeys.reviews.all }),
      ]);
    },
  });
}

export function useSaveAdminArticleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: saveAdminArticle,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.articles() }),
        qc.invalidateQueries({ queryKey: queryKeys.articles.all }),
      ]);
    },
  });
}

export function useDeleteAdminArticleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminArticle,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: queryKeys.admin.articles() }),
        qc.invalidateQueries({ queryKey: queryKeys.articles.all }),
      ]);
    },
  });
}
