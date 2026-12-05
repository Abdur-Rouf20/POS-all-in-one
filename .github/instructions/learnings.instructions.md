---
description: Persistent user preferences for browser-generated PDF reports.
applyTo: 'frontend/src/**/*'
---

# PDF report learnings

- Keep browser-generated PDFs focused on report content: hide the application sidebar, menu backdrop, top bar, and other application chrome.
- Let report content paginate naturally when it overflows. Do not force page breaks between sections; keep short sections together only when they fit, reset screen-only minimum heights and overflow to prevent empty trailing pages, repeat table headings, and avoid splitting individual rows. When using a named `@page` rule, assign that page name to the document and layout wrappers too, so surrounding app layout does not switch page size or create a blank trailing page.
- Use black-and-white print styling unless the user requests otherwise, and preserve the browser's page numbering.
- For Dashboard PDFs, use the suggested filename `Dashboard report DD-MM-YYYY` (hyphens are required because `/` is invalid in Windows filenames); show the date inside the report as `DD/MM/YYYY`.
