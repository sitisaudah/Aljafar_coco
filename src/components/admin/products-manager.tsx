"use client";

import {
  Edit3,
  FolderPlus,
  ImagePlus,
  Layers,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";

import { ConfirmModal } from "@/components/admin/confirm-modal";
import {
  TablePagination,
  TableSearchHeader,
} from "@/components/admin/data-table-controls";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import type {
  AdminProductRow,
  AdminVariantRow,
} from "@/features/admin/services/admin-catalog-service";
import {
  useCreateAdminCategoryMutation,
  useDeleteAdminProductMutation,
  useDeleteAdminVariantMutation,
  useDeleteProductImageMutation,
  useSaveAdminProductMutation,
  useSaveAdminVariantMutation,
  useUploadProductImageMutation,
} from "@/hooks/mutations/use-admin-mutations";
import {
  useAdminCategoriesQuery,
  useAdminProductsQuery,
} from "@/hooks/queries/use-admin-queries";
import { formatRupiah } from "@/lib/utils/format";

const PAGE_SIZE = 8;

export function ProductsManager() {
  const { showToast } = useToast();
  const { data: products = [], isLoading } = useAdminProductsQuery();
  const { data: categories = [] } = useAdminCategoriesQuery();

  const createCategory = useCreateAdminCategoryMutation();
  const saveProduct = useSaveAdminProductMutation();
  const deleteProduct = useDeleteAdminProductMutation();
  const uploadImage = useUploadProductImageMutation();
  const deleteImage = useDeleteProductImageMutation();
  const saveVariant = useSaveAdminVariantMutation();
  const deleteVariant = useDeleteAdminVariantMutation();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Category quick-add
  const [newCategoryName, setNewCategoryName] = useState("");

  // Product form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductRow | null>(
    null,
  );
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [composition, setComposition] = useState("100% Virgin Coconut Oil");
  const [packagingType, setPackagingType] = useState("Botol");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Selected product for managing variants & images
  const [manageProductId, setManageProductId] = useState<string | null>(null);
  const managedProduct = useMemo(
    () => products.find((p) => p.id === manageProductId) ?? null,
    [products, manageProductId],
  );

  // Variant form state
  const [editingVariant, setEditingVariant] = useState<AdminVariantRow | null>(
    null,
  );
  const [varLabel, setVarLabel] = useState("");
  const [varSku, setVarSku] = useState("");
  const [varVolume, setVarVolume] = useState("100");
  const [varPrice, setVarPrice] = useState("");
  const [varStock, setVarStock] = useState("0");
  const [varActive, setVarActive] = useState(true);

  // Confirm delete state
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "product" | "variant";
    id: string;
    label: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q),
    );
  }, [products, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const openCreateProduct = () => {
    setEditingProduct(null);
    setName("");
    setCategoryId(categories[0]?.id ?? "");
    setShortDescription("");
    setDescription("");
    setComposition("100% Virgin Coconut Oil");
    setPackagingType("Botol");
    setIsFeatured(false);
    setIsActive(true);
    setFormOpen(true);
  };

  const openEditProduct = (product: AdminProductRow) => {
    setEditingProduct(product);
    setName(product.name);
    setCategoryId(product.categoryId ?? "");
    setShortDescription(product.shortDescription);
    setDescription(product.description);
    setComposition(product.composition);
    setPackagingType(product.packagingType ?? "Botol");
    setIsFeatured(product.isFeatured);
    setIsActive(product.isActive);
    setFormOpen(true);
  };

  const handleSaveProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveProduct.mutate(
      {
        id: editingProduct?.id,
        name,
        categoryId: categoryId || null,
        shortDescription,
        description,
        composition,
        packagingType,
        isFeatured,
        isActive,
      },
      {
        onSuccess: (savedId) => {
          setFormOpen(false);
          setManageProductId(savedId);
          showToast({
            title: editingProduct ? "Produk diperbarui" : "Produk ditambahkan",
            description:
              "Anda dapat langsung mengatur varian harga/stok dan mengunggah foto produk.",
            variant: "success",
          });
        },
        onError: (err) =>
          showToast({
            title: "Gagal menyimpan produk",
            description: err.message,
            variant: "warning",
          }),
      },
    );
  };

  const handleCreateCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newCategoryName.trim()) return;
    createCategory.mutate(
      { name: newCategoryName },
      {
        onSuccess: () => {
          setNewCategoryName("");
          showToast({ title: "Kategori ditambahkan", variant: "success" });
        },
        onError: (err) =>
          showToast({
            title: "Gagal menambah kategori",
            description: err.message,
            variant: "warning",
          }),
      },
    );
  };

  const handleUploadImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !managedProduct) return;

    uploadImage.mutate(
      {
        productId: managedProduct.id,
        file,
        altText: managedProduct.name,
        isPrimary: managedProduct.images.length === 0,
      },
      {
        onSuccess: () => {
          event.target.value = "";
          showToast({ title: "Foto produk diunggah", variant: "success" });
        },
        onError: (err) =>
          showToast({
            title: "Gagal mengunggah foto",
            description: err.message,
            variant: "warning",
          }),
      },
    );
  };

  const handleSaveVariant = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!managedProduct) return;

    saveVariant.mutate(
      {
        id: editingVariant?.id,
        productId: managedProduct.id,
        label: varLabel,
        sku: varSku,
        volumeMl: varVolume ? Number(varVolume) : null,
        price: Number(varPrice),
        stock: Number(varStock),
        isActive: varActive,
      },
      {
        onSuccess: () => {
          setEditingVariant(null);
          setVarLabel("");
          setVarSku("");
          setVarVolume("100");
          setVarPrice("");
          setVarStock("0");
          setVarActive(true);
          showToast({ title: "Varian disimpan", variant: "success" });
        },
        onError: (err) =>
          showToast({
            title: "Gagal menyimpan varian",
            description: err.message,
            variant: "warning",
          }),
      },
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === "product") {
      deleteProduct.mutate(deleteTarget.id, {
        onSuccess: () => {
          if (manageProductId === deleteTarget.id) setManageProductId(null);
          setDeleteTarget(null);
          showToast({ title: "Produk dihapus", variant: "info" });
        },
        onError: (err) =>
          showToast({
            title: "Gagal menghapus produk",
            description: err.message,
            variant: "warning",
          }),
      });
    } else {
      deleteVariant.mutate(deleteTarget.id, {
        onSuccess: () => {
          setDeleteTarget(null);
          showToast({ title: "Varian dihapus", variant: "info" });
        },
        onError: (err) =>
          showToast({
            title: "Gagal menghapus varian",
            description: err.message,
            variant: "warning",
          }),
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-olive">
            Manajemen Produk &amp; Varian
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola katalog produk, foto Supabase Storage, ukuran VCO, SKU,
            harga, dan status ketersediaan.
          </p>
        </div>

        <Button variant="primary" onClick={openCreateProduct}>
          <Plus className="size-4" aria-hidden />
          Tambah Produk
        </Button>
      </div>

      {/* Tambah Kategori Cepat */}
      <form
        onSubmit={handleCreateCategory}
        className="flex flex-wrap items-center gap-3 rounded-3xl border border-line bg-white p-4"
      >
        <span className="flex items-center gap-2 text-xs font-semibold text-olive uppercase">
          <FolderPlus className="size-4" aria-hidden />
          Kategori ({categories.length}):
        </span>
        <input
          type="text"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="Nama kategori baru (mis. Virgin Coconut Oil)"
          className="h-9 min-w-56 flex-1 rounded-full border border-line bg-cream/50 px-4 text-xs text-ink focus:border-olive focus:bg-white focus:outline-none"
        />
        <Button
          type="submit"
          variant="outline"
          size="sm"
          disabled={createCategory.isPending}
        >
          Tambah Kategori
        </Button>
      </form>

      {/* Form Tambah / Edit Produk */}
      {formOpen && (
        <form
          onSubmit={handleSaveProduct}
          className="space-y-4 rounded-3xl border border-olive/30 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-olive">
              {editingProduct ? "Edit Produk" : "Tambah Produk Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer rounded-full p-1.5 text-ink-muted hover:bg-cream"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-ink">Nama Produk</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aljafar Coco Virgin Coconut Oil"
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-ink">Kategori</span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm focus:border-olive focus:bg-white focus:outline-none"
              >
                <option value="">Tanpa Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Deskripsi Singkat</span>
              <input
                type="text"
                required
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Minyak kelapa virgin dari 100% daging kelapa murni..."
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Deskripsi Lengkap</span>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-line bg-cream/50 p-3.5 text-sm focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-ink">Komposisi</span>
              <input
                type="text"
                value={composition}
                onChange={(e) => setComposition(e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-ink">Jenis Kemasan</span>
              <input
                type="text"
                value={packagingType}
                onChange={(e) => setPackagingType(e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1 text-sm">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="size-4 accent-olive"
              />
              <span>Aktif di Katalog</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="size-4 accent-olive"
              />
              <span>Produk Unggulan</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFormOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={saveProduct.isPending}
            >
              {saveProduct.isPending ? "Menyimpan..." : "Simpan Produk"}
            </Button>
          </div>
        </form>
      )}

      {/* Panel Kelola Varian & Foto Produk Terpilih */}
      {managedProduct && (
        <section className="space-y-6 rounded-3xl border border-olive/30 bg-white p-6">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div>
              <p className="text-xs font-semibold text-leaf uppercase">
                Kelola Varian &amp; Foto
              </p>
              <h2 className="text-xl font-semibold text-olive">
                {managedProduct.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setManageProductId(null)}
              className="cursor-pointer rounded-full p-1.5 text-ink-muted hover:bg-cream"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          {/* Foto Produk */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-sm font-semibold text-ink">
                Foto Produk ({managedProduct.images.length})
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-olive/40 px-4 py-1.5 text-xs font-medium text-olive hover:bg-olive/5">
                <ImagePlus className="size-4" aria-hidden />
                {uploadImage.isPending ? "Mengunggah..." : "Upload Foto"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleUploadImage}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              {managedProduct.images.map((img) => (
                <div
                  key={img.id}
                  className="group relative size-24 overflow-hidden rounded-2xl border border-line bg-cream"
                >
                  <Image
                    src={img.url}
                    alt={img.altText || managedProduct.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      deleteImage.mutate({
                        imageId: img.id,
                        storagePath: img.storagePath,
                      })
                    }
                    aria-label="Hapus foto"
                    className="absolute top-1 right-1 cursor-pointer rounded-full bg-red-600 p-1 text-white opacity-90 hover:bg-red-700"
                  >
                    <Trash2 className="size-3" aria-hidden />
                  </button>
                </div>
              ))}
              {managedProduct.images.length === 0 && (
                <p className="text-xs text-ink-muted">
                  Belum ada foto. Klik Upload Foto untuk mengunggah ke bucket{" "}
                  <code>product-images</code>.
                </p>
              )}
            </div>
          </div>

          {/* Form & Tabel Varian */}
          <div className="space-y-4 border-t border-line pt-5">
            <h3 className="font-sans text-sm font-semibold text-ink">
              Varian Ukuran, Harga &amp; Stok ({managedProduct.variants.length})
            </h3>

            <form
              onSubmit={handleSaveVariant}
              className="grid gap-3 rounded-2xl bg-cream/60 p-4 sm:grid-cols-6"
            >
              <input
                type="text"
                required
                value={varLabel}
                onChange={(e) => setVarLabel(e.target.value)}
                placeholder="Ukuran (100 ml)"
                className="h-9 rounded-xl border border-line bg-white px-3 text-xs"
              />
              <input
                type="text"
                value={varSku}
                onChange={(e) => setVarSku(e.target.value)}
                placeholder="SKU (opsional)"
                className="h-9 rounded-xl border border-line bg-white px-3 text-xs"
              />
              <input
                type="number"
                min={0}
                value={varVolume}
                onChange={(e) => setVarVolume(e.target.value)}
                placeholder="Volume (ml)"
                className="h-9 rounded-xl border border-line bg-white px-3 text-xs"
              />
              <input
                type="number"
                min={0}
                required
                value={varPrice}
                onChange={(e) => setVarPrice(e.target.value)}
                placeholder="Harga (Rp)"
                className="h-9 rounded-xl border border-line bg-white px-3 text-xs"
              />
              <input
                type="number"
                min={0}
                required
                value={varStock}
                onChange={(e) => setVarStock(e.target.value)}
                placeholder="Stok"
                className="h-9 rounded-xl border border-line bg-white px-3 text-xs"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={saveVariant.isPending}
              >
                {editingVariant ? "Update" : "Tambah"}
              </Button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs sm:text-sm">
                <thead className="border-b border-line text-xs text-ink-muted uppercase">
                  <tr>
                    <th className="py-2 pr-3">Ukuran</th>
                    <th className="py-2 pr-3">SKU</th>
                    <th className="py-2 pr-3">Harga</th>
                    <th className="py-2 pr-3">Stok</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {managedProduct.variants.map((v) => (
                    <tr key={v.id}>
                      <td className="py-2.5 pr-3 font-medium text-ink">
                        {v.label}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs text-ink-muted">
                        {v.sku || "-"}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-olive">
                        {formatRupiah(v.price)}
                      </td>
                      <td className="py-2.5 pr-3">{v.stock}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={
                            v.isActive
                              ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs text-emerald-800"
                              : "rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600"
                          }
                        >
                          {v.isActive ? "Tersedia" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingVariant(v);
                              setVarLabel(v.label);
                              setVarSku(v.sku ?? "");
                              setVarVolume(String(v.volumeMl ?? ""));
                              setVarPrice(String(v.price));
                              setVarStock(String(v.stock));
                              setVarActive(v.isActive);
                            }}
                            className="cursor-pointer rounded-lg p-1.5 text-olive hover:bg-cream"
                            aria-label="Edit varian"
                          >
                            <Edit3 className="size-3.5" aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                type: "variant",
                                id: v.id,
                                label: `${managedProduct.name} (${v.label})`,
                              })
                            }
                            className="cursor-pointer rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            aria-label="Hapus varian"
                          >
                            <Trash2 className="size-3.5" aria-hidden />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Tabel Daftar Produk */}
      <section className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <TableSearchHeader
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Cari nama produk atau kategori..."
        />

        {isLoading ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : pageItems.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">
            Belum ada produk. Klik tombol <strong>Tambah Produk</strong> untuk
            menambahkan produk pertama Anda.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line text-xs text-ink-muted uppercase">
                <tr>
                  <th className="py-3 pr-3">Produk</th>
                  <th className="py-3 pr-3">Kategori</th>
                  <th className="py-3 pr-3">Varian</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((product) => (
                  <tr key={product.id}>
                    <td className="py-3.5 pr-3">
                      <p className="font-semibold text-ink">{product.name}</p>
                      <p className="text-xs text-ink-muted">/{product.slug}</p>
                    </td>
                    <td className="py-3.5 pr-3 text-ink-muted">
                      {product.categoryName}
                    </td>
                    <td className="py-3.5 pr-3 text-xs text-ink-muted">
                      {product.variants.length > 0
                        ? product.variants
                            .map(
                              (v) =>
                                `${v.label} (${formatRupiah(v.price)} · stok ${v.stock})`,
                            )
                            .join(", ")
                        : "Belum ada varian"}
                    </td>
                    <td className="py-3.5 pr-3">
                      <span
                        className={
                          product.isActive
                            ? "rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800"
                            : "rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600"
                        }
                      >
                        {product.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setManageProductId(product.id)}
                        >
                          <Layers className="size-3.5" aria-hidden />
                          Varian &amp; Foto
                        </Button>
                        <button
                          type="button"
                          onClick={() => openEditProduct(product)}
                          className="cursor-pointer rounded-full p-2 text-olive hover:bg-cream"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit3 className="size-4" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: "product",
                              id: product.id,
                              label: product.name,
                            })
                          }
                          className="cursor-pointer rounded-full p-2 text-red-600 hover:bg-red-50"
                          aria-label={`Hapus ${product.name}`}
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <TablePagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus ${deleteTarget?.type === "product" ? "Produk" : "Varian"}?`}
        description={`Anda yakin ingin menghapus "${deleteTarget?.label}"? Tindakan ini tidak dapat dibatalkan.`}
        isLoading={deleteProduct.isPending || deleteVariant.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
