import mongoose, { Schema, Document } from 'mongoose';

export type ActivityType =
  | 'topic_completed'
  | 'topic_mastered'
  | 'topic_started'
  | 'topic_reopened'
  | 'revision_completed'
  | 'quiz_completed'
  | 'goal_completed'
  | 'study_session'
  | 'achievement_unlocked'
  | 'custom_topic_added'
  | 'custom_subject_added';

export interface IActivityLog extends Document {
  userId: mongoose.Types.ObjectId;
  type: ActivityType;
  title: string;
  description: string;
  subjectSlug: string;
  topicId: mongoose.Types.ObjectId | null;
  xpEarned: number;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'topic_completed',
        'topic_mastered',
        'topic_started',
        'topic_reopened',
        'revision_completed',
        'quiz_completed',
        'goal_completed',
        'study_session',
        'achievement_unlocked',
        'custom_topic_added',
        'custom_subject_added',
      ],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    subjectSlug: { type: String, default: '' },
    topicId: { type: Schema.Types.ObjectId, ref: 'Topic', default: null },
    xpEarned: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ActivityLogSchema.index({ userId: 1, createdAt: -1 });

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', ActivityLogSchema);
