import mongoose, { Schema, Document } from 'mongoose';

export type TopicStatus =
  | 'not_started'
  | 'learning'
  | 'completed'
  | 'needs_revision'
  | 'mastered';

export interface IUserTopicProgress extends Document {
  userId: mongoose.Types.ObjectId;
  topicId: mongoose.Types.ObjectId;
  subjectSlug: string;
  status: TopicStatus;
  completed: boolean;
  mastered: boolean;
  notes: string;
  completedSubtopics: string[];
  completedAt: Date | null;
  masteredAt: Date | null;
  lastStudiedAt: Date | null;
  timeSpentMinutes: number;
  revisionCount: number;
  nextRevisionAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserTopicProgressSchema = new Schema<IUserTopicProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', required: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['not_started', 'learning', 'completed', 'needs_revision', 'mastered'],
      default: 'not_started',
    },
    completed: { type: Boolean, default: false },
    mastered: { type: Boolean, default: false },
    notes: { type: String, default: '' },
    completedSubtopics: [{ type: String }],
    completedAt: { type: Date, default: null },
    masteredAt: { type: Date, default: null },
    lastStudiedAt: { type: Date, default: null },
    timeSpentMinutes: { type: Number, default: 0 },
    revisionCount: { type: Number, default: 0 },
    nextRevisionAt: { type: Date, default: null },
  },
  { timestamps: true }
);

UserTopicProgressSchema.index({ userId: 1, topicId: 1 }, { unique: true });
UserTopicProgressSchema.index({ userId: 1, subjectSlug: 1 });

export const UserTopicProgress = mongoose.model<IUserTopicProgress>(
  'UserTopicProgress',
  UserTopicProgressSchema
);
