import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const actor = await requireRole(["ADMIN", "EDITOR"]);
    if (!actor) {
      return NextResponse.json(
        { error: "Bạn không có quyền đăng bài viết." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, slug, category, coverImage, showCover, excerpt, content } =
      body;

    if (!title || !slug || !content) {
      return NextResponse.json(
        { error: "Vui lòng nhập đủ Tiêu đề, Slug và Nội dung." },
        { status: 400 }
      );
    }

    const cleanSlug = String(slug).trim();
    const existingPost = await prisma.post.findUnique({
      where: { slug: cleanSlug },
    });

    if (existingPost) {
      return NextResponse.json(
        {
          error:
            "Đường dẫn (Slug) này đã được sử dụng. Vui lòng đổi tiêu đề khác.",
        },
        { status: 409 }
      );
    }

    const newPost = await prisma.post.create({
      data: {
        title: String(title).trim(),
        slug: cleanSlug,
        category: category || null,
        coverImage: coverImage || null,
        ...(typeof showCover === "boolean" ? { showCover } : {}),
        excerpt: excerpt || null,
        content,
        authorId: actor.id
      },
    });

    return NextResponse.json({ success: true, post: newPost }, { status: 201 });
  } catch (error) {
    console.error("Lỗi tạo bài viết:", error);
    return NextResponse.json(
      { error: "Có lỗi hệ thống khi lưu vào database." },
      { status: 500 }
    );
  }
}