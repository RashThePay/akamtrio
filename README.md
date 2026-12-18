# Akam Trio

Astro · Swup · TypeScript · PhotoSwipe. No CMS or database. Node 22.19+ recommended. Extract in a new directory, separate from your existing CLI photo sync directory.

## Start in PowerShell

    npm ci
    npm run dev

The saved gallery (30 public image URLs) works without a login. For automatic refresh, copy env.example to .env, set CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET for x9zyey5z, and restart. Keep .env out of Git. Never prefix the keys with PUBLIC_. Check /api/gallery or inspect #gallery's data-source attribute for cloudinary or snapshot.

## Updating the portfolio

- Edit English and Persian in src/copy.json. home.hero[lang][1] is the cover line, with the comma marking the italic break. home.statement is the new draft introduction. Booking contacts and links are in booking and home.contact.
- src/catalog.json holds Spotify track IDs, Instagram posts, navigation and events. Add events in this form, ordered by date, removing past entries as needed.

      {"en":"Date · Venue, City","fa":"تاریخ · سالن، شهر","url":"https://example.org/"}

- Layout is in src/pages/[...path].astro. Update matching localized paths in getStaticPaths when adding pages. src/style.css has shared design settings. Replace public/banner-1400.webp (16:9, keep faces below top third), public/ayriliq.webp, public/trio-square.webp or public/{armin,arian,arman}.webp to change editorial images independently of gallery uploads.
- Spotify opens on request. Press Play inside the embed. Keep the iframe outside #swup for uninterrupted internal navigation. Refreshing the tab ends the session. Availability of full playback depends on Spotify. Instagram loads only on request.
- Keep using your current authenticated cld sync workflow. All public images directly inside gallery and any nested subfolder appear automatically when the server keys are configured. Folders beginning with a dot or underscore are skipped. Never put private assets under gallery. Titles derive from folder names, with overrides in src/lib/gallery.mjs. Profiles match gallery/armin, gallery/arian and gallery/arman. New galleries need no config.
- The local API caches for one minute. Production caching is ten minutes plus search indexing time. If a remote file remains after local deletion, remove it from the published Cloudinary folders as well. Run npm run gallery locally with cld on PATH to refresh the offline index before redeploying. An outage can bring back any images still in that index. For urgent removals revoke delivery and update the fallback too. Use [] in src/gallery.json to disable the fallback.

## Hosting

Run npm test and npm run build. Use npm run preview to inspect the production output. Push the extracted source folder as the repository root. Set both Cloudinary variables in the host's server environment and redeploy.

- Vercel uses the Astro project with api/gallery.js for the live gallery. The handler imports shared search code under functions/. Avoid a static-only upload.
- Cloudflare Pages uses npm run build and output dist. Keep functions/api/gallery.js and public/_routes.json. Add the variables as encrypted Pages Functions secrets.
- Any static host can serve dist with the snapshot alone. Rerun npm run gallery and rebuild for photo changes on a static-only host.

Before public launch confirm booking details, bilingual copy, gallery permissions, and live server credentials. No raw audio or API secrets are included.
