import React, { useEffect } from "react";
import storeConfig from "../config/store";
export default function SEO({ title, description, keywords = "SHEIN, women fashion, clothing, homewear, shoes, bags, accessories", url = "" }) {
  useEffect(() => {
    document.title = title || storeConfig.name;
    const setMeta = (name, content) => {
      let element = document.querySelector(`meta[name="${name}"]`);
      if (!element) { element = document.createElement("meta"); element.name = name; document.head.appendChild(element); }
      element.content = content;
    };
    setMeta("description", description || storeConfig.tagline);
    setMeta("keywords", keywords);
    setMeta("robots", "index, follow");
    if (url) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
      canonical.href = url;
    }
  }, [title, description, keywords, url]);
  return null;
}
