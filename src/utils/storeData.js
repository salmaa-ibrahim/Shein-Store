export const STORAGE_KEY = "ecommerce-template-admin-v1";

export const DEFAULT_CATEGORIES = [
  "Clothes",
  "Home Wear",
  "Shoes",
  "Bags",
  "Accessories",
  "Mobile Accessories",
];

export function normalizeStoreData(raw = {}) {
  const existingCategories = Array.isArray(raw.categories) ? raw.categories : [];
  const hasCompletedCategorySetup = raw.categoryDefaultsVersion === 2;
  const categories = hasCompletedCategorySetup
    ? existingCategories
    : [
        ...DEFAULT_CATEGORIES.map((name) => {
          const existing = existingCategories.find(
            (category) => String(category.name || "").trim().toLowerCase() === name.toLowerCase(),
          );
          return existing
            ? { ...existing, name }
            : { id: `default-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, name, description: "", image: "" };
        }),
        ...existingCategories.filter((category) => {
          const name = String(category.name || "").trim().toLowerCase();
          return name &&
            !DEFAULT_CATEGORIES.some((defaultName) => defaultName.toLowerCase() === name) &&
            name !== "makeup";
        }),
      ];

  const categoryAliases = new Map([
    ["clothes", "Clothes"], ["closes", "Clothes"], ["clothing", "Clothes"], ["apparel", "Clothes"],
    ["home wear", "Home Wear"], ["homewear", "Home Wear"],
    ["accessories", "Accessories"], ["accessory", "Accessories"],
    ["shoes", "Shoes"], ["shoe", "Shoes"], ["footwear", "Shoes"],
    ["bags", "Bags"], ["bag", "Bags"], ["handbags", "Bags"],
    ["mobile accessories", "Mobile Accessories"],
  ]);
  const products = (Array.isArray(raw.products) ? raw.products : []).map((product) => {
    const { productType: _legacyProductType, ...cleanProduct } = product || {};
    const categoryKey = String(cleanProduct.category || "").trim().toLowerCase();
    return { ...cleanProduct, ...(categoryAliases.has(categoryKey) ? { category: categoryAliases.get(categoryKey) } : {}) };
  });

  const store = { ...(raw.store || {}) };
  if (!store.name || store.name === "Your Store") store.name = "SHEIN";
  if (!store.tagline || store.tagline === "Your online store" || store.tagline === "Discover products you will love") {
    store.tagline = "Everyday style, made yours.";
  }

  const homepage = { ...(raw.homepage || {}) };
  if (!homepage.heroTitle || homepage.heroTitle === "Find your next favourite") {
    homepage.heroTitle = "Your style, your way.";
  }
  if (!homepage.heroSubtitle || homepage.heroSubtitle === "A little inspiration for every day.") {
    homepage.heroSubtitle = "Discover the latest looks, everyday essentials and little details that make every outfit yours.";
  }
  if (!homepage.heroButton || homepage.heroButton === "Shop now") {
    homepage.heroButton = "Explore the collection";
  }

  return { ...raw, store, homepage, categoryDefaultsVersion: 2, categories, products };
}

export function readStoreData() {
  try {
    return normalizeStoreData(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
  } catch {
    return normalizeStoreData({});
  }
}
