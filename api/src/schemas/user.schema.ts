import mongoose, { Schema, Document } from "mongoose";

export interface IUserDocument extends Document {
  username: string;
  password: string;
  created_at: Date;
}

const userSchema = new Schema<IUserDocument>({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  created_at: {
    type: Date,
    default: Date.now,
    expires: 60 * 60 * 24 * 30, // 30 days TTL
  },
});

export const UserModel = mongoose.model<IUserDocument>("User", userSchema);
