import React from "react";
import "./SearchBar.css";

export default function SearchBar({ onSearch, placeholder = "Search products..." }) {
  return <div className="search-container"><div className="search-input-wrapper">
    <img src="/assets/Icons/search-icon.svg" alt="" className="search-icon" />
    <input type="search" className="search-input" placeholder={placeholder} onChange={(event) => onSearch?.(event.target.value)} />
  </div></div>;
}
