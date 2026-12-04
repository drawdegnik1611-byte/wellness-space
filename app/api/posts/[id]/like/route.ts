import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để để lại dấu chân mèo." },
        { status: 401 }
      );
    }

    const { id: postId } = await params;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json(
        { error: "Không tìm thấy bài viết." },
        { status: 404 }
      );
    }

    const existing = await prisma.postLike.findUnique({
      where: { postId_userId: { postId, userId: user.id } },
    });

    let liked = false;

    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
      liked = false;
    } else {
      await prisma.postLike.create({
        data: { postId, userId: user.id },
      });
      liked = true;
    }

    const likeCount = await prisma.postLike.count({ where: { postId } });

    return NextResponse.json({ success: true, liked, likeCount });
  } catch (error) {
    console.error("Lỗi tương tác dấu chân mèo:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật tương tác lúc này." },
      { status: 500 }
    );
  }
}