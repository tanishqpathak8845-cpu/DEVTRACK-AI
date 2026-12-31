import mongoose, { Schema, Document } from 'mongoose';

export interface ISubject extends Document {
  slug: string;
  name: string;
  shortName: string;
  category:
    | 'Programming Languages'
    | 'Web Development'
    | 'DSA & Problem Solving'
    | 'Core CS'
    | 'Artificial Intelligence'
    | 'Engineering & Cloud'
    | 'Career & Fundamentals'
    | 'Custom';
  description: string;
  icon: string;
  color: string;
  order: number;
  isCustom: boolean;
  ownerId: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const SubjectSchema = new Schema<ISubject>(
  {
    slug: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    shortName: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Programming Languages',
        'Web Development',
        'DSA & Problem Solving',
        'Core CS',
        'Artificial Intelligence',
        'Engineering & Cloud',
        'Career & Fundamentals',
        'Custom',
      ],
      required: true,
    },
    description: { type: String, required: true },
    icon: { type: String, default: 'BookOpen' },
    color: { type: String, default: '#8b5cf6' },
    order: { type: Number, default: 0 },
    isCustom: { type: Boolean, default: false },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  },
  { timestamps: true }
);

SubjectSchema.index({ slug: 1, ownerId: 1 }, { unique: true });

export const Subject = mongoose.model<ISubject>('Subject', SubjectSchema);
