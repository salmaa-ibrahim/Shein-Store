
import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./CatalogPage.css";
import { readStoreData } from "../../utils/storeData";
import ProductCard from "../../components/ProductCard/ProductCard";
import CategoryCard from "../../components/CategoryCard/CategoryCard";

const readStore = readStoreData;

export default function CatalogPage({ mode = "products" }) {
  const [params] = useSearchParams();
  const [data, setData] = useState(readStore);
  const [selectedShopCategory, setSelectedShopCategory] = useState("all");

  useEffect(() => {
    const refresh = () => setData(readStore());

    window.addEventListener("storage", refresh);
    window.addEventListener("store-template-updated", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("store-template-updated", refresh);
    };
  }, []);

  const categoryName = params.get("category");
  const filter = params.get("filter");

  const searchQuery = (params.get("search") || "")
    .trim()
    .toLowerCase();

  const activeProducts = (data.products || []).filter(
    (p) => p.active !== false
  );

  const categories = data.categories || [];

  // Find the currently selected category
  const activeCategory = categoryName
    ? categories.find(
        (category) =>
          String(category.name || "").toLowerCase() ===
          categoryName.toLowerCase()
      )
    : null;

  // Category banner images
  const desktopBanner =
    activeCategory?.desktopBanner ||
    activeCategory?.image ||
    "";

  const mobileBanner =
    activeCategory?.mobileBanner ||
    desktopBanner;

  const categoryDescription =
    activeCategory?.description ||
    `Explore our ${categoryName || ""} collection and discover your favourite styles.`;

  // Recommended categories
  const recommendedCategories = categories.filter((category) => {
    if (!categoryName) return true;

    return (
      category.name?.toLowerCase() !== categoryName.toLowerCase()
    );
  });

  const showShopAllNavigation =
    mode === "products" &&
    !categoryName &&
    !searchQuery &&
    filter !== "new-arrivals";

  const products = useMemo(() => {
    let result = activeProducts;

    if (categoryName) {
      result = result.filter(
        (p) =>
          (p.category || "").toLowerCase() ===
          categoryName.toLowerCase()
      );
    }

    if (filter === "new-arrivals") {
      result = result.filter((p) => p.newArrival === true);
    }

    if (showShopAllNavigation && selectedShopCategory !== "all") {
      result = result.filter(
        (p) =>
          String(p.category || "").trim().toLowerCase() ===
          selectedShopCategory.trim().toLowerCase()
      );
    }

    if (searchQuery) {
      result = result.filter((p) =>
        `${p.name || ""} ${p.category || ""} ${p.description || ""}`
          .toLowerCase()
          .includes(searchQuery)
      );
    }

    return result;
  }, [
    activeProducts,
    categoryName,
    filter,
    searchQuery,
    showShopAllNavigation,
    selectedShopCategory,
  ]);

  const heading =
    mode === "categories"
      ? "YOUR STYLE STARTS HERE"
      : searchQuery
      ? `Search: ${params.get("search")}`
      : filter === "new-arrivals"
      ? "Fresh Styles, Just In"
      : categoryName || "Shop All";

  const intro =
    mode === "categories"
      ? "Explore clothing, homewear, shoes, bags and accessories."
      : filter === "new-arrivals"
      ? "Be the first to discover the newest SHEIN styles."
      : categoryName
      ? categoryDescription
      : "Find your next favourite pieces from the SHEIN collection.";

  const showCategoryBanner =
    mode === "products" &&
    Boolean(categoryName) &&
    Boolean(activeCategory);

  return (
    <main className="catalog-page">
      {/* Breadcrumb */}
      <div className="catalog-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>{heading}</span>
      </div>

      {/* Fresh Styles, Just In Hero Banner */}
      {mode === "products" && filter === "new-arrivals" && (
        <section className="new-arrivals-hero" aria-label="Fresh Styles, Just In">
          {(data.newArrivalsBannerDesktop || data.newArrivalsBannerMobile) && (
            <picture className="new-arrivals-hero-picture">
              {data.newArrivalsBannerMobile && (
                <source
                  media="(max-width: 767px)"
                  srcSet={data.newArrivalsBannerMobile}
                />
              )}
              <img
                src={data.newArrivalsBannerDesktop || data.newArrivalsBannerMobile}
                alt="Fresh Styles, Just In"
                className="new-arrivals-hero-image"
              />
            </picture>
          )}
          <div className="new-arrivals-hero-overlay" />
          <div className="new-arrivals-hero-content">
            <span className="new-arrivals-hero-eyebrow">SHEIN · NEW COLLECTION</span>
            <h1>Fresh Styles, Just In</h1>
            <p>Discover the latest pieces, handpicked to refresh your everyday style.</p>
          </div>
        </section>
      )}

      {/* Category Full-Width Hero Banner */}
      {showCategoryBanner && (
        <section className="catalog-category-hero">
          {desktopBanner ? (
            <picture className="catalog-category-hero-picture">
              {mobileBanner && (
                <source
                  media="(max-width: 767px)"
                  srcSet={mobileBanner}
                />
              )}

              <img
                src={desktopBanner}
                alt={activeCategory.name}
                className="catalog-category-hero-image"
              />
            </picture>
          ) : (
            <div className="catalog-category-hero-placeholder" />
          )}

          <div className="catalog-category-hero-overlay" />

          <div className="catalog-category-hero-content">
            <span className="catalog-category-hero-eyebrow">
              SHEIN COLLECTION
            </span>

            <h1>{activeCategory.name}</h1>

            <p>{categoryDescription}</p>
          </div>
        </section>
      )}

      {/* Dedicated Shop All Banner */}
{showShopAllNavigation &&
  (data.shopAllBannerDesktop || data.shopAllBannerMobile) && (
    <section className="shop-all-hero" aria-label="Shop All banner">
      <picture className="shop-all-hero-picture">
        {data.shopAllBannerMobile && (
          <source
            media="(max-width: 767px)"
            srcSet={data.shopAllBannerMobile}
          />
        )}

        <img
          src={data.shopAllBannerDesktop || data.shopAllBannerMobile}
          alt="Shop All collection"
          className="shop-all-hero-image"
        />
      </picture>

      <div className="shop-all-hero-overlay" />

      <div className="shop-all-hero-content">
        <span className="shop-all-hero-eyebrow">SHEIN COLLECTION</span>
        <h1>Shop All</h1>
        <p>
          Find your next favourite pieces from the SHEIN collection.
        </p>
      </div>
    </section>
  )}

      {/* Regular Page Heading */}
      {!showCategoryBanner && !(mode === "products" && filter === "new-arrivals") && (
        <header className="catalog-heading">
          <h1>{heading}</h1>
          <p>{intro}</p>
        </header>
      )}

      {/* Shop All Category Navigation */}
      {showShopAllNavigation && categories.length > 0 && (
        <nav
          className="shop-all-category-nav"
          aria-label="Filter products by category"
        >
          <button
            type="button"
            className={`shop-all-category-item ${
              selectedShopCategory === "all" ? "is-active" : ""
            }`}
            onClick={() => setSelectedShopCategory("all")}
            aria-pressed={selectedShopCategory === "all"}
          >
            <span className="shop-all-category-image shop-all-category-all">
              <span>ALL</span>
            </span>
            <span className="shop-all-category-name">All</span>
          </button>

          {categories.map((category) => {
            const categoryValue = String(category.name || "").trim();
            const categoryImage =
              category.image ||
              category.thumbnail ||
              category.icon ||
              "";

            const isSelected =
              selectedShopCategory.toLowerCase() ===
              categoryValue.toLowerCase();

            return (
              <button
                type="button"
                className={`shop-all-category-item ${
                  isSelected ? "is-active" : ""
                }`}
                key={category.id || categoryValue}
                onClick={() => setSelectedShopCategory(categoryValue)}
                aria-pressed={isSelected}
                title={categoryValue}
              >
                <span className="shop-all-category-image">
                  {categoryImage ? (
                    <img src={categoryImage} alt="" loading="lazy" />
                  ) : (
                    <span className="shop-all-category-fallback">
                      {categoryValue.charAt(0).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="shop-all-category-name">
                  {categoryValue}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {mode === "categories" ? (
        categories.length ? (
          <div className="catalog-category-grid">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="catalog-empty">
            No categories have been added yet.
          </div>
        )
      ) : (
        <>
          {/* Products */}
          {products.length ? (
            <div className="catalog-product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={data.store?.currency}
                />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              No products found in this collection yet.
            </div>
          )}

          {/* Recommended Categories */}
          {recommendedCategories.length > 0 && (
            <section className="recommended-categories">
              <header className="recommended-categories-heading">
                <span className="store-eyebrow">EXPLORE MORE</span>

                <h2>More to Explore</h2>

                <p>
                  Explore more SHEIN collections and complete your look.
                </p>
              </header>

              <div className="catalog-category-grid">
                {recommendedCategories.map((category, index) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    index={index}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <div className="catalog-back">
        <Link to="/">← Back to home</Link>

        {mode === "products" && (
          <Link to="/categories">Browse all categories</Link>
        )}
      </div>
    </main>
  );
}
