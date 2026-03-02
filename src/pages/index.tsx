import React, { CSSProperties, useEffect, useMemo, useState } from 'react';
import { addToCart, createCheckoutSession } from '../api/commerce';
import { CartSummary, HomePageData, Product } from '../types';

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
  category: string;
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
        sku: product.sku,
        category: product.category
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

const localPhotoPool = [
  '/PHOTO-2026-02-20-19-29-06.jpg',
  '/PHOTO-2026-02-20-19-29-19.jpg',
  '/PHOTO-2026-02-20-19-29-19%202.jpg',
  '/PHOTO-2026-02-20-19-29-19%203.jpg'
];

const homeDecorPhotoPool = [
  '/deer.jpg',
  '/award.jpg',
  '/silence.jpg',
  '/modern.jpg',
  '/vase.jpg',
  '/peacock.jpg',
  '/vase2.jpg',
  '/modern2.jpg',
  '/kettle.jpg',
  '/kettle2.jpg',
  '/kettle3.jpg',
  '/kettle4.jpg'
];

const createProducts = (
  items: Array<{
    name: string;
    description: string;
    priceLabel: string;
    tags?: string[];
  }>,
  category: string,
  skuPrefix: string,
  imagePool: string[],
  idPrefix: string
): Product[] =>
  items.map((item, index) => ({
    id: `${idPrefix}${index + 1}`,
    sku: `${skuPrefix}-${String(index + 1).padStart(4, '0')}`,
    name: item.name,
    category,
    description: item.description,
    imageUrl: imagePool[index % imagePool.length],
    priceLabel: item.priceLabel,
    tags: item.tags ?? []
  }));

const sareeCollectionData = [
  { name: 'Rose Petal Organza Saree', priceLabel: '$129.00', tags: ['Organza Sarees', 'Pastel Shades', 'Designer Picks'] },
  { name: 'Emerald Kanjeevaram Glow Saree', priceLabel: '$189.00', tags: ['Silk Sarees', 'Green', 'Festive Sarees'] },
  { name: 'Ivory Zari Heritage Saree', priceLabel: '$165.00', tags: ['Banarasi Sarees', 'Office Sarees', 'Premium Edit'] },
  { name: 'Midnight Sequins Party Saree', priceLabel: '$149.00', tags: ['Party Sarees', 'Designer Picks', 'Premium Edit'] },
  { name: 'Blush Chiffon Flow Saree', priceLabel: '$118.00', tags: ['Georgette Sarees', 'Pink', 'New Arrivals'] },
  { name: 'Royal Blue Banarasi Weave Saree', priceLabel: '$210.00', tags: ['Banarasi Sarees', 'Blue', 'Reception Sarees'] },
  { name: 'Peach Tissue Festive Saree', priceLabel: '$156.00', tags: ['Festive Sarees', 'Pastel Shades', 'Best Sellers'] },
  { name: 'Wine Velvet Border Saree', priceLabel: '$172.00', tags: ['Party Sarees', 'Premium Edit', 'Designer Picks'] },
  { name: 'Lime Silk Minimal Saree', priceLabel: '$134.00', tags: ['Silk Sarees', 'Green', 'Office Sarees'] },
  { name: 'Gold Motif Wedding Saree', priceLabel: '$229.00', tags: ['Bridal Sarees', 'Festive Sarees', 'Premium Edit'] },
  { name: 'Sandal Soft Silk Saree', priceLabel: '$142.00', tags: ['Silk Sarees', 'Handloom Edit', 'Best Sellers'] },
  { name: 'Lilac Embroidered Drape Saree', priceLabel: '$158.00', tags: ['Party Sarees', 'Pastel Shades', 'Designer Picks'] },
  { name: 'Maroon Temple Border Saree', priceLabel: '$198.00', tags: ['Cotton Sarees', 'Festive Sarees', 'Handloom Edit'] },
  { name: 'Pastel Floral Print Saree', priceLabel: '$122.00', tags: ['Georgette Sarees', 'Pastel Shades', 'New Arrivals'] },
  { name: 'Coral Satin Evening Saree', priceLabel: '$146.00', tags: ['Party Sarees', 'Pink', 'Reception Sarees'] },
  { name: 'Turquoise Handloom Grace Saree', priceLabel: '$168.00', tags: ['Cotton Sarees', 'Blue', 'Handloom Edit'] },
  { name: 'Champagne Mirror Work Saree', priceLabel: '$184.00', tags: ['Festive Sarees', 'Designer Picks', 'Premium Edit'] },
  { name: 'Olive Linen Luxe Saree', priceLabel: '$132.00', tags: ['Office Sarees', 'Green', 'New Arrivals'] },
  { name: 'Ruby Bridal Embellished Saree', priceLabel: '$249.00', tags: ['Bridal Sarees', 'Red', 'Premium Edit'] },
  { name: 'Powder Pink Pearl Saree', priceLabel: '$154.00', tags: ['Pink', 'Reception Sarees', 'Best Sellers'] },
  { name: 'Indigo Ajrakh Art Saree', priceLabel: '$139.00', tags: ['Cotton Sarees', 'Blue', 'Handloom Edit'] },
  { name: 'Silver Metallic Drape Saree', priceLabel: '$176.00', tags: ['Party Sarees', 'Designer Picks', 'New Arrivals'] },
  { name: 'Mustard Festive Foil Saree', priceLabel: '$147.00', tags: ['Festive Sarees', 'Best Sellers', 'Designer Picks'] },
  { name: 'Black Crystal Border Saree', priceLabel: '$195.00', tags: ['Party Sarees', 'Premium Edit', 'Designer Picks'] },
  { name: 'Sea Green Mehendi Saree', priceLabel: '$143.00', tags: ['Festive Sarees', 'Green', 'Best Sellers'] },
  { name: 'Copper Brocade Signature Saree', priceLabel: '$205.00', tags: ['Banarasi Sarees', 'Bridal Sarees', 'Premium Edit'] },
  { name: 'Sunset Ombre Designer Saree', priceLabel: '$161.00', tags: ['Designer Picks', 'Pastel Shades', 'New Arrivals'] },
  { name: 'Lavender Net Glam Saree', priceLabel: '$152.00', tags: ['Party Sarees', 'Pastel Shades', 'Reception Sarees'] },
  { name: 'Classic Red Bridal Saree', priceLabel: '$238.00', tags: ['Bridal Sarees', 'Red', 'Premium Edit'] },
  { name: 'Moonlight White Reception Saree', priceLabel: '$171.00', tags: ['Reception Sarees', 'Designer Picks', 'Best Sellers'] }
];

