# Switchboard - React frontend

React 18 + Vite. Talks to the Spring Boot backend (MySQL <-> MongoDB production switching).

## Run
1. Start the backend first (http://localhost:8080).
2. In this folder:
   ```
   npm install
   npm run dev
   ```
3. Open http://localhost:5173

Backend address: `VITE_API_BASE` in `.env` (default http://localhost:8080). Restart `npm run dev` after changing it.
Production build: `npm run build` (output in `dist/`).

## Folder structure
```
switchboard-react/
  index.html
  vite.config.js
  .env / .env.example        backend address
  src/
    main.jsx                 entry point
    App.jsx                  picks the page from the URL hash
    api/client.js            every backend call (fetch wrapper + endpoints)
    context/AppContext.jsx   shared state: table definitions, status, switch history, toast, runSwitch()
    hooks/useHashRoute.js    tiny router for #/dashboard, #/order, #/switch, #/t/<table>
    utils/format.js          money, cell formatting, form -> JSON conversion
    components/              Layout (sidebar + top bar), DataTable, RecordDialog (add/edit form), Toast, Link
    pages/                   Dashboard, TablePage, PlaceOrder, SwitchLog
    styles/styles.css
```

Table pages and add/edit forms are generated from the backend's `GET /api/meta`, so a table added in the
backend appears here without frontend changes.

## Product pictures
When you add a product, the picture is searched automatically from the product name (and the selected brand)
using Wikipedia and Openverse, which need no API key. The browser needs internet access for this.
You can paste your own image link, or press "Find picture again". The link is saved in the product's `image_url`
and shown in the Products table and on the Place order page. Code: `src/api/productImage.js`, `src/components/ProductImage.jsx`.
