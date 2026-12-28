import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import CartSidebar from '../CartSidebar/CartSidebar';
import './Header.css';

const STORAGE_KEY = 'ecommerce-template-admin-v1';
const readStore = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
  catch { return {}; }
};

export default function Header() {
  const [data, setData] = useState(readStore);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { getCartItemsCount } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const refresh = () => setData(readStore());
    window.addEventListener('storage', refresh);
    window.addEventListener('store-template-updated', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('store-template-updated', refresh);
    };
  }, []);

  const store = data.store || {};
  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/products?search=${encodeURIComponent(value)}` : '/products');
    setIsSearchOpen(false);
  };

  return <>
    <div className="store-announcement">{store.announcement || 'New season, new favourites — discover your SHEIN look.'}</div>
    
<header className="store-header">
  <Link to="/" className="store-logo" aria-label={`${store.name || 'SHEIN'} home`}>
    {store.logo ? (
      <img src={store.logo} alt={store.name || 'Store logo'} />
    ) : (
      <strong>{store.name || 'SHEIN'}</strong>
    )}
  </Link>

  <div className="store-header-actions">
    <form className={`store-search ${isSearchOpen ? 'is-open' : ''}`} onSubmit={submitSearch}>
      <button
        type="button"
        className="store-search-toggle"
        aria-label={isSearchOpen ? 'Close search' : 'Open search'}
        aria-expanded={isSearchOpen}
        onClick={() => setIsSearchOpen(value => !value)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      </button>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search styles, bags, shoes..."
        aria-label="Search products"
        className="store-search-input"
      />
    </form>

    <button
      type="button"
      className="store-cart"
      onClick={() => setIsCartOpen(true)}
      aria-label="Open shopping cart"
      title="Shopping cart"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 8H6" />
        <circle cx="10" cy="20" r="1.2" />
        <circle cx="18" cy="20" r="1.2" />
      </svg>
      {getCartItemsCount() > 0 && (
        <span className="store-cart-count">{getCartItemsCount()}</span>
      )}
    </button>

    <div className="store-account-wrap">
      <button
        type="button"
        className="store-account-button"
        aria-label="Open account menu"
        aria-expanded={isAccountMenuOpen}
        onClick={() => setIsAccountMenuOpen(v => !v)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20c.7-3.5 3.3-5.5 7.5-5.5s6.8 2 7.5 5.5" />
        </svg>
      </button>

      {isAccountMenuOpen && (
        <div className="store-account-menu">
          <Link to="/admin" onClick={() => setIsAccountMenuOpen(false)}>
            Admin dashboard
          </Link>
          <Link to="/account" onClick={() => setIsAccountMenuOpen(false)}>
            Customer account
          </Link>
        </div>
      )}
    </div>
  </div>

  <nav aria-label="Main navigation">
    <NavLink to="/" end>Home</NavLink>
    <NavLink to="/products">Shop all</NavLink>
    <NavLink to="/categories">Categories</NavLink>
    <a className="store-contact-link" href="/#footer">Contact</a>
  </nav>
</header>

    <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} currency={store.currency || 'EGP'} />
    <button type="button" className={`store-cart-overlay ${isCartOpen ? 'is-open' : ''}`} aria-label="Close cart" onClick={() => setIsCartOpen(false)} tabIndex={isCartOpen ? 0 : -1} />
  </>;
}
