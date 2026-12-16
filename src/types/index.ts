export type { Database, Json } from "./database.types";
export type * from "./product";
export type * from "./category";
export type * from "./article";
export type * from "./cart";

/** Hasil standar dari operasi di layer service/feature. */
export type ApiResult<T> =
  | { data: T; error: null }
  | { data: null; error: string };
