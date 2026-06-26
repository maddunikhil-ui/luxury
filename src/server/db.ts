import fs from 'fs';
import path from 'path';

export interface Address {
  id: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'customer';
  isVerified: boolean;
  avatar: string;
  savedAddresses: Address[];
  createdAt: string;
}

export interface ProductVariant {
  name: string;
  options: string[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  images: string[];
  category: string;
  brand: string;
  rating: number;
  reviewsCount: number;
  stock: number;
  sku: string;
  variants: ProductVariant[];
  isNewArrival: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  discount?: number; // percentage
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Brand {
  id: string;
  name: string;
  logo: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variant?: string;
}

export interface OrderTimelineItem {
  status: string;
  timestamp: string;
  description: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: OrderItem[];
  shippingAddress: Address;
  billingAddress: Address;
  shippingMethod: string;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  subtotal: number;
  shippingFee: number;
  tax: number;
  discountAmount: number;
  total: number;
  couponCode?: string;
  trackingNumber?: string;
  timeline: OrderTimelineItem[];
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  images: string[];
  likes: number;
  likedBy: string[]; // userIds
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'flat';
  value: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'promo' | 'system';
  read: boolean;
  createdAt: string;
}

export interface StoreSettings {
  homeBanner: {
    title: string;
    subtitle: string;
    bgImage: string;
    ctaText: string;
  };
  aboutUs: string;
  faq: { q: string; a: string }[];
  contactInfo: {
    email: string;
    phone: string;
    address: string;
  };
}

export interface DatabaseSchema {
  users: User[];
  products: Product[];
  categories: Category[];
  brands: Brand[];
  orders: Order[];
  reviews: Review[];
  coupons: Coupon[];
  notifications: Notification[];
  settings: StoreSettings;
}

const DB_PATH = path.join(process.cwd(), 'data_db.json');

// Initial seed data
const SEED_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Electronics', slug: 'electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&auto=format&fit=crop&q=80' },
  { id: 'cat-2', name: 'Fashion & Apparel', slug: 'fashion', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop&q=80' },
  { id: 'cat-3', name: 'Home & Living', slug: 'home-living', image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=500&auto=format&fit=crop&q=80' },
  { id: 'cat-4', name: 'Fitness & Outdoors', slug: 'fitness-outdoors', image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&auto=format&fit=crop&q=80' }
];

const SEED_BRANDS: Brand[] = [
  { id: 'brand-1', name: 'Aero', logo: 'A' },
  { id: 'brand-2', name: 'Vanguard', logo: 'V' },
  { id: 'brand-3', name: 'Krono', logo: 'K' },
  { id: 'brand-4', name: 'Elysium', logo: 'E' }
];

const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Zenith Noise-Cancelling Headphones',
    description: 'Immerse yourself in pure audio bliss with the Zenith wireless headphones. Featuring class-leading hybrid active noise cancellation, high-resolution drivers, 40 hours of battery life, and a luxurious ergonomic design.',
    price: 299.99,
    compareAtPrice: 349.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&auto=format&fit=crop&q=80'
    ],
    category: 'Electronics',
    brand: 'Aero',
    rating: 4.8,
    reviewsCount: 124,
    stock: 42,
    sku: 'AE-ZH-900',
    variants: [
      { name: 'Color', options: ['Matte Black', 'Platinum Silver', 'Deep Navy'] }
    ],
    isNewArrival: false,
    isFeatured: true,
    isBestSeller: true,
    discount: 15,
    createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'prod-2',
    name: 'Vanguard Chrono Smartwatch',
    description: 'The ultimate health and productivity companion. Track your vitals, map your runs with dual-band GPS, receive instant smart notifications, and enjoy up to 7 days of seamless battery life under a gorgeous always-on AMOLED display.',
    price: 189.99,
    compareAtPrice: 229.99,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&auto=format&fit=crop&q=80'
    ],
    category: 'Electronics',
    brand: 'Vanguard',
    rating: 4.6,
    reviewsCount: 88,
    stock: 15,
    sku: 'VG-CH-202',
    variants: [
      { name: 'Band', options: ['Sport Silicon', 'Classic Leather', 'Milanese Loop'] }
    ],
    isNewArrival: true,
    isFeatured: true,
    isBestSeller: false,
    discount: 17,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod-3',
    name: 'Minimalist Leather Carryall Backpack',
    description: 'Crafted from premium full-grain vegetable-tanned leather, this waterproof urban backpack offers elegant storage for your 16-inch laptop, tablet, chargers, and notebooks with magnetic security clasps and hidden anti-theft back pockets.',
    price: 145.00,
    compareAtPrice: 175.00,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&auto=format&fit=crop&q=80'
    ],
    category: 'Fashion & Apparel',
    brand: 'Elysium',
    rating: 4.9,
    reviewsCount: 46,
    stock: 8,
    sku: 'EL-BP-MIN',
    variants: [
      { name: 'Color', options: ['Tan Oak', 'Charcoal Black', 'Forest Green'] }
    ],
    isNewArrival: true,
    isFeatured: false,
    isBestSeller: true,
    discount: 17,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod-4',
    name: 'Sonic-Flow Mechanical Keyboard',
    description: 'Upgrade your workspace with precision tactile performance. Featuring hot-swappable yellow linear switches, premium doubleshot PBT keycaps, an aluminum top plate, and beautiful dynamic RGB sideglow acoustics.',
    price: 120.00,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80'],
    category: 'Electronics',
    brand: 'Krono',
    rating: 4.7,
    reviewsCount: 62,
    stock: 50,
    sku: 'KR-SF-80',
    variants: [
      { name: 'Layout', options: ['ANSI (US)', 'ISO (UK)'] }
    ],
    isNewArrival: false,
    isFeatured: false,
    isBestSeller: false,
    createdAt: new Date(Date.now() - 40 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'prod-5',
    name: 'Aero-Luxe Linen Summer Shirt',
    description: 'Stay cool and sophisticated in any climate. Our iconic summer shirt is woven from ultra-breathable Italian organic flax linen with a relaxed, tailored fit and custom mother-of-pearl buttons.',
    price: 65.00,
    compareAtPrice: 85.00,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80',
    images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80'],
    category: 'Fashion & Apparel',
    brand: 'Aero',
    rating: 4.5,
    reviewsCount: 37,
    stock: 120,
    sku: 'AE-LN-SH',
    variants: [
      { name: 'Size', options: ['S', 'M', 'L', 'XL'] },
      { name: 'Color', options: ['Cream White', 'Soft Sky', 'Sage Olive'] }
    ],
    isNewArrival: false,
    isFeatured: true,
    isBestSeller: true,
    discount: 23,
    createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'prod-6',
    name: 'Serene Ceramic Essential Oil Diffuser',
    description: 'Transform your home atmosphere. This minimalist ceramic aromatherapy ultrasonic diffuser quietly disperses cool micro-mist with natural wood accents and a warm ambient LED light bar.',
    price: 49.99,
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80',
    images: ['https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80'],
    category: 'Home & Living',
    brand: 'Elysium',
    rating: 4.4,
    reviewsCount: 55,
    stock: 65,
    sku: 'EL-DF-CER',
    variants: [
      { name: 'Finish', options: ['Terracotta', 'Snow White', 'Slate Charcoal'] }
    ],
    isNewArrival: true,
    isFeatured: false,
    isBestSeller: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'prod-7',
    name: 'Apex Carbon-Fiber Gym Kettlebell',
    description: 'Engineered for optimal dynamic hand grip and balanced core motion. Our sweat-proof high-grade matte composite kettlebell avoids floor damage and increases tactical training performance.',
    price: 79.99,
    compareAtPrice: 99.99,
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
    images: ['https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80'],
    category: 'Fitness & Outdoors',
    brand: 'Vanguard',
    rating: 4.8,
    reviewsCount: 29,
    stock: 4,
    sku: 'VG-KB-CPX',
    variants: [
      { name: 'Weight', options: ['12kg', '16kg', '20kg'] }
    ],
    isNewArrival: false,
    isFeatured: false,
    isBestSeller: false,
    discount: 20,
    createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString()
  }
];

