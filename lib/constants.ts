export const CATEGORIES = [
  "Floral",
  "Woody",
  "Oriental",
  "Fresh",
  "Citrus",
  "Amber",
] as const;

export const GENDERS = ["MEN", "WOMEN", "UNISEX"] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  MEN: "Men",
  WOMEN: "Women",
  UNISEX: "Unisex",
};

export const SCENT_FAMILY_SUGGESTIONS = [
  "Floral",
  "Woody",
  "Oud",
  "Amber",
  "Fresh",
  "Citrus",
  "Fruity",
  "Gourmand",
  "Spicy",
  "Leather",
  "Musk",
  "Aquatic",
] as const;

export const STOCK_STATUSES = ["IN_STOCK", "SOLD", "OUT_OF_STOCK"] as const;
export type StockStatus = (typeof STOCK_STATUSES)[number];

export const ORDER_STATUSES = [
  "PENDING",
  "AWAITING_CONFIRMATION",
  "PAID",
  "FULFILLED",
  "TRANSFER_REJECTED",
  "CANCELLED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["PAYSTACK", "TRANSFER", "WHATSAPP"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const STOCK_LABELS: Record<StockStatus, string> = {
  IN_STOCK: "In stock",
  SOLD: "Sold",
  OUT_OF_STOCK: "Out of stock",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  AWAITING_CONFIRMATION: "Awaiting confirmation",
  PAID: "Confirmed",
  FULFILLED: "Fulfilled",
  TRANSFER_REJECTED: "Transfer rejected",
  CANCELLED: "Cancelled",
};

export const CUSTOMER_ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  AWAITING_CONFIRMATION: "Awaiting confirmation",
  PAID: "Confirmed",
  FULFILLED: "Confirmed",
  TRANSFER_REJECTED: "Transfer rejected",
  CANCELLED: "Cancelled",
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  PAYSTACK: "Paystack",
  TRANSFER: "Bank transfer",
  WHATSAPP: "WhatsApp",
};

export function canConfirmOrder(status: OrderStatus, paymentMethod: PaymentMethod) {
  return paymentMethod === "TRANSFER" && (status === "PENDING" || status === "AWAITING_CONFIRMATION");
}

export const DEFAULT_SETTINGS = {
  businessName: "Aurane",
  tagline: "Giving you compliments in a bottle",
  businessEmail: "auraneessence@gmail.com",
  businessPhone: "08133905244",
  businessAddress: "3 palm avenue, Newton street, Ekosodin, Benin City, Edo",
  bankName: "",
  accountName: "",
  accountNumber: "",
  deliveryFee: 0,
  whatsappNumber: "08133905244",
};

/** Non-sensitive brand defaults; payment account details stay blank until configured by the owner. */
export const STARTER_HOUSE = {
  businessName: "Aurane",
  tagline: "Giving you compliments in a bottle",
  businessEmail: "auraneessence@gmail.com",
  businessPhone: "08133905244",
  businessAddress: "3 palm avenue, Newton street, Ekosodin, Benin City, Edo",
  bankName: "",
  accountName: "",
  accountNumber: "",
  deliveryFee: 0,
  whatsappNumber: "08133905244",
};
