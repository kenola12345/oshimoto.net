import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://oshimoto.net',
  integrations: [react(), sitemap({
      // match the canonical URLs (no trailing slash)
      serialize: (item) => ({ ...item, url: item.url.replace(/(?<=.)\/$/, '') }),
    })],
  vite: {
    plugins: [tailwindcss()],
  },
  output: 'static',
  adapter: vercel(),
});
