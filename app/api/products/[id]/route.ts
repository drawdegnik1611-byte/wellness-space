import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json(
        { error: "Không tìm thấy sách" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, product });
  } catch {
    return NextResponse.json({ error: "Lỗi hệ thống" }, { status: 500 });
  }
}

// PATCH: Nhập thêm tồn kho (ADMIN & EDITOR đều dùng được, chỉ cho phép cộng số dương)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole(["ADMIN", "EDITOR"]);
    if (!actor) {
      return NextResponse.json(
        { error: "Bạn không có quyền nhập kho." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const addStock = parseInt(body.addStock, 10);

    if (!Number.isInteger(addStock) || addStock <= 0 || addStock > 10000) {
      return NextResponse.json(
        { error: "Số lượng nhập thêm phải là số nguyên dương hợp lệ." },
        { status: 400 }
      );
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        inStock: { increment: addStock },
      },
    });

    await logActivity({
      actor,
      action: "PRODUCT_RESTOCK",
      targetId: id,
      detail: `Nhập thêm +${addStock} cuốn "${updatedProduct.title}" (tồn kho mới: ${updatedProduct.inStock})`,
    });

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.error("Lỗi nhập kho:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật tồn kho lúc này." },
      { status: 500 }
    );
  }
}

// PUT: Chỉnh sửa giá, chiết khấu, thông tin sách -> CHỈ ADMIN
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole(["ADMIN"]);
    if (!admin) {
      return NextResponse.json(
        {
          error:
            "Chỉ Quản trị viên (ADMIN) mới được chỉnh sửa thông tin và giá sách.",
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        title: body.title,
        slug: body.slug,
        sku: body.sku,
        category: body.category,
        price: Math.max(0, parseInt(body.price, 10) || 0),
        discount: Math.min(100, Math.max(0, parseInt(body.discount, 10) || 0)),
        inStock: Math.max(0, parseInt(body.inStock, 10) || 0),
        coverImage: body.coverImage,
        description: body.description,
      },
    });

    await logActivity({
      actor: admin,
      action: "PRODUCT_MANAGE",
      targetId: id,
      detail: `Cập nhật sách "${updatedProduct.title}" (SKU: ${updatedProduct.sku}, giá: ${updatedProduct.price.toLocaleString("vi-VN")}đ, giảm: ${updatedProduct.discount || 0}%, tồn: ${updatedProduct.inStock})`,
    });

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error) {
    console.error("Lỗi cập nhật sách:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật sách." },
      { status: 500 }
    );
  }
}

// DELETE: Xóa sách vĩnh viễn -> CHỈ ADMIN
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole(["ADMIN"]);
    if (!admin) {
      return NextResponse.json(
        { error: "Chỉ Quản trị viên (ADMIN) mới được xóa sách." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const deletedProduct = await prisma.product.delete({ where: { id } });

    await logActivity({
      actor: admin,
      action: "PRODUCT_MANAGE",
      targetId: id,
      detail: `Xóa sách "${deletedProduct.title}" (SKU: ${deletedProduct.sku})`,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Không thể xóa sách (sách có thể đang nằm trong đơn hàng cũ)." },
      { status: 500 }
    );
  }
}