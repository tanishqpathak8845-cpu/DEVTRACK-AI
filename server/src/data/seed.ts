import { connectDB } from '../config/db.js';
import { Subject } from '../models/Subject.js';
import { Topic } from '../models/Topic.js';
import { allSyllabusSubjects, getSyllabusCounts } from './syllabus/index.js';
import { slugify } from './syllabus/types.js';

export async function seedSyllabus(): Promise<{ subjects: number; topics: number }> {
  let subjectCount = 0;
  let topicCount = 0;

  for (const subj of allSyllabusSubjects) {
    const subjectDoc = await Subject.findOneAndUpdate(
      { slug: subj.slug, ownerId: null },
      {
        $set: {
          name: subj.name,
          shortName: subj.shortName,
          category: subj.category,
          description: subj.description,
          icon: subj.icon,
          color: subj.color,
          order: subj.order,
          isCustom: false,
          ownerId: null,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    subjectCount++;

    const topicOps = subj.topics.map((t, idx) => {
      const topicSlug = t.slug || slugify(t.title);
      return {
        updateOne: {
          filter: { subjectSlug: subj.slug, slug: topicSlug, ownerId: null },
          update: {
            $set: {
              subjectId: subjectDoc._id,
              subjectSlug: subj.slug,
              title: t.title,
              slug: topicSlug,
              order: idx + 1,
              description: t.description,
              subtopics: t.subtopics,
              difficulty: t.difficulty,
              prerequisites: t.prerequisites ?? [],
              practicalExercises: t.practicalExercises ?? [],
              suggestedProjects: t.suggestedProjects ?? [],
              estimatedMinutes: t.estimatedMinutes ?? 60,
              revisionRequired: t.revisionRequired ?? true,
              interviewQuestions: t.interviewQuestions ?? [],
              practiceProblems: t.practiceProblems ?? [],
              isCustom: false,
              ownerId: null,
            },
          },
          upsert: true,
        },
      };
    });

    if (topicOps.length > 0) {
      await Topic.bulkWrite(topicOps);
      topicCount += topicOps.length;
    }
  }

  return { subjects: subjectCount, topics: topicCount };
}

// Allow running directly via `npm run seed`
const isDirectRun = process.argv[1]?.includes('seed');
if (isDirectRun) {
  (async () => {
    await connectDB();
    const expected = getSyllabusCounts();
    console.log(`[Seed] Syncing ${expected.subjects} subjects and ${expected.topics} topics...`);
    const result = await seedSyllabus();
    console.log(`[Seed] Done! Synced ${result.subjects} subjects and ${result.topics} topics.`);
    process.exit(0);
  })().catch((err) => {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  });
}
