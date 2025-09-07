import { createContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Cargar carrito desde localStorage al iniciar
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }
  }, []);

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setIsLoading(true);
    
    try {
      setCartItems(prevItems => {
        const existingItem = prevItems.find(item => item.product._id === product._id);
        
        if (existingItem) {
          // Si el producto ya existe, actualizar cantidad
          const newQuantity = existingItem.quantity + quantity;
          
          // Verificar stock disponible
          if (newQuantity > product.stock) {
            toast.error(`Solo hay ${product.stock} unidades disponibles`);
            return prevItems;
          }
          
          toast.success(`Cantidad actualizada: ${product.name}`);
          return prevItems.map(item =>
            item.product._id === product._id
              ? { ...item, quantity: newQuantity }
              : item
          );
        } else {
          // Si es un producto nuevo, agregarlo al carrito
          if (quantity > product.stock) {
            toast.error(`Solo hay ${product.stock} unidades disponibles`);
            return prevItems;
          }
          
          toast.success(`Agregado al carrito: ${product.name}`);
          return [...prevItems, { product, quantity }];
        }
      });
    } catch (error) {
      toast.error('Error al agregar al carrito');
      console.error('Error adding to cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromCart = (productId) => {
    setCartItems(prevItems => {
      const updatedItems = prevItems.filter(item => item.product._id !== productId);
      const removedItem = prevItems.find(item => item.product._id === productId);
      
      if (removedItem) {
        toast.success(`Eliminado del carrito: ${removedItem.product.name}`);
      }
      
      return updatedItems;
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems(prevItems => 
      prevItems.map(item => {
        if (item.product._id === productId) {
          // Verificar stock disponible
          if (newQuantity > item.product.stock) {
            toast.error(`Solo hay ${item.product.stock} unidades disponibles`);
            return item;
          }
          
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    toast.success('Carrito vaciado');
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.product.discountPrice || item.product.price;
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const isInCart = (productId) => {
    return cartItems.some(item => item.product._id === productId);
  };

  const getItemQuantity = (productId) => {
    const item = cartItems.find(item => item.product._id === productId);
    return item ? item.quantity : 0;
  };

  // Calcular subtotal, impuestos y envío
  const getCartSummary = () => {
    const subtotal = getCartTotal();
    const shipping = subtotal > 50 ? 0 : 5.99; // Envío gratis sobre 50€
    const taxRate = 0.21; // IVA 21%
    const tax = subtotal * taxRate;
    const total = subtotal + shipping + tax;

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      shipping: parseFloat(shipping.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      total: parseFloat(total.toFixed(2))
    };
  };

  const value = {
    cartItems,
    isLoading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount,
    isInCart,
    getItemQuantity,
    getCartSummary
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
