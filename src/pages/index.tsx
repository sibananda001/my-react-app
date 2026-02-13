import React, { useEffect, useMemo, useState } from 'react';
import { HomePageData, Product } from '../types';

interface TrieNode {
  children: Map<string, TrieNode>;
  suggestions: Set<number>;
}

interface SearchSuggestion {
  id: string;
  label: string;
  productId: string;
  productName: string;
  sku: string;
}

const createTrieNode = (): TrieNode => ({
  children: new Map<string, TrieNode>(),
  suggestions: new Set<number>()
});

const insertIntoTrie = (root: TrieNode, token: string, suggestionIndex: number): void => {
  let node = root;
  for (const char of token) {
    if (!node.children.has(char)) {
      node.children.set(char, createTrieNode());
    }
    node = node.children.get(char) as TrieNode;
    node.suggestions.add(suggestionIndex);
  }
};

const buildSuggestions = (products: Product[]): SearchSuggestion[] => {
  const entries: SearchSuggestion[] = [];
  const seen = new Set<string>();

  products.forEach((product) => {
    const labels = [
      product.name,
      product.sku,
      `${product.name} (${product.sku})`,
      ...product.name.split(' ').filter((part) => part.length > 2)
    ];

    labels.forEach((label) => {
      const key = `${product.id}-${label.toLowerCase()}`;
      if (seen.has(key)) {
        return;
      }
      seen.add(key);
      entries.push({
        id: key,
        label,
        productId: product.id,
        productName: product.name,
        sku: product.sku
      });
    });
  });

  return entries;
};

const queryTrie = (root: TrieNode, query: string): number[] => {
  let node: TrieNode | undefined = root;
  for (const char of query) {
    node = node.children.get(char);
    if (!node) {
      return [];
    }
  }
  return Array.from(node.suggestions);
};

const sareeImagePool = [
  'https://images.unsplash.com/photo-1610189029356-c356d3b9c8b8?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1610030469668-34a5f9f4ea6a?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1602810319428-019690571b5b?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1618244972963-dbad68fcbca0?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1623609163859-ca93c959b98a?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1610173827002-62c0f1f05d65?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1611588026340-76a8f0f4f5a1?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1618241805201-8b0fb8a26e4a?auto=format&fit=crop&w=900&q=80'
];

const sareeCollectionData = [
  { name: 'Rose Petal Organza Saree', priceLabel: '$129.00' },
  { name: 'Emerald Kanjeevaram Glow Saree', priceLabel: '$189.00' },
  { name: 'Ivory Zari Heritage Saree', priceLabel: '$165.00' },
  { name: 'Midnight Sequins Party Saree', priceLabel: '$149.00' },
  { name: 'Blush Chiffon Flow Saree', priceLabel: '$118.00' },
  { name: 'Royal Blue Banarasi Weave Saree', priceLabel: '$210.00' },
  { name: 'Peach Tissue Festive Saree', priceLabel: '$156.00' },
  { name: 'Wine Velvet Border Saree', priceLabel: '$172.00' },
  { name: 'Lime Silk Minimal Saree', priceLabel: '$134.00' },
  { name: 'Gold Motif Wedding Saree', priceLabel: '$229.00' },
  { name: 'Sandal Soft Silk Saree', priceLabel: '$142.00' },
  { name: 'Lilac Embroidered Drape Saree', priceLabel: '$158.00' },
  { name: 'Maroon Temple Border Saree', priceLabel: '$198.00' },
  { name: 'Pastel Floral Print Saree', priceLabel: '$122.00' },
  { name: 'Coral Satin Evening Saree', priceLabel: '$146.00' },
  { name: 'Turquoise Handloom Grace Saree', priceLabel: '$168.00' },
  { name: 'Champagne Mirror Work Saree', priceLabel: '$184.00' },
  { name: 'Olive Linen Luxe Saree', priceLabel: '$132.00' },
  { name: 'Ruby Bridal Embellished Saree', priceLabel: '$249.00' },
  { name: 'Powder Pink Pearl Saree', priceLabel: '$154.00' },
  { name: 'Indigo Ajrakh Art Saree', priceLabel: '$139.00' },
  { name: 'Silver Metallic Drape Saree', priceLabel: '$176.00' },
  { name: 'Mustard Festive Foil Saree', priceLabel: '$147.00' },
  { name: 'Black Crystal Border Saree', priceLabel: '$195.00' },
  { name: 'Sea Green Mehendi Saree', priceLabel: '$143.00' },
  { name: 'Copper Brocade Signature Saree', priceLabel: '$205.00' },
  { name: 'Sunset Ombre Designer Saree', priceLabel: '$161.00' },
  { name: 'Lavender Net Glam Saree', priceLabel: '$152.00' },
  { name: 'Classic Red Bridal Saree', priceLabel: '$238.00' },
  { name: 'Moonlight White Reception Saree', priceLabel: '$171.00' }
];

