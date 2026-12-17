/** Daftar route aplikasi agar tidak menulis string path berulang-ulang. */
export const ROUTES = {
  home: "/",
  products: "/products",
  productDetail: (slug: string) => `/products/${slug}`,
  about: "/about",
  aboutVco: "/about-vco",
  articles: "/articles",
  articleDetail: (slug: string) => `/articles/${slug}`,
  faq: "/faq",
  contact: "/contact",
  cart: "/cart",
  checkout: "/checkout",
  account: "/account",
  orders: "/orders",
  orderDetail: (id: string) => `/orders/${id}`,
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  authCallback: "/auth/callback",
  admin: "/admin",
  adminLogin: "/admin/login",
  adminProducts: "/admin/products",
  adminInventory: "/admin/inventory",
  adminOrders: "/admin/orders",
  adminPayments: "/admin/payments",
  adminCustomers: "/admin/customers",
  adminReviews: "/admin/reviews",
  adminArticles: "/admin/articles",
  adminReports: "/admin/reports",
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const MAIN_NAV: NavItem[] = [
  { label: "Beranda", href: ROUTES.home },
  { label: "Produk", href: ROUTES.products },
  { label: "Tentang Kami", href: ROUTES.about },
  { label: "Tentang VCO", href: ROUTES.aboutVco },
  { label: "Artikel", href: ROUTES.articles },
  { label: "FAQ", href: ROUTES.faq },
  { label: "Kontak", href: ROUTES.contact },
];

export const FOOTER_NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Belanja",
    items: [
      { label: "Semua Produk", href: ROUTES.products },
      { label: "Keranjang", href: ROUTES.cart },
      { label: "Pesanan Saya", href: ROUTES.orders },
      { label: "Akun", href: ROUTES.account },
    ],
  },
  {
    title: "Informasi",
    items: [
      { label: "Tentang Kami", href: ROUTES.about },
      { label: "Tentang VCO", href: ROUTES.aboutVco },
      { label: "Artikel", href: ROUTES.articles },
      { label: "FAQ", href: ROUTES.faq },
      { label: "Kontak", href: ROUTES.contact },
    ],
  },
];
