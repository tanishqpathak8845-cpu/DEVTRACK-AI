import mongoose, { Schema, Document } from 'mongoose';

export interface IQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  concept: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface IQuizAttempt extends Document {
  userId: mongoose.Types.ObjectId;
  subjectSlug: string;
  topicId: mongoose.Types.ObjectId | null;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: IQuizQuestion[];
  userAnswers: number[];
  score: number;
  totalQuestions: number;
  percentage: number;
  durationSeconds: number;
  weakConcepts: string[];
  source: 'ai' | 'curated';
  createdAt: Date;
}

const QuizQuestionSchema = new Schema<IQuizQuestion>(
  {
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctIndex: { type: Number, required: true },
    explanation: { type: String, default: '' },
    concept: { type: String, default: 'General' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  },
  { _id: false }
);

const QuizAttemptSchema = new Schema<IQuizAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', default: null },
    title: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    questions: [QuizQuestionSchema],
    userAnswers: [{ type: Number }],
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    percentage: { type: Number, required: true },
    durationSeconds: { type: Number, default: 0 },
    weakConcepts: [{ type: String }],
    source: { type: String, enum: ['ai', 'curated'], default: 'curated' },
  },
  { timestamps: true }
);

QuizAttemptSchema.index({ userId: 1, createdAt: -1 });

export const QuizAttempt = mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema);
