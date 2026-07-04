import { NextResponse } from "next/server";
import { VideoService } from "@/services/VideoService";
import { DeleteService } from "@/services/DeleteService";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    const video = await VideoService.getShortBySlug(slug);

    if (!video) {
      return NextResponse.json({ error: "Short not found" }, { status: 404 });
    }

    return NextResponse.json({ video }, { status: 200 });
  } catch (error: unknown) {
    console.error("GET /api/videos/shorts/[slug] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    // Verify it is actually a short before mutating
    const existing = await VideoService.getShortBySlug(slug);
    if (!existing) {
      return NextResponse.json({ error: "Short not found" }, { status: 404 });
    }

    const body = await request.json();
    const { title, description, tags } = body;

    const updates: Record<string, unknown> = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (tags !== undefined) updates.tags = tags;
    // Never allow changing type via this endpoint
    updates.type = "short";

    if (Object.keys(updates).length === 1) {
      // Only type key was set — nothing to update
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const updated = await VideoService.updateVideo(slug, updates as Parameters<typeof VideoService.updateVideo>[1]);

    return NextResponse.json({ video: updated }, { status: 200 });
  } catch (error: unknown) {
    console.error("PATCH /api/videos/shorts/[slug] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    const existing = await VideoService.getShortBySlug(slug);
    if (!existing) {
      return NextResponse.json({ error: "Short not found" }, { status: 404 });
    }

    const deleted = await DeleteService.deleteVideo(slug);

    if (!deleted) {
      return NextResponse.json({ error: "Short not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Short deleted successfully" }, { status: 200 });
  } catch (error: unknown) {
    console.error("DELETE /api/videos/shorts/[slug] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
