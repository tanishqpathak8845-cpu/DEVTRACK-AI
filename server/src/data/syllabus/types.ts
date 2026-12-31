export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'industry';

export interface PracticeProblemSeed {
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  pattern?: string;
}

export interface TopicSeed {
  title: string;
  slug?: string;
  description: string;
  subtopics: string[];
  difficulty: Difficulty;
  prerequisites?: string[];
  practicalExercises?: string[];
  suggestedProjects?: string[];
  estimatedMinutes?: number;
  revisionRequired?: boolean;
  interviewQuestions?: string[];
  practiceProblems?: PracticeProblemSeed[];
}

export interface SubjectSeed {
  slug: string;
  name: string;
  shortName: string;
  category:
    | 'Programming Languages'
    | 'Web Development'
    | 'DSA & Problem Solving'
    | 'Core CS'
    | 'Artificial Intelligence'
    | 'Engineering & Cloud'
    | 'Career & Fundamentals';
  description: string;
  icon: string;
  color: string;
  order: number;
  topics: TopicSeed[];
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\+\+/g, 'pp')
    .replace(/#/g, 'sharp')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function makeTopic(
  title: string,
  description: string,
  subtopics: string[],
  difficulty: Difficulty = 'beginner',
  opts: Partial<Omit<TopicSeed, 'title' | 'description' | 'subtopics' | 'difficulty'>> = {}
): TopicSeed {
  return {
    title,
    slug: slugify(title),
    description,
    subtopics,
    difficulty,
    prerequisites: opts.prerequisites ?? [],
    practicalExercises: opts.practicalExercises ?? [
      `Write clean notes and a runnable example demonstrating ${title}`,
      `Solve 3 focused practice problems covering ${subtopics.slice(0, 2).join(' and ')}`,
    ],
    suggestedProjects: opts.suggestedProjects ?? [`Mini-project applying ${title} to a real-world problem`],
    estimatedMinutes:
      opts.estimatedMinutes ??
      (difficulty === 'beginner' ? 45 : difficulty === 'intermediate' ? 75 : difficulty === 'advanced' ? 110 : 120),
    revisionRequired: opts.revisionRequired ?? true,
    interviewQuestions: opts.interviewQuestions ?? [
      `What problem does ${title} solve, and what are its key trade-offs?`,
      `Explain the core concepts of ${subtopics[0] || title} with an example.`,
    ],
    practiceProblems: opts.practiceProblems ?? [],
  };
}
