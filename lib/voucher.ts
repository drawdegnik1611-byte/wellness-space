export interface VoucherRecord {
    id: string;
    code: string;
    discountType: string;
    discountValue: number;
    minOrderValue: number;
    maxDiscount: number | null;
    usageLimit: number | null;
    usedCount: number;
    applicableSkus: string | null;
    expiresAt: Date | null;
    isActive: boolean;
  }
  
  export interface VoucherCartItem {
    sku?: string | null;
    price: number;
    quantity: number;
  }
  
  export function parseSkuList(raw: string | null | undefined): string[] {
    if (!raw) return [];
    return Array.from(
      new Set(
        raw
          .split(";")
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      )
    );
  }
  
  export function evaluateVoucher(
    voucher: VoucherRecord | null,
    subTotal: number,
    items?: VoucherCartItem[]
  ) {
    if (!voucher) {
      return { valid: false as const, error: "Mã giảm giá không tồn tại." };
    }
  
    if (!voucher.isActive) {
      return {
        valid: false as const,
        error: "Mã giảm giá này hiện đang tạm khóa.",
      };
    }
  
    if (voucher.expiresAt && new Date(voucher.expiresAt).getTime() < Date.now()) {
      return { valid: false as const, error: "Mã giảm giá đã hết hạn sử dụng." };
    }
  
    if (voucher.usageLimit !== null && voucher.usedCount >= voucher.usageLimit) {
      return {
        valid: false as const,
        error: "Mã giảm giá đã hết lượt sử dụng.",
      };
    }
  
    const allowedSkus = parseSkuList(voucher.applicableSkus);
    let eligibleSubTotal = Math.max(0, Math.round(subTotal));
  
    // Kiểm tra điều kiện mã sản phẩm áp dụng (nếu không phải Toàn bộ sản phẩm)
    if (allowedSkus.length > 0) {
      const matchedItems = (items || []).filter(
        (item) =>
          item.sku && allowedSkus.includes(item.sku.trim().toUpperCase())
      );
  
      if (matchedItems.length === 0) {
        return {
          valid: false as const,
          error: `Mã này chỉ áp dụng cho sản phẩm có mã: ${allowedSkus.join(", ")}.`,
        };
      }
  
      eligibleSubTotal = matchedItems.reduce(
        (sum, item) => sum + Math.round(item.price * item.quantity),
        0
      );
    }
  
    if (eligibleSubTotal < voucher.minOrderValue) {
      return {
        valid: false as const,
        error:
          allowedSkus.length > 0
            ? `Tổng giá trị các sản phẩm áp dụng mã cần từ ${voucher.minOrderValue.toLocaleString("vi-VN")}đ trở lên.`
            : `Mã này áp dụng cho đơn từ ${voucher.minOrderValue.toLocaleString("vi-VN")}đ trở lên.`,
      };
    }
  
    let discountAmount = 0;
    if (voucher.discountType === "PERCENT") {
      discountAmount = Math.round(
        (eligibleSubTotal * voucher.discountValue) / 100
      );
      if (voucher.maxDiscount !== null && discountAmount > voucher.maxDiscount) {
        discountAmount = voucher.maxDiscount;
      }
    } else {
      discountAmount = voucher.discountValue;
    }
  
    discountAmount = Math.min(discountAmount, eligibleSubTotal);
  
    return {
      valid: true as const,
      discountAmount,
      code: voucher.code,
    };
  }