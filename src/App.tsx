import React from 'react';
import { AppProvider, useApp } from './AppContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { ShopView } from './components/ShopView';
import { ProductDetailsView } from './components/ProductDetailsView';
import { CartView } from './components/CartView';
import { CheckoutFlow } from './components/CheckoutFlow';
import { OrdersView } from './components/OrdersView';
import { ProfileView } from './components/ProfileView';
import { AuthView } from './components/AuthView';
import { AdminDashboard } from './components/AdminDashboard';
import { AboutFAQView } from './components/AboutFAQView';

const NavigationRouter: React.FC = () => {
  const { currentView } = useApp();

  const renderCurrentPage = () => {
    switch (currentView) {
      case 'home':
        return <HomeView />;
      case 'shop':
        return <ShopView />;
      case 'product-details':
        return <ProductDetailsView />;
      case 'cart':
        return <CartView />;
      case 'checkout':
        return <CheckoutFlow />;
      case 'orders':
        return <OrdersView />;
      case 'profile':
        return <ProfileView />;
      case 'auth':
        return <AuthView />;
      case 'admin':
        return <AdminDashboard />;
      case 'faq-about':
        return <AboutFAQView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-950 font-sans selection:bg-gray-900 selection:text-white">
      {/* Top Header Navigation */}
      <Header />

      {/* Main viewport transition wrapper */}
      <main className="flex-1 pb-16">
        {renderCurrentPage()}
      </main>

      {/* Bottom Footer block */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <NavigationRouter />
    </AppProvider>
  );
}
