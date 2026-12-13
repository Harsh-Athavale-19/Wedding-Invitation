# Arjun & Meera — Hindu Wedding Invitation

Static site: index.html + style.css + script.js + assets/. No build step.
Run locally: `python3 -m http.server` in this folder, open http://localhost:8000
(use a server, not double-click, so audio/video/fonts load).

## What to change (all values are placeholders)
- Names, parents, family lists, Hindi lines: search in index.html (Arjun, Meera, Sharma, Joshi).
- Wedding date for countdown: script.js -> CONFIG.weddingDate
- Venue map/buttons: script.js -> CONFIG.venue.mapQuery, plus venue text in #venue
- Events (dates/times for Add to calendar): data-start / data-end on each .card
- Phone numbers: #contact section (tel: and wa.me links)
- Monogram: assets/images/am-logo-*.webp, am-mark-burgundy.webp, favicon.png, og-image.jpg
- Real photos: couple-01/02, haldi, mehndi, wedding-gallery-01, wedding-film.mp4 are samples
- Please have shlokas and Hindi text checked by a knowledgeable person before sending.

Deploy: upload the folder to any static host over HTTPS.
