export interface HeroContent {
  brandName: string;
  tagline: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  priceLabel: string;
}

export interface StoryMetric {
  label: string;
  value: string;
}

export interface HomePageData {
  hero: HeroContent;
  categories: Category[];
  featuredProducts: Product[];
  metrics: StoryMetric[];
}
