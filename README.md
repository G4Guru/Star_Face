# Star Face – 3D Showcase Display (static site, no database)

Pages
- `/`        → TV display (barber-shop theme: animated scissors, brush & comb + auto-scroll loop that pauses at the testimonials and plays each one before moving on + testimonials carousel + 10 s live pop-up)
- `/review`  → phone review form (what the QR opens)
- `/qr`      → printable counter QR card (auto-points to your live domain)

## Deploy on Vercel
1. Push this folder to GitHub → Vercel → Add New → Project → import. Framework preset: Other. No build, no env vars.
2. Open `/qr` on your live domain, print it, put it at the counter.
3. Open `/` on the TV (F11 fullscreen). Always use the same browser on the TV – it keeps the testimonials.

## How it works
No database. Reviews travel through the free public relay ntfy.sh using a private random topic
(set in `public/config.js` – change it to your own long random text before going live).
The TV stores testimonials in its own browser storage. If the TV was off, it catches up on reviews
from the last ~12 hours when it reconnects.

## TV keyboard
Press **X** to remove the testimonial currently shown (e.g. an unwanted review).

## Tweak
`CONFIG` at the top of the script in `public/index.html`: scroll speed, pop-up seconds, carousel seconds.

## If a review does not show on the TV
1. On the TV press **D** to show a status line (live / poll / saved count).
2. After submitting a review, open this in any browser (replace TOPIC with the value in `public/config.js`):
   https://ntfy.sh/TOPIC/json?poll=1&since=all
   - Your review is listed there → the phone works; the problem is the TV's connection to ntfy.sh.
   - Not listed → the phone could not reach ntfy.sh (the form now shows an error code).

## Scroll diagnostics
Press **D** on the TV keyboard: a second status line shows scroll position, state and fps.
Scroll speed/pauses: top of the last `<script>` in `public/index.html` (SPEED, END_PAUSE, START_PAUSE).
