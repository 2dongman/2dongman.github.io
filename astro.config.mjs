import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { unified } from '@astrojs/markdown-remark';
import remarkProjectSections from './scripts/remark-project-sections.mjs';
import rehypeImageCaptions from './scripts/rehype-image-captions.mjs';
import { codeTransformer } from './scripts/shiki-transformer.mjs';

export default defineConfig({
  integrations: [mdx(), sitemap({ filter: page => !page.includes('/protected/') })],
  markdown: { processor: unified({ remarkPlugins: [remarkMath, remarkProjectSections], rehypePlugins: [rehypeKatex, rehypeImageCaptions] }), shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, transformers: [codeTransformer] } },
  site: process.env.SITE_URL || 'https://example.invalid',
  base: process.env.BASE_PATH || '/',
});
