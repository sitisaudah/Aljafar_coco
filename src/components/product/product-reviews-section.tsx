"use client";

import { MessageSquare, Star } from "lucide-react";
import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { useCreateReviewMutation } from "@/hooks/mutations/use-review-mutations";
import { useAuthQuery } from "@/hooks/queries/use-auth-query";
import {
  useEligibleReviewOrdersQuery,
  useProductReviewsQuery,
} from "@/hooks/queries/use-reviews-query";
import { cn } from "@/lib/utils/cn";

export function ProductReviewsSection({ productId }: { productId: string }) {
  const { showToast } = useToast();
  const { data: auth } = useAuthQuery();
  const { data: reviews = [], isLoading } = useProductReviewsQuery(productId);
  const { data: eligibleOrders = [] } = useEligibleReviewOrdersQuery(
    productId,
    Boolean(auth?.user),
  );
  const createReview = useCreateReviewMutation(productId);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const firstEligibleOrder = eligibleOrders[0];

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setImageFile(event.target.files?.[0] ?? null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firstEligibleOrder) return;

    createReview.mutate(
      {
        productId,
        orderId: firstEligibleOrder.orderId,
        rating,
        comment,
        imageFile,
      },
      {
        onSuccess: () => {
          setComment("");
          setRating(5);
          setImageFile(null);
          showToast({
            title: "Ulasan terkirim",
            description:
              "Terima kasih! Ulasan Anda tersimpan dan menunggu persetujuan publikasi.",
            variant: "success",
          });
        },
        onError: (err) => {
          showToast({
            title: "Gagal mengirim ulasan",
            description: err.message,
            variant: "warning",
          });
        },
      },
    );
  };

  return (
    <section className="space-y-8 border-t border-line pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-leaf uppercase">
            Ulasan Pembeli Terverifikasi
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-olive sm:text-3xl">
            Ulasan Produk ({reviews.length})
          </h2>
        </div>
        <p className="text-xs text-ink-muted">
          Hanya pelanggan yang telah menyelesaikan pesanan yang dapat menulis
          ulasan.
        </p>
      </div>

      {firstEligibleOrder && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-olive/25 bg-white p-6"
        >
          <div>
            <h3 className="text-base font-semibold text-olive">
              Tulis Ulasan Anda
            </h3>
            <p className="text-xs text-ink-muted">
              Berdasarkan pesanan selesai:{" "}
              <span className="font-mono font-medium text-ink">
                {firstEligibleOrder.orderNumber}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                aria-label={`Beri rating ${value} bintang`}
                className="cursor-pointer p-1"
              >
                <Star
                  className={cn(
                    "size-6 transition-colors",
                    value <= rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-line",
                  )}
                />
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            required
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Bagikan pengalaman Anda menggunakan produk ini..."
            className="w-full rounded-xl border border-line bg-cream/50 px-4 py-3 text-sm text-ink focus:border-olive focus:bg-white focus:outline-none"
          />

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-ink">
              Foto Produk (opsional, JPG/PNG/WebP maks. 3 MB)
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="block w-full rounded-xl border border-line bg-cream/40 p-2 text-xs text-ink file:mr-3 file:rounded-full file:border-0 file:bg-olive file:px-3 file:py-1 file:text-xs file:font-medium file:text-white"
            />
          </label>

          <Button
            type="submit"
            variant="primary"
            disabled={createReview.isPending}
          >
            {createReview.isPending ? "Mengirim..." : "Kirim Ulasan"}
          </Button>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-line bg-white/70 px-6 py-12 text-center">
          <MessageSquare className="size-6 text-olive" aria-hidden />
          <p className="mt-3 text-sm font-medium text-ink">
            Belum ada ulasan untuk produk ini
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Ulasan akan muncul setelah pelanggan menyelesaikan pesanan.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-line bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {review.authorName}
                  </p>
                  {!review.isPublished && (
                    <span className="text-[11px] font-medium text-amber-700">
                      Menunggu moderasi admin
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        "size-4",
                        star <= review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-line",
                      )}
                      aria-hidden
                    />
                  ))}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-ink-muted">
                {review.comment}
              </p>

              {review.imageUrls.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {review.imageUrls.map((url) => (
                    <div
                      key={url}
                      className="relative size-20 overflow-hidden rounded-xl border border-line"
                    >
                      <Image
                        src={url}
                        alt="Foto ulasan pembeli"
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
