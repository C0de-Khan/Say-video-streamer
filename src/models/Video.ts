import mongoose, { Document, Model, Schema } from "mongoose";

export interface IVideo extends Document {
  title: string;
  slug: string;
  description: string;
  publicId: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number;
  views: number;
  tags: string[];
  type: "short" | "long";
  createdAt: Date;
  updatedAt: Date;
}

const VideoSchema: Schema<IVideo> = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: "" },
    publicId: { type: String, required: true },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String, required: true },
    duration: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    tags: [{ type: String }],
    type: { type: String, enum: ["short", "long"], default: "long" },
  },
  {
    timestamps: true,
  }
);

// We need to check if the model already exists to prevent error during Next.js hot-reloading
const Video: Model<IVideo> =
  mongoose.models.Video || mongoose.model<IVideo>("Video", VideoSchema);

export default Video;