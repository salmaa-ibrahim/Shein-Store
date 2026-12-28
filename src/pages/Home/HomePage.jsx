import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";
import Header from "../../components/Header/Header";
import { readStoreData } from "../../utils/storeData";
import ProductCard from "../../components/ProductCard/ProductCard";
import StoreBanner from "../../components/StoreBanner/StoreBanner";
import CategoryCard from "../../components/CategoryCard/CategoryCard";
const base = {
  store: {
    name: "Your Store",
    tagline: "Discover products you will love",
    currency: "EGP",
    primaryColor: "#7055e8",
    logo: "",
    email: "",
    phone: "",
    whatsapp: "",
    instagram: "",
    facebook: "",
    tiktok: "",
  },
  products: [],
  categories: [],
  banners: [],
  homepage: {
    heroTitle: "Find your next favourite",
    heroSubtitle: "A little inspiration for every day.",
    heroButton: "Shop now",
    heroImage: "",
    sections: {
      categories: true,
      featured: true,
      promo: true,
      newArrivals: true,
      newsletter: true,
    },
    order: ["categories", "featured", "promo", "newArrivals", "newsletter"],
  },
};
const read = () => {
  const s = readStoreData();
  return {
    ...base,
    ...s,
    store: { ...base.store, ...s.store },
    homepage: {
      ...base.homepage,
      ...s.homepage,
      sections: { ...base.homepage.sections, ...s.homepage?.sections },
    },
  };
};

export default function HomePage() {
  const [data, setData] = useState(read);
  const [email, setEmail] = useState("");
  const [query] = useState("");
  useEffect(() => {
    const refresh = () => setData(read());
    window.addEventListener("storage", refresh);
    window.addEventListener("store-template-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("store-template-updated", refresh);
    };
  }, []);
  const { store, products, categories, banners, homepage } = data;
  const active = products.filter((p) => p.active !== false);
  const shown = active.filter((p) => p.featured).slice(0, 8);
  const newest = active.filter((p) => p.newArrival === true).slice(0, 8);
  const order = homepage.order?.length
    ? homepage.order
    : ["categories", "featured", "promo", "newArrivals", "newsletter"];
  const visible = order.filter((k) => homepage.sections?.[k] !== false);
  const filtered = useMemo(
    () =>
      active.filter((p) =>
        `${p.name} ${p.category || ""} ${p.description || ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [active, query],
  );
  const hero = banners[0];
  const heroDesktopImage =
    homepage.heroDesktopImage ||
    hero?.desktopImage ||
    hero?.image ||
    homepage.heroImage;
  const heroMobileImage =
    homepage.heroMobileImage || hero?.mobileImage || heroDesktopImage;
  return (
    <div className="storefront">
      <Header />
      {/* Shared header is used on every storefront page. */}
      <main>
        <StoreBanner
          className="store-homepage-banner"
          desktopImage={heroDesktopImage}
          mobileImage={heroMobileImage}
          eyebrow="A BETTER WAY TO SHOP"
          title={hero?.title || homepage.heroTitle}
          description={hero?.subtitle || homepage.heroSubtitle}
          buttonText={hero?.button || homepage.heroButton || "Shop now"}
          buttonHref="#featured"
          alt="SHEIN homepage collection"
          note="CURATED FOR YOU"
        />
        <div className="store-benefits">
          <div>
            <b>◇</b>
            <span>
              <strong>Thoughtful selection</strong>
              <small>Products picked with care</small>
            </span>
          </div>
          <div>
            <b>↗</b>
            <span>
              <strong>Easy shopping</strong>
              <small>A smooth checkout experience</small>
            </span>
          </div>
          <div>
            <b>♡</b>
            <span>
              <strong>Here to help</strong>
              <small>Friendly customer support</small>
            </span>
          </div>
        </div>
        {visible.map((key) => (
          <React.Fragment key={key}>
            {key === "categories" && (
              <section className="store-section" id="categories">
                <div className="store-section-heading">
                  <div>
                    <span className="store-eyebrow">EXPLORE THE STORE</span>
                    <h2>Your Styles Starts Here</h2>
                    <p>From Everey Day Outfits to The Finishing Touches.</p>
                  </div>
                  <Link to="/categories">View all categories ↗</Link>
                </div>
                {categories.length ? (
                  <div className="catalog-category-grid">
                    {categories.slice(0, 4).map((category, index) => (
                      <CategoryCard
                        key={category.id || category.name}
                        category={category}
                        index={index}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="store-empty-hint">
                    Your categories will appear here once you add them in the
                    dashboard.
                  </div>
                )}
              </section>
            )}
            {key === "featured" && (
              <section className="store-section" id="featured">
                <div className="store-section-heading">
                  <div>
                    <span className="store-eyebrow">THE EDIT</span>
                    <h2>Trending Now</h2>
                    <p>
                      Customer favourites and highlights from our collection.
                    </p>
                  </div>
                  <Link to="/products">Shop all products ↗</Link>
                </div>
                {shown.length ? (
                  <div className="store-product-grid">
                    {shown.map((p) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        currency={store.currency}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="store-empty-hint">
                    Choose products as Featured in the dashboard to display them
                    here.
                  </div>
                )}
              </section>
            )}
            {key === "promo" && (
              <section
                className="store-promo"
                style={
                  banners[1]?.image
                    ? {
                        backgroundImage: `linear-gradient(90deg,rgba(25,22,35,.72),rgba(25,22,35,.1)),url(${banners[1].image})`,
                      }
                    : {}
                }
              >
                <div>
                  <span className="store-eyebrow">
                    A LITTLE SOMETHING EXTRA
                  </span>
                  <h2>
                    {banners[1]?.title || "Make room for something wonderful."}
                  </h2>
                  <p>
                    {banners[1]?.subtitle ||
                      "Explore the collection and discover your next favourite."}
                  </p>
                  <a
                    href={banners[1]?.link || "/products"}
                    className="store-light-button"
                  >
                    {banners[1]?.button || "Explore now"} ↗
                  </a>
                </div>
              </section>
            )}
            {key === "newArrivals" && (
              <section className="store-section">
                <div className="store-section-heading">
                  <div>
                    <span className="store-eyebrow">JUST LANDED</span>
                    <h2>Fresh Styles, Just In</h2>
                    <p>New Arrivals collection.</p>
                  </div>
                  <Link to="/products?filter=new-arrivals">
                    Discover more ↗
                  </Link>
                </div>
                {newest.length ? (
                  <div className="store-product-grid">
                    {newest.map((p) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        currency={store.currency}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="store-empty-hint">
                    Choose products as New Arrival in the dashboard to display
                    them here.
                  </div>
                )}
              </section>
            )}
            {key === "newsletter" && (
              <section className="store-newsletter">
                <div>
                  <span className="store-eyebrow">STAY CONNECTED</span>
                  <h2>A little inspiration, delivered.</h2>
                  <p>
                    Be the first to hear about new arrivals and special updates.
                  </p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setEmail("");
                    alert(
                      "Connect a newsletter service to collect subscriptions.",
                    );
                  }}
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                  />
                  <button>Subscribe ↗</button>
                </form>
              </section>
            )}
          </React.Fragment>
        ))}
        {query && (
          <section className="store-section">
            <div className="store-section-heading">
              <div>
                <span className="store-eyebrow">SEARCH</span>
                <h2>Search results</h2>
              </div>
            </div>
            {filtered.length ? (
              <div className="store-product-grid">
                {filtered.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    currency={store.currency}
                  />
                ))}
              </div>
            ) : (
              <p>No products match your search.</p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
