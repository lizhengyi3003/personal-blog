import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
export default defineConfig({ site: 'https://feichuan.ltd', integrations: [mdx()], output: 'static' });
