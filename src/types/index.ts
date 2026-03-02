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
  tags?: string[];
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

export interface AddToCartPayload {
  productId: string;
  sku: string;
  quantity: number;
}

export interface CartSummary {
  cartId?: string;
  itemCount?: number;
  items?: Array<{
    productId: string;
    quantity: number;
  }>;
}

export interface CheckoutSessionPayload {
  cartId?: string;
}

export interface CheckoutSessionResponse {
  checkoutUrl?: string;
  clientSecret?: string;
  sessionId?: string;
}
