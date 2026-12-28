
import React from "react";
import { useCart } from "../../contexts/CartContext";
import { useNavigate } from "react-router-dom";
import "./CartSidebar.css";
import ProductPrice from "../ProductPrice";

const CartSidebar = ({ isOpen, onClose, currency = "EGP" }) => {
  const { items, removeItem, updateQuantity, getCartTotal, clearCart } =
    useCart();

  const navigate = useNavigate();

  const handleCheckout = () => {
    if (items.length === 0) {
      alert("Your SHEIN bag is empty. Discover something you love.");
      return;
    }

    onClose();
    navigate("/checkout");
  };

  return (
    <>
      <div
        className={`cart-overlay ${isOpen ? "open" : ""}`}
        onClick={onClose}
      />

      <aside className={`cart-sidebar ${isOpen ? "open" : ""}`}>
        {/* Header */}
        <div className="cart-header">
          <div className="cart-heading">
            <h2>Your Shopping Bag</h2>
            <span className="cart-item-count">
              {items.reduce((total, item) => total + item.quantity, 0)} Items
            </span>
          </div>

          <button
            className="close-btn"
            onClick={onClose}
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        {/* Cart Content */}
        <div className="cart-content">
          {items.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
                  <circle cx="10" cy="21" r="1" />
                  <circle cx="18" cy="21" r="1" />
                </svg>
              </div>

              <h3>Your bag is waiting for you</h3>
              <p>Explore SHEIN and add your favourite styles.</p>

              <button className="continue-shopping-btn" onClick={onClose}>
                Continue Exploring
              </button>
            </div>
          ) : (
            <div className="cart-items">
              {items.map((item) => (
                <div
                  key={item.cartKey || item.id}
                  className="cart-item"
                >
                  <div className="cart-item-image">
                    <img
                      src={
                        item.selectedColor?.image ||
                        item.selectedColor?.images?.[0] ||
                        item.image ||
                        item.img
                      }
                      alt={item.name}
                    />
                  </div>

                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <h4>{item.name}</h4>

                      <button
                        className="remove-btn"
                        onClick={() =>
                          removeItem(item.cartKey || item.id)
                        }
                        aria-label={`Remove ${item.name}`}
                      >
                        ×
                      </button>
                    </div>

                    {(item.selectedColor?.name || item.selectedSize) && (
                      <div className="cart-item-options">
                        {item.selectedColor?.name && (
                          <span>{item.selectedColor.name}</span>
                        )}

                        {item.selectedSize && (
                          <span>Size: {item.selectedSize}</span>
                        )}
                      </div>
                    )}

                    <div className="cart-item-bottom">
                      <div className="quantity-controls">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.cartKey || item.id,
                              item.quantity - 1
                            )
                          }
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.cartKey || item.id,
                              item.quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <strong className="cart-item-price">
                        <ProductPrice
                          product={item}
                          currency={currency}
                        />
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <strong>
                  {getCartTotal()} {currency}
                </strong>
              </div>

              <div className="cart-summary-row">
                <span>Shipping</span>
                <strong className="free-shipping">FREE</strong>
              </div>

              <div className="cart-summary-total">
                <span>Total</span>
                <strong>
                  {getCartTotal()} {currency}
                </strong>
              </div>
            </div>

            <button
              className="checkout-btn"
              onClick={handleCheckout}
            >
              Proceed to Checkout
              <span>→</span>
            </button>

            <button
              className="clear-btn"
              onClick={clearCart}
            >
              Clear Shopping Cart
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartSidebar;