const sareeCollections = sareeCollectionData.map((item, index) => ({
  id: `p${index + 1}`,
  sku: `VBS-SAR-${String(index + 1).padStart(4, '0')}`,
  name: item.name,
  category: 'Sarees',
  description: 'Premium saree design with elegant drape, refined detailing, and occasion-ready styling.',
  imageUrl: sareeImagePool[index % sareeImagePool.length],
  priceLabel: item.priceLabel
}));

const homePageData: HomePageData = {
  hero: {
    brandName: 'Verde By Shanya',
    tagline: 'Designed with Soul',
    description:
      'Fashion and home decor curated like a modern department store: seasonal drops, trusted essentials, and elevated signatures.',
    primaryCta: 'Shop Women',
    secondaryCta: 'Shop Home'
  },
  categories: [
    {
      id: 'dresses',
      name: 'Dresses',
      description: 'Everyday, evening, and occasion silhouettes.',
      imageUrl: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'sarees',
      name: 'Sarees',
      description: 'Classic and contemporary drapes in rich fabrics.',
      imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'blouses',
      name: 'Blouses',
      description: 'Tailored cuts, statement sleeves, and festive styles.',
      imageUrl: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'accessories',
      name: 'Accessories',
      description: 'Bags, jewelry, and finishing details.',
      imageUrl: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'home-decors',
      name: 'Home Decors',
      description: 'Curated accents for modern, warm interiors.',
      imageUrl: 'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=900&q=80'
    }
  ],
  featuredProducts: sareeCollections,
  metrics: [
    { label: 'Weekly Deals', value: '120+' },
    { label: 'Brands Curated', value: '90+' },
    { label: 'Happy Shoppers', value: '32K+' }
  ]
};

const heroSlides = [
  {
    imageUrl:
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&q=80',
    title: 'Spring Fashion Event',
    subtitle: 'Up to 50% off selected fashion styles.'
  },
  {
    imageUrl:
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1600&q=80',
    title: 'Beauty Newness',
    subtitle: 'Curated launches from glow-focused essentials.'
  },
  {
    imageUrl:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
    title: 'Home Refresh',
    subtitle: 'Premium decor accents for modern living spaces.'
  }
];

const promoTiles = [
  {
    title: 'Women\'s New Arrivals',
    cta: 'Shop now',
    imageUrl:
      'https://images.unsplash.com/photo-1495385794356-15371f348c31?auto=format&fit=crop&w=900&q=80'
  },
  {
    title: 'Home Style Event',
    cta: 'Explore',
    imageUrl:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80'
  }
];

const topDeals = [
  'Up to 60% off weekend deals',
  'Buy 2 get 1 on selected beauty',
  'Extra 20% off home decor with code VERDE20',
  'Free shipping above $99'
];

const navLinks = ['Dresses', 'Sarees', 'Blouses', 'Accessories', 'Home Decors', 'New & Trending', 'Sale'];

const brandRow = ['Veloura', 'Atelier Rose', 'Maison Verde', 'Nova Home', 'Lume Beauty', 'Eden Basics'];

const getItemsPerView = (width: number): number => {
  if (width < 700) {
    return 1;
  }
  if (width < 1100) {
    return 2;
  }
  return 4;
};

