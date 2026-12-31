import { Topic } from '../models/Topic.js';
import { IQuizQuestion } from '../models/QuizAttempt.js';
import { callLlm } from './aiService.js';
import { getAiStatus } from '../config/env.js';

export async function generateQuizQuestions(params: {
  subjectSlug: string;
  subjectName: string;
  topicId?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  count: number;
}): Promise<{ questions: IQuizQuestion[]; title: string; source: 'ai' | 'curated' }> {
  const count = Math.min(10, Math.max(3, params.count || 5));
  let selectedTopics = params.topicId
    ? await Topic.find({ _id: params.topicId }).lean()
    : await Topic.find({ subjectSlug: params.subjectSlug, ownerId: null }).limit(20).lean();

  if (selectedTopics.length === 0) {
    selectedTopics = await Topic.find({ subjectSlug: params.subjectSlug }).limit(10).lean();
  }

  const title = params.topicId && selectedTopics[0]
    ? `${selectedTopics[0].title} Quiz`
    : `${params.subjectName} Assessment`;

  const aiStatus = getAiStatus();
  if (aiStatus.configured && selectedTopics.length > 0) {
    const topicSummary = selectedTopics
      .slice(0, 8)
      .map((t) => `- ${t.title}: ${t.subtopics.join(', ')}`)
      .join('\n');

    const prompt = `Generate exactly ${count} multiple-choice technical interview questions for "${title}" at "${params.difficulty}" difficulty.
Topics to cover:
${topicSummary}

Return ONLY valid JSON array (no markdown fences, no commentary) matching this exact schema:
[
  {
    "question": "Clear technical question",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Concise explanation of why the answer is correct",
    "concept": "Short concept name",
    "difficulty": "${params.difficulty}"
  }
]`;

    const llm = await callLlm(
      'You are a senior technical interviewer who outputs strictly valid JSON arrays only.',
      prompt
    );
    if (llm?.text) {
      try {
        const cleaned = llm.text
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```$/i, '')
          .trim();
        const parsed = JSON.parse(cleaned) as IQuizQuestion[];
        if (Array.isArray(parsed) && parsed.length >= 2 && parsed[0].options?.length === 4) {
          return {
            questions: parsed.slice(0, count).map((q) => ({
              question: String(q.question),
              options: q.options.slice(0, 4).map(String),
              correctIndex: Math.min(3, Math.max(0, Number(q.correctIndex) || 0)),
              explanation: String(q.explanation || ''),
              concept: String(q.concept || params.subjectName),
              difficulty: params.difficulty,
            })),
            title,
            source: 'ai',
          };
        }
      } catch {
        console.warn('[Quiz] Failed to parse AI JSON output, using curated generator.');
      }
    }
  }

  // Deterministic, honest curated quiz built from real syllabus topics & subtopics
  const pool = [...selectedTopics].sort(() => Math.random() - 0.5);
  const allTopicsInSubject = await Topic.find({ subjectSlug: params.subjectSlug }).lean();
  const questions: IQuizQuestion[] = [];

  for (let i = 0; i < count && pool.length > 0; i++) {
    const t = pool[i % pool.length];
    const distractors = allTopicsInSubject
      .filter((x) => String(x._id) !== String(t._id))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    if (i % 2 === 0 && distractors.length === 3) {
      const options = [t.title, ...distractors.map((d) => d.title)];
      const shuffled = options
        .map((val, idx) => ({ val, isCorrect: idx === 0, r: Math.random() }))
        .sort((a, b) => a.r - b.r);
      questions.push({
        question: `Which topic in ${params.subjectName} is best described as: "${t.description}"?`,
        options: shuffled.map((s) => s.val),
        correctIndex: shuffled.findIndex((s) => s.isCorrect),
        explanation: `${t.title} covers: ${t.subtopics.slice(0, 4).join(', ')}.`,
        concept: t.title,
        difficulty: params.difficulty,
      });
    } else if (t.subtopics.length > 0 && distractors.length >= 2) {
      const sub = t.subtopics[i % t.subtopics.length];
      const wrongSubs = distractors
        .flatMap((d) => d.subtopics)
        .filter((s) => s !== sub && !t.subtopics.includes(s))
        .slice(0, 3);
      while (wrongSubs.length < 3) {
        wrongSubs.push(`Unrelated concept ${wrongSubs.length + 1}`);
      }
      const options = [sub, ...wrongSubs];
      const shuffled = options
        .map((val, idx) => ({ val, isCorrect: idx === 0, r: Math.random() }))
        .sort((a, b) => a.r - b.r);
      questions.push({
        question: `Which of the following is a core subtopic of "${t.title}" (${params.subjectName})?`,
        options: shuffled.map((s) => s.val),
        correctIndex: shuffled.findIndex((s) => s.isCorrect),
        explanation: `"${sub}" belongs directly to ${t.title}, which focuses on ${t.description}`,
        concept: t.title,
        difficulty: params.difficulty,
      });
    }
  }

  return { questions, title, source: 'curated' };
}
