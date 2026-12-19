import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://www.enexepl.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // never inline scripts: the Content-Security-Policy only allows script files from this site
  vite: { build: { assetsInlineLimit: 0 } },
});
