/**
 * Query key factory terpusat agar key konsisten di seluruh aplikasi
 * dan mudah di-invalidate.
 */
export const queryKeys = {
  products: {
    all: ["products"] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.products.all, "list", filters ?? {}] as const,
    detail: (slug: string) =>
      [...queryKeys.products.all, "detail", slug] as const,
  },
  categories: {
    all: ["categories"] as const,
  },
  cart: {
    all: ["cart"] as const,
  },
  orders: {
    all: ["orders"] as const,
    detail: (id: string) => [...queryKeys.orders.all, "detail", id] as const,
  },
  customers: {
    all: ["customers"] as const,
  },
} as const;
