import React, { useEffect, useMemo, useState } from "react";
import "./AdminDashboard.css";
import { normalizeStoreData } from "../../utils/storeData";

const STORAGE_KEY = "ecommerce-template-admin-v1";

const defaults = {
  store: {
    name: "SHEIN",
    tagline: "Everyday style, made yours.",
    description: "",
    logo: "",
    favicon: "",
    currency: "EGP",
    email: "",
    phone: "",
    whatsapp: "",
    address: "",
    instagram: "",
    facebook: "",
    tiktok: "",
    youtube: "",
    primaryColor: "#6d4aff",
    freeShippingThreshold: 0,
    shippingCost: 0,
    shippingPolicy: "",
    returnPolicy: "",
    seoTitle: "",
    seoDescription: "",
  },
  products: [],
  categories: normalizeStoreData({}).categories,
  banners: [],
  shopAllBannerDesktop: "",
  shopAllBannerMobile: "",
  newArrivalsBannerDesktop: "",
  newArrivalsBannerMobile: "",
  pages: { about: "", contact: "" },
  homepage: {
    heroTitle: "Your style, your way.",
    heroSubtitle: "Discover the latest looks, everyday essentials and little details that make every outfit yours.",
    heroButton: "Explore the collection",
    heroImage: "",
    heroDesktopImage: "",
    heroMobileImage: "",
    sections: {
      categories: true,
      featured: true,
      promo: true,
      newArrivals: true,
      newsletter: true,
    },
    order: ["categories", "featured", "promo", "newArrivals", "newsletter"],
  },
  orders: [],
};

const nav = [
  {
    group: "GENERAL",
    items: [
      ["overview", "▦", "Overview"],
      ["products", "▣", "Products"],
      ["categories", "▤", "Categories"],
      ["orders", "▧", "Orders"],
      ["customers", "♙", "Customers"],
    ],
  },
  {
    group: "STORE",
    items: [
      ["identity", "◈", "Store identity"],
      ["homepage", "▧", "Homepage & banners"],
      ["contact", "⌖", "Contact & social"],
      ["shipping", "⇄", "Shipping"],
      ["pages", "▤", "Pages & content"],
      ["seo", "◎", "SEO settings"],
    ],
  },
];

const readSaved = () => {
  try {
    return {
      ...defaults,
      ...normalizeStoreData(
        JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"),
      ),
    };
  } catch {
    return { ...defaults, ...normalizeStoreData({}) };
  }
};

// The selected category determines which product options are available.
const getCategoryType = (categoryName = "") => {
  const value = String(categoryName).trim().toLowerCase();

  if (
    /cloth|clothes|clothing|apparel|fashion|home\s*wear|ملابس|ملابس\s*منزلية/.test(
      value,
    )
  )
    return "clothing";

  if (/shoe|shoes|sneaker|footwear|أحذية|احذية/.test(value)) return "shoes";

  if (/bag|bags|handbag|backpack|شنط|حقائب/.test(value)) return "bags";

  if (
    /accessor|mobile\s*accessories|اكسسوار|إكسسوار|اكسسوارات|إكسسوارات/.test(
      value,
    )
  )
    return "accessories";

  return "other";
};