const sareeCollections = createProducts(
  sareeCollectionData.map((item) => ({
    ...item,
    description: 'Premium saree design with elegant drape, refined detailing, and occasion-ready styling.'
  })),
  'Sarees',
  'VBS-SAR',
  localPhotoPool,
  'sar'
);

const dressCollectionData = [
  {
    name: 'Floral Daylight Maxi Dress',
    description: 'An easy statement dress for daytime plans, vacation edits, and soft occasion styling.',
    priceLabel: '$98.00',
    tags: ['Maxi Dresses', 'Floral Prints', 'Brunch Looks']
  },
  {
    name: 'Midnight Satin Slip Dress',
    description: 'A sleek evening silhouette with fluid movement and a polished finish.',
    priceLabel: '$124.00',
    tags: ['Midi Dresses', 'Party', 'Classic Black']
  },
  {
    name: 'Tailored City Shirt Dress',
    description: 'A structured everyday favorite with clean lines and all-day versatility.',
    priceLabel: '$89.00',
    tags: ['Shirt Dresses', 'Workwear', '$50-$99']
  },
  {
    name: 'Sunset Tiered Occasion Dress',
    description: 'A festive dress with volume, softness, and standout event appeal.',
    priceLabel: '$136.00',
    tags: ['Maxi Dresses', 'Wedding Guest', '$100-$149']
  },
  {
    name: 'Blush Garden Midi Dress',
    description: 'A romantic midi silhouette designed for brunches, showers, and spring plans.',
    priceLabel: '$108.00',
    tags: ['Midi Dresses', 'Pastels', 'Brunch Looks']
  },
  {
    name: 'Classic Noir Bodycon Dress',
    description: 'A sharp, confident fit for after-dark dressing and minimal styling.',
    priceLabel: '$117.00',
    tags: ['Bodycon', 'Party', 'Classic Black']
  }
];

const blouseCollectionData = [
  {
    name: 'Pearl Neck Festive Blouse',
    description: 'A refined blouse with subtle embellishment for sarees and occasion looks.',
    priceLabel: '$59.00',
    tags: ['Boat Neck', 'Embroidered', 'Ready To Wear']
  },
  {
    name: 'Emerald Mirror Work Blouse',
    description: 'A celebratory piece with shine, structure, and statement pairing potential.',
    priceLabel: '$74.00',
    tags: ['V Neck', 'Mirror Work', 'Top Rated']
  },
  {
    name: 'Ivory Minimal Silk Blouse',
    description: 'A clean, versatile blouse made for elegant drapes and understated styling.',
    priceLabel: '$54.00',
    tags: ['High Neck', 'Minimal', 'New In']
  },
  {
    name: 'Rose Puff Sleeve Blouse',
    description: 'A soft-volume blouse that adds shape and personality to festive outfits.',
    priceLabel: '$62.00',
    tags: ['Sweetheart', 'Puff Sleeve', 'Ready To Wear']
  },
  {
    name: 'Royal Blue Bridal Blouse',
    description: 'A richly detailed blouse crafted for wedding edits and elevated ensembles.',
    priceLabel: '$86.00',
    tags: ['Square Neck', 'Bridal Blouses', 'Custom Fit']
  },
  {
    name: 'Gold Thread Square Neck Blouse',
    description: 'A structured statement blouse balancing traditional accents with modern lines.',
    priceLabel: '$68.00',
    tags: ['Square Neck', 'Half Sleeve', 'Embroidered']
  }
];

