import { z } from 'astro/zod';
import raw from '../data/protected.json';

const schema = z.array(z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  section: z.enum(['projects', 'notes', 'writeups']),
  title: z.string().min(1),
  category: z.string().min(1),
  subcategory: z.string().min(1).optional(),
  platform: z.string().min(1).optional(),
  type: z.string().min(1).optional(),
  status: z.string().min(1).optional(),
  tags: z.array(z.string()),
  publishedDate: z.iso.date(),
}).strict());
export const protectedEntries = schema.parse(raw);
if (new Set(protectedEntries.map(entry => entry.slug)).size !== protectedEntries.length) throw new Error('Protected slugs must be unique.');
