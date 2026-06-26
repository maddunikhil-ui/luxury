import React from 'react';
import { Product } from '../types';
import { useApp } from '../AppContext';
import { Heart, Star, ShoppingCart, Info } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, wishlist, addToWishlist, removeFromWishlist, setView } = useApp();

  const isWishlisted = wishlist.some((p) => p.id === product.id);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
  };

  const discountAmount = product.compareAtPrice 
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  return (
    <div 
      onClick={() => setView('product-details', { productId: product.id })}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white transition-all hover:shadow-xl hover:-translate-y-1 cursor-pointer"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <img 
          src={product.image} 
          alt={product.name} 
          className="h-full w-full object-cover object-center transition-all duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5 z-10">
          {product.isNewArrival && (
            <span className="rounded bg-gray-950 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
              New
            </span>
          )}
          {discountAmount > 0 && (
            <span className="rounded bg-rose-500 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
              -{discountAmount}% OFF
            </span>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="rounded bg-amber-500 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white animate-pulse">
              Only {product.stock} Left
            </span>
          )}
          {product.stock === 0 && (
            <span className="rounded bg-gray-400 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={toggleWishlist}
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-md backdrop-blur-sm transition-all hover:bg-white hover:scale-110 text-gray-400 hover:text-rose-500 active:scale-95 cursor-pointer"
        >
          <Heart className={`h-4.5 w-4.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-gray-400 font-medium">
          <span className="uppercase tracking-wider">{product.category}</span>
          <span>{product.brand}</span>
        </div>

        <h3 className="text-sm font-semibold tracking-tight text-gray-900 line-clamp-1 group-hover:text-gray-950">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1">
          <div className="flex items-center text-amber-400">
            <Star className="h-3.5 w-3.5 fill-amber-400" />
          </div>
          <span className="text-[11px] font-bold text-gray-700">{product.rating}</span>
          <span className="text-[10px] text-gray-400">({product.reviewsCount})</span>
        </div>

        {/* Price & Cart CTA */}
        <div className="mt-auto pt-2 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-gray-950">${product.price.toFixed(2)}</span>
            {product.compareAtPrice && (
              <span className="text-xs text-gray-400 line-through">${product.compareAtPrice.toFixed(2)}</span>
            )}
          </div>

          <button
            disabled={product.stock === 0}
            onClick={handleAddToCart}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900 text-white transition-all hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer"
            title={product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