const accessoryCollectionData = [
  {
    name: 'Structured Evening Clutch',
    description: 'A compact finishing piece with polished hardware and occasion-ready styling.',
    priceLabel: '$52.00',
    tags: ['Clutches', 'Statement Pieces', 'Wedding Edit']
  },
  {
    name: 'Layered Pearl Drop Earrings',
    description: 'Light-catching earrings that frame festive, bridal, and dinner looks.',
    priceLabel: '$38.00',
    tags: ['Earrings', 'Gold Tones', 'Daily Wear']
  },
  {
    name: 'Classic Gold Stack Bangles',
    description: 'A versatile set of bangles for daily wear or layered celebration styling.',
    priceLabel: '$41.00',
    tags: ['Bracelets', 'Gold Tones', 'Daily Wear']
  },
  {
    name: 'Mini Occasion Potli Bag',
    description: 'A decorative carry-all with embroidered texture and event-friendly scale.',
    priceLabel: '$47.00',
    tags: ['Mini Bags', 'Wedding Edit', 'Statement Pieces']
  },
  {
    name: 'Statement Stone Necklace',
    description: 'A bold finishing detail designed to anchor simpler necklines and festive edits.',
    priceLabel: '$63.00',
    tags: ['Necklaces', 'Statement Pieces', 'Silver Tones']
  },
  {
    name: 'Embellished Hair Accent Clip',
    description: 'A quick styling upgrade that adds shine and structure to pulled-back looks.',
    priceLabel: '$24.00',
    tags: ['Hair Accessories', 'Daily Wear', 'Gold Tones']
  }
];

const homeDecorCollectionData = [
  {
    name: 'Golden Deer Accent Sculpture',
    description: 'A polished statement piece for consoles, sideboards, and layered shelf styling.',
    priceLabel: '$89.00',
    tags: ['Shelf Decor', 'Entryway Decor', 'Living Room']
  },
  {
    name: 'Artisan Award Figure',
    description: 'A gallery-inspired collectible that brings a sculptural focal point to modern rooms.',
    priceLabel: '$94.00',
    tags: ['Shelf Decor', 'Coffee Table Decor', 'Living Room']
  },
  {
    name: 'Silence Abstract Wall Art',
    description: 'A calm, minimalist artwork designed to anchor quiet corners and reading nooks.',
    priceLabel: '$119.00',
    tags: ['Wall Decor', 'Bedroom', 'Living Room']
  },
  {
    name: 'Modern Form Display Object',
    description: 'A clean-lined decor accent that sharpens coffee table and bookshelf compositions.',
    priceLabel: '$76.00',
    tags: ['Coffee Table Decor', 'Centerpieces', 'Living Room']
  },
  {
    name: 'Classic Ceramic Vase',
    description: 'A versatile vase with a soft silhouette for fresh stems or standalone styling.',
    priceLabel: '$68.00',
    tags: ['Vases', 'Centerpieces', 'Dining']
  },
  {
    name: 'Peacock Statement Decor',
    description: 'A vibrant decorative piece that adds movement, color, and a luxe finish.',
    priceLabel: '$112.00',
    tags: ['Shelf Decor', 'Entryway Decor', 'Living Room']
  },
  {
    name: 'Textured Artisan Vase',
    description: 'A handcrafted-look vase with tactile detailing for layered entryway or dining styling.',
    priceLabel: '$72.00',
    tags: ['Vases', 'Centerpieces', 'Entryway Decor']
  },
  {
    name: 'Modern Lines Accent Piece',
    description: 'An architectural decor object made for contemporary shelves and curated tabletops.',
    priceLabel: '$81.00',
    tags: ['Coffee Table Decor', 'Shelf Decor', 'Living Room']
  },
  {
    name: 'Brass Kettle Decor',
    description: 'A vintage-inspired decorative kettle that warms up kitchen and dining displays.',
    priceLabel: '$64.00',
    tags: ['Serveware', 'Dining', 'Centerpieces']
  },
  {
    name: 'Hammered Kettle Accent',
    description: 'A character-rich tabletop accent with an old-world finish and modern placement appeal.',
    priceLabel: '$66.00',
    tags: ['Serveware', 'Dining', 'Centerpieces']
  },
  {
    name: 'Heritage Tea Kettle Display',
    description: 'A collectible kettle decor piece suited for rustic shelves and console styling.',
    priceLabel: '$71.00',
    tags: ['Serveware', 'Shelf Decor', 'Dining']
  },
  {
    name: 'Signature Copper Kettle',
    description: 'A warm metallic accent that completes kitchen decor stories and styled corners.',
    priceLabel: '$74.00',
    tags: ['Serveware', 'Entryway Decor', 'Dining']
  }
];

const homeDecorCollections = createProducts(homeDecorCollectionData, 'Home Decors', 'VBS-HOM', homeDecorPhotoPool, 'hd');

const dressCollections = createProducts(dressCollectionData, 'Dresses', 'VBS-DRS', localPhotoPool, 'drs');
const blouseCollections = createProducts(blouseCollectionData, 'Blouses', 'VBS-BLS', localPhotoPool, 'bls');
const accessoryCollections = createProducts(
  accessoryCollectionData,
  'Accessories',
  'VBS-ACC',
  localPhotoPool,
  'acc'
);

