import type { LessonContent } from '@/types/scene';
import { LESSONS_PART_A } from './03a-data-core';
import { LESSONS_PART_B } from './03b-data-distributed';

export const LESSONS: Record<string, LessonContent> = {
  ...LESSONS_PART_A,
  ...LESSONS_PART_B,
};
