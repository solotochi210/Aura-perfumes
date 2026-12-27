export function digitsOnly(phone: string) {
  return phone.replace(/\D/g, "");
}

export function toWaMeNumber(phone: string) {
  let digits = digitsOnly(phone);
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  return digits;
}

export function whatsappHref(phone: string, message: string) {
  const number = toWaMeNumber(phone);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function telHref(phone: string) {
  const number = toWaMeNumber(phone);
  if (!number) return null;
  return `tel:+${number}`;
}

export function adminWhatsappMessage(input: {
  businessName: string;
  customerName: string;
  publicRef: string;
}) {
  return `Hello ${input.customerName}, this is ${input.businessName}. I'm writing about your order ${input.publicRef}.`;
}