const saleCollections: Product[] = [
  { ...sareeCollections[3], id: 'sale1', category: 'Sale', name: 'Midnight Sequins Party Saree Sale', priceLabel: '$119.00' },
  { ...dressCollections[1], id: 'sale2', category: 'Sale', name: 'Midnight Satin Slip Dress Sale', priceLabel: '$94.00' },
  { ...blouseCollections[4], id: 'sale3', category: 'Sale', name: 'Royal Blue Bridal Blouse Sale', priceLabel: '$68.00' },
  { ...accessoryCollections[0], id: 'sale4', category: 'Sale', name: 'Structured Evening Clutch Sale', priceLabel: '$36.00' },
  { ...homeDecorCollections[5], id: 'sale5', category: 'Sale', name: 'Peacock Statement Decor Sale', priceLabel: '$88.00' },
  { ...homeDecorCollections[8], id: 'sale6', category: 'Sale', name: 'Brass Kettle Decor Sale', priceLabel: '$49.00' }
];

const trendingCollections: Product[] = [
  { ...dressCollections[0], id: 'trend1', category: 'New & Trending', name: 'Trending Floral Daylight Maxi Dress' },
  { ...sareeCollections[8], id: 'trend2', category: 'New & Trending', name: 'Trending Lime Silk Minimal Saree' },
  { ...blouseCollections[1], id: 'trend3', category: 'New & Trending', name: 'Trending Emerald Mirror Work Blouse' },
  { ...accessoryCollections[4], id: 'trend4', category: 'New & Trending', name: 'Trending Statement Stone Necklace' },
  { ...homeDecorCollections[3], id: 'trend5', category: 'New & Trending', name: 'Trending Modern Form Display Object' },
  { ...homeDecorCollections[10], id: 'trend6', category: 'New & Trending', name: 'Trending Heritage Tea Kettle Display' }
];

const allProducts = [
  ...dressCollections,
  ...sareeCollections,
  ...blouseCollections,
  ...accessoryCollections,
  ...homeDecorCollections,
  ...trendingCollections,
  ...saleCollections
];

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
      imageUrl: localPhotoPool[0]
    },
    {
      id: 'sarees',
      name: 'Sarees',
      description: 'Classic and contemporary drapes in rich fabrics.',
      imageUrl: localPhotoPool[1]
    },
    {
      id: 'blouses',
      name: 'Blouses',
      description: 'Tailored cuts, statement sleeves, and festive styles.',
      imageUrl: localPhotoPool[2]
    },
    {
      id: 'accessories',
      name: 'Accessories',
      description: 'Bags, jewelry, and finishing details.',
      imageUrl: localPhotoPool[3]
    },
    {
      id: 'home-decors',
      name: 'Home Decors',
      description: 'Curated accents for modern, warm interiors.',
      imageUrl: '/modern.jpg'
    }
  ],
  featuredProducts: allProducts,
  metrics: [
    { label: 'Weekly Deals', value: '120+' },
    { label: 'Brands Curated', value: '90+' },
    { label: 'Happy Shoppers', value: '32K+' }
  ]
};

const heroSlides = [
  {
    imageUrl: '/car1.png',
    title: 'Spring Fashion Event',
    subtitle: 'Up to 50% off selected fashion styles.',
    category: 'Dresses'
  },
  {
    imageUrl: '/car2.jpg',
    title: 'Beauty Newness',
    subtitle: 'Curated launches from glow-focused essentials.',
    category: 'Accessories'
  },
  {
    imageUrl: '/PHOTO-2026-02-20-19-29-19.jpg',
    title: 'Saree Spotlight',
    subtitle: 'Occasion-ready drapes with elevated detailing.',
    category: 'Sarees'
  },
  {
    imageUrl: '/modern2.jpg',
    title: 'Home Atelier',
    subtitle: 'Statement decor pieces for warm, collected interiors.',
    category: 'Home Decors'
  }
];

const topDeals = [
  'Up to 60% off weekend deals',
  'Buy 2 get 1 on selected beauty',
  'Extra 20% off home decor with code VERDE20',
  'Free shipping above $99'
];

const navLinks = ['Dresses', 'Sarees', 'Blouses', 'Accessories', 'Home Decors', 'New & Trending', 'Sale'];
interface NavCatalogSection {
  heading: string;
  items: string[];
}

interface NavPromoBlock {
  lines: string[];
  imageUrl: string;
  cta: string;
}

