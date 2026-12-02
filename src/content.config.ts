import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { noteCategories } from './data/taxonomy';

const optionalText = z.string().nullish().transform(value => value ?? undefined);
const fullDate = z.union([z.iso.date(), z.date()]).pipe(z.coerce.date());
const optionalDate = fullDate.nullish().transform(value => value ?? undefined);
const common = {
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  visibility: z.literal('public'),
  draft: z.boolean().default(true),
  publishedDate: fullDate,
  updatedDate: optionalDate,
  tags: z.array(z.string()).default([]),
  seoDescription: optionalText,
};
const partialDate = z.string().refine(value => {
  if (!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(value)) return false;
  const [year, month = '01', day = '01'] = value.split('-');
  if (Number(year) < 1 || Number(month) < 1 || Number(month) > 12) return false;
  const parsed = new Date(`${year}-${month}-${day}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === `${year}-${month}-${day}`;
}, 'Use a valid YYYY, YYYY-MM, or YYYY-MM-DD date.');
const optionalPartialDate = partialDate.nullish().transform(value => value ?? undefined);
const dateBounds = (value: string) => {
  const [year, month, day] = value.split('-');
  const first = `${year}-${month ?? '01'}-${day ?? '01'}`;
  const y = Number(year);
  const days = [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const last = day ? first : month ? `${year}-${month}-${String(days[Number(month) - 1]).padStart(2, '0')}` : `${year}-12-31`;
  return { first, last };
};
const safeUrl = z.url().refine(value => { try { const url = new URL(value); return url.protocol === 'https:' || url.protocol === 'http:'; } catch { return false; } }, 'Only HTTP and HTTPS URLs are allowed');
const reportUrl = z.union([safeUrl, z.string().refine(value => /^\/?[^?#\\]+\.pdf$/i.test(value) && !value.startsWith('//') && !value.split('/').includes('..') && !value.includes(':'), 'Report must be an HTTP(S) URL or a local PDF path.')]);
const loader = (name: string) => glob({ pattern: '**/*.{md,mdx}', base: `./src/content/${name}` });

const projects = defineCollection({ loader: loader('projects'), schema: z.object({
  ...common, description: z.string().min(1),
  category: z.array(z.enum(['Security', 'AI', 'Software', 'Other'])).min(1),
  type: z.array(z.enum(['Personal Project', 'Team Project', 'Research', 'Coursework', 'Competition', 'Open Source', 'Work Project', 'Other'])).min(1),
  status: z.enum(['Planned', 'In Progress', 'Completed', 'Maintaining', 'On Hold', 'Archived']),
  startDate: optionalPartialDate, endDate: optionalPartialDate, organization: optionalText,
  teamSize: z.number().int().positive().nullish().transform(value => value ?? undefined), role: optionalText, techStack: z.array(z.string()).default([]),
  repositories: z.array(z.object({ label: z.string(), url: safeUrl })).default([]),
  reports: z.array(z.object({ label: z.string(), url: reportUrl })).default([]),
  featured: z.boolean().default(false), featuredOrder: z.number().int().nullish().transform(value => value ?? undefined),
  relatedProjects: z.array(z.string()).default([]), relatedExperience: z.array(z.string()).default([]), relatedNotes: z.array(z.string()).default([]),
}).superRefine((data, ctx) => {
  if (data.startDate && data.endDate && dateBounds(data.startDate).first > dateBounds(data.endDate).last) ctx.addIssue({code:'custom', path:['endDate'], message:'End date cannot precede start date.'});
}) });
const experience = defineCollection({ loader: loader('experience'), schema: z.object({
  ...common, type: z.enum(['Career', 'Education', 'Activities', 'Research', 'Competitions', 'Awards', 'Certifications', 'Training', 'Other']),
  organization: optionalText, startDate: partialDate, endDate: optionalPartialDate, ongoing: z.boolean().default(false), role: optionalText,
  description: optionalText, achievements: z.array(z.string()).default([]), url: safeUrl.nullish().transform(value => value ?? undefined),
  relatedProjects: z.array(z.string()).default([]), relatedNotes: z.array(z.string()).default([]),
}).superRefine((data, ctx) => {
  if (data.endDate && dateBounds(data.startDate).first > dateBounds(data.endDate).last) ctx.addIssue({code:'custom', path:['endDate'], message:'End date cannot precede start date.'});
  if (data.ongoing && data.endDate) ctx.addIssue({code:'custom', path:['ongoing'], message:'An ongoing entry cannot have an end date.'});
}) });
const notes = defineCollection({ loader: loader('notes'), schema: z.object({
  ...common, category: z.string().min(1), subcategory: z.string().min(1), relatedNotes: z.array(z.string()).default([]),
}).superRefine((data, ctx) => {
  if (!Object.hasOwn(noteCategories, data.category)) ctx.addIssue({code: 'custom', path: ['category'], message: 'Unknown Notes category.'});
  else if (!noteCategories[data.category].includes(data.subcategory)) ctx.addIssue({code: 'custom', path: ['subcategory'], message: 'Subcategory does not belong to category.'});
}) });
const writeups = defineCollection({ loader: loader('writeups'), schema: z.object({
  ...common, platform: z.string().min(1), category: z.enum(['Pwnable', 'Web', 'Reversing', 'Crypto', 'Forensics', 'Network', 'System', 'AI Security', 'OSINT', 'Misc']),
  relatedNotes: z.array(z.string()).default([]),
}) });
export const collections = { projects, experience, notes, writeups };
