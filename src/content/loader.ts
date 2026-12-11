import { getLessonBySlug } from './registry';
import type { LessonContent } from '@/types/scene';

const cache = new Map<string, LessonContent>();

export async function loadLessonContent(slug: string): Promise<LessonContent> {
  const existing = cache.get(slug);
  if (existing) return existing;

  const meta = getLessonBySlug(slug);
  if (!meta) {
    throw new Error(`Unknown lesson slug: ${slug}`);
  }

  let modLessons: Record<string, LessonContent> = {};
  switch (meta.moduleId) {
    case 'foundations':
      modLessons = (await import('./lessons/01-foundations')).LESSONS;
      break;
    case 'scaling':
      modLessons = (await import('./lessons/02-scaling')).LESSONS;
      break;
    case 'data-storage':
      modLessons = (await import('./lessons/03-data-storage')).LESSONS;
      break;
    case 'communication':
      modLessons = (await import('./lessons/04-communication')).LESSONS;
      break;
    case 'reliability':
      modLessons = (await import('./lessons/05-reliability')).LESSONS;
      break;
    case 'architecture':
      modLessons = (await import('./lessons/06-architecture')).LESSONS;
      break;
    case 'security':
      modLessons = (await import('./lessons/07-security')).LESSONS;
      break;
    case 'shipping':
      modLessons = (await import('./lessons/08-shipping')).LESSONS;
      break;
    case 'whole-systems':
      modLessons = (await import('./lessons/09-whole-systems')).LESSONS;
      break;
  }

  for (const [k, v] of Object.entries(modLessons)) {
    cache.set(k, v);
  }

  const found = cache.get(slug);
  if (!found) {
    throw new Error(`Missing lesson content for slug: ${slug}`);
  }
  return found;
}
