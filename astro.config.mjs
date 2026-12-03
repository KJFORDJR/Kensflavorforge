// @ts-check
import { defineConfig, envField } from 'astro/config';

// Static build. Deploys to Vercel as-is (settings in vercel.json):
//   Build command: npm run build   Output directory: dist
export default defineConfig({
  site: 'https://kensflavorforge.com', // TODO: set to the real domain
  output: 'static',
  build: { inlineStylesheets: 'auto' },
  env: {
    schema: {
      // Your live domain, without https:// or www (e.g. kensflavorforge.com).
      // Set it in .env locally and in Vercel > Project > Settings > Environment Variables.
      // The Twitch embed only plays on domains listed as its "parent".
      PUBLIC_SITE_DOMAIN: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
});