const SEED_COUPONS: Coupon[] = [
  { id: 'cp-1', code: 'WELCOME10', type: 'percentage', value: 10, expiryDate: '2027-12-31', usageLimit: 500, usedCount: 12 },
  { id: 'cp-2', code: 'FLAT25', type: 'flat', value: 25.00, expiryDate: '2027-12-31', usageLimit: 100, usedCount: 4 },
  { id: 'cp-3', code: 'SUMMERX', type: 'percentage', value: 20, expiryDate: '2027-09-01', usageLimit: 200, usedCount: 0 }
];

const SEED_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    userId: 'user-2',
    userName: 'Jane Doe',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    rating: 5,
    comment: 'Absolutely spectacular active noise cancelling! These have made my daily train commutes a serene experience. Build quality is top-notch and battery feels like it lasts forever.',
    images: [],
    likes: 24,
    likedBy: [],
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'rev-2',
    productId: 'prod-1',
    userId: 'user-3',
    userName: 'Marcus Sterling',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    rating: 4,
    comment: 'The audio profile is beautiful and highly customizable via EQ. My only minor complain is that they can feel slightly warm on the ears during long sessions, but overall they are amazing.',
    images: [],
    likes: 8,
    likedBy: [],
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
  }
];

const SEED_USERS: User[] = [
  {
    id: 'user-1',
    name: 'Administrator',
    email: 'admin@ecommerce.com',
    passwordHash: 'admin123', // Simulated hashing
    role: 'admin',
    isVerified: true,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
    savedAddresses: [],
    createdAt: new Date(Date.now() - 120 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user-2',
    name: 'Demo Customer',
    email: 'customer@ecommerce.com',
    passwordHash: 'customer123',
    role: 'customer',
    isVerified: true,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    savedAddresses: [
      {
        id: 'addr-1',
        name: 'Jane Doe',
        street: '124 Infinite Loop',
        city: 'Cupertino',
        state: 'CA',
        zipCode: '95014',
        country: 'United States',
        phone: '+1 408-555-0199'
      }
    ],
    createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString()
  }
];

const SEED_SETTINGS: StoreSettings = {
  homeBanner: {
    title: 'Precision Luxury Meets Future Engineering',
    subtitle: 'Elevate your daily workflows and athletic performance with our premium modern catalog.',
    bgImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&auto=format&fit=crop&q=80',
    ctaText: 'Explore Collection'
  },
  aboutUs: 'At Zenith Suite, we believe that everyday objects should be both functional workpieces and aesthetic expressions. We partner with design laboratories around the world to curate premium, sustainably sourced accessories, wearables, and equipment that perfectly integrate with an active, creative lifestyle.',
  faq: [
    { q: 'What is your shipping policy?', a: 'We offer free premium shipping on all orders over $150. Delivery generally takes 3-5 business days depending on location.' },
    { q: 'Can I cancel or edit my order?', a: 'Orders can be modified or cancelled within 1 hour of placement directly from your user dashboard, or by contacting customer support.' },
    { q: 'Do you offer international warranty?', a: 'Yes! All of our premium electronic products carry a comprehensive 2-year international manufacturer warranty.' }
  ],
  contactInfo: {
    email: 'support@zenithsuite.com',
    phone: '+1 (800) 555-0142',
    address: '450 Summit Way, Suite 300, San Francisco, CA 94107'
  }
};

const SEED_ORDERS: Order[] = [
  {
    id: 'ord-8109',
    userId: 'user-2',
    userName: 'Demo Customer',
    userEmail: 'customer@ecommerce.com',
    items: [
      {
        productId: 'prod-1',
        name: 'Zenith Noise-Cancelling Headphones',
        price: 299.99,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        variant: 'Color: Matte Black'
      }
    ],
    shippingAddress: {
      id: 'addr-1',
      name: 'Jane Doe',
      street: '124 Infinite Loop',
      city: 'Cupertino',
      state: 'CA',
      zipCode: '95014',
      country: 'United States',
      phone: '+1 408-555-0199'
    },
    billingAddress: {
      id: 'addr-1',
      name: 'Jane Doe',
      street: '124 Infinite Loop',
      city: 'Cupertino',
      state: 'CA',
      zipCode: '95014',
      country: 'United States',
      phone: '+1 408-555-0199'
    },
    shippingMethod: 'Express Courier ($15.00)',
    paymentMethod: 'Credit Card (Stripe)',
    paymentStatus: 'paid',
    orderStatus: 'shipped',
    subtotal: 299.99,
    shippingFee: 15.00,
    tax: 24.00,
    discountAmount: 0,
    total: 338.99,
    trackingNumber: 'ZN-889102-US',
    timeline: [
      { status: 'Order Placed', timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(), description: 'Order successfully placed by client.' },
      { status: 'Paid', timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000 + 10000).toISOString(), description: 'Payment of $338.99 processed via Stripe Checkout.' },
      { status: 'Processing', timestamp: new Date(Date.now() - 2.5 * 24 * 3600 * 1000).toISOString(), description: 'Order routed to logistics center, packaged, and quality approved.' },
      { status: 'Shipped', timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(), description: 'Carrier picked up parcel. Tracking number: ZN-889102-US' }
    ],
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
  }
];

