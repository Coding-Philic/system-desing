export type ModuleId =
  | 'foundations'
  | 'scaling'
  | 'data-storage'
  | 'communication'
  | 'reliability'
  | 'architecture'
  | 'security'
  | 'shipping'
  | 'whole-systems';

export interface LessonMeta {
  number: number; // 1..40
  moduleId: ModuleId;
  slug: string;
  title: string;
  shortDesc: string;
  tier: 'free' | 'pro';
  totalSteps: number;
  estimatedMinutes: number;
  tags: string[];
  prerequisites: string[];
}

export interface ModuleMeta {
  id: ModuleId;
  order: number;
  name: string;
  icon: string;
  accentHex: string;
  description: string;
  lessons: LessonMeta[];
}
