
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';
import Header from '../../components/Header/Header';
import { readStoreData } from '../../utils/storeData';
import ProductCard from '../../components/ProductCard/ProductCard';
import CategoryCard from '../../components/CategoryCard/CategoryCard';

const base = {
  store: {
    name: 'SHEIN',
    tagline: 'Everyday style, made yours.',
    currency: 'EGP',
    primaryColor: '#7055e8',
    logo: '',
    email: '',
    phone: '',
    whatsapp: '',
    instagram: '',
    facebook: '',
    tiktok: ''
  },
  products: [],
  categories: [],
  banners: [],
  homepage: {
    heroTitle: 'Your style, your way.',
    heroSubtitle: 'Discover the latest looks, everyday essentials and little details that make every outfit yours.',
    heroButton: 'Explore the collection',
    heroImage: '',
    heroDesktopImage: '',
    heroMobileImage: '',
    sections: {
      categories: true,
      featured: true,
      promo: true,
      newArrivals: true,
      newsletter: true
    },
    order: [
      'categories',
      'featured',
      'promo',
      'newArrivals',
      'newsletter'
    ]
  }
};

const read = () => {
  const s = readStoreData();

  return {
    ...base,
    ...s,
    store: {
      ...base.store,
      ...s.store
    },
    homepage: {
      ...base.homepage,
      ...s.homepage,
      sections: {
        ...base.homepage.sections,
        ...s.homepage?.sections
      }
    }
  };
};

