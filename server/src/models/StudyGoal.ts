import mongoose, { Schema, Document } from 'mongoose';

export interface IStudyGoal extends Document {
  userId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD
  subjectSlug: string;
  topicId: mongoose.Types.ObjectId | null;
  title: string;
  estimatedMinutes: number;
  actualMinutes: number;
  completed: boolean;
  completedAt: Date | null;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  updatedAt: Date;
}

const StudyGoalSchema = new Schema<IStudyGoal>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true, index: true },
    subjectSlug: { type: String, default: '' },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', default: null },
    title: { type: String, required: true, trim: true },
    estimatedMinutes: { type: Number, default: 45, min: 5, max: 600 },
    actualMinutes: { type: Number, default: 0, min: 0 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  },
  { timestamps: true }
);

StudyGoalSchema.index({ userId: 1, date: 1 });

export const StudyGoal = mongoose.model<IStudyGoal>('StudyGoal', StudyGoalSchema);
