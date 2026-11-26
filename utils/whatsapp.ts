import { CartItem } from "@/app/context/CartContext";

export function buildWhatsAppUrl({
  phone,
  storeName,
  items,
  symbol,
  customerName,
  note,
}: {
  phone: string;
  storeName: string;
  items: CartItem[];
  symbol: string;
  customerName?: string;
  note?: string;
}) {
  const digits = phone.replace(/\D/g, ""); // wa.me needs digits only, e.g. 2348012345678

  const lines = items.map(
    (item, i) =>
      `${i + 1}. ${item.name} x${item.quantity} - ${symbol}${(
        item.price * item.quantity
      ).toLocaleString()}`,
  );

  const total = items.reduce((n, i) => n + i.price * i.quantity, 0);

  const text = [
    `Hello ${storeName}, I'd like to place an order:`,
    "",
    ...lines,
    "",
    `Total: ${symbol}${total.toLocaleString()}`,
    customerName?.trim() ? `Name: ${customerName.trim()}` : "",
    note?.trim() ? `Note: ${note.trim()}` : "",
  ]
    .filter((line, i, arr) => line !== "" || arr[i - 1] !== "")
    .join("\n");

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