const navCatalogs: Record<string, NavCatalogSection[]> = {
  Dresses: [
    { heading: 'Shop By Style', items: ['Maxi Dresses', 'Midi Dresses', 'Mini Dresses', 'Shirt Dresses', 'Bodycon'] },
    { heading: 'Occasion', items: ['Workwear', 'Party', 'Vacation', 'Wedding Guest', 'Brunch Looks'] },
    { heading: 'Trending', items: ['Floral Prints', 'Pastels', 'Bold Colors', 'Classic Black', 'Statement Sleeves'] },
    { heading: 'Price', items: ['Under $50', '$50-$99', '$100-$149', '$150-$199', '$200+'] }
  ],
  Sarees: [
    { heading: 'Fabric', items: ['Silk Sarees', 'Organza Sarees', 'Banarasi Sarees', 'Cotton Sarees', 'Georgette Sarees'] },
    { heading: 'Occasion', items: ['Festive Sarees', 'Bridal Sarees', 'Party Sarees', 'Office Sarees', 'Reception Sarees'] },
    { heading: 'Colors', items: ['Red', 'Pink', 'Green', 'Blue', 'Pastel Shades'] },
    { heading: 'Collections', items: ['Designer Picks', 'Handloom Edit', 'New Arrivals', 'Best Sellers', 'Premium Edit'] }
  ],
  Blouses: [
    { heading: 'Neckline', items: ['Boat Neck', 'V Neck', 'Sweetheart', 'High Neck', 'Square Neck'] },
    { heading: 'Sleeve', items: ['Sleeveless', 'Half Sleeve', 'Puff Sleeve', 'Full Sleeve', 'Cape Style'] },
    { heading: 'Work', items: ['Embroidered', 'Mirror Work', 'Minimal', 'Printed', 'Bridal Blouses'] },
    { heading: 'Shop More', items: ['Ready To Wear', 'Custom Fit', 'New In', 'Sale Blouses', 'Top Rated'] }
  ],
  Accessories: [
    { heading: 'Bags', items: ['Tote Bags', 'Shoulder Bags', 'Clutches', 'Crossbody', 'Mini Bags'] },
    { heading: 'Jewelry', items: ['Earrings', 'Necklaces', 'Bracelets', 'Rings', 'Anklets'] },
    { heading: 'Extras', items: ['Belts', 'Hair Accessories', 'Scarves', 'Sunglasses', 'Wallets'] },
    { heading: 'Trending', items: ['Statement Pieces', 'Wedding Edit', 'Daily Wear', 'Gold Tones', 'Silver Tones'] }
  ],
  'Home Decors': [
    { heading: 'Living Room', items: ['Wall Decor', 'Vases', 'Candles', 'Coffee Table Decor', 'Throws'] },
    { heading: 'Bedroom', items: ['Bed Covers', 'Cushions', 'Curtains', 'Lamps', 'Rugs'] },
    { heading: 'Dining', items: ['Table Runners', 'Serveware', 'Centerpieces', 'Placemats', 'Glassware'] },
    { heading: 'Storage', items: ['Baskets', 'Boxes', 'Organizers', 'Shelf Decor', 'Entryway Decor'] }
  ],
  'New & Trending': [
    { heading: 'Fresh Drops', items: ['New Arrivals', 'This Week', 'Trending Now', 'Most Loved', 'Staff Picks'] },
    { heading: 'Edits', items: ['Spring Edit', 'Wedding Edit', 'Festive Edit', 'Minimal Edit', 'Color Story'] },
    { heading: 'Collections', items: ['Limited Edition', 'Designer Spotlight', 'Premium Drop', 'Influencer Picks', 'Must Have'] },
    { heading: 'Explore', items: ['Shop All', 'Lookbook', 'Back In Stock', 'Most Wishlisted', 'Top Rated'] }
  ],
  Sale: [
    { heading: 'Women Sale', items: ['Dresses Sale', 'Sarees Sale', 'Blouses Sale', 'Accessories Sale', 'Under $50'] },
    { heading: 'Home Sale', items: ['Decor Sale', 'Bedding Sale', 'Dining Sale', 'Storage Sale', 'Final Markdown'] },
    { heading: 'Deals', items: ['Buy 2 Get 1', 'Extra 20% Off', 'Clearance', 'Flash Deals', 'Weekend Deals'] },
    { heading: 'Shop By Budget', items: ['Under $25', 'Under $50', 'Under $100', 'Under $150', '$150+'] }
  ]
};

const navPromoBlocks: Record<string, NavPromoBlock> = {
  Dresses: {
    lines: ['Up to 50% Off Select Dresses', '65-75% Off Coats & Jackets', 'Sale & Clearance'],
    imageUrl: localPhotoPool[0],
    cta: 'Shop now'
  },
  Sarees: {
    lines: ['Luxury Sarees Event', 'Extra 20% Off Festive Picks', 'Limited-Time Clearance'],
    imageUrl: localPhotoPool[1],
    cta: 'Explore now'
  },
  Blouses: {
    lines: ['Designer Blouse Edit', 'New Embroidery Arrivals', 'Save Up To 40% Today'],
    imageUrl: localPhotoPool[2],
    cta: 'Shop now'
  },
  Accessories: {
    lines: ['Bags & Jewelry Sale', 'Premium Picks Under $99', 'Last Chance Offers'],
    imageUrl: localPhotoPool[3],
    cta: 'Discover'
  },
  'Home Decors': {
    lines: ['Home Styling Event', 'Buy 2, Save More', 'Curated Luxury Picks'],
    imageUrl: '/peacock.jpg',
    cta: 'View all'
  },
  'New & Trending': {
    lines: ['Just Dropped Today', 'Trending Styles This Week', 'Editor Favorites'],
    imageUrl: localPhotoPool[1],
    cta: 'See trending'
  },
  Sale: {
    lines: ['One Day Sale Event', 'Extra 20% Off Clearance', 'Final Markdown Deals'],
    imageUrl: localPhotoPool[2],
    cta: 'Shop sale'
  }
};

