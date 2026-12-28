# Admin Dashboard - Phase 1

Open the dashboard at `/admin` while running the Vite app.

This phase builds the dashboard interface and browser-local prototype behavior before a database is created.

## Available now
- Overview and setup checklist
- Product create, edit, delete, search, status, and image preview
- Category create, edit, delete, and image preview
- Store name, tagline, description, currency, logo, and brand color
- Homepage banner editing and image selection
- Contact details and social links
- Basic shipping settings
- About/contact page text
- SEO title, description, and store URL
- Local browser persistence using localStorage

## Important limitations in this phase
- This is a front-end prototype, not a secure production admin panel.
- Data is saved only in the current browser using localStorage. It is not shared across devices and is not connected to the storefront data layer yet.
- Orders and customers require the future backend/database integration.
- Image uploads are stored as browser data URLs for prototype use. A real image storage service will be connected later.
- Do not deploy this as a production admin panel until authentication, server-side authorization, database APIs, validation, and secure image storage are implemented.

## Next phase
Create the Neon PostgreSQL schema and secure server API, then connect the dashboard and storefront to the same data source.
