import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db, User, Product, Order, Review, Coupon, Address, StoreSettings } from './src/server/db';
import { GoogleGenAI } from '@google/genai';

// Initialize Gemini client lazily, with fallback if API key is missing
let aiClient: any = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middlewares
  app.use(express.json());

  // Request logs helper
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // CORS headers
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Simple token verification simulation middleware
  const authenticateUser = (req: Request, res: Response, next: () => void) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized. Access token is missing or invalid.' });
    }
    const token = authHeader.split(' ')[1];
    const user = db.users.find((u) => u.id === token || u.email === token);
    if (!user) {
      return res.status(401).json({ error: 'Invalid authentication credentials.' });
    }
    (req as any).user = user;
    next();
  };

  const authenticateAdmin = (req: Request, res: Response, next: () => void) => {
    authenticateUser(req, res, () => {
      const user = (req as any).user;
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden. Admin privileges required.' });
      }
      next();
    });
  };

  // --- REST API ENDPOINTS ---

  // 1. AUTHENTICATION
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required.' });
    }

    const existingUser = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: 'Email address is already registered.' });
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      passwordHash: password, // Simulated hash
      role: 'customer',
      isVerified: true, // Auto verify for ease of testing
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      savedAddresses: [],
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    db.save();

    res.status(201).json({
      message: 'Account registered successfully.',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isVerified: newUser.isVerified,
        avatar: newUser.avatar,
      },
      token: newUser.id, // Simple token representation
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === password
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password credentials.' });
    }

    res.status(200).json({
      message: 'Login successful.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
        savedAddresses: user.savedAddresses,
      },
      token: user.id,
    });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    res.status(200).json({ message: 'Logged out successfully.' });
  });

  app.post('/api/auth/refresh', (req: Request, res: Response) => {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }
    const user = db.users.find((u) => u.id === token);
    if (!user) {
      return res.status(401).json({ error: 'Invalid refresh token.' });
    }
    res.status(200).json({ token: user.id });
  });

  app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
    const { email } = req.body;
    const user = db.users.find((u) => u.email.toLowerCase() === email?.toLowerCase());
    if (!user) {
      return res.status(404).json({ error: 'No account found with this email.' });
    }
    // Simulate email dispatch
    res.status(200).json({ message: 'Password reset link sent to registered email address.' });
  });

  app.post('/api/auth/reset-password', (req: Request, res: Response) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required.' });
    }
    const user = db.users.find((u) => u.id === token || u.email === token);
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired password reset token.' });
    }
    user.passwordHash = newPassword;
    db.save();
    res.status(200).json({ message: 'Password changed successfully.' });
  });

  // 2. PRODUCTS
  app.get('/api/products', (req: Request, res: Response) => {
    let list = [...db.products];

    // Filter by Category
    const category = req.query.category as string;
    if (category && category !== 'All') {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    // Filter by Brand
    const brand = req.query.brand as string;
    if (brand && brand !== 'All') {
      list = list.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
    }

    // Search query
    const search = req.query.search as string;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }

    // Filter by Price range
    const minPrice = parseFloat(req.query.minPrice as string);
    const maxPrice = parseFloat(req.query.maxPrice as string);
    if (!isNaN(minPrice)) {
      list = list.filter((p) => p.price >= minPrice);
    }
    if (!isNaN(maxPrice)) {
      list = list.filter((p) => p.price <= maxPrice);
    }

    // Filter by Rating
    const rating = parseFloat(req.query.rating as string);
    if (!isNaN(rating)) {
      list = list.filter((p) => p.rating >= rating);
    }

    // Sorting
    const sortBy = req.query.sortBy as string;
    if (sortBy === 'price-low-high') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high-low') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      // Default: Newest
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.status(200).json(list);
  });

  app.get('/api/products/:id', (req: Request, res: Response) => {
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.status(200).json(product);
  });

  app.post('/api/products', authenticateAdmin, (req: Request, res: Response) => {
    const { name, description, price, compareAtPrice, image, category, brand, stock, sku, variants, discount } = req.body;
    if (!name || !description || !price || !category || !brand || stock === undefined) {
      return res.status(400).json({ error: 'Required fields missing.' });
    }

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name,
      description,
      price: parseFloat(price),
      compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : undefined,
      image: image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      images: [image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'],
      category,
      brand,
      rating: 5.0,
      reviewsCount: 0,
      stock: parseInt(stock),
      sku: sku || `SKU-${Date.now().toString().slice(-6)}`,
      variants: variants || [],
      isNewArrival: true,
      isFeatured: false,
      isBestSeller: false,
      discount: discount ? parseInt(discount) : undefined,
      createdAt: new Date().toISOString(),
    };

    db.products.push(newProduct);
    db.save();
    res.status(201).json(newProduct);
  });

  app.put('/api/products/:id', authenticateAdmin, (req: Request, res: Response) => {
    const productIndex = db.products.findIndex((p) => p.id === req.params.id);
    if (productIndex === -1) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const existing = db.products[productIndex];
    const updated: Product = {
      ...existing,
      ...req.body,
      id: existing.id, // Cannot change ID
      price: req.body.price !== undefined ? parseFloat(req.body.price) : existing.price,
      stock: req.body.stock !== undefined ? parseInt(req.body.stock) : existing.stock,
    };

    db.products[productIndex] = updated;
    db.save();
    res.status(200).json(updated);
  });

  app.delete('/api/products/:id', authenticateAdmin, (req: Request, res: Response) => {
    const productIndex = db.products.findIndex((p) => p.id === req.params.id);
    if (productIndex === -1) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    db.products.splice(productIndex, 1);
    db.save();
    res.status(200).json({ message: 'Product deleted successfully.' });
  });

  // 3. CATEGORIES & BRANDS
  app.get('/api/categories', (req: Request, res: Response) => {
    res.status(200).json(db.categories);
  });

  app.post('/api/categories', authenticateAdmin, (req: Request, res: Response) => {
    const { name, image } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Category name is required.' });
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newCategory = {
      id: `cat-${Date.now()}`,
      name,
      slug,
      image: image || 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop&q=80',
    };
    db.categories.push(newCategory);
    db.save();
    res.status(201).json(newCategory);
  });

  app.delete('/api/categories/:id', authenticateAdmin, (req: Request, res: Response) => {
    const index = db.categories.findIndex((c) => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Category not found.' });
    db.categories.splice(index, 1);
    db.save();
    res.status(200).json({ message: 'Category deleted successfully.' });
  });

  app.get('/api/brands', (req: Request, res: Response) => {
    res.status(200).json(db.brands);
  });

  app.post('/api/brands', authenticateAdmin, (req: Request, res: Response) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Brand name required.' });
    const newBrand = {
      id: `brand-${Date.now()}`,
      name,
      logo: name.charAt(0).toUpperCase(),
    };
    db.brands.push(newBrand);
    db.save();
    res.status(201).json(newBrand);
  });

  // 4. ORDERS
  app.post('/api/orders', authenticateUser, (req: Request, res: Response) => {
    const { items, shippingAddress, billingAddress, shippingMethod, paymentMethod, couponCode, pricingSummary } = req.body;
    const user = (req as any).user;

    if (!items || items.length === 0 || !shippingAddress) {
      return res.status(400).json({ error: 'Cart items and shipping address are required.' });
    }

    // Decrease product stocks
    for (const item of items) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }

    const newOrder: Order = {
      id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      items,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      shippingMethod: shippingMethod || 'Standard Ground ($0.00)',
      paymentMethod: paymentMethod || 'Credit Card (Stripe)',
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'pending' : 'paid',
      orderStatus: 'pending',
      subtotal: pricingSummary.subtotal,
      shippingFee: pricingSummary.shippingFee,
      tax: pricingSummary.tax,
      discountAmount: pricingSummary.discountAmount || 0,
      total: pricingSummary.total,
      couponCode: couponCode,
      trackingNumber: `ZN-${Math.floor(100000 + Math.random() * 900000)}-US`,
      timeline: [
        { status: 'Order Placed', timestamp: new Date().toISOString(), description: 'Order successfully placed by client.' },
        { status: 'Payment Complete', timestamp: new Date().toISOString(), description: paymentMethod === 'Cash on Delivery' ? 'To be collected upon receipt.' : 'Payment processed via Stripe checkout simulator.' }
      ],
      createdAt: new Date().toISOString(),
    };

    db.orders.push(newOrder);

    // Create a transaction notification for user
    db.notifications.push({
      id: `notif-${Date.now()}`,
      userId: user.id,
      title: 'Order Placed Successfully 🎉',
      message: `Your order #${newOrder.id} of $${newOrder.total.toFixed(2)} is being processed.`,
      type: 'order',
      read: false,
      createdAt: new Date().toISOString()
    });

    db.save();
    res.status(201).json(newOrder);
  });

  app.get('/api/orders', authenticateUser, (req: Request, res: Response) => {
    const user = (req as any).user;
    if (user.role === 'admin') {
      // Admins see all orders
      res.status(200).json(db.orders);
    } else {
      // Customers see their own
      const myOrders = db.orders.filter((o) => o.userId === user.id);
      res.status(200).json(myOrders);
    }
  });

  app.get('/api/orders/:id', authenticateUser, (req: Request, res: Response) => {
    const user = (req as any).user;
    const order = db.orders.find((o) => o.id === req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    // Access control
    if (user.role !== 'admin' && order.userId !== user.id) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    res.status(200).json(order);
  });

  app.patch('/api/orders/:id', authenticateAdmin, (req: Request, res: Response) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const { orderStatus, paymentStatus, trackingNumber } = req.body;

    if (orderStatus) {
      order.orderStatus = orderStatus;
      order.timeline.push({
        status: orderStatus.charAt(0).toUpperCase() + orderStatus.slice(1),
        timestamp: new Date().toISOString(),
        description: `Order status updated to: ${orderStatus}.`
      });

      // User notification
      db.notifications.push({
        id: `notif-${Date.now()}`,
        userId: order.userId,
        title: `Order #${order.id} Updated 📦`,
        message: `Your order is now: ${orderStatus}.`,
        type: 'order',
        read: false,
        createdAt: new Date().toISOString()
      });
    }

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }

    if (trackingNumber) {
      order.trackingNumber = trackingNumber;
    }

    db.save();
    res.status(200).json(order);
  });

  // 5. USERS (ADMIN ACCESS OR SELF ACCOUNT)
  app.get('/api/users', authenticateAdmin, (req: Request, res: Response) => {
    // Return users without passwords
    const list = db.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isVerified: u.isVerified,
      avatar: u.avatar,
      createdAt: u.createdAt
    }));
    res.status(200).json(list);
  });

  app.get('/api/users/:id', authenticateUser, (req: Request, res: Response) => {
    const reqUser = (req as any).user;
    if (reqUser.role !== 'admin' && reqUser.id !== req.params.id) {
      return res.status(403).json({ error: 'Forbidden. No access to other profiles.' });
    }

    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.status(200).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      avatar: user.avatar,
      savedAddresses: user.savedAddresses,
      createdAt: user.createdAt
    });
  });

  app.put('/api/users/:id', authenticateUser, (req: Request, res: Response) => {
    const reqUser = (req as any).user;
    if (reqUser.role !== 'admin' && reqUser.id !== req.params.id) {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    const userIndex = db.users.findIndex((u) => u.id === req.params.id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const u = db.users[userIndex];
    const { name, avatar, savedAddresses } = req.body;

    if (name) u.name = name;
    if (avatar) u.avatar = avatar;
    if (savedAddresses) u.savedAddresses = savedAddresses;

    db.save();
    res.status(200).json({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: u.avatar,
      savedAddresses: u.savedAddresses,
    });
  });

  app.delete('/api/users/:id', authenticateAdmin, (req: Request, res: Response) => {
    const index = db.users.findIndex((u) => u.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'User not found.' });
    db.users.splice(index, 1);
    db.save();
    res.status(200).json({ message: 'User deleted or banned.' });
  });

  // Promote/demote role
  app.patch('/api/users/:id/role', authenticateAdmin, (req: Request, res: Response) => {
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    user.role = req.body.role || 'customer';
    db.save();
    res.status(200).json(user);
  });

  // 6. COUPONS
  app.get('/api/coupons', (req: Request, res: Response) => {
    res.status(200).json(db.coupons);
  });

  app.get('/api/coupons/validate/:code', (req: Request, res: Response) => {
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === req.params.code.toUpperCase());
    if (!coupon) {
      return res.status(404).json({ error: 'Invalid coupon code.' });
    }
    const isExpired = new Date(coupon.expiryDate).getTime() < Date.now();
    if (isExpired) {
      return res.status(400).json({ error: 'Coupon code has expired.' });
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ error: 'Coupon code usage limit exceeded.' });
    }

    res.status(200).json({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value
    });
  });

  app.post('/api/coupons', authenticateAdmin, (req: Request, res: Response) => {
    const { code, type, value, expiryDate, usageLimit } = req.body;
    if (!code || !type || value === undefined) {
      return res.status(400).json({ error: 'Required fields missing.' });
    }
    const newCoupon: Coupon = {
      id: `cp-${Date.now()}`,
      code: code.toUpperCase(),
      type,
      value: parseFloat(value),
      expiryDate: expiryDate || '2027-12-31',
      usageLimit: usageLimit ? parseInt(usageLimit) : 100,
      usedCount: 0
    };
    db.coupons.push(newCoupon);
    db.save();
    res.status(201).json(newCoupon);
  });

  app.delete('/api/coupons/:id', authenticateAdmin, (req: Request, res: Response) => {
    const index = db.coupons.findIndex((c) => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Coupon not found.' });
    db.coupons.splice(index, 1);
    db.save();
    res.status(200).json({ message: 'Coupon deleted successfully.' });
  });

  // 7. REVIEWS
  app.get('/api/reviews/:productId', (req: Request, res: Response) => {
    const reviews = db.reviews.filter((r) => r.productId === req.params.productId);
    res.status(200).json(reviews);
  });

  app.post('/api/reviews', authenticateUser, (req: Request, res: Response) => {
    const { productId, rating, comment } = req.body;
    const user = (req as any).user;

    if (!productId || !rating || !comment) {
      return res.status(400).json({ error: 'Product ID, rating, and review text are required.' });
    }

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      productId,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      rating: parseInt(rating),
      comment,
      images: [],
      likes: 0,
      likedBy: [],
      createdAt: new Date().toISOString()
    };

    db.reviews.push(newReview);

    // Update product rating average
    const product = db.products.find((p) => p.id === productId);
    if (product) {
      const pReviews = db.reviews.filter((r) => r.productId === productId);
      const totalRating = pReviews.reduce((sum, r) => sum + r.rating, 0);
      product.rating = parseFloat((totalRating / pReviews.length).toFixed(1));
      product.reviewsCount = pReviews.length;
    }

    db.save();
    res.status(201).json(newReview);
  });

  app.post('/api/reviews/:id/like', authenticateUser, (req: Request, res: Response) => {
    const user = (req as any).user;
    const review = db.reviews.find((r) => r.id === req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found.' });

    const likedIdx = review.likedBy.indexOf(user.id);
    if (likedIdx > -1) {
      // Unlike
      review.likedBy.splice(likedIdx, 1);
      review.likes = Math.max(0, review.likes - 1);
    } else {
      // Like
      review.likedBy.push(user.id);
      review.likes += 1;
    }
    db.save();
    res.status(200).json(review);
  });

  // 8. NOTIFICATIONS
  app.get('/api/notifications', authenticateUser, (req: Request, res: Response) => {
    const user = (req as any).user;
    const list = db.notifications.filter((n) => n.userId === user.id);
    res.status(200).json(list);
  });

  app.patch('/api/notifications/read', authenticateUser, (req: Request, res: Response) => {
    const user = (req as any).user;
    db.notifications
      .filter((n) => n.userId === user.id)
      .forEach((n) => n.read = true);
    db.save();
    res.status(200).json({ message: 'All notifications marked read.' });
  });

  // 9. SETTINGS CMS
  app.get('/api/settings', (req: Request, res: Response) => {
    res.status(200).json(db.settings);
  });

  app.put('/api/settings', authenticateAdmin, (req: Request, res: Response) => {
    db.settings = {
      ...db.settings,
      ...req.body
    };
    res.status(200).json(db.settings);
  });

  // 10. PAYMENTS (STRIPE INTEGRATION SIMULATOR)
  app.post('/api/payment/create-checkout', authenticateUser, (req: Request, res: Response) => {
    const { items, couponCode } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'No items in payment request.' });
    }
    // Return a session token simulation
    res.status(200).json({
      sessionId: `stripe-session-${Date.now()}`,
      url: `/checkout-success?session_id=stripe-${Date.now()}`
    });
  });

  app.post('/api/payment/webhook', (req: Request, res: Response) => {
    // Simulated webhook
    res.status(200).json({ received: true });
  });

  // 11. GEMINI AI: ADVANCED PRODUCT RECOMMENDATION & COPYWRITING
  app.post('/api/ai/recommendations', async (req: Request, res: Response) => {
    const { cartItems, historyCategory } = req.body;
    const ai = getGeminiClient();

    // Setup heuristic fallback recommendations in case AI key is missing or fails
    const defaultRecs = db.products.slice(0, 3);

    if (!ai) {
      console.log('Gemini API key is missing. Using high-quality default recommendation catalog.');
      return res.status(200).json({
        recommendations: defaultRecs,
        aiAnalysis: 'We designed these tailored suggestions to balance your aesthetic, utilizing high-quality minimalist tech gear and luxury garments that complement one another.'
      });
    }

    try {
      const cartDesc = cartItems && cartItems.length > 0
        ? cartItems.map((i: any) => `${i.name} (Qty: ${i.quantity})`).join(', ')
        : 'none';
      const prompt = `You are a high-end luxury fashion and electronics personal shopper.
The user's current shopping cart contains: [${cartDesc}].
Their historical preferred category is: "${historyCategory || 'Electronics'}".
Here is our catalog of available products:
${JSON.stringify(db.products.map(p => ({ id: p.id, name: p.name, category: p.category, price: p.price, desc: p.description })))}

Please:
1. Select exactly 3 product IDs from our catalog that would be the absolute best cross-sell or up-sell recommendation.
2. Provide a 2-sentence sophisticated and polished design rationale explaining why these items elevate their lifestyle, keeping a polite, high-end editorial tone.

Return the result as a raw JSON object containing:
{
  "recommendedIds": ["prod-x", "prod-y", "prod-z"],
  "rationale": "Your 2-sentence highly elegant fashion analysis here."
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const responseText = response.text || '';
      const data = JSON.parse(responseText.trim());
      
      const recProducts = db.products.filter(p => data.recommendedIds?.includes(p.id));
      const finalRecs = recProducts.length > 0 ? recProducts : defaultRecs;

      res.status(200).json({
        recommendations: finalRecs,
        aiAnalysis: data.rationale || 'These recommendations combine professional acoustics and minimalist carrying options to form a streamlined travel companion set.'
      });
    } catch (err) {
      console.error('Gemini AI recommendation failed, falling back gracefully:', err);
      res.status(200).json({
        recommendations: defaultRecs,
        aiAnalysis: 'Curated by our expert staff to seamlessly integrate with your premium electronic and apparel setup.'
      });
    }
  });

  // AI helper to generate high-converting taglines for Admin dashboard
  app.post('/api/ai/tagline', async (req: Request, res: Response) => {
    const { productName, description } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(200).json({ tagline: 'Modern engineering for elegant lifestyles.' });
    }

    try {
      const prompt = `Create a punchy, ultra-modern, high-end marketing tagline (maximum 6 words) for this product: "${productName}".
Description of product: "${description}".
Be sophisticated, modern, and avoid generic clichés. Return only the tagline text.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt
      });

      res.status(200).json({ tagline: (response.text || 'Engineering refined luxury.').replace(/"/g, '').trim() });
    } catch (err) {
      res.status(200).json({ tagline: 'Modern elegance meets functional performance.' });
    }
  });

  // --- VITE DEV / PRODUCTION INTEGRATION MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running securely on http://0.0.0.0:${PORT}`);
  });
}

startServer();
