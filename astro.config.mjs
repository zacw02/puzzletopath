import { defineConfig } from 'astro/config';

// Static site: Vercel builds it with `npm run build` and serves /dist.
// Change `site` to your real domain once you have one (used for sitemap and canonical links).
export default defineConfig({
  site: 'https://www.puzzletopath.org',
  redirects: { '/about': '/our-story' },
});
