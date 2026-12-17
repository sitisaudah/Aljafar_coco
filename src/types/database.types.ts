/**
 * Tipe database Supabase yang mencerminkan 15 tabel di supabase/migrations.
 * Setelah migrasi dijalankan di project Supabase Anda, file ini juga dapat
 * di-generate ulang secara otomatis dengan:
 *   npx supabase gen types typescript --project-id <project-ref> > src/types/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "customer" | "admin";
export type OrderStatus =
  | "pending"
  | "awaiting_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled";
export type PaymentStatus =
  | "pending"
  | "awaiting_verification"
  | "paid"
  | "rejected"
  | "refunded"
  | "expired";
export type ShipmentStatus =
  | "pending"
  | "packed"
  | "shipped"
  | "in_transit"
  | "delivered"
  | "returned";
export type InventoryChangeType =
  | "restock"
  | "order_deduction"
  | "order_cancellation"
  | "manual_adjustment";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
          full_name: string;
          phone: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: UserRole;
          full_name?: string;
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: UserRole;
          full_name?: string;
          phone?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string | null;
          name: string;
          slug: string;
          short_description: string;
          description: string;
          composition: string;
          packaging_type: string | null;
          bpom_number: string | null;
          halal_number: string | null;
          is_featured: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          name: string;
          slug: string;
          short_description?: string;
          description?: string;
          composition?: string;
          packaging_type?: string | null;
          bpom_number?: string | null;
          halal_number?: string | null;
          is_featured?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string | null;
          name?: string;
          slug?: string;
          short_description?: string;
          description?: string;
          composition?: string;
          packaging_type?: string | null;
          bpom_number?: string | null;
          halal_number?: string | null;
          is_featured?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          label: string;
          sku: string | null;
          volume_ml: number | null;
          weight_grams: number | null;
          price: number;
          stock: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          label: string;
          sku?: string | null;
          volume_ml?: number | null;
          weight_grams?: number | null;
          price: number;
          stock?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          label?: string;
          sku?: string | null;
          volume_ml?: number | null;
          weight_grams?: number | null;
          price?: number;
          stock?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          storage_path: string;
          alt_text: string;
          sort_order: number;
          is_primary: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          storage_path: string;
          alt_text?: string;
          sort_order?: number;
          is_primary?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          storage_path?: string;
          alt_text?: string;
          sort_order?: number;
          is_primary?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          recipient_name: string;
          phone: string;
          address_line: string;
          village: string | null;
          district: string | null;
          city: string;
          province: string;
          postal_code: string;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label?: string;
          recipient_name: string;
          phone: string;
          address_line: string;
          village?: string | null;
          district?: string | null;
          city: string;
          province: string;
          postal_code: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          label?: string;
          recipient_name?: string;
          phone?: string;
          address_line?: string;
          village?: string | null;
          district?: string | null;
          city?: string;
          province?: string;
          postal_code?: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "addresses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      carts: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "carts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      cart_items: {
        Row: {
          id: string;
          cart_id: string;
          product_variant_id: string;
          quantity: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cart_id: string;
          product_variant_id: string;
          quantity: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          cart_id?: string;
          product_variant_id?: string;
          quantity?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cart_items_cart_id_fkey";
            columns: ["cart_id"];
            isOneToOne: false;
            referencedRelation: "carts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cart_items_product_variant_id_fkey";
            columns: ["product_variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string;
          status: OrderStatus;
          subtotal: number;
          shipping_cost: number;
          discount_amount: number;
          total_amount: number;
          shipping_address_snapshot: Json;
          notes: string | null;
          idempotency_key: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id: string;
          status?: OrderStatus;
          subtotal: number;
          shipping_cost?: number;
          discount_amount?: number;
          total_amount: number;
          shipping_address_snapshot: Json;
          notes?: string | null;
          idempotency_key?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          user_id?: string;
          status?: OrderStatus;
          subtotal?: number;
          shipping_cost?: number;
          discount_amount?: number;
          total_amount?: number;
          shipping_address_snapshot?: Json;
          notes?: string | null;
          idempotency_key?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_variant_id: string | null;
          product_name_snapshot: string;
          variant_label_snapshot: string;
          unit_price_snapshot: number;
          quantity: number;
          line_total: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_variant_id?: string | null;
          product_name_snapshot: string;
          variant_label_snapshot: string;
          unit_price_snapshot: number;
          quantity: number;
          line_total: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string | null;
          product_variant_id?: string | null;
          product_name_snapshot?: string;
          variant_label_snapshot?: string;
          unit_price_snapshot?: number;
          quantity?: number;
          line_total?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      payments: {
        Row: {
          id: string;
          order_id: string;
          user_id: string;
          method: string;
          amount: number;
          status: PaymentStatus;
          proof_storage_path: string | null;
          paid_at: string | null;
          verified_by: string | null;
          verified_at: string | null;
          notes: string | null;
          midtrans_order_id: string | null;
          midtrans_snap_token: string | null;
          midtrans_redirect_url: string | null;
          gateway_payload: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          user_id: string;
          method: string;
          amount: number;
          status?: PaymentStatus;
          proof_storage_path?: string | null;
          paid_at?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          notes?: string | null;
          midtrans_order_id?: string | null;
          midtrans_snap_token?: string | null;
          midtrans_redirect_url?: string | null;
          gateway_payload?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          user_id?: string;
          method?: string;
          amount?: number;
          status?: PaymentStatus;
          proof_storage_path?: string | null;
          paid_at?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          notes?: string | null;
          midtrans_order_id?: string | null;
          midtrans_snap_token?: string | null;
          midtrans_redirect_url?: string | null;
          gateway_payload?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: true;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      shipments: {
        Row: {
          id: string;
          order_id: string;
          courier: string | null;
          service: string | null;
          tracking_number: string | null;
          status: ShipmentStatus;
          shipped_at: string | null;
          delivered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          courier?: string | null;
          service?: string | null;
          tracking_number?: string | null;
          status?: ShipmentStatus;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          courier?: string | null;
          service?: string | null;
          tracking_number?: string | null;
          status?: ShipmentStatus;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shipments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: true;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          order_id: string | null;
          rating: number;
          comment: string;
          image_paths: string[];
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id: string;
          order_id?: string | null;
          rating: number;
          comment?: string;
          image_paths?: string[];
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          user_id?: string;
          order_id?: string | null;
          rating?: number;
          comment?: string;
          image_paths?: string[];
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      articles: {
        Row: {
          id: string;
          author_id: string | null;
          title: string;
          slug: string;
          excerpt: string;
          category: string;
          cover_image_path: string | null;
          content: Json;
          reading_minutes: number;
          is_published: boolean;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          author_id?: string | null;
          title: string;
          slug: string;
          excerpt?: string;
          category?: string;
          cover_image_path?: string | null;
          content?: Json;
          reading_minutes?: number;
          is_published?: boolean;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          author_id?: string | null;
          title?: string;
          slug?: string;
          excerpt?: string;
          category?: string;
          cover_image_path?: string | null;
          content?: Json;
          reading_minutes?: number;
          is_published?: boolean;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      inventory_logs: {
        Row: {
          id: string;
          product_variant_id: string;
          change_type: InventoryChangeType;
          quantity_delta: number;
          stock_before: number;
          stock_after: number;
          reference_order_id: string | null;
          note: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_variant_id: string;
          change_type: InventoryChangeType;
          quantity_delta: number;
          stock_before: number;
          stock_after: number;
          reference_order_id?: string | null;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_variant_id?: string;
          change_type?: InventoryChangeType;
          quantity_delta?: number;
          stock_before?: number;
          stock_after?: number;
          reference_order_id?: string | null;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_order_from_cart: {
        Args: {
          p_idempotency_key: string;
          p_shipping_address: Json;
          p_payment_method?: string;
          p_shipping_cost?: number;
          p_notes?: string | null;
        };
        Returns: {
          order_id: string;
          order_number: string;
          total_amount: number;
          status: OrderStatus;
        }[];
      };
      submit_payment_proof: {
        Args: {
          p_order_id: string;
          p_proof_storage_path: string;
        };
        Returns: PaymentStatus;
      };
      admin_adjust_stock: {
        Args: {
          p_variant_id: string;
          p_new_stock: number;
          p_change_type?: InventoryChangeType;
          p_note?: string | null;
        };
        Returns: {
          variant_id: string;
          stock_before: number;
          stock_after: number;
        }[];
      };
      admin_verify_payment: {
        Args: {
          p_payment_id: string;
          p_decision: string;
          p_notes?: string | null;
        };
        Returns: PaymentStatus;
      };
    };
    Enums: {
      user_role: UserRole;
      order_status: OrderStatus;
      payment_status: PaymentStatus;
      shipment_status: ShipmentStatus;
      inventory_change_type: InventoryChangeType;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type AddressRow = Database["public"]["Tables"]["addresses"]["Row"];
export type AddressInsert = Database["public"]["Tables"]["addresses"]["Insert"];
export type AddressUpdate = Database["public"]["Tables"]["addresses"]["Update"];
export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
