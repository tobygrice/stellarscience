# Stellar Science — Content Editing Guide

Regularly updated items—photos, seasonal schedules, tour pricing, monthly constellation guides, FAQs, camp activity lists, and contact details—live inside the **`content/`** folder as plain JSON files so you can update or add to them without touching React or TypeScript code.

Static marketing copy, headings, navigation, and legal terms live directly in their page components under `app/` and `components/`.

## Quick Common Edits

### 1. Opening or Closing for Summer (1-line toggle & single return date)
Open **`content/site.json`** and find `"summerClosure"`:
- Set `"isClosed": false` to reopen across the entire site (hides all `CLOSED FOR SUMMER` banners, restores the live Rezdy booking iframe on `/book-online` and `/untamed-escapes`, and shows the regular seasonal schedule on `/flinders-stargazing`).
- Set `"isClosed": true` when closing for summer (shows the shared closure banner, replaces `/book-online` with the closed-for-summer page without the Rezdy iframe, and hides the Untamed Explorers booking iframe).
- Update `"returnDate"` (for example `"5th March 2027"`) to change the reopening date everywhere automatically — it is inserted wherever `{returnDate}` appears in `"message"` and used across `/book-online`, `/flinders-stargazing`, and `/untamed-escapes`.
- Update `"heading"` or `"message"` once to update the closure text everywhere it appears.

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
- `"rezdy"` — update live Rezdy catalog iframe URLs (`defaultCatalog` for `/book-online`, `untamedCatalog` for `/untamed-escapes`).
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
| `content/site.json` | Summer closure toggle (`isClosed`), return date (`returnDate`), shared closure message, global contact info, social links |
| `content/gallery.json` | Main Photo Gallery photos & Untamed Escapes expedition sessions |
| `content/flinders.json` | Seasonal viewing dates, Flinders tour packages & pricing, Rezdy booking catalogs |
| `content/constellations.json` | Monthly Constellation star charts & downloadable PDF guides |
| `content/faqs.json` | Frequently Asked Questions |
| `content/camp-activities.json` | Interactive Camp Program Builder activity lists by year level |

## Safe Editing Tips
- Keep double quotes (`"`) around text values. If you need a quote inside text, write `\"` or use curly quotes (`“` `”`).
- Keep commas between items in a list (`[ ... ]`), with no trailing comma after the last item.
- After editing, run `npm run build` (or push to your hosting provider) to verify there are no formatting errors.
