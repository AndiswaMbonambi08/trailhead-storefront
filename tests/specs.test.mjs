import test from "node:test";
import assert from "node:assert/strict";
import { readSpecs } from "../app/lib/specs.mjs";

const field = (value) => ({ value });
const weight = (value, unit) => field(JSON.stringify({ value, unit }));

test("every required spec, exact order and readable values", () => {
  assert.deepEqual(readSpecs({
    weight: weight(420, "g"),
    waterproofRating: field("Example rating"),
    materials: field('["Nylon","Polyester"]'),
  }).rows, [
    { label: "Weight", values: ["420 g"] },
    { label: "Waterproof rating", values: ["Example rating"] },
    { label: "Materials", values: ["Nylon", "Polyester"] },
  ]);
});

test("no specs produces no rows or chart", () => {
  assert.deepEqual(readSpecs({}), { rows: [], chart: null });
  assert.deepEqual(readSpecs(null), { rows: [], chart: null });
});

for (const unit of ["g", "kg", "oz", "lb"]) {
  test("preserves stored unit " + unit, () => {
    assert.equal(readSpecs({ weight: weight(1.6, unit) }).rows[0].values[0], "1.6 " + unit);
  });
}

for (const value of [
  null, "", "{", "null", "[]", "{}",
  '{"value":"420","unit":"g"}',
  '{"value":-1,"unit":"g"}',
  '{"value":0,"unit":"g"}',
  '{"value":420,"unit":"UNKNOWN_UNIT"}',
  '{"value":420}',
]) {
  test("hides invalid weight " + String(value), () => {
    assert.equal(readSpecs({ weight: field(value) }).rows.length, 0);
  });
}

for (const value of [null, "", "{", "null", "{}", "[]", '["Nylon",2]']) {
  test("hides invalid or empty materials " + String(value), () => {
    assert.equal(readSpecs({ materials: field(value) }).rows.length, 0);
  });
}

for (const value of [null, "", "   ", 42]) {
  test("hides missing or invalid rating " + String(value), () => {
    assert.equal(readSpecs({ waterproofRating: field(value) }).rows.length, 0);
  });
}

test("one missing spec does not hide the others", () => {
  assert.deepEqual(readSpecs({ materials: field('["Cotton"]') }).rows, [
    { label: "Materials", values: ["Cotton"] },
  ]);
});

test("size chart alone keeps the specs section visible", () => {
  const result = readSpecs({
    sizeChart: { reference: { fields: [
      { key: "name", value: "Jackets" },
      { key: "measurement_name", value: "Chest" },
      { key: "sizes", value: '["S","M"]' },
      { key: "measurements", value: '["90","100"]' },
    ] } },
  });
  assert.deepEqual(result.chart, {
    name: "Jackets", measurementName: "Chest",
    sizes: ["S", "M"], measurements: ["90", "100"],
  });
  assert.deepEqual(result.rows, []);
});

test("incomplete or malformed chart stays hidden", () => {
  for (const fields of [
    [],
    [{ key: "sizes", value: '["S"]' }],
    [
      { key: "sizes", value: "invalid" },
      { key: "measurements", value: '["90"]' },
    ],
  ]) {
    assert.equal(readSpecs({ sizeChart: { reference: { fields } } }).chart, null);
  }
});

for (const [unit, symbol] of [
  ["GRAMS", "g"],
  ["KILOGRAMS", "kg"],
  ["OUNCES", "oz"],
  ["POUNDS", "lb"],
]) {
  test("reads stored weight unit " + unit, () => {
    assert.equal(
      readSpecs({ weight: weight(1.6, unit) }).rows[0].values[0],
      "1.6 " + symbol,
    );
  });
}
