
import { useEffect, useState } from "react";
import "./FloatingWhatsApp.css";

const STORAGE_KEY = "ecommerce-template-admin-v1";

export default function FloatingWhatsApp() {
  const [whatsapp, setWhatsapp] = useState("");

  useEffect(() => {
    const readWhatsApp = () => {
      try {
        const savedData = JSON.parse(
          localStorage.getItem(STORAGE_KEY) || "{}"
        );

        setWhatsapp(savedData.store?.whatsapp || "");
      } catch {
        setWhatsapp("");
      }
    };

    readWhatsApp();

    window.addEventListener("storage", readWhatsApp);
    window.addEventListener("store-template-updated", readWhatsApp);

    return () => {
      window.removeEventListener("storage", readWhatsApp);
      window.removeEventListener("store-template-updated", readWhatsApp);
    };
  }, []);

  const handleWhatsAppClick = () => {
    const phone = whatsapp.replace(/\D/g, "");

    if (!phone) {
      alert("Please add your WhatsApp number from the Admin Dashboard.");
      return;
    }

    const message = encodeURIComponent("Hello، أريد التواصل");

    window.open(
      `https://wa.me/${phone}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <button
      type="button"
      className="floating-whatsapp"
      onClick={handleWhatsAppClick}
      aria-label="Contact us on WhatsApp"
      title="Contact us on WhatsApp"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16.02 3C8.85 3 3.02 8.77 3.02 15.88c0 2.5.73 4.93 2.12 7L3 29l6.32-2.08a13.1 13.1 0 0 0 6.7 1.83h.01c7.16 0 12.99-5.77 12.99-12.88A12.84 12.84 0 0 0 16.02 3Zm0 23.56h-.01a10.9 10.9 0 0 1-5.56-1.52l-.4-.24-3.75 1.23 1.23-3.64-.26-.41a10.7 10.7 0 0 1-1.66-5.73c0-5.92 4.85-10.74 10.82-10.74 2.89 0 5.61 1.12 7.65 3.16a10.6 10.6 0 0 1 3.17 7.58c0 5.92-4.86 10.74-10.83 10.74Zm5.94-8.04c-.32-.16-1.9-.93-2.2-1.03-.3-.11-.51-.16-.72.16-.21.31-.83 1.03-1.02 1.24-.19.21-.38.23-.7.08-.32-.16-1.35-.5-2.58-1.59-.95-.84-1.59-1.88-1.78-2.19-.19-.31-.02-.48.14-.64.14-.14.32-.36.48-.54.16-.18.21-.31.32-.52.11-.21.05-.39-.03-.55-.08-.16-.72-1.72-.99-2.35-.26-.62-.52-.53-.72-.54h-.61c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.13 3.03 1.29 3.24c.16.21 2.22 3.37 5.38 4.73.75.32 1.34.51 1.8.65.76.24 1.45.21 2 .13.61-.09 1.9-.77 2.17-1.51.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z"
        />
      </svg>
    </button>
  );
}
