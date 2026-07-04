import cloudinary from "@/lib/cloudinary";
import { IVideo } from "@/models/Video";
import { VideoRepository } from "@/repositories/VideoRepository";

export class DeleteService {
  static async deleteVideo(slug: string): Promise<IVideo | null> {
    const video = await VideoRepository.findBySlug(slug);

    if (!video) {
      return null;
    }

    await cloudinary.uploader.destroy(video.publicId, {
      resource_type: "video",
      invalidate: true,
    });

    return VideoRepository.deleteBySlug(slug);
  }
}