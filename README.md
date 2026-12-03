# Ken's Flavor Forge

Astro site. Static output.

## Run it
    npm install
    npm run dev        # http://localhost:4321

## Recipes
Your master copy is `notes/Flavor Forge recipes.md`. It stays on your computer: `notes/` is in `.gitignore`,
so it never goes to GitHub, and it's outside `public/`, so it's never published. Back it up yourself.
After editing it, regenerate the site's recipe files:

    python scripts/convert-recipes.py "notes/Flavor Forge recipes.md" src/content/recipes

The script splits the file into one page per recipe. For a brand-new recipe, first add a line for it to
the `META` list at the top of the script (its URL slug, site type, alt text for the photo, and a short
menu line). The script stops and names the recipe if one is missing.

What it does with your text:
- Bracketed notes longer than a couple of words move from the ingredient line into Ken's Notes.
- A yield range uses its low end ("Serves 8 to 10" -> 8), so the servings counter has one number to
  scale from. The Forge Cookie is set to 16 in the script.
- "Bake: 170°C fan, 10 to 12 min" becomes the oven and bake facts. Oven temps are fan unless you write otherwise.

You can also edit a file in `src/content/recipes/` directly. The fields:

| Field | What to put |
|---|---|
| `type` | `mains`, `bakes`, `sweets` or `bread` |
| `menuOrder` | Position on the home page's The Menu. Leave out to keep a recipe off the home page. |
| `blurb` / `intro` | One line for lists / two or three lines next to the photo |
| `servingsLabel`, `servings`, `servingsUnit`, `yieldNote` | "Makes 16 (50 g scoops)" = `Makes`, `16`, -, `"50 g scoops"` |
| `ovenTemp`, `ovenType` | °C as a number; `fan` (default), `conventional`, `stone` or `oil` |
| `bake`, `time` | Written the way you'd say it: `"10 to 12 min"`, `"2 days (mix day 1, bake day 2)"` |
| `ingredients` | `amount` (number), optional `max` for a range, `unit` (`g`, `ml`, `tsp`, `tbsp`, or none for counts), `item`, optional `group` |

Below the `---`: `## Steps` as a numbered list and `## Ken's Notes` as a bullet list.

## Heading sizes
All big display headings are set in one place, at the top of `src/styles/global.css`
(`--h-hero`, `--h-section`, `--h-recipe`, `--h-sub`, `--h-dish`, `--h-footer`).

## Photos
Put photos in `src/assets/images/` and reference them by file name: `image:` in a recipe file, or the
`rack` list in `src/data/site.ts` for the Off the Rack wall. Astro resizes them and converts them to WebP at build time.
If a file is missing, a gray placeholder labeled with the dish name shows instead.

## Stream schedule
The shift board on `/live` reads `schedule` in `src/data/site.ts`. Write times on your own clock
(24-hour, in `scheduleZone`). Visitors see each slot in their own time zone, and summer time is handled.
Rows left as `[DAY]` / `[TIME]` show as gray placeholders. Delete a row to remove it.

## Forms
Both forms are set in `src/data/site.ts`. While a form's `action` is empty it isn't connected:
pressing the button shows "opens soon" and nothing is sent. Once connected, it sends in the background
and shows a success message (or an error, keeping what was typed).

**Work With Me** (`contactForm`) emails you each ticket. Replies go straight to the sender.
- Web3Forms (in use): leave `action` empty and set `WEB3FORMS_KEY` in `.env` (and in Vercel).
  The page fills in the key, the sender name and a `redirect` to `/contact/sent`, so someone with
  JavaScript off still lands on our own thank-you page. With JavaScript on, the message shows on /contact.
- Formspree: `action: 'https://formspree.io/f/YOUR_ID'`, `mode: 'cors'`.

**Sunday Supper Club** (`signupForm`) adds people to your mailing list.
- Buttondown: `action: 'https://buttondown.com/api/emails/embed-subscribe/YOUR_USERNAME'`,
  `emailField: 'email'`, `mode: 'no-cors'`.
- Kit: `action: 'https://app.kit.com/forms/YOUR_FORM_ID/subscriptions'`,
  `emailField: 'email_address'`, `mode: 'no-cors'`.

`mode: 'no-cors'` is for services that only redirect: the page can't read their answer, so it shows
success once the request goes out. New subscribers get a confirmation email from the service.

**Thank-you pages** (kept out of search results):
- `/contact/sent`: where Web3Forms sends no-JavaScript submissions.
- `/supper-club/confirmed`: in Buttondown, set the subscription confirmation redirect URL to
  `https://kensflavorforge.com/supper-club/confirmed` so people land here after confirming.

To remake the Buttondown icon and share card: `node scripts/make-brand-images.mjs` (writes into `brand/`).

## Deploy to Vercel
1. Push the project to GitHub, then in Vercel: **Add New > Project** and import the repo.
   Vercel reads `vercel.json`: Astro, `npm run build`, output `dist`. Node 24 comes from `package.json`.
2. **Settings > Environment Variables**: add `PUBLIC_SITE_DOMAIN` = `kensflavorforge.com`
   (bare: no `https://`, no `www`). The Twitch player and chat on `/live` only play on domains they're
   told about: `localhost`, this domain, its `www.` version, and whatever host the page is on, so
   `*.vercel.app` previews work too. Changing it needs a redeploy.
3. **Settings > Domains**: add `kensflavorforge.com` and `www.kensflavorforge.com`. Set one to redirect
   to the other (Vercel offers this when you add them). Vercel then shows the DNS records it wants.

### Point the Squarespace domain at Vercel
In Squarespace: **Domains > kensflavorforge.com > DNS** (DNS Settings).
1. Delete the **Squarespace Defaults** records (the `@` A records and the `www` CNAME). They point the
   domain at a Squarespace site and will clash with Vercel's.
2. Add the records Vercel showed you in step 3. Copy the exact values from Vercel, since they can differ
   per project. They look like:
   - `A` record, host `@`, value: the IP Vercel gives (for example `76.76.21.21`)
   - `CNAME` record, host `www`, value: the target Vercel gives (for example `cname.vercel-dns.com`)
3. Leave any email records (MX, TXT) alone.

DNS usually takes minutes, sometimes a few hours. Vercel's Domains page turns green when it sees the
records, then issues the HTTPS certificate on its own.

Page addresses have no trailing slash (`kensflavorforge.com/contact`); `/contact/` redirects there.
Cache headers for built files are in `vercel.json`.
