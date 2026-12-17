"use client";

import { Edit3, Plus, Trash2, X } from "lucide-react";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";

import { ConfirmModal } from "@/components/admin/confirm-modal";
import {
  TablePagination,
  TableSearchHeader,
} from "@/components/admin/data-table-controls";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import type { AdminArticleRow } from "@/features/admin/services/admin-content-service";
import {
  useDeleteAdminArticleMutation,
  useSaveAdminArticleMutation,
} from "@/hooks/mutations/use-admin-mutations";
import { useAdminArticlesQuery } from "@/hooks/queries/use-admin-queries";

const PAGE_SIZE = 8;

export function ArticlesManager() {
  const { showToast } = useToast();
  const { data: articles = [], isLoading } = useAdminArticlesQuery();
  const saveArticle = useSaveAdminArticleMutation();
  const deleteArticle = useDeleteAdminArticleMutation();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminArticleRow | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Edukasi VCO");
  const [excerpt, setExcerpt] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [readingMinutes, setReadingMinutes] = useState("4");
  const [isPublished, setIsPublished] = useState(true);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q),
    );
  }, [articles, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setCategory("Edukasi VCO");
    setExcerpt("");
    setBodyText("");
    setReadingMinutes("4");
    setIsPublished(true);
    setThumbnailFile(null);
    setFormOpen(true);
  };

  const openEdit = (article: AdminArticleRow) => {
    setEditing(article);
    setTitle(article.title);
    setCategory(article.category);
    setExcerpt(article.excerpt);
    setBodyText(article.bodyText);
    setReadingMinutes(String(article.readingMinutes));
    setIsPublished(article.isPublished);
    setThumbnailFile(null);
    setFormOpen(true);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setThumbnailFile(event.target.files?.[0] ?? null);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveArticle.mutate(
      {
        id: editing?.id,
        title,
        category,
        excerpt,
        bodyText,
        readingMinutes: Number(readingMinutes) || 3,
        isPublished,
        thumbnailFile,
        existingCoverPath: editing?.coverImagePath,
      },
      {
        onSuccess: () => {
          setFormOpen(false);
          showToast({
            title: editing ? "Artikel diperbarui" : "Artikel ditambahkan",
            variant: "success",
          });
        },
        onError: (err) =>
          showToast({
            title: "Gagal menyimpan artikel",
            description: err.message,
            variant: "warning",
          }),
      },
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-olive">
            Manajemen Artikel
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Tulis, unggah thumbnail ke Supabase Storage, dan publikasikan
            artikel edukasi VCO.
          </p>
        </div>

        <Button variant="primary" onClick={openCreate}>
          <Plus className="size-4" aria-hidden />
          Tambah Artikel
        </Button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-3xl border border-olive/30 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-olive">
              {editing ? "Edit Artikel" : "Tambah Artikel Baru"}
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
            <label className="block space-y-1 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Judul Artikel</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-ink">Kategori</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-ink">Estimasi Baca (menit)</span>
              <input
                type="number"
                min={1}
                value={readingMinutes}
                onChange={(e) => setReadingMinutes(e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm"
              />
            </label>

            <label className="block space-y-1 text-sm sm:col-span-2">
              <span className="font-medium text-ink">Ringkasan (Excerpt)</span>
              <input
                type="text"
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-cream/50 px-3.5 text-sm"
              />
            </label>

            <label className="block space-y-1 text-sm sm:col-span-2">
              <span className="font-medium text-ink">
                Isi Artikel (pisahkan paragraf dengan baris kosong)
              </span>
              <textarea
                rows={6}
                required
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="w-full rounded-xl border border-line bg-cream/50 p-3.5 text-sm focus:border-olive focus:bg-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1 text-xs sm:col-span-2">
              <span className="font-semibold text-ink">
                Upload Thumbnail (opsional, bucket article-images)
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFileChange}
                className="block w-full rounded-xl border border-line bg-cream/40 p-2 text-xs file:mr-3 file:rounded-full file:border-0 file:bg-olive file:px-3 file:py-1 file:text-xs file:text-white"
              />
            </label>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="size-4 accent-olive"
            />
            <span>Publikasikan langsung</span>
          </label>

          <div className="flex justify-end gap-2">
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
              disabled={saveArticle.isPending}
            >
              {saveArticle.isPending ? "Menyimpan..." : "Simpan Artikel"}
            </Button>
          </div>
        </form>
      )}

      <section className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <TableSearchHeader
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Cari judul atau kategori artikel..."
        />

        {isLoading ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : pageItems.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">
            Belum ada artikel di database.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-line text-xs text-ink-muted uppercase">
                <tr>
                  <th className="py-3 pr-3">Judul</th>
                  <th className="py-3 pr-3">Kategori</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((article) => (
                  <tr key={article.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-ink">{article.title}</p>
                      <p className="text-xs text-ink-muted">/{article.slug}</p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-ink-muted">
                      {article.category}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={
                          article.isPublished
                            ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                            : "rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600"
                        }
                      >
                        {article.isPublished ? "Terbit" : "Draft"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(article)}
                          className="cursor-pointer rounded-full p-2 text-olive hover:bg-cream"
                          aria-label="Edit artikel"
                        >
                          <Edit3 className="size-4" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              id: article.id,
                              title: article.title,
                            })
                          }
                          className="cursor-pointer rounded-full p-2 text-red-600 hover:bg-red-50"
                          aria-label="Hapus artikel"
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
        title="Hapus Artikel?"
        description={`Anda yakin ingin menghapus artikel "${deleteTarget?.title}"?`}
        isLoading={deleteArticle.isPending}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteArticle.mutate(deleteTarget.id, {
            onSuccess: () => {
              setDeleteTarget(null);
              showToast({ title: "Artikel dihapus", variant: "info" });
            },
          });
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
