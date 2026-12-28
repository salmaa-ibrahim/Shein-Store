import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { readStoreData } from "../../utils/storeData";
import "./Footer.css";

export default function Footer() {
  const [data, setData] = useState(readStoreData);
  useEffect(() => {
    const refresh = () => setData(readStoreData());
    window.addEventListener("storage", refresh);
    window.addEventListener("store-template-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("store-template-updated", refresh);
    };
  }, []);

  const store = data.store || {};
  return (
    <footer className="store-footer" id="footer">
      <div className="store-footer-main">
        <div>
          <Link to="/" className="store-footer-brand">{store.name || "SHEIN"}</Link>
          <p>{store.tagline || "Everyday style, made yours."}</p>
        </div>
        <div>
          <b>Explore</b>
          <Link to="/products">Shop the collection</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/checkout">Shopping bag &amp; checkout</Link>
        </div>
        <div>
          <b>Get in touch</b>
          {store.email && <a href={`mailto:${store.email}`}>{store.email}</a>}
          {store.phone && <a href={`tel:${store.phone}`}>{store.phone}</a>}
          {store.whatsapp && <a href={`https://wa.me/${String(store.whatsapp).replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>}
          {store.address && <span>{store.address}</span>}
        </div>
        <div>
          <b>Follow along</b>
          {store.instagram && <a href={store.instagram} target="_blank" rel="noreferrer">Instagram ↗</a>}
          {store.facebook && <a href={store.facebook} target="_blank" rel="noreferrer">Facebook ↗</a>}
          {store.tiktok && <a href={store.tiktok} target="_blank" rel="noreferrer">TikTok ↗</a>}
          {store.youtube && <a href={store.youtube} target="_blank" rel="noreferrer">YouTube ↗</a>}
        </div>
      </div>
      <div className="store-footer-bottom">
        <span>© {new Date().getFullYear()} {store.name || "SHEIN"}. All rights reserved.</span>
        <span>SHEIN — style for every day.</span>
      </div>
    </footer>
  );
}
