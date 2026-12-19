# Stellar Science — Content Editing Guide

Regularly updated items—photos, seasonal schedules, tour pricing, monthly constellation guides, FAQs, camp activity lists, and contact details—live inside the **`content/`** folder as plain JSON files so you can update or add to them without touching React or TypeScript code.

Static marketing copy, headings, navigation, and legal terms live directly in their page components under `app/` and `components/`.

## Quick Common Edits

### 1. Opening or Closing for Summer (1-line toggle)
Open **`content/site.json`** and find `"seasonalNotice"`:
- Set `"active": false` to hide the `CLOSED FOR SUMMER` banner across the entire site.
- Set `"active": true` and update `"message"` when closing for summer.

### 2. Updating Phone Number, Email, or Social Links
Open **`content/site.json`** and update `"contact"` or `"social"`. Changes apply automatically to the footer, booking links, camp builder, and contact page.

### 3. Adding or Updating Photos in the Gallery or Untamed Escapes
1. Drop your image file into **`public/images/`**.
2. Open **`content/gallery.json`**:
   - Add an entry to `"photos"` for the main Photo Gallery (set `"src"`, `"title"`, `"caption"`, and optional `"fit"`: `"bottom"`, `"center"`, or `"contain"`).
   - Add a photo or new date group to `"untamedSessions"` for the Untamed Escapes archive.

### 4. Updating Flinders Stargazing Dates, Packages, or Rezdy Booking Links
Open **`content/flinders.json`**:
- `"seasonalSchedule"` — update the seasonal viewing window label and dates note.
- `"rezdy"` — update live Rezdy catalog iframe URLs (`Willow Springs`, `All Tours`, `Untamed Explorers`).
- `"packages"` — update package pricing, durations, start times, inclusions, or descriptions.

### 5. Adding or Updating a Monthly Constellation PDF
1. Drop your PDF file into **`public/constellations/`** (for example `crux-may.pdf`).
2. Add or edit an entry in **`content/constellations.json`** under `"guides"` pointing `"pdfHref"` to `"/constellations/crux-may.pdf"`.

### 6. Updating FAQs or Camp Activity Lists
- **`content/faqs.json`** — add, edit, or reorder Q&A items under `"items"` (for example, seasonal start times or telescope count).
- **`content/camp-activities.json`** — add or edit activities for each year group under `"programs"` for the interactive Camp Program Builder.

## Editable Content Files

| File | Controls |
| --- | --- |
| `content/site.json` | Summer closure banner toggle, global contact info, social links |
| `content/gallery.json` | Main Photo Gallery photos & Untamed Escapes expedition sessions |
| `content/flinders.json` | Seasonal viewing dates, Flinders tour packages & pricing, Rezdy booking catalogs |
| `content/constellations.json` | Monthly Constellation star charts & downloadable PDF guides |
| `content/faqs.json` | Frequently Asked Questions |
| `content/camp-activities.json` | Interactive Camp Program Builder activity lists by year level |

## Safe Editing Tips
- Keep double quotes (`"`) around text values. If you need a quote inside text, write `\"` or use curly quotes (`“` `”`).
- Keep commas between items in a list (`[ ... ]`), with no trailing comma after the last item.
- After editing, run `npm run build` (or push to your hosting provider) to verify there are no formatting errors.
