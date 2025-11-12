import React, { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

const actionTypes = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  LOAD_CART: 'LOAD_CART',
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case actionTypes.LOAD_CART:
      return { ...state, ...action.payload };

    case actionTypes.ADD_ITEM: {
      const existingItemIndex = state.items.findIndex(
        (item) => item.product_id === action.payload.product_id
      );
      const existingItem = state.items[existingItemIndex];
      let updatedItems;

      if (existingItem) {
        const updatedItem = {
          ...existingItem,
          quantity: existingItem.quantity + 1,
        };
        updatedItems = [...state.items];
        updatedItems[existingItemIndex] = updatedItem;
      } else {
        updatedItems = state.items.concat({ ...action.payload, quantity: 1 });
      }
      return { ...state, items: updatedItems };
    }

    case actionTypes.REMOVE_ITEM: {
      const updatedItems = state.items.filter(
        (item) => item.product_id !== action.payload.productId
      );
      return { ...state, items: updatedItems };
    }

    case actionTypes.UPDATE_QUANTITY: {
      const { productId, quantity } = action.payload;
      const updatedItems = state.items.map((item) =>
        item.product_id === productId ? { ...item, quantity: Math.max(0, quantity) } : item
      ).filter(item => item.quantity > 0); // Remove item if quantity is 0
      return { ...state, items: updatedItems };
    }

    case actionTypes.CLEAR_CART:
      return { ...state, items: [] };

    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  // Load cart from localStorage on initial render
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        dispatch({ type: actionTypes.LOAD_CART, payload: JSON.parse(savedCart) });
      }
    } catch (error) {
      console.error("Failed to load cart from localStorage", error);
      dispatch({ type: actionTypes.LOAD_CART, payload: { items: [] } });
    }
  }, []);

  // Save cart to localStorage with debounce (optimize performance)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      try {
        localStorage.setItem('cart', JSON.stringify(state));
      } catch (error) {
        console.error('Failed to save cart to localStorage', error);
      }
    }, 300); // Debounce 300ms

    return () => clearTimeout(timeoutId);
  }, [state]);

  const value = {
    cartItems: state.items,
    addToCart: (product) => {
      dispatch({ type: actionTypes.ADD_ITEM, payload: product });
    },
    removeFromCart: (productId) => {
      dispatch({ type: actionTypes.REMOVE_ITEM, payload: { productId } });
    },
    updateQuantity: (productId, quantity) => {
      dispatch({ type: actionTypes.UPDATE_QUANTITY, payload: { productId, quantity } });
    },
    clearCart: () => {
      dispatch({ type: actionTypes.CLEAR_CART });
    },
    cartCount: state.items.reduce((count, item) => count + item.quantity, 0),
    cartTotal: state.items.reduce((total, item) => total + item.quantity * item.price, 0),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