const getItemsPerView = (width: number): number => {
  if (width < 760) {
    return 1.08;
  }
  if (width < 1120) {
    return 2.2;
  }
  return 4.2;
};

const getCartItemCount = (cart: CartSummary, fallbackCount: number): number => {
  if (typeof cart.itemCount === 'number') {
    return cart.itemCount;
  }

  if (Array.isArray(cart.items)) {
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  }

  return fallbackCount;
};

const categoryProductMap: Record<string, Product[]> = {
  Dresses: dressCollections,
  Sarees: sareeCollections,
  Blouses: blouseCollections,
  Accessories: accessoryCollections,
  'Home Decors': homeDecorCollections,
  'New & Trending': trendingCollections,
  Sale: saleCollections
};

const trendingProductShowcase: Product[] = [
  dressCollections[0],
  sareeCollections[1],
  blouseCollections[1],
  accessoryCollections[4],
  homeDecorCollections[4]
];

const normalizeTag = (value: string): string => value.trim().toLowerCase();

const HomePage: React.FC = () => {
  const { hero, categories, featuredProducts } = homePageData;
  const [heroIndex, setHeroIndex] = useState(0);
  const [productIndex, setProductIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(getItemsPerView(window.innerWidth));
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [activeNavCategory, setActiveNavCategory] = useState<string>('Sarees');
  const [activeNavItem, setActiveNavItem] = useState<string | null>(null);
  const [hoveredNavCategory, setHoveredNavCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [cartId, setCartId] = useState<string | null>(null);
  const [cartMessage, setCartMessage] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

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
    () => {
      const categoryProducts = categoryProductMap[activeNavCategory];
      if (!categoryProducts) {
        return allProducts;
      }

      if (!activeNavItem) {
        return categoryProducts;
      }

      const normalizedItem = normalizeTag(activeNavItem);
      const filteredProducts = categoryProducts.filter((product) =>
        product.tags?.some((tag) => normalizeTag(tag) === normalizedItem)
      );

      return filteredProducts.length ? filteredProducts : categoryProducts;
    },
    [activeNavCategory, activeNavItem]
  );

  const activeCategoryLabel =
    activeNavCategory === 'Home Decors'
      ? 'home decor'
      : activeNavCategory === 'New & Trending'
        ? 'trending item'
        : activeNavCategory === 'Sale'
          ? 'sale item'
          : activeNavCategory.slice(0, -1).toLowerCase();

  const catalogHeading =
    activeNavCategory === 'Sarees'
      ? 'Saree Collections'
      : activeNavCategory === 'Home Decors'
        ? 'Home Decor Collections'
        : activeNavCategory === 'New & Trending'
          ? 'Trending Collections'
          : activeNavCategory === 'Sale'
            ? 'Sale Collections'
            : `${activeNavCategory} Collections`;

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const searchBaseProducts = normalizedSearchQuery ? allProducts : catalogProducts;

  const trieSearchData = useMemo(() => {
    const suggestions = buildSuggestions(searchBaseProducts);
    const root = createTrieNode();

    suggestions.forEach((entry, index) => {
      insertIntoTrie(root, entry.label.toLowerCase(), index);
    });

    return { root, suggestions };
  }, [searchBaseProducts]);

  const autoSuggestions = useMemo(() => {
    if (!normalizedSearchQuery) {
      return [];
    }

    const matchedIndices = queryTrie(trieSearchData.root, normalizedSearchQuery);
    return matchedIndices.slice(0, 8).map((idx) => trieSearchData.suggestions[idx]);
  }, [normalizedSearchQuery, trieSearchData]);

  const searchedProducts = useMemo(() => {
    if (!normalizedSearchQuery) {
      return catalogProducts;
    }

    return searchBaseProducts.filter((product) => {
      const target = `${product.name} ${product.category} ${product.sku} ${product.description} ${product.tags?.join(' ') ?? ''}`.toLowerCase();
      return target.includes(normalizedSearchQuery);
    });
  }, [catalogProducts, normalizedSearchQuery, searchBaseProducts]);

  const maxProductIndex = Math.max(0, searchedProducts.length - Math.ceil(itemsPerView));

  useEffect(() => {
    if (productIndex > maxProductIndex) {
      setProductIndex(maxProductIndex);
    }
  }, [maxProductIndex, productIndex]);

  const carouselStyle = useMemo(
    () =>
      ({
        '--items-per-view': itemsPerView,
        '--active-index': productIndex
      }) as CSSProperties,
    [itemsPerView, productIndex]
  );
  const selectedProduct = useMemo(
    () => featuredProducts.find((product) => product.id === selectedProductId) ?? null,
    [featuredProducts, selectedProductId]
  );
  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId]
  );

  const handleAddToCart = async (product: Product): Promise<void> => {
    setBusyProductId(product.id);
    setCartMessage('');

    try {
      const cart = await addToCart({
        productId: product.id,
        sku: product.sku,
        quantity: 1
      });

      setCartId(cart.cartId ?? null);
      setCartItemCount((currentCount) => getCartItemCount(cart, currentCount + 1));
      setCartMessage(`${product.name} added to bag.`);
    } catch (error) {
      setCartMessage(error instanceof Error ? error.message : 'Unable to add item to bag.');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleCheckout = async (): Promise<void> => {
    if (!cartItemCount) {
      setCartMessage('Add an item to the bag before starting checkout.');
      return;
    }

    setIsCheckingOut(true);
    setCartMessage('');

    try {
      const session = await createCheckoutSession(
        cartId
          ? {
              cartId
            }
          : {}
      );

      if (session.checkoutUrl) {
        window.location.assign(session.checkoutUrl);
        return;
      }

      if (session.clientSecret) {
        setCartMessage('Checkout session created. Connect your payment SDK to use the returned client secret.');
        return;
      }

      setCartMessage('Checkout session created, but no redirect URL was returned by the backend.');
    } catch (error) {
      setCartMessage(error instanceof Error ? error.message : 'Unable to start checkout.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const navigateToCategory = (category: string, navItem?: string): void => {
    setActiveNavCategory(category);
    setActiveNavItem(navItem ?? null);
    setHoveredNavCategory(null);
    setSearchQuery('');
    setProductIndex(0);
    setSelectedProductId(null);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goToHeroSlide = (direction: 'prev' | 'next'): void => {
    setHeroIndex((currentIndex) => {
      if (direction === 'prev') {
        return (currentIndex - 1 + heroSlides.length) % heroSlides.length;
      }

      return (currentIndex + 1) % heroSlides.length;
    });
  };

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
          <img className="logo-image" src="/verde-logo.JPG" alt="Verde by Shanya logo" />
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
            placeholder={`Search ${activeCategoryLabel} by name, SKU, style`}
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
                      setActiveNavCategory(suggestion.category);
                      setActiveNavItem(null);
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
          <button type="button" onClick={() => void handleCheckout()} disabled={isCheckingOut}>
            {isCheckingOut ? 'Checking Out...' : `Bag (${cartItemCount})`}
          </button>
        </div>
      </header>
      {cartMessage ? <p className="cart-feedback">{cartMessage}</p> : null}

      <div className="category-nav-wrap" onMouseLeave={() => setHoveredNavCategory(null)}>
        <nav className="category-nav" aria-label="Main categories">
          {navLinks.map((item) => (
            <button
              type="button"
              key={item}
              className={activeNavCategory === item ? 'nav-link active' : 'nav-link'}
              onMouseEnter={() => setHoveredNavCategory(item)}
              onFocus={() => setHoveredNavCategory(item)}
              onClick={() => {
                setActiveNavCategory(item);
                setActiveNavItem(null);
                setProductIndex(0);
                setSelectedProductId(null);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {item}
            </button>
          ))}
        </nav>
        {hoveredNavCategory ? (
          <div className="nav-catalog-panel" role="region" aria-label={`${hoveredNavCategory} catalog`}>
            <p>{hoveredNavCategory}</p>
            <div className="nav-catalog-content">
              <div className="nav-catalog-columns">
                {navCatalogs[hoveredNavCategory].map((section) => (
                  <article key={section.heading} className="nav-catalog-group">
                    <h4>{section.heading}</h4>
                    {section.items.map((entry) => (
                      <a
                        href="#catalog"
                        key={entry}
                        onClick={(event) => {
                          event.preventDefault();
                          setActiveNavCategory(hoveredNavCategory);
                          setActiveNavItem(entry);
                          setHoveredNavCategory(null);
                          setProductIndex(0);
                          setSelectedProductId(null);
                          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                      >
                        {entry}
                      </a>
                    ))}
                  </article>
                ))}
              </div>
              <aside className="nav-catalog-promo">
                {navPromoBlocks[hoveredNavCategory].lines.map((line) => (
                  <a href="#" key={line}>
                    {line}
                  </a>
                ))}
                <img src={navPromoBlocks[hoveredNavCategory].imageUrl} alt={`${hoveredNavCategory} spotlight`} />
                <button type="button">{navPromoBlocks[hoveredNavCategory].cta}</button>
              </aside>
            </div>
          </div>
        ) : null}
      </div>

      <section className="hero-layout">
        <article className="hero-banner">
          <img src={heroSlides[heroIndex].imageUrl} alt={heroSlides[heroIndex].title} />
          <div className="hero-backdrop" aria-hidden="true" />
          <div className="hero-content">
            <p>{hero.brandName}</p>
            <h1>{heroSlides[heroIndex].title}</h1>
            <h2>{heroSlides[heroIndex].subtitle}</h2>
            <span className="hero-summary">{hero.description}</span>
            <div className="hero-buttons">
              <button type="button" onClick={() => navigateToCategory(heroSlides[heroIndex].category)}>
                {hero.primaryCta}
              </button>
              <button type="button" className="secondary" onClick={() => navigateToCategory('Home Decors')}>
                {hero.secondaryCta}
              </button>
            </div>
          </div>
          <div className="hero-sidecard">
            <span className="hero-sidecard-label">{hero.tagline}</span>
            <strong>{homePageData.metrics[0].value}</strong>
            <p>{homePageData.metrics[0].label}</p>
          </div>
          <div className="hero-dots">
            <button type="button" className="hero-nav-button" onClick={() => goToHeroSlide('prev')} aria-label="Previous slide">
              Prev
            </button>
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.title}
                type="button"
                className={heroIndex === idx ? 'dot active' : 'dot'}
                onClick={() => setHeroIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
            <button type="button" className="hero-nav-button" onClick={() => goToHeroSlide('next')} aria-label="Next slide">
              Next
            </button>
          </div>
          <div className="hero-preview-rail" aria-label="Hero slide previews">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.title}
                type="button"
                className={heroIndex === idx ? 'hero-preview-card active' : 'hero-preview-card'}
                onClick={() => setHeroIndex(idx)}
              >
                <span>{slide.category}</span>
                <strong>{slide.title}</strong>
              </button>
            ))}
          </div>
        </article>

      </section>

      <section className="section-block">
        <header>
          <div className="section-heading-block">
            <span className="section-eyebrow">Trending Now</span>
            <h3>Best-Selling Picks</h3>
            <p>Direct product highlights that move shoppers straight into real items instead of category promos.</p>
          </div>
          <a
            href="#catalog"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            See all products
          </a>
        </header>
        <div className="featured-picks-grid">
          {trendingProductShowcase.map((product) => (
            <article
              key={product.id}
              className="featured-pick-card"
              role="button"
              tabIndex={0}
              onClick={() => setSelectedProductId(product.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedProductId(product.id);
                }
              }}
            >
              <div className="featured-pick-media">
                <img src={product.imageUrl} alt={product.name} />
              </div>
              <div className="featured-pick-copy">
                <div className="featured-pick-topline">
                  <span>{product.category}</span>
                  <strong>{product.priceLabel}</strong>
                </div>
                <h4>{product.name}</h4>
                <p>{product.description}</p>
                <div className="featured-pick-footer">
                  <small>{product.sku}</small>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      void handleAddToCart(product);
                    }}
                    disabled={busyProductId === product.id}
                  >
                    {busyProductId === product.id ? 'Adding...' : 'Add to Bag'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-block" id="catalog">
        <header>
          <h3>
            {normalizedSearchQuery
              ? `Search Results for "${searchQuery.trim()}" (${searchedProducts.length} Styles)`
              : activeNavItem
                ? `${catalogHeading}: ${activeNavItem} (${searchedProducts.length} Styles)`
                : `${catalogHeading} (${searchedProducts.length} Styles)`}
          </h3>
          <div className="carousel-controls">
            <button type="button" onClick={() => setProductIndex((prev) => Math.max(0, prev - 1))}>
              Prev
            </button>
            <button type="button" onClick={() => setProductIndex((prev) => Math.min(maxProductIndex, prev + 1))}>
              Next
            </button>
          </div>
        </header>
        {searchedProducts.length ? (
          <div className="product-carousel" style={carouselStyle}>
            <div className="product-grid">
              {searchedProducts.map((product, index) => (
              <article
                className={`product-card product-card-${index + 1}`}
                key={product.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedProductId(product.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelectedProductId(product.id);
                  }
                }}
              >
                <button
                  type="button"
                  className="product-image-button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setSelectedProductId(product.id);
                  }}
                  aria-label={`View details for ${product.name}`}
                >
                  <img src={product.imageUrl} alt={product.name} />
                </button>
                <div className="product-copy">
                  <span>{product.category}</span>
                  <h4>{product.name}</h4>
                  <p>{product.description}</p>
                  <div className="product-meta">
                    <strong>{product.priceLabel}</strong>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        void handleAddToCart(product);
                      }}
                      disabled={busyProductId === product.id}
                    >
                      {busyProductId === product.id ? 'Adding...' : 'Add to Bag'}
                    </button>
                  </div>
                </div>
              </article>
              ))}
            </div>
          </div>
        ) : (
          <p className="no-results">
            No matching products found. Try another {activeCategoryLabel} name or SKU.
          </p>
        )}
      </section>

      <section className="newsletter">
        <span className="newsletter-kicker">Private Access</span>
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
                <button
                  type="button"
                  onClick={() => void handleAddToCart(selectedProduct)}
                  disabled={busyProductId === selectedProduct.id}
                >
                  {busyProductId === selectedProduct.id ? 'Adding...' : 'Add to Bag'}
                </button>
              </div>
            </div>
          </div>
        </aside>
      ) : null}

      {selectedCategory ? (
        <aside className="product-widget-overlay" onClick={() => setSelectedCategoryId(null)} role="presentation">
          <div className="product-widget" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
            <button
              type="button"
              className="widget-close"
              onClick={() => setSelectedCategoryId(null)}
              aria-label="Close category widget"
            >
              Close
            </button>
            <img src={selectedCategory.imageUrl} alt={selectedCategory.name} />
            <div className="product-widget-body">
              <p className="widget-category">Category</p>
              <h3>{selectedCategory.name}</h3>
              <p>{selectedCategory.description}</p>
            </div>
          </div>
        </aside>
      ) : null}
    </main>
  );
};

export default HomePage;