function Field({
  label,
  value,
  onChange,
  placeholder = "",
  type = "text",
  multiline = false,
  hint = "",
}) {
  return (
    <label className="adm-field">
      <span>{label}</span>

      {multiline ? (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows="3"
        />
      ) : (
        <input
          type={type}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}

      {hint && <small>{hint}</small>}
    </label>
  );
}

function Stat({ label, value, note, icon }) {
  return (
    <div className="adm-stat">
      <div className="adm-stat-top">
        <span>{label}</span>
        <b>{icon}</b>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(readSaved);
  const [section, setSection] = useState("overview");
  const [saved, setSaved] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  const [productModal, setProductModal] = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  // Selected order details modal
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const selectedOrder = data.orders.find(
    (order) => order.id === selectedOrderId,
  );

  const [productForm, setProductForm] = useState({
    name: "",
    sku: "",
    category: "",
    sizes: [],
    colors: [],
    images: [],
    variantStock: {},
    price: "",
    comparePrice: "",
    stock: "",
    description: "",
    image: "",
    badge: "",
    active: true,
    featured: false,
    newArrival: false,
  });

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
    image: "",
    desktopBanner: "",
    mobileBanner: "",
  });

  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event("store-template-updated"));
  }, [data]);

  const updateStore = (key, value) =>
    setData((d) => ({
      ...d,
      store: { ...d.store, [key]: value },
    }));

  const title =
    [...nav.flatMap((g) => g.items)].find((x) => x[0] === section)?.[2] ||
    "Overview";

  const filteredProducts = useMemo(
    () =>
      data.products.filter((p) =>
        `${p.name} ${p.sku} ${p.category}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [data.products, search],
  );

  const saveNotice = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const fileToData = (file, cb) => {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => cb(reader.result);
    reader.readAsDataURL(file);
  };

  const updateBanner = (bannerId, patch) => {
    setData((current) => ({
      ...current,
      banners: current.banners.map((banner) =>
        banner.id === bannerId ? { ...banner, ...patch } : banner,
      ),
    }));
  };

  const addProductSize = (value) => {
    const size = value.trim();

    if (!size) return;

    setProductForm((f) => ({
      ...f,
      sizes: [...new Set([...(f.sizes || []), size])],
    }));
  };

  const addProductColor = () => {
    setProductForm((f) => ({
      ...f,
      colors: [
        ...(f.colors || []),
        {
          id: crypto.randomUUID(),
          name: "",
          hex: "#222222",
          image: "",
          images: [],
        },
      ],
    }));
  };

  const updateProductColor = (id, patch) => {
    setProductForm((f) => ({
      ...f,
      colors: (f.colors || []).map((color) =>
        color.id === id ? { ...color, ...patch } : color,
      ),
    }));
  };

  const removeProductColor = (id) => {
    setProductForm((f) => ({
      ...f,
      colors: (f.colors || []).filter((color) => color.id !== id),
    }));
  };

  const openProduct = (p = null) => {
    setEditingProduct(p);

    setProductForm(
      p
        ? {
            featured: false,
            newArrival: false,
            sizes: [],
            colors: [],
            images: [],
            variantStock: {},
            ...p,
          }
        : {
            name: "",
            sku: "",
            category: "",
            sizes: [],
            colors: [],
            images: [],
            variantStock: {},
            price: "",
            comparePrice: "",
            stock: "",
            description: "",
            image: "",
            active: true,
            featured: false,
            newArrival: false,
            badge: "",
          },
    );

    setProductModal(true);
  };

  const saveProduct = (e) => {
    e.preventDefault();

    if (!productForm.name.trim()) return;

    if (
      (productForm.colors || []).some(
        (color) => !String(color.name || "").trim(),
      )
    ) {
      window.alert(
        "Please enter a name for every product color, or remove the empty color row.",
      );
      return;
    }

    if (productForm.badge === "sale") {
      const currentPrice = Number(productForm.price);
      const originalPrice = Number(productForm.comparePrice);

      if (
        !productForm.price ||
        !productForm.comparePrice ||
        !Number.isFinite(currentPrice) ||
        !Number.isFinite(originalPrice) ||
        originalPrice <= currentPrice
      ) {
        window.alert(
          "For a Sale product, enter a valid current price and an original price higher than it.",
        );
        return;
      }
    }

    const productData = { ...productForm };
    delete productData.productType;

    setData((d) => ({
      ...d,
      products: editingProduct
        ? d.products.map((p) =>
            p.id === editingProduct.id ? { ...productData, id: p.id } : p,
          )
        : [...d.products, { ...productData, id: crypto.randomUUID() }],
    }));

    setProductModal(false);
  };

  const removeProduct = (id) => {
    if (window.confirm("Delete this product?")) {
      setData((d) => ({
        ...d,
        products: d.products.filter((p) => p.id !== id),
      }));
    }
  };

  const openCategory = (c = null) => {
    setEditingCategory(c);
    setCategoryForm(
      c
        ? {
            name: "",
            description: "",
            image: "",
            desktopBanner: "",
            mobileBanner: "",
            ...c,
          }
        : {
            name: "",
            description: "",
            image: "",
            desktopBanner: "",
            mobileBanner: "",
          },
    );
    setCategoryModal(true);
  };

  const saveCategory = (e) => {
    e.preventDefault();

    if (!categoryForm.name.trim()) return;

    setData((d) => ({
      ...d,
      categories: editingCategory
        ? d.categories.map((c) =>
            c.id === editingCategory.id ? { ...categoryForm, id: c.id } : c,
          )
        : [...d.categories, { ...categoryForm, id: crypto.randomUUID() }],
    }));

    setCategoryModal(false);
  };

  const removeCategory = (id) => {
    if (window.confirm("Delete this category?")) {
      setData((d) => ({
        ...d,
        categories: d.categories.filter((c) => c.id !== id),
      }));
    }
  };

  const saveAll = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    saveNotice();
  };

  const resetDemo = () => {
    if (window.confirm("Reset dashboard data stored in this browser?")) {
      setData(defaults);
      setSelectedOrderId(null);
    }
  };

  // Update an order status
  const updateOrderStatus = (orderId, status) => {
    setData((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      ),
    }));
  };

  // Delete an order
  const deleteOrder = (orderId) => {
    if (!window.confirm("Delete this order?")) return;

    setData((current) => ({
      ...current,
      orders: current.orders.filter((order) => order.id !== orderId),
    }));

    setSelectedOrderId(null);
  };

  const formatPrice = (amount, currency) => {
    const value = Number(amount || 0);

    return `${currency || data.store.currency || "EGP"} ${value.toLocaleString()}`;
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

    return parsedDate.toLocaleString();
  };

  const getPaymentMethod = (order) => {
    return (
      order.paymentMethod ||
      order.payment_method ||
      order.payment?.method ||
      "Not specified"
    );
  };

  const getPaymentStatus = (order) => {
    return (
      order.paymentStatus ||
      order.payment_status ||
      order.payment?.status ||
      "Not specified"
    );
  };

  const getProofMethod = (order) => {
    return order.paymentProofMethod || order.payment_proof_method || "";
  };

  const getCustomerValue = (customer, ...keys) => {
    for (const key of keys) {
      if (customer?.[key] !== undefined && customer?.[key] !== null) {
        const value = String(customer[key]).trim();

        if (value) return value;
      }
    }

    return "";
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${mobileNav ? "open" : ""}`}>
        <div className="adm-brand">
          <div className="adm-brand-mark">S</div>

          <div>
            <b>STORE ADMIN</b>
            <small>Control center</small>
          </div>

          <button className="adm-close" onClick={() => setMobileNav(false)}>
            ×
          </button>
        </div>

        <div className="adm-store-chip">
          <div className="adm-store-avatar">
            {data.store.name?.[0]?.toUpperCase() || "S"}
          </div>

          <div>
            <b>{data.store.name || "SHEIN"}</b>
            <small>Store workspace</small>
          </div>

          <span>⌄</span>
        </div>

        {nav.map((group) => (
          <div className="adm-nav-group" key={group.group}>
            <small>{group.group}</small>

            {group.items.map(([id, icon, label]) => (
              <button
                key={id}
                className={section === id ? "active" : ""}
                onClick={() => {
                  setSection(id);
                  setMobileNav(false);
                }}
              >
                <span>{icon}</span>
                {label}

                {id === "orders" && data.orders.length > 0 && (
                  <i>{data.orders.length}</i>
                )}
              </button>
            ))}
          </div>
        ))}

        <div className="adm-sidebar-bottom">
          <div className="adm-status-dot" /> Dashboard preview mode{" "}
          <small>Database not connected</small>
        </div>
      </aside>

      {mobileNav && (
        <button
          className="adm-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        />
      )}

      <main className="admin-main">
        <header className="adm-topbar">
          <button className="adm-menu" onClick={() => setMobileNav(true)}>
            ☰
          </button>

          <div className="adm-breadcrumb">
            Dashboard <span>/</span> <b>{title}</b>
          </div>

          <div className="adm-top-actions">
            <a className="adm-view-store" href="/">
              View Website ↗
            </a>

            <span className="adm-preview-pill">
              <i /> Preview mode
            </span>

            <button className="adm-save" onClick={saveAll}>
              Save changes
            </button>
          </div>
        </header>

        <div className="adm-content">
          <div className="adm-page-heading">
            <div>
              <p>STORE MANAGEMENT</p>
              <h1>{title}</h1>

              <span>
                {section === "overview"
                  ? "Here’s what’s happening at SHEIN."
                  : `Manage your store ${title.toLowerCase()} settings.`}
              </span>
            </div>

            {section === "products" && (
              <button className="adm-primary" onClick={() => openProduct()}>
                ＋ Add product
              </button>
            )}

            {section === "categories" && (
              <button className="adm-primary" onClick={() => openCategory()}>
                ＋ Add category
              </button>
            )}
          </div>

          {section === "overview" && (
            <>
              <div className="adm-stats">
                <Stat
                  label="Total products"
                  value={data.products.length}
                  note="Products in your catalog"
                  icon="▣"
                />

                <Stat
                  label="Categories"
                  value={data.categories.length}
                  note="Active store categories"
                  icon="▤"
                />

                <Stat
                  label="Orders"
                  value={data.orders.length}
                  note="Orders received"
                  icon="▧"
                />

                <Stat
                  label="Store status"
                  value="Draft"
                  note="Connect your database later"
                  icon="◉"
                />
              </div>

              <div className="adm-overview-grid">
                <section className="adm-panel">
                  <div className="adm-panel-head">
                    <div>
                      <h3>Get your store ready</h3>
                      <p>Complete these steps to prepare your storefront.</p>
                    </div>

                    <span className="adm-progress-count">
                      {
                        [
                          data.store.name !== "SHEIN",
                          !!data.store.logo,
                          data.categories.length > 0,
                          data.products.length > 0,
                        ].filter(Boolean).length
                      }
                      /4
                    </span>
                  </div>

                  {[
                    [
                      "identity",
                      "Add your store name and logo",
                      "Set up your brand identity",
                    ],
                    [
                      "categories",
                      "Create your first category",
                      "Organize products for shoppers",
                    ],
                    [
                      "products",
                      "Add your first product",
                      "Add product details and images",
                    ],
                    [
                      "contact",
                      "Add contact information",
                      "Let customers reach your store",
                    ],
                  ].map(([id, a, b], i) => (
                    <button
                      className="adm-check-row"
                      key={id}
                      onClick={() => setSection(id)}
                    >
                      <span className="adm-check-number">{i + 1}</span>

                      <span>
                        <b>{a}</b>
                        <small>{b}</small>
                      </span>

                      <span className="adm-row-arrow">→</span>
                    </button>
                  ))}
                </section>

                <section className="adm-panel adm-quick-panel">
                  <h3>Quick actions</h3>
                  <p>Shortcuts to common store tasks.</p>

                  <button onClick={() => openProduct()}>
                    ＋{" "}
                    <span>
                      <b>Add a product</b>
                      <small>Create a new catalog item</small>
                    </span>{" "}
                    →
                  </button>

                  <button onClick={() => openCategory()}>
                    ＋{" "}
                    <span>
                      <b>Add a category</b>
                      <small>Organize your catalog</small>
                    </span>{" "}
                    →
                  </button>

                  <button onClick={() => setSection("identity")}>
                    ✎{" "}
                    <span>
                      <b>Edit store identity</b>
                      <small>Update name, logo and branding</small>
                    </span>{" "}
                    →
                  </button>
                </section>
              </div>
            </>
          )}

          {section === "products" && (
            <section className="adm-panel">
              <div className="adm-toolbar">
                <div>
                  <h3>Product catalog</h3>
                  <p>{data.products.length} products total</p>
                </div>

                <input
                  className="adm-search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                />
              </div>

              {filteredProducts.length ? (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>PRODUCT</th>
                        <th>CATEGORY</th>
                        <th>PRICE</th>
                        <th>STOCK</th>
                        <th>STATUS</th>
                        <th />
                      </tr>
                    </thead>

                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="adm-product-cell">
                              {p.image ? (
                                <img src={p.image} alt="" />
                              ) : (
                                <div className="adm-img-placeholder">▧</div>
                              )}

                              <span>
                                <b>{p.name}</b>
                                <small>
                                  {p.sku || "No SKU"}
                                  {p.featured ? " · Featured" : ""}
                                  {p.newArrival ? " · New Arrival" : ""}
                                </small>
                              </span>
                            </div>
                          </td>

                          <td>{p.category || "—"}</td>

                          <td>
                            {p.price || "—"} {data.store.currency}
                          </td>

                          <td>{p.stock || "0"}</td>

                          <td>
                            <span
                              className={`adm-status ${
                                p.active ? "on" : "off"
                              }`}
                            >
                              {p.active ? "Active" : "Draft"}
                            </span>
                          </td>

                          <td>
                            <button
                              className="adm-icon-btn"
                              onClick={() => openProduct(p)}
                            >
                              ✎
                            </button>

                            <button
                              className="adm-icon-btn danger"
                              onClick={() => removeProduct(p.id)}
                            >
                              ×
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="adm-empty">
                  <div>▣</div>

                  <h3>
                    {search ? "No matching products" : "Your catalog is empty"}
                  </h3>

                  <p>
                    {search
                      ? "Try another search term."
                      : "Add your first product to start building your store catalog."}
                  </p>

                  {!search && (
                    <button
                      className="adm-primary"
                      onClick={() => openProduct()}
                    >
                      ＋ Add your first product
                    </button>
                  )}
                </div>
              )}
            </section>
          )}

          {section === "categories" && (
            <section className="adm-panel">
              <div className="adm-toolbar">
                <div>
                  <h3>Product categories</h3>
                  <p>Organize your products into collections.</p>
                </div>
              </div>

              {data.categories.length ? (
                <div className="adm-category-grid">
                  {data.categories.map((c) => (
                    <div className="adm-category-card" key={c.id}>
                      {c.image ? (
                        <img src={c.image} alt="" />
                      ) : (
                        <div className="adm-category-placeholder">▤</div>
                      )}

                      <div>
                        <b>{c.name}</b>
                        <small>{c.description || "No description"}</small>
                      </div>

                      <button onClick={() => openCategory(c)}>Edit</button>

                      <button
                        className="danger"
                        onClick={() => removeCategory(c.id)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="adm-empty">
                  <div>▤</div>
                  <h3>No categories yet</h3>

                  <p>
                    Create categories to help customers browse your products.
                  </p>

                  <button
                    className="adm-primary"
                    onClick={() => openCategory()}
                  >
                    ＋ Create category
                  </button>
                </div>
              )}
            </section>
          )}

          {/* ORDERS TABLE */}
          {section === "orders" && (
            <section className="adm-panel">
              <div className="adm-section-intro">
                <h3>Customer orders</h3>
                <p>View and manage all orders submitted through checkout.</p>
              </div>

              {data.orders?.length ? (
                <div className="adm-table-wrap">
                  <table className="adm-table adm-orders-table">
                    <thead>
                      <tr>
                        <th>ORDER</th>
                        <th>CUSTOMER</th>
                        <th>DATE</th>
                        <th>PAYMENT METHOD</th>
                        <th>TOTAL</th>
                        <th>STATUS</th>
                        <th />
                      </tr>
                    </thead>

                    <tbody>
                      {data.orders.map((order) => (
                        <tr
                          key={order.id}
                          className="adm-order-table-row"
                          onClick={() => setSelectedOrderId(order.id)}
                        >
                          <td>
                            <b>{order.id || "—"}</b>
                          </td>

                          <td>
                            <div className="adm-order-table-customer">
                              <b>{order.customer?.name || "Customer"}</b>
                              <small>
                                {order.customer?.phone || "No phone"}
                              </small>
                            </div>
                          </td>

                          <td>{formatDate(order.createdAt)}</td>

                          <td>
                            <span className="adm-payment-method">
                              {getPaymentMethod(order)}
                            </span>
                          </td>

                          <td>
                            <strong>
                              {formatPrice(order.total, order.currency)}
                            </strong>
                          </td>

                          <td>
                            <span
                              className={`adm-status ${
                                order.status === "delivered"
                                  ? "on"
                                  : order.status === "cancelled"
                                    ? "off"
                                    : "pending"
                              }`}
                            >
                              {order.status || "pending"}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="adm-order-view-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOrderId(order.id);
                              }}
                            >
                              View details →
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="adm-empty">
                  <div>▧</div>
                  <h3>No orders yet</h3>
                  <p>New checkout orders will appear here.</p>
                  <span className="adm-coming">LOCAL DEMO MODE</span>
                </div>
              )}

              <p className="adm-note">
                Demo mode: orders are stored in this browser only. They are not
                shared between different devices until the Neon database is
                connected.
              </p>
            </section>
          )}

          {section === "customers" && (
            <section className="adm-panel">
              <div className="adm-empty">
                <div>♙</div>
                <h3>Customer management</h3>

                <p>
                  Customer profiles and order history will be available after
                  connecting the database.
                </p>

                <span className="adm-coming">DATABASE CONNECTION REQUIRED</span>
              </div>
            </section>
          )}

          {section === "identity" && (
            <section className="adm-panel">
              <div className="adm-section-intro">
                <h3>Store identity</h3>
                <p>
                  Set the name and visual identity customers see across your
                  storefront.
                </p>
              </div>

              <div className="adm-form-grid">
                <Field
                  label="Store name"
                  value={data.store.name}
                  onChange={(v) => updateStore("name", v)}
                  placeholder="SHEIN"
                />

                <Field
                  label="Tagline"
                  value={data.store.tagline}
                  onChange={(v) => updateStore("tagline", v)}
                  placeholder="A short sentence about your store"
                />

                <Field
                  label="Store description"
                  value={data.store.description}
                  onChange={(v) => updateStore("description", v)}
                  multiline
                />

                <Field
                  label="Currency"
                  value={data.store.currency}
                  onChange={(v) => updateStore("currency", v)}
                  placeholder="EGP, USD, EUR"
                />

                <div className="adm-field">
                  <span>Store logo</span>

                  <div className="adm-upload">
                    {data.store.logo ? (
                      <img src={data.store.logo} alt="Store logo" />
                    ) : (
                      <b>＋</b>
                    )}

                    <label>
                      Upload logo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          fileToData(e.target.files?.[0], (v) =>
                            updateStore("logo", v),
                          )
                        }
                      />
                    </label>

                    <small>PNG or SVG recommended</small>
                  </div>
                </div>

                <div className="adm-field">
                  <span>Brand color</span>

                  <div className="adm-color-field">
                    <input
                      type="color"
                      value={data.store.primaryColor}
                      onChange={(e) =>
                        updateStore("primaryColor", e.target.value)
                      }
                    />

                    <code>{data.store.primaryColor}</code>
                  </div>
                </div>
              </div>
            </section>
          )}

          {section === "homepage" && (
            <section className="adm-panel">
              <div className="adm-section-intro">
                <h3>Homepage layout & content</h3>
                <p>
                  Control the hero area, promotional banners, and which sections
                  appear on the storefront.
                </p>
              </div>

              <div className="adm-section-intro">
                <h3>Hero section</h3>
                <p>Main banner displayed at the top of your homepage.</p>
              </div>

              <div className="adm-form-grid">
                <Field
                  label="Hero headline"
                  value={data.homepage?.heroTitle || ""}
                  onChange={(v) =>
                    setData((d) => ({
                      ...d,
                      homepage: { ...d.homepage, heroTitle: v },
                    }))
                  }
                />

                <Field
                  label="Hero subtitle"
                  value={data.homepage?.heroSubtitle || ""}
                  onChange={(v) =>
                    setData((d) => ({
                      ...d,
                      homepage: { ...d.homepage, heroSubtitle: v },
                    }))
                  }
                />

                <Field
                  label="Button text"
                  value={data.homepage?.heroButton || ""}
                  onChange={(v) =>
                    setData((d) => ({
                      ...d,
                      homepage: { ...d.homepage, heroButton: v },
                    }))
                  }
                />

                <label className="adm-field">
                  <span>Hero desktop image</span>
                  <small>
                    Recommended size: 1920 × 650 px. This image is shown on
                    desktop and larger screens.
                  </small>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      fileToData(e.target.files?.[0], (v) =>
                        setData((d) => ({
                          ...d,
                          homepage: {
                            ...d.homepage,
                            heroDesktopImage: v,
                            // Keep the legacy field updated for older storefront code.
                            heroImage: v,
                          },
                        })),
                      )
                    }
                  />

                  {(data.homepage?.heroDesktopImage || data.homepage?.heroImage) && (
                    <img
                      className="adm-upload-preview"
                      src={data.homepage.heroDesktopImage || data.homepage.heroImage}
                      alt="Hero desktop preview"
                    />
                  )}
                </label>

                <label className="adm-field">
                  <span>Hero mobile image</span>
                  <small>
                    Recommended size: 750 × 1000 px. This image is shown on
                    mobile screens.
                  </small>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      fileToData(e.target.files?.[0], (v) =>
                        setData((d) => ({
                          ...d,
                          homepage: { ...d.homepage, heroMobileImage: v },
                        })),
                      )
                    }
                  />

                  {data.homepage?.heroMobileImage && (
                    <img
                      className="adm-upload-preview"
                      src={data.homepage.heroMobileImage}
                      alt="Hero mobile preview"
                    />
                  )}
                </label>
              </div>

              <div className="adm-section-intro" style={{ marginTop: 30 }}>
                <h3>Shop All page banner</h3>
                <p>
                  This banner appears at the top of the Shop All page, above the
                  circular category navigation and product grid.
                </p>
              </div>

              <div className="adm-form-grid">
                <label className="adm-field">
                  <span>Shop All desktop banner</span>
                  <small>
                    Recommended size: 1920 × 650 px. Displayed on desktop and
                    larger screens.
                  </small>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      fileToData(e.target.files?.[0], (v) =>
                        setData((d) => ({ ...d, shopAllBannerDesktop: v })),
                      )
                    }
                  />
                  {data.shopAllBannerDesktop && (
                    <img
                      className="adm-upload-preview"
                      src={data.shopAllBannerDesktop}
                      alt="Shop All desktop banner preview"
                    />
                  )}
                </label>

                <label className="adm-field">
                  <span>Shop All mobile banner</span>
                  <small>
                    Recommended size: 750 × 1000 px. If left empty, the desktop
                    banner will be used on mobile.
                  </small>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      fileToData(e.target.files?.[0], (v) =>
                        setData((d) => ({ ...d, shopAllBannerMobile: v })),
                      )
                    }
                  />
                  {data.shopAllBannerMobile && (
                    <img
                      className="adm-upload-preview"
                      src={data.shopAllBannerMobile}
                      alt="Shop All mobile banner preview"
                    />
                  )}
                </label>
              </div>

              <div className="adm-section-intro" style={{ marginTop: 26 }}>
                <h3>New Arrivals page banner</h3>
                <p>
                  This banner appears at the top of the New Arrivals page,
                  separately from the Homepage and Shop All banners.
                </p>
              </div>

              <div className="adm-form-grid">
                <label className="adm-field">
                  <span>New Arrivals desktop banner</span>
                  <small>
                    Recommended size: 1920 × 650 px. Displayed on desktop and
                    larger screens.
                  </small>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      fileToData(e.target.files?.[0], (v) =>
                        setData((d) => ({
                          ...d,
                          newArrivalsBannerDesktop: v,
                        })),
                      )
                    }
                  />
                  {data.newArrivalsBannerDesktop && (
                    <img
                      className="adm-upload-preview"
                      src={data.newArrivalsBannerDesktop}
                      alt="New Arrivals desktop banner preview"
                    />
                  )}
                </label>

                <label className="adm-field">
                  <span>New Arrivals mobile banner</span>
                  <small>
                    Recommended size: 750 × 1000 px. If left empty, the desktop
                    banner will be used on mobile.
                  </small>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      fileToData(e.target.files?.[0], (v) =>
                        setData((d) => ({
                          ...d,
                          newArrivalsBannerMobile: v,
                        })),
                      )
                    }
                  />
                  {data.newArrivalsBannerMobile && (
                    <img
                      className="adm-upload-preview"
                      src={data.newArrivalsBannerMobile}
                      alt="New Arrivals mobile banner preview"
                    />
                  )}
                </label>
              </div>

              <div className="adm-section-intro" style={{ marginTop: 26 }}>
                <h3>Homepage sections</h3>
                <p>
                  Show or hide sections. Use the arrows to change their order.
                </p>
              </div>

              <div className="adm-layout-list">
                {[
                  ["categories", "YOUR STYLE STARTS HERE"],
                  ["featured", "TRENDING NOW"],
                  ["promo", "Promotional banner"],
                  ["newArrivals", "New arrivals"],
                  ["newsletter", "Newsletter"],
                ].map(([key, label], i) => (
                  <div className="adm-layout-row" key={key}>
                    <label>
                      <input
                        type="checkbox"
                        checked={data.homepage?.sections?.[key] !== false}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            homepage: {
                              ...d.homepage,
                              sections: {
                                ...d.homepage?.sections,
                                [key]: e.target.checked,
                              },
                            },
                          }))
                        }
                      />

                      <b>{label}</b>
                    </label>

                    <div>
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() =>
                          setData((d) => {
                            const order = [
                              ...(d.homepage?.order || [
                                "categories",
                                "featured",
                                "promo",
                                "newArrivals",
                                "newsletter",
                              ]),
                            ];

                            [order[i - 1], order[i]] = [order[i], order[i - 1]];

                            return {
                              ...d,
                              homepage: { ...d.homepage, order },
                            };
                          })
                        }
                      >
                        ↑
                      </button>

                      <button
                        type="button"
                        disabled={i === 4}
                        onClick={() =>
                          setData((d) => {
                            const order = [
                              ...(d.homepage?.order || [
                                "categories",
                                "featured",
                                "promo",
                                "newArrivals",
                                "newsletter",
                              ]),
                            ];

                            [order[i + 1], order[i]] = [order[i], order[i + 1]];

                            return {
                              ...d,
                              homepage: { ...d.homepage, order },
                            };
                          })
                        }
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="adm-section-intro" style={{ marginTop: 26 }}>
                <h3>Promotional banners</h3>
                <p>
                  Manage additional promotional content displayed on your
                  storefront.
                </p>
              </div>

              <div className="adm-banner-list">
                {data.banners.map((b, i) => (
                  <div className="adm-banner-row" key={b.id}>
                    <div className="adm-banner-thumb">
                      {(b.desktopImage || b.image) ? (
                        <img src={b.desktopImage || b.image} alt="" />
                      ) : "▧"}
                    </div>

                    <div>
                      <b>{b.title || `Banner ${i + 1}`}</b>
                      <small>{b.subtitle || "No subtitle"}</small>
                    </div>

                    <button
                      className="adm-icon-btn danger"
                      onClick={() =>
                        setData((d) => ({
                          ...d,
                          banners: d.banners.filter((x) => x.id !== b.id),
                        }))
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <button
                className="adm-secondary"
                onClick={() =>
                  setData((d) => ({
                    ...d,
                    banners: [
                      ...d.banners,
                      {
                        id: crypto.randomUUID(),
                        title: "",
                        subtitle: "",
                        link: "",
                        desktopImage: "",
                        mobileImage: "",
                        // Legacy field retained for compatibility with older storefront code.
                        image: "",
                      },
                    ],
                  }))
                }
              >
                ＋ Add banner
              </button>

              {data.banners.map((b, i) => (
                <div className="adm-banner-edit" key={b.id}>
                  <h4>Banner {i + 1}</h4>

                  <div className="adm-form-grid">
                    <Field
                      label="Headline"
                      value={b.title}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          banners: d.banners.map((x) =>
                            x.id === b.id ? { ...x, title: v } : x,
                          ),
                        }))
                      }
                    />

                    <Field
                      label="Subtitle"
                      value={b.subtitle}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          banners: d.banners.map((x) =>
                            x.id === b.id ? { ...x, subtitle: v } : x,
                          ),
                        }))
                      }
                    />

                    <Field
                      label="Button link"
                      value={b.link}
                      onChange={(v) =>
                        setData((d) => ({
                          ...d,
                          banners: d.banners.map((x) =>
                            x.id === b.id ? { ...x, link: v } : x,
                          ),
                        }))
                      }
                    />

                    <label className="adm-field">
                      <span>Desktop banner image</span>
                      <small>
                        Recommended size: 1920 × 650 px. Used on desktop and
                        larger screens.
                      </small>

                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          fileToData(e.target.files?.[0], (v) =>
                            updateBanner(b.id, {
                              desktopImage: v,
                              // Keep the legacy field updated for older storefront code.
                              image: v,
                            }),
                          )
                        }
                      />

                      {(b.desktopImage || b.image) && (
                        <img
                          className="adm-upload-preview"
                          src={b.desktopImage || b.image}
                          alt={`Banner ${i + 1} desktop preview`}
                        />
                      )}
                    </label>

                    <label className="adm-field">
                      <span>Mobile banner image</span>
                      <small>
                        Recommended size: 750 × 1000 px. Used on mobile
                        screens.
                      </small>

                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          fileToData(e.target.files?.[0], (v) =>
                            updateBanner(b.id, { mobileImage: v }),
                          )
                        }
                      />

                      {b.mobileImage && (
                        <img
                          className="adm-upload-preview"
                          src={b.mobileImage}
                          alt={`Banner ${i + 1} mobile preview`}
                        />
                      )}
                    </label>
                  </div>
                </div>
              ))}
            </section>
          )}

          {section === "contact" && (
            <section className="adm-panel">
              <div className="adm-section-intro">
                <h3>Contact information</h3>
                <p>These details help customers contact your business.</p>
              </div>

              <div className="adm-form-grid">
                <Field
                  label="Business email"
                  value={data.store.email}
                  onChange={(v) => updateStore("email", v)}
                  placeholder="hello@example.com"
                />

                <Field
                  label="Phone number"
                  value={data.store.phone}
                  onChange={(v) => updateStore("phone", v)}
                  placeholder="+20..."
                />

                <Field
                  label="WhatsApp number"
                  value={data.store.whatsapp}
                  onChange={(v) => updateStore("whatsapp", v)}
                  placeholder="International format"
                />

                <Field
                  label="Business address"
                  value={data.store.address}
                  onChange={(v) => updateStore("address", v)}
                  placeholder="City, Country"
                />

                <Field
                  label="Instagram URL"
                  value={data.store.instagram}
                  onChange={(v) => updateStore("instagram", v)}
                  placeholder="https://instagram.com/..."
                />

                <Field
                  label="Facebook URL"
                  value={data.store.facebook}
                  onChange={(v) => updateStore("facebook", v)}
                  placeholder="https://facebook.com/..."
                />

                <Field
                  label="TikTok URL"
                  value={data.store.tiktok}
                  onChange={(v) => updateStore("tiktok", v)}
                  placeholder="https://tiktok.com/@..."
                />

                <Field
                  label="YouTube URL"
                  value={data.store.youtube}
                  onChange={(v) => updateStore("youtube", v)}
                  placeholder="https://youtube.com/..."
                />
              </div>
            </section>
          )}

          {section === "shipping" && (
            <section className="adm-panel">
              <div className="adm-section-intro">
                <h3>Shipping settings</h3>
                <p>
                  Configure shipping costs and the information displayed to
                  customers on product pages.
                </p>
              </div>

              <div className="adm-form-grid">
                <Field
                  label={`Standard shipping cost (${data.store.currency})`}
                  type="number"
                  value={data.store.shippingCost}
                  onChange={(v) => updateStore("shippingCost", v)}
                />

                <Field
                  label={`Free shipping threshold (${data.store.currency})`}
                  type="number"
                  value={data.store.freeShippingThreshold}
                  onChange={(v) => updateStore("freeShippingThreshold", v)}
                  hint="Set to 0 to disable free shipping."
                />
              </div>

              <div className="adm-section-intro" style={{ marginTop: 30 }}>
                <h3>Shipping policy</h3>
                <p>
                  This information appears inside the Shipping section on
                  product detail pages.
                </p>
              </div>

              <div className="adm-form-stack">
                <Field
                  label="Shipping policy content"
                  value={data.store.shippingPolicy || ""}
                  onChange={(v) => updateStore("shippingPolicy", v)}
                  multiline
                  placeholder="Write your shipping policy here..."
                />

                <Field
                  label="Return & exchange policy"
                  value={data.store.returnPolicy || ""}
                  onChange={(v) => updateStore("returnPolicy", v)}
                  multiline
                  placeholder="Write your return and exchange policy here..."
                />
              </div>

              <div className="adm-note">
                These policies will be displayed on all product detail pages.
              </div>
            </section>
          )}

          {section === "pages" && (
            <section className="adm-panel">
              <div className="adm-section-intro">
                <h3>Pages & content</h3>
                <p>Edit basic informational page content for your store.</p>
              </div>

              <div className="adm-form-stack">
                <Field
                  label="About us page"
                  value={data.pages.about}
                  onChange={(v) =>
                    setData((d) => ({
                      ...d,
                      pages: { ...d.pages, about: v },
                    }))
                  }
                  multiline
                  placeholder="Tell customers about your business..."
                />

                <Field
                  label="Contact page introduction"
                  value={data.pages.contact}
                  onChange={(v) =>
                    setData((d) => ({
                      ...d,
                      pages: { ...d.pages, contact: v },
                    }))
                  }
                  multiline
                  placeholder="Write a short contact introduction..."
                />
              </div>
            </section>
          )}

          {section === "seo" && (
            <section className="adm-panel">
              <div className="adm-section-intro">
                <h3>Search engine optimization</h3>
                <p>
                  Set how your store appears in search results and link
                  previews.
                </p>
              </div>

              <div className="adm-form-stack">
                <Field
                  label="SEO page title"
                  value={data.store.seoTitle}
                  onChange={(v) => updateStore("seoTitle", v)}
                  placeholder="SHEIN | Fashion & Lifestyle Store"
                />

                <Field
                  label="Meta description"
                  value={data.store.seoDescription}
                  onChange={(v) => updateStore("seoDescription", v)}
                  multiline
                  placeholder="Describe your store in 150–160 characters."
                />

                <Field
                  label="Store URL"
                  value={data.store.storeUrl || ""}
                  onChange={(v) => updateStore("storeUrl", v)}
                  placeholder="https://yourstore.com"
                />
              </div>
            </section>
          )}

          <div className="adm-bottom-actions">
            <span>
              {saved
                ? "✓ Changes saved in this browser"
                : "Changes are saved locally in this browser."}
            </span>

            <div>
              <button className="adm-text-btn" onClick={resetDemo}>
                Reset local data
              </button>

              <button className="adm-primary" onClick={saveAll}>
                Save changes
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="adm-order-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedOrderId(null);
            }
          }}
        >
          <div
            className="adm-order-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="adm-order-modal-title"
          >
            <div className="adm-modal-head">
              <div>
                <p>ORDER MANAGEMENT</p>
                <h2 id="adm-order-modal-title">Order details</h2>
                <small>{selectedOrder.id}</small>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close order details"
              >
                ×
              </button>
            </div>

            <div className="adm-order-details-content">
              {/* ORDERED PRODUCTS */}
              <section className="adm-order-detail-section">
                <h3>Ordered products ({selectedOrder.items?.length || 0})</h3>

                <div className="adm-order-items">
                  {(selectedOrder.items || []).map((item, index) => (
                    <div
                      className="adm-order-item"
                      key={`${selectedOrder.id}-${item.id || index}`}
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.name || ""} />
                      ) : (
                        <span className="adm-order-item-placeholder">▧</span>
                      )}

                      <span>
                        <b>{item.name || "Product"}</b>

                        <small>
                          {[item.selectedColor, item.selectedSize]
                            .filter(Boolean)
                            .join(" · ")}
                          {(item.selectedColor || item.selectedSize) && " · "}
                          Qty: {item.quantity || 1}
                        </small>
                      </span>

                      <strong>
                        {formatPrice(
                          (Number(item.price) || 0) *
                            (Number(item.quantity) || 1),
                          selectedOrder.currency,
                        )}
                      </strong>
                    </div>
                  ))}

                  {!selectedOrder.items?.length && (
                    <p className="adm-note">
                      No product details were saved with this order.
                    </p>
                  )}
                </div>
              </section>
              {/* ORDER INFORMATION */}
              <section className="adm-order-detail-section">
                <div className="adm-order-detail-heading">
                  <h3>Order information</h3>

                  <span
                    className={`adm-status ${
                      selectedOrder.status === "delivered"
                        ? "on"
                        : selectedOrder.status === "cancelled"
                          ? "off"
                          : "pending"
                    }`}
                  >
                    {selectedOrder.status || "pending"}
                  </span>
                </div>

                <div className="adm-order-detail-grid">
                  <div>
                    <small>Order ID</small>
                    <b>{selectedOrder.id || "—"}</b>
                  </div>

                  <div>
                    <small>Order date</small>
                    <b>{formatDate(selectedOrder.createdAt)}</b>
                  </div>

                  <div>
                    <small>Subtotal</small>
                    <b>
                      {formatPrice(
                        selectedOrder.subtotal,
                        selectedOrder.currency,
                      )}
                    </b>
                  </div>

                  <div>
                    <small>Shipping</small>
                    <b>
                      {formatPrice(
                        selectedOrder.shippingCost,
                        selectedOrder.currency,
                      )}
                    </b>
                  </div>

                  <div>
                    <small>Total amount</small>
                    <b className="adm-order-total">
                      {formatPrice(selectedOrder.total, selectedOrder.currency)}
                    </b>
                  </div>
                </div>

                <label className="adm-order-status-control">
                  <span>Update order status</span>

                  <select
                    value={selectedOrder.status || "pending"}
                    onChange={(e) =>
                      updateOrderStatus(selectedOrder.id, e.target.value)
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </label>
              </section>

              {/* CUSTOMER INFORMATION */}
              <section className="adm-order-detail-section">
                <h3>Customer information</h3>

                <div className="adm-order-detail-grid">
                  <div>
                    <small>Customer name</small>
                    <b>
                      {getCustomerValue(
                        selectedOrder.customer,
                        "name",
                        "full_name",
                        "fullName",
                      ) || "—"}
                    </b>
                  </div>

                  <div>
                    <small>Phone number</small>
                    <b>
                      {getCustomerValue(selectedOrder.customer, "phone") || "—"}
                    </b>
                  </div>

                  <div>
                    <small>WhatsApp</small>
                    <b>
                      {getCustomerValue(selectedOrder.customer, "whatsapp") ||
                        "—"}
                    </b>
                  </div>

                  <div>
                    <small>Email</small>
                    <b>
                      {getCustomerValue(selectedOrder.customer, "email") || "—"}
                    </b>
                  </div>

                  <div>
                    <small>Governorate</small>
                    <b>
                      {getCustomerValue(
                        selectedOrder.customer,
                        "governorate",
                      ) || "—"}
                    </b>
                  </div>

                  <div>
                    <small>City</small>
                    <b>
                      {getCustomerValue(selectedOrder.customer, "city") || "—"}
                    </b>
                  </div>

                  <div className="adm-order-full-width">
                    <small>Full address</small>
                    <b>
                      {getCustomerValue(
                        selectedOrder.customer,
                        "address",
                        "fullAddress",
                        "full_address",
                      ) || "—"}
                    </b>
                  </div>

                  {getCustomerValue(
                    selectedOrder.customer,
                    "notes",
                    "orderNotes",
                  ) && (
                    <div className="adm-order-full-width">
                      <small>Customer notes</small>
                      <b>
                        {getCustomerValue(
                          selectedOrder.customer,
                          "notes",
                          "orderNotes",
                        )}
                      </b>
                    </div>
                  )}
                </div>
              </section>

              {/* PAYMENT INFORMATION */}
              <section className="adm-order-detail-section">
                <h3>Payment information</h3>

                <div className="adm-order-detail-grid">
                  <div>
                    <small>Payment method</small>
                    <b>{getPaymentMethod(selectedOrder)}</b>
                  </div>

                  <div>
                    <small>Payment status</small>
                    <b>{getPaymentStatus(selectedOrder)}</b>
                  </div>

                  <div>
                    <small>Proof submission method</small>
                    <b>
                      {getProofMethod(selectedOrder) === "upload"
                        ? "Upload via form"
                        : getProofMethod(selectedOrder) === "whatsapp"
                          ? "Send via WhatsApp"
                          : "Not specified"}
                    </b>
                  </div>

                  <div>
                    <small>Proof status</small>
                    <b>
                      {selectedOrder.paymentProofStatus ||
                        selectedOrder.payment_proof_status ||
                        (selectedOrder.paymentProof
                          ? "Uploaded"
                          : "Not available")}
                    </b>
                  </div>
                </div>

                {selectedOrder.paymentProof ? (
                  <div className="adm-payment-proof">
                    <div>
                      <b>Payment proof image</b>

                      {selectedOrder.paymentProofName && (
                        <small>{selectedOrder.paymentProofName}</small>
                      )}
                    </div>

                    <a
                      href={selectedOrder.paymentProof}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img
                        src={selectedOrder.paymentProof}
                        alt="Payment proof"
                      />
                    </a>
                  </div>
                ) : getProofMethod(selectedOrder) === "whatsapp" ? (
                  <div className="adm-payment-proof-note">
                    <b>Customer selected WhatsApp</b>
                    <p>
                      The customer chose to send the payment screenshot through
                      WhatsApp. The image is not stored in the dashboard.
                    </p>
                  </div>
                ) : (
                  <div className="adm-payment-proof-note">
                    <b>No payment proof uploaded</b>
                    <p>There is no payment screenshot saved with this order.</p>
                  </div>
                )}
              </section>
            </div>

            <div className="adm-order-modal-actions">
              <button
                type="button"
                className="adm-secondary"
                onClick={() => setSelectedOrderId(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="adm-order-delete"
                onClick={() => deleteOrder(selectedOrder.id)}
              >
                Delete order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT AND CATEGORY MODALS */}
      {(productModal || categoryModal) && (
        <div
          className="adm-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setProductModal(false);
              setCategoryModal(false);
            }
          }}
        >
          <div className="adm-modal">
            <div className="adm-modal-head">
              <div>
                <p>STORE CATALOG</p>

                <h2>
                  {productModal
                    ? editingProduct
                      ? "Edit product"
                      : "Add product"
                    : editingCategory
                      ? "Edit category"
                      : "Add category"}
                </h2>
              </div>

              <button
                onClick={() => {
                  setProductModal(false);
                  setCategoryModal(false);
                }}
              >
                ×
              </button>
            </div>

            {productModal ? (
              <form onSubmit={saveProduct}>
                <div className="adm-form-stack">
                  <Field
                    label="Product name *"
                    value={productForm.name}
                    onChange={(v) => setProductForm((f) => ({ ...f, name: v }))}
                    placeholder="Enter product name"
                  />

                  <div className="adm-form-grid">
                    <Field
                      label="SKU"
                      value={productForm.sku}
                      onChange={(v) =>
                        setProductForm((f) => ({ ...f, sku: v }))
                      }
                    />

                    <label className="adm-field">
                      <span>Category</span>

                      <select
                        value={productForm.category}
                        onChange={(e) =>
                          setProductForm((f) => ({
                            ...f,
                            category: e.target.value,
                            ...(getCategoryType(e.target.value) === "bags"
                              ? { sizes: [] }
                              : {}),
                          }))
                        }
                      >
                        <option value="">Choose category</option>

                        {data.categories.map((c) => (
                          <option key={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </label>

                    <div className="adm-field adm-category-behavior">
                      <span>Product options</span>

                      <small>
                        Available options are determined by the selected
                        category:{" "}
                        {getCategoryType(productForm.category) === "clothing"
                          ? "clothing sizes and colors"
                          : getCategoryType(productForm.category) === "shoes"
                            ? "shoe sizes and colors"
                            : getCategoryType(productForm.category) === "bags"
                              ? "colors only"
                              : getCategoryType(productForm.category) ===
                                  "accessories"
                                ? "optional sizes and colors"
                                : "colors, with optional sizes"}
                        .
                      </small>
                    </div>

                    <Field
                      label={`Price (${data.store.currency})`}
                      type="number"
                      value={productForm.price}
                      onChange={(v) =>
                        setProductForm((f) => ({ ...f, price: v }))
                      }
                    />

                    <Field
                      label="Original Price (for Sale)"
                      type="number"
                      value={productForm.comparePrice}
                      onChange={(v) =>
                        setProductForm((f) => ({
                          ...f,
                          comparePrice: v,
                        }))
                      }
                    />

                    <Field
                      label="Stock quantity (for products without variants)"
                      type="number"
                      value={productForm.stock}
                      hint="When you set stock per color/size below, leave this field blank. Variant stock will be used instead."
                      onChange={(v) =>
                        setProductForm((f) => ({ ...f, stock: v }))
                      }
                    />

                    <label className="adm-field">
                      <span>Product Badge</span>

                      <select
                        value={productForm.badge || ""}
                        onChange={(e) =>
                          setProductForm((f) => ({
                            ...f,
                            badge: e.target.value,
                          }))
                        }
                      >
                        <option value="">No Badge</option>
                        <option value="new">New</option>
                        <option value="bestSeller">Best Seller</option>
                        <option value="sale">Sale</option>
                        <option value="outOfStock">Out of Stock</option>
                      </select>

                      <small>
                        Choose the label displayed on this product card.
                      </small>
                    </label>
                  </div>

                  <Field
                    label="Description / Product details"
                    value={productForm.description}
                    onChange={(v) =>
                      setProductForm((f) => ({
                        ...f,
                        description: v,
                      }))
                    }
                    multiline
                  />

                  {(["clothing", "shoes", "accessories"].includes(
                    getCategoryType(productForm.category),
                  ) ||
                    (getCategoryType(productForm.category) === "other" &&
                      (productForm.sizes || []).length > 0)) && (
                    <div className="adm-variant-section">
                      <div className="adm-variant-heading">
                        <b>Available sizes</b>

                        <small>
                          {getCategoryType(productForm.category) === "shoes"
                            ? "Add shoe sizes, e.g. 36, 37, 38, 39."
                            : "Add sizes available for this product, e.g. S, M, L, XL, 2XL."}
                        </small>
                      </div>

                      <div className="adm-size-entry">
                        <input
                          id="product-size-entry"
                          placeholder={
                            getCategoryType(productForm.category) === "shoes"
                              ? "Enter a size (e.g. 38)"
                              : "Enter a size (e.g. M)"
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addProductSize(e.currentTarget.value);
                              e.currentTarget.value = "";
                            }
                          }}
                        />

                        <button
                          type="button"
                          className="adm-secondary"
                          onClick={() => {
                            const input =
                              document.getElementById("product-size-entry");

                            addProductSize(input?.value || "");

                            if (input) input.value = "";
                          }}
                        >
                          Add size
                        </button>
                      </div>

                      <div className="adm-option-chips">
                        {(productForm.sizes || []).map((size) => (
                          <span className="adm-option-chip" key={size}>
                            {size}

                            <button
                              type="button"
                              aria-label={`Remove ${size}`}
                              onClick={() =>
                                setProductForm((f) => ({
                                  ...f,
                                  sizes: f.sizes.filter((x) => x !== size),
                                }))
                              }
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="adm-variant-section">
                    <div className="adm-variant-heading">
                      <b>Product colors & images</b>

                      <small>
                        Add each available color and upload its own photos. The
                        selected color image will appear in the storefront.
                      </small>
                    </div>

                    {(productForm.colors || []).map((color, index) => (
                      <div className="adm-color-editor" key={color.id}>
                        <div className="adm-color-editor-top">
                          <b>Color {index + 1}</b>

                          <button
                            type="button"
                            className="adm-remove-option"
                            onClick={() => removeProductColor(color.id)}
                          >
                            Remove
                          </button>
                        </div>

                        <div className="adm-form-grid">
                          <Field
                            label="Color name"
                            value={color.name}
                            onChange={(v) =>
                              updateProductColor(color.id, {
                                name: v,
                              })
                            }
                            placeholder="e.g. Black"
                          />

                          <label className="adm-field">
                            <span>Color swatch</span>

                            <input
                              type="color"
                              value={color.hex || "#222222"}
                              onChange={(e) =>
                                updateProductColor(color.id, {
                                  hex: e.target.value,
                                })
                              }
                            />
                          </label>
                        </div>

                        <label className="adm-field">
                          <span>Main image for this color</span>

                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              fileToData(e.target.files?.[0], (image) =>
                                updateProductColor(color.id, {
                                  image,
                                  images: [
                                    image,
                                    ...(color.images || []).filter(
                                      (x) => x !== image,
                                    ),
                                  ],
                                }),
                              )
                            }
                          />
                        </label>

                        {color.image && (
                          <img
                            className="adm-color-preview"
                            src={color.image}
                            alt={`${color.name || "Color"} preview`}
                          />
                        )}

                        <label className="adm-field">
                          <span>Additional images (optional)</span>

                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => {
                              const files = Array.from(e.target.files || []);

                              Promise.all(
                                files.map(
                                  (file) =>
                                    new Promise((resolve) =>
                                      fileToData(file, resolve),
                                    ),
                                ),
                              ).then((images) =>
                                updateProductColor(color.id, {
                                  images: [
                                    ...(color.images || []),
                                    ...images.filter(Boolean),
                                  ],
                                }),
                              );
                            }}
                          />
                        </label>

                        {(color.images || []).length > 1 && (
                          <small>
                            {color.images.length - 1} additional image(s) saved
                            for this color.
                          </small>
                        )}
                      </div>
                    ))}

                    <button
                      type="button"
                      className="adm-secondary"
                      onClick={addProductColor}
                    >
                      ＋ Add color
                    </button>
                  </div>

                  {((productForm.colors || []).length > 0 ||
                    (productForm.sizes || []).length > 0) && (
                    <div className="adm-variant-section">
                      <div className="adm-variant-heading">
                        <b>Stock per color and size</b>

                        <small>
                          Set the available quantity for each combination. Leave
                          blank if you do not want to track it yet.
                        </small>
                      </div>

                      <div className="adm-stock-matrix">
                        {((productForm.colors || []).length
                          ? productForm.colors
                          : [{ id: "default", name: "Default" }]
                        ).flatMap((color) =>
                          ((productForm.sizes || []).length
                            ? productForm.sizes
                            : [""]
                          ).map((size) => {
                            const key = `${color.id}::${size || "default"}`;

                            return (
                              <label className="adm-field" key={key}>
                                <span>
                                  {color.name || "Unnamed color"}
                                  {size ? ` / ${size}` : ""}
                                </span>

                                <input
                                  type="number"
                                  min="0"
                                  value={productForm.variantStock?.[key] ?? ""}
                                  onChange={(e) =>
                                    setProductForm((f) => ({
                                      ...f,
                                      variantStock: {
                                        ...(f.variantStock || {}),
                                        [key]: e.target.value,
                                      },
                                    }))
                                  }
                                  placeholder="Quantity"
                                />
                              </label>
                            );
                          }),
                        )}
                      </div>
                    </div>
                  )}

                  <label className="adm-field">
                    <span>Product image</span>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        fileToData(e.target.files?.[0], (v) =>
                          setProductForm((f) => ({
                            ...f,
                            image: v,
                          })),
                        )
                      }
                    />

                    {productForm.image && (
                      <img
                        className="adm-upload-preview"
                        src={productForm.image}
                        alt="Product preview"
                      />
                    )}
                  </label>

                  <label className="adm-field">
                    <span>Additional product images (optional)</span>

                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);

                        Promise.all(
                          files.map(
                            (file) =>
                              new Promise((resolve) =>
                                fileToData(file, resolve),
                              ),
                          ),
                        ).then((images) =>
                          setProductForm((f) => ({
                            ...f,
                            images: [
                              ...(f.images || []),
                              ...images.filter(Boolean),
                            ],
                          })),
                        );

                        e.target.value = "";
                      }}
                    />

                    {(productForm.images || []).length > 0 && (
                      <div className="adm-gallery-previews">
                        {(productForm.images || []).map((image, index) => (
                          <div
                            className="adm-gallery-preview"
                            key={`${index}-${image.slice(0, 24)}`}
                          >
                            <img
                              src={image}
                              alt={`Additional product view ${index + 1}`}
                            />

                            <button
                              type="button"
                              className="adm-remove-option"
                              onClick={() =>
                                setProductForm((f) => ({
                                  ...f,
                                  images: (f.images || []).filter(
                                    (_, i) => i !== index,
                                  ),
                                }))
                              }
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </label>

                  <label className="adm-switch">
                    <input
                      type="checkbox"
                      checked={!!productForm.active}
                      onChange={(e) =>
                        setProductForm((f) => ({
                          ...f,
                          active: e.target.checked,
                        }))
                      }
                    />

                    <span>Product is active</span>
                  </label>

                  <label className="adm-switch">
                    <input
                      type="checkbox"
                      checked={!!productForm.featured}
                      onChange={(e) =>
                        setProductForm((f) => ({
                          ...f,
                          featured: e.target.checked,
                        }))
                      }
                    />

                    <span>Show in Featured Products</span>
                  </label>

                  <label className="adm-switch">
                    <input
                      type="checkbox"
                      checked={!!productForm.newArrival}
                      onChange={(e) =>
                        setProductForm((f) => ({
                          ...f,
                          newArrival: e.target.checked,
                        }))
                      }
                    />

                    <span>Show in New Arrivals</span>
                  </label>
                </div>

                <div className="adm-modal-actions">
                  <button
                    type="button"
                    className="adm-secondary"
                    onClick={() => setProductModal(false)}
                  >
                    Cancel
                  </button>

                  <button className="adm-primary" type="submit">
                    Save product
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={saveCategory}>
                <div className="adm-form-stack">
                  <Field
                    label="Category name *"
                    value={categoryForm.name}
                    onChange={(v) =>
                      setCategoryForm((f) => ({
                        ...f,
                        name: v,
                      }))
                    }
                    placeholder="Enter category name"
                  />

                  <Field
                    label="Description"
                    value={categoryForm.description}
                    onChange={(v) =>
                      setCategoryForm((f) => ({
                        ...f,
                        description: v,
                      }))
                    }
                    multiline
                  />

                  <label className="adm-field">
                    <span>Category image</span>
                    <small>
                      Used for category cards and as a fallback if no banner is
                      uploaded.
                    </small>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        fileToData(e.target.files?.[0], (v) =>
                          setCategoryForm((f) => ({
                            ...f,
                            image: v,
                          })),
                        )
                      }
                    />

                    {categoryForm.image && (
                      <img
                        className="adm-upload-preview"
                        src={categoryForm.image}
                        alt="Category preview"
                      />
                    )}
                  </label>

                  <div className="adm-section-intro" style={{ marginTop: 12 }}>
                    <h3>Category page banners</h3>
                    <p>
                      These images appear automatically when a customer opens
                      this category. Upload separate images to control the
                      desktop and mobile layouts.
                    </p>
                  </div>

                  <label className="adm-field">
                    <span>Desktop category banner</span>
                    <small>
                      Recommended size: 1920 × 650 px. Shown on desktop and
                      larger screens.
                    </small>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        fileToData(e.target.files?.[0], (v) =>
                          setCategoryForm((f) => ({
                            ...f,
                            desktopBanner: v,
                          })),
                        )
                      }
                    />

                    {categoryForm.desktopBanner && (
                      <img
                        className="adm-upload-preview"
                        src={categoryForm.desktopBanner}
                        alt="Desktop category banner preview"
                      />
                    )}
                  </label>

                  <label className="adm-field">
                    <span>Mobile category banner</span>
                    <small>
                      Recommended size: 750 × 1000 px. Shown on mobile screens.
                      If left empty, the desktop banner will be used.
                    </small>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        fileToData(e.target.files?.[0], (v) =>
                          setCategoryForm((f) => ({
                            ...f,
                            mobileBanner: v,
                          })),
                        )
                      }
                    />

                    {categoryForm.mobileBanner && (
                      <img
                        className="adm-upload-preview"
                        src={categoryForm.mobileBanner}
                        alt="Mobile category banner preview"
                      />
                    )}
                  </label>
                </div>

                <div className="adm-modal-actions">
                  <button
                    type="button"
                    className="adm-secondary"
                    onClick={() => setCategoryModal(false)}
                  >
                    Cancel
                  </button>

                  <button className="adm-primary" type="submit">
                    Save category
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
