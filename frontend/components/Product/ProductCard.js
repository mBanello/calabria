import { useState, useContext } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiShoppingCart, FiHeart, FiStar, FiEye } from 'react-icons/fi';
import { CartContext } from '../../context/CartContext';

const ProductCard = ({ product }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const { addToCart, isInCart } = useContext(CartContext);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <FiStar key={i} className="w-4 h-4 text-yellow-400 fill-current" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <FiStar key={i} className="w-4 h-4 text-yellow-400 fill-current opacity-50" />
        );
      } else {
        stars.push(
          <FiStar key={i} className="w-4 h-4 text-gray-300" />
        );
      }
    }
    return stars;
  };

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  return (
    <motion.div
      className="group relative bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link href={`/productos/${product._id}`} className="block">
        {/* Image Container */}
          <div className="relative aspect-square overflow-hidden bg-gray-100">
            {imageLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="loading-spinner"></div>
              </div>
            )}
            
            <img
              src={product.images?.[0]?.url || '/images/placeholder-product.jpg'}
              alt={product.images?.[0]?.alt || product.name}
              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                imageLoading ? 'opacity-0' : 'opacity-100'
              }`}
              onLoad={() => setImageLoading(false)}
              onError={(e) => {
                setImageLoading(false);
                e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5YTNhZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlbiBObyBEaXNwb25pYmxlPC90ZXh0Pjwvc3ZnPg=="
              }}
            />

            {/* Discount Badge */}
            {hasDiscount && (
              <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                -{discountPercentage}%
              </div>
            )}

            {/* Stock Badge */}
            {product.stock <= 5 && product.stock > 0 && (
              <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-medium px-2 py-1 rounded">
                Solo {product.stock} left
              </div>
            )}

            {product.stock === 0 && (
              <div className="absolute top-2 right-2 bg-gray-500 text-white text-xs font-medium px-2 py-1 rounded">
                Agotado
              </div>
            )}

            {/* Overlay Actions */}
            <motion.div
              className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 1 : 0 }}
            >
              <motion.button
                className="p-3 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Ver detalles"
              >
                <FiEye className="w-5 h-5 text-gray-700" />
              </motion.button>

              <motion.button
                className="p-3 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Agregar a wishlist"
              >
                <FiHeart className="w-5 h-5 text-gray-700" />
              </motion.button>
            </motion.div>
          </div>

          {/* Product Info */}
          <div className="p-4">
            {/* Category */}
            <div className="text-xs text-amber-600 font-medium uppercase tracking-wide mb-1">
              {product.category}
            </div>

            {/* Name */}
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-amber-600 transition-colors">
              {product.name}
            </h3>

            {/* Fragrance */}
            {product.fragrance && (
              <p className="text-sm text-gray-600 mb-2">
                Aroma: {product.fragrance}
              </p>
            )}

            {/* Rating */}
            {product.ratings?.count > 0 && (
              <div className="flex items-center space-x-1 mb-2">
                <div className="flex">
                  {renderStars(product.ratings.average)}
                </div>
                <span className="text-sm text-gray-500">
                  ({product.ratings.count})
                </span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                {hasDiscount ? (
                  <>
                    <span className="text-lg font-bold text-gray-900">
                      €{product.discountPrice.toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-500 line-through">
                      €{product.price.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-bold text-gray-900">
                    €{product.price.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          </div>
      </Link>

      {/* Add to Cart Button */}
      <div className="px-4 pb-4">
        <motion.button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className={`w-full py-2 px-4 rounded-md font-medium transition-colors ${
            product.stock === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : isInCart(product._id)
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-amber-600 text-white hover:bg-amber-700'
          }`}
          whileHover={product.stock > 0 ? { scale: 1.02 } : {}}
          whileTap={product.stock > 0 ? { scale: 0.98 } : {}}
        >
          <div className="flex items-center justify-center space-x-2">
            <FiShoppingCart className="w-4 h-4" />
            <span>
              {product.stock === 0
                ? 'Agotado'
                : isInCart(product._id)
                ? 'En Carrito'
                : 'Agregar al Carrito'
              }
            </span>
          </div>
        </motion.button>
      </div>

      {/* Featured Badge */}
      {product.featured && (
        <div className="absolute top-2 left-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-2 py-1 rounded">
          ⭐ Destacado
        </div>
      )}
    </motion.div>
  );
};

export default ProductCard;
