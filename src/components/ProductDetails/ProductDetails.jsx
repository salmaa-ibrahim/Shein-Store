
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link, useSearchParams } from "react-router-dom";
import "./ProductDetails.css";
import { useCart } from "../../contexts/CartContext";
import productsData from "../../data/products";
import { isProductOutOfStock } from "../../utils/productAvailability";
import ProductPrice from "../ProductPrice";
import ProductDescription from "../ProductDescription";
import ProductCard from "../ProductCard/ProductCard";
import { normalizeStoreData } from "../../utils/storeData";

const STORAGE_KEY = "ecommerce-template-admin-v1";

const PRODUCT_BADGE_LABELS = {
  new: "NEW",
  bestSeller: "BEST SELLER",
  sale: "SALE",
  outOfStock: "OUT OF STOCK",
};

const uniqueImages = (images) => [
  ...new Set(
    images.filter(
      (image) => typeof image === "string" && image.trim()
    )
  ),
];

// الصور العامة + صورة المنتج الأساسية
const getSharedImages = (product) => {
  if (!product) return [];

  return uniqueImages([
    ...(Array.isArray(product.images) ? product.images : []),
    ...(Array.isArray(product.gallery) ? product.gallery : []),
    product.image,
    product.img,
  ]);
};

// صور كل الألوان مع الصور العامة
const getAllProductImages = (product) => {
  if (!product) return [];

  const colorImages = (product.colors || []).flatMap((color) => [
    ...(Array.isArray(color.images) ? color.images : []),
    color.image,
  ]);

  return uniqueImages([
    ...getSharedImages(product),
    ...colorImages,
  ]);
};

// صور اللون المحدد + الصور العامة

const getColorImages = (product, color) => {
  if (!product) return [];

  const selectedColorImages = color
    ? [
        ...(Array.isArray(color.images) ? color.images : []),
        color.image,
      ]
    : [];

  // Keep all product and color images visible.
  // Move the selected color images to the beginning.
  return uniqueImages([
    ...selectedColorImages,
    ...getAllProductImages(product),
  ]);
};


const readStoreSettings = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    );

    const normalized = normalizeStoreData(saved);

    return normalized.store || {};
  } catch {
    return {};
  }
};


