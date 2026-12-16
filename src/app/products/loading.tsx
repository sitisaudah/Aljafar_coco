import { Container } from "@/components/common/container";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <main className="flex-1 py-12 lg:py-16">
      <Container className="space-y-8">
        <Skeleton className="h-4 w-32 rounded-full" />
        <div className="space-y-3">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-9 w-72 rounded-xl" />
          <Skeleton className="h-4 w-full max-w-xl rounded-md" />
        </div>
        <Skeleton className="h-32 w-full rounded-3xl" />
        <ProductGridSkeleton count={3} />
      </Container>
    </main>
  );
}
