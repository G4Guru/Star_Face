# Star Face – 3D Showcase Display (Vercel)

Pages
- `/`        → TV / showcase display (3D + auto-scroll loop + live testimonials)
- `/review`  → phone review form (what the counter QR opens)
- `/qr`      → printable counter QR card (auto-points to your live domain)
- `/api/reviews` → GET list, POST new review, DELETE (admin) – Vercel Function

## Deploy
1. Push this folder to a GitHub repo, then Vercel → Add New → Project → import it.
   (Framework preset: Other. No build command needed.)
2. Project → Storage (or Marketplace) → add **Upstash Redis** and connect it to the project.
   It auto-adds the env vars `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_*`).
3. Optional: add env var `ADMIN_KEY` (any secret) to enable deleting reviews.
4. Redeploy. Open `/qr` on your live domain, print it, place it at the counter.
5. Open `/` on the TV, press F11 (fullscreen).

## Delete an unwanted review
curl -X DELETE "https://YOUR-DOMAIN/api/reviews?id=REVIEW_ID" -H "x-admin-key: YOUR_ADMIN_KEY"
(Review ids appear in the GET /api/reviews response.)

## Tweak
Top of the script in `public/index.html`: `CONFIG` (scroll speed, pauses, popup time, testimonials shown).
Edit salon name, services, hours and phone directly in the HTML.