export default function HomePage() {
  const [data, setData] = useState(read);
  const [email, setEmail] = useState('');
  const [query] = useState('');

  useEffect(() => {
    const refresh = () => setData(read());

    window.addEventListener('storage', refresh);
    window.addEventListener('store-template-updated', refresh);

    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('store-template-updated', refresh);
    };
  }, []);

  const {
    store,
    products,
    categories,
    banners,
    homepage
  } = data;

  const active = products.filter(p => p.active !== false);

  const shown = active
    .filter(p => p.featured)
    .slice(0, 8);

  const newest = active
    .filter(p => p.newArrival === true)
    .slice(0, 8);

  const order = homepage.order?.length
    ? homepage.order
    : ['categories', 'featured', 'promo', 'newArrivals', 'newsletter'];

  const visible = order.filter(
    key => homepage.sections?.[key] !== false
  );

  const filtered = useMemo(
    () =>
      active.filter(p =>
        `${p.name} ${p.category || ''} ${p.description || ''}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [active, query]
  );

  // Hero banner images
  const hero = banners[0];

  const heroDesktopImage =
    hero?.desktopImage ||
    hero?.image ||
    homepage.heroDesktopImage ||
    homepage.heroImage;

  const heroMobileImage =
    hero?.mobileImage ||
    homepage.heroMobileImage ||
    heroDesktopImage;

  // Promotional banner images
  const promo = banners[1];

  const promoDesktopImage =
    promo?.desktopImage ||
    promo?.image;

  const promoMobileImage =
    promo?.mobileImage ||
    promoDesktopImage;

  return (
    <div className="storefront">
      <Header />

      <main>

        {/* Hero Section */}
        <section
          className={`store-hero ${heroDesktopImage ? 'has-image' : ''}`}
          style={{
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {heroDesktopImage && (
            <>
              <picture
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  display: 'block',
                  zIndex: 0
                }}
              >
                {heroMobileImage && (
                  <source
                    media="(max-width: 767px)"
                    srcSet={heroMobileImage}
                  />
                )}

                <img
                  src={heroDesktopImage}
                  alt="Store hero banner"
                  style={{
                    display: 'block',
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    objectPosition: 'center'
                  }}
                />
              </picture>

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(90deg, rgba(18,18,25,.62), rgba(18,18,25,.18))',
                  pointerEvents: 'none',
                  zIndex: 1
                }}
              />
            </>
          )}

          <div
            className="store-hero-content"
            style={{
              position: 'relative',
              zIndex: 2
            }}
          >
            <span className="store-eyebrow">
              FIND YOUR VIBE
            </span>

            <h1>
              {hero?.title || homepage.heroTitle}
            </h1>

            <p>
              {hero?.subtitle || homepage.heroSubtitle}
            </p>

            <a
              href="#featured"
              className="store-primary-button"
            >
              {hero?.button || homepage.heroButton || 'Shop now'}
              {' '}
              <span>↗</span>
            </a>
          </div>

          {/* <div
            className="store-hero-note"
            style={{
              position: 'relative',
              zIndex: 2
            }}
          >
            MADE FOR YOUR EVERYDAY <span>✳</span>
          </div> */}
        </section>

        {/* Store Benefits */}
        {/* <div className="store-benefits">
          <div>
            <b>◇</b>
            <span>
              <strong>Styles worth discovering</strong>
              <small>Fashion and essentials you will love</small>
            </span>
          </div>

          <div>
            <b>↗</b>
            <span>
              <strong>Shopping made simple</strong>
              <small>A seamless way to shop your favourites</small>
            </span>
          </div>

          <div>
            <b>♡</b>
            <span>
              <strong>We are here for you</strong>
              <small>Support whenever you need it</small>
            </span>
          </div>
        </div> */}

        {visible.map(key => (
          <React.Fragment key={key}>

            {/* Categories */}
            {key === 'categories' && (
              <section className="store-section" id="categories">
                <div className="store-section-heading">
                  <div>
                    {/* <span className="store-eyebrow">
                      FIND YOUR STYLE
                    </span> */}

                    <h2>YOUR STYLE STARTS HERE</h2>

                    <p>
                      From everyday outfits to the finishing touches.
                    </p>
                  </div>

                  <Link to="/categories">
                    View all categories ↗
                  </Link>
                </div>

                {categories.length ? (
                  <div className="store-category-grid">
                    {categories.slice(0, 4).map((category, index) => (
                      <CategoryCard
                        key={category.id}
                        category={category}
                        index={index}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="store-empty-hint">
                    Your categories will appear here once you add them in the dashboard.
                  </div>
                )}
              </section>
            )}

            {/* TRENDING NOW */}
            {key === 'featured' && (
              <section className="store-section" id="featured">
                <div className="store-section-heading">
                  <div>
                    {/* <span className="store-eyebrow">
                      THE SHE IN EDIT
                    </span> */}

                    <h2>TRENDING NOW</h2>

                    <p>
                      Explore standout pieces selected to refresh your wardrobe.
                    </p>
                  </div>

                  <Link to="/products">
                    Shop all products ↗
                  </Link>
                </div>

                {shown.length ? (
                  <div className="store-product-grid">
                    {shown.map(p => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        currency={store.currency}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="store-empty-hint">
                    Choose products as Featured in the dashboard to display them here.
                  </div>
                )}
              </section>
            )}

            {/* Promotional Banner */}
            {key === 'promo' && (
              <section
                className="store-promo"
                style={{
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {promoDesktopImage && (
                  <>
                    <picture
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        display: 'block',
                        zIndex: 0
                      }}
                    >
                      {promoMobileImage && (
                        <source
                          media="(max-width: 767px)"
                          srcSet={promoMobileImage}
                        />
                      )}

                      <img
                        src={promoDesktopImage}
                        alt="Promotional banner"
                        style={{
                          display: 'block',
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          objectPosition: 'center'
                        }}
                      />
                    </picture>

                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(90deg, rgba(25,22,35,.72), rgba(25,22,35,.1))',
                        pointerEvents: 'none',
                        zIndex: 1
                      }}
                    />
                  </>
                )}

                <div
                  style={{
                    position: 'relative',
                    zIndex: 2
                  }}
                >
                  <span className="store-eyebrow">
                    THE DETAILS MAKE THE LOOK
                  </span>

                  <h2>
                    {promo?.title || 'The pieces that complete your look.'}
                  </h2>

                  <p>
                    {promo?.subtitle || 'Find your next favourite outfit, bag or accessory.'}
                  </p>

                  <a
                    href={promo?.link || '/products'}
                    className="store-light-button"
                  >
                    {promo?.button || 'Shop the edit'} ↗
                  </a>
                </div>
              </section>
            )}

            {/* New Arrivals */}
            {key === 'newArrivals' && (
              <section className="store-section">
                <div className="store-section-heading">
                  <div>
                    {/* <span className="store-eyebrow">
                      FRESH FINDS
                    </span> */}

                    <h2>Fresh Styles, Just In</h2>

                    <p>
                      New Arrivals and Everyday Essentials, Just Added.
                    </p>
                  </div>

                  <Link to="/products?filter=new-arrivals">
                    Discover more ↗
                  </Link>
                </div>

                {newest.length ? (
                  <div className="store-product-grid">
                    {newest.map(p => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        currency={store.currency}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="store-empty-hint">
                    Choose products as New Arrival in the dashboard to display them here.
                  </div>
                )}
              </section>
            )}

            {/* Newsletter */}
            {key === 'newsletter' && (
              <section className="store-newsletter">
                <div>
                  <span className="store-eyebrow">
                    THE STYLE NOTE
                  </span>

                  <h2>A little SHEIN inspiration, straight to your inbox.</h2>

                  <p>
                    Get first looks at new arrivals, style picks and exclusive updates.
                  </p>
                </div>

                <form
                  onSubmit={e => {
                    e.preventDefault();
                    setEmail('');
                    alert('Connect a newsletter service to collect subscriptions.');
                  }}
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                  />

                  <button>
                    Subscribe ↗
                  </button>
                </form>
              </section>
            )}

          </React.Fragment>
        ))}

        {/* Search Results */}
        {query && (
          <section className="store-section">
            <div className="store-section-heading">
              <div>
                <span className="store-eyebrow">
                  SEARCH
                </span>

                <h2>Search results</h2>
              </div>
            </div>

            {filtered.length ? (
              <div className="store-product-grid">
                {filtered.map(p => (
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
