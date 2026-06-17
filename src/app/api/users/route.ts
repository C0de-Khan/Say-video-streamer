import { NextResponse } from "next/server";
import { UserService } from "@/services/UserService";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit")
      ? parseInt(searchParams.get("limit") as string, 10)
      : 20;
    const skip = searchParams.get("skip")
      ? parseInt(searchParams.get("skip") as string, 10)
      : 0;

    const users = await UserService.getAllUsers(limit, skip);

    return NextResponse.json({ users }, { status: 200 });
  } catch (error: any) {
    console.error("GET /api/users error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, role, avatarUrl, provider } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: "name và email là bắt buộc" },
        { status: 400 }
      );
    }

    const user = await UserService.createUser({
      name,
      email,
      password,
      role: role ?? "user",
      avatarUrl,
      provider: provider ?? "credentials",
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error: any) {
    if (error.code === "DUPLICATE_EMAIL") {
      return NextResponse.json(
        { error: "Email đã tồn tại" },
        { status: 409 }
      );
    }
    console.error("POST /api/users error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
