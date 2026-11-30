"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/store/useCartStore";
import { useCelestial } from "@/components/providers/CelestialProvider";
import CelestialPageHeader from "@/components/ui/CelestialPageHeader";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";
import type { CheckoutFormData, LocationOption } from "@/components/checkout/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { playChime } = useCelestial();
  const { items, getTotalPrice, clearCart, appliedVoucher, discountAmount } =
    useCartStore();

  const [isMounted, setIsMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isOrderSuccess, setIsOrderSuccess] = useState(false);
  const [error, setError] = useState("");
  const isSubmittingRef = useRef(false);

  const [formData, setFormData] = useState<CheckoutFormData>({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    cityCode: "",
    city: "",
    districtCode: "",
    district: "",
    wardCode: "",
    ward: "",
    street: "",
    addressType: "HOME",
    paymentMethod: "QR",
    note: "",
  });

  const [provinces, setProvinces] = useState<LocationOption[]>([]);
  const [districts, setDistricts] = useState<LocationOption[]>([]);
  const [wards, setWards] = useState<LocationOption[]>([]);

  const [shippingFee, setShippingFee] = useState(0);
  const [shippingTime, setShippingTime] = useState("");

  const updateShippingByCity = (cityName: string) => {
    if (cityName.includes("Hồ Chí Minh")) {
      setShippingFee(20000);
      setShippingTime("1 - 2 ngày làm việc");
    } else if (cityName) {
      setShippingFee(35000);
      setShippingTime("3 - 5 ngày làm việc");
    } else {
      setShippingFee(0);
      setShippingTime("");
    }
  };

  useEffect(() => {
    setIsMounted(true);

    const savedAddress = localStorage.getItem("wellness_address");
    if (savedAddress) {
      try {
        const parsed = JSON.parse(savedAddress);
        setFormData((prev) => ({ ...prev, ...parsed }));
        if (parsed.city) updateShippingByCity(parsed.city);
        if (parsed.cityCode) {
          fetch(`https://provinces.open-api.vn/api/p/${parsed.cityCode}?depth=2`)
            .then((res) => res.json())
            .then((data) => setDistricts(data.districts || []))
            .catch(() => {});
        }
        if (parsed.districtCode) {
          fetch(`https://provinces.open-api.vn/api/d/${parsed.districtCode}?depth=2`)
            .then((res) => res.json())
            .then((data) => setWards(data.wards || []))
            .catch(() => {});
        }
      } catch {}
    }

    fetch("/api/auth/check")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user) {
          setIsLoggedIn(true);
          setFormData((prev) => ({
            ...prev,
            customerName: data.user.name || prev.customerName,
            customerEmail: data.user.email || prev.customerEmail,
          }));
        }
      })
      .catch(() => {});

    fetch("https://provinces.open-api.vn/api/p/")
      .then((res) => res.json())
      .then((data) => setProvinces(data))
      .catch(console.error);
  }, []);

  const handleCityChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    const selected = provinces.find((p) => String(p.code) === String(code));
    const name = selected ? selected.name : "";

    setFormData((prev) => ({
      ...prev,
      cityCode: code,
      city: name,
      districtCode: "",
      district: "",
      wardCode: "",
      ward: "",
    }));
    setDistricts([]);
    setWards([]);
    updateShippingByCity(name);

    if (!code) return;
    const res = await fetch(`https://provinces.open-api.vn/api/p/${code}?depth=2`);
    const data = await res.json();
    setDistricts(data.districts || []);
  };

  const handleDistrictChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    const selected = districts.find((d) => String(d.code) === String(code));
    const name = selected ? selected.name : "";

    setFormData((prev) => ({
      ...prev,
      districtCode: code,
      district: name,
      wardCode: "",
      ward: "",
    }));
    setWards([]);

    if (!code) return;
    const res = await fetch(`https://provinces.open-api.vn/api/d/${code}?depth=2`);
    const data = await res.json();
    setWards(data.wards || []);
  };

  const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value;
    const selected = wards.find((w) => String(w.code) === String(code));
    setFormData((prev) => ({
      ...prev,
      wardCode: code,
      ward: selected ? selected.name : "",
    }));
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!formData.city || !formData.district || !formData.ward) {
      setError("Vui lòng chọn đầy đủ Tỉnh/Thành, Quận/Huyện, Phường/Xã.");
      setIsLoading(false);
      return;
    }

    const streetTrim = formData.street.trim();
    if (streetTrim.length < 8 || !streetTrim.includes(" ") || !/\d/.test(streetTrim)) {
      setError("Địa chỉ chưa rõ ràng. Vui lòng nhập chi tiết số nhà và tên đường (VD: Số 12 Lê Lợi).");
      setIsLoading(false);
      return;
    }

    localStorage.setItem(
      "wellness_address",
      JSON.stringify({
        customerPhone: formData.customerPhone,
        cityCode: formData.cityCode,
        city: formData.city,
        districtCode: formData.districtCode,
        district: formData.district,
        wardCode: formData.wardCode,
        ward: formData.ward,
        street: formData.street,
        addressType: formData.addressType,
        note: formData.note,
      })
    );

    const typeLabel = formData.addressType === "COMPANY" ? "[Công ty]" : "[Nhà riêng]";
    const addressParts = [formData.street];
    if (formData.ward && !formData.street.includes(formData.ward)) addressParts.push(formData.ward);
    if (formData.district && !formData.street.includes(formData.district)) addressParts.push(formData.district);
    if (formData.city && !formData.street.includes(formData.city)) addressParts.push(formData.city);
    const fullAddress = `${typeLabel} ${addressParts.join(", ")}`;

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          address: fullAddress,
          city: formData.city,
          voucherCode: appliedVoucher,
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
            price: Math.round(item.price * (1 - item.discount / 100)),
          })),
        }),
      });

      const rawText = await res.text();
      let data: { orderId?: string; error?: string };
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error("API gặp sự cố xử lý! Hãy mở Terminal của VS Code để xem chi tiết.");
      }

      if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra khi tạo đơn hàng.");

      playChime(5);
      isSubmittingRef.current = true;
      setIsOrderSuccess(true);
      clearCart();
      router.push(`/checkout/success/${data.orderId}`);
    } catch (err: any) {
      setError(err.message || "Không thể kết nối đến máy chủ.");
      setIsLoading(false);
    }
  };

  if (!isMounted) {
    return (
      <main className="flex min-h-screen items-center justify-center pt-28">
        <span className="font-serif text-lg italic" style={{ color: "var(--accent-ink)" }}>
          ✦ Đang chuẩn bị trang thanh toán...
        </span>
      </main>
    );
  }

  if (isOrderSuccess || isSubmittingRef.current) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div
          className="rounded-[2.25rem] p-10 text-center backdrop-blur-xl"
          style={{
            background: "var(--surface-glass-strong)",
            border: "1px solid var(--border-strong)",
            boxShadow: "var(--shadow-elevated)",
          }}
        >
          <div
            className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: "var(--gold-primary)", borderTopColor: "transparent" }}
          />
          <h2 className="font-serif text-2xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Đang khởi tạo đơn hàng & mã QR...
          </h2>
          <p className="mt-2 font-sans text-sm font-light" style={{ color: "var(--text-secondary)" }}>
            Vui lòng đợi trong giây lát.
          </p>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 pt-28 pb-20">
        <div className="celestial-card max-w-md rounded-[2.25rem] p-10 text-center">
          <h2 className="mb-2 font-serif text-3xl font-semibold" style={{ color: "var(--text-primary)" }}>
            Giỏ hàng đang trống
          </h2>
          <p className="mb-7 font-sans text-sm font-light" style={{ color: "var(--text-secondary)" }}>
            Vui lòng chọn ấn phẩm từ Tủ sách trước khi tiến hành thanh toán.
          </p>
          <Link
            href="/tu-sach"
            className="btn-gold inline-block rounded-full px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em]"
          >
            ✦ Quay lại Tủ sách
          </Link>
        </div>
      </main>
    );
  }

  const totalPrice = Math.round(getTotalPrice());
  const safeDiscount = Math.round(discountAmount || 0);
  const finalTotal = Math.max(0, totalPrice + shippingFee - safeDiscount);

  return (
    <main className="min-h-screen pb-28">
      <CelestialPageHeader
        eyebrow="Hoàn Tất Đơn Sách"
        title="Thanh Toán &"
        highlight="Giao Hàng"
        description="Điền thông tin nhận hàng để Cosmic Cat gói ghém cẩn thận những ấn phẩm bạn đã chọn."
      />

      <section className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="flex-1">
            <CheckoutForm
              formData={formData}
              setFormData={setFormData}
              isLoggedIn={isLoggedIn}
              error={error}
              provinces={provinces}
              districts={districts}
              wards={wards}
              onCityChange={handleCityChange}
              onDistrictChange={handleDistrictChange}
              onWardChange={handleWardChange}
              onSubmit={handleCheckout}
            />
          </div>

          <CheckoutSummary
            items={items}
            totalPrice={totalPrice}
            shippingFee={shippingFee}
            shippingTime={shippingTime}
            discountAmount={safeDiscount}
            finalTotal={finalTotal}
            isLoading={isLoading}
          />
        </div>
      </section>
    </main>
  );
}