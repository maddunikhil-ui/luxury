import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Product, Category, Brand, CartItem, Order, AppNotification, StoreSettings, Address, Coupon, Review } from './types';

interface AppContextType {
  user: User | null;
  token: string | null;
  products: Product[];
  categories: Category[];
  brands: Brand[];
  cart: CartItem[];
  wishlist: Product[];
  orders: Order[];
  notifications: AppNotification[];
  settings: StoreSettings | null;
  currentView: string; // 'home' | 'shop' | 'product-details' | 'cart' | 'checkout' | 'orders' | 'profile' | 'admin' | 'faq-about' | 'auth'
  selectedProductId: string | null;
  selectedOrderId: string | null;
  searchQuery: string;
  selectedCategory: string;
  selectedBrand: string;
  loading: boolean;
  error: string | null;
  
  // Actions
  setView: (view: string, extraParams?: { productId?: string; orderId?: string }) => void;
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (c: string) => void;
  setSelectedBrand: (b: string) => void;
  
  // Auth
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: { name?: string; avatar?: string; savedAddresses?: Address[] }) => Promise<void>;
  
  // Cart & Wishlist
  addToCart: (product: Product, variant?: string) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  updateCartQty: (productId: string, qty: number, variant?: string) => void;
  clearCart: () => void;
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  
  // Checkout & Orders
  validateCoupon: (code: string) => Promise<Coupon | null>;
  placeOrder: (orderData: {
    items: any[];
    shippingAddress: Address;
    billingAddress?: Address;
    shippingMethod: string;
    paymentMethod: string;
    couponCode?: string;
    pricingSummary: {
      subtotal: number;
      shippingFee: number;
      tax: number;
      discountAmount: number;
      total: number;
    };
  }) => Promise<Order | null>;
  cancelOrder: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: string) => Promise<void>;
  
  // Reviews
  addReview: (productId: string, rating: number, comment: string) => Promise<Review | null>;
  likeReview: (reviewId: string) => Promise<void>;
  
  // Admin Product CRUD
  createProduct: (productData: Partial<Product>) => Promise<Product | null>;
  updateProduct: (productId: string, productData: Partial<Product>) => Promise<Product | null>;
  deleteProduct: (productId: string) => Promise<boolean>;
  
  // Admin User & CMS
  getAllUsers: () => Promise<any[]>;
  updateStoreSettings: (newSettings: Partial<StoreSettings>) => Promise<void>;
  
  // AI Recommendations
  getAiRecommendations: (cartItems: CartItem[], category: string) => Promise<{ recommendations: Product[]; aiAnalysis: string }>;
  getAiTagline: (name: string, desc: string) => Promise<string>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  
  const [currentView, setCurrentView] = useState<string>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [searchQuery, setSearchQueryState] = useState<string>('');
  const [selectedCategory, setSelectedCategoryState] = useState<string>('All');
  const [selectedBrand, setSelectedBrandState] = useState<string>('All');
  
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize and load persistent elements
  useEffect(() => {
    // Restore User Session
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }

    // Restore Local Cart
    const storedCart = localStorage.getItem('cart');
    if (storedCart) {
      setCart(JSON.parse(storedCart));
    }

    // Restore Wishlist
    const storedWishlist = localStorage.getItem('wishlist');
    if (storedWishlist) {
      setWishlist(JSON.parse(storedWishlist));
    }

    // Fetch initial parameters from backend
    fetchCatalog();
    fetchCMS();
  }, []);

  // Sync Cart to localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Sync Wishlist to localStorage
  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Sync active orders & notifications when user log state changes
  useEffect(() => {
    if (user && token) {
      fetchOrders();
      fetchNotifications();
    } else {
      setOrders([]);
      setNotifications([]);
    }
  }, [user, token]);

  const setView = (view: string, extraParams?: { productId?: string; orderId?: string }) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (extraParams?.productId) setSelectedProductId(extraParams.productId);
    if (extraParams?.orderId) setSelectedOrderId(extraParams.orderId);
  };

  const setSearchQuery = (q: string) => {
    setSearchQueryState(q);
    setView('shop');
  };

  const setSelectedCategory = (c: string) => {
    setSelectedCategoryState(c);
    setView('shop');
  };

  const setSelectedBrand = (b: string) => {
    setSelectedBrandState(b);
    setView('shop');
  };

  // --- API OPERATIONS ---

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const [resProd, resCat, resBrand] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
        fetch('/api/brands')
      ]);
      
      if (resProd.ok) setProducts(await resProd.json());
      if (resCat.ok) setCategories(await resCat.json());
      if (resBrand.ok) setBrands(await resBrand.json());
    } catch (err) {
      console.error('Error fetching catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCMS = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        setSettings(await res.json());
      }
    } catch (err) {
      console.error('Error loading CMS settings:', err);
    }
  };

  const fetchOrders = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setOrders(await res.json());
      }
    } catch (err) {
      console.error('Error loading orders:', err);
    }
  };

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(await res.json());
      }
    } catch (err) {
      console.error('Error loading notifications:', err);
    }
  };

  // Auth Operations
  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return false;
      }
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      setView('home');
      return true;
    } catch (err) {
      setError('Server unreachable. Please check connection.');
      return false;
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        return false;
      }
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      setView('home');
      return true;
    } catch (err) {
      setError('Server unreachable. Please check connection.');
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setView('home');
  };

  const updateProfile = async (data: { name?: string; avatar?: string; savedAddresses?: Address[] }) => {
    if (!user || !token) return;
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        const updatedUser = await res.json();
        const finalUser = { ...user, ...updatedUser };
        setUser(finalUser);
        localStorage.setItem('user', JSON.stringify(finalUser));
      }
    } catch (err) {
      console.error('Error updating profile:', err);
    }
  };

  // Cart Operations
  const addToCart = (product: Product, variant?: string) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.productId === product.id && item.variant === variant
      );
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += 1;
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image,
          stock: product.stock,
          variant: variant
        }
      ];
    });
  };

  const removeFromCart = (productId: string, variant?: string) => {
    setCart((prev) => prev.filter((item) => !(item.productId === productId && item.variant === variant)));
  };

  const updateCartQty = (productId: string, qty: number, variant?: string) => {
    if (qty <= 0) {
      removeFromCart(productId, variant);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variant === variant ? { ...item, quantity: qty } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  // Wishlist Operations
  const addToWishlist = (product: Product) => {
    if (!wishlist.find((p) => p.id === product.id)) {
      setWishlist((prev) => [...prev, product]);
    }
  };

  const removeFromWishlist = (productId: string) => {
    setWishlist((prev) => prev.filter((p) => p.id !== productId));
  };

  // Coupons
  const validateCoupon = async (code: string): Promise<Coupon | null> => {
    try {
      const res = await fetch(`/api/coupons/validate/${code}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error('Error validating coupon:', err);
    }
    return null;
  };

  // Place Order
  const placeOrder = async (orderData: {
    items: any[];
    shippingAddress: Address;
    billingAddress?: Address;
    shippingMethod: string;
    paymentMethod: string;
    couponCode?: string;
    pricingSummary: {
      subtotal: number;
      shippingFee: number;
      tax: number;
      discountAmount: number;
      total: number;
    };
  }): Promise<Order | null> => {
    if (!token) return null;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderData)
      });
      if (res.ok) {
        const order = await res.json();
        setOrders((prev) => [order, ...prev]);
        clearCart();
        fetchCatalog(); // Refresh stocks
        fetchNotifications();
        return order;
      }
    } catch (err) {
      console.error('Error placing order:', err);
    }
    return null;
  };

  const cancelOrder = async (orderId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ orderStatus: 'cancelled' })
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (err) {
      console.error('Error cancelling order:', err);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ orderStatus: status })
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  // Review Operations
  const addReview = async (productId: string, rating: number, comment: string): Promise<Review | null> => {
    if (!token) return null;
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, rating, comment })
      });
      if (res.ok) {
        const review = await res.json();
        fetchCatalog(); // Refresh average rating
        return review;
      }
    } catch (err) {
      console.error('Error creating review:', err);
    }
    return null;
  };

  const likeReview = async (reviewId: string) => {
    if (!token) return;
    try {
      await fetch(`/api/reviews/${reviewId}/like`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (err) {
      console.error('Error liking review:', err);
    }
  };

  // Admin Product Operations
  const createProduct = async (productData: Partial<Product>): Promise<Product | null> => {
    if (!token) return null;
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        const prod = await res.json();
        setProducts((prev) => [prod, ...prev]);
        return prod;
      }
    } catch (err) {
      console.error('Error creating product:', err);
    }
    return null;
  };

  const updateProduct = async (productId: string, productData: Partial<Product>): Promise<Product | null> => {
    if (!token) return null;
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });
      if (res.ok) {
        const updated = await res.json();
        setProducts((prev) => prev.map((p) => p.id === productId ? updated : p));
        return updated;
      }
    } catch (err) {
      console.error('Error updating product:', err);
    }
    return null;
  };

  const deleteProduct = async (productId: string): Promise<boolean> => {
    if (!token) return false;
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        return true;
      }
    } catch (err) {
      console.error('Error deleting product:', err);
    }
    return false;
  };

  // Users listing
  const getAllUsers = async (): Promise<any[]> => {
    if (!token) return [];
    try {
      const res = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error('Error loading users:', err);
    }
    return [];
  };

  const updateStoreSettings = async (newSettings: Partial<StoreSettings>) => {
    if (!token) return;
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSettings)
      });
      if (res.ok) {
        setSettings(await res.json());
      }
    } catch (err) {
      console.error('Error saving settings:', err);
    }
  };

  // AI Recommendations
  const getAiRecommendations = async (cartItems: CartItem[], category: string) => {
    try {
      const res = await fetch('/api/ai/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartItems, historyCategory: category })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error('AI recs failed:', err);
    }
    return { recommendations: products.slice(0, 3), aiAnalysis: 'Handpicked products that perfectly complement each other.' };
  };

  const getAiTagline = async (name: string, desc: string) => {
    try {
      const res = await fetch('/api/ai/tagline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName: name, description: desc })
      });
      if (res.ok) {
        const data = await res.json();
        return data.tagline;
      }
    } catch (err) {
      console.error('AI tagline failed:', err);
    }
    return 'Modern engineering for elegant lifestyles.';
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        products,
        categories,
        brands,
        cart,
        wishlist,
        orders,
        notifications,
        settings,
        currentView,
        selectedProductId,
        selectedOrderId,
        searchQuery,
        selectedCategory,
        selectedBrand,
        loading,
        error,
        setView,
        setSearchQuery,
        setSelectedCategory,
        setSelectedBrand,
        login,
        register,
        logout,
        updateProfile,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        addToWishlist,
        removeFromWishlist,
        validateCoupon,
        placeOrder,
        cancelOrder,
        updateOrderStatus,
        addReview,
        likeReview,
        createProduct,
        updateProduct,
        deleteProduct,
        getAllUsers,
        updateStoreSettings,
        getAiRecommendations,
        getAiTagline
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
};
