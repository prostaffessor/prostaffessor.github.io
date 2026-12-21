import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://prostaffessor.github.io',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'auto' }
});