export default function ProductDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const requestedColorId = searchParams.get("color");

  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [completeLookProducts, setCompleteLookProducts] = useState([]);
  const [selectedLookIds, setSelectedLookIds] = useState([]);
  const [lookSelections, setLookSelections] = useState({});
  const [bundleAdded, setBundleAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  const [activeImage, setActiveImage] = useState("");
  const [selectedColorId, setSelectedColorId] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectionError, setSelectionError] = useState("");

  const [storeSettings, setStoreSettings] = useState(readStoreSettings);

  const [openSections, setOpenSections] = useState({
    description: false,
    shipping: false,
    returns: false,
  });

  // Load product and related products
  useEffect(() => {
    let dashboardProducts = [];

    try {
      const savedStore = normalizeStoreData(
        JSON.parse(
          localStorage.getItem(STORAGE_KEY) || "{}"
        )
      );

      dashboardProducts = (savedStore.products || [])
        .filter((item) => item.active !== false)
        .map((item) => ({
          ...item,
          isAdminProduct: true,
          img: item.image || item.img,
        }));
    } catch {
      dashboardProducts = [];
    }

    const productsArray = [
      ...dashboardProducts,
      ...(productsData.products || []),
    ];

    const foundProduct = productsArray.find(
      (item) => String(item.id) === String(id)
    );

    setProduct(foundProduct || null);

    const firstColor =
      foundProduct?.colors?.find(
        (color) => String(color.id) === String(requestedColorId)
      ) ||
      foundProduct?.colors?.[0] ||
      null;

    setSelectedColorId(firstColor?.id || "");
    setSelectedSize("");

    // Show all product and color images initially
    setActiveImage(getAllProductImages(foundProduct)[0] || "");

    if (foundProduct) {
      const normalizeCategory = (value) =>
        String(value || "")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .trim()
          .toLowerCase()
          .replace(/\s+/g, " ");

      const currentCategory = normalizeCategory(foundProduct.category);

      // Dashboard products take priority over static products when IDs match.
      const uniqueCatalog = Array.from(
        new Map(
          [...productsArray].reverse()
            .filter((item) => item && item.id !== undefined && item.id !== null)
            .map((item) => [String(item.id), item])
        ).values()
      );

      const sameCategoryProducts = currentCategory
        ? uniqueCatalog.filter((item) =>
            String(item.id) !== String(foundProduct.id) &&
            item.active !== false &&
            normalizeCategory(item.category) === currentCategory
          )
        : [];

      // Show available items first, while keeping sold-out related items visible.
      sameCategoryProducts.sort((a, b) =>
        Number(isProductOutOfStock(a)) - Number(isProductOutOfStock(b))
      );
      setRelatedProducts(sameCategoryProducts.slice(0, 8));

      // Automatically choose up to three available products from other
      // categories. Products from the same brand are shown first.
      const complementaryProducts = productsArray
        .filter((item) => {
          const itemCategory = String(item.category || "").trim().toLowerCase();
          const currentCategory = String(foundProduct.category || "").trim().toLowerCase();
          return (
            String(item.id) !== String(foundProduct.id) &&
            item.active !== false &&
            itemCategory && currentCategory &&
            itemCategory !== currentCategory &&
            !isProductOutOfStock(item)
          );
        })
        .sort((a, b) => {
          const aSameBrand = foundProduct.brand && a.brand &&
            String(a.brand).toLowerCase() === String(foundProduct.brand).toLowerCase();
          const bSameBrand = foundProduct.brand && b.brand &&
            String(b.brand).toLowerCase() === String(foundProduct.brand).toLowerCase();
          return Number(Boolean(bSameBrand)) - Number(Boolean(aSameBrand));
        })
        .slice(0, 3);

      setCompleteLookProducts(complementaryProducts);
      setSelectedLookIds(complementaryProducts.map((item) => String(item.id)));
      setLookSelections(Object.fromEntries(complementaryProducts.map((item) => [
        String(item.id), { colorId: item.colors?.[0]?.id || "", size: "" },
      ])));
    } else {
      setRelatedProducts([]);
      setCompleteLookProducts([]);
      setSelectedLookIds([]);
      setLookSelections({});
    }
    setBundleAdded(false);

    setLoading(false);
    setAdded(false);
    setSelectionError("");

    setOpenSections({
      description: false,
      shipping: false,
      returns: false,
    });
  }, [id, requestedColorId]);

  // Keep store policies updated when dashboard settings change
  useEffect(() => {
    const updateSettings = () => {
      setStoreSettings(readStoreSettings());
    };

    window.addEventListener(
      "store-template-updated",
      updateSettings
    );

    window.addEventListener("storage", updateSettings);

    return () => {
      window.removeEventListener(
        "store-template-updated",
        updateSettings
      );

      window.removeEventListener("storage", updateSettings);
    };
  }, []);

  const colors = Array.isArray(product?.colors)
    ? product.colors
    : [];

  const sizes = Array.isArray(product?.sizes)
    ? product.sizes
    : [];

  const selectedColor =
    colors.find(
      (color) =>
        String(color.id) === String(selectedColorId)
    ) || null;



