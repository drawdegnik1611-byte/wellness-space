export interface CheckoutFormData {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    cityCode: string;
    city: string;
    districtCode: string;
    district: string;
    wardCode: string;
    ward: string;
    street: string;
    addressType: "HOME" | "COMPANY";
    paymentMethod: "QR" | "COD";
    note: string;
  }
  
  export interface LocationOption {
    code: number | string;
    name: string;
  }