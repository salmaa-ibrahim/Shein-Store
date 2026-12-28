
import React from "react";
import { Link } from "react-router-dom";
import "./CategoryCard.css";

export default function CategoryCard({ category, index = 0 }) {
  if (!category) return null;

  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.name || "")}`}
      className="store-category"
      aria-label={`Explore ${category.name || "category"}`}
    >
      <div className="store-category-image">
        {category.image ? (
          <img
            src={category.image}
            alt={category.name || "Category"}
            loading="lazy"
          />
        ) : (
          <span className="store-category-placeholder">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}

        <div className="store-category-overlay" />

        <div className="store-category-content">
          <strong>{category.name}</strong>

          <span className="store-category-arrow" aria-hidden="true">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
