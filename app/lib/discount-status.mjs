export function discountStatus({ code, applicable, pending = false }) {
  if (pending) return "Checking";
  if (applicable === false) return "Doesn't apply to this cart";
  if (applicable !== true) return "Checking";
  if (String(code).trim().toUpperCase() === "CLUB10") {
    return "Members' code: confirmed at checkout";
  }
  return "Applied";
}
