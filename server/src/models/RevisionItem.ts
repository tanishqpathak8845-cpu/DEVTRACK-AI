import mongoose, { Schema, Document } from 'mongoose';

export interface IRevisionItem extends Document {
  userId: mongoose.Types.ObjectId;
  topicId: mongoose.Types.ObjectId;
  subjectSlug: string;
  topicTitle: string;
  stage: number; // 1, 3, 7, 14, 30
  intervalDays: number;
  dueDate: Date;
  completed: boolean;
  completedAt: Date | null;
  qualityRating: number | null; // 1-5
  createdAt: Date;
}

const RevisionItemSchema = new Schema<IRevisionItem>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true, index: true },
    subjectSlug: { type: String, required: true },
    topicTitle: { type: String, required: true },
    stage: { type: Number, required: true },
    intervalDays: { type: Number, required: true },
    dueDate: { type: Date, required: true, index: true },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    qualityRating: { type: Number, default: null, min: 1, max: 5 },
  },
  { timestamps: true }
);

RevisionItemSchema.index({ userId: 1, completed: 1, dueDate: 1 });

export const RevisionItem = mongoose.model<IRevisionItem>('RevisionItem', RevisionItemSchema);
