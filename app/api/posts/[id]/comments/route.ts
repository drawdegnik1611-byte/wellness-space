import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { moderateComment } from "@/lib/moderation";

const USER_COOLDOWN_MS = 15 * 1000; // 15 giây giữa 2 lần bình luận

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;

    const comments = await prisma.postComment.findMany({
      where: { postId },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            displayName: true,
            avatar: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, comments });
  } catch (error) {
    console.error("Lỗi tải bình luận:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách bình luận." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để tham gia bình luận." },
        { status: 401 }
      );
    }

    const { id: postId } = await params;
    const body = await req.json();

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json(
        { error: "Bài viết không tồn tại." },
        { status: 404 }
      );
    }

    // 1. Lọc spam & ngôn từ nhạy cảm
    const check = moderateComment(body.content, user.role);
    if (!check.ok) {
      return NextResponse.json({ error: check.reason }, { status: 400 });
    }

    // 2. Chống spam tốc độ & nội dung trùng (kiểm tra trực tiếp qua DB)
    const isStaff = user.role === "ADMIN" || user.role === "EDITOR";
    if (!isStaff) {
      const lastComment = await prisma.postComment.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        select: { postId: true, content: true, createdAt: true },
      });

      if (lastComment) {
        const elapsed = Date.now() - lastComment.createdAt.getTime();
        if (elapsed < USER_COOLDOWN_MS) {
          const waitSec = Math.ceil((USER_COOLDOWN_MS - elapsed) / 1000);
          return NextResponse.json(
            {
              error: `Bạn gửi hơi nhanh, vui lòng đợi ${waitSec} giây rồi bình luận tiếp nhé.`,
            },
            { status: 429 }
          );
        }

        if (
          lastComment.postId === postId &&
          lastComment.content.trim().toLowerCase() ===
            check.cleaned.toLowerCase()
        ) {
          return NextResponse.json(
            { error: "Bạn vừa đăng một bình luận có nội dung giống hệt rồi." },
            { status: 400 }
          );
        }
      }
    }

    // 3. Lưu bình luận mới
    const newComment = await prisma.postComment.create({
      data: {
        postId,
        userId: user.id,
        content: check.cleaned,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            displayName: true,
            avatar: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json(
      { success: true, comment: newComment },
      { status: 201 }
    );
  } catch (error) {
    console.error("Lỗi tạo bình luận:", error);
    return NextResponse.json(
      { error: "Không thể gửi bình luận lúc này." },
      { status: 500 }
    );
  }
}