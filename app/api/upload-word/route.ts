import { NextRequest, NextResponse } from "next/server";
import mammoth from "mammoth";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

function createSlug(text: string) {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, "a")
    .replace(/[èéẹẻẽêềếệểễ]/g, "e")
    .replace(/[ìíịỉĩ]/g, "i")
    .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, "o")
    .replace(/[ùúụủũưừứựửữ]/g, "u")
    .replace(/[ỳýỵỷỹ]/g, "y")
    .replace(/đ/g, "d")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

export async function POST(req: NextRequest) {
  try {
    // 1. Chỉ ADMIN và EDITOR mới được upload bài từ Word
    const actor = await requireRole(["ADMIN", "EDITOR"]);
    if (!actor) {
      return NextResponse.json(
        { error: "Bạn không có quyền tải lên bài viết." },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Chưa chọn file Word." },
        { status: 400 }
      );
    }

    // 2. Kiểm tra định dạng .docx và giới hạn dung lượng
    if (!file.name.toLowerCase().endsWith(".docx")) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ định dạng file .docx." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File quá lớn (tối đa 10MB)." },
        { status: 400 }
      );
    }

    // 3. Đọc nội dung file Word
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await mammoth.convertToHtml({ buffer });
    const htmlContent = result.value;

    const rawTextResult = await mammoth.extractRawText({ buffer });
    const lines = String(rawTextResult.value || "")
      .split("\n")
      .map((l: string) => l.trim())
      .filter((l: string) => l.length > 0);

    const title = lines[0] || file.name.replace(/\.docx$/i, "");
    const baseSlug = createSlug(title) || "bai-viet";
    const slug = `${baseSlug}-${Date.now().toString().slice(-6)}`;

    const rawExcerpt = lines.slice(1, 3).join(" ").trim();
    const excerpt = rawExcerpt
      ? rawExcerpt.length > 150
        ? `${rawExcerpt.substring(0, 150)}...`
        : rawExcerpt
      : null;

    // 4. Lưu vào Database
    const post = await prisma.post.create({
      data: {
        title,
        slug,
        content: htmlContent,
        excerpt,
        category: "Tản văn",
        authorId: actor.id
      },
    });

    return NextResponse.json({ success: true, slug: post.slug, post });
  } catch (error: any) {
    console.error("Lỗi upload file Word:", error);
    return NextResponse.json(
      { error: error.message || "Không thể xử lý file Word lúc này." },
      { status: 500 }
    );
  }
}  