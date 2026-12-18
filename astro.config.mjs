import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://yannickorginal.de',
  output: 'static',
  // Wichtig: das Top-Level-`session: false` ist der echte Schalter, mit dem der
  // @astrojs/cloudflare-Adapter (dist/index.js) die KV-Session-Injection deaktiviert.
  // Die Adapter-Option `sessionKV` existiert nicht (korrekt wäre `sessionKVBindingName`)
  // und wurde entfernt. Nicht wieder löschen!
  session: false,
  integrations: [mdx(), sitemap()],
  adapter: cloudflare({
    imageService: 'passthrough'
  })
});