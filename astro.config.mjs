import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://saurav1312.github.io',
  base: '/New-Portfolio',
  output: 'static',

  integrations: [react()],
});