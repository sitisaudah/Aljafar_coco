export interface ArticleSection {
  heading?: string;
  paragraphs: string[];
  list?: string[];
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverImage: string;
  readingMinutes: number;
  publishedAt: string;
  sections: ArticleSection[];
}
