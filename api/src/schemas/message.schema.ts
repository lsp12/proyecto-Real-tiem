import mongoose, { Schema, Document } from "mongoose";

export interface IMessageDocument extends Document {
  username: string;
  content: string;
  created_at: Date;
}

const messageSchema = new Schema<IMessageDocument>({
  username: {
    type: String,
    required: true,
    lowercase: true,
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000,
  },
  created_at: {
    type: Date,
    default: Date.now,
    expires: 60 * 60 * 24 * 30, // 30 days TTL
  },
});

export const MessageModel = mongoose.model<IMessageDocument>("Message", messageSchema);
