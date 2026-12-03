import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IStudentProgress extends Document {
  teacher: mongoose.Types.ObjectId | string;
  learner: mongoose.Types.ObjectId | string;
  skill: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  bookingId?: string;
  groupSessionId?: string;
  sessionTitle: string;
  sessionDate: string;
  attendance: 'Present' | 'Absent' | 'Excused';
  topicsCovered: string[];
  skillsCompleted: string[];
  practicalPerformance: string;
  performanceScore: number;
  areasForImprovement: string[];
  teacherFeedback: string;
  nextGoals: string[];
  progressPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

const StudentProgressSchema = new Schema<IStudentProgress>(
  {
    teacher: { type: Schema.Types.Mixed, required: true },
    learner: { type: Schema.Types.Mixed, required: true },
    skill: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    bookingId: { type: String },
    groupSessionId: { type: String },
    sessionTitle: { type: String, required: true },
    sessionDate: { type: String, required: true },
    attendance: { type: String, enum: ['Present', 'Absent', 'Excused'], default: 'Present' },
    topicsCovered: [{ type: String }],
    skillsCompleted: [{ type: String }],
    practicalPerformance: { type: String, default: '' },
    performanceScore: { type: Number, default: 80 },
    areasForImprovement: [{ type: String }],
    teacherFeedback: { type: String, default: '' },
    nextGoals: [{ type: String }],
    progressPercent: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const StudentProgress: Model<IStudentProgress> = mongoose.model<IStudentProgress>(
  'StudentProgress',
  StudentProgressSchema
);
export default StudentProgress;
