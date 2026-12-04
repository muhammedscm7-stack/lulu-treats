export function formatGmd(amount: number) {
  return `D${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(Math.round(amount))}`;
}

export function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Banjul",
  }).format(new Date(iso));
}

export function discountPercent(price: number, compareAt?: number | null) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round((1 - price / compareAt) * 100);
}

export function categoryLabel(id: string) {
  if (id === "cakes") return "Cakes";
  if (id === "cupcakes") return "Cupcakes";
  if (id === "cookies") return "Cookies";
  return "Other Treats";
}

export function statusLabel(
  status: string,
  fulfillment: "delivery" | "collection" = "delivery",
) {
  if (status === "received") return "Order received";
  if (status === "preparing") return "Preparing";
  if (status === "ready") {
    return fulfillment === "collection" ? "Ready for collection" : "Ready for delivery";
  }
  if (status === "out_for_delivery") return "Out for delivery";
  if (status === "delivered") {
    return fulfillment === "collection" ? "Collected" : "Delivered";
  }
  return "Rejected";
}

export function paymentLabel(method: string) {
  if (method === "cod") return "Cash on delivery";
  if (method === "collection") return "Pay on collection";
  return "Mobile money";
}

export function fulfillmentLabel(value: string) {
  return value === "delivery" ? "Delivery" : "Collection";
}

export function whatsappLink(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, "");
  const url = new URL(`https://wa.me/${digits}`);
  if (text) url.searchParams.set("text", text);
  return url.toString();
}

export function socialUrl(value: string, network: "instagram" | "facebook") {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@/, "").replace(/^\/+/, "");
  const host = network === "instagram" ? "instagram.com" : "facebook.com";
  return `https://${host}/${handle}`;
}

export function phonesMatch(stored: string, entered: string) {
  const left = stored.replace(/\D/g, "");
  const right = entered.replace(/\D/g, "");
  if (right.length < 7 || left.length < 7) return false;
  return left === right || left.endsWith(right) || right.endsWith(left);
}

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
