# Stellar Science — Content Editing Guide

All website copy, headings, pricing, dates, photos, FAQs, and contact details live inside the **`content/`** folder as plain JSON files. You never need to edit React or TypeScript code to update text on the website.

## Quick Common Edits

### 1. Opening or Closing for Summer (1-line toggle)
Open **`content/site.json`** and find `"seasonalNotice"`:
- Set `"active": false` to hide the `CLOSED FOR SUMMER` banner across the entire site.
- Set `"active": true` and update `"message"` when closing for summer.

### 2. Updating Phone Number, Email, or Social Links
Open **`content/site.json`** and update `"contact"` or `"social"`. Changes apply automatically to the header, footer, booking forms, and contact page.

### 3. Updating Flinders Stargazing Dates, Packages, or Rezdy Booking Links
Open **`content/flinders.json`**:
- `"springSchedule"` — update the seasonal viewing dates and paragraphs.
- `"packages.rezdy"` — update your live Rezdy catalog iframe URLs (`Willow Springs`, `All Tours`, `Untamed Explorers`) so online bookings and per-telescope pricing stay synced directly with Rezdy.
- `"packages.items"` — update package descriptions, pricing summaries, durations, and start times.

### 4. Adding or Updating a Monthly Constellation PDF
1. Drop your PDF file into **`public/constellations/`** (for example `crux-may.pdf`).
2. Add or edit an entry in **`content/constellations.json`** pointing `"pdfHref"` to `"/constellations/crux-may.pdf"`.

### 5. Adding Photos to the Gallery or Untamed Escapes
1. Drop your image file into **`public/images/`**.
2. Add an entry in **`content/gallery.json`** under `"mainGallery.photos"` or `"untamedEscapes.sessions"`.

## All Content Files

| File | Controls |
| --- | --- |
| `content/site.json` | Global contact info, summer closure banner, navigation menu, footer |
| `content/home.json` | Homepage hero, Flinders highlight, services grid, testimonial, About Us |
| `content/flinders.json` | Flinders Stargazing page, Spring Schedule, Holiday packages & pricing |
| `content/astronomy.json` | School & camp Astronomy page |
| `content/camp-activities.json` | Year 5–10 Camp Activities & interactive program builder items |
| `content/junior-school.json` | Primary school Science Incursions |
| `content/hab.json` | High Altitude Ballooning (HAB) page & mission specs |
| `content/hospitality.json` | Star Gazing at Wineries & eyepiece photos |
| `content/services.json` | Services overview page (including Rocket Cars) |
| `content/constellations.json` | Monthly Constellation guides & interactive star charts |
| `content/gallery.json` | Main Photo Gallery & Untamed Escapes archives |
| `content/faqs.json` | Frequently Asked Questions |
| `content/contact.json` | Contact page copy and enquiry topics |
| `content/terms.json` | Terms & Conditions (Clauses 1–14) |

## Safe Editing Tips
- Keep double quotes (`"`) around text values. If you need a quote inside text, write `\"` or use curly quotes (`“` `”`).
- Keep commas between items in a list (`[ ... ]`), with no trailing comma after the last item.
- After editing, run `npm run build` (or push to your hosting provider) to verify there are no formatting errors.
