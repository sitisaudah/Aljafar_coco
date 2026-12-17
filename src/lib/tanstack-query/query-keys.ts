/**
 * Query key factory terpusat agar key konsisten di seluruh aplikasi
 * dan mudah di-invalidate per fitur.
 */
export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    session: () => [...queryKeys.auth.all, "session"] as const,
  },
  addresses: {
    all: ["addresses"] as const,
    list: () => [...queryKeys.addresses.all, "list"] as const,
  },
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
    list: () => [...queryKeys.orders.all, "list"] as const,
    detail: (id: string) => [...queryKeys.orders.all, "detail", id] as const,
  },
  reviews: {
    all: ["reviews"] as const,
    byProduct: (productId: string) =>
      [...queryKeys.reviews.all, "product", productId] as const,
  },
  articles: {
    all: ["articles"] as const,
    list: () => [...queryKeys.articles.all, "list"] as const,
    detail: (slug: string) =>
      [...queryKeys.articles.all, "detail", slug] as const,
  },
  admin: {
    all: ["admin"] as const,
    dashboard: () => [...queryKeys.admin.all, "dashboard"] as const,
    products: () => [...queryKeys.admin.all, "products"] as const,
    categories: () => [...queryKeys.admin.all, "categories"] as const,
    inventory: () => [...queryKeys.admin.all, "inventory"] as const,
    inventoryLogs: () => [...queryKeys.admin.all, "inventory-logs"] as const,
    orders: () => [...queryKeys.admin.all, "orders"] as const,
    orderDetail: (id: string) =>
      [...queryKeys.admin.all, "orders", id] as const,
    payments: () => [...queryKeys.admin.all, "payments"] as const,
    customers: () => [...queryKeys.admin.all, "customers"] as const,
    customerOrders: (userId: string) =>
      [...queryKeys.admin.all, "customers", userId, "orders"] as const,
    reviews: () => [...queryKeys.admin.all, "reviews"] as const,
    articles: () => [...queryKeys.admin.all, "articles"] as const,
    reports: (from: string, to: string) =>
      [...queryKeys.admin.all, "reports", from, to] as const,
  },
} as const;
