import React from "react";
import "./ProductPrice.css";

export default function ProductPrice({ product, currency = "EGP", className = "" }) {
  const currentPrice = product?.price;
  const originalPrice = product?.comparePrice;
  const isSale = product?.badge === "sale" &&
    currentPrice !== "" && currentPrice !== null && currentPrice !== undefined &&
    originalPrice !== "" && originalPrice !== null && originalPrice !== undefined &&
    Number(originalPrice) > Number(currentPrice);

  return (
    <div className={`product-price-display ${className}`.trim()}>
      <span className="product-price-current">
        {currentPrice || "—"} {currency}
      </span>
      {isSale && (
        <span className="product-price-original">
          {originalPrice} {currency}
        </span>
      )}
    </div>
  );
}
