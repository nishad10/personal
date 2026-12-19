/**
 * Checks the in-browser fruitSell demo against the original program's
 * behaviour (index.html + validate.js + receipt.php from the repo).
 *
 *   node scripts/verify-fruitshop.mts
 *
 * The expected values come from the original code: validate.js was run
 * in node with a DOM stub for the reference cases (10 apples, 5 oranges,
 * 2 bananas totals 10.63; a non-number puts NaN in the total; an empty
 * quantity counts as 0), and receipt.php's line costs are
 * number_format(quantity * rate, 2).
 */
import {
  FRUITS,
  isValidName,
  isValidQuantity,
  calculateTotalCost,
  phpNumberFormat,
  buildReceipt,
  receiptLineCost,
} from "../src/lib/fruitshop.ts";

let failures = 0;
function check(label: string, actual: unknown, expected: unknown) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}: ${JSON.stringify(actual)}${ok ? "" : ` (expected ${JSON.stringify(expected)})`}`);
}

// Fruit list and prices are the ones on the original form.
check("fruit ids", FRUITS.map((f) => f.id).join(","), "apples,oranges,bananas");
check("prices", FRUITS.map((f) => f.price).join(","), "0.69,0.59,0.39");

// validateName: non-empty, letters/numbers/spaces only.
check("name 'John Smith'", isValidName("John Smith"), true);
check("name 'A1 b2'", isValidName("A1 b2"), true);
check("name ''", isValidName(""), false);
check("name 'John!'", isValidName("John!"), false);
check("name 'O'Brien'", isValidName("O'Brien"), false);

// validateNumber: isNaN coercion — "" and " " count as 0 and pass.
check("qty '10'", isValidQuantity("10"), true);
check("qty '2.5'", isValidQuantity("2.5"), true);
check("qty '-5'", isValidQuantity("-5"), true);
check("qty ''", isValidQuantity(""), true);
check("qty 'abc'", isValidQuantity("abc"), false);
check("qty '1a'", isValidQuantity("1a"), false);

// CalculateTotalCost against the original expression, verbatim.
function originalTotal(a: string, o: string, b: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (((a as any) * 0.69) + ((o as any) * 0.59) + ((b as any) * 0.39)).toFixed(2);
}
const cases: [string, string, string][] = [
  ["10", "5", "2"],
  ["0", "0", "0"],
  ["1", "1", "1"],
  ["", "5", "2"],
  ["3", "", ""],
  ["2.5", "1", "4"],
  ["abc", "1", "1"],
  ["100", "200", "300"],
];
for (const [a, o, b] of cases) {
  check(`total (${a}, ${o}, ${b})`, calculateTotalCost(a, o, b), originalTotal(a, o, b));
}
check("total (10, 5, 2) is the reference run", calculateTotalCost("10", "5", "2"), "10.63");

// receipt.php line costs: number_format(quantity * rate, 2).
check("line 10 apples", receiptLineCost("10", 0.69), "6.90");
check("line 5 oranges", receiptLineCost("5", 0.59), "2.95");
check("line 2 bananas", receiptLineCost("2", 0.39), "0.78");
check("line 0 apples", receiptLineCost("0", 0.69), "0.00");
check("number_format grouping", phpNumberFormat(1234.5), "1,234.50");
check("number_format plain", phpNumberFormat(6.9), "6.90");

// The sample order end to end, as the README and receipt.php show it.
const r = buildReceipt("Alex", { apples: "10", oranges: "5", bananas: "2" }, "visa");
check("receipt total", r.total, "10.63");
check("receipt payment", r.payment, "visa");
check(
  "receipt lines",
  FRUITS.map((f) => receiptLineCost(r.quantities[f.id], f.price)).join(","),
  "6.90,2.95,0.78",
);

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
