import Video, { IVideo } from "@/models/Video";
import { connectDB } from "@/lib/mongodb";

export class VideoRepository {
  static async findAll(
    limit: number = 20,
    skip: number = 0
  ): Promise<IVideo[]> {
    await connectDB();
    return Video.find().sort({ createdAt: -1 }).skip(skip).limit(limit).exec();
  }

  static async findBySlug(slug: string): Promise<IVideo | null> {
    await connectDB();
    return Video.findOne({ slug }).exec();
  }

  static async create(videoData: Partial<IVideo>): Promise<IVideo> {
    await connectDB();
    const newVideo = new Video(videoData);
    return newVideo.save();
  }

  static async incrementViews(slug: string): Promise<IVideo | null> {
    await connectDB();
    return Video.findOneAndUpdate(
      { slug },
      { $inc: { views: 1 } },
      { new: true }
    ).exec();
  }

  static async updateBySlug(
    slug: string,
    data: Partial<Pick<IVideo, "title" | "description" | "tags" | "type">>
  ): Promise<IVideo | null> {
    await connectDB();
    return Video.findOneAndUpdate({ slug }, { $set: data }, { new: true }).exec();
  }

  static async deleteBySlug(slug: string): Promise<IVideo | null> {
    await connectDB();
    return Video.findOneAndDelete({ slug }).exec();
  }

  static async search(query: string): Promise<IVideo[]> {
    await connectDB();
    return Video.find({
      $or: [
        { title: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ],
    })
      .sort({ createdAt: -1 })
      .exec();
  }

  // ── Shorts ──────────────────────────────────────────────────────────────

  static async findShorts(
    limit: number = 20,
    skip: number = 0
  ): Promise<IVideo[]> {
    await connectDB();
    return Video.find({ type: "short" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  static async findShortBySlug(slug: string): Promise<IVideo | null> {
    await connectDB();
    return Video.findOne({ slug, type: "short" }).exec();
  }
}