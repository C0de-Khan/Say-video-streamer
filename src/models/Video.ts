import mongoose from "mongoose";

const VideoSchema = new mongoose.Schema(
{
  title: String,

  slug: String,

  description: String,

  publicId: String,

  videoUrl: String,

  thumbnailUrl: String,

  duration: Number,

  views: Number,

  tags: [String]
},
{
  timestamps: true
});

export default mongoose.models.Video ||
mongoose.model("Video", VideoSchema);