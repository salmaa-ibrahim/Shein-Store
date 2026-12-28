import React from "react";
import "./StoreBanner.css";

export default function StoreBanner({
  desktopImage = "",
  mobileImage = "",
  eyebrow = "",
  title = "",
  description = "",
  buttonText = "",
  buttonHref = "",
  alt = "",
  note = "",
  className = "",
}) {
  const hasImage = Boolean(desktopImage || mobileImage);

  return (
    <section className={`store-banner ${className}`.trim()} aria-label={title || alt || "Collection banner"}>
      {hasImage ? (
        <picture className="store-banner__picture">
          {mobileImage && (
            <source media="(max-width: 767px)" srcSet={mobileImage} />
          )}
          <img
            className="store-banner__image"
            src={desktopImage || mobileImage}
            alt={alt || title || "Collection"}
          />
        </picture>
      ) : (
        <div className="store-banner__fallback" />
      )}

      <div className="store-banner__overlay" />

      <div className="store-banner__content">
        {eyebrow && <span className="store-banner__eyebrow">{eyebrow}</span>}
        {title && <h1 className="store-banner__title">{title}</h1>}
        {description && <p className="store-banner__description">{description}</p>}
        {buttonText && buttonHref && (
          <a className="store-banner__button" href={buttonHref}>
            {buttonText} <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>

      {note && <div className="store-banner__note">{note} <span aria-hidden="true">✳</span></div>}
    </section>
  );
}
