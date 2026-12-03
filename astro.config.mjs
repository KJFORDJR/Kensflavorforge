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
      // Web3Forms access key for the Work With Me form. Read at build time and placed in the form,
      // which is how Web3Forms works (the key only lets people send you a message).
      // Kept in .env / Vercel rather than in the code so it isn't in the public repo.
      WEB3FORMS_KEY: envField.string({ context: 'server', access: 'public', optional: true }),
    },
  },
});