const HomePage: React.FC = () => {
  const { hero, categories, featuredProducts } = homePageData;
  const [heroIndex, setHeroIndex] = useState(0);
  const [productIndex, setProductIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(getItemsPerView(window.innerWidth));
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [activeNavCategory, setActiveNavCategory] = useState<string>('Sarees');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onResize = (): void => {
      setItemsPerView(getItemsPerView(window.innerWidth));
    };

    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const catalogProducts = useMemo(
    () =>
      activeNavCategory === 'Sarees'
        ? featuredProducts.filter((product) => product.category === 'Sarees')
        : featuredProducts,
    [activeNavCategory, featuredProducts]
  );

  const trieSearchData = useMemo(() => {
    const suggestions = buildSuggestions(catalogProducts);
    const root = createTrieNode();

    suggestions.forEach((entry, index) => {
      insertIntoTrie(root, entry.label.toLowerCase(), index);
    });

    return { root, suggestions };
  }, [catalogProducts]);

  const autoSuggestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }

    const matchedIndices = queryTrie(trieSearchData.root, query);
    return matchedIndices.slice(0, 8).map((idx) => trieSearchData.suggestions[idx]);
  }, [searchQuery, trieSearchData]);

  const searchedProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return catalogProducts;
    }

    return catalogProducts.filter((product) => {
      const target = `${product.name} ${product.category} ${product.sku} ${product.description}`.toLowerCase();
      return target.includes(query);
    });
  }, [catalogProducts, searchQuery]);

  const maxProductIndex = Math.max(0, searchedProducts.length - itemsPerView);

  useEffect(() => {
    if (productIndex > maxProductIndex) {
      setProductIndex(maxProductIndex);
    }
  }, [maxProductIndex, productIndex]);

  const visibleProducts = useMemo(
    () => searchedProducts.slice(productIndex, productIndex + itemsPerView),
    [searchedProducts, itemsPerView, productIndex]
  );
  const selectedProduct = useMemo(
    () => searchedProducts.find((product) => product.id === selectedProductId) ?? null,
    [searchedProducts, selectedProductId]
  );

  return (
    <main className="site-shell">
      <div className="deal-strip" role="region" aria-label="Today deals">
        <strong>Today&apos;s Deals:</strong>
        <ul>
          {topDeals.map((deal) => (
            <li key={deal}>
              <a href="#">{deal}</a>
            </li>
          ))}
        </ul>
      </div>

      <div className="utility-row">
        <a href="#">Gift Registry</a>
        <a href="#">Order Status</a>
        <a href="#">Store Locator</a>
        <a href="#">Customer Service</a>
      </div>

      <header className="main-header">
        <a href="#" className="logo-link" aria-label="Verde By Shanya">
          <img className="logo-image" src="/verde-logo.jpg" alt="Verde by Shanya logo" />
        </a>
        <form
          className="search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setProductIndex(0);
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        >
          <input
            type="search"
            placeholder="Search sarees by name, SKU, style"
            value={searchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => {
              window.setTimeout(() => setIsSearchFocused(false), 120);
            }}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setProductIndex(0);
              setSelectedProductId(null);
            }}
          />
          <button type="submit">Search</button>
          {isSearchFocused && autoSuggestions.length ? (
            <ul className="search-suggestions" role="listbox" aria-label="Search suggestions">
              {autoSuggestions.map((suggestion) => (
                <li key={suggestion.id}>
                  <button
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      setSearchQuery(suggestion.label);
                      setProductIndex(0);
                      setSelectedProductId(suggestion.productId);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    <span>{suggestion.label}</span>
                    <small>{suggestion.sku}</small>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </form>
        <div className="header-actions">
          <button type="button">Sign In</button>
          <button type="button">Wishlist</button>
          <button type="button">Bag (0)</button>
        </div>
      </header>

      <nav className="category-nav" aria-label="Main categories">
        {navLinks.map((item) => (
          <button
            type="button"
            key={item}
            className={activeNavCategory === item ? 'nav-link active' : 'nav-link'}
            onClick={() => {
              setActiveNavCategory(item);
              setProductIndex(0);
              setSelectedProductId(null);
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            {item}
          </button>
        ))}
      </nav>

      <section className="hero-layout">
        <article className="hero-banner">
          <img src={heroSlides[heroIndex].imageUrl} alt={heroSlides[heroIndex].title} />
          <div className="hero-content">
            <p>Limited Time Event</p>
            <h1>{heroSlides[heroIndex].title}</h1>
            <h2>{heroSlides[heroIndex].subtitle}</h2>
            <div className="hero-buttons">
              <button type="button">{hero.primaryCta}</button>
              <button type="button" className="secondary">
                {hero.secondaryCta}
              </button>
            </div>
          </div>
          <div className="hero-dots">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.title}
                type="button"
                className={heroIndex === idx ? 'dot active' : 'dot'}
                onClick={() => setHeroIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </article>

        <aside className="hero-side">
          {promoTiles.map((tile) => (
            <article key={tile.title} className="promo-tile">
              <img src={tile.imageUrl} alt={tile.title} />
              <div>
                <h3>{tile.title}</h3>
                <a href="#">{tile.cta}</a>
              </div>
            </article>
          ))}
        </aside>
      </section>

      <section className="brand-row" aria-label="Featured brands">
        {brandRow.map((brand) => (
          <span key={brand}>{brand}</span>
        ))}
      </section>

      <section className="section-block">
        <header>
          <h3>Trending Categories</h3>
          <a href="#">See all categories</a>
        </header>
        <div className="category-grid">
          {categories.map((category) => (
            <article key={category.id} className="category-card">
              <img src={category.imageUrl} alt={category.name} />
              <div>
                <h4>{category.name}</h4>
                <p>{category.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-block" id="catalog">
        <header>
          <h3>
            {activeNavCategory === 'Sarees'
              ? `Saree Collections (${searchedProducts.length} Styles)`
              : `Collections (${searchedProducts.length} Styles)`}
          </h3>
          <div className="carousel-controls">
            <button type="button" onClick={() => setProductIndex((prev) => Math.max(0, prev - 1))}>
              Prev
            </button>
            <button
              type="button"
              onClick={() => setProductIndex((prev) => Math.min(maxProductIndex, prev + 1))}
            >
              Next
            </button>
          </div>
        </header>
        {visibleProducts.length ? (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <button
                  type="button"
                  className="product-image-button"
                  onClick={() => setSelectedProductId(product.id)}
                  aria-label={`View details for ${product.name}`}
                >
                  <img src={product.imageUrl} alt={product.name} />
                </button>
                <div>
                  <span>{product.category}</span>
                  <h4>{product.name}</h4>
                  <p>{product.description}</p>
                  <div className="product-meta">
                    <strong>{product.priceLabel}</strong>
                    <button type="button">Add to Bag</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="no-results">No matching products found. Try another saree name or SKU.</p>
        )}
      </section>

      <section className="newsletter">
        <h3>Get 15% Off Your First Order</h3>
        <p>Sign up for exclusive deals, new arrivals, and seasonal edits.</p>
        <form>
          <input type="email" placeholder="Enter your email" aria-label="Email" />
          <button type="submit">Subscribe</button>
        </form>
      </section>

      <footer className="footer">
        <p>{hero.brandName} | {hero.tagline}</p>
        <p>Static e-commerce landing page ready for backend catalog and image APIs.</p>
      </footer>

      {selectedProduct ? (
        <aside className="product-widget-overlay" onClick={() => setSelectedProductId(null)} role="presentation">
          <div className="product-widget" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
            <button
              type="button"
              className="widget-close"
              onClick={() => setSelectedProductId(null)}
              aria-label="Close product widget"
            >
              Close
            </button>
            <img src={selectedProduct.imageUrl} alt={selectedProduct.name} />
            <div className="product-widget-body">
              <p className="widget-category">{selectedProduct.category}</p>
              <h3>{selectedProduct.name}</h3>
              <p>{selectedProduct.description}</p>
              <p className="widget-sku">SKU: {selectedProduct.sku}</p>
              <div className="widget-footer">
                <strong>{selectedProduct.priceLabel}</strong>
                <button type="button">Add to Bag</button>
              </div>
            </div>
          </div>
        </aside>
      ) : null}
    </main>
  );
};

export default HomePage;
