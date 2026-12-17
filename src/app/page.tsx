import { AdvantagesSection } from "@/components/home/advantages-section";
import { ArticlesSection } from "@/components/home/articles-section";
import { BrandIntroSection } from "@/components/home/brand-intro-section";
import { CtaSection } from "@/components/home/cta-section";
import { FeaturedProductsSection } from "@/components/home/featured-products-section";
import { HeroSection } from "@/components/home/hero-section";
import { ProductionProcessSection } from "@/components/home/production-process-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { UsageSection } from "@/components/home/usage-section";
import { VcoInfoSection } from "@/components/home/vco-info-section";
import { fetchArticles } from "@/features/articles/services/article-service";
import { fetchFeaturedProducts } from "@/features/products/services/product-service";

export default async function HomePage() {
  const [featuredProducts, articles] = await Promise.all([
    fetchFeaturedProducts(3),
    fetchArticles(),
  ]);

  return (
    <main className="flex-1">
      <HeroSection />
      <BrandIntroSection />
      <FeaturedProductsSection fallbackProducts={featuredProducts} />
      <AdvantagesSection />
      <VcoInfoSection />
      <ProductionProcessSection />
      <UsageSection />
      <TestimonialsSection />
      <ArticlesSection articles={articles.slice(0, 3)} />
      <CtaSection />
    </main>
  );
}
