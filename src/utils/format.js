export function formatInr(amount) {
  const n = Number(amount);
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function formatPhoneDisplay(digits) {
  const d = String(digits || "").replace(/\D/g, "").slice(0, 10);
  return d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
}

export function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