const images = useMemo(
  () => getColorImages(product, selectedColor),
  [product, selectedColor]
);

  const outOfStock = isProductOutOfStock(product);

  const stockKey = `${selectedColor?.id || "default"}::${selectedSize || "default"}`;

  const hasVariantStock =
    product?.variantStock &&
    Object.prototype.hasOwnProperty.call(
      product.variantStock,
      stockKey
    ) &&
    product.variantStock[stockKey] !== "";

  const selectedVariantOutOfStock = hasVariantStock
    ? Number(product.variantStock[stockKey]) <= 0
    : outOfStock;

  // Keep the active image valid when the gallery changes
  useEffect(() => {
    if (images.length && !images.includes(activeImage)) {
      setActiveImage(images[0]);
    }
  }, [images, activeImage]);

  const chooseColor = (color) => {
    setSelectedColorId(color.id);
    // setColorFilterActive(true);

    const colorImages = getColorImages(product, color);

    setActiveImage(colorImages[0] || "");
    setSelectionError("");
  };

  const toggleSection = (section) => {
    setOpenSections((current) => ({
      ...current,
      [section]: !current[section],
    }));
  };

  const validateSelection = () => {
    if (colors.length && !selectedColor) {
      setSelectionError("Please select a color.");
      return false;
    }

    if (sizes.length && !selectedSize) {
      setSelectionError("Please select a size.");
      return false;
    }

    setSelectionError("");
    return true;
  };

  const addSelectedProduct = () => {
    if (!product || selectedVariantOutOfStock) return;
    if (!validateSelection()) return;

    addItem(product, {
      color: selectedColor,
      size: selectedSize,
    });

    setAdded(true);

    window.setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  const handleBuyNow = () => {
    if (!product || selectedVariantOutOfStock) return;
    if (!validateSelection()) return;

    addItem(product, {
      color: selectedColor,
      size: selectedSize,
    });

    navigate("/checkout");
  };

  const getLookSelection = (item) =>
    lookSelections[String(item.id)] || { colorId: item.colors?.[0]?.id || "", size: "" };

  const updateLookSelection = (itemId, field, value) => {
    setLookSelections((current) => ({
      ...current,
      [String(itemId)]: {
        ...(current[String(itemId)] || {}),
        [field]: value,
      },
    }));
    setBundleAdded(false);
  };

  const getLookPrice = (item) => {
    const value = String(item?.price ?? "").replace(/[^0-9.-]/g, "");
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const selectedLookProducts = completeLookProducts.filter((item) =>
    selectedLookIds.includes(String(item.id))
  );
  const bundleTotal = getLookPrice(product) + selectedLookProducts.reduce(
    (total, item) => total + getLookPrice(item), 0
  );
  const formatBundlePrice = (value) => new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

  const addCompleteLookToCart = () => {
    if (!validateSelection()) return;

    for (const item of selectedLookProducts) {
      const selection = getLookSelection(item);
      const itemColors = Array.isArray(item.colors) ? item.colors : [];
      const itemSizes = Array.isArray(item.sizes) ? item.sizes : [];
      const color = itemColors.find((entry) => String(entry.id) === String(selection.colorId)) || null;

      if (itemColors.length && !color) {
        setSelectionError(`Please select a color for ${item.name}.`);
        return;
      }
      if (itemSizes.length && !selection.size) {
        setSelectionError(`Please select a size for ${item.name}.`);
        return;
      }
      const variantKey = `${color?.id || "default"}::${selection.size || "default"}`;
      const hasStock = item.variantStock && Object.prototype.hasOwnProperty.call(item.variantStock, variantKey) && item.variantStock[variantKey] !== "";
      if (isProductOutOfStock(item) || (hasStock && Number(item.variantStock[variantKey]) <= 0)) {
        setSelectionError(`${item.name} is currently out of stock.`);
        return;
      }
    }

    addItem(product, { color: selectedColor, size: selectedSize });
    selectedLookProducts.forEach((item) => {
      const selection = getLookSelection(item);
      const color = (item.colors || []).find((entry) => String(entry.id) === String(selection.colorId)) || null;
      addItem(item, { color, size: selection.size || "" });
    });
    setSelectionError("");
    setBundleAdded(true);
    window.setTimeout(() => setBundleAdded(false), 1800);
  };

  if (loading) {
    return (
      <main className="product-detail-container">
        <div className="loading">Loading product...</div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="product-detail-container">
        <button
          className="back-button"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>

        <div className="error-message">
          <h2>Product not found</h2>
          <p>
            Sorry, product (ID: {id}) could not be found.
          </p>
          <button onClick={() => navigate("/")}>
            Back to store
          </button>
        </div>
      </main>
    );
  }

  const shippingPolicy =
    storeSettings.shippingPolicy || "";

  const returnPolicy =
    storeSettings.returnPolicy || "";

  return (
    <main className="product-detail-container">
      <div className="product-detail-back">
        <button
          className="back-btn"
          onClick={() => navigate(-1)}
        >
          ← Back to store
        </button>
      </div>

      <section className="product-detail">
        {/* PRODUCT GALLERY */}
        <div className="product-gallery">
          <div className="product-gallery-layout">
            <div className="main-image">
              {PRODUCT_BADGE_LABELS[product.badge] && (
                <span
                  className={`product-badge badge-${product.badge}`}
                >
                  {PRODUCT_BADGE_LABELS[product.badge]}
                </span>
              )}

              {activeImage ? (
                <img
                  src={activeImage}
                  alt={`${product.name}${
                    selectedColor?.name
                      ? ` - ${selectedColor.name}`
                      : ""
                  }`}
                />
              ) : (
                <div className="product-image-placeholder">
                  Product image
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div
                className="image-thumbnails"
                aria-label="Product images"
              >
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image}-${index}`}
                    className={`thumbnail ${
                      activeImage === image ? "active" : ""
                    }`}
                    onClick={() => setActiveImage(image)}
                    aria-label={`Show product image ${index + 1}`}
                    aria-pressed={activeImage === image}
                  >
                    <img
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="product-info">
          <span className="product-category">
            {product.category || "Collection"}
          </span>

          <h1 className="product-title">
            {product.name}
          </h1>

          <div className="product-price">
            <ProductPrice
              product={product}
              currency={product.currency || "EGP"}
            />
          </div>

          {/* COLOR */}
          {colors.length > 0 && (
            <div className="product-option-group">
              <div className="product-option-heading">
                <b>Color</b>
                <span>
                  {selectedColor?.name || "Select a color"}
                </span>
              </div>

              <div className="product-detail-color-options">
                {colors.map((color) => (
                  <button
                    type="button"
                    key={color.id}
                    className={`product-detail-color ${
                      String(selectedColorId) ===
                      String(color.id)
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => chooseColor(color)}
                    aria-label={`Select ${color.name}`}
                    aria-pressed={
                      String(selectedColorId) ===
                      String(color.id)
                    }
                  >
                    <span
                      style={{
                        backgroundColor: color.hex || "#ddd",
                      }}
                    />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SIZE */}
          {sizes.length > 0 && (
            <div className="product-option-group">
              <div className="product-option-heading">
                <b>Size</b>
                <span>
                  {selectedSize || "Select a size"}
                </span>
              </div>

              <div className="product-detail-size-options">
                {sizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    className={
                      selectedSize === size ? "selected" : ""
                    }
                    onClick={() => {
                      setSelectedSize(size);
                      setSelectionError("");
                    }}
                    aria-pressed={selectedSize === size}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedVariantOutOfStock && (
            <p className="variant-stock-message">
              {colors.length || sizes.length
                ? "This combination is currently out of stock."
                : "Out of Stock"}
            </p>
          )}

          {selectionError && (
            <p className="variant-selection-error" role="alert">
              {selectionError}
            </p>
          )}

          {/* ACTION BUTTONS */}
          <div className="product-detail-actions">
            <button
              className={`product-detail-button primary ${
                added ? "is-added" : ""
              }`}
              onClick={addSelectedProduct}
              disabled={selectedVariantOutOfStock}
            >
              {selectedVariantOutOfStock
                ? "Out of Stock"
                : added
                  ? "Added ✓"
                  : "Add to Cart"}
            </button>

            <button
              className="product-detail-button secondary"
              onClick={handleBuyNow}
              disabled={selectedVariantOutOfStock}
            >
              Buy Now
            </button>
          </div>

          {/* ESTIMATED DELIVERY */}
          <div className="estimated-delivery">
            <span className="delivery-icon">♧</span>
            <span>
              <b>Estimated delivery 2–3 days</b>
            </span>
          </div>

          {/* ACCORDION INFORMATION */}
          <div className="product-accordions">
            <div className="product-accordion">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => toggleSection("description")}
                aria-expanded={openSections.description}
              >
                <span>Description</span>
                <span className="accordion-icon">
                  {openSections.description ? "−" : "+"}
                </span>
              </button>

              {openSections.description && (
                <div className="accordion-content">
                  {product.description ? (
                    <ProductDescription
                      description={product.description}
                    />
                  ) : (
                    <p>No description available.</p>
                  )}
                </div>
              )}
            </div>

            <div className="product-accordion">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => toggleSection("shipping")}
                aria-expanded={openSections.shipping}
              >
                <span>Shipping</span>
                <span className="accordion-icon">
                  {openSections.shipping ? "−" : "+"}
                </span>
              </button>

              {openSections.shipping && (
                <div className="accordion-content">
                  {shippingPolicy ? (
                    <p>{shippingPolicy}</p>
                  ) : (
                    <p>
                      Shipping information will be updated soon.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="product-accordion">
              <button
                type="button"
                className="accordion-trigger"
                onClick={() => toggleSection("returns")}
                aria-expanded={openSections.returns}
              >
                <span>Return & Exchange Policy</span>
                <span className="accordion-icon">
                  {openSections.returns ? "−" : "+"}
                </span>
              </button>

              {openSections.returns && (
                <div className="accordion-content">
                  {returnPolicy ? (
                    <p>{returnPolicy}</p>
                  ) : (
                    <p>
                      Return and exchange information will be updated soon.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* COMPLETE THE LOOK */}
      <section className="complete-look-section">
        <div className="complete-look-heading">
          <span className="complete-look-eyebrow">STYLE IT TOGETHER</span>
          <h2>Complete the Look</h2>
          <p>Choose the pieces you love, select your options, and add them together.</p>
        </div>

        <div className="complete-look-main-card">
          <Link
            to={`/product/${product.id}${selectedColorId ? `?color=${encodeURIComponent(selectedColorId)}` : ""}`}
            className="complete-look-image complete-look-product-link"
            aria-label={`View details for ${product.name}`}
          >
            {(selectedColor?.image || selectedColor?.images?.[0] || product.image || product.img) ? (
              <img src={selectedColor?.image || selectedColor?.images?.[0] || product.image || product.img} alt={product.name} />
            ) : <span>Product image</span>}
          </Link>
          <div className="complete-look-details">
            <span className="complete-look-item-label">THIS ITEM</span>
            <h3>
              <Link
                to={`/product/${product.id}${selectedColorId ? `?color=${encodeURIComponent(selectedColorId)}` : ""}`}
                className="complete-look-name-link"
              >
                {product.name}
              </Link>
            </h3>
            <strong className="complete-look-price"><ProductPrice product={product} currency={product.currency || "EGP"} /></strong>
            {colors.length > 0 && (
              <div className="complete-look-options">
                <span>Color: {selectedColor?.name || "Select a color"}</span>
                <div className="complete-look-swatches">
                  {colors.map((color) => (
                    <button key={color.id} type="button" className={String(selectedColorId) === String(color.id) ? "selected" : ""} onClick={() => chooseColor(color)} aria-label={`Select ${color.name}`} title={color.name}>
                      <i style={{ backgroundColor: color.hex || "#ddd" }} />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {sizes.length > 0 && (
              <div className="complete-look-options">
                <span>Size</span>
                <div className="complete-look-size-list">
                  {sizes.map((size) => (
                    <button key={size} type="button" className={selectedSize === size ? "selected" : ""} onClick={() => { setSelectedSize(size); setSelectionError(""); }}>{size}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {completeLookProducts.length > 0 ? (
          <>
            <div className="complete-look-plus" aria-hidden="true">+</div>
            <div className="complete-look-list">
              {completeLookProducts.map((item) => {
                const selection = getLookSelection(item);
                const itemColors = Array.isArray(item.colors) ? item.colors : [];
                const itemSizes = Array.isArray(item.sizes) ? item.sizes : [];
                const itemColor = itemColors.find((color) => String(color.id) === String(selection.colorId)) || null;
                const itemImage = itemColor?.image || itemColor?.images?.[0] || item.image || item.img || getAllProductImages(item)[0];
                const checked = selectedLookIds.includes(String(item.id));
                return (
                  <article className={`complete-look-item ${checked ? "is-selected" : ""}`} key={item.id}>
                    <label className="complete-look-checkbox" aria-label={`Include ${item.name}`}>
                      <input type="checkbox" checked={checked} onChange={(event) => {
                        setSelectedLookIds((current) => event.target.checked ? [...current, String(item.id)] : current.filter((idValue) => idValue !== String(item.id)));
                        setBundleAdded(false);
                      }} />
                      <span />
                    </label>
                    <Link
                      to={`/product/${item.id}${selection.colorId ? `?color=${encodeURIComponent(selection.colorId)}` : ""}`}
                      className="complete-look-item-image complete-look-product-link"
                      aria-label={`View details for ${item.name}`}
                    >
                      {itemImage ? <img src={itemImage} alt={item.name} /> : <span>Image</span>}
                    </Link>
                    <div className="complete-look-item-content">
                      <span className="complete-look-item-label">{item.category || "STYLE PIECE"}</span>
                      <h3>
                        <Link
                          to={`/product/${item.id}${selection.colorId ? `?color=${encodeURIComponent(selection.colorId)}` : ""}`}
                          className="complete-look-name-link"
                        >
                          {item.name}
                        </Link>
                      </h3>
                      {item.description && <p>{String(item.description).replace(/<[^>]*>/g, " ").slice(0, 115)}</p>}
                      <strong className="complete-look-price"><ProductPrice product={item} currency={item.currency || product.currency || "EGP"} /></strong>
                      {checked && itemColors.length > 0 && (
                        <div className="complete-look-options">
                          <span>Color: {itemColor?.name || "Select a color"}</span>
                          <div className="complete-look-swatches">
                            {itemColors.map((color) => (
                              <button key={color.id} type="button" className={String(selection.colorId) === String(color.id) ? "selected" : ""} onClick={() => updateLookSelection(item.id, "colorId", color.id)} title={color.name} aria-label={`Select ${color.name}`}><i style={{ backgroundColor: color.hex || "#ddd" }} /></button>
                            ))}
                          </div>
                        </div>
                      )}
                      {checked && itemSizes.length > 0 && (
                        <div className="complete-look-options">
                          <span>Size</span>
                          <div className="complete-look-size-list">
                            {itemSizes.map((size) => (
                              <button key={size} type="button" className={selection.size === size ? "selected" : ""} onClick={() => updateLookSelection(item.id, "size", size)}>{size}</button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <p className="complete-look-empty">More pieces to complete this look will be available soon.</p>
        )}

        <div className="complete-look-footer">
          <div className="complete-look-total">
            <span>{1 + selectedLookProducts.length} {1 + selectedLookProducts.length === 1 ? "ITEM" : "ITEMS"} SELECTED</span>
            <strong>{formatBundlePrice(bundleTotal)} {product.currency || "EGP"}</strong>
          </div>
          <button type="button" onClick={addCompleteLookToCart} disabled={selectedVariantOutOfStock || !product}>
            {bundleAdded ? "ADDED TO BAG ✓" : `ADD ${1 + selectedLookProducts.length} TO BAG · ${formatBundlePrice(bundleTotal)} ${product.currency || "EGP"}`}
          </button>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      <section className="related-products">
        <div className="related-heading">
          <span className="related-eyebrow">YOU MAY ALSO LIKE</span>
          <h2>Related Products</h2>
          <p className="related-subtitle">
            More pieces from the {product.category || "same"} collection.
          </p>
        </div>

        {relatedProducts.length > 0 ? (
          <div className="related-list">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                currency={storeSettings.currency || product.currency || "EGP"}
              />
            ))}
          </div>
        ) : (
          <div className="related-empty">
            <span className="related-empty-mark">＋</span>
            <p>
              There are no other products in this category yet.
              Add more products to this category from your dashboard and they
              will appear here automatically.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
