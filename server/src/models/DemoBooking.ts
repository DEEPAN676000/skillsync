import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IDemoBooking extends Document {
  learner: mongoose.Types.ObjectId;
  teacher: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  scheduledDate: Date;
  timeSlot: string;
  status: 'requested' | 'accepted' | 'rejected' | 'rescheduled' | 'completed' | 'cancelled';
  suggestedTime?: string;
  rejectionReason?: string;
  meetingRoomId: string;
  meetingLink: string;
  learnerFeedback: 'pending' | 'enrolled' | 'not_interested';
  notes?: string;
  instructorNotes?: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DemoBookingSchema = new Schema<IDemoBooking>(
  {
    learner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    teacher: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
      default: '10:00 AM - 10:45 AM',
    },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'rejected', 'rescheduled', 'completed', 'cancelled'],
      default: 'requested',
      index: true,
    },
    suggestedTime: {
      type: String,
      default: '',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    meetingRoomId: {
      type: String,
      default: '',
    },
    meetingLink: {
      type: String,
      default: '',
    },
    learnerFeedback: {
      type: String,
      enum: ['pending', 'enrolled', 'not_interested'],
      default: 'pending',
    },
    notes: {
      type: String,
      default: '',
    },
    instructorNotes: {
      type: String,
      default: '',
    },
    completedAt: Date,
  },
  { timestamps: true }
);

// Compound index to ensure uniqueness for learner + course demos unless cancelled
DemoBookingSchema.index({ learner: 1, course: 1 });

export const DemoBooking: Model<IDemoBooking> =
  mongoose.models.DemoBooking || mongoose.model<IDemoBooking>('DemoBooking', DemoBookingSchema);

export default DemoBooking;
