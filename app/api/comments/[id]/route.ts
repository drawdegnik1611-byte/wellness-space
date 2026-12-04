import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { moderateComment } from "@/lib/moderation";
import { logActivity } from "@/lib/audit";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để chỉnh sửa bình luận." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.postComment.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy bình luận." },
        { status: 404 }
      );
    }

    // Chỉ chính chủ mới được sửa nội dung bình luận của mình
    if (existing.userId !== user.id) {
      return NextResponse.json(
        { error: "Bạn chỉ có thể chỉnh sửa bình luận của chính mình." },
        { status: 403 }
      );
    }

    const check = moderateComment(body.content, user.role);
    if (!check.ok) {
      return NextResponse.json({ error: check.reason }, { status: 400 });
    }

    const updated = await prisma.postComment.update({
      where: { id },
      data: {
        content: check.cleaned,
        isEdited: true,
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

    return NextResponse.json({ success: true, comment: updated });
  } catch (error) {
    console.error("Lỗi sửa bình luận:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật bình luận lúc này." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để thực hiện thao tác này." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const existing = await prisma.postComment.findUnique({
      where: { id },
      include: {
        post: { select: { title: true } },
        user: { select: { name: true, displayName: true, email: true } },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Bình luận không tồn tại hoặc đã bị xóa." },
        { status: 404 }
      );
    }

    const isOwner = existing.userId === user.id;
    const isModerator = user.role === "ADMIN" || user.role === "EDITOR";

    if (!isOwner && !isModerator) {
      return NextResponse.json(
        { error: "Bạn không có quyền xóa bình luận này." },
        { status: 403 }
      );
    }

    await prisma.postComment.delete({ where: { id } });

    // Nếu Admin / Editor xóa bình luận của người khác -> lưu nhật ký kiểm duyệt
    if (!isOwner && isModerator) {
      const targetAuthor =
        existing.user.displayName || existing.user.name || existing.user.email;
      const snippet =
        existing.content.length > 80
          ? `${existing.content.slice(0, 80)}...`
          : existing.content;

      await logActivity({
        actor: user,
        action: "COMMENT_MODERATE",
        targetId: existing.postId,
        detail: `Xóa bình luận của ${targetAuthor} trong bài "${existing.post.title}": "${snippet}"`,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Lỗi xóa bình luận:", error);
    return NextResponse.json(
      { error: "Không thể xóa bình luận lúc này." },
      { status: 500 }
    );
  }
}