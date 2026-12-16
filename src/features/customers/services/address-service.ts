import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import type {
  AddressInsert,
  AddressRow,
  AddressUpdate,
} from "@/types/database.types";

const ADDRESS_COLUMNS =
  "id, user_id, label, recipient_name, phone, address_line, village, district, city, province, postal_code, is_default, created_at, updated_at" as const;

export async function fetchOwnAddresses(): Promise<AddressRow[]> {
  if (!isSupabaseConfigured) return [];

  const supabase = createClient();
  const { data, error } = await supabase
    .from("addresses")
    .select(ADDRESS_COLUMNS)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function createOwnAddress(
  input: Omit<AddressInsert, "user_id">,
): Promise<AddressRow> {
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Silakan masuk terlebih dahulu.");
  }

  const { data, error } = await supabase
    .from("addresses")
    .insert({ ...input, user_id: user.id })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateOwnAddress(
  id: string,
  input: Omit<AddressUpdate, "user_id" | "id">,
): Promise<AddressRow> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("addresses")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function deleteOwnAddress(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("addresses").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}
