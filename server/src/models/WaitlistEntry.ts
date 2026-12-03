import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IWaitlistEntry extends Document {
  targetType: 'slot' | 'group';
  teacher: mongoose.Types.ObjectId | string;
  learner: mongoose.Types.ObjectId | string;
  skill: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  scheduledDate: string;
  startTime: string;
  endTime: string;
  timeSlot: string;
  groupClassId?: string;
  position: number;
  status: 'Waiting' | 'Offered' | 'Accepted' | 'Declined' | 'Expired';
  offeredAt?: Date;
  offerDeadline?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WaitlistEntrySchema = new Schema<IWaitlistEntry>(
  {
    targetType: { type: String, enum: ['slot', 'group'], required: true },
    teacher: { type: Schema.Types.Mixed, required: true },
    learner: { type: Schema.Types.Mixed, required: true },
    skill: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    scheduledDate: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    timeSlot: { type: String, required: true },
    groupClassId: { type: String },
    position: { type: Number, required: true, default: 1 },
    status: {
      type: String,
      enum: ['Waiting', 'Offered', 'Accepted', 'Declined', 'Expired'],
      default: 'Waiting',
    },
    offeredAt: { type: Date },
    offerDeadline: { type: Date },
  },
  { timestamps: true }
);

const WaitlistEntry: Model<IWaitlistEntry> = mongoose.model<IWaitlistEntry>(
  'WaitlistEntry',
  WaitlistEntrySchema
);
export default WaitlistEntry;
