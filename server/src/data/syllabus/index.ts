import { SubjectSeed } from './types.js';
import { languageSubjects } from './languages.js';
import { webSubjects } from './web.js';
import { dsaSubjects } from './dsa.js';
import { coreCSSubjects } from './coreCS.js';
import { aiSubjects } from './ai.js';
import { additionalSubjects } from './additional.js';

export const allSyllabusSubjects: SubjectSeed[] = [
  ...languageSubjects,
  ...webSubjects,
  ...dsaSubjects,
  ...coreCSSubjects,
  ...aiSubjects,
  ...additionalSubjects,
];

export function getSyllabusCounts() {
  return {
    subjects: allSyllabusSubjects.length,
    topics: allSyllabusSubjects.reduce((sum, s) => sum + s.topics.length, 0),
  };
}
