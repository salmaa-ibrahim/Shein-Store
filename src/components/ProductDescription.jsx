import React, { useEffect, useRef, useState } from "react";
import "./ProductDescription.css";

export default function ProductDescription({ description = "", className = "" }) {
  const [expanded, setExpanded] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const paragraphRef = useRef(null);
  const text = String(description || "").trim();

  useEffect(() => {
    const paragraph = paragraphRef.current;
    if (!paragraph) return undefined;
    const measure = () => setHasMore(paragraph.scrollHeight > paragraph.clientHeight + 1);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [text, expanded]);

  if (!text) return null;

  return (
    <div className={`product-card-description ${expanded ? "is-expanded" : ""} ${className}`.trim()}>
      <p ref={paragraphRef}>{text}</p>
      {(hasMore || expanded) && (
        <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
    </div>
  );
}
