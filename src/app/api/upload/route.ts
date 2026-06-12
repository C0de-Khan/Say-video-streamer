import { NextResponse } from "next/server";
import { VideoService } from "@/services/VideoService";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const title = formData.get("title") as string | null;
    const description = formData.get("description") as string | null;
    const tagsString = formData.get("tags") as string | null;

    if (!file || !title) {
      return NextResponse.json(
        { error: "File and title are required" },
        { status: 400 }
      );
    }

    const tags = tagsString
      ? tagsString.split(",").map((tag) => tag.trim())
      : [];

    const newVideo = await VideoService.uploadAndCreateVideo({
      file,
      title,
      description: description || "",
      tags,
    });

    return NextResponse.json(
      { message: "Upload successful", video: newVideo },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Upload API error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
