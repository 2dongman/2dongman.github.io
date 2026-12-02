import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { sitePath } from '../lib/paths';

export async function GET(context: APIContext) {
  if (!context.site) throw new Error('Set a site URL before building RSS.');
  const collections = ['projects', 'experience', 'notes', 'writeups'] as const;
  const entries = (await Promise.all(collections.map(async collection => (await getCollection(collection, ({data}) => !data.draft)).map(entry => ({
    title: entry.data.title,
    pubDate: entry.data.publishedDate,
    description: entry.data.seoDescription ?? ('description' in entry.data ? entry.data.description : '') ?? '',
    link: sitePath(`${collection}/${entry.data.slug}/`),
  }))))).flat();
  return rss({ title: '2dongman.', description: 'Projects, experiences, and technical notes.', site: context.site, items: entries });
}
