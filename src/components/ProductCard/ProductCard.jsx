
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../contexts/CartContext";
import { isProductOutOfStock } from "../../utils/productAvailability";
import ProductPrice from "../ProductPrice";
import "./ProductCard.css";

export default function ProductCard({ product, item, currency = "EGP" }) {
  const currentProduct = product || item;

  const { addItem } = useCart();
  const navigate = useNavigate();

  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  const colors = Array.isArray(currentProduct?.colors)
    ? currentProduct.colors
    : [];

  const sizes = Array.isArray(currentProduct?.sizes)
    ? currentProduct.sizes
    : [];

  const hasSizes = sizes.length > 0;

  const [selectedColorId, setSelectedColorId] = useState(
    colors[0]?.id || ""
  );

  const [selectedSize, setSelectedSize] = useState("");

  useEffect(() => {
    setSelectedColorId(colors[0]?.id || "");
    setSelectedSize("");
    setSizeError(false);
    setAdded(false);
  }, [currentProduct?.id]);

  const selectedColor =
    colors.find(
      (color) => String(color.id) === String(selectedColorId)
    ) ||
    colors[0] ||
    null;

  const selectedImage =
    selectedColor?.image ||
    selectedColor?.images?.[0] ||
    currentProduct?.image ||
    currentProduct?.img;

  const getSizeLabel = (size) => {
    if (typeof size === "string" || typeof size === "number") {
      return String(size);
    }

    return size?.name || size?.value || size?.label || "";
  };

  const stockKey = `${selectedColor?.id || "default"}::default`;

  const hasVariantStock =
    currentProduct?.variantStock &&
    Object.prototype.hasOwnProperty.call(
      currentProduct.variantStock,
      stockKey
    ) &&
    currentProduct.variantStock[stockKey] !== "";

  const outOfStock =
    isProductOutOfStock(currentProduct) ||
    (hasVariantStock &&
      Number(currentProduct.variantStock[stockKey]) <= 0);

  const productUrl = `/product/${currentProduct?.id}${
    selectedColorId
      ? `?color=${encodeURIComponent(selectedColorId)}`
      : ""
  }`;

  const badgeLabels = {
    new: "NEW",
    bestSeller: "BEST SELLER",
    sale: "SALE",
    outOfStock: "OUT OF STOCK",
  };

  // Add product with the selected color and size.
  const handleAdd = (event) => {
    event.stopPropagation();

    if (outOfStock) return;

    if (hasSizes && !selectedSize) {
      setSizeError(true);
      return;
    }

    addItem(
      { ...currentProduct, isAdminProduct: true },
      {
        color: selectedColor,
        size: selectedSize,
      }
    );

    setSizeError(false);
    setAdded(true);

    window.setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  // Clicking the card background opens product details.
  const handleCardClick = (event) => {
    if (event.target.closest("button")) return;
    if (event.target.closest("a")) return;

    if (!currentProduct?.id) return;

    navigate(productUrl);
  };

  const handleCardKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      navigate(productUrl);
    }
  };

  if (!currentProduct) return null;

  return (
    <article
      className="shop-product"
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      tabIndex={0}
      role="link"
      aria-label={`View ${currentProduct.name}`}
    >
      {/* Product Image */}
      <Link
        to={productUrl}
        className="shop-product-image"
        onClick={(event) => event.stopPropagation()}
      >
        {selectedImage ? (
          <img
            src={selectedImage}
            alt={currentProduct.name}
            loading="lazy"
          />
        ) : (
          <span className="shop-product-placeholder">
            SHEIN
          </span>
        )}

        {currentProduct.badge &&
          badgeLabels[currentProduct.badge] && (
            <span
              className={`product-badge badge-${currentProduct.badge}`}
            >
              {badgeLabels[currentProduct.badge]}
            </span>
          )}
      </Link>

      {/* Product Information */}
      <div className="shop-product-info">
        <Link
          to={productUrl}
          className="shop-product-name"
          onClick={(event) => event.stopPropagation()}
        >
          {currentProduct.name}
        </Link>

        {/* Category and Colors */}
        <div className="shop-product-meta">
          <span className="shop-product-category">
            {currentProduct.category || "SHEIN Collection"}
          </span>

          {colors.length > 0 && (
            <div
              className="store-product-colors"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="store-product-swatches">
                {colors.slice(0, 4).map((color) => (
                  <button
                    type="button"
                    key={color.id}
                    className={
                      String(selectedColorId) === String(color.id)
                        ? "selected"
                        : ""
                    }
                    style={{
                      backgroundColor: color.hex || "#ddd",
                    }}
                    title={color.name}
                    aria-label={`Select ${color.name}`}
                    aria-pressed={
                      String(selectedColorId) === String(color.id)
                    }
                    onClick={() => setSelectedColorId(color.id)}
                  />
                ))}

                {colors.length > 4 && (
                  <span>+{colors.length - 4}</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Available Sizes */}
        {hasSizes && (
          <div
            className="shop-product-sizes"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="shop-product-size-heading">
              <span>Available Sizes</span>
            </div>

            <div className="shop-product-size-list">
              {sizes.slice(0, 5).map((size, index) => {
                const sizeLabel = getSizeLabel(size);
                const isSelected =
                  String(selectedSize) === String(sizeLabel);

                return (
                  <button
                    type="button"
                    key={size?.id || sizeLabel || index}
                    className={isSelected ? "selected" : ""}
                    aria-pressed={isSelected}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedSize(sizeLabel);
                      setSizeError(false);
                    }}
                    disabled={outOfStock}
                  >
                    {sizeLabel}
                  </button>
                );
              })}
            </div>

            {sizeError && (
              <p className="shop-product-size-error">
                Please select a size first.
              </p>
            )}
          </div>
        )}

        {/* Price and Add to Cart */}
        <div className="shop-product-bottom">
          <div className="shop-product-price">
            <ProductPrice
              product={currentProduct}
              currency={currency}
            />
          </div>

          <button
            type="button"
            className={`shop-product-add-button ${
              added ? "is-added" : ""
            }`}
            disabled={outOfStock}
            onClick={handleAdd}
          >
            {outOfStock ? (
              "Out of Stock"
            ) : added ? (
              <>
                <span>✓</span>
                Added
              </>
            ) : (
              <>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 8h14l1 12H4L5 8Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 9V6a3 3 0 0 1 6 0v3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
                Add to cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
