import cloudinary from "@/lib/cloudinary";
import { UploadApiResponse } from "cloudinary";

export class UploadService {
  /**
   * Uploads a file buffer to Cloudinary
   * @param fileBuffer The buffer of the file to upload
   * @param folder The folder in Cloudinary to upload to
   * @param resourceType The type of resource ('video', 'image', 'raw', 'auto')
   * @returns The Cloudinary upload response
   */
  static async uploadBuffer(
    fileBuffer: Buffer,
    folder: string = "say-video-streamer",
    resourceType: "video" | "image" | "raw" | "auto" = "auto"
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: resourceType,
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else if (result) {
            resolve(result);
          } else {
            reject(new Error("Unknown error during Cloudinary upload"));
          }
        }
      );

      uploadStream.end(fileBuffer);
    });
  }

  /**
   * Uploads a File object (from FormData) to Cloudinary
   */
  static async uploadFile(
    file: File,
    folder: string = "say-video-streamer",
    resourceType: "video" | "image" | "raw" | "auto" = "auto"
  ): Promise<UploadApiResponse> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return this.uploadBuffer(buffer, folder, resourceType);
  }
}
