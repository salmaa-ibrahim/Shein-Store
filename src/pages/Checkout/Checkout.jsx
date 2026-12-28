
import React, { useMemo, useRef, useState } from "react";
import { useCart } from "../../contexts/CartContext";
import storeConfig from "../../config/store";
import { getUnavailableCartItems } from "../../utils/productAvailability";
import "./Checkout.css";

const STORAGE_KEY = "ecommerce-template-admin-v1";
const INSTAPAY_NUMBER = "01141341192";

const governorates = {
  Cairo: [
    "Nasr City", "New Cairo", "Heliopolis", "Maadi",
    "Mokattam", "Shorouk", "Badr", "Obour",
    "Ain Shams", "Other",
  ],
  Giza: [
    "Dokki", "Mohandessin", "Haram", "Faisal",
    "6th of October", "Sheikh Zayed", "Hadayek October",
    "Agouza", "Imbaba", "Other",
  ],
  Alexandria: [
    "Montaza", "Sidi Gaber", "Smouha", "Miami",
    "Agami", "Borg El Arab", "Amreya", "Other",
  ],
  Dakahlia: [
    "Mansoura", "Talkha", "Mit Ghamr", "Dekernes", "Aga", "Other",
  ],
  "Red Sea": [
    "Hurghada", "Safaga", "Marsa Alam", "Quseir",
    "Ras Ghareb", "Other",
  ],
  Beheira: [
    "Damanhour", "Kafr El Dawwar", "Rashid",
    "Edko", "Abu Hummus", "Other",
  ],
  Fayoum: ["Fayoum City", "Sinnuris", "Itsa", "Tamia", "Other"],
  Gharbia: [
    "Tanta", "Mahalla El Kubra", "Kafr El Zayat",
    "Zefta", "Samanoud", "Other",
  ],
  Ismailia: [
    "Ismailia City", "Fayed", "Qantara", "Abu Suweir", "Other",
  ],
  Menoufia: [
    "Shebin El Kom", "Menouf", "Ashmoun", "Tala", "Quesna", "Other",
  ],
  Minya: [
    "Minya City", "Mallawi", "Samalut",
    "Beni Mazar", "Maghagha", "Other",
  ],
  Qalyubia: [
    "Banha", "Shubra El Kheima", "Qalyub", "Obour", "Khanka", "Other",
  ],
  "New Valley": ["Kharga", "Dakhla", "Farafra", "Other"],
  Suez: ["Suez City", "Ain Sokhna", "Other"],
  Aswan: ["Aswan City", "Kom Ombo", "Edfu", "Daraw", "Other"],
  Assiut: ["Assiut City", "Manfalut", "Abnoub", "Dairut", "Other"],
  "Beni Suef": [
    "Beni Suef City", "Nasser", "Ehnasia", "Biba", "Other",
  ],
  "Port Said": ["Port Said City", "Port Fouad", "Other"],
  Damietta: [
    "Damietta City", "New Damietta", "Ras El Bar",
    "Faraskour", "Other",
  ],
  "South Sinai": [
    "Sharm El Sheikh", "Dahab", "Nuweiba",
    "Taba", "Saint Catherine", "Other",
  ],
  "Kafr El Sheikh": [
    "Kafr El Sheikh City", "Desouk", "Baltim", "Fuwa", "Other",
  ],
  Matrouh: [
    "Marsa Matrouh", "El Alamein",
    "Sidi Abdel Rahman", "Siwa", "Other",
  ],
  Luxor: ["Luxor City", "Esna", "Armant", "Other"],
  Qena: ["Qena City", "Nag Hammadi", "Qus", "Deshna", "Other"],
  "North Sinai": [
    "Arish", "Bir El Abd", "Sheikh Zuweid", "Rafah", "Other",
  ],
  Sohag: ["Sohag City", "Akhmim", "Girga", "Tahta", "Other"],
};

