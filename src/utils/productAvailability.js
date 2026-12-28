export const isProductOutOfStock = (product) => {
  if (!product) return true;
  if (product.badge === "outOfStock" || product.inStock === false) return true;

  // When variant quantities are configured, they take priority over the
  // product-level stock field. A product is globally sold out only when
  // every configured variant has a known quantity of zero or less.
  const variantValues = product.variantStock && typeof product.variantStock === "object"
    ? Object.values(product.variantStock)
    : [];
  const trackedVariantValues = variantValues.filter((value) => value !== "" && value !== null && value !== undefined && Number.isFinite(Number(value)));
  const hasUntrackedVariants = variantValues.some((value) => value === "" || value === null || value === undefined);
  if (trackedVariantValues.length && !hasUntrackedVariants) {
    return trackedVariantValues.every((value) => Number(value) <= 0);
  }

  const hasStockValue = product.stock !== "" && product.stock !== null && product.stock !== undefined;
  if (hasStockValue) {
    const stock = Number(product.stock);
    if (Number.isFinite(stock) && stock <= 0) return true;
  }
  return false;
};

// Re-check dashboard inventory at checkout so an old cart snapshot
// cannot bypass a stock change made after the item was added.
export const getUnavailableCartItems = (cartItems) => {
  let dashboardProducts = [];
  try {
    const savedStore = JSON.parse(localStorage.getItem("ecommerce-template-admin-v1") || "{}");
    dashboardProducts = Array.isArray(savedStore.products) ? savedStore.products : [];
  } catch { dashboardProducts = []; }

  return cartItems.filter((cartItem) => {
    const currentProduct = dashboardProducts.find((product) => String(product.id) === String(cartItem.id));
    if (!currentProduct && cartItem.isAdminProduct) return true;
    if (currentProduct?.active === false) return true;
    const productToCheck = currentProduct || cartItem;
    if (isProductOutOfStock(productToCheck)) return true;
    if (currentProduct && cartItem.selectedColor?.id && Array.isArray(currentProduct.colors) && !currentProduct.colors.some((color) => String(color.id) === String(cartItem.selectedColor.id))) return true;
    if (currentProduct && cartItem.selectedSize && Array.isArray(currentProduct.sizes) && !currentProduct.sizes.includes(cartItem.selectedSize)) return true;
    const colorId = cartItem.selectedColor?.id || "default";
    const size = cartItem.selectedSize || "default";
    const variantKey = `${colorId}::${size}`;
    if (productToCheck.variantStock && Object.prototype.hasOwnProperty.call(productToCheck.variantStock, variantKey)) {
      const quantity = productToCheck.variantStock[variantKey];
      if (quantity !== "" && Number(quantity) <= 0) return true;
    }
    return false;
  });
};