class MockDatabase {
  private schema: DatabaseSchema = {
    users: [],
    products: [],
    categories: [],
    brands: [],
    orders: [],
    reviews: [],
    coupons: [],
    notifications: [],
    settings: SEED_SETTINGS
  };

  constructor() {
    this.init();
  }

  private init() {
    // Create data directory if doesn't exist
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(DB_PATH)) {
      try {
        const fileContent = fs.readFileSync(DB_PATH, 'utf-8');
        this.schema = JSON.parse(fileContent);
      } catch (err) {
        console.error('Error reading mock database, re-seeding:', err);
        this.seed();
      }
    } else {
      this.seed();
    }
  }

  private seed() {
    this.schema = {
      users: SEED_USERS,
      products: SEED_PRODUCTS,
      categories: SEED_CATEGORIES,
      brands: SEED_BRANDS,
      orders: SEED_ORDERS,
      reviews: SEED_REVIEWS,
      coupons: SEED_COUPONS,
      notifications: [],
      settings: SEED_SETTINGS
    };
    this.save();
  }

  public save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.schema, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error writing to mock database:', err);
    }
  }

  // Getters
  get users() { return this.schema.users; }
  get products() { return this.schema.products; }
  get categories() { return this.schema.categories; }
  get brands() { return this.schema.brands; }
  get orders() { return this.schema.orders; }
  get reviews() { return this.schema.reviews; }
  get coupons() { return this.schema.coupons; }
  get notifications() { return this.schema.notifications; }
  get settings() { return this.schema.settings; }
  set settings(newSettings: StoreSettings) {
    this.schema.settings = newSettings;
    this.save();
  }
}

export const db = new MockDatabase();
