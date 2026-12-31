import mongoose, { Schema, Document } from 'mongoose';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'industry';

export interface IPracticeProblem {
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  pattern?: string;
}

export interface ITopic extends Document {
  subjectId: mongoose.Types.ObjectId;
  subjectSlug: string;
  title: string;
  slug: string;
  order: number;
  description: string;
  subtopics: string[];
  difficulty: Difficulty;
  prerequisites: string[];
  practicalExercises: string[];
  suggestedProjects: string[];
  estimatedMinutes: number;
  revisionRequired: boolean;
  interviewQuestions: string[];
  practiceProblems: IPracticeProblem[];
  isCustom: boolean;
  ownerId: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const PracticeProblemSchema = new Schema<IPracticeProblem>(
  {
    title: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    pattern: { type: String, default: '' },
  },
  { _id: false }
);

const TopicSchema = new Schema<ITopic>(
  {
    subjectId: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true },
    order: { type: Number, default: 0 },
    description: { type: String, required: true },
    subtopics: [{ type: String }],
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'industry'],
      default: 'beginner',
    },
    prerequisites: [{ type: String }],
    practicalExercises: [{ type: String }],
    suggestedProjects: [{ type: String }],
    estimatedMinutes: { type: Number, default: 60 },
    revisionRequired: { type: Boolean, default: true },
    interviewQuestions: [{ type: String }],
    practiceProblems: [PracticeProblemSchema],
    isCustom: { type: Boolean, default: false },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  },
  { timestamps: true }
);

TopicSchema.index({ subjectSlug: 1, slug: 1, ownerId: 1 }, { unique: true });

export const Topic = mongoose.model<ITopic>('Topic', TopicSchema);
