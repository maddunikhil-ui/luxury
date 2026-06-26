import React, { useState } from 'react';
import { useApp } from '../AppContext';
import { ShoppingBag, Heart, User, Search, Bell, Menu, X, ShieldAlert, LogOut } from 'lucide-react';

export const Header: React.FC = () => {
  const {
    user,
    cart,
    wishlist,
    notifications,
    setView,
    setSearchQuery,
    logout
  } = useApp();

  const [searchVal, setSearchVal] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifs = notifications.filter(n => !n.read).length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      setSearchQuery(searchVal);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center gap-8">
          <button 
            onClick={() => setView('home')} 
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-gray-950"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-900 text-white font-mono font-black">
              Z
            </div>
            <span>ZENITH</span>
          </button>

          {/* Nav Categories */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <button onClick={() => setView('shop')} className="hover:text-gray-900 transition-colors">Shop All</button>
            <button onClick={() => { setSearchQuery(''); setView('shop'); }} className="hover:text-gray-900 transition-colors">New Arrivals</button>
            <button onClick={() => setView('faq-about')} className="hover:text-gray-900 transition-colors">About & FAQ</button>
          </nav>
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="hidden sm:flex relative max-w-md w-full mx-4">
          <input
            type="text"
            placeholder="Search premium apparel, electronics..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-full rounded-full border border-gray-200 bg-gray-50/50 py-2 pl-4 pr-10 text-sm outline-none transition-all focus:border-gray-900 focus:bg-white focus:ring-1 focus:ring-gray-900"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-950">
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Wishlist */}
          <button 
            onClick={() => setView('profile')} 
            className="relative p-2 text-gray-600 hover:text-gray-950 hover:bg-gray-50 rounded-full transition-all"
            title="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-semibold text-white animate-pulse">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart */}
          <button 
            onClick={() => setView('cart')} 
            className="relative p-2 text-gray-600 hover:text-gray-950 hover:bg-gray-50 rounded-full transition-all"
            title="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-gray-950 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)} 
              className="relative p-2 text-gray-600 hover:text-gray-950 hover:bg-gray-50 rounded-full transition-all"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifs > 0 && (
                <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-amber-500"></span>
              )}
            </button>
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-100 bg-white p-4 shadow-xl ring-1 ring-black/5 z-50">
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Notifications</h4>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">{unreadNotifs} unread</span>
                </div>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-xs text-gray-400">No active alerts or shipping updates.</p>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="p-2 hover:bg-gray-50 rounded-lg text-xs border-b border-gray-50 last:border-0">
                        <div className="flex justify-between font-semibold text-gray-900 mb-0.5">
                          <span>{n.title}</span>
                          <span className="text-[10px] font-normal text-gray-400">{new Date(n.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-gray-500 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account Profile */}
          <div className="relative">
            {user ? (
              <>
                <button 
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 rounded-full p-1 border border-gray-100 hover:bg-gray-50 transition-all cursor-pointer"
                >
                  <img src={user.avatar} alt={user.name} className="h-7 w-7 rounded-full object-cover" referrerPolicy="no-referrer" />
                  <span className="hidden sm:inline text-xs font-semibold text-gray-800 pr-1">{user.name.split(' ')[0]}</span>
                </button>
                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-100 bg-white p-2 shadow-xl ring-1 ring-black/5 z-50">
                    <div className="px-3 py-2 border-b border-gray-50 mb-1">
                      <p className="text-xs text-gray-400">Signed in as</p>
                      <p className="text-sm font-semibold text-gray-900 truncate">{user.email}</p>
                    </div>
                    <button 
                      onClick={() => { setView('profile'); setShowUserDropdown(false); }} 
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 hover:text-gray-950 transition-colors"
                    >
                      <User className="h-4 w-4 text-gray-400" />
                      <span>My Profile</span>
                    </button>
                    <button 
                      onClick={() => { setView('orders'); setShowUserDropdown(false); }} 
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 hover:text-gray-950 transition-colors"
                    >
                      <ShoppingBag className="h-4 w-4 text-gray-400" />
                      <span>Order History</span>
                    </button>
                    {user.role === 'admin' && (
                      <button 
                        onClick={() => { setView('admin'); setShowUserDropdown(false); }} 
                        className="flex w-full items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-left text-xs font-semibold text-gray-900 hover:bg-gray-100 transition-colors"
                      >
                        <ShieldAlert className="h-4 w-4 text-amber-600" />
                        <span>Admin Dashboard</span>
                      </button>
                    )}
                    <button 
                      onClick={() => { logout(); setShowUserDropdown(false); }} 
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors mt-1 border-t border-gray-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button 
                onClick={() => setView('auth')} 
                className="flex items-center gap-1.5 rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-gray-800 transition-all cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                <span>Log In</span>
              </button>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="p-2 text-gray-600 md:hidden hover:bg-gray-50 rounded-lg"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-3 md:hidden flex flex-col gap-3">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder="Search products..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-4 pr-10 text-sm outline-none focus:border-gray-900 focus:bg-white"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Search className="h-4 w-4" />
            </button>
          </form>
          <div className="flex flex-col gap-2.5 font-medium text-gray-700 text-sm">
            <button onClick={() => { setView('shop'); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-gray-950">Shop Catalog</button>
            <button onClick={() => { setSearchQuery(''); setView('shop'); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-gray-950">New Arrivals</button>
            <button onClick={() => { setView('faq-about'); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-gray-950">About Us & FAQ</button>
            {user && (
              <>
                <button onClick={() => { setView('profile'); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-gray-950">My Profile</button>
                <button onClick={() => { setView('orders'); setMobileMenuOpen(false); }} className="text-left py-2 hover:text-gray-950">My Orders</button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
