# Product options (frontend phase)

This version adds product options to the existing admin dashboard and storefront. It does not create or connect any Neon tables.

## Add or edit a product

1. Open **Admin Dashboard → Products** and add/edit a product.
2. Choose a **Product type**:
   - Clothing: add apparel sizes such as S, M, L, XL, 2XL.
   - Shoes: add numeric sizes such as 36, 37, 38, 39.
   - Bags: color options are available; size options are hidden.
   - Accessories: sizes are optional, and colors are available.
   - Other: use colors when needed; no size selector is shown by default.
3. Under **Product colors & images**, add each color, set its display name and swatch color, then upload a main image and optional additional images for that color.
4. Add sizes where needed. Remove any size/color option that does not apply to the product.
5. Under **Stock per color and size**, optionally enter quantities for each combination. If variant quantities are being used, leave the general **Stock quantity** field blank. For a product without variants, use the general stock field instead.
6. Save the product.

## Storefront behavior

- Product cards show color swatches when a product has more than one color.
- Selecting a swatch changes the card image. Opening the product carries the selected color into the product page.
- The product page shows color and size selectors. Selecting a color switches the main image and thumbnails to that color's images.
- Size selection is required before adding products that have sizes to the cart.
- Cart lines distinguish the same product when the customer chooses different colors or sizes. The chosen color/size is shown in the cart and included in the WhatsApp checkout message.
- Variant quantities are checked when the customer selects a combination and again at checkout.

## Current storage limitation

Product settings and uploaded images are still saved in browser `localStorage` for this frontend-only phase. Large image uploads can reach browser storage limits. The later Neon/database phase should use a separate image storage service and persist product/color/size/variant records in the database.