const compressImage = (file) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Please select a valid image."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const maxWidth = 1200;
        const scale = Math.min(1, maxWidth / image.width);

        const canvas = document.createElement("canvas");

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Could not process the image."));
          return;
        }

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };

      image.onerror = reject;
      image.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function Checkout() {
  const { items, getCartTotal, clearCart } = useCart();

  const [customer, setCustomer] = useState({
    fullName: "",
    phone: "",
    whatsapp: "",
    governorate: "",
    city: "",
    otherCity: "",
    address: "",
    notes: "",
    paymentMethod: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const [paymentProof, setPaymentProof] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [paymentProofMethod, setPaymentProofMethod] = useState("upload");

  const [createdOrder, setCreatedOrder] = useState(null);
  const [copied, setCopied] = useState(false);
  const [sharingProof, setSharingProof] = useState(false);

  const whatsappProofInputRef = useRef(null);

  const cities = useMemo(
    () => governorates[customer.governorate] || [],
    [customer.governorate]
  );

  const update = (event) => {
    const { name, value } = event.target;

    setCustomer((current) => ({
      ...current,
      [name]: value,
      ...(name === "governorate"
        ? { city: "", otherCity: "" }
        : {}),
    }));

    setError("");
  };

  const formatPrice = (price, currency = storeConfig.currency) =>
    `${currency} ${Number(price || 0).toLocaleString("en-EG")}`;

  const getItemImage = (item) =>
    item.selectedColor?.image ||
    item.selectedColor?.images?.[0] ||
    item.image ||
    item.img ||
    item.images?.[0] ||
    "/images/placeholder.png";

  const handleProofUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      event.target.value = "";
      return;
    }

    try {
      const compressedImage = await compressImage(file);

      setPaymentProof(compressedImage);
      setProofFileName(file.name);
      setError("");
    } catch (uploadError) {
      console.error("Could not process payment screenshot:", uploadError);
      setError("Could not process the payment screenshot.");
      event.target.value = "";
    }
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(INSTAPAY_NUMBER);

      setCopied(true);
      setError("");

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Could not copy the number. Please copy it manually.");
    }
  };

  const getWhatsAppLink = (order = null) => {
    const whatsappNumber = String(
      storeConfig.contact?.whatsapp || ""
    ).replace(/\D/g, "");

    if (!whatsappNumber) return null;

    const amount = order
      ? order.total
      : Number(getCartTotal()) || 0;

    const currency = order
      ? order.currency
      : storeConfig.currency;

    const customerName =
      order?.customer?.name ||
      customer.fullName.trim() ||
      "Customer";

    const message = [
      "Hello! I would like to send my InstaPay payment screenshot.",
      "",
      order ? `Order ID: ${order.id}` : "",
      `Name: ${customerName}`,
      `Amount: ${formatPrice(amount, currency)}`,
      "",
      "I will attach my payment screenshot here.",
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  // Open the screenshot picker only after the order is placed.
  const handleWhatsAppProofClick = () => {
    if (!createdOrder) return;

    whatsappProofInputRef.current?.click();
  };

  // Share the selected screenshot through the device share menu.
  // If file sharing is unavailable, open WhatsApp with a ready message.
  const handleWhatsAppProofSelection = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      return;
    }

    const whatsappLink = getWhatsAppLink(createdOrder);

    if (!whatsappLink) {
      setError("WhatsApp is not configured. Please contact the store.");
      return;
    }

    const message = [
      "Hello! I would like to send my InstaPay payment screenshot.",
      "",
      `Order ID: ${createdOrder.id}`,
      `Name: ${createdOrder.customer.name}`,
      `Amount: ${formatPrice(createdOrder.total, createdOrder.currency)}`,
      "",
      "Please verify my payment.",
    ].join("\n");

    setSharingProof(true);
    setError("");

    try {
      const shareData = {
        files: [file],
        title: `Payment screenshot - ${createdOrder.id}`,
        text: message,
      };

      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share(shareData);
      } else {
        window.open(whatsappLink, "_blank", "noopener,noreferrer");

        setError(
          "WhatsApp opened. Please attach the screenshot manually and send it."
        );
      }
    } catch (shareError) {
      if (shareError.name !== "AbortError") {
        console.error("Could not share payment screenshot:", shareError);

        window.open(whatsappLink, "_blank", "noopener,noreferrer");

        setError(
          "Please attach your screenshot manually in the WhatsApp chat."
        );
      }
    } finally {
      setSharingProof(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");

    if (saving) return;

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    const unavailableItems = getUnavailableCartItems(items);

    if (unavailableItems.length) {
      const names = unavailableItems
        .map((item) => item.name)
        .join(", ");

      setError(
        `These products are currently unavailable: ${names}. Please update your cart.`
      );
      return;
    }

    if (
      !customer.fullName.trim() ||
      !customer.phone.trim() ||
      !customer.whatsapp.trim() ||
      !customer.governorate ||
      !customer.city ||
      !customer.address.trim()
    ) {
      setError("Please complete all required delivery information.");
      return;
    }

    if (
      customer.city === "Other" &&
      !customer.otherCity.trim()
    ) {
      setError("Please enter your city.");
      return;
    }

    if (!customer.paymentMethod) {
      setError("Please select a payment method.");
      return;
    }

    const isInstaPay = customer.paymentMethod === "InstaPay";

    if (
      isInstaPay &&
      paymentProofMethod === "upload" &&
      !paymentProof
    ) {
      setError("Please upload your InstaPay payment screenshot.");
      return;
    }

    if (
      isInstaPay &&
      paymentProofMethod === "whatsapp" &&
      !getWhatsAppLink()
    ) {
      setError("WhatsApp is not configured. Please contact the store.");
      return;
    }

    const finalCity =
      customer.city === "Other"
        ? customer.otherCity.trim()
        : customer.city;

    setSaving(true);

    try {
      const savedData = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "{}"
      );

      const existingOrders = Array.isArray(savedData.orders)
        ? savedData.orders
        : [];

      const currency =
        savedData.store?.currency || storeConfig.currency;

      const orderId = `ORD-${Date.now()}`;

      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),

        status: "pending",

        paymentMethod: customer.paymentMethod,

        paymentStatus: isInstaPay
          ? "awaiting_verification"
          : "pending",

        paymentProofMethod: isInstaPay
          ? paymentProofMethod
          : null,

        paymentProofStatus: isInstaPay
          ? paymentProofMethod === "upload"
            ? "uploaded"
            : "awaiting_customer"
          : null,

        paymentProof:
          isInstaPay && paymentProofMethod === "upload"
            ? paymentProof
            : "",

        paymentProofName:
          isInstaPay && paymentProofMethod === "upload"
            ? proofFileName
            : "",

        customer: {
          name: customer.fullName.trim(),
          phone: customer.phone.trim(),
          whatsapp: customer.whatsapp.trim(),
          email: "",
          governorate: customer.governorate,
          city: finalCity,
          address: customer.address.trim(),
          notes: customer.notes.trim(),
        },

        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          image: getItemImage(item),
          price: Number(item.price) || 0,
          quantity: Number(item.quantity) || 1,
          selectedColor: item.selectedColor?.name || "",
          selectedSize: item.selectedSize || "",
        })),

        currency,
        total: Number(getCartTotal()) || 0,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...savedData,
          orders: [order, ...existingOrders],
        })
      );

      window.dispatchEvent(
        new Event("store-template-updated")
      );

      setCreatedOrder(order);
      setSuccess(true);
      clearCart();
    } catch (saveError) {
      console.error("Could not save order:", saveError);

      setError(
        "We couldn't save your order. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!items.length && !success) {
    return (
      <main className="checkout-page">
        <div className="checkout-empty">
          <div className="checkout-empty-icon">🛍️</div>

          <h2>Your cart is empty</h2>

          <p>
            Add some products to your cart before checking out.
          </p>

          <a href="/products" className="checkout-back-shop">
            Continue Shopping
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-header">
        <span className="checkout-eyebrow">
          COMPLETE YOUR PURCHASE
        </span>

        <h1>Checkout</h1>

        <p>
          You're just one step away from receiving your order.
        </p>
      </div>

      {success ? (
        <section
          className="checkout-card checkout-success"
          role="status"
        >
          <div className="checkout-empty-icon">✓</div>

          <h2>Order Placed Successfully!</h2>

          <p>
            Thank you for your order! Your order has been received
            successfully.
          </p>

          {createdOrder && (
            <>
              <p>
                <strong>Order ID:</strong> {createdOrder.id}
              </p>

              <p>
                <strong>Total:</strong>{" "}
                {formatPrice(createdOrder.total, createdOrder.currency)}
              </p>
            </>
          )}

          {createdOrder?.paymentMethod === "InstaPay" && (
            <div className="instapay-success-details">
              {createdOrder.paymentProofMethod === "upload" ? (
                <>
                  <h3>Payment Screenshot Received</h3>

                  <p>
                    Your order is successfully registered.
                    Our team will review your payment screenshot
                    and confirm your payment shortly.
                  </p>
                </>
              ) : (
                <>
                  <h3>Send Your Payment Screenshot</h3>

                  <p>
                    Your order is successfully registered.
                    Select the button below to choose your payment
                    screenshot and share it through WhatsApp.
                  </p>

                  <input
                    ref={whatsappProofInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleWhatsAppProofSelection}
                  />

                  <button
                    type="button"
                    className="checkout-whatsapp-proof"
                    onClick={handleWhatsAppProofClick}
                    disabled={sharingProof}
                  >
                    {sharingProof
                      ? "Preparing Screenshot..."
                      : "Upload Screenshot & Send via WhatsApp"}
                  </button>

                  <small>
                    After selecting the image, choose WhatsApp
                    from the share menu and send it. If the share
                    menu is not supported, attach the image manually
                    in the WhatsApp chat.
                  </small>
                </>
              )}

              <p className="instapay-review-note">
                Your payment will remain pending until our team
                verifies the transfer.
              </p>
            </div>
          )}

          {error && (
            <div
              className="checkout-message checkout-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <small>
            This is temporary demo mode. Orders are saved in this
            browser only.
          </small>

          <a href="/products" className="checkout-back-shop">
            Continue Shopping
          </a>
        </section>
      ) : (
        <form onSubmit={handleSubmit} className="checkout-form">

          {/* SECTION 01: ORDER SUMMARY */}

          <section className="checkout-card">
            <div className="checkout-section-heading">
              <span className="checkout-step">01</span>

              <div>
                <h2>Order Summary</h2>
                <p>Review your selected products.</p>
              </div>
            </div>

            <div className="checkout-products">
              {items.map((item) => (
                <div
                  className="checkout-product"
                  key={item.cartKey || item.id}
                >
                  <div className="checkout-product-image">
                    <img
                      src={getItemImage(item)}
                      alt={item.name}
                      onError={(event) => {
                        event.currentTarget.style.visibility = "hidden";
                      }}
                    />

                    <span className="checkout-product-quantity">
                      {item.quantity}
                    </span>
                  </div>

                  <div className="checkout-product-info">
                    <h3>{item.name}</h3>

                    {item.selectedColor?.name && (
                      <p>
                        Color: {item.selectedColor.name}
                      </p>
                    )}

                    {item.selectedSize && (
                      <p>Size: {item.selectedSize}</p>
                    )}

                    <span>{formatPrice(item.price)}</span>
                  </div>

                  <strong className="checkout-product-total">
                    {formatPrice(item.price * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-price-details">
              <div className="checkout-price-row">
                <span>Subtotal</span>
                <span>{formatPrice(getCartTotal())}</span>
              </div>

              <div className="checkout-price-row">
                <span>Shipping</span>
                <span>Confirmed with the store</span>
              </div>

              <div className="checkout-price-row checkout-grand-total">
                <strong>Total</strong>
                <strong>{formatPrice(getCartTotal())}</strong>
              </div>
            </div>

            <div className="checkout-delivery-note">
              <div className="checkout-delivery-icon">🚚</div>

              <div>
                <strong>Delivery in 2-3 business days</strong>

                <p>
                  Your order is expected to arrive within 2 to 3
                  business days.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 02: DELIVERY INFORMATION */}

          <section className="checkout-card">
            <div className="checkout-section-heading">
              <span className="checkout-step">02</span>

              <div>
                <h2>Delivery Information</h2>

                <p>
                  Please enter your contact and delivery details.
                </p>
              </div>
            </div>

            <div className="checkout-form-fields">
              <div className="checkout-field">
                <label>
                  Full Name <span>*</span>
                </label>

                <input
                  type="text"
                  name="fullName"
                  value={customer.fullName}
                  onChange={update}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="checkout-two-columns">
                <div className="checkout-field">
                  <label>
                    Phone Number <span>*</span>
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={customer.phone}
                    onChange={update}
                    placeholder="01XXXXXXXXX"
                    autoComplete="tel"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label>
                    WhatsApp Number <span>*</span>
                  </label>

                  <input
                    type="tel"
                    name="whatsapp"
                    value={customer.whatsapp}
                    onChange={update}
                    placeholder="01XXXXXXXXX"
                    required
                  />
                </div>
              </div>

              <div className="checkout-field">
                <label>
                  Governorate <span>*</span>
                </label>

                <select
                  name="governorate"
                  value={customer.governorate}
                  onChange={update}
                  required
                >
                  <option value="">
                    Select your governorate
                  </option>

                  {Object.keys(governorates).map((governorate) => (
                    <option key={governorate} value={governorate}>
                      {governorate}
                    </option>
                  ))}
                </select>
              </div>

              <div className="checkout-field">
                <label>
                  City / Area <span>*</span>
                </label>

                <select
                  name="city"
                  value={customer.city}
                  onChange={update}
                  disabled={!customer.governorate}
                  required
                >
                  <option value="">
                    {customer.governorate
                      ? "Select your city"
                      : "Select governorate first"}
                  </option>

                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {customer.city === "Other" && (
                <div className="checkout-field">
                  <label>
                    Enter Your City <span>*</span>
                  </label>

                  <input
                    type="text"
                    name="otherCity"
                    value={customer.otherCity}
                    onChange={update}
                    placeholder="Enter your city or area"
                    required
                  />
                </div>
              )}

              <div className="checkout-field">
                <label>
                  Detailed Address <span>*</span>
                </label>

                <textarea
                  name="address"
                  value={customer.address}
                  onChange={update}
                  placeholder="Building number, street, floor, apartment number and nearest landmark..."
                  rows={4}
                  required
                />
              </div>

              <div className="checkout-field">
                <label>
                  Additional Notes <small>(Optional)</small>
                </label>

                <textarea
                  name="notes"
                  value={customer.notes}
                  onChange={update}
                  placeholder="Any additional delivery instructions?"
                  rows={2}
                />
              </div>
            </div>
          </section>

          {/* SECTION 03: PAYMENT METHOD */}

          <section className="checkout-card">
            <div className="checkout-section-heading">
              <span className="checkout-step">03</span>

              <div>
                <h2>Payment Method</h2>

                <p>Select your preferred payment method.</p>
              </div>
            </div>

            <div className="payment-method-options">
              <label
                className={`payment-method-option ${
                  customer.paymentMethod === "Cash on Delivery"
                    ? "selected"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Cash on Delivery"
                  checked={
                    customer.paymentMethod === "Cash on Delivery"
                  }
                  onChange={update}
                  required
                />

                <div>
                  <strong>Cash on Delivery</strong>
                  <p>Pay when your order arrives.</p>
                </div>
              </label>

              <label
                className={`payment-method-option ${
                  customer.paymentMethod === "InstaPay"
                    ? "selected"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="InstaPay"
                  checked={
                    customer.paymentMethod === "InstaPay"
                  }
                  onChange={update}
                  required
                />

                <div>
                  <strong>InstaPay</strong>
                  <p>Pay using InstaPay.</p>
                </div>
              </label>
            </div>

            {customer.paymentMethod === "InstaPay" && (
              <div className="instapay-details">
                <div className="instapay-heading">
                  <h3>Pay with InstaPay</h3>

                  <p>
                    Transfer your order amount using the number below.
                  </p>
                </div>

                <div className="instapay-number">
                  <div>
                    <span>InstaPay Mobile Number</span>

                    <strong dir="ltr">
                      {INSTAPAY_NUMBER}
                    </strong>

                    <small className="instapay-account-name">
                      Account Name: Salma
                    </small>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyNumber}
                  >
                    {copied ? "✓ Copied" : "Copy Number"}
                  </button>
                </div>

                <p className="instapay-instruction">
                  After completing the transfer, choose how
                  you want to send your payment screenshot.
                </p>

                <div className="payment-proof-options">
                  <label
                    className={`payment-proof-option ${
                      paymentProofMethod === "upload" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentProofMethod"
                      value="upload"
                      checked={paymentProofMethod === "upload"}
                      onChange={() => {
                        setPaymentProofMethod("upload");
                        setError("");
                      }}
                    />

                    <div>
                      <strong>Upload via Form</strong>
                      <p>
                        Upload your payment screenshot directly here.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`payment-proof-option ${
                      paymentProofMethod === "whatsapp" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentProofMethod"
                      value="whatsapp"
                      checked={paymentProofMethod === "whatsapp"}
                      onChange={() => {
                        setPaymentProofMethod("whatsapp");
                        setError("");
                      }}
                    />

                    <div>
                      <strong>Send via WhatsApp</strong>
                      <p>
                        Send your payment screenshot directly
                        to our WhatsApp.
                      </p>
                    </div>
                  </label>
                </div>

                {paymentProofMethod === "upload" && (
                  <div className="checkout-field payment-proof-upload">
                    <label>
                      Upload Payment Screenshot <span>*</span>
                    </label>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofUpload}
                    />

                    {proofFileName && (
                      <p className="payment-proof-name">
                        ✓ {proofFileName}
                      </p>
                    )}

                    {paymentProof && (
                      <div className="payment-proof-preview">
                        <img
                          src={paymentProof}
                          alt="Payment screenshot preview"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            setPaymentProof("");
                            setProofFileName("");

                            const input = document.querySelector(
                              'input[type="file"][accept="image/*"]'
                            );

                            if (input) input.value = "";
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {paymentProofMethod === "whatsapp" && (
                  <div className="payment-proof-whatsapp">
                    <p>
                      Complete your order first. After the success
                      message appears, you can choose your screenshot
                      and share it through WhatsApp.
                    </p>
                  </div>
                )}

                <p className="instapay-warning">
                  Our team will review your payment and confirm it
                  after verifying the transfer. Sending a screenshot
                  does not automatically confirm the payment.
                </p>
              </div>
            )}

            {error && (
              <div
                className="checkout-message checkout-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <div className="checkout-submit-area">
              <button
                type="submit"
                className="checkout-submit"
                disabled={saving || !items.length}
              >
                {saving ? "Saving order..." : "Complete Order"}
              </button>

              <p className="checkout-secure-note">
                Your information will only be used to process your order.
              </p>
            </div>
          </section>
        </form>
      )}
    </main>
  );
}
