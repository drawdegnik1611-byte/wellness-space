import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const post = await prisma.post.findUnique({
      where: { id },
      include: { revisions: { orderBy: { savedAt: "desc" } } },
    });
    if (!post) {
      return NextResponse.json(
        { error: "Không tìm thấy bài viết." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, post });
  } catch {
    return NextResponse.json({ error: "Lỗi hệ thống." }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole(["ADMIN", "EDITOR"]);
    if (!actor) {
      return NextResponse.json(
        { error: "Bạn không có quyền chỉnh sửa bài viết." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const oldPost = await prisma.post.findUnique({ where: { id } });
    if (!oldPost) {
      return NextResponse.json(
        { error: "Không tìm thấy bài viết cần sửa." },
        { status: 404 }
      );
    }

    // Lưu bản cũ vào lịch sử chỉnh sửa (PostRevision)
    await prisma.postRevision.create({
      data: {
        postId: id,
        title: oldPost.title,
        content: oldPost.content,
      },
    });

    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        title: body.title,
        slug: body.slug,
        category: body.category,
        coverImage: body.coverImage,
        showCover: body.showCover,
        excerpt: body.excerpt,
        content: body.content,
      },
    });

    return NextResponse.json({ success: true, post: updatedPost });
  } catch (error) {
    console.error("Lỗi cập nhật bài viết:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật bài viết (có thể trùng Slug)." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole(["ADMIN", "EDITOR"]);
    if (!actor) {
      return NextResponse.json(
        { error: "Bạn không có quyền xóa bài viết." },
        { status: 403 }
      );
    }

    const { id } = await params;

    await prisma.$transaction(async (tx) => {
      await tx.postRevision.deleteMany({ where: { postId: id } });
      await tx.post.delete({ where: { id } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Lỗi xóa bài viết:", error);
    return NextResponse.json(
      { error: "Không thể xóa bài viết lúc này." },
      { status: 500 }
    );
  }
}