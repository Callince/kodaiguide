# KodaiGuide — React frontend

The full KodaiGuide platform rebuilt as a React single-page app (Vite + React Router + react-leaflet).
The original static HTML site remains in the parent folder as reference.

## Run

```bash
cd kodaiguide-react
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/  (static, deploy anywhere)
npm run preview  # serve the production build
```

## Structure

```
src/
  main.jsx        Router — 12 routes, HashRouter (works from file:// and any static host)
  db.js           Data layer + CRUD (localStorage overrides). Single source of truth.
  TopBar.jsx      Shared header, logo (inline SVG), live weather hook, mobile layout
  styles.css      Whole design system (design tokens, all component classes)
  pages/
    Home         hero + kurinji petals, rotating 3D collage, lightbox gallery
    Places       full-screen map, photo pins, story drawer          (react-leaflet)
    Stay         price pins, booking box with live night math        (react-leaflet)
    Food         open-now pins, veg filter, menu drawer               (react-leaflet)
    Services     live OpenStreetMap facilities + baked fallback       (react-leaflet)
    Drivers      profile card grid + booking drawer (no map)
    Planner      4-question wizard → geo-clustered itinerary
    Profile      editable details, rewards, bookings, settings (localStorage)
    Login        sign in / create account
    PartnerStay  property owner onboarding form
    PartnerDriver driver onboarding form
    Admin        verification queue + Data manager (CRUD over db.js)
```

## Data & CRUD

All content (places, stays, drivers, food, services) lives in `src/db.js`.
`DB.list / add / update / remove / reset` read+write localStorage overrides on top
of the defaults, so edits in **Admin → Data manager** flow to every page instantly.
Swap those four functions for real API calls to go live — no page changes needed.

Auth/session/bookings are localStorage stand-ins (prototype). No real payments.
