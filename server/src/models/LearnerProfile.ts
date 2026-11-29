import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ILearnerProfile extends Document {
  user: mongoose.Types.ObjectId;
  interests: string[];
  learningGoals: string[];
  savedCourses: mongoose.Types.ObjectId[];
  savedVideos: mongoose.Types.ObjectId[];
  savedTeachers: mongoose.Types.ObjectId[];
  bio: string;

  // Detailed Learner Registration Details (Module 3)
  phone?: string;
  location?: string;
  educationalBackground?: string;
  currentProfession?: string;
  skillsInterestedIn?: string[];
  currentSkillLevel?: 'beginner' | 'intermediate' | 'advanced';
  preferredLearningMode?: 'online' | 'offline' | 'both';
  preferredLanguages?: string[];
  availableDays?: string[];
  availableTimings?: string;
}

const LearnerProfileSchema = new Schema<ILearnerProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    interests: {
      type: [String],
      default: [],
    },
    learningGoals: {
      type: [String],
      default: [],
    },
    savedCourses: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Course',
      },
    ],
    savedVideos: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Video',
      },
    ],
    savedTeachers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    bio: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '',
    },
    location: {
      type: String,
      default: '',
    },
    educationalBackground: {
      type: String,
      default: '',
    },
    currentProfession: {
      type: String,
      default: '',
    },
    skillsInterestedIn: {
      type: [String],
      default: [],
    },
    currentSkillLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    preferredLearningMode: {
      type: String,
      enum: ['online', 'offline', 'both'],
      default: 'online',
    },
    preferredLanguages: {
      type: [String],
      default: ['English'],
    },
    availableDays: {
      type: [String],
      default: ['Monday', 'Wednesday', 'Friday'],
    },
    availableTimings: {
      type: String,
      default: 'Evening (6:00 PM - 9:00 PM)',
    },
  },
  { timestamps: true }
);

export const LearnerProfile: Model<ILearnerProfile> =
  mongoose.models.LearnerProfile ||
  mongoose.model<ILearnerProfile>('LearnerProfile', LearnerProfileSchema);
export default LearnerProfile;
