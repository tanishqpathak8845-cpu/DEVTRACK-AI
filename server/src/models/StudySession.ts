import mongoose, { Schema, Document } from 'mongoose';

export interface IStudySession extends Document {
  userId: mongoose.Types.ObjectId;
  subjectSlug: string;
  topicId: mongoose.Types.ObjectId | null;
  durationMinutes: number;
  date: string; // YYYY-MM-DD
  mode: 'focus' | 'pomodoro' | 'quiz' | 'revision';
  notes: string;
  createdAt: Date;
}

const StudySessionSchema = new Schema<IStudySession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectSlug: { type: String, default: '' },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', default: null },
    durationMinutes: { type: Number, required: true, min: 1 },
    date: { type: String, required: true, index: true },
    mode: { type: String, enum: ['focus', 'pomodoro', 'quiz', 'revision'], default: 'focus' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const StudySession = mongoose.model<IStudySession>('StudySession', StudySessionSchema);
