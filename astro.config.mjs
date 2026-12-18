import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://www.enexepl.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
