/**
 * Pure presentation parser: no React, network requests, or Shopify imports.
 * Missing or malformed values are hidden, not displayed as JSON.
 */
export function readSpecs(product) {
  const rows = [];
  const text = (value) => typeof value === "string" ? value : "";

  function parse(value) {
    if (typeof value !== "string") return null;
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }

  function stringList(value) {
    const result = parse(value);
    return Array.isArray(result) &&
      result.every((item) => typeof item === "string")
      ? result
      : null;
  }

  const weight = parse(product?.weight?.value);
  const units = {
    g: "g", kg: "kg", oz: "oz", lb: "lb",
    GRAMS: "g", KILOGRAMS: "kg", OUNCES: "oz", POUNDS: "lb"
  };
  if (
    weight &&
    typeof weight.value === "number" &&
    Number.isFinite(weight.value) &&
    weight.value > 0 &&
    Object.hasOwn(units, weight.unit)
  ) {
    rows.push({
      label: "Weight",
      values: [String(weight.value) + " " + units[weight.unit]],
    });
  }

  const rating = text(product?.waterproofRating?.value);
  if (rating.trim()) {
    rows.push({ label: "Waterproof rating", values: [rating] });
  }

  const materials = stringList(product?.materials?.value);
  if (materials?.length) {
    rows.push({ label: "Materials", values: materials });
  }

  const fields = product?.sizeChart?.reference?.fields;
  const chartFields = {};
  if (Array.isArray(fields)) {
    for (const field of fields) {
      if (typeof field?.key === "string") chartFields[field.key] = field.value;
    }
  }

  const sizes = stringList(chartFields.sizes);
  const measurements = stringList(chartFields.measurements);
  const chart = sizes?.length && measurements?.length
    ? {
        name: text(chartFields.name),
        measurementName: text(chartFields.measurement_name),
        sizes,
        measurements,
      }
    : null;

  return { rows, chart };
}
