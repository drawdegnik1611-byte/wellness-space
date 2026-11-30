import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const actor = await requireRole(["ADMIN", "EDITOR"]);
    if (!actor) {
      return NextResponse.json(
        { error: "Bạn không có quyền thêm sách mới." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      title,
      slug,
      sku,
      category,
      price,
      discount,
      inStock,
      coverImage,
      description,
    } = body;

    if (!title || !slug || !sku) {
      return NextResponse.json(
        { error: "Thiếu thông tin bắt buộc (Tên sách, Slug, Mã SKU)." },
        { status: 400 }
      );
    }

    const parsedPrice = Math.max(0, parseInt(price, 10) || 0);
    const parsedStock = Math.max(0, parseInt(inStock, 10) || 0);
    // Chỉ ADMIN mới được thiết lập chiết khấu khi tạo sách
    const parsedDiscount =
      actor.role === "ADMIN"
        ? Math.min(100, Math.max(0, parseInt(discount, 10) || 0))
        : 0;

    const newProduct = await prisma.product.create({
      data: {
        title: String(title).trim(),
        slug: String(slug).trim(),
        sku: String(sku).trim(),
        category: category || "Tủ sách",
        price: parsedPrice,
        discount: parsedDiscount,
        inStock: parsedStock,
        coverImage: coverImage || null,
        description: description || "",
      },
    });

    await logActivity({
      actor,
      action: "PRODUCT_MANAGE",
      targetId: newProduct.id,
      detail: `Thêm sách mới "${newProduct.title}" (SKU: ${newProduct.sku}, giá: ${newProduct.price.toLocaleString("vi-VN")}đ, giảm: ${newProduct.discount || 0}%, tồn ban đầu: ${newProduct.inStock})`,
    });

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    console.error("Lỗi tạo sách:", error);
    return NextResponse.json(
      { error: "Lỗi hệ thống hoặc trùng mã SKU / Slug." },
      { status: 500 }
    );
  }
}