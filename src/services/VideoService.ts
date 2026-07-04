import { VideoRepository } from "@/repositories/VideoRepository";
import { UploadService } from "./UploadService";
import { DeleteService } from "./DeleteService";
import { generateSlug } from "@/lib/slug";
import { IVideo } from "@/models/Video";

interface UploadVideoData {
  title: string;
  description?: string;
  tags?: string[];
  file: File;
}

export class VideoService {
  static async uploadAndCreateVideo(data: UploadVideoData): Promise<IVideo> {
    const { title, description, tags, file } = data;

    // 1. Upload file to Cloudinary
    const uploadResult = await UploadService.uploadFile(
      file,
      "say-video-streamer",
      "video"
    );

    // 2. Generate unique slug
    const slug = generateSlug(title);

    // 3. Extract relevant data from Cloudinary response
    const videoUrl = uploadResult.secure_url;
    const publicId = uploadResult.public_id;
    const duration = uploadResult.duration || 0;
    const width = uploadResult.width || 0;
    const height = uploadResult.height || 0;
    
    // Classify video type (short vs long)
    // Short: duration <= 60s AND aspect ratio is vertical or square (width <= height)
    const isShort = duration <= 60 && width <= height;
    const type = isShort ? "short" : "long";
    
    // Cloudinary can generate thumbnails by appending .jpg to the video URL
    // We replace the file extension (.mp4, .webm, etc) with .jpg
    const thumbnailUrl = videoUrl.replace(/\.[^/.]+$/, ".jpg");

    // 4. Save to Database
    const newVideo = await VideoRepository.create({
      title,
      slug,
      description: description || "",
      tags: tags || [],
      videoUrl,
      thumbnailUrl,
      publicId,
      duration,
      type,
      views: 0,
    });

    return newVideo;
  }

  static async getAllVideos(limit?: number, skip?: number) {
    return VideoRepository.findAll(limit, skip);
  }

  static async getVideoBySlug(slug: string) {
    return VideoRepository.findBySlug(slug);
  }

  static async incrementVideoViews(slug: string) {
    return VideoRepository.incrementViews(slug);
  }

  static async updateVideo(
    slug: string,
    data: Parameters<typeof VideoRepository.updateBySlug>[1]
  ) {
    return VideoRepository.updateBySlug(slug, data);
  }

  static async deleteVideo(slug: string) {
    return DeleteService.deleteVideo(slug);
  }

  static async searchVideos(query: string) {
    return VideoRepository.search(query);
  }

  // ── Shorts ──────────────────────────────────────────────────────────────

  static async getShorts(limit?: number, skip?: number) {
    return VideoRepository.findShorts(limit, skip);
  }

  static async getShortBySlug(slug: string) {
    return VideoRepository.findShortBySlug(slug);
  }
}
