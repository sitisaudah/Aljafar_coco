"use client";

import { Eye, EyeOff, Star, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { ConfirmModal } from "@/components/admin/confirm-modal";
import {
  TablePagination,
  TableSearchHeader,
} from "@/components/admin/data-table-controls";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import {
  useDeleteAdminReviewMutation,
  useSetReviewPublishedMutation,
} from "@/hooks/mutations/use-admin-mutations";
import { useAdminReviewsQuery } from "@/hooks/queries/use-admin-queries";

const PAGE_SIZE = 10;

export function ReviewsManager() {
  const { showToast } = useToast();
  const { data: reviews = [], isLoading } = useAdminReviewsQuery();
  const togglePublish = useSetReviewPublishedMutation();
  const deleteReview = useDeleteAdminReviewMutation();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        r.authorName.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q),
    );
  }, [reviews, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-olive">Manajemen Ulasan</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Moderasi ulasan pelanggan: tampilkan ulasan valid atau sembunyikan /
          hapus ulasan yang melanggar ketentuan.
        </p>
      </div>

      <section className="space-y-4 rounded-3xl border border-line bg-white p-6">
        <TableSearchHeader
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Cari produk, pelanggan, atau isi ulasan..."
        />

        {isLoading ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : pageItems.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">
            Belum ada ulasan pelanggan.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-line text-xs text-ink-muted uppercase">
                <tr>
                  <th className="py-3 pr-3">Produk &amp; Pelanggan</th>
                  <th className="py-3 pr-3">Rating</th>
                  <th className="py-3 pr-3">Komentar</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Moderasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {pageItems.map((review) => (
                  <tr key={review.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-ink">
                        {review.productName}
                      </p>
                      <p className="text-xs text-ink-muted">
                        oleh {review.authorName}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="size-4 fill-amber-400" aria-hidden />
                        {review.rating}
                      </span>
                    </td>
                    <td className="max-w-xs py-3 pr-3 text-xs leading-relaxed text-ink-muted">
                      {review.comment}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={
                          review.isPublished
                            ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
                            : "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800"
                        }
                      >
                        {review.isPublished ? "Dipublikasikan" : "Disembunyikan"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={togglePublish.isPending}
                          onClick={() =>
                            togglePublish.mutate(
                              {
                                reviewId: review.id,
                                isPublished: !review.isPublished,
                              },
                              {
                                onSuccess: () =>
                                  showToast({
                                    title: review.isPublished
                                      ? "Ulasan disembunyikan"
                                      : "Ulasan dipublikasikan",
                                    variant: "success",
                                  }),
                              },
                            )
                          }
                        >
                          {review.isPublished ? (
                            <>
                              <EyeOff className="size-3.5" aria-hidden />
                              Sembunyikan
                            </>
                          ) : (
                            <>
                              <Eye className="size-3.5" aria-hidden />
                              Tampilkan
                            </>
                          )}
                        </Button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(review.id)}
                          className="cursor-pointer rounded-full p-2 text-red-600 hover:bg-red-50"
                          aria-label="Hapus ulasan"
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
        open={Boolean(deleteId)}
        title="Hapus Ulasan?"
        description="Ulasan yang dihapus tidak dapat dikembalikan."
        isLoading={deleteReview.isPending}
        onConfirm={() => {
          if (!deleteId) return;
          deleteReview.mutate(deleteId, {
            onSuccess: () => {
              setDeleteId(null);
              showToast({ title: "Ulasan dihapus", variant: "info" });
            },
          });
        }}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}
