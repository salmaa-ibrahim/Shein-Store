/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useReducer, useEffect, useState } from "react";

const CartContext = createContext();
const makeCartKey = (productId, colorId, size) => `${productId}::${colorId || "default"}::${size || "default"}`;

const loadCart = () => {
  try {
    const savedCart = localStorage.getItem("store_cart");
    const items = savedCart ? JSON.parse(savedCart) : [];
    return Array.isArray(items) ? items.filter((item) => item && item.id != null).map((item) => {
      const selectedImage = item.selectedColor?.image || item.selectedColor?.images?.[0] || item.image || item.img || "";
      return {
        id: item.id,
        name: item.name || "Product",
        category: item.category || "",
        price: item.price,
        comparePrice: item.comparePrice,
        badge: item.badge,
        image: selectedImage,
        img: selectedImage,
        isAdminProduct: Boolean(item.isAdminProduct),
        selectedColor: item.selectedColor ? {
          id: item.selectedColor.id,
          name: item.selectedColor.name,
          hex: item.selectedColor.hex,
          image: selectedImage,
        } : null,
        selectedSize: item.selectedSize || "",
        quantity: Math.max(1, Number(item.quantity) || 1),
        cartKey: item.cartKey || makeCartKey(item.id, item.selectedColor?.id, item.selectedSize),
      };
    }) : [];
  } catch {
    return [];
  }
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case "ADD_ITEM": {
      const payload = action.payload;
      const existingItem = state.items.find((item) => item.cartKey === payload.cartKey);
      if (existingItem) {
        return { ...state, items: state.items.map((item) => item.cartKey === payload.cartKey ? { ...item, quantity: item.quantity + 1 } : item) };
      }
      return { ...state, items: [...state.items, { ...payload, quantity: 1 }] };
    }
    case "REMOVE_ITEM":
      return { ...state, items: state.items.filter((item) => item.cartKey !== action.payload && String(item.id) !== String(action.payload)) };
    case "UPDATE_QUANTITY":
      return { ...state, items: state.items.map((item) => item.cartKey === action.payload.cartKey ? { ...item, quantity: Math.max(0, action.payload.quantity) } : item).filter((item) => item.quantity > 0) };
    case "CLEAR_CART": return { ...state, items: [] };
    case "LOAD_CART": return { ...state, items: action.payload || [] };
    default: return state;
  }
};

export const CartProvider = ({ children }) => {
  const [cartState, dispatch] = useReducer(cartReducer, { items: [] }, () => ({ items: loadCart() }));
  const [cartReady, setCartReady] = useState(false);
  useEffect(() => { setCartReady(true); }, []);
  useEffect(() => {
    if (!cartReady) return;
    try {
      localStorage.setItem("store_cart", JSON.stringify(cartState.items));
    } catch (error) {
      // Keep the in-memory cart usable even if the browser storage quota is reached.
      console.error("Could not persist cart to localStorage:", error);
    }
  }, [cartState.items, cartReady]);

  const addItem = (product, selection = {}) => {
    const selectedColor = selection.color || null;
    const selectedSize = selection.size || "";
    const cartKey = makeCartKey(product.id, selectedColor?.id, selectedSize);
    const selectedImage = selectedColor?.image || selectedColor?.images?.[0] || product.image || product.img || "";
    // Store only the fields required by cart/checkout. Avoid copying every
    // color gallery into each cart line (large base64 images can exceed quota).
    const cartProduct = {
      id: product.id,
      name: product.name,
      category: product.category || "",
      price: product.price,
      comparePrice: product.comparePrice,
      badge: product.badge,
      image: selectedImage,
      img: selectedImage,
      isAdminProduct: Boolean(product.isAdminProduct),
      selectedColor: selectedColor ? {
        id: selectedColor.id,
        name: selectedColor.name,
        hex: selectedColor.hex,
        image: selectedImage,
      } : null,
      selectedSize,
      cartKey,
    };
    dispatch({ type: "ADD_ITEM", payload: cartProduct });
  };
  const removeItem = (cartKey) => dispatch({ type: "REMOVE_ITEM", payload: cartKey });
  const updateQuantity = (cartKey, quantity) => dispatch({ type: "UPDATE_QUANTITY", payload: { cartKey, quantity } });
  const clearCart = () => dispatch({ type: "CLEAR_CART" });
  const getCartTotal = () => cartState.items.reduce((total, item) => total + Number(item.price || 0) * item.quantity, 0);
  const getCartItemsCount = () => cartState.items.reduce((total, item) => total + Number(item.quantity || 0), 0);

  return <CartContext.Provider value={{ items: cartState.items, addItem, removeItem, updateQuantity, clearCart, getCartTotal, getCartItemsCount }}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};
